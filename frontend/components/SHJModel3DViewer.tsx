"use client";

import React, { useState } from "react";
import {
  Layers,
  ShieldCheck,
  Maximize2,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle,
} from "lucide-react";

interface SHJModel3DViewerProps {
  topThickness?: number; // e.g. 30 nm ITO
  midThickness?: number; // e.g. 10 nm ZnO
  botThickness?: number; // e.g. 30 nm ITO
  boronDoping?: number;  // e.g. 2.0 %
  pce?: number;          // e.g. 18.5 %
  indiumSaving?: number; // e.g. 14.3 %
}

export function SHJModel3DViewer({
  topThickness = 30,
  midThickness = 10,
  botThickness = 30,
  boronDoping = 2.0,
  pce = 18.5,
  indiumSaving = 14.3,
}: SHJModel3DViewerProps) {
  const [selectedLayer, setSelectedLayer] = useState<string>("zno");
  const [explodedView, setExplodedView] = useState<boolean>(false);
  const [rotationAngle, setRotationAngle] = useState<{ x: number; y: number }>({
    x: 28,
    y: -32,
  });

  const layers = [
    {
      id: "grid",
      name: "Ag/Cu Front Contact Grid",
      thickness: "15 µm",
      role: "Current Collection & Metallization Fingers",
      color: "from-slate-300 via-slate-100 to-slate-400",
      border: "border-slate-400",
      description: "Low-temperature screen-printed silver grid to prevent thermal crystallization.",
      yOffset: explodedView ? -120 : -50,
      material: "Silver Micro-finger (Ag)",
    },
    {
      id: "ito_top",
      name: `Top TCO: Indium Tin Oxide (ITO)`,
      thickness: `${topThickness} nm`,
      role: "Anti-Reflection & Conductive Window",
      color: "from-cyan-400/90 via-sky-300/80 to-blue-500/90",
      border: "border-cyan-300",
      description: "High carrier mobility layer ensuring optical transparency (wavelength 380-1100 nm).",
      yOffset: explodedView ? -80 : -35,
      material: "In2O3:Sn (ITO)",
    },
    {
      id: "zno",
      name: `Intermediate Buffer: Zinc Oxide (ZnO)`,
      thickness: `${midThickness} nm`,
      role: "Protective Buffer & Damp-Heat Moisture Barrier",
      color: "from-emerald-400/95 via-teal-300/90 to-emerald-600/95",
      border: "border-emerald-300 ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/30",
      description: "Sisipan 10 nm ZnO menahan bombardment ion saat magnetron sputtering, menghemat Indium 14.3% dan menepis hidrolisis uap air tropis.",
      yOffset: explodedView ? -40 : -20,
      material: "ZnO Buffer Layer (10 nm)",
      isHighlight: true,
    },
    {
      id: "ito_bot",
      name: `Bottom TCO: Indium Tin Oxide (ITO)`,
      thickness: `${botThickness} nm`,
      role: "Ohmic Contact & Carrier Transport",
      color: "from-cyan-500/90 via-sky-400/80 to-blue-600/90",
      border: "border-cyan-400",
      description: "Kontak langsung dengan emiter silikon amorf terhidrogenasi (p-a-Si:H).",
      yOffset: explodedView ? 0 : -5,
      material: "In2O3:Sn (ITO)",
    },
    {
      id: "p_emitter",
      name: `p-Type a-Si:H Emitter (Boron ${boronDoping}%)`,
      thickness: "8 nm",
      role: "Built-in Electric Field & Carrier Selectivity",
      color: "from-purple-500/90 via-indigo-400/80 to-purple-700/90",
      border: "border-purple-300",
      description: `Kuncian doping boron ${boronDoping}% meredam migrasi hidrogen tak terikat (non-bonded H) akibat foton UV-B berenergi tinggi.`,
      yOffset: explodedView ? 40 : 10,
      material: `p-a-Si:H (Doping Boron ${boronDoping}%)`,
      isHighlight: true,
    },
    {
      id: "i_passivation",
      name: "Intrinsic Passivation (i-a-Si:H)",
      thickness: "5 nm",
      role: "Surface Defect Quenching & Lifetime Extender",
      color: "from-amber-300/80 via-yellow-200/80 to-amber-400/90",
      border: "border-amber-300",
      description: "Menghilangkan ikatan gantung (dangling bonds) pada permukaan c-Si; Voc > 735 mV.",
      yOffset: explodedView ? 80 : 25,
      material: "i-a-Si:H (Intrinsic Passivation)",
    },
    {
      id: "wafer",
      name: "n-Type Crystalline Silicon Wafer (n-c-Si)",
      thickness: "130 µm",
      role: "Primary Bulk Photo-Absorber (Silika Nasional)",
      color: "from-slate-700 via-slate-800 to-slate-950",
      border: "border-slate-600",
      description: "Wafer silikon berderajat fotovoltaik hasil pengolahan pasir kuarsa hilirisasi nasional.",
      yOffset: explodedView ? 125 : 45,
      material: "Monocrystalline n-c-Si Wafer",
    },
    {
      id: "rear_stack",
      name: "Rear Passivation (i-a-Si:H / n-a-Si:H / TCO / Ag)",
      thickness: "80 nm",
      role: "Back Surface Field & Full Rear Reflector",
      color: "from-blue-900 via-indigo-950 to-slate-900",
      border: "border-blue-700",
      description: "Rear contact stack untuk pemantulan foton inframerah dekat dan koleksi elektron.",
      yOffset: explodedView ? 170 : 65,
      material: "Rear Heterojunction Stack",
    },
  ];

  const currentActive = layers.find((l) => l.id === selectedLayer) || layers[2];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm overflow-hidden flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-sm shadow-emerald-500/20 font-bold">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Model 3D Arsitektur Sel Surya SHJ Adaptif Tropis
              </h3>
              <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                PCE {pce}% • Hemat Indium {indiumSaving}%
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Trilayer TCO ITO ({topThickness}nm) / ZnO ({midThickness}nm) / ITO ({botThickness}nm) + Doping Boron {boronDoping}%
            </p>
          </div>
        </div>

        {/* View Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setExplodedView(!explodedView)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              explodedView
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700"
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{explodedView ? "Compact View" : "Exploded 3D View"}</span>
          </button>
          <button
            onClick={() => setRotationAngle({ x: 28, y: -32 })}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            title="Reset Sudut Pandang"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* 3D Perspective Isometric Stage (7 cols) */}
        <div className="lg:col-span-7 relative h-[360px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 p-4 flex items-center justify-center overflow-hidden select-none">
          {/* Subtle Grid Lines in background */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(#38bdf8 1px, transparent 1px), linear-gradient(90deg, #38bdf8 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* Isometric Transform Container */}
          <div
            className="relative transition-transform duration-500 ease-out flex items-center justify-center"
            style={{
              transform: `perspective(900px) rotateX(${rotationAngle.x}deg) rotateY(${rotationAngle.y}deg) scale(0.92)`,
              transformStyle: "preserve-3d",
              width: "280px",
              height: "200px",
            }}
          >
            {layers.map((layer, idx) => {
              const isSelected = layer.id === selectedLayer;
              return (
                <div
                  key={layer.id}
                  onClick={() => setSelectedLayer(layer.id)}
                  className={`absolute w-[240px] h-[130px] rounded-xl cursor-pointer transition-all duration-300 border ${
                    layer.border
                  } bg-gradient-to-r ${layer.color} flex flex-col justify-between p-2.5 shadow-2xl ${
                    isSelected
                      ? "ring-4 ring-white scale-105 shadow-cyan-400/50 z-30"
                      : "opacity-85 hover:opacity-100 hover:scale-[1.02]"
                  }`}
                  style={{
                    transform: `translateY(${layer.yOffset}px) translateZ(${
                      (layers.length - idx) * 8
                    }px)`,
                  }}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold text-white drop-shadow">
                    <span className="truncate max-w-[150px]">{layer.name}</span>
                    <span className="bg-black/40 px-1.5 py-0.5 rounded text-[9px] font-mono">
                      {layer.thickness}
                    </span>
                  </div>

                  <div className="text-[9px] text-white/90 drop-shadow flex items-center justify-between">
                    <span className="font-semibold">{layer.role}</span>
                    {layer.isHighlight && (
                      <span className="bg-emerald-400 text-slate-950 font-extrabold px-1.5 py-0.2 rounded text-[8px] uppercase tracking-wider">
                        Preskripsi
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Rotation Pill */}
          <div className="absolute bottom-3 left-3 bg-slate-900/90 border border-slate-700/80 rounded-xl px-2.5 py-1 text-[10px] text-slate-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Klik layer untuk inspeksi fisis • Mode {explodedView ? "Exploded" : "Compact"}</span>
          </div>
        </div>

        {/* Layer Inspector & Technical Breakdown (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-sky-700 uppercase tracking-wider">
                Layer Inspection Telemetry
              </span>
              <span className="text-xs font-bold text-slate-800 font-mono">
                {currentActive.thickness}
              </span>
            </div>

            <h4 className="text-sm font-extrabold text-slate-900">
              {currentActive.name}
            </h4>

            <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Material Formula:</span>
                <span className="font-bold text-slate-800">{currentActive.material}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Fungsi Rekayasa:</span>
                <span className="font-bold text-slate-800">{currentActive.role}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-white/70 p-2.5 rounded-xl border border-slate-100">
              {currentActive.description}
            </p>
          </div>

          {/* Key Advantages Summary */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-0.5">
                Hemat Indium Langka
              </span>
              <span className="text-base font-extrabold text-emerald-700 font-mono">
                -{indiumSaving}%
              </span>
              <span className="text-[10px] text-emerald-600 block mt-0.5">
                Substitusi 10 nm ZnO buffer
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200">
              <span className="text-[10px] font-bold text-sky-800 uppercase block mb-0.5">
                Stabilisasi Tropis
              </span>
              <span className="text-base font-extrabold text-sky-700 font-mono">
                {pce}% PCE
              </span>
              <span className="text-[10px] text-sky-600 block mt-0.5">
                PLR ditekan ke &le; 1.0%/thn
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

