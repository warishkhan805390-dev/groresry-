const Payment = require('../models/Payment');
const Order = require('../models/Order');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createStripePayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.totalPrice * 100),
      currency: 'inr',
      metadata: { orderId: order._id.toString() },
    });

    const payment = await Payment.create({
      user: req.user._id,
      order: order._id,
      paymentMethod: 'stripe',
      amount: order.totalPrice,
      stripePaymentId: paymentIntent.id,
      paymentStatus: 'pending',
    });

    res.json({ clientSecret: paymentIntent.client_secret, paymentId: payment._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const options = {
      amount: Math.round(order.totalPrice * 100),
      currency: 'INR',
      receipt: order.invoiceNumber,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    const payment = await Payment.create({
      user: req.user._id,
      order: order._id,
      paymentMethod: 'razorpay',
      amount: order.totalPrice,
      razorpayOrderId: razorpayOrder.id,
      paymentStatus: 'pending',
    });

    res.json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
      paymentId: payment._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpayPaymentId, razorpayOrderId, razorpaySignature, orderId } = req.body;

    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpayOrderId + '|' + razorpayPaymentId);
    const generatedSignature = hmac.digest('hex');

    if (generatedSignature !== razorpaySignature) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    const payment = await Payment.findOne({ razorpayOrderId });
    if (payment) {
      payment.razorpayPaymentId = razorpayPaymentId;
      payment.paymentStatus = 'paid';
      payment.paidAt = new Date();
      await payment.save();
    }

    const order = await Order.findById(orderId || payment?.order);
    if (order) {
      order.paymentStatus = 'paid';
      order.isPaid = true;
      order.paidAt = new Date();
      await order.save();
    }

    res.json({ message: 'Payment verified successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const stripeWebhook = async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      return res.status(400).json({ message: `Webhook Error: ${err.message}` });
    }

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      const payment = await Payment.findOne({ stripePaymentId: paymentIntent.id });
      if (payment) {
        payment.paymentStatus = 'paid';
        payment.paidAt = new Date();
        await payment.save();

        const order = await Order.findById(payment.order);
        if (order) {
          order.paymentStatus = 'paid';
          order.isPaid = true;
          order.paidAt = new Date();
          await order.save();
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createStripePayment, createRazorpayOrder, verifyRazorpayPayment, stripeWebhook };
