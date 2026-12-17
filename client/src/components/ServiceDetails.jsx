import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BACKEND_BASE_URL, getServiceDetails } from "../utils/api";
import ClipLoader from "react-spinners/ClipLoader";

const ServiceDetails = ({ serviceName }) => {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedSubcategory, setSelectedSubcategory] = useState(null);
    const [selectedServiceType, setSelectedServiceType] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                const data = await getServiceDetails(serviceName);
                setDetails(data);
            } catch {
                setError("Detailed rate card is not loaded yet. Please use Quick Booking below.");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [serviceName]);

    useEffect(() => {
        if (
            selectedSubcategory &&
            details?.subcategories?.[selectedSubcategory] &&
            !details.subcategories[selectedSubcategory].serviceTypes
        ) {
            navigate(`/services/${encodeURIComponent(serviceName)}/${encodeURIComponent(selectedSubcategory)}`);
        }
    }, [selectedSubcategory, details, navigate, serviceName]);

    if (loading)
        return (
            <div className="w-[85vw] max-w-xl h-56 flex justify-center items-center">
                <ClipLoader />
            </div>
        );
    if (error)
        return (
            <div className="w-[85vw] max-w-xl p-6 text-center text-sm text-stone-700">
                {error}
            </div>
        );
    if (!details || !details.subcategories)
        return (
            <div className="w-[85vw] max-w-xl p-6 text-center text-sm text-stone-700">
                No sub-categories available. Use the Quick Booking form on the home page!
            </div>
        );

    const handleSubcategorySelect = (subcategory) => {
        setSelectedSubcategory(subcategory);
        setSelectedServiceType(null);
    };

    const handleServiceTypeSelect = (serviceType) => {
        setSelectedServiceType(serviceType);
        navigate(
            `/services/${encodeURIComponent(serviceName)}/${encodeURIComponent(selectedSubcategory)}/${encodeURIComponent(serviceType)}`
        );
    };

    return (
        <div className="w-[88vw] max-w-2xl p-5 sm:p-8 pt-0">
            <h2 className="text-xl sm:text-2xl text-center pb-6 font-extrabold text-stone-900">
                {serviceName}
            </h2>

            {!selectedSubcategory ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.keys(details.subcategories).map((subcategory) => (
                        <button
                            key={subcategory}
                            onClick={() => handleSubcategorySelect(subcategory)}
                            className="h-36 text-center rounded-xl border-2 border-stone-900 hover:bg-amber-50 hover:scale-[1.02] transition overflow-hidden flex flex-col justify-between"
                        >
                            <img
                                src={`${BACKEND_BASE_URL}/${details.subcategories[subcategory].image}`}
                                alt={subcategory}
                                className="w-full h-24 p-3 object-contain border-b border-stone-300 bg-amber-50/50"
                            />
                            <span className="text-xs sm:text-sm font-bold h-12 flex items-center justify-center px-2">
                                {subcategory}
                            </span>
                        </button>
                    ))}
                </div>
            ) : !selectedServiceType ? (
                <div className="flex flex-col gap-3">
                    {details.subcategories[selectedSubcategory].serviceTypes &&
                        Object.keys(details.subcategories[selectedSubcategory].serviceTypes).map(
                            (serviceType) => (
                                <button
                                    key={serviceType}
                                    onClick={() => handleServiceTypeSelect(serviceType)}
                                    className="w-full text-left border-2 border-stone-900 hover:bg-amber-50 rounded-xl p-3 flex items-center gap-4"
                                >
                                    <span className="text-base font-bold">{serviceType}</span>
                                </button>
                            )
                        )}
                </div>
            ) : null}
        </div>
    );
};

export default ServiceDetails;
