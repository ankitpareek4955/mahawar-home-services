import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authenticateUser } from "../middleware/auth.js";
import { isValidIndianPhone, normalizeIndianPhone } from "../config/siteConfig.js";

const router = express.Router();

const getCookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

const validateInput = (input) => {
    const { first_name, last_name, phone, email, password } = input;
    if (!first_name || !last_name || !phone || !email || !password) {
        return "All fields are required";
    }
    if (password.length < 6) {
        return "Password must be at least 6 characters long";
    }
    if (!isValidIndianPhone(phone)) {
        return "Please enter a valid 10-digit Indian mobile number";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Invalid email address";
    }
    return null;
};

// Register
router.post("/register", async (req, res) => {
    const { first_name, last_name, phone, email, password } = req.body;

    const validationError = validateInput(req.body);
    if (validationError) {
        return res.status(400).json({ msg: validationError });
    }

    const normalizedPhone = normalizeIndianPhone(phone);
    const normalizedEmail = String(email).trim().toLowerCase();

    try {
        const existingUser = await User.findOne({
            $or: [{ phone: normalizedPhone }, { email: normalizedEmail }],
        });
        if (existingUser) {
            return res
                .status(400)
                .json({ msg: "An account with this phone or email already exists." });
        }

        // UserSchema pre('save') hook handles password hashing once
        const user = new User({
            first_name: first_name.trim(),
            last_name: last_name.trim(),
            phone: normalizedPhone,
            email: normalizedEmail,
            password,
            role: "user",
        });

        await user.save();

        const payload = { user: { _id: user._id } };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.cookie("token", token, getCookieOptions()).json({
            success: true,
            token,
            user: {
                _id: user._id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (err) {
        console.error("Register error:", err.message);
        res.status(500).json({ msg: "Server Error" });
    }
});

// Login
router.post("/login", async (req, res) => {
    const { phone, email, password } = req.body;

    if (!password) {
        return res.status(400).json({ msg: "Password is required" });
    }

    try {
        let user;
        if (email) {
            user = await User.findOne({ email: String(email).trim().toLowerCase() });
        } else if (phone) {
            const normalizedPhone = normalizeIndianPhone(phone);
            user = await User.findOne({
                $or: [{ phone: normalizedPhone }, { phone: String(phone).trim() }],
            });
        } else {
            return res.status(400).json({ msg: "Please provide email or phone number" });
        }

        if (!user) {
            return res.status(400).json({ msg: "Invalid Credentials" });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ msg: "Invalid Credentials" });
        }

        const payload = { user: { _id: user._id } };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.cookie("token", token, getCookieOptions()).json({
            success: true,
            token,
            user: {
                _id: user._id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (err) {
        console.error("Login error:", err.message);
        res.status(500).json({ msg: "Server Error" });
    }
});

// Logout
router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
        path: "/",
    });
    res.json({ success: true });
});

// Get current authenticated user
router.get("/user", async (req, res) => {
    try {
        const authHeader = req.headers?.authorization;
        const token =
            req.cookies?.token ||
            (authHeader && authHeader.startsWith("Bearer ")
                ? authHeader.slice(7).trim()
                : null);

        if (!token) {
            return res.status(401).json({
                msg: "No token, authorization denied",
                isAuthenticated: false,
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded?.user?._id || decoded?.userId || decoded?.id;
        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({ msg: "User not found", isAuthenticated: false });
        }

        res.json({ isAuthenticated: true, user });
    } catch (err) {
        return res.status(401).json({
            msg: "Token is invalid or expired",
            isAuthenticated: false,
        });
    }
});

// Update user's cart
router.put("/cart", authenticateUser, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ msg: "User not found" });

        const cartItems = req.body;
        if (!Array.isArray(cartItems)) {
            return res.status(400).json({ msg: "Invalid cart data format" });
        }

        user.cart = cartItems.map((item) => ({
            service: item.service,
            quantity: parseInt(item.quantity, 10) || 1,
            title: item.title || "",
            OurPrice: parseFloat(item.OurPrice || 0),
            total: parseFloat(item.OurPrice || 0) * (parseInt(item.quantity, 10) || 1),
            category: item.category || "",
            type: item.type || "",
            time: item.time || "",
            MRP: parseFloat(item.MRP || 0),
            description: Array.isArray(item.description) ? item.description : [],
            image: item.image || "",
        }));

        await user.save();
        res.json(user.cart);
    } catch (err) {
        console.error("Cart update error:", err);
        res.status(400).json({ msg: err.message });
    }
});

// Get user cart
router.get("/cart", authenticateUser, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ msg: "User not found" });

        res.json({ cart: user.cart || [] });
    } catch (err) {
        console.error("Get cart error:", err);
        res.status(500).json({ msg: "Server Error" });
    }
});

// Clear user's cart
router.delete("/cart", authenticateUser, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ msg: "User not found" });
        }

        user.cart = [];
        await user.save();
        res.json({ msg: "Cart cleared successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Server Error" });
    }
});

export default router;
