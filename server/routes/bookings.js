import express from "express";
import Payment from "../models/Payment.js";
import Service from "../models/Service.js";
import { authenticateUser, optionalAuthenticateUser } from "../middleware/auth.js";
import siteConfig, {
    isValidIndianPhone,
    isValidKotaLocality,
    isValidKotaPincode,
    isWithinKotaBounds,
    normalizeIndianPhone,
} from "../config/siteConfig.js";

const router = express.Router();

function isRazorpayConfigured() {
    const id = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    return Boolean(
        id &&
            secret &&
            !id.includes("your_razorpay") &&
            !secret.includes("your_razorpay") &&
            !id.includes("YOUR_RAZORPAY")
    );
}

function generateBookingId() {
    const now = new Date();
    const y = String(now.getFullYear()).slice(-2);
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `MHS-${y}${m}${d}-${rand}`;
}

export function validateKotaBookingPayload(body) {
    const {
        customerName,
        customerPhone,
        locality,
        address,
        pincode,
        city,
        state,
        coordinates,
        serviceCategory,
        items,
    } = body;

    if (!customerName || String(customerName).trim().length < 2) {
        return "Please enter your full name.";
    }

    if (!isValidIndianPhone(customerPhone)) {
        return "Please enter a valid 10-digit Indian mobile number (with or without +91).";
    }

    if (city && String(city).trim().toLowerCase() !== siteConfig.city.toLowerCase()) {
        return siteConfig.outOfAreaMessage;
    }

    if (state && String(state).trim().toLowerCase() !== siteConfig.state.toLowerCase()) {
        return siteConfig.outOfAreaMessage;
    }

    if (!locality || !isValidKotaLocality(locality)) {
        return siteConfig.outOfAreaMessage;
    }

    if (!address || String(address).trim().length < 5) {
        return "Please enter your house/hostel/flat number and street address.";
    }

    if (!isValidKotaPincode(pincode)) {
        return siteConfig.outOfAreaMessage;
    }

    if (coordinates && (coordinates.lat !== undefined || coordinates.lng !== undefined)) {
        const lat = Number(coordinates.lat);
        const lng = Number(coordinates.lng);
        if (!isWithinKotaBounds(lat, lng)) {
            return siteConfig.outOfAreaMessage;
        }
    }

    if (!serviceCategory && (!Array.isArray(items) || items.length === 0)) {
        return "Please select a service category or add a service to book.";
    }

    return null;
}

// Public payment/config capability check (never exposes secrets)
router.get("/config", (req, res) => {
    const enabled = isRazorpayConfigured();
    res.json({
        razorpayEnabled: enabled,
        razorpayKeyId: enabled ? process.env.RAZORPAY_KEY_ID : null,
        city: siteConfig.city,
        state: siteConfig.state,
        ownerName: siteConfig.ownerName,
        displayPhone: siteConfig.displayPhone,
        serviceRadiusKm: siteConfig.serviceRadiusKm,
    });
});

