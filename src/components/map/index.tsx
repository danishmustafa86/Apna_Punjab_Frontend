"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  color: string;
  pulse?: boolean;
  label?: string;
  popup?: ReactNode;
  onClick?: () => void;
}

export interface MapProps {
  center: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  /** draggable pin for picking a location */
  pin?: [number, number];
  onPinMove?: (lat: number, lng: number) => void;
  accuracy?: number;
  polygons?: { points: [number, number][]; color: string; label?: string; dashed?: boolean }[];
  className?: string;
  scrollWheel?: boolean;
}

/** Leaflet touches `window`, so it is loaded only in the browser. */
const Map = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="grain flex h-full w-full animate-pulse items-center justify-center bg-brand-50 text-sm text-brand-700">Loading map…</div>,
});

export default Map;
