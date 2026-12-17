import { Routes, Route } from "react-router-dom";
import AdminSidebar from "../Components/AdminSidebar";
import AdminNavbar from "../Components/AdminNavbar";
import AdminServicesPage from "./AdminServicesPage";
import AdminDashboard from "./AdminDashboard";
import AdminBookings from "./AdminBookings";

export default function Main() {
    return (
        <div className="min-h-screen bg-[#FFFDF5] text-stone-900 px-3 sm:px-6 lg:px-10 py-4 sm:py-6">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-start gap-5 lg:gap-8">
                <div className="lg:w-64 lg:sticky lg:top-6 shrink-0 bg-amber-50 border-2 border-stone-900 rounded-2xl p-4">
                    <AdminSidebar />
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                    <AdminNavbar />
                    <Routes>
                        <Route path="/" element={<AdminDashboard />} />
                        <Route path="/services" element={<AdminServicesPage />} />
                        <Route path="/bookings" element={<AdminBookings />} />
                        <Route path="*" element={<div className="p-6">Page not found</div>} />
                    </Routes>
                </div>
            </div>
        </div>
    );
}
