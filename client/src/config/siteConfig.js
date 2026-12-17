/**
 * Centralized Business & Location Configuration (Frontend)
 * ------------------------------------------------------
 * Edit this file to update owner name, phone number, Kota localities,
 * service radius, pincode rules, or default service charges from one place.
 */

export const siteConfig = {
    brandName: "Mahawar Home Services",
    shortBrandName: "Mahawar",
    subtitle: "Kota's Trusted Doorstep Experts — Led by Ajay Mahawar",
    subtitleHi: "कोटा के विश्वसनीय होम सर्विस एक्सपर्ट — अजय महावर द्वारा संचालित",
    ownerName: "Ajay Mahawar",

    // Contact Details
    phone: "9782403313",
    displayPhone: "+91 9782403313",
    telLink: "tel:+919782403313",
    whatsappBaseUrl: "https://wa.me/919782403313",
    supportEmail: "contact@mahawarhomeservices.in",
    workingHours: "8:00 AM – 9:00 PM (All 7 Days)",
    workingHoursHi: "सुबह 8:00 से रात 9:00 बजे तक (सप्ताह के सातों दिन)",

    // City Lock
    city: "Kota",
    state: "Rajasthan",
    country: "India",
    mapCenter: {
        lat: 25.2138,
        lng: 75.8648,
    },
    serviceRadiusKm: 15,
    kotaBounds: {
        minLat: 25.06,
        maxLat: 25.32,
        minLng: 75.73,
        maxLng: 75.99,
    },

    // Kota Pincode Rules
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

    outOfAreaMessage:
        "Currently we serve Kota, Rajasthan only. Please call Ajay Mahawar at +91 9782403313 for nearby area availability.",
    outOfAreaMessageHi:
        "वर्तमान में हम केवल कोटा, राजस्थान में सेवा देते हैं। नजदीकी क्षेत्र की उपलब्धता के लिए कृपया अजय महावर को +91 9782403313 पर कॉल करें।",

    // Major Kota Localities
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
        { value: "Morning (9 AM - 12 PM)", labelEn: "Morning (9 AM - 12 PM)", labelHi: "सुबह (9 बजे - 12 बजे)" },
        { value: "Afternoon (12 PM - 4 PM)", labelEn: "Afternoon (12 PM - 4 PM)", labelHi: "दोपहर (12 बजे - 4 बजे)" },
        { value: "Evening (4 PM - 8 PM)", labelEn: "Evening (4 PM - 8 PM)", labelHi: "शाम (4 बजे - 8 बजे)" },
    ],

    // Default Services Catalog (also seeded in MongoDB via server/seed.js)
    defaultServices: [
        {
            serviceName: "Plumber",
            serviceNameHi: "प्लंबर (नल व पाइप मरम्मत)",
            description: "Tap/Leakage Repair, Bathroom Fitting, Tank & Pipeline Work",
            descriptionHi: "नल लीकेज मरम्मत, बाथरूम फिटिंग, पानी की टंकी व पाइपलाइन कार्य",
            startingCharge: 149,
            serviceImage: "assets/servicesSubCategories/plumber.svg",
        },
        {
            serviceName: "Electrician",
            serviceNameHi: "इलेक्ट्रीशियन (बिजली का काम)",
            description: "Fan/Light Fitting, Wiring, Switchboard, Inverter & MCB Repair",
            descriptionHi: "पंखा/लाइट फिटिंग, वायरिंग, स्विचबोर्ड, इन्वर्टर व MCB मरम्मत",
            startingCharge: 149,
            serviceImage: "assets/servicesSubCategories/electrician.svg",
        },
        {
            serviceName: "Carpenter",
            serviceNameHi: "कारपेंटर (बढ़ई का काम)",
            description: "Door/Lock Repair, Furniture Fitting, Modular Kitchen & Wardrobe Work",
            descriptionHi: "दरवाजा/ताला मरम्मत, फर्नीचर फिटिंग व अलमारी का काम",
            startingCharge: 199,
            serviceImage: "assets/servicesSubCategories/carpenter.svg",
        },
        {
            serviceName: "AC & Appliance Repair",
            serviceNameHi: "एसी व घरेलू उपकरण मरम्मत",
            description: "AC Service/Gas Refill, Washing Machine, Fridge & Geyser Repair",
            descriptionHi: "एसी सर्विस/गैस, वॉशिंग मशीन, फ्रिज व गीजर रिपेयर",
            startingCharge: 299,
            serviceImage: "assets/services/ACRepair.svg",
        },
        {
            serviceName: "RO & Water Purifier Service",
            serviceNameHi: "आरओ व वाटर प्यूरीफायर सर्विस",
            description: "RO Filter Change, Membrane Service, Leakage Fix & Installation",
            descriptionHi: "आरओ फिल्टर बदलाव, सर्विसिंग, लीकेज ठीक व इंस्टॉलेशन",
            startingCharge: 249,
            serviceImage: "assets/servicesSubCategories/waterPurifier.svg",
        },
        {
            serviceName: "Home Cleaning & Pest Control",
            serviceNameHi: "घर की सफाई व पेस्ट कंट्रोल",
            description: "Bathroom, Kitchen, Sofa, Full Home Cleaning & Cockroach/Termite Control",
            descriptionHi: "बाथरूम, किचन, सोफा, पूरा घर सफाई व कॉकरोच/दीमक नियंत्रण",
            startingCharge: 399,
            serviceImage: "assets/services/CleaningControl.svg",
        },
        {
            serviceName: "Painting & Wall Touch-up",
            serviceNameHi: "पेंटिंग व वॉल टच-अप",
            description: "Room Painting, Wall Putty, Dampness Waterproofing & Touch-ups",
            descriptionHi: "कमरे की पेंटिंग, वॉल पुट्टी, सीलन रोधी व टच-अप कार्य",
            startingCharge: 199,
            serviceImage: "assets/services/Painting.svg",
        },
    ],
};

