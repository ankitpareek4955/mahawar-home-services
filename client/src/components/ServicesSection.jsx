import { useState } from "react";
import Services from "./Services";
import SkeletonService from "./SkeletonService";
import { SkeletonTheme } from "react-loading-skeleton";
import PortalLayout from "./PortalLayout";
import ServiceDetails from "./ServiceDetails";
import siteConfig from "../config/siteConfig";
import { useLanguage } from "../context/LanguageContext";

export default function ServicesSection({
    services = [],
    isLoading = false,
    onQuickBookService,
}) {
    const [selectedService, setSelectedService] = useState(null);
    const { t } = useLanguage();

    const displayServices =
        services.length > 0 ? services : siteConfig.defaultServices;

    return (
        <>
            <section id="services" className="py-6 sm:py-10 scroll-mt-24">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b-2 border-stone-900">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                            {t("ourServices")}
                        </h2>
                        <p className="text-sm text-stone-600 mt-1">
                            {t("ourServicesSub")}
                        </p>
                    </div>
                    <a
                        href="#quick-book"
                        className="text-sm font-bold text-orange-700 hover:text-orange-900 underline underline-offset-4"
                    >
                        Jump to Quick Booking Form →
                    </a>
                </div>

                <SkeletonTheme baseColor="#fde68a" highlightColor="#FFFDF5">
                    <div className="w-full grid grid-cols-1 min-[460px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-6">
                        {isLoading
                            ? Array(5)
                                  .fill(null)
                                  .map((_, index) => <SkeletonService key={index} />)
                            : displayServices.map((service) => {
                                  const fallbackMeta = siteConfig.defaultServices.find(
                                      (d) =>
                                          d.serviceName.toLowerCase() ===
                                          service.serviceName?.toLowerCase()
                                  );
                                  return (
                                      <Services
                                          key={service._id || service.serviceName}
                                          serviceImage={
                                              service.serviceImage ||
                                              fallbackMeta?.serviceImage
                                          }
                                          serviceName={service.serviceName}
                                          serviceNameHi={
                                              service.serviceNameHi ||
                                              fallbackMeta?.serviceNameHi
                                          }
                                          description={
                                              service.description ||
                                              fallbackMeta?.description
                                          }
                                          startingCharge={
                                              service.startingCharge ??
                                              fallbackMeta?.startingCharge ??
                                              149
                                          }
                                          onBookClick={(name) => {
                                              if (onQuickBookService) {
                                                  onQuickBookService(name);
                                              }
                                              document
                                                  .getElementById("quick-book")
                                                  ?.scrollIntoView({ behavior: "smooth" });
                                          }}
                                          onViewDetailsClick={(name) =>
                                              setSelectedService(name)
                                          }
                                      />
                                  );
                              })}
                    </div>
                </SkeletonTheme>
            </section>

            <PortalLayout
                isOpen={!!selectedService}
                onClose={() => setSelectedService(null)}
            >
                {selectedService && (
                    <ServiceDetails serviceName={selectedService} />
                )}
            </PortalLayout>
        </>
    );
}
