const express = require("express");
const router = express.Router();
const {
  createOrder,
  cancelOrder,
  updateOrderStatus,
  getUserOrders,
  getAllOrders
} = require("../controllers/order.controller");

// استدعاء middleware المصادقة الصحيح من مجلد middlewares/auth.js
const { isAuth, isAdmin } = require("../middlewares/auth");

const protect = isAuth;

// 0. جلب طلبات المستخدم الحالي
router.get("/my", protect, getUserOrders);

// 0. جلب كل الطلبات (للأدمن)
router.get("/admin", protect, isAdmin, getAllOrders);

// 1. إنشاء طلب جديد (يستقبله الـ Angular عند الشراء)
router.post("/", protect, createOrder);

// 2. إلغاء الطلب من قبل المستخدم
router.put("/:id/cancel", protect, cancelOrder);

// 3. تحديث حالة الطلب والتحكم في المخزون (للأدمن)
router.put("/:id/status", protect, isAdmin, updateOrderStatus);

module.exports = router;
