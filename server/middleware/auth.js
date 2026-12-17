import jwt from "jsonwebtoken";
import User from "../models/User.js";

function extractToken(req) {
    if (req.cookies?.token) {
        return req.cookies.token;
    }
    const authHeader = req.headers?.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        return authHeader.slice(7).trim();
    }
    return null;
}

export const authenticateUser = async (req, res, next) => {
    try {
        const token = extractToken(req);

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided.",
            });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const userId = decoded?.user?._id || decoded?.userId || decoded?.id;
            const user = await User.findById(userId).select("-password");

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found.",
                });
            }

            req.user = user;
            next();
        } catch (err) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token.",
            });
        }
    } catch (error) {
        console.error("Auth middleware error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Attaches req.user when a valid token is present, without blocking guests
export const optionalAuthenticateUser = async (req, res, next) => {
    try {
        const token = extractToken(req);
        if (!token) return next();

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded?.user?._id || decoded?.userId || decoded?.id;
        if (userId) {
            const user = await User.findById(userId).select("-password");
            if (user) req.user = user;
        }
    } catch {
        // Ignore invalid optional token for guest checkout
    }
    next();
};

export const authenticateAdmin = async (req, res, next) => {
    await authenticateUser(req, res, async () => {
        if (req.user && req.user.role === "admin") {
            return next();
        }
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin privileges required.",
        });
    });
};

export const isAdmin = authenticateAdmin;
