const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");

// 🔥 استدعاء الـ Middlewares الخاصة بالحماية
const { isAuth, isAdmin } = require("../middlewares/auth");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

// 1. مسارات الـ Root (/)
router
  .route("/")
  .get(getProducts) // أي حد يقدر يشوف المنتجات (مفتوح)
  .post(isAuth, isAdmin, upload.single("image"), createProduct); // الأدمن فقط يقدر يضيف

// 2. مسارات الـ ID (/:id)
router
  .route("/:id")
  .get(getProductById) // أي حد يقدر يشوف تفاصيل منتج (مفتوح)
  .put(isAuth, isAdmin, upload.single("image"), updateProduct) // الأدمن فقط يقدر يعدل
  .delete(isAuth, isAdmin, deleteProduct); // 🔥 الأدمن فقط يقدر يمسح

module.exports = router;
