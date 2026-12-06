import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Grid, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type ViewportMode = "pbr" | "clay" | "wireframe";
export type LightingPreset = "studio" | "sunset" | "rim" | "daylight";

const CLAY_MAT = new THREE.MeshStandardMaterial({ color: "#cfc9be", roughness: 0.72, metalness: 0.05 });
const WIRE_MAT = new THREE.MeshBasicMaterial({ color: "#38bdf8", wireframe: true, transparent: true, opacity: 0.85 });

class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Loads an uploaded .glb/.gltf model and swaps materials live for Final PBR / Clay / Wireframe inspection. */
function UploadedModel({ url, mode, autoSpin }: { url: string; mode: ViewportMode; autoSpin: boolean }) {
  const { scene } = useGLTF(url);
  const group = useRef<THREE.Group>(null);

  const cloned = useMemo(() => {
    const c = scene.clone(true);
    const box = new THREE.Box3().setFromObject(c);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.6 / maxDim;
    c.scale.setScalar(scale);
    const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale);
    c.position.sub(center);
    return c;
  }, [scene]);

  const originals = useMemo(() => {
    const map = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        map.set(m, m.material);
      }
    });
    return map;
  }, [cloned]);

  useEffect(() => {
    originals.forEach((orig, mesh) => {
      mesh.material = mode === "clay" ? CLAY_MAT : mode === "wireframe" ? WIRE_MAT : orig;
    });
  }, [originals, mode]);

  useFrame((_, dt) => {
    if (autoSpin && group.current) group.current.rotation.y += dt * 0.35;
  });

  return <group ref={group}><primitive object={cloned} /></group>;
}

/** Sculptural precision-machined gyroscopic monolith shown in the live 3D Lab when no custom .glb is attached. */
function ArchitecturalSculpture({ mode, autoSpin }: { mode: ViewportMode; autoSpin: boolean }) {
  const root = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);

  const mats = useMemo(() => ({
    obsidian: new THREE.MeshPhysicalMaterial({
      color: "#151624",
      metalness: 0.82,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      reflectivity: 1,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: "#d4d8e8",
      metalness: 0.96,
      roughness: 0.12,
    }),
    accent: new THREE.MeshPhysicalMaterial({
      color: "#7c3aed",
      emissive: "#2f6bff",
      emissiveIntensity: 0.45,
      metalness: 0.35,
      roughness: 0.15,
      transmission: 0.45,
      thickness: 0.8,
      ior: 1.5,
    }),
  }), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (autoSpin && root.current) root.current.rotation.y += dt * 0.28;
    if (ringA.current) ringA.current.rotation.x = Math.sin(t * 0.45) * 0.4 + 0.55;
    if (ringB.current) ringB.current.rotation.z = Math.cos(t * 0.35) * 0.5 - 0.4;
    if (core.current) core.current.rotation.y -= dt * 0.45;
  });

  const pick = (m: THREE.Material) => (mode === "clay" ? CLAY_MAT : mode === "wireframe" ? WIRE_MAT : m);

  return (
    <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.35}>
      <group ref={root}>
        {/* Central machined knot */}
        <mesh ref={core} castShadow receiveShadow material={pick(mats.obsidian)}>
          <torusKnotGeometry args={[0.88, 0.24, 180, 32, 2, 3]} />
        </mesh>
        {/* Outer precision gimbal ring */}
        <mesh ref={ringA} castShadow material={pick(mats.chrome)}>
          <torusGeometry args={[1.62, 0.045, 24, 96]} />
        </mesh>
        {/* Inner optical refraction ring */}
        <mesh ref={ringB} castShadow material={pick(mats.accent)}>
          <torusGeometry args={[1.34, 0.032, 24, 96]} />
        </mesh>
        {/* Precision calibration nodes */}
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.62, 0, Math.sin(a) * 1.62]} material={pick(mats.accent)}>
              <octahedronGeometry args={[0.09, 0]} />
            </mesh>
          );
        })}
      </group>
    </Float>
  );
}

const LIGHTS: Record<LightingPreset, { env: "studio" | "sunset" | "city" | "warehouse"; key: string; rim: string }> = {
  studio: { env: "studio", key: "#f5f7ff", rim: "#2f6bff" },
  sunset: { env: "sunset", key: "#ffd8a8", rim: "#e5a93c" },
  rim: { env: "city", key: "#dbeafe", rim: "#c84bff" },
  daylight: { env: "warehouse", key: "#ffffff", rim: "#38bdf8" },
};

export function ModelStage3D({
  modelUrl,
  mode = "pbr",
  lighting = "studio",
  autoSpin = true,
  className = "",
}: {
  modelUrl?: string | null;
  mode?: ViewportMode;
  lighting?: LightingPreset;
  autoSpin?: boolean;
  className?: string;
}) {
  const cfg = LIGHTS[lighting] ?? LIGHTS.studio;
  return (
    <GLBoundary fallback={<div className={`grid place-items-center bg-void text-xs text-ash ${className}`}>Interactive 3D viewport unavailable on this GPU.</div>}>
      <div className={`relative h-full w-full ${className}`}>
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.25, 5.2], fov: 38 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
          <ambientLight intensity={mode === "wireframe" ? 1 : 0.35} />
          <spotLight position={[5, 7, 5]} angle={0.35} penumbra={0.8} intensity={mode === "wireframe" ? 0.5 : 2.6} color={cfg.key} castShadow />
          <pointLight position={[-5, 2, -4]} intensity={1.8} color={cfg.rim} />
          <pointLight position={[3, -2, 3]} intensity={0.9} color="#c84bff" />
          <Suspense fallback={null}>
            <Environment preset={cfg.env} />
            {modelUrl ? <UploadedModel url={modelUrl} mode={mode} autoSpin={autoSpin} /> : <ArchitecturalSculpture mode={mode} autoSpin={autoSpin} />}
          </Suspense>
          <ContactShadows position={[0, -1.75, 0]} opacity={0.55} scale={9} blur={2.4} far={4} />
          <Grid position={[0, -1.76, 0]} args={[14, 14]} cellSize={0.5} cellThickness={0.5} cellColor="#222038" sectionSize={2} sectionThickness={1} sectionColor="#3a2f66" fadeDistance={12} fadeStrength={1.6} />
          <OrbitControls enablePan={false} enableZoom minDistance={2.8} maxDistance={8.5} dampingFactor={0.07} enableDamping />
        </Canvas>
      </div>
    </GLBoundary>
  );
}
