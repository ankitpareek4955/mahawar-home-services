import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Circle, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { Locate, AlertTriangle, CheckCircle2, Phone } from "lucide-react";
import siteConfig, { isWithinKotaBounds } from "../config/siteConfig";
import { useLanguage } from "../context/LanguageContext";

// Fix Leaflet default marker icon paths for Vite production builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

function MapViewUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center?.lat && center?.lng) {
            map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
        }
    }, [center?.lat, center?.lng, map]);
    return null;
}

function MapClickHandler({ onSelect }) {
    useMapEvents({
        click(e) {
            onSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });
    return null;
}

export default function KotaMapPicker({
    coordinates,
    onCoordinatesChange,
    localityName = "",
    heightClass = "h-64 sm:h-72",
}) {
    const { lang, t } = useLanguage();
    const [locating, setLocating] = useState(false);
    const [geoError, setGeoError] = useState("");
    const markerRef = useRef(null);

    const activeCoords = useMemo(() => {
        if (coordinates?.lat && coordinates?.lng) {
            return { lat: Number(coordinates.lat), lng: Number(coordinates.lng) };
        }
        return siteConfig.mapCenter;
    }, [coordinates]);

    const inKota = isWithinKotaBounds(activeCoords.lat, activeCoords.lng);

    const handlePointChange = (newCoords) => {
        setGeoError("");
        onCoordinatesChange({
            lat: Number(newCoords.lat.toFixed(6)),
            lng: Number(newCoords.lng.toFixed(6)),
        });
    };

    const handleDragEnd = () => {
        const marker = markerRef.current;
        if (marker) {
            const pos = marker.getLatLng();
            handlePointChange({ lat: pos.lat, lng: pos.lng });
        }
    };

    const handleUseCurrentLocation = () => {
        if (!("geolocation" in navigator)) {
            setGeoError("Location access is not supported on this browser.");
            return;
        }
        setLocating(true);
        setGeoError("");
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLocating(false);
                handlePointChange({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                });
            },
            (err) => {
                setLocating(false);
                if (err.code === err.PERMISSION_DENIED) {
                    setGeoError("Please allow location permission or tap directly on the Kota map.");
                } else {
                    setGeoError("Could not detect GPS location. Tap your area on the Kota map.");
                }
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    return (
        <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs sm:text-sm text-stone-600">{t("mapPinHelp")}</p>
                <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs sm:text-sm font-semibold transition disabled:opacity-60"
                >
                    <Locate size={15} className={locating ? "animate-spin" : ""} />
                    {locating ? "Detecting..." : t("useMyLocation")}
                </button>
            </div>

            <div className={`w-full ${heightClass} rounded-xl overflow-hidden border-2 border-stone-300 shadow-sm relative z-0`}>
                <MapContainer
                    center={[activeCoords.lat, activeCoords.lng]}
                    zoom={13}
                    scrollWheelZoom={false}
                    className="w-full h-full"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Circle
                        center={[siteConfig.mapCenter.lat, siteConfig.mapCenter.lng]}
                        radius={siteConfig.serviceRadiusKm * 1000}
                        pathOptions={{
                            color: "#ea580c",
                            fillColor: "#fdba74",
                            fillOpacity: 0.14,
                            weight: 2,
                            dashArray: "6 6",
                        }}
                    />
                    <MapViewUpdater center={activeCoords} />
                    <MapClickHandler onSelect={handlePointChange} />
                    <Marker
                        draggable
                        ref={markerRef}
                        position={[activeCoords.lat, activeCoords.lng]}
                        eventHandlers={{ dragend: handleDragEnd }}
                    >
                        <Popup>
                            <div className="text-xs font-medium">
                                <p className="font-bold text-stone-900">
                                    {localityName ? `${localityName}, Kota` : "Selected Service Pin"}
                                </p>
                                <p className="text-stone-600">
                                    {activeCoords.lat.toFixed(4)}, {activeCoords.lng.toFixed(4)}
                                </p>
                            </div>
                        </Popup>
                    </Marker>
                </MapContainer>
            </div>

            {geoError && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    {geoError}
                </p>
            )}

            {inKota ? (
                <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        Pin is inside Kota service zone ({siteConfig.serviceRadiusKm} km radius)
                    </span>
                    <span className="text-stone-500 font-mono">
                        {activeCoords.lat.toFixed(4)}, {activeCoords.lng.toFixed(4)}
                    </span>
                </div>
            ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-red-800 bg-red-50 border border-red-300 rounded-lg p-3">
                    <span className="inline-flex items-start gap-2 font-medium">
                        <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" />
                        <span>
                            {lang === "hi" ? siteConfig.outOfAreaMessageHi : siteConfig.outOfAreaMessage}
                        </span>
                    </span>
                    <a
                        href={siteConfig.telLink}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold text-xs shrink-0 hover:bg-red-700"
                    >
                        <Phone size={14} />
                        {siteConfig.displayPhone}
                    </a>
                </div>
            )}
        </div>
    );
}
