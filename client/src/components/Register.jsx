import { useState } from "react";
import { register } from "../utils/api";

export default function Register({ onRegisterSuccess, onClose, onSwitchToLogin }) {
    const [userData, setUserData] = useState({
        first_name: "",
        last_name: "",
        phone: "",
        email: "",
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
            const response = await register(userData);
            onRegisterSuccess(response.user);
            onClose();
        } catch (err) {
            setError(err.msg || "An error occurred");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSwitchToLogin = (e) => {
        e.preventDefault();
        onClose();
        onSwitchToLogin();
    };

    return (
        <form onSubmit={handleSubmit} className="w-[85vw] max-w-sm flex flex-col gap-4 p-6 pt-0">
            <h1 className="text-xl font-extrabold text-center text-stone-900">
                Create Account
            </h1>
            <div className="flex flex-col gap-3">
                <div className="flex gap-2">
                    <input
                        type="text"
                        placeholder="First Name"
                        name="first_name"
                        value={userData.first_name}
                        onChange={handleChange}
                        className="w-1/2 text-sm rounded-xl p-3 border border-stone-300 outline-none focus:border-orange-500"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Last Name"
                        name="last_name"
                        value={userData.last_name}
                        onChange={handleChange}
                        className="w-1/2 text-sm rounded-xl p-3 border border-stone-300 outline-none focus:border-orange-500"
                        required
                    />
                </div>
                <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="10-Digit Mobile No"
                    maxLength={10}
                    name="phone"
                    value={userData.phone}
                    onChange={(e) =>
                        setUserData({
                            ...userData,
                            phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        })
                    }
                    className="text-sm rounded-xl p-3 border border-stone-300 outline-none focus:border-orange-500"
                    required
                />
                <input
                    type="email"
                    placeholder="Email Address"
                    name="email"
                    value={userData.email}
                    onChange={handleChange}
                    className="text-sm rounded-xl p-3 border border-stone-300 outline-none focus:border-orange-500"
                    required
                />
                <input
                    type="password"
                    placeholder="Password (min 6 chars)"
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
                {submitting ? "Creating..." : "Register"}
            </button>
            <p className="text-xs text-center text-stone-600">
                Already have an account?{" "}
                <button
                    type="button"
                    onClick={handleSwitchToLogin}
                    className="font-bold text-orange-700 underline underline-offset-2"
                >
                    Login
                </button>
            </p>
        </form>
    );
}
