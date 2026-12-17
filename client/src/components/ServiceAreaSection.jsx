import { useState } from "react";
import { MapPin, Phone, MessageCircle } from "lucide-react";
import siteConfig from "../config/siteConfig";
import { useLanguage } from "../context/LanguageContext";
import KotaMapPicker from "./KotaMapPicker";

export default function ServiceAreaSection() {
    const { t } = useLanguage();
    const [activeLocality, setActiveLocality] = useState(siteConfig.localities[0]);

    return (
        <section className="py-8 sm:py-12">
            <div className="bg-amber-50/70 border-2 border-stone-900 rounded-3xl p-5 sm:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-800 bg-orange-100 px-3 py-1 rounded-full">
                            <MapPin size={13} />
                            Kota Coverage ({siteConfig.serviceRadiusKm} km Radius)
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2">
                            {t("serviceAreaTitle")}
                        </h2>
                        <p className="text-sm text-stone-600 mt-1">
                            Tap any Kota locality below to preview it on the map. Outside Kota? Call{" "}
                            {siteConfig.ownerName} at {siteConfig.displayPhone}.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <a
                            href={siteConfig.telLink}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold transition"
                        >
                            <Phone size={16} />
                            {siteConfig.displayPhone}
                        </a>
                        <a
                            href={siteConfig.whatsappBaseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition"
                        >
                            <MessageCircle size={16} />
                            WhatsApp
                        </a>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5 flex flex-wrap gap-2">
                        {siteConfig.localities.map((loc) => {
                            const selected = activeLocality?.name === loc.name;
                            return (
                                <button
                                    key={loc.name}
                                    type="button"
                                    onClick={() => setActiveLocality(loc)}
                                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition ${
                                        selected
                                            ? "bg-stone-900 text-white border-stone-900 shadow-sm"
                                            : "bg-white text-stone-800 border-stone-300 hover:border-orange-500"
                                    }`}
                                >
                                    {loc.name}
                                    <span className="ml-1.5 text-[11px] opacity-70">
                                        {loc.pincode}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="lg:col-span-7">
                        <KotaMapPicker
                            coordinates={{ lat: activeLocality.lat, lng: activeLocality.lng }}
                            onCoordinatesChange={(coords) =>
                                setActiveLocality((prev) => ({ ...prev, ...coords }))
                            }
                            localityName={activeLocality.name}
                            heightClass="h-64 sm:h-72"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
