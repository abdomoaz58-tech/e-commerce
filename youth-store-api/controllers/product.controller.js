const Product = require("../models/Product.model");

const createProduct = async (req, res, next) => {
  try {

    const body = req.body || {};
    const productData = { ...body };

    if (body.inStock !== undefined) {
      productData.inStock = Number(body.inStock) || 0;
    }

    if (req.file) {
      productData.ProductImg = `/uploads/${req.file.filename}`;
    }

    const newProduct = await Product.create(productData);
    res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    next(error);
  }
};

const getProducts = async (req, res, next) => {
  try {

    let filter = { isDeleted: false, isActive: true };

    if (req.query.popular === 'true') {
      filter.MostPopular = true;
    }

    if (req.query.newArrival === 'true') {
      filter.NewArrived = true;
    }

    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    const products = await Product.find(filter).lean();

    const modifiedProducts = products.map(product => {
      return {
        ...product,

        isLowStock: product.inStock > 0 && product.inStock <= 3,
        isOutOfStock: product.inStock === 0,

        isAvailableForPurchase: true
      };
    });

    res.status(200).json({ success: true, count: modifiedProducts.length, data: modifiedProducts });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {

    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const isAvailable = !product.isDeleted && product.isActive;

    const modifiedProduct = {
      ...product,

      isAvailableForPurchase: isAvailable,

      isLowStock: product.inStock > 0 && product.inStock <= 3,
      isOutOfStock: product.inStock === 0
    };

    res.status(200).json({ success: true, data: modifiedProduct });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {

    const body = req.body || {};
    const productData = { ...body };

    if (body.inStock !== undefined) {
      productData.inStock = Number(body.inStock) || 0;
    }

    if (req.file) {
      productData.ProductImg = `/uploads/${req.file.filename}`;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, productData, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully (Soft Delete)",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
