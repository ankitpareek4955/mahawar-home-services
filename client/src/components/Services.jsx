import { BACKEND_BASE_URL } from "../utils/api";
import { useLanguage } from "../context/LanguageContext";

const Services = ({
    serviceImage,
    serviceName,
    serviceNameHi,
    description,
    startingCharge = 149,
    onBookClick,
    onViewDetailsClick,
}) => {
    const { lang, t } = useLanguage();
    const displayName = lang === "hi" && serviceNameHi ? serviceNameHi : serviceName;
    const imgUrl = serviceImage ? `${BACKEND_BASE_URL}/${serviceImage}` : null;

    return (
        <div className="flex flex-col justify-between bg-white rounded-2xl border-2 border-stone-900 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200">
            <div>
                <div className="h-32 bg-amber-100 border-b-2 border-stone-900 flex items-center justify-center p-4 relative">
                    {imgUrl ? (
                        <img
                            src={imgUrl}
                            alt={serviceName}
                            className="h-20 w-20 object-contain"
                            onError={(e) => {
                                e.currentTarget.style.display = "none";
                            }}
                        />
                    ) : null}
                    <span className="absolute top-2.5 right-2.5 bg-stone-900 text-amber-300 text-xs font-extrabold px-2.5 py-1 rounded-full">
                        {t("startingAt")} ₹{startingCharge}
                    </span>
                </div>

                <div className="p-4 space-y-1.5">
                    <h3 className="text-base font-extrabold text-stone-900 leading-snug">
                        {displayName}
                    </h3>
                    {description && (
                        <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                            {description}
                        </p>
                    )}
                </div>
            </div>

            <div className="px-4 pb-4 pt-2 flex gap-2">
                <button
                    type="button"
                    onClick={() => onBookClick(serviceName)}
                    className="flex-1 h-10 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold transition"
                >
                    {t("bookService")}
                </button>
                <button
                    type="button"
                    onClick={() => onViewDetailsClick(serviceName)}
                    className="h-10 px-3 rounded-xl border border-stone-300 hover:border-stone-900 text-stone-800 text-xs font-bold transition"
                >
                    {t("viewDetails")}
                </button>
            </div>
        </div>
    );
};

export default Services;
