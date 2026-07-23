const express = require('express');
const router = express.Router();

const { syncCart, getCart, clearCart } = require('../controllers/cart.controller');
const { isAuth, canPurchase } = require('../middlewares/auth');

// Route: POST /api/cart
// Logic: Must be logged in (isAuth) AND must not be an admin (canPurchase)
router.post('/', isAuth, canPurchase, syncCart);

router.get('/', isAuth, canPurchase, getCart);

// 🔥 ADD THIS NEW ROUTE:
router.delete('/', isAuth, clearCart);

module.exports = router;
