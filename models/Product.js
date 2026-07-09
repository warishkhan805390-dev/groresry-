const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  shortDescription: { type: String },
  images: [{ type: String }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  brand: { type: String },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  discountPercent: { type: Number, default: 0 },
  unit: { type: String, default: 'piece' },
  unitValue: { type: String },
  stock: { type: Number, required: true, default: 0 },
  sold: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isFlashSale: { type: Boolean, default: false },
  flashSalePrice: { type: Number },
  flashSaleEnd: { type: Date },
  isTrending: { type: Boolean, default: false },
  isBestSelling: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isOrganic: { type: Boolean, default: false },
  tags: [{ type: String }],
  weight: { type: String },
  expiryDate: { type: Date },
  countryOrigin: { type: String },
  nutritionalInfo: {
    calories: { type: String },
    protein: { type: String },
    carbs: { type: String },
    fat: { type: String },
  },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true },
  gstRate: { type: Number, default: 5 },
}, { timestamps: true });

productSchema.pre('save', function (next) {
  if (!this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
  if (this.discountPrice) {
    this.discountPercent = Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
