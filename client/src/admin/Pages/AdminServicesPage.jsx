import { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Power } from "lucide-react";
import PortalLayout from "../../components/PortalLayout";
import {
    BACKEND_BASE_URL,
    getAdminServices,
    createService,
    updateService,
    toggleServiceAvailability,
    deleteService,
} from "../../utils/api";

export default function AdminServicesPage() {
    const [services, setServices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedService, setSelectedService] = useState(null);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            setIsLoading(true);
            const data = await getAdminServices();
            setServices([...(data || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
        } catch (error) {
            console.error("Error fetching services:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggle = async (service) => {
        try {
            const updated = await toggleServiceAvailability(service._id);
            setServices((prev) =>
                prev.map((s) => (s._id === service._id ? updated : s))
            );
        } catch {
            alert("Failed to toggle service availability");
        }
    };

    const confirmDelete = async () => {
        try {
            await deleteService(selectedService._id);
            setIsDeleteOpen(false);
            fetchServices();
        } catch {
            alert("Failed to delete service");
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                        Manage Services & ₹ Starting Charges
                    </h1>
                    <p className="text-xs sm:text-sm text-stone-600">
                        Edit ₹ visiting charges, descriptions, or pause/enable any service category.
                    </p>
                </div>
                <button
                    onClick={() => {
                        setSelectedService(null);
                        setIsServiceModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow"
                >
                    <Plus size={18} />
                    Add Service Category
                </button>
            </div>

            {isLoading ? (
                <div className="p-8 text-center font-semibold">Loading services...</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {services.map((service) => {
                        const available = service.isAvailable !== false;
                        return (
                            <div
                                key={service._id}
                                className={`bg-white border-2 rounded-2xl overflow-hidden flex flex-col justify-between ${
                                    available
                                        ? "border-stone-900"
                                        : "border-stone-300 opacity-75"
                                }`}
                            >
                                <div>
                                    <div className="h-28 bg-amber-50 border-b border-stone-200 flex items-center justify-between px-4">
                                        {service.serviceImage ? (
                                            <img
                                                src={`${BACKEND_BASE_URL}/${service.serviceImage}`}
                                                alt={service.serviceName}
                                                className="w-16 h-16 object-contain"
                                            />
                                        ) : (
                                            <div className="w-14 h-14 rounded-xl bg-amber-200 flex items-center justify-center font-bold">
                                                {service.serviceName?.[0]}
                                            </div>
                                        )}
                                        <div className="text-right">
                                            <span className="inline-block px-3 py-1 rounded-full bg-stone-900 text-amber-300 text-sm font-extrabold">
                                                ₹{service.startingCharge ?? 149}
                                            </span>
                                            <span
                                                className={`block text-[11px] font-bold mt-1 ${
                                                    available
                                                        ? "text-emerald-700"
                                                        : "text-red-600"
                                                }`}
                                            >
                                                {available ? "Active on Site" : "Paused"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-4 space-y-1">
                                        <h3 className="font-extrabold text-base text-stone-900">
                                            {service.serviceName}
                                        </h3>
                                        {service.description && (
                                            <p className="text-xs text-stone-600">
                                                {service.description}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="px-4 pb-4 pt-2 flex flex-wrap gap-2">
                                    <button
                                        onClick={() => {
                                            setSelectedService(service);
                                            setIsServiceModalOpen(true);
                                        }}
                                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border-2 border-stone-900 text-xs font-bold hover:bg-stone-100"
                                    >
                                        <Edit size={14} />
                                        Edit Price / Info
                                    </button>
                                    <button
                                        onClick={() => handleToggle(service)}
                                        className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 border ${
                                            available
                                                ? "bg-amber-100 border-amber-400 text-amber-900"
                                                : "bg-emerald-600 border-emerald-600 text-white"
                                        }`}
                                    >
                                        <Power size={14} />
                                        {available ? "Pause" : "Enable"}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSelectedService(service);
                                            setIsDeleteOpen(true);
                                        }}
                                        className="p-2 rounded-xl border border-red-300 text-red-600 hover:bg-red-50"
                                        aria-label="Delete"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <PortalLayout
                isOpen={isServiceModalOpen}
                onClose={() => setIsServiceModalOpen(false)}
            >
                <ServiceModal
                    service={selectedService}
                    onClose={() => setIsServiceModalOpen(false)}
                    onRefresh={fetchServices}
                />
            </PortalLayout>

            <PortalLayout isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)}>
                <div className="p-6 pt-0 w-[85vw] max-w-sm space-y-5">
                    <h2 className="text-lg font-extrabold text-center">Delete Service?</h2>
                    <p className="text-sm text-stone-600 text-center">
                        Remove <strong>{selectedService?.serviceName}</strong> from the catalog?
                    </p>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsDeleteOpen(false)}
                            className="flex-1 py-2.5 rounded-xl bg-stone-200 font-bold text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmDelete}
                            className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </PortalLayout>
        </div>
    );
}

function ServiceModal({ service, onClose, onRefresh }) {
    const [formData, setFormData] = useState({
        serviceName: service?.serviceName || "",
        serviceNameHi: service?.serviceNameHi || "",
        description: service?.description || "",
        startingCharge: service?.startingCharge ?? 149,
        order: service?.order ?? 0,
        isAvailable: service ? service.isAvailable !== false : true,
        serviceImage: null,
    });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const payload = new FormData();
            payload.append("serviceName", formData.serviceName);
            payload.append("serviceNameHi", formData.serviceNameHi);
            payload.append("description", formData.description);
            payload.append("startingCharge", String(formData.startingCharge));
            payload.append("order", String(formData.order));
            payload.append("isAvailable", String(formData.isAvailable));
            if (formData.serviceImage) {
                payload.append("serviceImage", formData.serviceImage);
            }

            if (service) {
                await updateService(service._id, payload);
            } else {
                await createService(payload);
            }
            onRefresh();
            onClose();
        } catch (err) {
            alert(err?.message || "Error saving service");
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-6 pt-0 w-[88vw] max-w-md space-y-4">
            <h2 className="text-lg font-extrabold text-center">
                {service ? "Edit Service Category" : "Add Service Category"}
            </h2>
            <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Service Name (English) *
                </label>
                <input
                    type="text"
                    value={formData.serviceName}
                    onChange={(e) =>
                        setFormData((p) => ({ ...p, serviceName: e.target.value }))
                    }
                    className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm"
                    required
                />
            </div>
            <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Service Name (Hindi - Optional)
                </label>
                <input
                    type="text"
                    value={formData.serviceNameHi}
                    onChange={(e) =>
                        setFormData((p) => ({ ...p, serviceNameHi: e.target.value }))
                    }
                    className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm"
                />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                        Starting Charge (₹) *
                    </label>
                    <input
                        type="number"
                        min="0"
                        value={formData.startingCharge}
                        onChange={(e) =>
                            setFormData((p) => ({ ...p, startingCharge: e.target.value }))
                        }
                        className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm font-bold"
                        required
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                        Display Order
                    </label>
                    <input
                        type="number"
                        value={formData.order}
                        onChange={(e) =>
                            setFormData((p) => ({ ...p, order: e.target.value }))
                        }
                        className="w-full h-11 px-3 rounded-xl border border-stone-300 text-sm"
                    />
                </div>
            </div>
            <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Short Description
                </label>
                <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) =>
                        setFormData((p) => ({ ...p, description: e.target.value }))
                    }
                    className="w-full p-3 rounded-xl border border-stone-300 text-sm"
                />
            </div>
            <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Icon / Image (Optional)
                </label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                        setFormData((p) => ({ ...p, serviceImage: e.target.files?.[0] || null }))
                    }
                    className="w-full text-xs border border-stone-300 rounded-xl p-2"
                />
            </div>
            <div className="flex gap-2 pt-2">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2.5 rounded-xl bg-stone-200 font-bold text-sm"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
                >
                    {saving ? "Saving..." : service ? "Save Changes" : "Create"}
                </button>
            </div>
        </form>
    );
}
