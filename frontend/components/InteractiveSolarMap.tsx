"use client";

import React, { useEffect, useRef, useState } from "react";
import { Layers, Compass, Plus, Minus, UserCheck, AlertTriangle } from "lucide-react";

interface InteractiveSolarMapProps {
  siteName: string;
  latitude: number;
  longitude: number;
  onSelectSite?: (siteName: string) => void;
}

export function InteractiveSolarMap({
  siteName,
  latitude,
  longitude,
  onSelectSite,
}: InteractiveSolarMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [layersActive, setLayersActive] = useState(true);
  const [alertsCount, setAlertsCount] = useState(4);

  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    let isMounted = true;

    async function initLeaflet() {
      const L = (await import("leaflet")).default;

      if (!isMounted || !mapContainerRef.current) return;

      // Clean up previous map instance if any
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Initialize map with clean light theme
      const map = L.map(mapContainerRef.current, {
        center: [latitude, longitude],
        zoom: 11,
        zoomControl: false, // We render custom clean controls matching reference
        attributionControl: false,
      });

      // CartoDB Positron Light Tiles (minimal, gorgeous light theme)
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: "abcd",
      }).addTo(map);

      // Add custom SVG/Canvas heat stress contour overlays
      const heatZones = [
        { lat: latitude + 0.04, lng: longitude - 0.05, radius: 4500, color: "#10b981", fill: "#34d399", name: "West Zone (Normal GHI)" },
        { lat: latitude - 0.02, lng: longitude + 0.06, radius: 6000, color: "#eab308", fill: "#facc15", name: "East Zone (Elevated Damp Heat)" },
        { lat: latitude + 0.06, lng: longitude + 0.08, radius: 8000, color: "#06b6d4", fill: "#38bdf8", name: "Coastal Zone (High Salinity & UV)" },
      ];

      heatZones.forEach((zone) => {
        L.circle([zone.lat, zone.lng], {
          color: zone.color,
          fillColor: zone.fill,
          fillOpacity: 0.35,
          weight: 1.5,
          radius: zone.radius,
        })
          .addTo(map)
          .bindPopup(`<b>${zone.name}</b><br/>Microclimate Stress Monitoring Active`);
      });

      // Custom Pulsing Station Marker
      const customIcon = L.divIcon({
        className: "custom-pulsing-marker",
        html: `
          <div style="
            width: 14px;
            height: 14px;
            background: #0284c7;
            border: 2.5px solid #ffffff;
            border-radius: 50%;
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          "></div>
        `,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      const marker = L.marker([latitude, longitude], { icon: customIcon }).addTo(map);
      marker.bindPopup(`
        <div style="font-family: var(--font-main); padding: 4px;">
          <h4 style="margin: 0; font-size: 13px; font-weight: 700; color: #0f172a;">${siteName} Station</h4>
          <p style="margin: 4px 0 0; font-size: 11px; color: #64748b;">Latitude: ${latitude.toFixed(4)}°<br/>Longitude: ${longitude.toFixed(4)}°</p>
        </div>
      `);

      mapInstanceRef.current = map;
    }

    initLeaflet();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [latitude, longitude, siteName]);

  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([latitude, longitude], 11);
    }
  };

  return (
    <div className="relative w-full h-[360px] sm:h-[400px] rounded-3xl overflow-hidden border border-slate-200/80 shadow-inner bg-slate-100">
      {/* Map DOM Container */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Floating Alert Pill (Top-Left) */}
      <div className="absolute top-4 left-4 z-[400]">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 shadow-md text-xs font-semibold text-slate-800">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
          <span>{alertsCount} Active Tropical Stress Alerts</span>
        </div>
      </div>

      {/* Floating Map Controls (Top-Right: Layer & 3D Compass) */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
        <button
          onClick={() => setLayersActive(!layersActive)}
          className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-md transition ${
            layersActive
              ? "bg-white text-sky-600 border-sky-200"
              : "bg-white/80 text-slate-600 border-slate-200 hover:bg-white"
          }`}
          title="Toggle Heatmap Contours"
        >
          <Layers className="w-4 h-4" />
        </button>
        <button
          onClick={handleRecenter}
          className="w-9 h-9 rounded-xl bg-white/90 hover:bg-white text-slate-600 border border-slate-200 shadow-md flex items-center justify-center transition"
          title="Reset View"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Map Controls (Bottom-Right: Zoom & Locator) */}
      <div className="absolute bottom-4 right-4 z-[400] flex flex-col gap-2">
        <div className="flex flex-col rounded-xl overflow-hidden bg-white/95 border border-slate-200 shadow-md">
          <button
            onClick={handleZoomIn}
            className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition border-b border-slate-100"
            title="Zoom In"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="w-9 h-9 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition"
            title="Zoom Out"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={handleRecenter}
          className="w-9 h-9 rounded-xl bg-white/95 hover:bg-white text-amber-500 border border-slate-200 shadow-md flex items-center justify-center transition"
          title="Station Focus"
        >
          <UserCheck className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
