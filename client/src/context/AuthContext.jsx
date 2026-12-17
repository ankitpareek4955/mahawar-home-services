import { createContext, useContext, useState, useEffect } from "react";
import { getUserDetails, logout as logoutAPI, TOKEN_STORAGE_KEY } from "../utils/api";
import { CART_STORAGE_KEY } from "./CartContext";

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                setLoading(true);
                const hasToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
                const userData = await getUserDetails();

                if (userData?.isAuthenticated && userData?.user) {
                    setIsAuthenticated(true);
                    setUser(userData.user);
                } else {
                    if (hasToken) localStorage.removeItem(TOKEN_STORAGE_KEY);
                    setIsAuthenticated(false);
                    setUser(null);
                }
            } catch {
                // Guest mode is normal — no console spam
                setIsAuthenticated(false);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    const login = (userData) => {
        setIsAuthenticated(true);
        setUser(userData.user || userData);
    };

    const handleLogout = async () => {
        try {
            const cartData = localStorage.getItem(CART_STORAGE_KEY);
            await logoutAPI();
            setIsAuthenticated(false);
            setUser(null);
            if (cartData) {
                localStorage.setItem(CART_STORAGE_KEY, cartData);
            }
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    const isAdmin = () => user?.role === "admin";

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                user,
                loading,
                login,
                logout: handleLogout,
                isAdmin,
            }}
        >
            {!loading && children}
        </AuthContext.Provider>
    );
};
