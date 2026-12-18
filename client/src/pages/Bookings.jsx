import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { BACKEND_BASE_URL, getUserBookings } from "../utils/api";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { ImageOff, MapPin, MessageCircle, Phone } from "lucide-react";
import siteConfig, { buildBookingWhatsAppUrl } from "../config/siteConfig";

export default function Bookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthenticated) {
            setLoading(false);
            navigate("/");
            return;
        }

        const fetchBookings = async () => {
            try {
                if (user && user._id) {
                    const data = await getUserBookings(user._id);
                    setBookings(data || []);
                    setError(null);
                } else {
                    setError("User session missing. Please login again.");
                }
            } catch {
                setError("Failed to load bookings. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, [isAuthenticated, user, navigate]);

    if (loading) {
        return <div className="py-12 text-center font-semibold">Loading your bookings...</div>;
    }

    if (error) {
        return (
            <div className="py-8">
                <h1 className="text-2xl sm:text-3xl font-extrabold mb-4">Your Bookings</h1>
                <p className="text-red-600">{error}</p>
            </div>
        );
    }

    if (bookings.length === 0) {
        return (
            <div className="py-16 text-center space-y-4">
                <h1 className="text-2xl sm:text-3xl font-extrabold">Your Bookings</h1>
                <p className="text-stone-600">You have not made any bookings yet.</p>
                <button
                    onClick={() => navigate("/")}
                    className="px-5 py-2.5 rounded-xl bg-orange-600 text-white font-bold text-sm"
                >
                    Book a Service in Kota
                </button>
            </div>
        );
    }

    return (
        <div className="py-4 space-y-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">Your Bookings</h1>
            <div className="space-y-5">
                {bookings.map((booking) => (
                    <div
                        key={booking._id || booking.orderId}
                        className="bg-white rounded-2xl shadow-sm border-2 border-stone-900 overflow-hidden"
                    >
                        <div className="bg-amber-100 flex flex-wrap justify-between items-center gap-3 p-4 border-b border-stone-900">
                            <div className="flex flex-wrap gap-6 text-sm">
                                <div>
                                    <span className="text-xs font-bold uppercase text-stone-500 block">
                                        Booking ID
                                    </span>
                                    <span className="font-bold font-mono">
                                        {booking.bookingId || `#${booking.orderId.slice(-8)}`}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-xs font-bold uppercase text-stone-500 block">
                                        Booked On
                                    </span>
                                    <span>
                                        {format(new Date(booking.createdAt), "dd MMM yyyy, p")}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-xs font-bold uppercase text-stone-500 block">
                                        Payment
                                    </span>
                                    <span>{booking.method || "Pay After Service"}</span>
                                    {booking.paymentRef && (
                                        <span className="block text-xs font-mono text-purple-800">
                                            UTR: {booking.paymentRef}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <span className="px-3 py-1 text-xs font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-600 uppercase">
                                {String(booking.status || "Pending").replace(/_/g, " ")}
                            </span>
                        </div>

                        <div className="p-4 sm:p-5 space-y-4">
                            {booking.locality && (
                                <div className="flex items-start gap-2 text-sm text-stone-700 bg-stone-50 p-3 rounded-xl border border-stone-200">
                                    <MapPin size={16} className="text-orange-600 mt-0.5 shrink-0" />
                                    <span>
                                        {booking.address}, {booking.locality}, Kota - {booking.pincode}
                                        {booking.preferredDate
                                            ? ` • ${booking.preferredDate} (${booking.timeSlot})`
                                            : ""}
                                    </span>
                                </div>
                            )}

                            <div className="divide-y divide-dashed divide-stone-300">
                                {(booking.items || []).map((item, idx) => (
                                    <div key={idx} className="py-3 flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            {item.image ? (
                                                <img
                                                    src={`${BACKEND_BASE_URL}/${item.image}`}
                                                    alt={item.title}
                                                    className="w-14 h-12 object-cover rounded-lg border border-stone-300"
                                                />
                                            ) : (
                                                <div className="w-14 h-12 flex items-center justify-center bg-stone-100 rounded-lg border border-stone-200">
                                                    <ImageOff size={15} className="text-stone-400" />
                                                </div>
                                            )}
                                            <div>
                                                <h3 className="font-bold text-sm text-stone-900">
                                                    {item.title}
                                                </h3>
                                                <p className="text-xs text-stone-600">
                                                    Qty: {item.quantity || 1} • As per location &amp; work
                                                </p>
                                            </div>
                                        </div>
                                        <p className="font-semibold text-xs text-stone-600">
                                            {booking.paymentMode === "RAZORPAY" && item.total > 0
                                                ? `Paid (₹${Number(item.total)})`
                                                : "Quote by location"}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-200">
                                <p className="font-bold text-sm text-stone-800">
                                    {booking.paymentMode === "RAZORPAY" && booking.summary?.total > 0
                                        ? `Paid Online: ₹${Number(booking.summary.total)}`
                                        : "Charges: As per location & work"}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <a
                                        href={buildBookingWhatsAppUrl(booking)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                                    >
                                        <MessageCircle size={14} />
                                        WhatsApp {siteConfig.ownerName}
                                    </a>
                                    <a
                                        href={siteConfig.telLink}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                                    >
                                        <Phone size={14} />
                                        Call {siteConfig.displayPhone}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
