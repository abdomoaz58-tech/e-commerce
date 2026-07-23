const jwt = require("jsonwebtoken");

const isAuth = (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated. No token provided.",
      });
    }

    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

const isAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated.",
      });
    }

    if (req.user.role === "Admin" || req.user.role === "admin" || req.user.isAdmin === true) {
      next();
    } else {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin privileges required.",
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error during authorization.",
    });
  }
};

const canPurchase = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated.",
      });
    }

    const isAdminUser = req.user.role === "Admin" || req.user.role === "admin" || req.user.isAdmin === true;

    if (isAdminUser) {
      return res.status(403).json({
        success: false,
        message: "Action not allowed. Admins are not permitted to make purchases.",
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error during authorization.",
    });
  }
};

module.exports = {
  isAuth,
  isAdmin,
  canPurchase,
};
