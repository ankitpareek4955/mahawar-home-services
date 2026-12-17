import siteConfig from "../config/siteConfig";

export default function Loader() {
    return (
        <div className="fixed inset-0 bg-[#FFFDF5] flex flex-col items-center justify-center gap-3 z-50">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white font-extrabold text-2xl flex items-center justify-center shadow">
                M
            </div>
            <h1 className="text-xl font-extrabold text-stone-900">
                {siteConfig.brandName}
            </h1>
            <p className="text-xs text-stone-600">
                {siteConfig.city}, {siteConfig.state} • {siteConfig.displayPhone}
            </p>
        </div>
    );
}
