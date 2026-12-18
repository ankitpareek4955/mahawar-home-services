import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, MapPin, Phone, ShieldCheck } from "lucide-react";
import siteConfig, {
    isValidIndianPhone,
    isValidKotaPincode,
    isWithinKotaBounds,
    normalizeIndianPhone,
} from "../config/siteConfig";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
    createQuickBooking,
    createRazorpayOrder,
    getBookingConfig,
    verifyRazorpayPayment,
} from "../utils/api";
import KotaMapPicker from "./KotaMapPicker";
import BookingConfirmationCard from "./BookingConfirmationCard";
import UpiQrPaymentCard from "./UpiQrPaymentCard";

export default function QuickBookingSection({
    services = [],
    preselectedService = "",
}) {
    const { user } = useAuth();
    const { lang, t } = useLanguage();

    const availableCategories =
        services.length > 0
            ? services
            : siteConfig.defaultServices;

    const [form, setForm] = useState({
        serviceCategory: preselectedService || availableCategories[0]?.serviceName || "Plumber",
        issueDescription: "",
        preferredDate: new Date().toISOString().split("T")[0],
        timeSlot: siteConfig.timeSlots[0].value,
        locality: "",
        address: "",
        landmark: "",
        pincode: "",
        customerName: "",
        customerPhone: "",
        paymentMode: "PAY_AFTER_SERVICE",
        paymentRef: "",
    });

    const [coordinates, setCoordinates] = useState(siteConfig.mapCenter);
    const [showMap, setShowMap] = useState(true);
    const [razorpayConfig, setRazorpayConfig] = useState({
        razorpayEnabled: false,
        razorpayKeyId: null,
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [confirmedBooking, setConfirmedBooking] = useState(null);

    useEffect(() => {
        if (preselectedService) {
            setForm((prev) => ({ ...prev, serviceCategory: preselectedService }));
        }
    }, [preselectedService]);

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

    useEffect(() => {
        // Pre-fill saved Kota locality if user selected one in Navbar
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

        getBookingConfig().then((cfg) => {
            setRazorpayConfig(cfg);
        });
    }, []);

    const selectedServiceObj = availableCategories.find(
        (s) => s.serviceName === form.serviceCategory
    );
    const startingCharge = selectedServiceObj?.startingCharge || 149;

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

    const validateForm = () => {
        if (!form.serviceCategory) return "Please select a service category.";
        if (!form.locality) {
            return lang === "hi" ? siteConfig.outOfAreaMessageHi : siteConfig.outOfAreaMessage;
        }
        if (!form.address || form.address.trim().length < 5) {
            return "Please enter your house/hostel/PG/flat number and street address.";
        }
        if (!isValidKotaPincode(form.pincode)) {
            return lang === "hi" ? siteConfig.outOfAreaMessageHi : siteConfig.outOfAreaMessage;
        }
        if (!isWithinKotaBounds(coordinates.lat, coordinates.lng)) {
            return lang === "hi" ? siteConfig.outOfAreaMessageHi : siteConfig.outOfAreaMessage;
        }
        if (!form.customerName || form.customerName.trim().length < 2) {
            return "Please enter your name.";
        }
        if (!isValidIndianPhone(form.customerPhone)) {
            return "Please enter a valid 10-digit Indian mobile number (e.g., 9876543210).";
        }
        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        const cleanPhone = normalizeIndianPhone(form.customerPhone);

        const bookingPayload = {
            serviceCategory: form.serviceCategory,
            issueDescription: form.issueDescription,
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
            paymentMode: form.paymentMode,
            paymentRef: form.paymentMode === "UPI_QR" ? form.paymentRef.trim() : "",
        };

        try {
            setSubmitting(true);

            if (
                form.paymentMode === "RAZORPAY" &&
                razorpayConfig.razorpayEnabled &&
                window.Razorpay
            ) {
                const order = await createRazorpayOrder({
                    amount: startingCharge * 100,
                    currency: "INR",
                    receipt: `mhs_${Date.now()}`,
                    bookingDetails: bookingPayload,
                });

                const options = {
                    key: razorpayConfig.razorpayKeyId,
                    amount: startingCharge * 100,
                    currency: "INR",
                    name: siteConfig.brandName,
                    description: `${form.serviceCategory} - Kota`,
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
                                    items: [
                                        {
                                            title: `${form.serviceCategory} (Visiting Charge)`,
                                            quantity: 1,
                                            price: startingCharge,
                                            total: startingCharge,
                                        },
                                    ],
                                    summary: {
                                        subtotal: startingCharge,
                                        tax: 0,
                                        total: startingCharge,
                                        itemCount: 1,
                                    },
                                    customerDetails: {
                                        name: bookingPayload.customerName,
                                        email: bookingPayload.customerEmail,
                                        phone: bookingPayload.customerPhone,
                                    },
                                },
                            });

                            if (verification.success && verification.booking) {
                                setConfirmedBooking(verification.booking);
                            } else {
                                setError("Payment verification failed. Please contact Ajay Mahawar.");
                            }
                        } catch (err) {
                            setError(err.message || "Payment verification failed.");
                        } finally {
                            setSubmitting(false);
                        }
                    },
                    prefill: {
                        name: bookingPayload.customerName,
                        contact: cleanPhone,
                    },
                    theme: { color: "#ea580c" },
                };

                const rzp = new window.Razorpay(options);
                rzp.on("payment.failed", () => {
                    setSubmitting(false);
                    setError("Online payment was cancelled. You can choose Pay After Service instead.");
                });
                rzp.open();
                return;
            }

            // Default: Pay After Service (Cash / UPI on Visit)
            const result = await createQuickBooking(bookingPayload);
            if (result?.booking) {
                setConfirmedBooking(result.booking);
            }
        } catch (err) {
            setError(err?.message || "Could not complete booking. Please call +91 9782403313.");
        } finally {
            setSubmitting(false);
        }
    };

    if (confirmedBooking) {
        return (
            <section id="quick-book" className="py-10 sm:py-14 scroll-mt-24">
                <BookingConfirmationCard
                    booking={confirmedBooking}
                    onBookAnother={() => setConfirmedBooking(null)}
                />
            </section>
        );
    }

    return (
        <section id="quick-book" className="py-10 sm:py-14 scroll-mt-24">
            <div className="bg-white border-2 border-stone-900 rounded-3xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white px-5 py-6 sm:px-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                                <MapPin size={13} />
                                {siteConfig.city}, {siteConfig.state} Only
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
                                {t("quickBookTitle")}
                            </h2>
                            <p className="text-sm sm:text-base text-orange-50 mt-1">
                                {t("quickBookSub")}
                            </p>
                        </div>
                        <a
                            href={siteConfig.telLink}
                            className="inline-flex items-center gap-2 bg-white text-orange-700 font-bold px-4 py-2.5 rounded-xl text-sm shadow hover:bg-orange-50 transition"
                        >
                            <Phone size={16} />
                            {siteConfig.displayPhone}
                        </a>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-6">
                    {/* Row 1: Service + Date + Slot */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-stone-800 mb-1.5">
                                {t("serviceCategory")} *
                            </label>
                            <select
                                value={form.serviceCategory}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        serviceCategory: e.target.value,
                                    }))
                                }
                                className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-stone-50 focus:border-orange-500 focus:bg-white outline-none text-sm font-medium"
                                required
                            >
                                {availableCategories.map((cat) => (
                                    <option key={cat.serviceName} value={cat.serviceName}>
                                        {lang === "hi" && cat.serviceNameHi
                                            ? `${cat.serviceNameHi} (₹${cat.startingCharge || 149})`
                                            : `${cat.serviceName} (Starts ₹${cat.startingCharge || 149})`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-stone-800 mb-1.5">
                                {t("preferredDate")} *
                            </label>
                            <div className="relative">
                                <input
                                    type="date"
                                    min={new Date().toISOString().split("T")[0]}
                                    value={form.preferredDate}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            preferredDate: e.target.value,
                                        }))
                                    }
                                    className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-stone-50 focus:border-orange-500 focus:bg-white outline-none text-sm font-medium"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-stone-800 mb-1.5">
                                {t("timeSlot")} *
                            </label>
                            <select
                                value={form.timeSlot}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, timeSlot: e.target.value }))
                                }
                                className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-stone-50 focus:border-orange-500 focus:bg-white outline-none text-sm font-medium"
                            >
                                {siteConfig.timeSlots.map((slot) => (
                                    <option key={slot.value} value={slot.value}>
                                        {lang === "hi" ? slot.labelHi : slot.labelEn}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {form.paymentMode === "UPI_QR" && (
                            <div className="pt-2">
                                <UpiQrPaymentCard
                                    amount={startingCharge}
                                    paymentRef={form.paymentRef}
                                    onPaymentRefChange={(val) =>
                                        setForm((prev) => ({ ...prev, paymentRef: val }))
                                    }
                                    showUtrInput
                                />
                            </div>
                        )}
                    </div>

                    {/* Row 2: Issue Description */}
                    <div>
                        <label className="block text-sm font-bold text-stone-800 mb-1.5">
                            {t("issueDescription")}
                        </label>
                        <textarea
                            rows={2}
                            value={form.issueDescription}
                            onChange={(e) =>
                                setForm((prev) => ({
                                    ...prev,
                                    issueDescription: e.target.value,
                                }))
                            }
                            placeholder={t("issuePlaceholder")}
                            className="w-full p-3 rounded-xl border-2 border-stone-300 bg-stone-50 focus:border-orange-500 focus:bg-white outline-none text-sm"
                        />
                    </div>

                    {/* Row 3: Kota Location Fields */}
                    <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                                <MapPin size={18} className="text-orange-600" />
                                Service Address in Kota, Rajasthan
                            </h3>
                            <span className="text-xs font-semibold text-orange-800 bg-orange-100 px-2.5 py-1 rounded-full">
                                {t("kotaOnlyNote")}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                                    {t("kotaLocality")} *
                                </label>
                                <select
                                    value={form.locality}
                                    onChange={(e) => handleLocalityChange(e.target.value)}
                                    className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-white focus:border-orange-500 outline-none text-sm font-medium"
                                    required
                                >
                                    <option value="">{t("selectLocality")}</option>
                                    {siteConfig.localities.map((loc) => (
                                        <option key={loc.name} value={loc.name}>
                                            {loc.name} ({loc.pincode})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                                    {t("pincode")} *
                                </label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    inputMode="numeric"
                                    value={form.pincode}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                                        }))
                                    }
                                    placeholder="e.g., 324005"
                                    className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-white focus:border-orange-500 outline-none text-sm font-medium"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                                    City / State (Locked)
                                </label>
                                <input
                                    type="text"
                                    value="Kota, Rajasthan"
                                    readOnly
                                    className="w-full h-12 px-3 rounded-xl border-2 border-stone-200 bg-stone-100 text-stone-600 text-sm font-semibold cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                                    {t("fullAddress")} *
                                </label>
                                <input
                                    type="text"
                                    value={form.address}
                                    onChange={(e) =>
                                        setForm((prev) => ({ ...prev, address: e.target.value }))
                                    }
                                    placeholder={t("addressPlaceholder")}
                                    className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-white focus:border-orange-500 outline-none text-sm"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wide text-stone-700 mb-1">
                                    {t("landmark")}
                                </label>
                                <input
                                    type="text"
                                    value={form.landmark}
                                    onChange={(e) =>
                                        setForm((prev) => ({ ...prev, landmark: e.target.value }))
                                    }
                                    placeholder={t("landmarkPlaceholder")}
                                    className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-white focus:border-orange-500 outline-none text-sm"
                                />
                            </div>
                        </div>

                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={() => setShowMap((s) => !s)}
                                className="text-xs font-bold text-orange-700 hover:text-orange-900 underline underline-offset-4 mb-2"
                            >
                                {showMap
                                    ? "Hide Kota Map Pin Picker"
                                    : "Show Kota Map Pin Picker (Drop Exact Pin)"}
                            </button>
                            {showMap && (
                                <KotaMapPicker
                                    coordinates={coordinates}
                                    onCoordinatesChange={setCoordinates}
                                    localityName={form.locality}
                                />
                            )}
                        </div>

                        {form.paymentMode === "UPI_QR" && (
                            <div className="pt-2">
                                <UpiQrPaymentCard
                                    amount={startingCharge}
                                    paymentRef={form.paymentRef}
                                    onPaymentRefChange={(val) =>
                                        setForm((prev) => ({ ...prev, paymentRef: val }))
                                    }
                                    showUtrInput
                                />
                            </div>
                        )}
                    </div>

                    {/* Row 4: Customer Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-stone-800 mb-1.5">
                                {t("customerName")} *
                            </label>
                            <input
                                type="text"
                                value={form.customerName}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, customerName: e.target.value }))
                                }
                                placeholder="e.g., Rahul Sharma"
                                className="w-full h-12 px-3 rounded-xl border-2 border-stone-300 bg-stone-50 focus:border-orange-500 focus:bg-white outline-none text-sm font-medium"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-stone-800 mb-1.5">
                                {t("customerPhone")} *
                            </label>
                            <div className="flex">
                                <span className="inline-flex items-center px-3 rounded-l-xl border-2 border-r-0 border-stone-300 bg-stone-100 text-stone-700 font-bold text-sm">
                                    +91
                                </span>
                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    value={form.customerPhone}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            customerPhone: e.target.value,
                                        }))
                                    }
                                    placeholder="10-digit mobile number"
                                    className="w-full h-12 px-3 rounded-r-xl border-2 border-stone-300 bg-stone-50 focus:border-orange-500 focus:bg-white outline-none text-sm font-medium"
                                    required
                                />
                            </div>
                        </div>

                        {form.paymentMode === "UPI_QR" && (
                            <div className="pt-2">
                                <UpiQrPaymentCard
                                    amount={startingCharge}
                                    paymentRef={form.paymentRef}
                                    onPaymentRefChange={(val) =>
                                        setForm((prev) => ({ ...prev, paymentRef: val }))
                                    }
                                    showUtrInput
                                />
                            </div>
                        )}
                    </div>

                    {/* Row 5: Payment Mode */}
                    <div className="space-y-2">
                        <label className="block text-sm font-bold text-stone-800">
                            {t("paymentMode")}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() =>
                                    setForm((prev) => ({
                                        ...prev,
                                        paymentMode: "PAY_AFTER_SERVICE",
                                    }))
                                }
                                className={`flex items-center justify-between p-4 rounded-xl border-2 text-left transition ${
                                    form.paymentMode === "PAY_AFTER_SERVICE"
                                        ? "border-emerald-600 bg-emerald-50"
                                        : "border-stone-200 bg-white hover:border-stone-400"
                                }`}
                            >
                                <div>
                                    <p className="font-bold text-sm text-stone-900">
                                        {t("payAfterService")}
                                    </p>
                                    <p className="text-xs text-stone-600 mt-0.5">
                                        Starting visiting charge: ₹{startingCharge}
                                    </p>
                                </div>
                                <CheckCircle2
                                    size={20}
                                    className={
                                        form.paymentMode === "PAY_AFTER_SERVICE"
                                            ? "text-emerald-600"
                                            : "text-stone-300"
                                    }
                                />
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setForm((prev) => ({
                                        ...prev,
                                        paymentMode: "UPI_QR",
                                    }))
                                }
                                className={`flex items-center justify-between p-4 rounded-xl border-2 text-left transition ${
                                    form.paymentMode === "UPI_QR"
                                        ? "border-purple-600 bg-purple-50"
                                        : "border-stone-200 bg-white hover:border-stone-400"
                                }`}
                            >
                                <div>
                                    <p className="font-bold text-sm text-stone-900">
                                        {t("payViaUpiQr")}
                                    </p>
                                    <p className="text-xs text-stone-600 mt-0.5">
                                        {t("payViaUpiQrSub").replace("{amount}", String(startingCharge))}
                                    </p>
                                </div>
                                <CheckCircle2
                                    size={20}
                                    className={
                                        form.paymentMode === "UPI_QR"
                                            ? "text-purple-600 shrink-0"
                                            : "text-stone-300 shrink-0"
                                    }
                                />
                            </button>

                            {razorpayConfig.razorpayEnabled && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setForm((prev) => ({ ...prev, paymentMode: "RAZORPAY" }))
                                    }
                                    className={`flex items-center justify-between p-4 rounded-xl border-2 text-left transition ${
                                        form.paymentMode === "RAZORPAY"
                                            ? "border-orange-600 bg-orange-50"
                                            : "border-stone-200 bg-white hover:border-stone-400"
                                    }`}
                                >
                                    <div>
                                        <p className="font-bold text-sm text-stone-900">
                                            {t("payOnlineRazorpay")}
                                        </p>
                                        <p className="text-xs text-stone-600 mt-0.5">
                                            UPI, Cards, Netbanking • ₹{startingCharge}
                                        </p>
                                    </div>
                                    <CheckCircle2
                                        size={20}
                                        className={
                                            form.paymentMode === "RAZORPAY"
                                                ? "text-orange-600"
                                                : "text-stone-300"
                                        }
                                    />
                                </button>
                            )}
                        </div>

                        {form.paymentMode === "UPI_QR" && (
                            <div className="pt-2">
                                <UpiQrPaymentCard
                                    amount={startingCharge}
                                    paymentRef={form.paymentRef}
                                    onPaymentRefChange={(val) =>
                                        setForm((prev) => ({ ...prev, paymentRef: val }))
                                    }
                                    showUtrInput
                                />
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-800 text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-stone-200">
                        <div className="flex items-center gap-2 text-xs sm:text-sm text-stone-600">
                            <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
                            <span>
                                Verified local Kota technician • Pay only after inspection/work
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full sm:w-auto min-w-[230px] h-14 px-8 rounded-xl bg-stone-900 hover:bg-orange-600 text-white font-bold text-base shadow-md transition disabled:opacity-60"
                        >
                            {submitting ? t("submitting") : `${t("confirmBooking")} (₹${startingCharge})`}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}
