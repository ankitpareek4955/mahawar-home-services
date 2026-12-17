import { useEffect, useState, useCallback, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Phone, ShoppingBag, Menu, X, MapPin, Globe, Shield, ClipboardList } from "lucide-react";

import Login from "../components/Login";
import Register from "../components/Register";
import PortalLayout from "../components/PortalLayout";
import Location from "../components/Location";

import { CartContext } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import PortalContext from "../context/PortalContext";
import siteConfig from "../config/siteConfig";

export default function Navbar() {
    const navigate = useNavigate();
    const {
        showAddress,
        openAddress,
        closeAddress,
        showLogin,
        openLogin,
        closeLogin,
        showRegister,
        openRegister,
        closeRegister,
    } = useContext(PortalContext);

    const { isAuthenticated, user, login, logout } = useAuth();
    const { getCartCount } = useContext(CartContext);
    const { lang, toggleLanguage } = useLanguage();

    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [selectedLocality, setSelectedLocality] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem("mhs_selected_location") || "null");
            return saved?.locality || "Kota, Rajasthan";
        } catch {
            return "Kota, Rajasthan";
        }
    });

    useEffect(() => {
        const scrollHandler = () => setScrolled(window.scrollY > 10);
        window.addEventListener("scroll", scrollHandler);
        return () => window.removeEventListener("scroll", scrollHandler);
    }, []);

    useEffect(() => {
        const syncLoc = () => {
            try {
                const saved = JSON.parse(localStorage.getItem("mhs_selected_location") || "null");
                if (saved?.locality) setSelectedLocality(`${saved.locality}, Kota`);
            } catch {
                // ignore
            }
        };
        window.addEventListener("mhs-location-updated", syncLoc);
        return () => window.removeEventListener("mhs-location-updated", syncLoc);
    }, []);

    const handleLoginSuccess = useCallback(
        (userData) => {
            login(userData);
            closeLogin();
        },
        [closeLogin, login]
    );

    const handleRegisterSuccess = useCallback(
        (userData) => {
            login(userData);
            closeRegister();
        },
        [closeRegister, login]
    );

    const handleLogout = useCallback(async () => {
        await logout();
        setMobileMenuOpen(false);
        navigate("/");
    }, [logout, navigate]);

    const cartCount = getCartCount();

    return (
        <>
            <header
                className={`bg-[#FFFDF5]/95 backdrop-blur border-b border-stone-900 transition-shadow ${
                    scrolled ? "shadow-md" : ""
                }`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3">
                    {/* Brand Logo */}
                    <div className="flex items-center gap-2.5 min-w-0">
                        <Link to="/" className="flex items-center gap-2.5 group min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white font-extrabold flex items-center justify-center text-lg shadow-sm shrink-0">
                                M
                            </div>
                            <div className="min-w-0">
                                <span className="block text-base sm:text-xl font-extrabold tracking-tight text-stone-900 group-hover:text-orange-600 transition truncate">
                                    {siteConfig.brandName}
                                </span>
                                <span className="block text-[11px] font-medium text-stone-600 truncate">
                                    Kota • {siteConfig.ownerName}
                                </span>
                            </div>
                        </Link>
                        {isAuthenticated && user?.role === "admin" && (
                            <Link
                                to="/admin"
                                className="hidden sm:inline-flex items-center gap-1 text-xs uppercase font-bold bg-amber-200 border border-amber-700 text-stone-900 rounded-lg px-2.5 py-1 hover:bg-amber-300 transition shrink-0"
                            >
                                <Shield size={13} />
                                Admin
                            </Link>
                        )}
                    </div>

                    {/* Desktop Kota Location Selector */}
                    <button
                        type="button"
                        onClick={openAddress}
                        className="hidden lg:flex items-center gap-2 px-3.5 py-2 rounded-xl border border-stone-400 bg-white hover:border-orange-500 text-sm text-stone-800 transition max-w-xs"
                    >
                        <MapPin size={16} className="text-orange-600 shrink-0" />
                        <span className="truncate font-medium">{selectedLocality}</span>
                    </button>

                    {/* Desktop Actions */}
                    <div className="hidden md:flex items-center gap-3">
                        <button
                            type="button"
                            onClick={toggleLanguage}
                            title="Switch Language (English / Hindi)"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-stone-800 transition"
                        >
                            <Globe size={14} className="text-orange-600" />
                            {lang === "en" ? "हिंदी" : "EN"}
                        </button>

                        <a
                            href={siteConfig.telLink}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-sm transition"
                        >
                            <Phone size={15} />
                            <span>{siteConfig.displayPhone}</span>
                        </a>

                        <Link
                            to="/viewcart"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 bg-white hover:border-stone-900 text-sm font-semibold transition"
                        >
                            <ShoppingBag size={16} />
                            <span>Cart ({cartCount})</span>
                        </Link>

                        {isAuthenticated && user ? (
                            <>
                                <Link
                                    to="/bookings"
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 bg-white hover:border-stone-900 text-sm font-semibold transition"
                                >
                                    <ClipboardList size={16} />
                                    <span>Bookings</span>
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="px-3 py-2 rounded-xl border border-stone-900 text-sm font-semibold hover:bg-red-600 hover:text-white hover:border-red-600 transition"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={openLogin}
                                className="px-3.5 py-2 rounded-xl border-2 border-stone-900 text-sm font-bold hover:bg-stone-900 hover:text-white transition"
                            >
                                Login
                            </button>
                        )}
                    </div>

                    {/* Mobile Quick Controls */}
                    <div className="flex md:hidden items-center gap-2">
                        <button
                            type="button"
                            onClick={toggleLanguage}
                            className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-bold"
                        >
                            {lang === "en" ? "हिंदी" : "EN"}
                        </button>
                        <Link
                            to="/viewcart"
                            aria-label="Cart"
                            className="relative p-2 rounded-lg border border-stone-300 bg-white"
                        >
                            <ShoppingBag size={18} />
                            {cartCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center">
                                    {cartCount}
                                </span>
                            )}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((o) => !o)}
                            aria-label="Toggle Menu"
                            className="p-2 rounded-lg border border-stone-900 bg-amber-100"
                        >
                            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Slide-Down Drawer */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-stone-300 bg-white px-4 py-4 space-y-3 shadow-lg">
                        <button
                            type="button"
                            onClick={() => {
                                setMobileMenuOpen(false);
                                openAddress();
                            }}
                            className="w-full flex items-center justify-between p-3 rounded-xl border border-stone-300 bg-stone-50 text-sm font-semibold"
                        >
                            <span className="inline-flex items-center gap-2">
                                <MapPin size={16} className="text-orange-600" />
                                {selectedLocality}
                            </span>
                            <span className="text-xs text-orange-700 font-bold">Change</span>
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                            <Link
                                to="/viewcart"
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-stone-300 font-semibold text-sm"
                            >
                                <ShoppingBag size={16} />
                                Cart ({cartCount})
                            </Link>
                            <a
                                href="#quick-book"
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-amber-200 border border-amber-500 font-bold text-sm"
                            >
                                Quick Book
                            </a>
                        </div>

                        {isAuthenticated && user ? (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm px-1">
                                    <span className="font-semibold text-stone-700">
                                        Hi, {user.first_name}
                                    </span>
                                    {user.role === "admin" && (
                                        <Link
                                            to="/admin"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="px-3 py-1 rounded-lg bg-amber-200 border border-amber-700 font-bold text-xs"
                                        >
                                            Open Admin Panel
                                        </Link>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        to="/bookings"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="text-center p-2.5 rounded-xl border border-stone-300 text-sm font-semibold"
                                    >
                                        My Bookings
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="p-2.5 rounded-xl border border-red-500 text-red-600 text-sm font-semibold"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileMenuOpen(false);
                                        openLogin();
                                    }}
                                    className="p-2.5 rounded-xl border-2 border-stone-900 font-bold text-sm"
                                >
                                    Login / Admin
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileMenuOpen(false);
                                        openRegister();
                                    }}
                                    className="p-2.5 rounded-xl bg-stone-900 text-white font-bold text-sm"
                                >
                                    Register
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </header>

            <PortalLayout isOpen={showAddress} onClose={closeAddress}>
                <Location onLocationSaved={closeAddress} />
            </PortalLayout>
            <PortalLayout isOpen={showLogin} onClose={closeLogin}>
                <Login
                    onLoginSuccess={handleLoginSuccess}
                    onClose={closeLogin}
                    onSwitchToRegister={openRegister}
                />
            </PortalLayout>
            <PortalLayout isOpen={showRegister} onClose={closeRegister}>
                <Register
                    onRegisterSuccess={handleRegisterSuccess}
                    onClose={closeRegister}
                    onSwitchToLogin={openLogin}
                    openLogin={openLogin}
                />
            </PortalLayout>
        </>
    );
}
