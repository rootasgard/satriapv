"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PrescriptiveMaterialRecipe } from "@/types";
import { Layers, Eye, RotateCw, Sparkles, CheckCircle, ShieldCheck, ScanEye } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface Solar3DViewProps {
  recipe?: PrescriptiveMaterialRecipe;
}

interface LayerSpec {
  id: string;
  name: string;
  material: string;
  actualThickness: string;
  visualThickness: number;
  color: number;
  opacity: number;
  role: string;
  isPrescribed?: boolean;
}

export function Solar3DView({
  recipe = {
    tco_structure: "ITO/ZnO/ITO Trilayer",
    total_tco_thickness_nm: 70,
    zno_buffer_thickness_nm: 12,
    p_emitter_boron_doping_percent: 2.0,
    target_pce_percent: 18.48,
    estimated_plr_percent_per_year: 1.35,
    indium_saving_percent: 14.0,
  },
}: Solar3DViewProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [exploded, setExploded] = useState<boolean>(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string>("zno_buffer");
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [xray, setXray] = useState<boolean>(true);

  // Perhitungan ketebalan sub-lapisan TCO berdasarkan preskripsi backend
  const znoThick = recipe.zno_buffer_thickness_nm || 12;
  const remainingIto = Math.max(20, (recipe.total_tco_thickness_nm || 70) - znoThick);
  const topItoThick = Math.round(remainingIto / 2);
  const botItoThick = remainingIto - topItoThick;

  // Daftar spesifikasi tumpukan lapisan sel surya SHJ
  const layers: LayerSpec[] = [
    {
      id: "ag_front",
      name: "Ag Front Contact Grid",
      material: "Silver (Screen-printed Micro-fingers)",
      actualThickness: "15 µm",
      visualThickness: 0.12,
      color: 0xe2e8f0,
      opacity: 0.95,
      role: "Pengumpul arus listrik foton permukaan depan modul.",
    },
    {
      id: "tco_top",
      name: "Front Top TCO (ITO)",
      material: `Indium Tin Oxide (${topItoThick} nm)`,
      actualThickness: `${topItoThick} nm`,
      visualThickness: Math.max(0.08, (topItoThick / 70) * 0.25),
      color: 0x0284c7,
      opacity: 0.85,
      role: "Lapisan konduktif transparan depan; meminimalkan rugi resistansi lembaran (sheet resistance).",
      isPrescribed: true,
    },
    {
      id: "zno_buffer",
      name: "Protective Buffer Layer (ZnO)",
      material: `Zinc Oxide Buffer (${znoThick} nm)`,
      actualThickness: `${znoThick} nm`,
      visualThickness: Math.max(0.08, (znoThick / 70) * 0.35),
      color: 0x10b981,
      opacity: 0.9,
      role: `Penyerap radiasi spektrum UV-B berenergi tinggi untuk mencegah fotodegradasi antarmuka dan mensubstitusi ${recipe.indium_saving_percent || 14}% material Indium kritis.`,
      isPrescribed: true,
    },
    {
      id: "tco_bottom",
      name: "Front Bottom TCO (ITO)",
      material: `Indium Tin Oxide (${botItoThick} nm)`,
      actualThickness: `${botItoThick} nm`,
      visualThickness: Math.max(0.08, (botItoThick / 70) * 0.25),
      color: 0x0284c7,
      opacity: 0.85,
      role: "Kontak ohmic ke emiter silikon amorf terhidrogenasi (p-a-Si:H).",
      isPrescribed: true,
    },
    {
      id: "p_emitter",
      name: "p-Type a-Si:H Emitter",
      material: `p-a-Si:H (Doping Boron ${recipe.p_emitter_boron_doping_percent}%)`,
      actualThickness: "8 nm",
      visualThickness: 0.14,
      color: 0x8b5cf6,
      opacity: 0.95,
      role: `Membentuk medan listrik built-in p-n junction; doping boron ${recipe.p_emitter_boron_doping_percent}% mencegah disosiasi ikatan Si-H akibat paparan termal.`,
      isPrescribed: true,
    },
    {
      id: "i_passivation_front",
      name: "Intrinsic Passivation (Front i-a-Si:H)",
      material: "Intrinsic a-Si:H Passivation",
      actualThickness: "5 nm",
      visualThickness: 0.1,
      color: 0x6366f1,
      opacity: 0.9,
      role: "Pasivasi cacat dangling bonds pada antarmuka wafer silikon kristalin.",
    },
    {
      id: "wafer_substrate",
      name: "n-Type c-Si Wafer Substrate",
      material: "Monocrystalline Silicon (M2/M10 Wafer)",
      actualThickness: "140 µm",
      visualThickness: 0.7,
      color: isDark ? 0x334155 : 0x475569,
      opacity: 1.0,
      role: "Penyerap foton surya utama dan media difusi pembawa muatan fotolistrik.",
    },
    {
      id: "i_passivation_rear",
      name: "Intrinsic Passivation (Rear i-a-Si:H)",
      material: "Intrinsic a-Si:H Passivation",
      actualThickness: "5 nm",
      visualThickness: 0.1,
      color: 0x6366f1,
      opacity: 0.9,
      role: "Pasivasi cacat antarmuka bagian belakang modul.",
    },
    {
      id: "n_bsf",
      name: "Rear Back Surface Field (n-a-Si:H)",
      material: "Phosphorus-doped n-a-Si:H",
      actualThickness: "10 nm",
      visualThickness: 0.14,
      color: 0x06b6d4,
      opacity: 0.9,
      role: "Menciptakan penghalang potensial pengumpul elektron.",
    },
    {
      id: "tco_rear",
      name: "Rear Full TCO Layer",
      material: "Indium Tin Oxide (Rear)",
      actualThickness: "75 nm",
      visualThickness: 0.2,
      color: 0x0284c7,
      opacity: 0.85,
      role: "Kontak optik dan reflektor transmisi belakang.",
    },
    {
      id: "ag_rear",
      name: "Rear Contact Metallization",
      material: "Silver Rear Pad",
      actualThickness: "15 µm",
      visualThickness: 0.12,
      color: 0xe2e8f0,
      opacity: 0.95,
      role: "Elektroda terminal negatif belakang modul.",
    },
  ];

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) || layers[2];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.parentElement?.clientWidth || 480;
    const height = 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(4.5, 3.2, 5.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const ambientLight = new THREE.AmbientLight(0xffffff, isDark ? 0.9 : 1.1);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfff7ed, 1.2);
    dirLight1.position.set(5, 8, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.6);
    dirLight2.position.set(-5, -3, -5);
    scene.add(dirLight2);

    const waferGroup = new THREE.Group();
    scene.add(waferGroup);

    const meshes: { mesh: THREE.Mesh; layerId: string; basePosY: number; explodedPosY: number }[] = [];

    const waferWidth = 3.2;
    const waferDepth = 2.4;
    let currentY = 1.0;

    layers.forEach((layer, idx) => {
      const geom = new THREE.BoxGeometry(waferWidth, layer.visualThickness, waferDepth);
      const mat = new THREE.MeshStandardMaterial({
        color: layer.color,
        roughness: 0.35,
        metalness: layer.id.startsWith("ag") ? 0.8 : 0.2,
        transparent: xray || layer.opacity < 1.0,
        opacity: xray ? Math.min(layer.opacity, 0.45) : layer.opacity,
        emissive: xray || layer.id === selectedLayerId ? layer.color : 0x000000,
        emissiveIntensity: xray ? (layer.id === selectedLayerId ? 0.6 : 0.2) : layer.id === selectedLayerId ? 0.25 : 0,
        depthWrite: !xray,
      });

      const mesh = new THREE.Mesh(geom, mat);
      const basePosY = currentY - layer.visualThickness / 2;
      const explodedPosY = (6 - idx) * 0.42;

      mesh.position.y = exploded ? explodedPosY : basePosY;
      waferGroup.add(mesh);

      meshes.push({ mesh, layerId: layer.id, basePosY, explodedPosY });

      currentY -= layer.visualThickness + 0.015;
    });

    let animationFrameId: number;
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      waferGroup.rotation.y += deltaX * 0.008;
      waferGroup.rotation.x += deltaY * 0.008;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (autoRotate && !isDragging) {
        waferGroup.rotation.y += 0.005;
      }

      meshes.forEach(({ mesh, basePosY, explodedPosY }) => {
        const targetY = exploded ? explodedPosY : basePosY;
        mesh.position.y += (targetY - mesh.position.y) * 0.1;
      });

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!canvas.parentElement) return;
      const newWidth = canvas.parentElement.clientWidth;
      camera.aspect = newWidth / height;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [exploded, xray, selectedLayerId, autoRotate, recipe, isDark]);

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-xl flex flex-col gap-4">
      {/* Header Panel Visualizer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-500 dark:text-amber-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase dark:text-slate-100 sm:text-base">
              Model 3D Lapisan Sel Surya SHJ (Silicon Heterojunction)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Visualisasi tumpukan heterostruktur semikonduktor dengan formulasi material preskriptif
            </p>
          </div>
        </div>

        {/* Tombol Kontrol Model 3D */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setXray((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              xray
                ? "bg-amber-500/15 text-amber-700 border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-300"
                : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
            aria-label="Toggle Mode Tembus Pandang X-Ray"
          >
            <ScanEye className="w-3.5 h-3.5" />
            {xray ? "X-Ray Aktif" : "Solid"}
          </button>

          <button
            onClick={() => setExploded((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              exploded
                ? "bg-amber-500/15 text-amber-700 border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-300"
                : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
            aria-label="Toggle Exploded View Lapisan"
          >
            <Eye className="w-3.5 h-3.5" />
            {exploded ? "Rapatkan" : "Exploded View"}
          </button>

          <button
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              autoRotate
                ? "bg-sky-500/15 text-sky-700 border-sky-500/40 dark:bg-sky-500/20 dark:text-sky-300"
                : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
            }`}
            aria-label="Toggle Rotasi Otomatis"
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? "animate-spin" : ""}`} />
            {autoRotate ? "Rotasi" : "Diam"}
          </button>
        </div>
      </div>

      {/* Ribbon Spesifikasi Material Preskripsi */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2.5 bg-slate-50 p-2 sm:p-3 rounded-lg border border-slate-200 text-[11px] sm:text-xs dark:bg-slate-950/70 dark:border-slate-800/80">
        <div>
          <span className="text-slate-500 dark:text-slate-400 block text-[10px] sm:text-[11px] font-medium">TCO Depan:</span>
          <span className="font-bold text-slate-900 dark:text-slate-100 truncate block">{recipe.tco_structure}</span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400 block text-[10px] sm:text-[11px] font-medium">Tebal TCO:</span>
          <span className="font-mono font-bold text-amber-600 dark:text-amber-300">{recipe.total_tco_thickness_nm} nm</span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400 block text-[10px] sm:text-[11px] font-medium">Buffer ZnO:</span>
          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{recipe.zno_buffer_thickness_nm} nm</span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400 block text-[10px] sm:text-[11px] font-medium">Boron p-Emitter:</span>
          <span className="font-mono font-bold text-indigo-600 dark:text-purple-300">{recipe.p_emitter_boron_doping_percent}%</span>
        </div>
      </div>

      {/* Model dan legenda */}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(270px,0.75fr)]">
        <div className="relative h-[280px] sm:h-[320px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800/80 dark:bg-slate-950">
          <canvas ref={canvasRef} className="h-full w-full cursor-grab active:cursor-grabbing touch-none" />
          <div className="pointer-events-none absolute left-2.5 top-2.5 rounded-md border border-slate-200 bg-white/90 px-2 py-0.5 text-[10px] sm:text-[11px] font-medium text-slate-700 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-300">
            Geser atau sentuh untuk memutar model 3D SHJ
          </div>
        </div>

        <section className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/70" aria-label="Legenda lapisan SHJ">
          <div className="mb-2 flex items-start justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">Tumpukan Lapisan (11 Layers)</h3>
              <p className="mt-0.5 text-[10px] text-slate-500">Skala ketebalan visual terkalibrasi preskripsi</p>
            </div>
            <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold bg-amber-500/10 text-amber-700 border border-amber-500/20 dark:text-amber-300">
              {xray ? "X-ray" : "Material"}
            </span>
          </div>
          <div className="max-h-[250px] space-y-1 overflow-y-auto pr-1">
            {layers.map((layer, index) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => setSelectedLayerId(layer.id)}
                aria-pressed={selectedLayerId === layer.id}
                className={`flex min-h-10 w-full items-center gap-2 rounded-lg border px-2.5 text-left transition-all active:scale-98 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                  selectedLayerId === layer.id
                    ? "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:border-amber-400/50 dark:bg-slate-800 dark:text-amber-300"
                    : "border-transparent hover:bg-slate-200/60 dark:hover:bg-slate-900"
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-sm border border-slate-300 dark:border-white/30"
                  style={{ backgroundColor: `#${layer.color.toString(16).padStart(6, "0")}` }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                    {index + 1}. {layer.name}
                  </span>
                  <span className="block truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {layer.material}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] font-bold text-amber-600 dark:text-amber-300">
                  {layer.actualThickness}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Seleksi & Inspeksi Lapisan Spesifik */}
      <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 dark:bg-slate-950/80 dark:border-slate-800">
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 text-xs flex flex-col gap-1.5 shadow-sm dark:bg-slate-900 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 text-sm flex items-center gap-2 dark:text-slate-100">
              <span
                className="h-3.5 w-3.5 rounded-sm border border-slate-300 dark:border-white/30"
                style={{ backgroundColor: `#${selectedLayer.color.toString(16).padStart(6, "0")}` }}
                aria-hidden="true"
              />
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              {selectedLayer.name}
            </span>
            <span className="font-mono font-bold text-amber-700 bg-amber-500/10 px-2.5 py-0.5 rounded-md border border-amber-500/20 dark:text-amber-300">
              Ketebalan: {selectedLayer.actualThickness}
            </span>
          </div>
          <div className="text-slate-600 dark:text-slate-400 text-xs">
            <span className="text-slate-900 font-semibold dark:text-slate-200">Formulasi Material:</span> {selectedLayer.material}
          </div>
          <div className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
            <span className="text-slate-900 font-semibold dark:text-slate-200">Fungsi Termodinamika:</span> {selectedLayer.role}
          </div>
        </div>
      </div>
    </div>
  );
}
