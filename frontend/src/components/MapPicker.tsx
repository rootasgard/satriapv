"use client";

import React, { useEffect, useRef, useState } from "react";
import { Compass, Layers, Globe, Search, LoaderCircle, Navigation, MapPin } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface MapPickerProps {
  selectedLat: number;
  selectedLon: number;
  selectedName: string;
  onSelectCoordinate: (lat: number, lon: number, name?: string) => void;
  isLoading?: boolean;
  heatmapValue?: number | null;
}

const PRESET_LOCATIONS = [
  { name: "Kupang (NTT)", lat: -10.1772, lon: 123.607, tag: "Paparan UV Ekstrem", color: "amber" },
  { name: "Tuban (Jatim)", lat: -6.8972, lon: 112.0649, tag: "Cadangan Kuarsa 175,9 Mt", color: "emerald" },
  { name: "IKN / Balikpapan", lat: -0.973, lon: 116.708, tag: "Nusantara Solar Hub", color: "cyan" },
  { name: "Bangka Belitung", lat: -2.13, lon: 106.11, tag: "Sentra Pasir Kuarsa", color: "emerald" },
  { name: "Bandung (Jabar)", lat: -6.9175, lon: 107.6191, tag: "Lab Karakterisasi SHJ", color: "amber" },
];

