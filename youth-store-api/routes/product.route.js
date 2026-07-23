const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");

const { isAuth, isAdmin } = require("../middlewares/auth");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

router
  .route("/")
  .get(getProducts)
  .post(isAuth, isAdmin, upload.single("image"), createProduct);

router
  .route("/:id")
  .get(getProductById)
  .put(isAuth, isAdmin, upload.single("image"), updateProduct)
  .delete(isAuth, isAdmin, deleteProduct);

module.exports = router;
