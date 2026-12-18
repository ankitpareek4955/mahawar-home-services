import { Phone, MessageCircle, MapPin, ShieldCheck, Clock, IndianRupee, ArrowDown, Mail } from "lucide-react";
import siteConfig from "../config/siteConfig";
import { useLanguage } from "../context/LanguageContext";

export default function Hero() {
    const { lang, t } = useLanguage();

    return (
        <section className="py-4 sm:py-6">
            <div className="bg-gradient-to-br from-amber-50 via-[#FFFDF5] to-orange-50 border-2 border-stone-900 rounded-3xl p-5 sm:p-10 shadow-md">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Left Hero Copy */}
                    <div className="lg:col-span-7 space-y-5">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 border border-orange-300 text-orange-900 text-xs sm:text-sm font-bold">
                            <MapPin size={15} className="text-orange-600" />
                            <span>{t("heroBadge")}</span>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 leading-[1.12]">
                            {t("heroTitle")}
                        </h1>

                        <p className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-2xl">
                            {t("heroSubtitle")}
                        </p>

                        {/* Large Mobile-Friendly CTAs */}
                        <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                            <a
                                href="#quick-book"
                                className="inline-flex items-center justify-center gap-2 h-13 py-3.5 px-6 rounded-xl bg-stone-900 hover:bg-orange-600 text-white font-bold text-base shadow-md transition"
                            >
                                <span>{t("bookNowBtn")}</span>
                                <ArrowDown size={18} />
                            </a>

                            <a
                                href={siteConfig.telLink}
                                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-base shadow-md transition"
                            >
                                <Phone size={18} />
                                <span>{siteConfig.displayPhone}</span>
                            </a>

                            <a
                                href={`${siteConfig.whatsappBaseUrl}?text=${encodeURIComponent(
                                    `Namaste ${siteConfig.ownerName} ji, I want to book a home service in Kota.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-md transition"
                            >
                                <MessageCircle size={18} />
                                <span>{t("whatsappBtn")}</span>
                            </a>
                        </div>

                        {/* Trust Highlights */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs sm:text-sm font-semibold text-stone-800">
                            <div className="flex items-center gap-2 bg-white/90 border border-stone-200 rounded-xl px-3 py-2.5">
                                <IndianRupee size={17} className="text-emerald-600 shrink-0" />
                                <span>Pay After Service (Cash/UPI)</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/90 border border-stone-200 rounded-xl px-3 py-2.5">
                                <Clock size={17} className="text-orange-600 shrink-0" />
                                <span>Same-Day Kota Visit</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/90 border border-stone-200 rounded-xl px-3 py-2.5">
                                <ShieldCheck size={17} className="text-blue-600 shrink-0" />
                                <span>Hostels, PGs & Homes</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Owner Direct Contact Card */}
                    <div className="lg:col-span-5">
                        <div className="bg-stone-900 text-[#FFFDF5] rounded-2xl p-6 space-y-5 shadow-xl">
                            <div className="flex items-center gap-4 border-b border-stone-700 pb-4">
                                <div className="w-14 h-14 rounded-2xl bg-orange-500 text-white font-extrabold text-2xl flex items-center justify-center shrink-0">
                                    AM
                                </div>
                                <div>
                                    <p className="text-xs uppercase tracking-wider text-amber-300 font-bold">
                                        Trusted Local Business Owner
                                    </p>
                                    <h2 className="text-xl font-bold text-white">
                                        {siteConfig.ownerName}
                                    </h2>
                                    <p className="text-xs text-stone-300 mt-0.5">
                                        {lang === "hi" ? siteConfig.subtitleHi : siteConfig.subtitle}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="bg-stone-800 rounded-xl p-3">
                                    <p className="text-xl sm:text-2xl font-extrabold text-amber-300">
                                        5
                                    </p>
                                    <p className="text-[11px] text-stone-300 mt-0.5">
                                        Core Services
                                    </p>
                                </div>
                                <div className="bg-stone-800 rounded-xl p-3">
                                    <p className="text-xl sm:text-2xl font-extrabold text-amber-300">
                                        15+
                                    </p>
                                    <p className="text-[11px] text-stone-300 mt-0.5">
                                        Kota Areas
                                    </p>
                                </div>
                                <div className="bg-stone-800 rounded-xl p-3">
                                    <p className="text-lg sm:text-xl font-extrabold text-amber-300">
                                        Same-Day
                                    </p>
                                    <p className="text-[11px] text-stone-300 mt-0.5">
                                        Kota Visit
                                    </p>
                                </div>
                            </div>

                            <div className="bg-stone-800/80 border border-stone-700 rounded-xl p-4 space-y-2 text-sm">
                                <p className="text-stone-300 text-xs">
                                    Prefer booking by phone? Call or WhatsApp directly:
                                </p>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-lg font-extrabold text-white tracking-wide">
                                        {siteConfig.displayPhone}
                                    </span>
                                    <a
                                        href={siteConfig.telLink}
                                        className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-900 font-bold text-xs transition"
                                    >
                                        Call Now
                                    </a>
                                </div>
                                <p className="text-xs text-stone-400">
                                    {lang === "hi"
                                        ? siteConfig.workingHoursHi
                                        : siteConfig.workingHours}
                                </p>
                                <a
                                    href={`mailto:${siteConfig.supportEmail}`}
                                    className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200 underline underline-offset-2 pt-0.5"
                                >
                                    <Mail size={13} />
                                    {siteConfig.supportEmail}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