export function normalizeIndianPhone(rawPhone = "") {
    const digits = String(rawPhone).replace(/[\s\-()]/g, "");
    if (/^\+91\d{10}$/.test(digits)) return digits.slice(3);
    if (/^91\d{10}$/.test(digits)) return digits.slice(2);
    if (/^0\d{10}$/.test(digits)) return digits.slice(1);
    return digits;
}

export function isValidIndianPhone(rawPhone = "") {
    return /^[6-9]\d{9}$/.test(normalizeIndianPhone(rawPhone));
}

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

export function isValidKotaPincode(pincode = "") {
    const clean = String(pincode).trim();
    if (!/^\d{6}$/.test(clean)) return false;
    return (
        siteConfig.pincodePattern.test(clean) ||
        siteConfig.allowedPincodes.includes(clean)
    );
}

/**
 * Build a WhatsApp URL with pre-filled booking confirmation details for Ajay Mahawar.
 */
export function buildBookingWhatsAppUrl(booking) {
    const coords = booking?.coordinates;
    const mapLink =
        coords?.lat && coords?.lng
            ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${booking.address || ""}, ${booking.locality || ""}, Kota, Rajasthan ${booking.pincode || ""}`
              )}`;

    const serviceText =
        booking.serviceCategory ||
        (Array.isArray(booking.items) && booking.items.length > 0
            ? booking.items.map((i) => `${i.title} x${i.quantity}`).join(", ")
            : "Home Service");

    const lines = [
        `Namaste ${siteConfig.ownerName} ji,`,
        `New Booking on *${siteConfig.brandName}*`,
        `----------------------------`,
        `*Booking ID:* ${booking.bookingId || booking.orderId}`,
        `*Service:* ${serviceText}`,
        booking.issueDescription ? `*Issue:* ${booking.issueDescription}` : null,
        `*Customer:* ${booking.customerDetails?.name || ""}`,
        `*Phone:* +91 ${booking.customerDetails?.phone || ""}`,
        `*Locality:* ${booking.locality || ""}, Kota, Rajasthan`,
        `*Address / Landmark:* ${booking.address || ""}${booking.landmark ? ` (Near ${booking.landmark})` : ""}`,
        `*Pincode:* ${booking.pincode || ""}`,
        `*Date & Slot:* ${booking.preferredDate || "As soon as possible"} | ${booking.timeSlot || ""}`,
        `*Payment Mode:* ${booking.paymentMode === "RAZORPAY" ? "Paid Online (Razorpay)" : "Pay After Service (Cash / UPI on Visit)"}`,
        booking.summary?.total ? `*Est. Charge:* ₹${booking.summary.total}` : null,
        `*Map Location:* ${mapLink}`,
    ].filter(Boolean);

    return `${siteConfig.whatsappBaseUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export default siteConfig;
