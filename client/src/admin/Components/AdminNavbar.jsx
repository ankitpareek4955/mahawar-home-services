import { Link, useLocation } from "react-router-dom";
import { ClipboardList, LayoutDashboard, PackageOpen, Home } from "lucide-react";

export default function AdminNavbar() {
    const location = useLocation();

    const getButtonClass = (path) => {
        const isActive = location.pathname === path;
        return `text-xs sm:text-sm flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold border-2 transition whitespace-nowrap ${
            isActive
                ? "bg-stone-900 text-white border-stone-900"
                : "bg-white text-stone-800 border-stone-300 hover:border-stone-900"
        }`;
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div className="flex flex-wrap items-center gap-2">
                <Link to="/admin" className={getButtonClass("/admin")}>
                    <LayoutDashboard size={16} />
                    Overview
                </Link>
                <Link to="/admin/bookings" className={getButtonClass("/admin/bookings")}>
                    <ClipboardList size={16} />
                    Bookings
                </Link>
                <Link to="/admin/services" className={getButtonClass("/admin/services")}>
                    <PackageOpen size={16} />
                    Services & Prices
                </Link>
            </div>
            <Link
                to="/"
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-400 text-xs font-bold text-stone-800 hover:bg-stone-100"
            >
                <Home size={15} />
                Back to Website
            </Link>
        </div>
    );
}
