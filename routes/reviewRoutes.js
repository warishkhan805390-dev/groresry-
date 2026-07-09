const express = require('express');
const { getProductReviews, addReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/:productId', getProductReviews);
router.post('/:productId', protect, addReview);

module.exports = router;
