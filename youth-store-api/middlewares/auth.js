const jwt = require("jsonwebtoken");

/**
 * 1. isAuth Middleware
 * Checks if the request contains a valid JWT token in the Authorization header.
 */
const isAuth = (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated. No token provided.",
      });
    }

    // Usually token comes as "Bearer <token>"
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    // Verify token using the secret from environment variables
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    
    // Attach the decoded user data (e.g. id, role) to the request object
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

/**
 * 2. isAdmin Middleware
 * Checks if the logged-in user has Admin privileges.
 * Note: This MUST be used after the `isAuth` middleware in your routes.
 */
const isAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated.",
      });
    }

    // Assuming your JWT payload contains a role or isAdmin flag
    // Adjust this check depending on how you structure your user data in the JWT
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

/**
 * 3. canPurchase (isNotAdmin) Middleware
 * Enforces the rule: Admins are NOT allowed to make purchases.
 * Ensures the logged-in user is a normal user before they can add to cart or checkout.
 * Note: This MUST be used after the `isAuth` middleware in your routes.
 */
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
