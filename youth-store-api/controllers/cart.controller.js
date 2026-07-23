const Cart = require('../models/Cart.model');

const syncCart = async (req, res, next) => {
    try {
        const userId = req.user.id; // Comes from the JWT payload
        const { items } = req.body;

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = await Cart.create({
                user: userId,
                items: items
            });
        } else {
            cart.items = items;
            await cart.save();
        }

        res.status(200).json({
            success: true,
            message: 'Cart synced successfully',
            data: cart
        });
    } catch (error) {
        next(error);
    }
};

const getCart = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let cart = await Cart.findOne({ user: userId }).populate('items.productId', 'name price isActive isDeleted');

    if (!cart) {
      return res.status(200).json({ success: true, data: null, message: "Cart is empty" });
    }

    let isPriceChanged = false;

    cart.items.forEach((cartItem) => {
      const currentActualProduct = cartItem.productId; 
      if (currentActualProduct && cartItem.Price !== currentActualProduct.price) {
          cartItem.Price = currentActualProduct.price; 
          isPriceChanged = true;
      }
    });

    if (isPriceChanged) {
      await cart.save();
    }

    return res.status(200).json({ 
      success: true, 
      isPriceChanged,
      data: cart,
      message: isPriceChanged ? "Some product prices have changed since you added them." : "Cart fetched successfully."
    });

  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Find the user's cart and empty the items array
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    return res.status(200).json({ 
      success: true, 
      message: "Cart cleared successfully" 
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { syncCart, getCart, clearCart };