// Create a Pay-After-Service (or Quick) booking
router.post("/", optionalAuthenticateUser, async (req, res) => {
    try {
        const validationError = validateKotaBookingPayload(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const {
            serviceCategory,
            issueDescription = "",
            preferredDate = "",
            timeSlot = siteConfig.timeSlots[0],
            locality,
            address,
            landmark = "",
            pincode,
            coordinates,
            customerName,
            customerPhone,
            customerEmail = "",
            paymentMode = "PAY_AFTER_SERVICE",
            paymentRef = "",
            items = [],
        } = req.body;

        const resolvedPaymentMode =
            paymentMode === "UPI_QR" ? "UPI_QR" : "PAY_AFTER_SERVICE";
        const resolvedMethod =
            resolvedPaymentMode === "UPI_QR"
                ? "UPI / PhonePe QR (To be verified via screenshot)"
                : "Pay After Service (Cash / UPI on Visit)";
        const cleanPaymentRef = String(paymentRef || "").trim().slice(0, 80);

        const cleanPhone = normalizeIndianPhone(customerPhone);
        const bookingId = generateBookingId();
        const orderId = `order_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;

        let normalizedItems = [];
        let totalAmount = 0;

        if (Array.isArray(items) && items.length > 0) {
            normalizedItems = items.map((item) => {
                const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
                const rawPrice =
                    item.price !== null && item.price !== undefined && item.price !== ""
                        ? parseFloat(item.price)
                        : null;
                const lineTotal =
                    rawPrice !== null && !Number.isNaN(rawPrice) ? rawPrice * qty : null;
                if (lineTotal !== null) {
                    totalAmount += lineTotal;
                }
                return {
                    serviceId: item.serviceId || item._id || undefined,
                    image: item.image || "",
                    title: item.title || serviceCategory || "Home Service",
                    quantity: qty,
                    price: rawPrice,
                    total: lineTotal,
                };
            });
        } else {
            const matchedService = await Service.findOne({
                serviceName: new RegExp(`^${serviceCategory.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
            });
            normalizedItems = [
                {
                    serviceId: matchedService?._id,
                    image: matchedService?.serviceImage || "",
                    title: serviceCategory,
                    quantity: 1,
                    price: null,
                    total: null,
                },
            ];
        }

        const matchedLocality = siteConfig.localities.find(
            (loc) => loc.name.toLowerCase() === String(locality).trim().toLowerCase()
        );

        const resolvedCoords =
            coordinates?.lat && coordinates?.lng
                ? { lat: Number(coordinates.lat), lng: Number(coordinates.lng) }
                : matchedLocality
                  ? { lat: matchedLocality.lat, lng: matchedLocality.lng }
                  : siteConfig.mapCenter;

        const booking = new Payment({
            user: req.user?._id || undefined,
            bookingId,
            orderId,
            amount: Math.round(totalAmount * 100),
            currency: "INR",
            paymentMode: resolvedPaymentMode,
            paymentRef: cleanPaymentRef,
            status: "Pending",
            method: resolvedMethod,
            serviceCategory: serviceCategory || normalizedItems[0]?.title || "Home Service",
            issueDescription: String(issueDescription).trim(),
            preferredDate: preferredDate || new Date().toISOString().split("T")[0],
            timeSlot: timeSlot || siteConfig.timeSlots[0],
            city: siteConfig.city,
            state: siteConfig.state,
            locality: matchedLocality ? matchedLocality.name : String(locality).trim(),
            address: String(address).trim(),
            landmark: String(landmark).trim(),
            pincode: String(pincode).trim(),
            coordinates: resolvedCoords,
            items: normalizedItems,
            summary: {
                subtotal: Number(totalAmount.toFixed(2)),
                tax: 0,
                total: Number(totalAmount.toFixed(2)),
                itemCount: normalizedItems.reduce((sum, i) => sum + (i.quantity || 1), 0),
            },
            customerDetails: {
                name: String(customerName).trim(),
                email: String(customerEmail).trim() || req.user?.email || "",
                phone: cleanPhone,
            },
        });

        await booking.save();

        res.status(201).json({
            success: true,
            message: "Booking confirmed! Ajay Mahawar's team will reach out shortly.",
            booking,
        });
    } catch (error) {
        console.error("Error creating booking:", error);
        res.status(500).json({
            success: false,
            message: "Unable to save booking. Please call Ajay Mahawar at +91 9782403313.",
            error: error.message,
        });
    }
});

// Get logged-in user's bookings (by user ID or matching verified phone)
router.get("/my", authenticateUser, async (req, res) => {
    try {
        const query = req.user.phone
            ? {
                  $or: [
                      { user: req.user._id },
                      { "customerDetails.phone": req.user.phone },
                  ],
              }
            : { user: req.user._id };

        const bookings = await Payment.find(query).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        console.error("Error fetching user bookings:", error);
        res.status(500).json({ success: false, message: "Error fetching bookings" });
    }
});

export default router;
