import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImageOff, MapPin, PackageOpen, CheckCircle2, Phone } from "lucide-react";
import { CartContext } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { cart } from "../assets";
import {
    BACKEND_BASE_URL,
    createQuickBooking,
    createRazorpayOrder,
    getBookingConfig,
    verifyRazorpayPayment,
} from "../utils/api";
import siteConfig, {
    isValidIndianPhone,
    isValidKotaPincode,
    isWithinKotaBounds,
    normalizeIndianPhone,
} from "../config/siteConfig";
import KotaMapPicker from "../components/KotaMapPicker";
import BookingConfirmationCard from "../components/BookingConfirmationCard";
import UpiQrPaymentCard from "../components/UpiQrPaymentCard";
import { useLanguage } from "../context/LanguageContext";

export default function Cart() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const {
        cartServices,
        addToCart,
        removeFromCart,
        clearCart,
        getCartSubTotal,
        getCartTotal,
    } = useContext(CartContext);

    const { t } = useLanguage();
    const [razorpayConfig, setRazorpayConfig] = useState({
        razorpayEnabled: false,
        razorpayKeyId: null,
    });
    const [paymentMode, setPaymentMode] = useState("PAY_AFTER_SERVICE");
    const [paymentRef, setPaymentRef] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [confirmedBooking, setConfirmedBooking] = useState(null);

    const [form, setForm] = useState({
        customerName: "",
        customerPhone: "",
        locality: "",
        address: "",
        landmark: "",
        pincode: "",
        preferredDate: new Date().toISOString().split("T")[0],
        timeSlot: siteConfig.timeSlots[0].value,
    });
    const [coordinates, setCoordinates] = useState(siteConfig.mapCenter);

    useEffect(() => {
        getBookingConfig().then(setRazorpayConfig);
        try {
            const saved = JSON.parse(localStorage.getItem("mhs_selected_location") || "null");
            if (saved?.locality) {
                setForm((prev) => ({
                    ...prev,
                    locality: prev.locality || saved.locality,
                    pincode: prev.pincode || saved.pincode || "",
                }));
                if (saved.lat && saved.lng) {
                    setCoordinates({ lat: saved.lat, lng: saved.lng });
                }
            }
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        if (user) {
            setForm((prev) => ({
                ...prev,
                customerName:
                    prev.customerName ||
                    `${user.first_name || ""} ${user.last_name || ""}`.trim(),
                customerPhone: prev.customerPhone || user.phone || "",
            }));
        }
    }, [user]);

    const sortedCartServices = [...cartServices].sort((a, b) =>
        (a.category || "").localeCompare(b.category || "")
    );

    if (confirmedBooking) {
        return (
            <div className="py-6">
                <BookingConfirmationCard
                    booking={confirmedBooking}
                    onBookAnother={() => {
                        setConfirmedBooking(null);
                        navigate("/");
                    }}
                />
            </div>
        );
    }

    if (sortedCartServices.length === 0) {
        return (
            <div className="min-h-[65vh] flex flex-col items-center justify-center py-8 text-center px-4">
                <img src={cart} alt="Empty Cart" className="h-14 mb-4" />
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mb-2">
                    Your Service Cart is Empty
                </h1>
                <p className="text-sm sm:text-base text-stone-600 max-w-md">
                    Browse our Kota home services or use Quick Booking to schedule a visit right away.
                </p>
                <div className="flex flex-wrap gap-3 mt-6 justify-center">
                    <button
                        onClick={() => navigate("/")}
                        className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold rounded-xl shadow transition"
                    >
                        Explore Kota Services
                    </button>
                    <a
                        href={siteConfig.telLink}
                        className="inline-flex items-center gap-2 px-5 py-3 border-2 border-stone-900 rounded-xl text-sm font-bold hover:bg-stone-900 hover:text-white transition"
                    >
                        <Phone size={16} />
                        Call {siteConfig.displayPhone}
                    </a>
                </div>
            </div>
        );
    }

    const handleLocalityChange = (localityName) => {
        const matched = siteConfig.localities.find((l) => l.name === localityName);
        setForm((prev) => ({
            ...prev,
            locality: localityName,
            pincode: matched?.pincode || prev.pincode,
        }));
        if (matched) {
            setCoordinates({ lat: matched.lat, lng: matched.lng });
        }
        setError("");
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        setError("");

        if (!form.locality) {
            setError(siteConfig.outOfAreaMessage);
            return;
        }
        if (!form.address || form.address.trim().length < 5) {
            setError("Please enter your full address (house/hostel/flat/floor number).");
            return;
        }
        if (!isValidKotaPincode(form.pincode)) {
            setError(siteConfig.outOfAreaMessage);
            return;
        }
        if (!isWithinKotaBounds(coordinates.lat, coordinates.lng)) {
            setError(siteConfig.outOfAreaMessage);
            return;
        }
        if (!form.customerName || form.customerName.trim().length < 2) {
            setError("Please enter your full name.");
            return;
        }
        if (!isValidIndianPhone(form.customerPhone)) {
            setError("Please enter a valid 10-digit Indian mobile number.");
            return;
        }

        const cleanPhone = normalizeIndianPhone(form.customerPhone);
        const total = parseFloat(getCartTotal());
        const subtotal = parseFloat(getCartSubTotal());

        const itemsPayload = sortedCartServices.map((service) => ({
            serviceId: service._id,
            image: service.image || "",
            title: service.title,
            quantity: service.quantity,
            price: Number(service.OurPrice),
            total: Number(service.OurPrice) * service.quantity,
        }));

        const bookingPayload = {
            serviceCategory: sortedCartServices[0]?.category || "Home Service",
            preferredDate: form.preferredDate,
            timeSlot: form.timeSlot,
            city: siteConfig.city,
            state: siteConfig.state,
            locality: form.locality,
            address: form.address.trim(),
            landmark: form.landmark.trim(),
            pincode: form.pincode.trim(),
            coordinates,
            customerName: form.customerName.trim(),
            customerPhone: cleanPhone,
            customerEmail: user?.email || "",
            paymentMode,
            paymentRef: paymentMode === "UPI_QR" ? paymentRef.trim() : "",
            items: itemsPayload,
        };

        try {
            setSubmitting(true);

            if (
                paymentMode === "RAZORPAY" &&
                razorpayConfig.razorpayEnabled &&
                window.Razorpay
            ) {
                const order = await createRazorpayOrder({
                    amount: Math.round(total * 100),
                    currency: "INR",
                    receipt: `receipt_${Date.now()}`,
                    bookingDetails: bookingPayload,
                });

                const options = {
                    key: razorpayConfig.razorpayKeyId,
                    amount: Math.round(total * 100),
                    currency: "INR",
                    name: siteConfig.brandName,
                    description: `Kota Service Booking: ₹${total}`,
                    order_id: order.id,
                    handler: async (response) => {
                        try {
                            const verification = await verifyRazorpayPayment({
                                razorpay_order_id: order.id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                orderDetails: {
                                    ...bookingPayload,
                                    _id: user?._id,
                                    items: itemsPayload,
                                    summary: {
                                        subtotal,
                                        tax: 0,
                                        total,
                                        itemCount: sortedCartServices.length,
                                    },
                                    customerDetails: {
                                        name: bookingPayload.customerName,
                                        email: bookingPayload.customerEmail,
                                        phone: cleanPhone,
                                    },
                                },
                            });

                            if (verification.success && verification.booking) {
                                await clearCart();
                                setConfirmedBooking(verification.booking);
                            } else {
                                setError("Payment verification failed. Please contact support.");
                            }
                        } catch (err) {
                            setError(err.message || "Payment verification failed.");
                        } finally {
                            setSubmitting(false);
                        }
                    },
                    prefill: {
                        name: bookingPayload.customerName,
                        email: bookingPayload.customerEmail,
                        contact: cleanPhone,
                    },
                    theme: { color: "#ea580c" },
                };

                const razorpayInstance = new window.Razorpay(options);
                razorpayInstance.open();
                return;
            }

            // Default: Pay After Service
            const res = await createQuickBooking(bookingPayload);
            if (res?.booking) {
                await clearCart();
                setConfirmedBooking(res.booking);
            }
        } catch (err) {
            setError(err?.message || "Unable to complete booking. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const categories = Array.from(new Set(sortedCartServices.map((s) => s.category || "Services")));

    return (
        <div className="py-4 space-y-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                Your Service Cart & Checkout
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Cart Items */}
                <div className="lg:col-span-7 bg-white border-2 border-stone-900 rounded-2xl p-4 sm:p-6 space-y-5">
                    {categories.map((category) => (
                        <div key={category} className="space-y-3">
                            <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                                <PackageOpen size={17} className="text-emerald-600" />
                                <h2 className="text-emerald-700 text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                                    {category}
                                </h2>
                            </div>

                            {sortedCartServices
                                .filter((s) => (s.category || "Services") === category)
                                .map((service) => (
                                    <div
                                        key={service._id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-dashed border-stone-300 last:border-0"
                                    >
                                        <div className="flex items-center gap-3">
                                            {service.image ? (
                                                <img
                                                    src={`${BACKEND_BASE_URL}/${service.image}`}
                                                    alt={service.title}
                                                    className="w-16 h-14 object-cover rounded-lg border border-stone-300 bg-stone-100 shrink-0"
                                                />
                                            ) : (
                                                <div className="w-16 h-14 flex items-center justify-center border border-stone-300 bg-stone-100 rounded-lg shrink-0">
                                                    <ImageOff size={16} className="text-stone-400" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-bold text-sm sm:text-base text-stone-900">
                                                    {service.title}
                                                </p>
                                                <p className="text-sm font-semibold text-orange-700">
                                                    ₹{service.OurPrice}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-4">
                                            <div className="w-24 h-9 flex items-center border-2 border-stone-900 rounded-lg overflow-hidden text-sm font-bold">
                                                <button
                                                    type="button"
                                                    onClick={() => removeFromCart(service)}
                                                    className="w-8 h-full bg-amber-200 hover:bg-amber-300 border-r border-stone-900"
                                                >
                                                    -
                                                </button>
                                                <span className="flex-1 text-center bg-white">
                                                    {service.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => addToCart(service)}
                                                    className="w-8 h-full bg-amber-200 hover:bg-amber-300 border-l border-stone-900"
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <p className="font-bold text-sm min-w-[60px] text-right">
                                                ₹{Number(service.OurPrice) * service.quantity}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    ))}

                    <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center justify-between">
                        <span className="font-bold text-stone-800">Estimated Total</span>
                        <span className="text-xl font-extrabold text-stone-900">
                            ₹{getCartTotal()}
                        </span>
                    </div>
                </div>

                {/* Right: Kota Checkout Form */}
                <form
                    onSubmit={handleCheckout}
                    className="lg:col-span-5 bg-white border-2 border-stone-900 rounded-2xl p-4 sm:p-6 space-y-4"
                >
                    <h2 className="text-lg font-extrabold text-stone-900 flex items-center gap-2">
                        <MapPin size={18} className="text-orange-600" />
                        Kota Service Address & Booking
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                            type="text"
                            placeholder="Your Full Name *"
                            value={form.customerName}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, customerName: e.target.value }))
                            }
                            className="h-11 px-3 rounded-xl border border-stone-300 text-sm outline-none focus:border-orange-500"
                            required
                        />
                        <input
                            type="tel"
                            inputMode="numeric"
                            placeholder="10-digit Mobile (+91) *"
                            value={form.customerPhone}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, customerPhone: e.target.value }))
                            }
                            className="h-11 px-3 rounded-xl border border-stone-300 text-sm outline-none focus:border-orange-500"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select
                            value={form.locality}
                            onChange={(e) => handleLocalityChange(e.target.value)}
                            className="h-11 px-3 rounded-xl border border-stone-300 bg-stone-50 text-sm font-medium outline-none focus:border-orange-500"
                            required
                        >
                            <option value="">Select Kota Locality *</option>
                            {siteConfig.localities.map((loc) => (
                                <option key={loc.name} value={loc.name}>
                                    {loc.name} ({loc.pincode})
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            maxLength={6}
                            inputMode="numeric"
                            placeholder="Kota Pincode (324xxx) *"
                            value={form.pincode}
                            onChange={(e) =>
                                setForm((p) => ({
                                    ...p,
                                    pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                                }))
                            }
                            className="h-11 px-3 rounded-xl border border-stone-300 text-sm outline-none focus:border-orange-500"
                            required
                        />
                    </div>

                    <input
                        type="text"
                        placeholder="House / Hostel / PG / Floor Address *"
                        value={form.address}
                        onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                        className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm outline-none focus:border-orange-500"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Landmark (Optional)"
                        value={form.landmark}
                        onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
                        className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm outline-none focus:border-orange-500"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                            type="date"
                            min={new Date().toISOString().split("T")[0]}
                            value={form.preferredDate}
                            onChange={(e) =>
                                setForm((p) => ({ ...p, preferredDate: e.target.value }))
                            }
                            className="h-11 px-3 rounded-xl border border-stone-300 text-sm outline-none focus:border-orange-500"
                            required
                        />
                        <select
                            value={form.timeSlot}
                            onChange={(e) => setForm((p) => ({ ...p, timeSlot: e.target.value }))}
                            className="h-11 px-3 rounded-xl border border-stone-300 bg-stone-50 text-sm outline-none focus:border-orange-500"
                        >
                            {siteConfig.timeSlots.map((slot) => (
                                <option key={slot.value} value={slot.value}>
                                    {slot.labelEn}
                                </option>
                            ))}
                        </select>
                    </div>

                    <KotaMapPicker
                        coordinates={coordinates}
                        onCoordinatesChange={setCoordinates}
                        localityName={form.locality}
                        heightClass="h-48"
                    />

                    {/* Payment Option */}
                    <div className="space-y-2 pt-1">
                        <button
                            type="button"
                            onClick={() => setPaymentMode("PAY_AFTER_SERVICE")}
                            className={`w-full flex items-center justify-between p-3 rounded-xl border-2 text-left text-sm ${
                                paymentMode === "PAY_AFTER_SERVICE"
                                    ? "border-emerald-600 bg-emerald-50 font-bold"
                                    : "border-stone-200"
                            }`}
                        >
                            <span>Pay After Service (Cash / UPI on Visit)</span>
                            <CheckCircle2
                                size={18}
                                className={
                                    paymentMode === "PAY_AFTER_SERVICE"
                                        ? "text-emerald-600"
                                        : "text-stone-300"
                                }
                            />
                        </button>

                        <button
                            type="button"
                            onClick={() => setPaymentMode("UPI_QR")}
                            className={`w-full flex items-center justify-between p-3 rounded-xl border-2 text-left text-sm ${
                                paymentMode === "UPI_QR"
                                    ? "border-purple-600 bg-purple-50 font-bold"
                                    : "border-stone-200"
                            }`}
                        >
                            <div>
                                <span className="block">{t("payViaUpiQr")}</span>
                                <span className="text-xs text-stone-600 font-normal">
                                    {t("payViaUpiQrSub").replace("{amount}", String(getCartTotal()))}
                                </span>
                            </div>
                            <CheckCircle2
                                size={18}
                                className={
                                    paymentMode === "UPI_QR"
                                        ? "text-purple-600 shrink-0"
                                        : "text-stone-300 shrink-0"
                                }
                            />
                        </button>

                        {paymentMode === "UPI_QR" && (
                            <UpiQrPaymentCard
                                amount={getCartTotal()}
                                paymentRef={paymentRef}
                                onPaymentRefChange={setPaymentRef}
                                showUtrInput
                            />
                        )}

                        {razorpayConfig.razorpayEnabled && (
                            <button
                                type="button"
                                onClick={() => setPaymentMode("RAZORPAY")}
                                className={`w-full flex items-center justify-between p-3 rounded-xl border-2 text-left text-sm ${
                                    paymentMode === "RAZORPAY"
                                        ? "border-orange-600 bg-orange-50 font-bold"
                                        : "border-stone-200"
                                }`}
                            >
                                <span>Pay Online via Razorpay</span>
                                <CheckCircle2
                                    size={18}
                                    className={
                                        paymentMode === "RAZORPAY"
                                            ? "text-orange-600"
                                            : "text-stone-300"
                                    }
                                />
                            </button>
                        )}
                    </div>

                    {error && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-300 text-red-800 text-xs sm:text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-12 rounded-xl bg-stone-900 hover:bg-orange-600 text-white font-bold text-base shadow transition disabled:opacity-60"
                    >
                        {submitting
                            ? "Confirming Booking..."
                            : `Confirm Booking (₹${getCartTotal()})`}
                    </button>
                </form>
            </div>
        </div>
    );
}
