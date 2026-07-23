const Order = require("../models/Order.model");
const Product = require("../models/Product.model");
const Cart = require("../models/Cart.model");

const createOrder = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User not authenticated.",
      });
    }

    const { products, UserDetails } = req.body;

    if (!products || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot create an empty order.",
      });
    }

    const orderId =
      "ORD-" + Math.floor(100000 + Math.random() * 900000) + "-" + Date.now();

    let totalPrice = 0;

    for (const item of products) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product not found.` });
      }
      if (product.inStock < item.Quantity) {
        return res.status(400).json({
          success: false,
          message: `Sorry, only ${product.inStock} items left in stock for ${product.name}.`
        });
      }
      totalPrice += item.Price * item.Quantity;
    }

    for (const item of products) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { inStock: -item.Quantity },
      });
    }

    const newOrder = await Order.create({
      userId,
      orderId,
      totalPrice,
      Products: products,
      UserDetails,
    });

    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    return res.status(201).json({
      success: true,
      data: newOrder,
      message: "Order placed successfully. Status is Pending.",
    });
  } catch (error) {
    console.error("Error creating order:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const orderId = req.params.id;
    console.log('\n🛑 [BACKEND DEBUG 1] Cancel request received for Order ID:', orderId);

    const order = await Order.findById(orderId);
    if (!order) {
      console.log('❌ [BACKEND DEBUG 2] Order not found in DB!');
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    console.log('📦 [BACKEND DEBUG 3] Order found! Current status:', order.orderStatus);
    console.log('🛒 [BACKEND DEBUG 4] Items to return to stock:', JSON.stringify(order.Products));

    const userId = req.user?._id || req.user?.id;
    if (order.userId.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Unauthorized to cancel this order.",
        });
    }

    if (order.orderStatus !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `You cannot cancel this order because its status is already '${order.orderStatus}'.`,
      });
    }

    order.orderStatus = "CancelledByUser";
    await order.save();

    for (let item of order.Products) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { inStock: item.Quantity },
      });
    }

    console.log('✅ [BACKEND DEBUG 5] Order cancellation process finished successfully.');

    return res.status(200).json({
      success: true,
      data: order,
      message: "Order has been cancelled successfully.",
    });
  } catch (error) {
    console.error('🔥 [BACKEND ERROR]', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    const currentStatus = order.orderStatus;
    const newStatus = status;

    const deductedStates = ["Pending", "Prepared", "Shipped", "Received"];
    const undeductedStates = [
      "Rejected",
      "CancelledByAdmin",
      "CancelledByUser",
    ];

    const isCurrentlyDeducted = deductedStates.includes(currentStatus);
    const willBeDeducted = deductedStates.includes(newStatus);

    if (!isCurrentlyDeducted && willBeDeducted) {
      for (let item of order.Products) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { inStock: -item.Quantity },
        });
      }
    }

    if (isCurrentlyDeducted && undeductedStates.includes(newStatus)) {
      for (let item of order.Products) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { inStock: item.Quantity },
        });
      }
    }

    order.orderStatus = newStatus;
    await order.save();

    return res.status(200).json({
      success: true,
      data: order,
      message: `Order status updated to ${newStatus}. Inventory adjusted if necessary.`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: User not authenticated." });
    }

    const orders = await Order.find({
      $or: [{ userId: userId }, { user: userId }]
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: orders,
      message: "User orders fetched successfully.",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await Order.countDocuments();
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      message: "All orders fetched successfully.",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  cancelOrder,
  updateOrderStatus,
  getUserOrders,
  getAllOrders,
};