export function MapPicker({
  selectedLat,
  selectedLon,
  selectedName,
  onSelectCoordinate,
  isLoading = false,
  heatmapValue = null,
}: MapPickerProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const heatCircleRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeLayer, setActiveLayer] = useState<"standard" | "satellite">("standard");
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const getTileUrl = (layer: "standard" | "satellite", dark: boolean) => {
    if (layer === "satellite") {
      return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    }
    return dark
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
      : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
  };

  const getTileAttribution = (layer: "standard" | "satellite") => {
    if (layer === "satellite") {
      return "&copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community";
    }
    return "&copy; Esri, HERE, Garmin, OpenStreetMap contributors, and the GIS User Community";
  };

  const searchPlaces = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!placeQuery.trim()) return;
    setIsSearching(true);
    setSearchError(null);
    try {
      const params = new URLSearchParams({
        q: placeQuery,
        format: "jsonv2",
        limit: "5",
        addressdetails: "1",
        countrycodes: "id",
      });
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
      if (!response.ok) throw new Error("Layanan pencarian lokasi tidak merespons.");
      const results = await response.json();
      setPlaceResults(results);
      if (!results.length) setSearchError("Lokasi di wilayah Indonesia tidak ditemukan. Coba nama kota/daerah yang lebih spesifik.");
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Pencarian lokasi gagal.");
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initLeaflet = async () => {
      if (typeof window === "undefined" || !mapContainerRef.current) return;
      const L = (await import("leaflet")).default;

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

        const tileUrl = getTileUrl(activeLayer, isDark);
        const tiles = L.tileLayer(tileUrl, {
          attribution: getTileAttribution(activeLayer),
          maxZoom: 19,
        }).addTo(map);

        tileLayerRef.current = tiles;

        const customPin = L.divIcon({
          className: "custom-solar-pin",
          html: `<div style="background-color: #f59e0b; width: 18px; height: 18px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 14px rgba(245,158,11,0.9);"></div>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });

        const marker = L.marker([selectedLat, selectedLon], { icon: customPin }).addTo(map);
        markerRef.current = marker;

        const heatCircle = L.circleMarker([selectedLat, selectedLon], {
          radius: 26,
          color: "#f59e0b",
          weight: 1.5,
          fillColor: "#f59e0b",
          fillOpacity: 0.35,
        });
        if (heatmapValue !== null && Number.isFinite(heatmapValue)) heatCircle.addTo(map);
        heatCircleRef.current = heatCircle;

        map.on("click", (e: any) => {
          const { lat, lng } = e.latlng;
          onSelectCoordinate(lat, lng, `Titik Koordinat (${lat.toFixed(4)}°, ${lng.toFixed(4)}°)`);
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

  // Sync tiles when activeLayer or theme changes
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const tileUrl = getTileUrl(activeLayer, isDark);
    tileLayerRef.current.setUrl(tileUrl);

    if (heatmapValue !== null && Number.isFinite(heatmapValue)) {
      const color = heatmapValue < 250 ? "#0ea5e9" : heatmapValue < 600 ? "#f59e0b" : "#ef4444";
      heatCircleRef.current?.setStyle({ color, fillColor: color });
      heatCircleRef.current?.addTo(mapInstanceRef.current);
    } else if (heatCircleRef.current) {
      mapInstanceRef.current.removeLayer(heatCircleRef.current);
    }
  }, [activeLayer, isDark, heatmapValue]);

  // Update marker position
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      markerRef.current.setLatLng([selectedLat, selectedLon]);
      mapInstanceRef.current.panTo([selectedLat, selectedLon], { animate: true, duration: 0.7 });
      heatCircleRef.current?.setLatLng([selectedLat, selectedLon]);
    }
  }, [selectedLat, selectedLon]);

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white overflow-hidden shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl flex flex-col">
      {/* Header Panel Peta NASA DAV */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 dark:bg-slate-950/90 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-md border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold tracking-tight text-slate-900 uppercase dark:text-slate-100 sm:text-sm">
              Kanvas Geospasial Iklim Indonesia (GIS Viewport)
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode peta */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-medium dark:border-slate-800 dark:bg-slate-900">
            <button
              onClick={() => setActiveLayer("standard")}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 active:scale-95 ${
                activeLayer === "standard"
                  ? "bg-amber-500/15 text-amber-700 font-semibold dark:bg-amber-500/20 dark:text-amber-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
              aria-label="Peta standar GIS ArcGIS"
            >
              <Layers className="w-3.5 h-3.5" /> Standar
            </button>
            <button
              onClick={() => setActiveLayer("satellite")}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 active:scale-95 ${
                activeLayer === "satellite"
                  ? "bg-amber-500/15 text-amber-700 font-semibold dark:bg-amber-500/20 dark:text-amber-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
              aria-label="Peta citra satelit Esri"
            >
              <Globe className="w-3.5 h-3.5" /> Satelit
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-mono text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/25 font-bold">
              {selectedLat.toFixed(4)}°, {selectedLon.toFixed(4)}°
            </span>
          </div>
        </div>
      </div>

      {/* Preset Cepat Stasiun Iklim & Sentra Silika */}
      <div className="px-4 py-2 bg-slate-100/70 border-b border-slate-200 flex flex-wrap items-center gap-1.5 text-xs dark:bg-slate-950/50 dark:border-slate-800/80">
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">
          Preset Strategis:
        </span>
        {PRESET_LOCATIONS.map((loc) => (
          <button
            key={loc.name}
            onClick={() => onSelectCoordinate(loc.lat, loc.lon, loc.name)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white text-slate-700 hover:bg-amber-50 hover:text-amber-700 border border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300 dark:border-slate-800 transition-all active:scale-95"
            title={`${loc.name} - ${loc.tag}`}
          >
            <MapPin className="h-3 w-3 text-amber-500" />
            <span>{loc.name}</span>
            <span className="hidden md:inline text-[9px] px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono">
              {loc.tag}
            </span>
          </button>
        ))}
      </div>

      {/* Search Input Bar */}
      <div className="px-4 py-2.5 bg-white border-b border-slate-200 dark:bg-slate-900/90 dark:border-slate-800/80">
        <form onSubmit={searchPlaces} className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Cari alamat atau nama kota di Indonesia</span>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={placeQuery}
              onChange={(event) => setPlaceQuery(event.target.value)}
              placeholder="Cari kota, kabupaten, atau kecamatan di Indonesia..."
              className="w-full h-9 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </label>
          <button
            type="submit"
            disabled={isSearching || !placeQuery.trim()}
            className="h-9 px-4 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs disabled:opacity-50 hover:bg-amber-400 transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {isSearching ? <LoaderCircle className="w-4 h-4 animate-spin" /> : "Cari"}
          </button>
        </form>

        {searchError && (
          <p role="status" className="mt-2 text-xs text-amber-700 dark:text-amber-300 font-medium">
            {searchError}
          </p>
        )}

        {placeResults.length > 0 && (
          <div
            className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 shadow-lg"
            role="listbox"
            aria-label="Hasil pencarian lokasi"
          >
            {placeResults.map((place) => (
              <button
                key={`${place.lat}-${place.lon}`}
                type="button"
                onClick={() => {
                  const lat = Number(place.lat);
                  const lon = Number(place.lon);
                  onSelectCoordinate(lat, lon, place.display_name);
                  setPlaceQuery(place.display_name);
                  setPlaceResults([]);
                }}
                className="block w-full px-3 py-2 text-left text-xs text-slate-800 hover:bg-amber-500/10 hover:text-amber-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-amber-300 transition-colors"
                role="option"
              >
                {place.display_name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Kontainer Leaflet */}
      <div className="relative w-full h-[400px] lg:h-[460px] bg-slate-100 dark:bg-slate-950">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/70 dark:bg-slate-950/70 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              Menghubungkan sensor satelit & menjalankan preskripsi AI...
            </p>
          </div>
        )}

        {/* HUD Petunjuk Interaksi & Koordinat */}
        <div className="absolute bottom-3 left-3 z-10 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 pointer-events-none flex items-center gap-2 shadow-md dark:bg-slate-950/85 dark:border-slate-800 dark:text-slate-300">
          <Navigation className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="font-medium text-[11px]">
            Klik titik mana saja di peta kepulauan Indonesia untuk analisis preskripsi lokasi baru.
          </span>
        </div>

        {heatmapValue !== null && Number.isFinite(heatmapValue) && (
          <div className="absolute right-3 bottom-3 z-10 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-[11px] text-slate-800 shadow-md dark:border-slate-700 dark:bg-slate-950/90 dark:text-slate-200">
            <p className="font-bold text-slate-900 dark:text-slate-100">Intensitas GHI Titik</p>
            <p className="mt-0.5 font-mono text-amber-600 dark:text-amber-400 font-semibold">{heatmapValue.toFixed(1)} W/m²</p>
            <div className="mt-1 h-1.5 w-24 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-red-500" />
          </div>
        )}
      </div>
    </div>
  );
}
