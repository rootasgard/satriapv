"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PrescriptiveMaterialRecipe } from "@/types";
import { Layers, Eye, RotateCw, Sparkles, CheckCircle, ShieldCheck, ScanEye } from "lucide-react";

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
      color: 0x38bdf8,
      opacity: 0.85,
      role: "Lapisan anti-refleksi optik dan konduktivitas lateral jendela emiter.",
      isPrescribed: true,
    },
    {
      id: "zno_buffer",
      name: "Intermediate ZnO Buffer Layer",
      material: `Zinc Oxide Buffer (${znoThick} nm)`,
      actualThickness: `${znoThick} nm`,
      visualThickness: Math.max(0.06, (znoThick / 70) * 0.28),
      color: 0x10b981,
      opacity: 0.95,
      role: `Penyerap bombardment ion saat sputtering, peredam kelembapan tropis, dan menghemat konsumsi Indium sebesar ${recipe.indium_saving_percent}%.`,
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
      color: 0xa855f7,
      opacity: 0.95,
      role: `Membentuk medan listrik built-in p-n junction; doping boron ${recipe.p_emitter_boron_doping_percent}% mencegah disosiasi ikatan Si-H akibat UV-B tropis.`,
      isPrescribed: true,
    },
    {
      id: "i_passivation_front",
      name: "Intrinsic Passivation (Front i-a-Si:H)",
      material: "Intrinsic a-Si:H Passivation",
      actualThickness: "5 nm",
      visualThickness: 0.10,
      color: 0x6366f1,
      opacity: 0.90,
      role: "Pasivasi cacat dangling bonds pada antarmuka wafer silikon kristalin.",
    },
    {
      id: "wafer_substrate",
      name: "n-Type c-Si Wafer Substrate",
      material: "Monocrystalline Silicon (M2/M10 Wafer)",
      actualThickness: "140 µm",
      visualThickness: 0.70,
      color: 0x334155,
      opacity: 1.0,
      role: "Penyerap foton surya utama dan media difusi pembawa muatan fotolistrik.",
    },
    {
      id: "i_passivation_rear",
      name: "Intrinsic Passivation (Rear i-a-Si:H)",
      material: "Intrinsic a-Si:H Passivation",
      actualThickness: "5 nm",
      visualThickness: 0.10,
      color: 0x6366f1,
      opacity: 0.90,
      role: "Pasivasi cacat antarmuka bagian belakang modul.",
    },
    {
      id: "n_bsf",
      name: "Rear Back Surface Field (n-a-Si:H)",
      material: "Phosphorus-doped n-a-Si:H",
      actualThickness: "10 nm",
      visualThickness: 0.14,
      color: 0x06b6d4,
      opacity: 0.90,
      role: "Selektivitas elektron dan tolakan lubang (hole-blocking back contact).",
    },
    {
      id: "tco_rear",
      name: "Rear TCO Layer (ITO)",
      material: "Indium Tin Oxide (Rear)",
      actualThickness: "75 nm",
      visualThickness: 0.22,
      color: 0x0284c7,
      opacity: 0.85,
      role: "Refleksi optik internal dan konduksi ke elektroda belakang.",
    },
    {
      id: "ag_rear",
      name: "Ag/Al Rear Metallization",
      material: "Full Aluminium/Silver Contact",
      actualThickness: "20 µm",
      visualThickness: 0.15,
      color: 0x94a3b8,
      opacity: 0.95,
      role: "Elektroda koleksi muatan sisi belakang sel surya.",
    },
  ];

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) || layers[2];

  // Inisialisasi Three.js WebGL Scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.clientWidth || 500;
    const height = canvas.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(4.5, 3.8, 5.0);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Pencahayaan terarah ilmiah
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfff7ed, 1.2);
    dirLight1.position.set(5, 8, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.6);
    dirLight2.position.set(-5, -3, -5);
    scene.add(dirLight2);

    // Group untuk semua mesh lapisan
    const waferGroup = new THREE.Group();
    scene.add(waferGroup);

    const meshes: { mesh: THREE.Mesh; layerId: string; basePosY: number; explodedPosY: number }[] = [];

    // Buat mesh 3D untuk setiap lapisan dengan ketebalan yang terhubung dengan preskripsi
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
        opacity: xray ? Math.min(layer.opacity, 0.38) : layer.opacity,
        emissive: xray || layer.id === selectedLayerId ? layer.color : 0x000000,
        emissiveIntensity: xray ? (layer.id === selectedLayerId ? 0.55 : 0.2) : layer.id === selectedLayerId ? 0.2 : 0,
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
        waferGroup.rotation.y += 0.004;
      }

      // Animasi transisi smooth perpindahan sumbu Y (exploded view vs compact)
      meshes.forEach(({ mesh, basePosY, explodedPosY }) => {
        const targetY = exploded ? explodedPosY : basePosY;
        mesh.position.y += (targetY - mesh.position.y) * 0.12;
      });

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!canvas) return;
      const newWidth = canvas.clientWidth;
      const newHeight = canvas.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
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
  }, [exploded, recipe.total_tco_thickness_nm, recipe.zno_buffer_thickness_nm, autoRotate, xray, selectedLayerId]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col gap-4">
      {/* Header Visualizer 3D Lapisan SHJ */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-100 uppercase tracking-wider">
              Model 3D Lapisan Sel Surya SHJ Prosedural
            </h2>
            <p className="text-xs text-slate-400">
              Rendering WebGL Three.js dengan adaptasi ketebalan sumbu Y sesuai hasil preskripsi
            </p>
          </div>
        </div>

        {/* Kontrol Interaktif */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setXray((value) => !value)}
            className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400 ${xray ? "bg-cyan-500/15 text-cyan-200 border-cyan-400/40" : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"}`}
            aria-pressed={xray}
          >
            <ScanEye className="w-3.5 h-3.5" />
            {xray ? "X-ray aktif" : "Aktifkan X-ray"}
          </button>
          <button
            onClick={() => setExploded((prev) => !prev)}
            className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              exploded
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
            }`}
            aria-label="Toggle Exploded View Lapisan"
          >
            <Eye className="w-3.5 h-3.5" />
            {exploded ? "Rapatkan Lapisan" : "Exploded View"}
          </button>

          <button
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              autoRotate
                ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
            }`}
            aria-label="Toggle Rotasi Otomatis"
          >
            <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? "animate-spin" : ""}`} />
            {autoRotate ? "Putar Otomatis" : "Rotasi Diam"}
          </button>
        </div>
      </div>

      {/* Ribbon Spesifikasi Material Preskripsi */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 text-xs">
        <div>
          <span className="text-slate-400 block text-[11px]">Struktur TCO Depan:</span>
          <span className="font-semibold text-slate-100">{recipe.tco_structure}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[11px]">Total Tebal TCO:</span>
          <span className="font-mono font-bold text-amber-300">{recipe.total_tco_thickness_nm} nm</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[11px]">Buffer Layer ZnO:</span>
          <span className="font-mono font-bold text-emerald-400">{recipe.zno_buffer_thickness_nm} nm</span>
        </div>
        <div>
          <span className="text-slate-400 block text-[11px]">Doping Boron p-Emitter:</span>
          <span className="font-mono font-bold text-purple-300">{recipe.p_emitter_boron_doping_percent}%</span>
        </div>
      </div>

      {/* Model dan legenda yang selalu terlihat */}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.72fr)]">
        <div className="relative h-[320px] w-full overflow-hidden rounded-lg border border-slate-800/80 bg-slate-950">
          <canvas ref={canvasRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          <div className="pointer-events-none absolute left-3 top-3 rounded border border-slate-800 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
            Klik & seret untuk memutar model. Pilih lapisan pada legenda untuk menyorotnya.
          </div>
        </div>

        <section className="rounded-lg border border-slate-800 bg-slate-950/70 p-3" aria-label="Legenda warna dan nilai lapisan SHJ">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div><h3 className="text-xs font-semibold text-slate-100">Legenda lapisan SHJ</h3><p className="mt-0.5 text-[10px] text-slate-500">Warna sama dengan material pada model 3D</p></div>
            <span className="shrink-0 rounded border border-cyan-400/20 bg-cyan-400/10 px-1.5 py-0.5 text-[10px] text-cyan-200">{xray ? "X-ray" : "Warna material"}</span>
          </div>
          <div className="max-h-[264px] space-y-1 overflow-y-auto pr-1">
            {layers.map((layer, index) => (
              <button key={layer.id} type="button" onClick={() => setSelectedLayerId(layer.id)} aria-pressed={selectedLayerId === layer.id} className={`flex min-h-10 w-full items-center gap-2 rounded-md border px-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 ${selectedLayerId === layer.id ? "border-amber-400/50 bg-slate-800" : "border-transparent hover:border-slate-700 hover:bg-slate-900"}`}>
                <span className="h-4 w-4 shrink-0 rounded-sm border border-white/30" style={{ backgroundColor: `#${layer.color.toString(16).padStart(6, "0")}` }} aria-hidden="true" />
                <span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-medium text-slate-200">{index + 1}. {layer.name}</span><span className="block truncate text-[10px] text-slate-500">{layer.material}</span></span>
                <span className="shrink-0 font-mono text-[10px] font-semibold text-amber-300">{layer.actualThickness}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Seleksi & Inspeksi Lapisan Spesifik */}
      <div className="bg-slate-950/80 rounded-lg p-3.5 border border-slate-800">
        {/* Kartu Informasi Lapisan yang Dipilih */}
        <div className="bg-slate-900 p-3 rounded-md border border-slate-800 text-xs flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-100 text-sm flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded-sm border border-white/30" style={{ backgroundColor: `#${selectedLayer.color.toString(16).padStart(6, "0")}` }} aria-hidden="true" />
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {selectedLayer.name}
            </span>
            <span className="font-mono font-bold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
              Ketebalan: {selectedLayer.actualThickness}
            </span>
          </div>
          <div className="text-slate-400">
            <span className="text-slate-300 font-medium">Bahan:</span> {selectedLayer.material}
          </div>
          <div className="text-slate-300 leading-relaxed">
            <span className="text-slate-400 font-medium">Fungsi Fisis:</span> {selectedLayer.role}
          </div>
        </div>
      </div>
    </div>
  );
}

