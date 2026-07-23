const express = require("express");
const router = express.Router();
const {
  createOrder,
  cancelOrder,
  updateOrderStatus,
  getUserOrders,
  getAllOrders
} = require("../controllers/order.controller");

const { isAuth, isAdmin } = require("../middlewares/auth");

const protect = isAuth;

router.get("/my", protect, getUserOrders);

router.get("/admin", protect, isAdmin, getAllOrders);

router.post("/", protect, createOrder);

router.put("/:id/cancel", protect, cancelOrder);

router.put("/:id/status", protect, isAdmin, updateOrderStatus);

module.exports = router;
