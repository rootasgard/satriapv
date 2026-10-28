"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Layers,
  Compass,
  Plus,
  Minus,
  MapPin,
  Crosshair,
  AlertTriangle,
} from "lucide-react";

interface SatriaGISMapProps {
  latitude: number;
  longitude: number;
  siteName: string;
  onSelectCoordinate: (lat: number, lon: number, name?: string) => void;
  sites: Array<{ site_name: string; latitude: number; longitude: number; province?: string }>;
}

export function SatriaGISMap({
  latitude,
  longitude,
  siteName,
  onSelectCoordinate,
  sites,
}: SatriaGISMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const baseTileRef = useRef<any>(null);

  const [basemap, setBasemap] = useState<"light" | "satellite" | "osm" | "dark">("light");
  const [showContours, setShowContours] = useState<boolean>(true);
  const [showBasemapMenu, setShowBasemapMenu] = useState<boolean>(false);
  const [mouseCoords, setMouseCoords] = useState<{ lat: number; lon: number } | null>(null);

  // Initialize Leaflet
  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    let isMounted = true;

    async function initMap() {
      const L = (await import("leaflet")).default;
      if (!isMounted || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Create Leaflet map
      const map = L.map(mapContainerRef.current, {
        center: [latitude, longitude],
        zoom: 7,
        zoomControl: false,
        attributionControl: false,
      });

      // Default Basemap: Carto Positron Light
      const tile = L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        { maxZoom: 19, subdomains: "abcd" }
      ).addTo(map);
      baseTileRef.current = tile;

      // Track mouse coordinates for NASA DAV HUD
      map.on("mousemove", (e: any) => {
        setMouseCoords({ lat: e.latlng.lat, lon: e.latlng.lng });
      });

      // Click to pick coordinate (Core NASA POWER DAV UX!)
      map.on("click", (e: any) => {
        const clickedLat = parseFloat(e.latlng.lat.toFixed(4));
        const clickedLon = parseFloat(e.latlng.lng.toFixed(4));
        onSelectCoordinate(clickedLat, clickedLon, `Custom Point (${clickedLat}, ${clickedLon})`);
      });

      mapInstanceRef.current = map;
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Basemap Tiles
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    if (baseTileRef.current) {
      mapInstanceRef.current.removeLayer(baseTileRef.current);
    }

    let url = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
    let sub = "abcd";

    if (basemap === "satellite") {
      url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
      sub = "abc";
    } else if (basemap === "osm") {
      url = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      sub = "abc";
    } else if (basemap === "dark") {
      url = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
      sub = "abcd";
    }

    const tile = L.tileLayer(url, { maxZoom: 19, subdomains: sub }).addTo(mapInstanceRef.current);
    baseTileRef.current = tile;
  }, [basemap]);

  // Update Dynamic Active Pin & Stations Overlay
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    async function updateMarkers() {
      const L = (await import("leaflet")).default;

      // Remove existing marker
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
      }

      // Add Active Point Pulsing Marker
      const activeIcon = L.divIcon({
        className: "custom-pulsing-marker",
        html: `
          <div style="
            width: 16px;
            height: 16px;
            background: #0284c7;
            border: 3px solid #ffffff;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,0.4);
          "></div>
        `,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = L.marker([latitude, longitude], { icon: activeIcon }).addTo(map);
      marker.bindPopup(`
        <div style="font-family: sans-serif; padding: 4px; font-size: 12px;">
          <strong style="color: #0f172a; font-size: 13px;">${siteName}</strong><br/>
          <span style="color: #64748b; font-size: 11px;">Lintang: ${latitude.toFixed(4)}° | Bujur: ${longitude.toFixed(4)}°</span><br/>
          <span style="color: #0284c7; font-weight: bold; font-size: 10px;">Titik Aktif Simulasi SATRIA-PV</span>
        </div>
      `).openPopup();
      markerRef.current = marker;

      // Pan to new coordinate
      map.setView([latitude, longitude], map.getZoom() < 6 ? 7 : map.getZoom());
    }

    updateMarkers();
  }, [latitude, longitude, siteName]);

  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };

  const handleRecenterIndonesia = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([-2.5, 118.0], 5);
    }
  };

  const handleFocusPoint = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([latitude, longitude], 10);
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-200 select-none overflow-hidden">
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Floating Instructions HUD (Top-Center) */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[300] pointer-events-none">
        <div className="px-3.5 py-1.5 rounded-full bg-[#0a192f]/90 text-white backdrop-blur-md shadow-lg border border-slate-700/80 text-[11px] font-medium flex items-center gap-2">
          <Crosshair className="w-3.5 h-3.5 text-sky-400" />
          <span>Klik lokasi di peta untuk menentukan koordinat analisis fotovoltaik</span>
        </div>
      </div>

      {/* Floating Basemap & Overlays Switcher (Top-Right NASA DAV Style) */}
      <div className="absolute top-3 right-3 z-[300] flex flex-col gap-2">
        <div className="relative">
          <button
            onClick={() => setShowBasemapMenu(!showBasemapMenu)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/95 text-slate-800 shadow-lg border border-slate-200 text-xs font-bold hover:bg-slate-50 transition"
            title="Pilih Tampilan Peta Dasar"
          >
            <Layers className="w-4 h-4 text-sky-600" />
            <span className="capitalize">{basemap} Map</span>
          </button>

          {showBasemapMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowBasemapMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white shadow-2xl border border-slate-200 py-1.5 z-50 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase">
                  Peta Dasar (Basemap)
                </div>
                {[
                  { id: "light", label: "Positron Light (Clean)" },
                  { id: "satellite", label: "Esri Satellite (Citra)" },
                  { id: "osm", label: "OpenStreetMap" },
                  { id: "dark", label: "Carto Dark Matter" },
                ].map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setBasemap(b.id as any);
                      setShowBasemapMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 transition flex items-center justify-between ${
                      basemap === b.id
                        ? "text-sky-600 font-bold bg-sky-50"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span>{b.label}</span>
                    {basemap === b.id && <span className="text-sky-600 font-bold">✓</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Floating Zoom & Compass Controls (Bottom-Right) */}
      <div className="absolute bottom-10 right-3 z-[300] flex flex-col gap-2">
        <div className="flex flex-col rounded-xl overflow-hidden bg-white/95 border border-slate-200 shadow-xl">
          <button
            onClick={handleZoomIn}
            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition border-b border-slate-100"
            title="Zoom In"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition"
            title="Zoom Out"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={handleFocusPoint}
          className="w-8 h-8 rounded-xl bg-white/95 hover:bg-white text-sky-600 border border-slate-200 shadow-xl flex items-center justify-center transition"
          title="Fokus ke Titik Koordinat Aktif"
        >
          <Crosshair className="w-4 h-4" />
        </button>

        <button
          onClick={handleRecenterIndonesia}
          className="w-8 h-8 rounded-xl bg-white/95 hover:bg-white text-amber-500 border border-slate-200 shadow-xl flex items-center justify-center transition"
          title="Fokus Nusantara (Seluruh Indonesia)"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Live Coordinates HUD (Bottom-Left NASA DAV Style) */}
      <div className="absolute bottom-3 left-3 z-[300]">
        <div className="px-3 py-1.5 rounded-xl bg-[#0a192f]/90 text-white backdrop-blur-md shadow-xl border border-slate-700/80 text-[11px] font-mono flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-sky-400" />
            <strong className="text-white">{siteName}</strong>
          </div>
          <span className="text-slate-400">•</span>
          <span>Lat: <strong className="text-amber-300">{latitude.toFixed(4)}°</strong></span>
          <span>Lon: <strong className="text-amber-300">{longitude.toFixed(4)}°</strong></span>
          {mouseCoords && (
            <span className="hidden sm:inline text-slate-400 border-l border-slate-700 pl-3">
              Kursor: {mouseCoords.lat.toFixed(3)}°, {mouseCoords.lon.toFixed(3)}°
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

