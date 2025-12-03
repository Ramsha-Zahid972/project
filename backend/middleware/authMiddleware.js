import jwt from "jsonwebtoken";
import User from "../models/User.js";

const auth = async (req, res, next) => {
  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    console.error("CRITICAL ERROR: JWT_SECRET is not defined in environment variables.");
    return res.status(500).json({ message: "Server misconfiguration: JWT_SECRET missing" });
  }

  try {
    let token;

    // Extract token from header
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "No token, authorization denied" });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Token has expired. Please login again." });
      }
      if (err.name === "JsonWebTokenError") {
        return res.status(401).json({ message: "Invalid token" });
      }
      return res.status(401).json({ message: "Token verification failed" });
    }

    // Fetch user from DB
    const user = await User.findById(decoded.id).select("-password -__v");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Attach user info to request
    req.user = user;
    req.userId = user._id;
    req.role = user.role;

    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err.message);
    return res.status(500).json({ message: "Server error during authentication process" });
  }
};

// Role-based middleware helpers
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Access denied. Required roles: ${roles.join(", ")}` });
    }
    next();
  };
};

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Admin access only" });
  }
  next();
};

export const evaluatorOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "EVALUATOR") {
    return res.status(403).json({ message: "Forbidden: Evaluator access only" });
  }
  next();
};

export const teamLeadOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "TEAM_LEAD") {
    return res.status(403).json({ message: "Forbidden: Team lead access only" });
  }
  next();
};

export default auth;
