import { useEffect, useState } from "react";
import Hero from "../components/Hero";
import ServicesSection from "../components/ServicesSection";
import QuickBookingSection from "../components/QuickBookingSection";
import ServiceAreaSection from "../components/ServiceAreaSection";
import { getServices } from "../utils/api";
import siteConfig from "../config/siteConfig";

export default function HomePage() {
    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedServiceName, setSelectedServiceName] = useState("");

    useEffect(() => {
        const fetchServices = async () => {
            try {
                setIsLoading(true);
                const data = await getServices();
                if (Array.isArray(data) && data.length > 0) {
                    setServices([...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
                } else {
                    setServices(siteConfig.defaultServices);
                }
            } catch {
                // Gracefully fall back to centralized Kota config when backend is offline
                setServices(siteConfig.defaultServices);
            } finally {
                setIsLoading(false);
            }
        };

        fetchServices();
    }, []);

    return (
        <div className="space-y-4">
            <Hero />
            <ServicesSection
                services={services}
                isLoading={isLoading}
                onQuickBookService={(name) => setSelectedServiceName(name)}
            />
            <QuickBookingSection
                services={services}
                preselectedService={selectedServiceName}
            />
            <ServiceAreaSection />
        </div>
    );
}
