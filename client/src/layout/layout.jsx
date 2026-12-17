import { Outlet } from "react-router-dom";
import { Phone, MessageCircle } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import siteConfig from "../config/siteConfig";

export default function Layout() {
    return (
        <div className="flex flex-col min-h-screen bg-[#FFFDF5] text-stone-900">
            <div className="w-full fixed top-0 left-0 right-0 z-50">
                <Navbar />
            </div>

            <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-8 pt-24 pb-20 md:pb-10">
                <Outlet />
            </main>

            <div className="mt-auto w-full max-w-7xl mx-auto px-4 sm:px-8 pb-20 md:pb-4">
                <Footer />
            </div>

            {/* Desktop Floating WhatsApp Button */}
            <a
                href={`${siteConfig.whatsappBaseUrl}?text=${encodeURIComponent(
                    `Namaste ${siteConfig.ownerName} ji, I need a home service in Kota.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xl border-2 border-white transition hover:scale-105"
            >
                <MessageCircle size={20} />
                <span>WhatsApp Ajay</span>
            </a>

            {/* Mobile Sticky Call & WhatsApp Action Bar */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-stone-300 px-3 py-2 flex gap-2 shadow-2xl">
                <a
                    href={siteConfig.telLink}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 rounded-xl bg-orange-600 text-white font-bold text-sm shadow"
                >
                    <Phone size={17} />
                    <span>Call {siteConfig.displayPhone}</span>
                </a>
                <a
                    href={`${siteConfig.whatsappBaseUrl}?text=${encodeURIComponent(
                        `Namaste ${siteConfig.ownerName} ji, I need a home service in Kota.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 h-11 rounded-xl bg-emerald-600 text-white font-bold text-sm shadow"
                >
                    <MessageCircle size={17} />
                    <span>WhatsApp</span>
                </a>
            </div>
        </div>
    );
}
