import { Link } from "react-router-dom";
import { Phone, MessageCircle, MapPin, Clock, UserCheck, Mail } from "lucide-react";
import siteConfig from "../config/siteConfig";

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t-2 border-stone-900 pt-8 pb-6 mt-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6">
                {/* Brand & Owner Card */}
                <div className="space-y-2">
                    <h2 className="text-xl font-extrabold text-stone-900">
                        {siteConfig.brandName}
                    </h2>
                    <p className="text-sm text-stone-600">{siteConfig.subtitle}</p>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-orange-800 bg-orange-100 px-3 py-1.5 rounded-lg border border-orange-200">
                        <MapPin size={14} />
                        Serving {siteConfig.city}, {siteConfig.state} Only
                    </div>
                </div>

                {/* Owner Direct Contact Card */}
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                        <UserCheck size={14} />
                        Owner Direct Contact
                    </p>
                    <p className="text-base font-bold text-stone-900">
                        {siteConfig.ownerName}
                    </p>
                    <p className="text-xs text-stone-600 flex items-center gap-1.5">
                        <Clock size={13} />
                        {siteConfig.workingHours}
                    </p>
                    <a
                        href={`mailto:${siteConfig.supportEmail}`}
                        className="text-xs text-stone-700 hover:text-orange-600 flex items-center gap-1.5 font-medium"
                    >
                        <Mail size={13} />
                        {siteConfig.supportEmail}
                    </a>
                    <div className="flex flex-wrap gap-2 pt-1">
                        <a
                            href={siteConfig.telLink}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition"
                        >
                            <Phone size={13} />
                            {siteConfig.displayPhone}
                        </a>
                        <a
                            href={`${siteConfig.whatsappBaseUrl}?text=${encodeURIComponent(
                                `Namaste ${siteConfig.ownerName} ji, I have a query about home services in Kota.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                        >
                            <MessageCircle size={13} />
                            WhatsApp
                        </a>
                    </div>
                </div>

                {/* Quick Navigation */}
                <div className="space-y-2 text-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        Quick Links
                    </p>
                    <ul className="space-y-1.5 font-medium text-stone-700">
                        <li>
                            <a href="#services" className="hover:text-orange-600">
                                Browse Services & Starting Charges
                            </a>
                        </li>
                        <li>
                            <a href="#quick-book" className="hover:text-orange-600">
                                Quick Book a Technician (Kota)
                            </a>
                        </li>
                        <li>
                            <Link to="/viewcart" className="hover:text-orange-600">
                                View Cart & Checkout
                            </Link>
                        </li>
                        <li>
                            <Link to="/admin" className="hover:text-orange-600">
                                Owner / Admin Dashboard
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-stone-300 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-stone-600 text-center">
                <p>
                    &copy; {currentYear} {siteConfig.brandName} — Led by{" "}
                    {siteConfig.ownerName}. All rights reserved.
                </p>
                <p>Kota, Rajasthan, India • Pay After Service (Cash / UPI)</p>
            </div>
        </footer>
    );
}
