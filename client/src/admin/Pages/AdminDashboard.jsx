import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getDashboardStats } from "../../utils/api";
import {
    Calendar,
    Clock,
    CheckCircle2,
    CheckCheck,
    TrendingUp,
    Phone,
    ArrowRight,
} from "lucide-react";
import siteConfig from "../../config/siteConfig";

const SummaryCard = ({ title, value, icon: Icon, cardClass, iconClass }) => (
    <div className={`p-4 sm:p-5 rounded-2xl border-2 border-stone-900 shadow-sm ${cardClass}`}>
        <div className="flex items-center justify-between gap-2">
            <div>
                <p className="text-xs font-bold uppercase tracking-wide text-stone-600">
                    {title}
                </p>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-1">
                    {value}
                </h3>
            </div>
            <div className={`p-3 rounded-xl ${iconClass}`}>
                <Icon size={22} className="text-white" />
            </div>
        </div>
    </div>
);

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [timeRange, setTimeRange] = useState("all");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getDashboardStats(timeRange);
                setStats(data);
            } catch (err) {
                setError(err?.message || "Failed to load dashboard stats");
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [timeRange]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-red-50 border border-red-300 rounded-2xl text-center space-y-3">
                <p className="text-red-700 font-semibold">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-stone-900 text-white px-4 py-2 rounded-xl text-sm font-bold"
                >
                    Retry
                </button>
            </div>
        );
    }

    const cards = stats?.summaryCards || {
        todaysBookings: 0,
        pending: 0,
        confirmed: 0,
        completed: 0,
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                        Namaste {siteConfig.ownerName}
                    </h1>
                    <p className="text-xs sm:text-sm text-stone-600">
                        Kota bookings summary & quick actions
                    </p>
                </div>

                <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="bg-white border-2 border-stone-900 rounded-xl px-3 py-2 text-sm font-bold outline-none"
                >
                    <option value="all">All Time</option>
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                </select>
            </div>

            {/* 4 Key Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <SummaryCard
                    title="Today's Bookings"
                    value={cards.todaysBookings}
                    icon={Calendar}
                    cardClass="bg-amber-100"
                    iconClass="bg-orange-600"
                />
                <SummaryCard
                    title="Pending"
                    value={cards.pending}
                    icon={Clock}
                    cardClass="bg-yellow-50"
                    iconClass="bg-amber-600"
                />
                <SummaryCard
                    title="Confirmed"
                    value={cards.confirmed}
                    icon={CheckCircle2}
                    cardClass="bg-blue-50"
                    iconClass="bg-blue-600"
                />
                <SummaryCard
                    title="Completed"
                    value={cards.completed}
                    icon={CheckCheck}
                    cardClass="bg-emerald-50"
                    iconClass="bg-emerald-600"
                />
            </div>

            {/* Revenue + Quick Link */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border-2 border-stone-900 rounded-2xl p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase text-stone-500">
                            Active Services &amp; Quote Model ({timeRange})
                        </p>
                        <p className="text-2xl font-extrabold text-stone-900 mt-1">
                            {stats?.totalServices ?? 5} Categories Active
                        </p>
                        <p className="text-xs text-stone-600 mt-1">
                            {stats?.revenue?.count || 0} bookings • Quotes confirmed by location
                        </p>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-600 text-white">
                        <TrendingUp size={24} />
                    </div>
                </div>

                <Link
                    to="/admin/bookings"
                    className="bg-stone-900 hover:bg-orange-600 text-white rounded-2xl p-5 flex items-center justify-between transition"
                >
                    <div>
                        <p className="text-xs uppercase font-bold text-amber-300">
                            Manage Requests
                        </p>
                        <p className="text-xl font-extrabold mt-1">
                            Open All Bookings ({stats?.totalBookingsAllTime || 0})
                        </p>
                        <p className="text-xs text-stone-300 mt-1">
                            Call customers, open Kota map pins & update status
                        </p>
                    </div>
                    <ArrowRight size={24} />
                </Link>
            </div>

            {/* Recent Bookings Mobile-Friendly List */}
            <div className="bg-white border-2 border-stone-900 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-lg font-extrabold text-stone-900">
                        Recent Bookings
                    </h2>
                    <Link
                        to="/admin/bookings"
                        className="text-xs font-bold text-orange-700 hover:underline"
                    >
                        View & Filter All →
                    </Link>
                </div>

                {!stats?.recentPayments?.length ? (
                    <p className="text-sm text-stone-500 py-4 text-center">
                        No bookings recorded yet.
                    </p>
                ) : (
                    <div className="divide-y divide-stone-200">
                        {stats.recentPayments.map((b) => {
                            const phone = b.customerDetails?.phone || b.user?.phone || "";
                            const name =
                                b.customerDetails?.name ||
                                `${b.user?.first_name || ""} ${b.user?.last_name || ""}`.trim() ||
                                "Customer";
                            return (
                                <div
                                    key={b._id}
                                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                >
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-mono text-xs font-bold bg-amber-100 px-2 py-0.5 rounded">
                                                {b.bookingId || b.orderId?.slice(-6)}
                                            </span>
                                            <span className="font-bold text-sm text-stone-900">
                                                {name}
                                            </span>
                                            <span className="text-xs text-stone-600">
                                                • {b.serviceCategory || b.items?.[0]?.title}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-500 mt-0.5">
                                            {b.locality ? `${b.locality}, Kota` : "Kota"} •{" "}
                                            {new Date(b.createdAt).toLocaleDateString("en-IN")} •{" "}
                                            {b.paymentMode === "RAZORPAY" && b.summary?.total > 0
                                                ? `Paid ₹${b.summary.total}`
                                                : "As per location / quote"}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {phone && (
                                            <a
                                                href={`tel:+91${phone}`}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-600 text-white text-xs font-bold"
                                            >
                                                <Phone size={12} />
                                                Call
                                            </a>
                                        )}
                                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-stone-100 border border-stone-300">
                                            {String(b.status || "Pending").replace(/_/g, " ")}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
