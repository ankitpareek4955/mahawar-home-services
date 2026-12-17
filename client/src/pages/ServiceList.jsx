import { useContext, useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { BACKEND_BASE_URL, getServiceDetails } from "../utils/api";
import { cart2, quality, tick } from "../assets";
import ClipLoader from "react-spinners/ClipLoader";
import { CartContext } from "../context/CartContext";
import ServiceCart from "../components/ServiceCart";
import { PackageOpen, Phone } from "lucide-react";
import siteConfig from "../config/siteConfig";

const ServiceList = () => {
    const { serviceName, subcategory, serviceType } = useParams();
    const { cartServices, addToCart, removeFromCart } = useContext(CartContext);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [categories, setCategories] = useState([]);
    const categoryRefs = useRef({});

    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoading(true);
                const data = await getServiceDetails(serviceName);

                let servicesList = [];
                let categoriesList = [];

                if (data.subcategories && data.subcategories[subcategory]) {
                    const subcategoryData = data.subcategories[subcategory];

                    if (serviceType && subcategoryData.serviceTypes) {
                        const serviceTypeData = subcategoryData.serviceTypes[serviceType];
                        if (serviceTypeData && serviceTypeData.categories) {
                            categoriesList = serviceTypeData.categories;
                            servicesList = serviceTypeData.categories.flatMap((cat) =>
                                (cat.services || []).map((service) => ({
                                    ...service,
                                    category: cat.name,
                                }))
                            );
                        }
                    } else if (subcategoryData.categories) {
                        categoriesList = subcategoryData.categories;
                        servicesList = subcategoryData.categories.flatMap((cat) =>
                            (cat.services || []).map((service) => ({
                                ...service,
                                category: cat.name,
                            }))
                        );
                    } else if (subcategoryData.services) {
                        servicesList = subcategoryData.services;
                        categoriesList = [
                            ...new Set(servicesList.map((service) => service.category)),
                        ].map((catName) => ({
                            name: catName,
                            categoryImage: subcategoryData.categoryImage || "",
                        }));
                    }
                }

                setServices(servicesList);
                setCategories(categoriesList.sort((a, b) => a.name.localeCompare(b.name)));
            } catch (err) {
                console.error("Error fetching services:", err);
                setError("Failed to load service rate card.");
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, [serviceName, subcategory, serviceType]);

    const scrollToCategory = (category) => {
        categoryRefs.current[category]?.scrollIntoView({ behavior: "smooth" });
    };

    if (loading)
        return (
            <div className="w-full h-[65vh] flex justify-center items-center">
                <ClipLoader />
            </div>
        );

    if (error)
        return (
            <div className="py-12 text-center space-y-4">
                <p className="text-red-600 font-semibold">{error}</p>
                <Link
                    to="/"
                    className="inline-block px-5 py-2.5 rounded-xl bg-orange-600 text-white font-bold text-sm"
                >
                    Back to Quick Booking
                </Link>
            </div>
        );

    return (
        <div className="relative grid grid-cols-1 lg:grid-cols-4 gap-6 pb-8">
            {/* Sidebar */}
            <div className="lg:sticky lg:top-24 self-start space-y-3">
                <Link to="/" className="text-xs font-bold text-orange-700 hover:underline">
                    ← Back to All Kota Services
                </Link>
                <h2 className="text-xl font-bold text-stone-700">{serviceName}</h2>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                    {serviceType || subcategory}
                </h3>

                {categories.length > 0 && (
                    <div className="p-4 rounded-2xl border-2 border-stone-900 bg-white hidden lg:block">
                        <h4 className="font-bold text-sm uppercase tracking-wide mb-3">
                            Select a category
                        </h4>
                        <div className="grid grid-cols-2 gap-3">
                            {categories.map((category) => (
                                <button
                                    key={category.name}
                                    onClick={() => scrollToCategory(category.name)}
                                    className="p-2 text-center text-xs font-semibold rounded-xl border border-stone-300 hover:border-orange-500 bg-amber-50/50 transition"
                                >
                                    {category.categoryImage && (
                                        <img
                                            src={`${BACKEND_BASE_URL}${category.categoryImage}`}
                                            alt={category.name}
                                            className="w-full h-14 object-contain mb-1"
                                        />
                                    )}
                                    <span className="block leading-tight">{category.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Services List */}
            <div className="lg:col-span-2 flex flex-col rounded-2xl p-4 sm:p-6 border-2 border-stone-900 bg-white space-y-6">
                {categories.map((category, index) => (
                    <div
                        key={category.name}
                        ref={(el) => (categoryRefs.current[category.name] = el)}
                        className={index !== 0 ? "scroll-mt-28 pt-6 border-t border-stone-300" : "scroll-mt-28"}
                    >
                        <div className="flex items-center pb-4 gap-2">
                            <PackageOpen size={17} className="text-emerald-600" />
                            <h1 className="text-emerald-700 text-sm font-extrabold uppercase tracking-wide">
                                {category.name}
                            </h1>
                        </div>

                        <div className="flex flex-col gap-6">
                            {services
                                .filter((service) => service.category === category.name)
                                .map((service, serviceIndex, filteredServices) => {
                                    const inCart = cartServices.find(
                                        (cartService) => cartService._id === service._id
                                    );
                                    return (
                                        <div key={service._id || serviceIndex}>
                                            <div className="flex justify-between gap-4">
                                                <div className="flex-1 space-y-1">
                                                    <h4 className="font-bold text-stone-900">
                                                        {service.title}
                                                    </h4>
                                                    <div className="flex items-center gap-2 font-bold text-orange-700">
                                                        <span>₹{service.OurPrice}</span>
                                                        {service.MRP && service.MRP !== service.OurPrice && (
                                                            <strike className="text-xs text-stone-400 font-normal">
                                                                ₹{service.MRP}
                                                            </strike>
                                                        )}
                                                    </div>
                                                    {service.time && (
                                                        <p className="text-xs text-stone-500">{service.time}</p>
                                                    )}
                                                    {service.description?.length > 0 && (
                                                        <ul className="text-xs sm:text-sm text-stone-600 list-disc pl-4 pt-1 space-y-0.5">
                                                            {service.description.map((point, idx) => (
                                                                <li key={idx}>{point}</li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>

                                                <div className="flex flex-col items-end justify-center shrink-0">
                                                    {!inCart ? (
                                                        <button
                                                            onClick={() => addToCart(service)}
                                                            className="w-24 h-10 text-sm font-bold bg-amber-300 hover:bg-amber-400 text-stone-900 border-2 border-stone-900 rounded-xl transition"
                                                        >
                                                            Add
                                                        </button>
                                                    ) : (
                                                        <div className="w-24 h-10 flex items-center justify-center text-sm font-bold border-2 border-stone-900 rounded-xl overflow-hidden">
                                                            <button
                                                                onClick={() => removeFromCart(service)}
                                                                className="w-8 h-full bg-amber-200 hover:bg-amber-300 border-r border-stone-900"
                                                            >
                                                                -
                                                            </button>
                                                            <span className="flex-1 text-center bg-white">
                                                                {inCart.quantity}
                                                            </span>
                                                            <button
                                                                onClick={() => addToCart(service)}
                                                                className="w-8 h-full bg-amber-200 hover:bg-amber-300 border-l border-stone-900"
                                                            >
                                                                +
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            {serviceIndex < filteredServices.length - 1 && (
                                                <hr className="border-t border-dashed border-stone-300 mt-5" />
                                            )}
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Cart & Quality Assurance */}
            <div className="lg:sticky lg:top-24 self-start space-y-5">
                <div className="min-h-64 flex flex-col items-center justify-center rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
                    {cartServices.length === 0 ? (
                        <div className="p-8 flex flex-col gap-3 justify-center items-center text-center">
                            <img src={cart2} alt="Empty cart" className="h-12" />
                            <p className="text-sm text-stone-600">No items in your cart yet.</p>
                        </div>
                    ) : (
                        <ServiceCart />
                    )}
                </div>

                <div className="relative p-5 border-2 border-stone-900 rounded-2xl bg-amber-50">
                    <h2 className="text-orange-700 font-extrabold uppercase tracking-wide text-sm">
                        {siteConfig.brandName} Promise
                    </h2>
                    <img src={quality} alt="" className="absolute top-4 right-4 w-7" />
                    <ul className="pt-3 text-sm text-stone-800 space-y-2">
                        <li className="flex gap-2 items-center">
                            <img src={tick} alt="" className="w-4" />
                            Kota Verified Technicians
                        </li>
                        <li className="flex gap-2 items-center">
                            <img src={tick} alt="" className="w-4" />
                            Pay After Service (Cash / UPI)
                        </li>
                        <li className="flex gap-2 items-center">
                            <img src={tick} alt="" className="w-4" />
                            Transparent Starting Charges
                        </li>
                        <li className="flex gap-2 items-center">
                            <Phone size={15} className="text-orange-600" />
                            Support: {siteConfig.displayPhone}
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ServiceList;
