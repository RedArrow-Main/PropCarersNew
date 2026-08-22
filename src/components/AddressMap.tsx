"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const OSM_TILE = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIB =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Leaflet's default marker icons break under bundlers; pin them from a CDN.
const MARKER_ICON = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type Props = {
  address: string;
  lat?: number | null;
  lng?: number | null;
  onLocationChange?: (lat: number, lng: number) => void;
  onAddressChange?: (address: string) => void;
  height?: number;
  interactive?: boolean;
};

const PAK_CITIES = [
  "Islamabad",
  "Lahore",
  "Karachi",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Sialkot",
  "Gujranwala",
  "Abbottabad",
];

export default function AddressMap({
  address,
  lat,
  lng,
  onLocationChange,
  onAddressChange,
  height = 260,
  interactive = true,
}: Props) {
  const divRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [status, setStatus] = useState("");

  // Initialise the map once.
  useEffect(() => {
    if (!divRef.current || mapRef.current) return;
    const startLat = lat ?? 30.3753; // Islamabad fallback
    const startLng = lng ?? 69.3451;
    const map = L.map(divRef.current, {
      center: [startLat, startLng],
      zoom: lat != null && lng != null ? 15 : 5,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      touchZoom: interactive,
      zoomControl: interactive,
    });
    L.tileLayer(OSM_TILE, { attribution: ATTRIB, maxZoom: 19 }).addTo(map);
    if (interactive) {
      map.on("click", (e: L.LeafletMouseEvent) => setMarker(e.latlng.lat, e.latlng.lng));
    }
    mapRef.current = map;
    if (lat != null && lng != null) setMarker(lat, lng);
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setMarker(la: number, ln: number) {
    const map = mapRef.current;
    if (!map) return;
    if (markerRef.current) {
      markerRef.current.setLatLng([la, ln]);
    } else {
      markerRef.current = L.marker([la, ln], {
        icon: MARKER_ICON,
        draggable: interactive,
      }).addTo(map);
      if (interactive) {
        markerRef.current.on("dragend", () => {
          const p = markerRef.current!.getLatLng();
          onLocationChange?.(p.lat, p.lng);
        });
      }
    }
    map.setView([la, ln], Math.max(map.getZoom(), 15));
    onLocationChange?.(la, ln);
  }

  // Debounced geocoding of the typed address via our own /api/geocode
  // (which geocodes server-side, so it isn't blocked by browser CORS/network).
  useEffect(() => {
    if (!interactive) return;
    const q = address?.trim();
    if (!q || q.length < 4) return;
    const t = setTimeout(async () => {
      setStatus("Locating address…");
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (res.ok && typeof data.lat === "number" && typeof data.lng === "number") {
          setMarker(data.lat, data.lng);
          setStatus("");
          return;
        }
        setStatus("Address not found on map — click to set location");
      } catch {
        setStatus("Could not locate address — click to set location");
      }
    }, 600);
    return () => clearTimeout(t);
  }, [address, interactive]);

  // React to external lat/lng changes (e.g. editing an existing property).
  useEffect(() => {
    if (lat != null && lng != null && mapRef.current) setMarker(lat, lng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);

  return (
    <div>
      <div
        ref={divRef}
        style={{ height, width: "100%", borderRadius: 8, zIndex: 0 }}
      />
      {status && (
        <p style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{status}</p>
      )}
      {interactive && (
        <>
          <p style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>
            Start typing an address to drop a pin, or click the map to set the exact location.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {PAK_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onAddressChange?.(`${c}, Pakistan`)}
                style={{
                  fontSize: 11,
                  padding: "3px 10px",
                  borderRadius: 999,
                  border: "1px solid #ddd",
                  background: "#fff",
                  color: "#555",
                  cursor: "pointer",
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
