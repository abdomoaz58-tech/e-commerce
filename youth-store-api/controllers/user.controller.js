const User = require('../models/User.model');
const jwt = require('jsonwebtoken');

// Helper function to generate a JWT
const generateToken = (id, role) => {
  // Signs the payload {id, role} using your secret key from .env
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d', // Token expires in 30 days
  });
};

// 1. Register a new user (or Admin)
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phones, addresses } = req.body;

    // Check if the email is already taken
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Create the user. The Mongoose pre('save') hook will AUTOMATICALLY hash the password here.
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user', // Accept the role from the body if provided (so we can create our admin!)
      phones,
      addresses
    });

    if (user) {
      // Immediately log them in by returning a fresh token
      res.status(201).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id, user.role),
        }
      });
    }
  } catch (error) {
    next(error);
  }
};

// 2. Login User
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    // If user exists and password matches the hash in DB
    if (user && (await user.matchPassword(password))) {
      res.status(200).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          token: generateToken(user._id, user.role),
        }
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    next(error);
  }
};
// ... (دوال login و register القديمة كما هي)

// إضافة: جلب كل المستخدمين
const getUsers = async (req, res, next) => {
  try {
    // جلب المستخدمين بدون إرسال الباسوردات، واستبعاد المحذوفين
    const users = await User.find({ isDeleted: { $ne: true } }).select('-password');
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// إضافة: حذف مستخدم (Soft Delete)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, isActive: false },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUsers,     // تم الإضافة
  deleteUser    // تم الإضافة
};