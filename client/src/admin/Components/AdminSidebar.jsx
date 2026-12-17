import { Link } from "react-router-dom";
import siteConfig from "../../config/siteConfig";

export default function AdminSidebar() {
    return (
        <div className="flex items-center justify-between w-full lg:w-auto gap-3">
            <Link to="/admin" className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-600 text-white font-extrabold flex items-center justify-center">
                    M
                </div>
                <div>
                    <span className="block text-base sm:text-lg font-extrabold text-stone-900 leading-tight">
                        {siteConfig.brandName}
                    </span>
                    <span className="block text-[11px] font-semibold text-stone-600">
                        Owner Panel • {siteConfig.ownerName}
                    </span>
                </div>
            </Link>
            <Link
                to="/"
                className="lg:hidden px-3 py-1.5 rounded-lg border border-stone-900 text-xs font-bold bg-white"
            >
                View Site
            </Link>
        </div>
    );
}
