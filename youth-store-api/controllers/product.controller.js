const Product = require("../models/Product.model");

// 1. Create Product (Updated for new schema fields)
const createProduct = async (req, res, next) => {
  try {
    // Grab the incoming data from the Angular form and explicitly handle inStock
    const body = req.body || {};
    const productData = { ...body };
    
    if (body.inStock !== undefined) {
      productData.inStock = Number(body.inStock) || 0;
    }

    // Handle image upload with Multer (now mapped to ProductImg)
    if (req.file) {
      productData.ProductImg = `/uploads/${req.file.filename}`;
    }

    const newProduct = await Product.create(productData);
    res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    next(error);
  }
};

// 2. Get Products (Show All, Search, & Home Page Queries)
const getProducts = async (req, res, next) => {
  try {
    // Base filter: Enforce Soft Delete / Inactive rule here
    // Exclude deleted or inactive products from general lists
    let filter = { isDeleted: false, isActive: true };

    // Home Page Endpoints logic (handled via query params for flexibility)
    if (req.query.popular === 'true') {
      filter.MostPopular = true;
    }
    
    if (req.query.newArrival === 'true') {
      filter.NewArrived = true;
    }

    // Optional Search Logic
    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    // Use .lean() to return plain Javascript objects so we can inject dynamic flags
    const products = await Product.find(filter).lean();

    // Map through products to apply Stock Warnings dynamically
    const modifiedProducts = products.map(product => {
      return {
        ...product,
        // Stock Warnings
        isLowStock: product.inStock > 0 && product.inStock <= 3,
        isOutOfStock: product.inStock === 0,
        // Because they passed the base filter, they are available
        isAvailableForPurchase: true 
      };
    });

    res.status(200).json({ success: true, count: modifiedProducts.length, data: modifiedProducts });
  } catch (error) {
    next(error);
  }
};

// 3. Get Product By ID (Handles old links and hidden products)
const getProductById = async (req, res, next) => {
  try {
    // Find the product WITHOUT checking the base filter (so deleted ones still return data)
    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Determine if the product is technically available
    const isAvailable = !product.isDeleted && product.isActive;

    const modifiedProduct = {
      ...product,
      // The frontend will read this to hide the Add to Cart button
      isAvailableForPurchase: isAvailable, 
      // Stock Warnings
      isLowStock: product.inStock > 0 && product.inStock <= 3,
      isOutOfStock: product.inStock === 0
    };

    res.status(200).json({ success: true, data: modifiedProduct });
  } catch (error) {
    next(error);
  }
};

// 4. Update Product
const updateProduct = async (req, res, next) => {
  try {
    // Grab the incoming data from the Angular form and explicitly handle inStock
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

// 5. Delete Product (Soft Delete)
const deleteProduct = async (req, res, next) => {
  try {
    // Change state rather than destroying the document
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
