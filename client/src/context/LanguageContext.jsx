import { createContext, useContext, useState } from "react";

const LanguageContext = createContext();

const translations = {
    en: {
        heroBadge: "Serving Kota, Rajasthan Only",
        heroTitle: "Trusted Doorstep Home Services in Kota",
        heroSubtitle:
            "Plumber, Electrician, Carpenter, RO & Water Purifier, and Painting — Fast, honest & affordable service led by Ajay Mahawar.",
        bookNowBtn: "Book a Service Now",
        callNowBtn: "Call Ajay Mahawar",
        whatsappBtn: "WhatsApp Now",
        ourServices: "Our Services in Kota",
        ourServicesSub: "Transparent visiting charges • Pay after service via Cash or UPI",
        startingAt: "Starts at",
        bookService: "Book Now",
        viewDetails: "View Rates",
        quickBookTitle: "Quick Service Booking (Kota Only)",
        quickBookSub:
            "No login required. Fill in your details below — pay Cash or UPI after the work is done.",
        serviceCategory: "Select Service Category",
        issueDescription: "Describe the Issue (Optional)",
        issuePlaceholder: "e.g., Kitchen tap leaking, ceiling fan making noise, RO water taste issue...",
        preferredDate: "Preferred Date",
        timeSlot: "Preferred Time Slot",
        kotaLocality: "Kota Locality / Area",
        selectLocality: "Select your area in Kota",
        fullAddress: "Full Address (House / Hostel / PG / Floor)",
        addressPlaceholder: "e.g., Plot 42, 2nd Floor, Near Allen Sangyan",
        landmark: "Landmark (Optional)",
        landmarkPlaceholder: "e.g., Near Central Library / Coaching Gate",
        pincode: "Kota Pincode (6 digits)",
        customerName: "Your Full Name",
        customerPhone: "10-Digit Mobile Number",
        paymentMode: "Payment Option",
        payAfterService: "Pay After Service (Cash / UPI on Visit)",
        payViaUpiQr: "Pay Now via PhonePe / UPI QR",
        payViaUpiQrSub:
            "Scan QR or download to pay visiting charge (₹{amount}) · Share screenshot on WhatsApp",
        upiQrNote:
            "After paying, enter UTR/Ref ID (optional) and send your payment screenshot on WhatsApp (+91 9782403313) for confirmation.",
        upiQrConfirmReminder:
            "Scan or download this QR to pay, then attach the payment screenshot on WhatsApp (+91 9782403313) for confirmation.",
        utrLabel: "UTR / Transaction Ref ID (Optional)",
        utrPlaceholder: "e.g., 432198765432",
        downloadQr: "Download QR",
        payOnlineRazorpay: "Pay Online via Razorpay",
        confirmBooking: "Confirm Booking",
        submitting: "Saving Booking...",
        kotaOnlyNote: "City & State are locked to Kota, Rajasthan.",
        mapPinHelp: "Click on the Kota map or drag the pin to mark your exact location.",
        useMyLocation: "Use My Current Location",
        serviceAreaTitle: "Kota Service Area & Direct Contact",
    },
    hi: {
        heroBadge: "केवल कोटा, राजस्थान में सेवा उपलब्ध",
        heroTitle: "कोटा में आपके घर पर विश्वसनीय होम सर्विस",
        heroSubtitle:
            "प्लंबर, इलेक्ट्रीशियन, कारपेंटर, आरओ व वाटर प्यूरीफायर, और पेंटिंग — अजय महावर के नेतृत्व में तेज़ और भरोसेमंद सेवा।",
        bookNowBtn: "अभी सर्विस बुक करें",
        callNowBtn: "अजय महावर को कॉल करें",
        whatsappBtn: "व्हाट्सएप करें",
        ourServices: "कोटा में हमारी सेवाएं",
        ourServicesSub: "पारदर्शी विजिट चार्ज • काम होने के बाद कैश या UPI से भुगतान करें",
        startingAt: "शुरुआती शुल्क",
        bookService: "बुक करें",
        viewDetails: "रेट देखें",
        quickBookTitle: "तुरंत सर्विस बुकिंग (केवल कोटा)",
        quickBookSub:
            "लॉगिन की जरूरत नहीं। नीचे जानकारी भरें — काम पूरा होने के बाद कैश या UPI से भुगतान करें।",
        serviceCategory: "सर्विस चुनें",
        issueDescription: "समस्या बताएं (वैकल्पिक)",
        issuePlaceholder: "जैसे: किचन का नल टपक रहा है, पंखा आवाज कर रहा है, आरओ पानी की समस्या है...",
        preferredDate: "पसंदीदा तारीख",
        timeSlot: "पसंदीदा समय",
        kotaLocality: "कोटा का क्षेत्र / कॉलोनी",
        selectLocality: "कोटा में अपना क्षेत्र चुनें",
        fullAddress: "पूरा पता (मकान / हॉस्टल / PG / फ्लोर)",
        addressPlaceholder: "जैसे: प्लॉट 42, दूसरी मंजिल, एलन संग्यान के पास",
        landmark: "पहचान चिह्न / लैंडमार्क (वैकल्पिक)",
        landmarkPlaceholder: "जैसे: सेंट्रल लाइब्रेरी या कोचिंग के पास",
        pincode: "कोटा पिनकोड (6 अंक)",
        customerName: "आपका पूरा नाम",
        customerPhone: "10 अंकों का मोबाइल नंबर",
        paymentMode: "भुगतान का तरीका",
        payAfterService: "काम के बाद भुगतान (कैश / UPI)",
        payViaUpiQr: "अभी भुगतान करें (PhonePe / UPI QR)",
        payViaUpiQrSub:
            "विज़िटिंग चार्ज (₹{amount}) के लिए QR स्कैन या डाउनलोड करें · पेमेंट स्क्रीनशॉट WhatsApp पर भेजें",
        upiQrNote:
            "भुगतान के बाद UTR/Ref ID (वैकल्पिक) दर्ज करें और कन्फर्मेशन के लिए पेमेंट स्क्रीनशॉट WhatsApp (+91 9782403313) पर भेजें।",
        upiQrConfirmReminder:
            "भुगतान के लिए यह QR स्कैन या डाउनलोड करें, और कन्फर्मेशन के लिए WhatsApp (+91 9782403313) पर पेमेंट स्क्रीनशॉट भेजें।",
        utrLabel: "UTR / ट्रांज़ैक्शन रेफ ID (वैकल्पिक)",
        utrPlaceholder: "जैसे: 432198765432",
        downloadQr: "QR डाउनलोड करें",
        payOnlineRazorpay: "ऑनलाइन भुगतान (Razorpay)",
        confirmBooking: "बुकिंग पक्की करें",
        submitting: "बुकिंग हो रही है...",
        kotaOnlyNote: "शहर और राज्य केवल कोटा, राजस्थान के लिए सेट हैं।",
        mapPinHelp: "सटीक लोकेशन चुनने के लिए कोटा मैप पर क्लिक करें या पिन को खिसकाएं।",
        useMyLocation: "मेरी वर्तमान लोकेशन चुनें",
        serviceAreaTitle: "कोटा सेवा क्षेत्र व सीधा संपर्क",
    },
};

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(() => {
        try {
            return localStorage.getItem("mhs_lang") || "en";
        } catch {
            return "en";
        }
    });

    const toggleLanguage = () => {
        const next = lang === "en" ? "hi" : "en";
        setLang(next);
        try {
            localStorage.setItem("mhs_lang", next);
        } catch {
            // ignore storage failure
        }
    };

    const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

    return (
        <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        return {
            lang: "en",
            toggleLanguage: () => {},
            t: (key) => translations.en[key] || key,
        };
    }
    return context;
}
