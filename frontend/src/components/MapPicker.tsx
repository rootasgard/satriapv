"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Navigation, Compass, Layers, CheckCircle, Globe } from "lucide-react";
import { PresetSite } from "@/types";

interface MapPickerProps {
  selectedLat: number;
  selectedLon: number;
  selectedName: string;
  presetSites: PresetSite[];
  onSelectCoordinate: (lat: number, lon: number, name?: string) => void;
  isLoading?: boolean;
}

export function MapPicker({
  selectedLat,
  selectedLon,
  selectedName,
  presetSites,
  onSelectCoordinate,
  isLoading = false,
}: MapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeLayer, setActiveLayer] = useState<"standard" | "satellite">("standard");

  useEffect(() => {
    let isMounted = true;

    // Load Leaflet dynamically on client
    const initLeaflet = async () => {
      if (typeof window === "undefined" || !mapContainerRef.current) return;

      const L = (await import("leaflet")).default;

      // Ensure Leaflet default icons resolve correctly
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (!mapInstanceRef.current && mapContainerRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [selectedLat, selectedLon],
          zoom: 5,
          zoomControl: true,
          attributionControl: true,
        });

        const tileUrl =
          activeLayer === "satellite"
            ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

        const tiles = L.tileLayer(tileUrl, {
          attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
          maxZoom: 18,
        }).addTo(map);

        tileLayerRef.current = tiles;

        // Marker utama
        const customPin = L.divIcon({
          className: "custom-solar-pin",
          html: `<div style="background-color: #f59e0b; width: 18px; height: 18px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 12px rgba(245,158,11,0.8);"></div>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });

        const marker = L.marker([selectedLat, selectedLon], { icon: customPin }).addTo(map);
        markerRef.current = marker;

        // Pasang marker untuk setiap stasiun preset
        presetSites.forEach((site) => {
          const isCurrent =
            Math.abs(site.latitude - selectedLat) < 0.01 &&
            Math.abs(site.longitude - selectedLon) < 0.01;

          const siteIcon = L.divIcon({
            className: "preset-station-pin",
            html: `<div style="background-color: ${isCurrent ? "#f59e0b" : "#0ea5e9"}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #ffffff;"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6],
          });

          const m = L.marker([site.latitude, site.longitude], { icon: siteIcon }).addTo(map);
          m.bindTooltip(site.name, { permanent: false, direction: "top" });
          m.on("click", () => {
            onSelectCoordinate(site.latitude, site.longitude, site.region_name);
          });
        });

        // Event klik pada peta
        map.on("click", (e: any) => {
          const { lat, lng } = e.latlng;
          onSelectCoordinate(lat, lng, `Titik Koordinat (${lat.toFixed(2)}°, ${lng.toFixed(2)}°)`);
        });

        mapInstanceRef.current = map;
        if (isMounted) setMapLoaded(true);
      }
    };

    initLeaflet();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update basemap layer saat activeLayer berubah
  useEffect(() => {
    if (mapInstanceRef.current && tileLayerRef.current) {
      const tileUrl =
        activeLayer === "satellite"
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

      tileLayerRef.current.setUrl(tileUrl);
    }
  }, [activeLayer]);

  // Update posisi marker saat koordinat berubah
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      markerRef.current.setLatLng([selectedLat, selectedLon]);
      mapInstanceRef.current.panTo([selectedLat, selectedLon], { animate: true, duration: 0.8 });
    }
  }, [selectedLat, selectedLon]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col">
      {/* Header Panel Peta ala NASA DAV */}
      <div className="px-4 py-3 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-amber-400" />
          <h2 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
            Kanvas Geospasial Peta Iklim Indonesia (GIS Viewport)
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Basemap Switcher (Dark Canvas vs Esri Satellite) */}
          <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-xs">
            <button
              onClick={() => setActiveLayer("standard")}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 font-medium ${
                activeLayer === "standard"
                  ? "bg-slate-800 text-amber-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              aria-label="Peta Gelap CARTO"
            >
              <Layers className="w-3.5 h-3.5" /> Dark
            </button>
            <button
              onClick={() => setActiveLayer("satellite")}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 font-medium ${
                activeLayer === "satellite"
                  ? "bg-slate-800 text-amber-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              aria-label="Peta Citra Satelit Esri"
            >
              <Globe className="w-3.5 h-3.5" /> Satelit
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 hidden sm:inline">Titik Aktif:</span>
            <span className="font-mono text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-md border border-amber-400/30 font-semibold">
              {selectedLat.toFixed(4)}°, {selectedLon.toFixed(4)}°
            </span>
          </div>
        </div>
      </div>

      {/* Preset Stasiun Shortcut Bar */}
      <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto text-xs scrollbar-thin">
        <span className="text-slate-400 shrink-0 font-medium flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400" /> Stasiun Terkalibrasi:
        </span>
        {presetSites.map((site) => {
          const isSelected =
            Math.abs(site.latitude - selectedLat) < 0.05 &&
            Math.abs(site.longitude - selectedLon) < 0.05;
          return (
            <button
              key={site.name}
              onClick={() => onSelectCoordinate(site.latitude, site.longitude, site.region_name)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors shrink-0 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                isSelected
                  ? "bg-amber-500 text-slate-950 font-semibold"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-slate-100"
              }`}
              aria-label={`Pilih stasiun ${site.name}`}
            >
              {isSelected && <CheckCircle className="w-3 h-3 text-slate-950" />}
              {site.name}
            </button>
          );
        })}
      </div>

      {/* Kontainer Leaflet */}
      <div className="relative w-full h-[400px] lg:h-[460px] bg-slate-950">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-3 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-medium text-amber-200">
              Menarik data iklim multi-sumber & menjalankan preskripsi AI...
            </p>
          </div>
        )}

        {/* HUD Petunjuk Interaksi & Koordinat */}
        <div className="absolute bottom-3 left-3 z-10 bg-slate-950/85 backdrop-blur-md px-3.5 py-2 rounded-lg border border-slate-800 text-xs text-slate-300 pointer-events-none flex items-center gap-2.5 shadow-lg">
          <Navigation className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Klik titik mana saja di peta kepulauan Indonesia untuk analisis preskripsi lokasi baru.</span>
        </div>
      </div>
    </div>
  );
}
