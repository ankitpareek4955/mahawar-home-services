/**
 * Centralized Business & Location Configuration (Backend)
 * -----------------------------------------------------
 * Edit this file to update owner details, phone numbers,
 * Kota localities, service-area radius, or pincode rules.
 */

export const siteConfig = {
    brandName: "Mahawar Home Services",
    shortBrandName: "Mahawar",
    subtitle: "Kota's Trusted Doorstep Experts — Led by Ajay Mahawar",
    ownerName: "Ajay Mahawar",

    // Contact Details
    phone: "9782403313",
    displayPhone: "+91 9782403313",
    telLink: "tel:+919782403313",
    whatsappBaseUrl: "https://wa.me/919782403313",
    supportEmail: "contact@mahawarhomeservices.in",

    // Kota-Only Geographic Lock
    city: "Kota",
    state: "Rajasthan",
    country: "India",
    mapCenter: {
        lat: 25.2138,
        lng: 75.8648,
    },
    // Service radius around Kota center in kilometers (editable)
    serviceRadiusKm: 15,
    // Bounding box fallback for Kota urban area
    kotaBounds: {
        minLat: 25.06,
        maxLat: 25.32,
        minLng: 75.73,
        maxLng: 75.99,
    },

    // Valid Kota Pincodes (default 324xxx pattern + explicit list for easy editing)
    pincodePrefix: "324",
    pincodePattern: /^324\d{3}$/,
    allowedPincodes: [
        "324001",
        "324002",
        "324003",
        "324004",
        "324005",
        "324006",
        "324007",
        "324008",
        "324009",
        "324010",
        "324011",
    ],

    // Polite rejection message for outside-Kota requests
    outOfAreaMessage:
        "Currently we serve Kota, Rajasthan only. Please call Ajay Mahawar at +91 9782403313 for nearby area availability.",

    // Major Kota Localities (Hostel/Coaching/Residential areas)
    localities: [
        { name: "Talwandi", lat: 25.1563, lng: 75.8442, pincode: "324005" },
        { name: "Vigyan Nagar", lat: 25.1610, lng: 75.8536, pincode: "324005" },
        { name: "Mahaveer Nagar", lat: 25.1489, lng: 75.8414, pincode: "324005" },
        { name: "Kunhari", lat: 25.1972, lng: 75.8336, pincode: "324008" },
        { name: "Landmark City", lat: 25.2035, lng: 75.8225, pincode: "324008" },
        { name: "Dadabari", lat: 25.1674, lng: 75.8315, pincode: "324009" },
        { name: "Civil Lines", lat: 25.1846, lng: 75.8473, pincode: "324001" },
        { name: "Nayapura", lat: 25.1889, lng: 75.8530, pincode: "324001" },
        { name: "Rajeev Gandhi Nagar", lat: 25.1456, lng: 75.8490, pincode: "324005" },
        { name: "Jawahar Nagar", lat: 25.1558, lng: 75.8494, pincode: "324005" },
        { name: "Gumanpura", lat: 25.1743, lng: 75.8569, pincode: "324007" },
        { name: "Borkhera", lat: 25.1895, lng: 75.8992, pincode: "324001" },
        { name: "Indraprastha Industrial Area", lat: 25.1458, lng: 75.8576, pincode: "324005" },
        { name: "Rampura", lat: 25.1795, lng: 75.8390, pincode: "324006" },
        { name: "Station Area", lat: 25.2202, lng: 75.8813, pincode: "324002" },
    ],

    timeSlots: [
        "Morning (9 AM - 12 PM)",
        "Afternoon (12 PM - 4 PM)",
        "Evening (4 PM - 8 PM)",
    ],
};

/**
 * Normalize a 10-digit Indian mobile number (strips spaces, dashes, optional +91 / 0 prefix).
 */
export function normalizeIndianPhone(rawPhone = "") {
    const digits = String(rawPhone).replace(/[\s\-()]/g, "");
    if (/^\+91\d{10}$/.test(digits)) {
        return digits.slice(3);
    }
    if (/^91\d{10}$/.test(digits)) {
        return digits.slice(2);
    }
    if (/^0\d{10}$/.test(digits)) {
        return digits.slice(1);
    }
    return digits;
}

export function isValidIndianPhone(rawPhone = "") {
    const normalized = normalizeIndianPhone(rawPhone);
    return /^[6-9]\d{9}$/.test(normalized);
}

/**
 * Calculate Haversine distance in kilometers between two coordinates.
 */
export function getDistanceKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLng / 2) *
            Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Validate whether coordinates lie within Kota service radius & bounds.
 */
export function isWithinKotaBounds(lat, lng) {
    if (typeof lat !== "number" || typeof lng !== "number" || Number.isNaN(lat) || Number.isNaN(lng)) {
        return false;
    }
    const distance = getDistanceKm(
        siteConfig.mapCenter.lat,
        siteConfig.mapCenter.lng,
        lat,
        lng
    );
    const inRadius = distance <= siteConfig.serviceRadiusKm;
    const inBox =
        lat >= siteConfig.kotaBounds.minLat &&
        lat <= siteConfig.kotaBounds.maxLat &&
        lng >= siteConfig.kotaBounds.minLng &&
        lng <= siteConfig.kotaBounds.maxLng;
    return inRadius && inBox;
}

/**
 * Validate Kota pincode (must be 6 digits matching 324xxx or explicitly allowed pincodes).
 */
export function isValidKotaPincode(pincode = "") {
    const clean = String(pincode).trim();
    if (!/^\d{6}$/.test(clean)) return false;
    return (
        siteConfig.pincodePattern.test(clean) ||
        siteConfig.allowedPincodes.includes(clean)
    );
}

/**
 * Validate locality against configured Kota localities (case-insensitive).
 */
export function isValidKotaLocality(locality = "") {
    const clean = String(locality).trim().toLowerCase();
    if (!clean) return false;
    return siteConfig.localities.some((loc) => loc.name.toLowerCase() === clean);
}

export default siteConfig;
