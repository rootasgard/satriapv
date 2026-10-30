"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Navigation, Compass, Layers, Globe, Search, LoaderCircle } from "lucide-react";

interface MapPickerProps {
  selectedLat: number;
  selectedLon: number;
  selectedName: string;
  onSelectCoordinate: (lat: number, lon: number, name?: string) => void;
  isLoading?: boolean;
  heatmapValue?: number | null;
}

export function MapPicker({
  selectedLat,
  selectedLon,
  selectedName,
  onSelectCoordinate,
  isLoading = false,
  heatmapValue = null,
}: MapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const heatCircleRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [activeLayer, setActiveLayer] = useState<"heatmap" | "satellite">("heatmap");
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searchPlaces = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!placeQuery.trim()) return;
    setIsSearching(true);
    setSearchError(null);
    try {
      const params = new URLSearchParams({ q: placeQuery, format: "jsonv2", limit: "5", addressdetails: "1" });
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
      if (!response.ok) throw new Error("Layanan pencarian lokasi tidak tersedia.");
      const results = await response.json();
      setPlaceResults(results);
      if (!results.length) setSearchError("Lokasi tidak ditemukan. Coba nama tempat yang lebih spesifik.");
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : "Pencarian lokasi gagal.");
    } finally {
      setIsSearching(false);
    }
  };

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

        const tileUrl = activeLayer === "satellite"
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

        const tiles = L.tileLayer(tileUrl, {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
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

        const heatCircle = L.circleMarker([selectedLat, selectedLon], { radius: 24, color: "#f59e0b", weight: 1, fillColor: "#f59e0b", fillOpacity: 0.36 });
        if (heatmapValue !== null && Number.isFinite(heatmapValue)) heatCircle.addTo(map);
        heatCircleRef.current = heatCircle;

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

  // Heatmap memakai nilai GHI hasil API pada titik koordinat aktif.
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const tileUrl = activeLayer === "satellite"
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    tileLayerRef.current.setUrl(tileUrl);
    if (activeLayer === "heatmap" && heatmapValue !== null && Number.isFinite(heatmapValue)) {
      const color = heatmapValue < 250 ? "#38bdf8" : heatmapValue < 600 ? "#f59e0b" : "#ef4444";
      heatCircleRef.current?.setStyle({ color, fillColor: color });
      heatCircleRef.current?.addTo(mapInstanceRef.current);
    }
    else if (heatCircleRef.current) mapInstanceRef.current.removeLayer(heatCircleRef.current);
  }, [activeLayer, heatmapValue]);

  // Update posisi marker saat koordinat berubah
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      markerRef.current.setLatLng([selectedLat, selectedLon]);
      mapInstanceRef.current.panTo([selectedLat, selectedLon], { animate: true, duration: 0.8 });
      heatCircleRef.current?.setLatLng([selectedLat, selectedLon]);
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
          {/* Mode peta */}
          <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-xs">
            <button
              onClick={() => setActiveLayer("heatmap")}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 font-medium ${
                activeLayer === "heatmap"
                  ? "bg-slate-800 text-amber-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              aria-label="Mode heatmap radiasi"
            >
              <Layers className="w-3.5 h-3.5" /> Heatmap
            </button>
            <button
              onClick={() => setActiveLayer("satellite")}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 font-medium ${
                activeLayer === "satellite"
                  ? "bg-slate-800 text-amber-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              aria-label="Peta citra satelit Esri"
            >
              <Globe className="w-3.5 h-3.5" /> Satelit
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 hidden sm:inline">Koordinat:</span>
            <span className="font-mono text-amber-400 bg-amber-400/10 px-2.5 py-1 rounded-md border border-amber-400/30 font-semibold">
              {selectedLat.toFixed(4)}°, {selectedLon.toFixed(4)}°
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800/80">
        <form onSubmit={searchPlaces} className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Find address or place</span>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={placeQuery} onChange={(event) => setPlaceQuery(event.target.value)} placeholder="Find address or place" className="w-full h-10 rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </label>
          <button type="submit" disabled={isSearching || !placeQuery.trim()} className="min-h-10 px-4 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-amber-300">
            {isSearching ? <LoaderCircle className="w-4 h-4 animate-spin" /> : "Cari"}
          </button>
        </form>
        {searchError && <p role="status" className="mt-2 text-xs text-amber-200">{searchError}</p>}
        {placeResults.length > 0 && <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950" role="listbox" aria-label="Hasil pencarian lokasi">
          {placeResults.map((place) => <button key={`${place.lat}-${place.lon}`} type="button" onClick={() => { const lat = Number(place.lat); const lon = Number(place.lon); onSelectCoordinate(lat, lon, place.display_name); setPlaceQuery(place.display_name); setPlaceResults([]); }} className="block w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800 focus:bg-slate-800 focus:outline-none" role="option">{place.display_name}</button>)}
        </div>}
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
        {activeLayer === "heatmap" && <div className="absolute right-3 bottom-3 z-10 rounded-lg border border-slate-700 bg-slate-950/90 px-3 py-2 text-[11px] text-slate-300 shadow-lg">
          <p className="font-semibold text-slate-100">Intensitas GHI • titik terpilih</p>
          {heatmapValue !== null && Number.isFinite(heatmapValue) ? <><p className="mt-0.5 font-mono text-amber-300">{heatmapValue.toFixed(1)} W/m²</p><div className="mt-1 h-1.5 w-24 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-red-500" /><p className="mt-1 max-w-48 text-[10px] text-slate-500">Rerata GHI data terpilih; penanda hanya untuk titik lokasi.</p></> : <p className="mt-0.5 max-w-40 text-slate-400">Muat data GHI untuk menampilkan intensitas.</p>}
        </div>}
      </div>
    </div>
  );
}
