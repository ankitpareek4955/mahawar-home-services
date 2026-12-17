import express from "express";
import Payment from "../models/Payment.js";
import Service from "../models/Service.js";
import { authenticateAdmin } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateAdmin);

const getDateRange = (range) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (range) {
        case "today":
            return { createdAt: { $gte: today } };
        case "week": {
            const weekAgo = new Date(today);
            weekAgo.setDate(weekAgo.getDate() - 7);
            return { createdAt: { $gte: weekAgo } };
        }
        case "month": {
            const monthAgo = new Date(today);
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            return { createdAt: { $gte: monthAgo } };
        }
        case "year": {
            const yearAgo = new Date(today);
            yearAgo.setFullYear(yearAgo.getFullYear() - 1);
            return { createdAt: { $gte: yearAgo } };
        }
        default:
            return {};
    }
};

router.get("/stats", async (req, res) => {
    try {
        const timeRange = req.query.timeRange || "all";
        const dateFilter = getDateRange(timeRange);

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        const [payments, allBookingsCount, todaysBookingsCount, statusCountsAgg, totalServices] =
            await Promise.all([
                Payment.find(dateFilter)
                    .sort({ createdAt: -1 })
                    .populate("user", "first_name last_name email phone")
                    .lean(),
                Payment.countDocuments({}),
                Payment.countDocuments({ createdAt: { $gte: startOfToday } }),
                Payment.aggregate([
                    { $group: { _id: "$status", count: { $sum: 1 } } },
                ]),
                Service.countDocuments({}),
            ]);

        const statusMap = statusCountsAgg.reduce((acc, row) => {
            acc[row._id] = row.count;
            return acc;
        }, {});

        const pendingCount = (statusMap["Pending"] || 0) + (statusMap["SERVICE_BOOKED"] || 0);
        const confirmedCount = statusMap["Confirmed"] || 0;
        const assignedCount = (statusMap["Assigned"] || 0) + (statusMap["PROVIDER_ASSIGNED"] || 0);
        const completedCount = (statusMap["Completed"] || 0) + (statusMap["SERVICE_COMPLETED"] || 0);
        const cancelledCount = statusMap["Cancelled"] || 0;

        const revenueStats = payments.reduce(
            (acc, payment) => {
                if (payment.status !== "Cancelled") {
                    acc.total += payment.summary?.total || (payment.amount ? payment.amount / 100 : 0);
                    acc.count += 1;
                }
                return acc;
            },
            { total: 0, count: 0 }
        );

        const serviceStats = await Payment.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: { $ne: "Cancelled" },
                    "items.title": { $exists: true },
                },
            },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.title",
                    totalSales: { $sum: "$items.quantity" },
                    revenue: { $sum: "$items.total" },
                },
            },
            { $match: { _id: { $ne: null } } },
            { $sort: { revenue: -1 } },
            { $limit: 10 },
        ]);

        const monthlyRevenue = await Payment.aggregate([
            {
                $match: {
                    status: { $ne: "Cancelled" },
                    createdAt: {
                        $gte: new Date(new Date().setFullYear(new Date().getFullYear() - 1)),
                    },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" },
                    },
                    total: { $sum: "$summary.total" },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
        ]);

        const formattedMonthlyRevenue = monthlyRevenue.map((item) => ({
            month: new Date(item._id.year, item._id.month - 1).toLocaleString("default", {
                month: "short",
            }),
            total: item.total || 0,
            count: item.count,
        }));

        res.json({
            totalPayments: payments.length,
            totalBookingsAllTime: allBookingsCount,
            totalServices,
            summaryCards: {
                todaysBookings: todaysBookingsCount,
                pending: pendingCount,
                confirmed: confirmedCount,
                assigned: assignedCount,
                completed: completedCount,
                cancelled: cancelledCount,
            },
            revenue: revenueStats,
            monthlyRevenue: formattedMonthlyRevenue,
            topServices: serviceStats,
            recentPayments: payments.slice(0, 8),
            timeRange,
        });
    } catch (error) {
        console.error("Dashboard Error:", error);
        res.status(500).json({
            message: "Error fetching dashboard stats",
            error: error.message,
        });
    }
});

export default router;
