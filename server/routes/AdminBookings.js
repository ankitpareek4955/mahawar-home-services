import express from "express";
import Payment from "../models/Payment.js";
import { authenticateAdmin } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateAdmin);

// Get all bookings with optional filters
router.get("/", async (req, res) => {
    try {
        const { status, serviceCategory, locality } = req.query;
        const filter = {};

        if (status && status !== "ALL") {
            filter.status = status;
        }
        if (serviceCategory && serviceCategory !== "ALL") {
            filter.serviceCategory = serviceCategory;
        }
        if (locality && locality !== "ALL") {
            filter.locality = locality;
        }

        const bookings = await Payment.find(filter)
            .sort({ createdAt: -1 })
            .populate("user", "first_name last_name email phone");
        res.json(bookings);
    } catch (error) {
        console.error("Error fetching bookings:", error);
        res.status(500).json({ message: "Error fetching bookings" });
    }
});

// Update booking status
router.put("/:bookingId/status", async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { status } = req.body;

        const validStatuses = [
            "Pending",
            "Confirmed",
            "Assigned",
            "Completed",
            "Cancelled",
            "SERVICE_BOOKED",
            "PROVIDER_ASSIGNED",
            "SERVICE_COMPLETED",
        ];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const booking = await Payment.findByIdAndUpdate(
            bookingId,
            { status },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        res.json(booking);
    } catch (error) {
        console.error("Error updating booking status:", error);
        res.status(500).json({ message: "Error updating booking status" });
    }
});

export default router;
