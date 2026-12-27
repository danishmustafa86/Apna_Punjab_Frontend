"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { Circle, MapContainer, Marker, Polygon, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { MapProps } from "./index";

function pinIcon(color: string, pulse = false, label?: string) {
  return L.divIcon({
    className: "",
    iconSize: [34, 44],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
    html: `
      <div style="position:relative;width:34px;height:44px">
        ${pulse ? `<span style="position:absolute;left:5px;top:5px;width:24px;height:24px;border-radius:999px;background:${color};opacity:.45;animation:pulse-ring 1.8s infinite"></span>` : ""}
        <svg viewBox="0 0 34 44" width="34" height="44" style="position:absolute;inset:0;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))">
          <path d="M17 1C8.2 1 1 8 1 16.7 1 28.5 17 43 17 43s16-14.5 16-26.3C33 8 25.8 1 17 1Z" fill="${color}" stroke="white" stroke-width="2"/>
          <circle cx="17" cy="16.5" r="6" fill="white"/>
        </svg>
        ${label ? `<span style="position:absolute;top:9px;left:0;width:34px;text-align:center;font:800 9px sans-serif;color:${color}">${label}</span>` : ""}
      </div>`,
  });
}

function ClickToMove({ onMove }: { onMove?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMove?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ center, zoom }: { center: [number, number]; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom ?? map.getZoom(), { duration: 0.8 });
  }, [center[0], center[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function LeafletMap({ center, zoom = 13, markers = [], pin, onPinMove, accuracy, polygons = [], className, scrollWheel = true }: MapProps) {
  const pinMarker = useMemo(() => pinIcon("#077446", true), []);
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={scrollWheel} className={className} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {!pin && <Recenter center={center} />}
      {polygons.map((p, i) => (
        <Polygon key={i} positions={p.points} pathOptions={{ color: p.color, fillOpacity: 0.15, weight: 2, dashArray: p.dashed ? "6 6" : undefined }}>
          {p.label && <Popup>{p.label}</Popup>}
        </Polygon>
      ))}
      {markers.map((m) => (
        <Marker key={m.id} position={[m.lat, m.lng]} icon={pinIcon(m.color, m.pulse, m.label)} eventHandlers={{ click: () => m.onClick?.() }}>
          {m.popup && <Popup>{m.popup}</Popup>}
        </Marker>
      ))}
      {pin && (
        <>
          <Recenter center={pin} />
          {accuracy ? <Circle center={pin} radius={accuracy} pathOptions={{ color: "#0fb466", fillOpacity: 0.12, weight: 1 }} /> : null}
          <Marker
            position={pin}
            icon={pinMarker}
            draggable={!!onPinMove}
            eventHandlers={{
              dragend: (e) => {
                const ll = (e.target as L.Marker).getLatLng();
                onPinMove?.(ll.lat, ll.lng);
              },
            }}
          />
          <ClickToMove onMove={onPinMove} />
        </>
      )}
    </MapContainer>
  );
}
