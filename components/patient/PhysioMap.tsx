"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import type { LatLngBoundsExpression } from "leaflet";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "@/lib/geocoding";
import "leaflet/dist/leaflet.css";

export type MapPhysio = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  city: string | null;
  specialties: string[];
  coverageRadius: number | null;
};

type PhysioMapProps = {
  physios: MapPhysio[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

function FitLeafletBounds({ physios }: { physios: MapPhysio[] }) {
  const map = useMap();

  useEffect(() => {
    if (physios.length === 0) {
      map.setView([DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng], DEFAULT_MAP_ZOOM);
      return;
    }
    if (physios.length === 1) {
      map.setView([physios[0].latitude, physios[0].longitude], 12);
      return;
    }
    const bounds: LatLngBoundsExpression = physios.map((p) => [p.latitude, p.longitude]);
    map.fitBounds(bounds, { padding: [48, 48] });
  }, [map, physios]);

  return null;
}

export default function PhysioMap({ physios, selectedId, onSelect }: PhysioMapProps) {
  const center = physios[0]
    ? ([physios[0].latitude, physios[0].longitude] as [number, number])
    : ([DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng] as [number, number]);

  return (
    <div className="rounded-2xl border border-[var(--color-pale-mint)] h-80 sm:h-96 overflow-hidden shadow-[0_4px_24px_rgba(15,44,43,0.06)]">
      <MapContainer
        center={center}
        zoom={physios.length === 1 ? 12 : DEFAULT_MAP_ZOOM}
        className="h-full w-full rounded-2xl z-0"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitLeafletBounds physios={physios} />
        {physios.map((physio) => {
          const isSelected = selectedId === physio.id;
          return (
            <CircleMarker
              key={physio.id}
              center={[physio.latitude, physio.longitude]}
              radius={isSelected ? 14 : 10}
              pathOptions={{
                color: isSelected ? "#174E4F" : "#5B9A99",
                fillColor: isSelected ? "#174E4F" : "#5B9A99",
                fillOpacity: 0.95,
                weight: isSelected ? 3 : 2,
              }}
              eventHandlers={{
                click: () => onSelect(isSelected ? null : physio.id),
              }}
            >
              <Popup>
                <p className="font-semibold text-sm text-[#174E4F]">{physio.name}</p>
                {physio.city && <p className="text-xs text-gray-600">{physio.city}</p>}
                <p className="text-xs text-gray-500 mt-1">{physio.specialties.join(", ")}</p>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
