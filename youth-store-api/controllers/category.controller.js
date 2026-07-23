// controllers/category.controller.js
const Category = require("../models/category.model");

// إضافة قسم جديد
const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// عرض كل الأقسام
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true, isDeleted: false });
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCategory, getCategories };
