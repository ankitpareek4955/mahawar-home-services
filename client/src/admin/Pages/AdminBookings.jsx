import { useState, useEffect, useCallback } from "react";
import { getAllBookings, updateBookingStatus } from "../../utils/api";
import { format } from "date-fns";
import { Phone, MessageCircle, MapPin, Filter, Calendar } from "lucide-react";
import siteConfig from "../../config/siteConfig";

const STATUS_FLOW = ["Pending", "Confirmed", "Assigned", "Completed", "Cancelled"];

export default function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    const [filters, setFilters] = useState({
        status: "ALL",
        serviceCategory: "ALL",
        locality: "ALL",
    });

    const fetchBookings = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getAllBookings(filters);
            setBookings(data || []);
            setError(null);
        } catch {
            setError("Failed to load bookings. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    const handleStatusUpdate = async (bookingId, newStatus) => {
        try {
            setUpdatingId(bookingId);
            await updateBookingStatus(bookingId, newStatus);
            setBookings((prev) =>
                prev.map((b) => (b._id === bookingId ? { ...b, status: newStatus } : b))
            );
        } catch {
            alert("Failed to update booking status");
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "Pending":
            case "SERVICE_BOOKED":
                return "bg-amber-100 text-amber-900 border-amber-500";
            case "Confirmed":
                return "bg-blue-100 text-blue-900 border-blue-500";
            case "Assigned":
            case "PROVIDER_ASSIGNED":
                return "bg-purple-100 text-purple-900 border-purple-500";
            case "Completed":
            case "SERVICE_COMPLETED":
                return "bg-emerald-100 text-emerald-900 border-emerald-600";
            case "Cancelled":
                return "bg-red-100 text-red-800 border-red-400";
            default:
                return "bg-stone-100 text-stone-800 border-stone-400";
        }
    };

    const getMapsUrl = (booking) => {
        if (booking.coordinates?.lat && booking.coordinates?.lng) {
            return `https://www.google.com/maps?q=${booking.coordinates.lat},${booking.coordinates.lng}`;
        }
        const query = `${booking.address || ""}, ${booking.locality || ""}, Kota, Rajasthan ${booking.pincode || ""}`;
        return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    };

    const getCustomerWhatsAppUrl = (booking) => {
        const phone = String(booking.customerDetails?.phone || "").replace(/\D/g, "").slice(-10);
        const msg = `Namaste ${booking.customerDetails?.name || ""} ji, this is ${siteConfig.ownerName} from ${siteConfig.brandName} regarding your booking ${booking.bookingId || booking.orderId} (${booking.serviceCategory || "Home Service"}).`;
        return `https://wa.me/91${phone}?text=${encodeURIComponent(msg)}`;
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                        Manage Kota Bookings
                    </h1>
                    <p className="text-xs sm:text-sm text-stone-600">
                        Tap Call, WhatsApp, Maps, or update booking status directly from your phone.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={fetchBookings}
                    className="px-4 py-2 rounded-xl border-2 border-stone-900 bg-white hover:bg-amber-100 text-xs sm:text-sm font-bold"
                >
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white border-2 border-stone-900 rounded-2xl p-3 sm:p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-stone-500">
                    <Filter size={14} />
                    Filter Bookings
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
                        className="h-11 px-3 rounded-xl border border-stone-300 bg-stone-50 text-sm font-semibold outline-none"
                    >
                        <option value="ALL">All Statuses</option>
                        {STATUS_FLOW.map((st) => (
                            <option key={st} value={st}>
                                {st}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.serviceCategory}
                        onChange={(e) =>
                            setFilters((f) => ({ ...f, serviceCategory: e.target.value }))
                        }
                        className="h-11 px-3 rounded-xl border border-stone-300 bg-stone-50 text-sm font-semibold outline-none"
                    >
                        <option value="ALL">All Services</option>
                        {siteConfig.defaultServices.map((s) => (
                            <option key={s.serviceName} value={s.serviceName}>
                                {s.serviceName}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.locality}
                        onChange={(e) => setFilters((f) => ({ ...f, locality: e.target.value }))}
                        className="h-11 px-3 rounded-xl border border-stone-300 bg-stone-50 text-sm font-semibold outline-none"
                    >
                        <option value="ALL">All Kota Localities</option>
                        {siteConfig.localities.map((loc) => (
                            <option key={loc.name} value={loc.name}>
                                {loc.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="p-8 text-center font-semibold">Loading bookings...</div>
            ) : error ? (
                <div className="p-6 text-red-600 bg-red-50 rounded-2xl border border-red-300">
                    {error}
                </div>
            ) : bookings.length === 0 ? (
                <div className="p-10 text-center bg-white border-2 border-stone-900 rounded-2xl text-stone-600">
                    No bookings match the selected filters.
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => {
                        const phone = booking.customerDetails?.phone || "";
                        const name = booking.customerDetails?.name || "Customer";
                        return (
                            <div
                                key={booking._id}
                                className="bg-white rounded-2xl shadow-sm border-2 border-stone-900 overflow-hidden"
                            >
                                {/* Header */}
                                <div className="bg-amber-50 p-4 border-b border-stone-300 flex flex-wrap justify-between items-center gap-3">
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-mono font-extrabold text-sm bg-stone-900 text-amber-300 px-2.5 py-0.5 rounded-lg">
                                                {booking.bookingId || `#${booking.orderId?.slice(-6)}`}
                                            </span>
                                            <span className="font-bold text-stone-900">
                                                {booking.serviceCategory || booking.items?.[0]?.title}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-600 mt-1 flex items-center gap-1.5">
                                            <Calendar size={12} />
                                            {format(new Date(booking.createdAt), "dd MMM yyyy, p")}
                                            {booking.preferredDate && (
                                                <span>
                                                    {" "}
                                                    • Visit: {booking.preferredDate} ({booking.timeSlot})
                                                </span>
                                            )}
                                        </p>
                                    </div>

                                    <span
                                        className={`px-3 py-1 text-xs font-extrabold rounded-full border uppercase ${getStatusBadge(
                                            booking.status
                                        )}`}
                                    >
                                        {String(booking.status || "Pending").replace(/_/g, " ")}
                                    </span>
                                </div>

                                {/* Body */}
                                <div className="p-4 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 space-y-1">
                                            <p className="text-xs font-bold uppercase text-stone-500">
                                                Customer
                                            </p>
                                            <p className="font-bold text-stone-900 text-base">
                                                {name}
                                            </p>
                                            <p className="text-stone-700 font-medium">
                                                +91 {phone}
                                            </p>
                                            {booking.issueDescription && (
                                                <p className="text-xs text-stone-600 pt-1">
                                                    Issue: {booking.issueDescription}
                                                </p>
                                            )}
                                        </div>

                                        <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 space-y-1">
                                            <p className="text-xs font-bold uppercase text-stone-500">
                                                Kota Location & Payment
                                            </p>
                                            <p className="font-bold text-stone-900">
                                                {booking.locality || "Kota"}{" "}
                                                {booking.pincode ? `(${booking.pincode})` : ""}
                                            </p>
                                            <p className="text-xs text-stone-700">
                                                {booking.address}
                                                {booking.landmark ? ` • Near ${booking.landmark}` : ""}
                                            </p>
                                            <p className="text-xs font-bold text-emerald-700 pt-1">
                                                {booking.paymentMode === "RAZORPAY" &&
                                                booking.summary?.total > 0
                                                    ? `Paid Online (Razorpay) • ₹${booking.summary.total}`
                                                    : booking.paymentMode === "UPI_QR"
                                                      ? "As per location / quote • UPI / PhonePe QR (Verify Screenshot)"
                                                      : "As per location / quote • Pay After Service (Cash/UPI)"}
                                            </p>
                                            {booking.paymentRef && (
                                                <p className="text-xs font-mono font-bold text-purple-800">
                                                    UTR / Ref ID: {booking.paymentRef}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* One-Tap Action Buttons */}
                                    <div className="flex flex-wrap gap-2">
                                        {phone && (
                                            <>
                                                <a
                                                    href={`tel:+91${phone}`}
                                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold"
                                                >
                                                    <Phone size={15} />
                                                    Call Customer
                                                </a>
                                                <a
                                                    href={getCustomerWhatsAppUrl(booking)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold"
                                                >
                                                    <MessageCircle size={15} />
                                                    WhatsApp Customer
                                                </a>
                                            </>
                                        )}
                                        <a
                                            href={getMapsUrl(booking)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold"
                                        >
                                            <MapPin size={15} />
                                            Open Location in Maps
                                        </a>
                                    </div>

                                    {/* Simple Status Step Buttons */}
                                    <div className="pt-2 border-t border-stone-200">
                                        <p className="text-xs font-bold uppercase text-stone-500 mb-2">
                                            Update Status:
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {STATUS_FLOW.map((st) => {
                                                const active = booking.status === st;
                                                return (
                                                    <button
                                                        key={st}
                                                        type="button"
                                                        disabled={updatingId === booking._id}
                                                        onClick={() =>
                                                            handleStatusUpdate(booking._id, st)
                                                        }
                                                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                                                            active
                                                                ? "bg-stone-900 text-white border-stone-900"
                                                                : "bg-stone-50 hover:bg-amber-100 text-stone-800 border-stone-300"
                                                        }`}
                                                    >
                                                        {st}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
