const express = require('express');
const router = express.Router();

const { syncCart, getCart, clearCart } = require('../controllers/cart.controller');
const { isAuth, canPurchase } = require('../middlewares/auth');

router.post('/', isAuth, canPurchase, syncCart);

router.get('/', isAuth, canPurchase, getCart);

router.delete('/', isAuth, clearCart);

module.exports = router;
