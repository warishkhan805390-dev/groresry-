const express = require('express');
const { getProducts, getProductBySlug, getProductById, createProduct, updateProduct, deleteProduct, getRelatedProducts } = require('../controllers/productController');
const { protect, vendor, admin } = require('../middleware/auth');
const router = express.Router();

router.get('/', getProducts);
router.get('/slug/:slug', getProductBySlug);
router.get('/:id', getProductById);
router.get('/:id/related', getRelatedProducts);
router.post('/', protect, vendor, createProduct);
router.put('/:id', protect, vendor, updateProduct);
router.delete('/:id', protect, vendor, deleteProduct);

module.exports = router;
