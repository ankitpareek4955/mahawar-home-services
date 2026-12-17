import { CheckCircle2, Phone, MessageCircle, MapPin, Calendar, Clock } from "lucide-react";
import siteConfig, { buildBookingWhatsAppUrl } from "../config/siteConfig";

export default function BookingConfirmationCard({ booking, onBookAnother }) {
    if (!booking) return null;

    const whatsappUrl = buildBookingWhatsAppUrl(booking);

    return (
        <div className="bg-white border-2 border-emerald-500 rounded-2xl shadow-lg p-5 sm:p-8 max-w-2xl mx-auto">
            <div className="flex items-start gap-3 pb-4 border-b border-stone-200">
                <div className="p-2.5 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                    <CheckCircle2 size={28} />
                </div>
                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Booking Confirmed
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold text-stone-900 mt-0.5">
                        Thank you, {booking.customerDetails?.name || "Customer"}!
                    </h3>
                    <p className="text-sm text-stone-600 mt-1">
                        Your request has been saved. Send it on WhatsApp so{" "}
                        <span className="font-semibold text-stone-800">{siteConfig.ownerName}</span>{" "}
                        can assign your technician right away.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-5 text-sm">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                    <span className="text-xs text-stone-500 uppercase font-semibold block">
                        Booking ID
                    </span>
                    <span className="text-base font-bold text-stone-900 font-mono">
                        {booking.bookingId || booking.orderId}
                    </span>
                </div>
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-3">
                    <span className="text-xs text-stone-500 uppercase font-semibold block">
                        Service
                    </span>
                    <span className="text-base font-bold text-stone-900">
                        {booking.serviceCategory || booking.items?.[0]?.title || "Home Service"}
                    </span>
                </div>
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 flex items-start gap-2">
                    <Calendar size={16} className="text-orange-600 mt-0.5 shrink-0" />
                    <div>
                        <span className="text-xs text-stone-500 uppercase font-semibold block">
                            Date & Slot
                        </span>
                        <span className="font-medium text-stone-800">
                            {booking.preferredDate || "Today"} • {booking.timeSlot}
                        </span>
                    </div>
                </div>
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 flex items-start gap-2">
                    <Clock size={16} className="text-orange-600 mt-0.5 shrink-0" />
                    <div>
                        <span className="text-xs text-stone-500 uppercase font-semibold block">
                            Payment Mode
                        </span>
                        <span className="font-medium text-stone-800">
                            {booking.paymentMode === "RAZORPAY"
                                ? `Paid Online (₹${booking.summary?.total || 0})`
                                : `Pay After Service (Cash/UPI) • Est. ₹${booking.summary?.total || 149}`}
                        </span>
                    </div>
                </div>
                <div className="sm:col-span-2 bg-stone-50 border border-stone-200 rounded-xl p-3 flex items-start gap-2">
                    <MapPin size={16} className="text-orange-600 mt-0.5 shrink-0" />
                    <div>
                        <span className="text-xs text-stone-500 uppercase font-semibold block">
                            Kota Address
                        </span>
                        <span className="font-medium text-stone-800">
                            {booking.address}
                            {booking.landmark ? ` (Near ${booking.landmark})` : ""},{" "}
                            {booking.locality}, Kota, Rajasthan - {booking.pincode}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-md transition"
                >
                    <MessageCircle size={20} />
                    Send Booking on WhatsApp
                </a>
                <a
                    href={siteConfig.telLink}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-base shadow-md transition"
                >
                    <Phone size={20} />
                    Call {siteConfig.ownerName} ({siteConfig.displayPhone})
                </a>
            </div>

            {onBookAnother && (
                <div className="mt-4 text-center">
                    <button
                        type="button"
                        onClick={onBookAnother}
                        className="text-sm font-semibold text-stone-600 hover:text-stone-900 underline underline-offset-4"
                    >
                        Book Another Service
                    </button>
                </div>
            )}
        </div>
    );
}
