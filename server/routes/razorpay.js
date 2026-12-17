import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";

import Payment from "../models/Payment.js";
import siteConfig, { normalizeIndianPhone } from "../config/siteConfig.js";
import { validateKotaBookingPayload } from "./bookings.js";
import { optionalAuthenticateUser } from "../middleware/auth.js";

const router = express.Router();
dotenv.config();

// Lazily initialize Razorpay only when real keys exist so server never crashes without them
function getRazorpayClient() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (
        !keyId ||
        !keySecret ||
        keyId.includes("your_razorpay") ||
        keySecret.includes("your_razorpay") ||
        keyId.includes("YOUR_RAZORPAY")
    ) {
        return null;
    }
    return new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
    });
}

// Test route to verify the router is working
router.get("/test", (req, res) => {
    res.json({
        message: "Razorpay routes are active",
        configured: Boolean(getRazorpayClient()),
    });
});

// Create order route (optional Razorpay mode)
router.post("/create-order", async (req, res) => {
    try {
        const razorpay = getRazorpayClient();
        if (!razorpay) {
            return res.status(503).json({
                success: false,
                message:
                    "Online Razorpay payment is not configured. Please use Pay After Service (Cash / UPI on Visit).",
            });
        }

        const { amount, currency, receipt, notes, bookingDetails } = req.body;

        if (bookingDetails) {
            const validationError = validateKotaBookingPayload(bookingDetails);
            if (validationError) {
                return res.status(400).json({ success: false, message: validationError });
            }
        }

        const options = {
            amount: parseInt(amount, 10),
            currency: currency || "INR",
            receipt,
            notes,
            payment_capture: 1,
        };

        if (notes && notes.items) {
            options.notes = {
                ...notes,
                items_summary: notes.items,
            };
        }

        const order = await razorpay.orders.create(options);
        res.json(order);
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({
            success: false,
            message: "Error creating Razorpay order",
            error: error.message,
        });
    }
});

// Verify payment route
router.post("/verify-payment", optionalAuthenticateUser, async (req, res) => {
    try {
        const razorpay = getRazorpayClient();
        if (!razorpay) {
            return res.status(503).json({
                success: false,
                message: "Razorpay is not configured on this server.",
            });
        }

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            orderDetails,
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Missing payment verification details",
            });
        }

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(sign)
            .digest("hex");

        if (razorpay_signature !== expectedSign) {
            return res.status(400).json({
                success: false,
                message: "Payment verification failed",
            });
        }

        const payment = await razorpay.payments.fetch(razorpay_payment_id);

        const now = new Date();
        const bookingId = `MHS-${String(now.getFullYear()).slice(-2)}${String(
            now.getMonth() + 1
        ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(
            1000 + Math.random() * 9000
        )}`;

        const newPayment = new Payment({
            user: req.user?._id || orderDetails?._id || undefined,
            bookingId,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amount: payment.amount,
            currency: payment.currency || "INR",
            paymentMode: "RAZORPAY",
            status: payment.status === "captured" ? "Confirmed" : "Pending",
            method: payment.method || "Razorpay Online",
            serviceCategory:
                orderDetails?.serviceCategory ||
                orderDetails?.items?.[0]?.title ||
                "Home Service",
            issueDescription: orderDetails?.issueDescription || "",
            preferredDate:
                orderDetails?.preferredDate || new Date().toISOString().split("T")[0],
            timeSlot: orderDetails?.timeSlot || siteConfig.timeSlots[0],
            city: siteConfig.city,
            state: siteConfig.state,
            locality: orderDetails?.locality || "",
            address: orderDetails?.address || "",
            landmark: orderDetails?.landmark || "",
            pincode: orderDetails?.pincode || "",
            coordinates: orderDetails?.coordinates || siteConfig.mapCenter,
            items: orderDetails?.items || [],
            summary: orderDetails?.summary || {},
            customerDetails: {
                name: orderDetails?.customerDetails?.name || "",
                email: orderDetails?.customerDetails?.email || "",
                phone: normalizeIndianPhone(orderDetails?.customerDetails?.phone || ""),
            },
            attempts: payment.count,
        });

        await newPayment.save();

        res.json({
            success: true,
            message: "Payment verified and booking saved successfully",
            paymentId: newPayment._id,
            booking: newPayment,
        });
    } catch (error) {
        console.error("Error in verify-payment:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get user bookings (legacy route kept compatible)
router.get("/bookings/:user", async (req, res) => {
    try {
        const bookings = await Payment.find({
            user: req.params.user,
        }).sort({ createdAt: -1 });

        res.json(bookings);
    } catch (error) {
        console.error("Error fetching bookings:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching bookings",
            error: error.message,
        });
    }
});

export default router;
