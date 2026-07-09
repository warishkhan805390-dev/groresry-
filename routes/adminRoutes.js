const express = require('express');
const { getDashboardStats, getUsers, updateUser, getSalesReport, getCoupons, createCoupon, updateCoupon, deleteCoupon } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.get('/stats', protect, admin, getDashboardStats);
router.get('/users', protect, admin, getUsers);
router.put('/users/:id', protect, admin, updateUser);
router.get('/sales-report', protect, admin, getSalesReport);
router.get('/coupons', protect, admin, getCoupons);
router.post('/coupons', protect, admin, createCoupon);
router.put('/coupons/:id', protect, admin, updateCoupon);
router.delete('/coupons/:id', protect, admin, deleteCoupon);

module.exports = router;
