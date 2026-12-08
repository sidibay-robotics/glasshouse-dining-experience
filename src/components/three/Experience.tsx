import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { Restaurant } from "./Restaurant";
import { DiningTable, type TableControl } from "./DiningTable";
import { STOPS } from "@/lib/journey";

export type Tier = "high" | "low";

type Shot = { pos: [number, number, number]; look: [number, number, number] };

// One camera shot per journey stop: wide screens and tall phone screens frame differently.
const WIDE: Shot[] = [
  { pos: [15, 2.3, 33], look: [-1, 4.2, -8] },
  { pos: [0, 3, 27], look: [0, 3, -6] },
  { pos: [0, 1.9, 6.5], look: [0, 2.1, -10] },
  { pos: [1.8, 1.9, -3.5], look: [-3, 1.5, -9.5] },
  { pos: [-4.2, 2.7, -13.6], look: [0, 1.1, -26] },
  { pos: [0.75, 3.1, -22.1], look: [0.75, 0.75, -26] },
];
const TALL: Shot[] = [
  { pos: [13, 2.6, 58], look: [0, 6, -6] },
  { pos: [0, 3.4, 44], look: [0, 3.2, -6] },
  { pos: [0, 2, 9], look: [0, 2.3, -10] },
  { pos: [2.4, 2, -2.2], look: [-3, 1.6, -9.5] },
  { pos: [-4, 3.1, -12.8], look: [0, 0.6, -26] },
  { pos: [0, 5.0, -20.2], look: [0, -1.1, -26] },
];

const HOLD = 0.028;
const smooth = (t: number) => t * t * (3 - 2 * t);

function CameraRig({ progress, instant }: { progress: RefObject<number>; instant: boolean }) {
  const { camera, size } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const curLook = useRef(new THREE.Vector3(0, 3, -6));
  const first = useRef(true);
  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const tall = size.width / size.height < 0.85;
    const shots = tall ? TALL : WIDE;
    const p = Math.min(1, Math.max(0, progress.current));
    let i = 0;
    while (i < STOPS.length - 2 && p > (STOPS[i + 1] ?? 1)) i++;
    const p0 = STOPS[i] ?? 0;
    const p1 = STOPS[i + 1] ?? 1;
    const t = smooth(Math.min(1, Math.max(0, (p - (p0 + HOLD)) / (p1 - HOLD - (p0 + HOLD)))));
    const s0 = shots[i];
    const s1 = shots[i + 1];
    if (!s0 || !s1) return;
    pos.copy(a.fromArray(s0.pos)).lerp(b.fromArray(s1.pos), t);
    look.copy(a.fromArray(s0.look)).lerp(b.fromArray(s1.look), t);

    const cam = camera as THREE.PerspectiveCamera;
    const fov = tall ? 62 : 46;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const k = first.current || instant ? 1 : 1 - Math.exp(-4.5 * Math.min(delta, 0.05));
    first.current = false;
    cam.position.lerp(pos, k);
    curLook.current.lerp(look, k);
    cam.lookAt(curLook.current);
  });
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 2 && !done.current) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

export type ExperienceProps = {
  progress: RefObject<number>;
  control: RefObject<TableControl>;
  selectedId: string | null;
  tableActive: boolean;
  onSelect: (id: string) => void;
  onReady: () => void;
  tier: Tier;
  reducedMotion: boolean;
};

export default function Experience({ progress, control, selectedId, tableActive, onSelect, onReady, tier, reducedMotion }: ExperienceProps) {
  const high = tier === "high";
  const spotTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, 0.9, -26);
    return o;
  }, []);
  const sky = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const g = c.getContext("2d");
    if (g) {
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "#8fc3cc");
      grad.addColorStop(0.45, "#cfe4e7");
      grad.addColorStop(0.62, "#e4eeef");
      grad.addColorStop(1, "#e4eeef");
      g.fillStyle = grad;
      g.fillRect(0, 0, 4, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => void (document.body.style.cursor = ""), []);
  useEffect(() => () => sky.dispose(), [sky]);

  return (
    <Canvas
      shadows={high}
      dpr={high ? [1, 1.75] : [1, 1.25]}
      camera={{ fov: 46, near: 0.2, far: 400, position: [15, 2.3, 33] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <primitive attach="background" object={sky} />
      <fog attach="fog" args={["#e4eeef", 80, 260]} />
      <hemisphereLight args={["#ffffff", "#b9c7c8", 0.55]} />
      <directionalLight position={[22, 34, 18]} intensity={1.25} color="#fffdf8" />
      <primitive object={spotTarget} />
      <spotLight
        position={[0.6, 5.7, -25.2]}
        target={spotTarget}
        angle={0.5}
        penumbra={0.9}
        intensity={70}
        distance={12}
        color="#ffffff"
        castShadow={high}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <Environment resolution={256} frames={1} environmentIntensity={0.75}>
        <color attach="background" args={["#b9d2d6"]} />
        <Lightformer intensity={2.2} position={[0, 12, 0]} rotation-x={Math.PI / 2} scale={[40, 40, 1]} color="#ffffff" />
        <Lightformer intensity={1.4} color="#bff3ee" position={[-14, 3, -4]} rotation-y={Math.PI / 2} scale={[30, 5, 1]} />
        <Lightformer intensity={1.2} color="#ffffff" position={[14, 3, 4]} rotation-y={-Math.PI / 2} scale={[30, 5, 1]} />
        <Lightformer intensity={1} color="#dff" position={[0, 4, 16]} rotation-y={Math.PI} scale={[30, 4, 1]} />
        <Lightformer intensity={0.6} color="#9fb6bb" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[40, 40, 1]} />
      </Environment>

      <CameraRig progress={progress} instant={reducedMotion} />
      <Restaurant reflective={high} />
      <DiningTable selectedId={selectedId} active={tableActive} control={control} onSelect={onSelect} shadows={high} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
