import { Download, QrCode } from "lucide-react";
import siteConfig from "../config/siteConfig";
import { useLanguage } from "../context/LanguageContext";

/**
 * Reusable PhonePe / UPI QR card preserving QR aspect ratio and providing
 * one-tap Download QR + optional UTR/Reference ID input without fixed amounts.
 */
export default function UpiQrPaymentCard({
    paymentRef = "",
    onPaymentRefChange,
    showUtrInput = true,
    isConfirmation = false,
}) {
    const { t } = useLanguage();

    return (
        <div className="bg-purple-50/70 border-2 border-purple-300 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-200 pb-3">
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-purple-700 text-white">
                        <QrCode size={18} />
                    </div>
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-purple-800">
                            PhonePe / UPI
                        </p>
                        <p className="text-sm sm:text-base font-extrabold text-stone-900">
                            {siteConfig.upiRecipientName}
                        </p>
                    </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-stone-900 text-amber-300 text-xs font-bold">
                    {t("priceByLocation")}
                </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="bg-white p-2.5 rounded-2xl border border-purple-200 shadow-sm shrink-0">
                    <img
                        src={siteConfig.upiQrImagePath}
                        alt={`PhonePe UPI QR - ${siteConfig.upiRecipientName}`}
                        className="w-full max-w-[260px] h-auto object-contain rounded-xl mx-auto"
                    />
                </div>

                <div className="flex-1 space-y-3 text-center sm:text-left">
                    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        {isConfirmation ? t("upiQrConfirmReminder") : t("upiQrNote")}
                    </p>

                    <div className="flex justify-center sm:justify-start">
                        <a
                            href={siteConfig.upiQrImagePath}
                            download={siteConfig.upiQrDownloadName}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs sm:text-sm font-bold shadow transition"
                        >
                            <Download size={16} />
                            {t("downloadQr")}
                        </a>
                    </div>

                    {showUtrInput && onPaymentRefChange && (
                        <div className="text-left pt-1">
                            <label className="block text-xs font-bold text-stone-800 mb-1">
                                {t("utrLabel")}
                            </label>
                            <input
                                type="text"
                                value={paymentRef}
                                onChange={(e) => onPaymentRefChange(e.target.value)}
                                placeholder={t("utrPlaceholder")}
                                maxLength={60}
                                className="w-full h-11 px-3 rounded-xl border-2 border-purple-200 bg-white focus:border-purple-600 outline-none text-sm font-medium"
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
