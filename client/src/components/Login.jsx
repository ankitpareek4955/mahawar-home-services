import { useState } from "react";
import { login } from "../utils/api";

export default function Login({ onLoginSuccess, onClose, onSwitchToRegister }) {
    const [userData, setUserData] = useState({
        emailOrPhone: "",
        password: "",
    });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        setUserData({ ...userData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            setSubmitting(true);
            const val = userData.emailOrPhone.trim();
            const loginData = {
                email: val.includes("@") ? val : undefined,
                phone: !val.includes("@") ? val : undefined,
                password: userData.password,
            };

            const response = await login(loginData);
            onLoginSuccess(response.user);
            onClose();
        } catch (err) {
            setError(err.msg || "Invalid Credentials");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSwitchToRegister = (e) => {
        e.preventDefault();
        onClose();
        onSwitchToRegister();
    };

    return (
        <form onSubmit={handleSubmit} className="w-[85vw] max-w-sm flex flex-col gap-5 p-6 pt-0">
            <div className="text-center">
                <h1 className="text-xl font-extrabold text-stone-900">Login</h1>
                <p className="text-xs text-stone-500 mt-1">
                    Customer & Owner (Admin) Login
                </p>
            </div>
            <div className="flex flex-col gap-3">
                <input
                    id="validatingEmail"
                    type="text"
                    placeholder="Email or 10-digit Mobile Number"
                    autoComplete="username"
                    name="emailOrPhone"
                    value={userData.emailOrPhone}
                    onChange={handleChange}
                    className="text-sm rounded-xl p-3 border border-stone-300 outline-none focus:border-orange-500"
                    required
                />
                <input
                    id="validatingPassword"
                    type="password"
                    placeholder="Password"
                    autoComplete="current-password"
                    name="password"
                    value={userData.password}
                    onChange={handleChange}
                    className="text-sm rounded-xl p-3 border border-stone-300 outline-none focus:border-orange-500"
                    required
                />
            </div>
            {error && <p className="text-red-600 text-xs font-semibold text-center">{error}</p>}
            <button
                type="submit"
                disabled={submitting}
                className="bg-stone-900 hover:bg-orange-600 text-white font-bold p-3 rounded-xl transition disabled:opacity-60"
            >
                {submitting ? "Logging in..." : "Login"}
            </button>
            <p className="text-xs text-center text-stone-600">
                Don&apos;t have an account?{" "}
                <button
                    type="button"
                    onClick={handleSwitchToRegister}
                    className="font-bold text-orange-700 underline underline-offset-2"
                >
                    Register Now
                </button>
            </p>
        </form>
    );
}
