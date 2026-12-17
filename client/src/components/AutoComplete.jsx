import { MdLocationPin } from "react-icons/md";
import siteConfig from "../config/siteConfig";

export default function KotaLocalitySelect({ value, onChange }) {
    return (
        <div className="flex items-center border border-stone-300 rounded-xl bg-white overflow-hidden">
            <div className="px-3 py-2 text-orange-600">
                <MdLocationPin size="18px" />
            </div>
            <select
                value={value || ""}
                onChange={(e) => onChange?.(e.target.value)}
                className="w-full text-sm px-2 py-2.5 bg-transparent outline-none"
            >
                <option value="">Select Kota Locality</option>
                {siteConfig.localities.map((loc) => (
                    <option key={loc.name} value={loc.name}>
                        {loc.name}, Kota ({loc.pincode})
                    </option>
                ))}
            </select>
        </div>
    );
}
