import { useState } from "react";
import { MapPin, CheckCircle2 } from "lucide-react";
import siteConfig from "../config/siteConfig";
import KotaMapPicker from "./KotaMapPicker";

export const Location = ({ onLocationSaved }) => {
    const saved = (() => {
        try {
            return JSON.parse(localStorage.getItem("mhs_selected_location") || "null");
        } catch {
            return null;
        }
    })();

    const [locality, setLocality] = useState(saved?.locality || "");
    const [pincode, setPincode] = useState(saved?.pincode || "");
    const [coordinates, setCoordinates] = useState(
        saved?.lat && saved?.lng
            ? { lat: saved.lat, lng: saved.lng }
            : siteConfig.mapCenter
    );
    const [savedMsg, setSavedMsg] = useState(false);

    const handleLocalitySelect = (name) => {
        setLocality(name);
        const found = siteConfig.localities.find((l) => l.name === name);
        if (found) {
            setPincode(found.pincode);
            setCoordinates({ lat: found.lat, lng: found.lng });
        }
        setSavedMsg(false);
    };

    const handleSave = () => {
        const data = {
            locality: locality || "Kota City",
            pincode: pincode || "324001",
            lat: coordinates.lat,
            lng: coordinates.lng,
            city: siteConfig.city,
            state: siteConfig.state,
        };
        try {
            localStorage.setItem("mhs_selected_location", JSON.stringify(data));
            window.dispatchEvent(new Event("mhs-location-updated"));
        } catch {
            // ignore
        }
        setSavedMsg(true);
        if (onLocationSaved) onLocationSaved(data);
    };

    return (
        <div className="w-[90vw] max-w-lg p-5 sm:p-6 pt-1 space-y-4">
            <div>
                <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                    <MapPin size={18} className="text-orange-600" />
                    Select Your Kota Service Area
                </h2>
                <p className="text-xs text-stone-600 mt-1">
                    {siteConfig.brandName} operates exclusively in {siteConfig.city},{" "}
                    {siteConfig.state}.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                        Kota Locality
                    </label>
                    <select
                        value={locality}
                        onChange={(e) => handleLocalitySelect(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-stone-300 bg-stone-50 text-sm font-medium outline-none focus:border-orange-500"
                    >
                        <option value="">Choose locality...</option>
                        {siteConfig.localities.map((loc) => (
                            <option key={loc.name} value={loc.name}>
                                {loc.name} ({loc.pincode})
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                        City & State (Locked)
                    </label>
                    <input
                        type="text"
                        value="Kota, Rajasthan"
                        readOnly
                        className="w-full h-11 px-3 rounded-xl border border-stone-200 bg-stone-100 text-stone-600 text-sm font-semibold"
                    />
                </div>
            </div>

            <KotaMapPicker
                coordinates={coordinates}
                onCoordinatesChange={(coords) => {
                    setCoordinates(coords);
                    setSavedMsg(false);
                }}
                localityName={locality}
                heightClass="h-56"
            />

            <div className="flex items-center justify-between gap-3 pt-1">
                {savedMsg ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                        <CheckCircle2 size={16} />
                        Location saved for Kota!
                    </span>
                ) : (
                    <span className="text-xs text-stone-500">
                        Need help? Call {siteConfig.displayPhone}
                    </span>
                )}
                <button
                    type="button"
                    onClick={handleSave}
                    className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-orange-600 text-white text-sm font-bold transition"
                >
                    Confirm Location
                </button>
            </div>
        </div>
    );
};

export default Location;
