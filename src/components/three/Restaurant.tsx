import { useMemo } from "react";
import * as THREE from "three";
import { Instance, Instances, MeshReflectorMaterial } from "@react-three/drei";

// The glass pavilion. Entrance facade sits at z = 0, the building runs back to z = -40.
// Everything is procedural so nothing has to download before the scene shows.

const W = 14; // half width
const D = 40; // depth
const H = 6; // height

const TEAL = "#86e6dd";

function Glass({ position, size, rotation }: { position: [number, number, number]; size: [number, number]; rotation?: [number, number, number] }) {
  return (
    <mesh position={position} {...(rotation ? { rotation } : {})}>
      <planeGeometry args={size} />
      <meshStandardMaterial
        color="#9fcfd3"
        roughness={0.04}
        metalness={0.9}
        transparent
        opacity={0.34}
        side={THREE.DoubleSide}
        depthWrite={false}
        envMapIntensity={1.6}
      />
    </mesh>
  );
}

function Glow({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={TEAL} toneMapped={false} />
    </mesh>
  );
}

function Roof() {
  const geometry = useMemo(() => {
    const x0 = -W - 3.5;
    const x1 = W + 3.5;
    const y0 = -5; // 5 m canopy in front of the entrance
    const y1 = D + 3;
    const r = 3;
    const shape = new THREE.Shape();
    shape.moveTo(x0 + r, y0);
    shape.lineTo(x1 - r, y0);
    shape.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
    shape.lineTo(x1, y1 - r);
    shape.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
    shape.lineTo(x0 + r, y1);
    shape.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
    shape.lineTo(x0, y0 + r);
    shape.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
    const oculus = new THREE.Path();
    oculus.absarc(0, 26, 3.4, 0, Math.PI * 2, true);
    shape.holes.push(oculus);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.32, bevelEnabled: false, curveSegments: 24 });
  }, []);
  return (
    <group>
      <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, H, 0]}>
        <meshStandardMaterial color="#f6f7f5" roughness={0.45} metalness={0.05} />
      </mesh>
      <mesh position={[0, H - 0.12, 5.02]}>
        <boxGeometry args={[W * 2 + 1.2, 0.5, 0.06]} />
        <meshStandardMaterial color="#c9d1d5" metalness={1} roughness={0.2} />
      </mesh>
      {/* oculus glass and light ring above the central table */}
      <mesh position={[0, H + 0.2, -26]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.4, 48]} />
        <meshStandardMaterial color="#d8f1f1" roughness={0.05} metalness={0.8} transparent opacity={0.25} depthWrite={false} />
      </mesh>
      <mesh position={[0, H - 0.02, -26]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.45, 0.04, 8, 96]} />
        <meshBasicMaterial color={TEAL} toneMapped={false} />
      </mesh>
      {/* light line under the canopy edge */}
      <Glow position={[0, H - 0.03, 4.7]} size={[W * 2 + 1, 0.05, 0.08]} />
      <Glow position={[-W - 3.2, H - 0.03, -D / 2]} size={[0.08, 0.05, D - 4]} />
      <Glow position={[W + 3.2, H - 0.03, -D / 2]} size={[0.08, 0.05, D - 4]} />
    </group>
  );
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.85, 0.7, 0.6, 24]} />
        <meshStandardMaterial color="#f3f4f2" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 2.2, 8]} />
        <meshStandardMaterial color="#b9b3a8" roughness={0.9} />
      </mesh>
      {(
        [
          [0, 3.1, 0, 1.25],
          [0.7, 2.7, 0.2, 0.85],
          [-0.6, 2.8, -0.3, 0.9],
          [0.1, 3.9, -0.1, 0.8],
        ] as const
      ).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={i % 2 ? "#a7c7b0" : "#93b9a1"} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

const DINING_TABLES: [number, number][] = [
  [-8, -17.5],
  [8, -17.5],
  [-10.3, -24],
  [10.3, -24],
  [-10.3, -30.5],
  [10.3, -30.5],
  [-6, -35.6],
  [6, -35.6],
  [0, -36.6],
];

function DiningRoom() {
  const chairs = useMemo(() => {
    const out: { x: number; z: number; a: number }[] = [];
    for (const [tx, tz] of DINING_TABLES) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        out.push({ x: tx + Math.sin(a) * 1.15, z: tz + Math.cos(a) * 1.15, a });
      }
    }
    // five seats around the central table, leaving the visitor's side open
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.42 + (i / 4) * Math.PI * 1.16;
      out.push({ x: Math.sin(a) * 2.15, z: -26 + Math.cos(a) * 2.15, a });
    }
    return out;
  }, []);
  const central = chairs.length - 5;
  const lift = (i: number) => (i >= central ? 0.15 : 0);
  return (
    <group>
      <Instances limit={DINING_TABLES.length}>
        <cylinderGeometry args={[0.8, 0.8, 0.05, 40]} />
        <meshStandardMaterial color="#f8f8f5" roughness={0.2} metalness={0.05} />
        {DINING_TABLES.map(([x, z], i) => (
          <Instance key={i} position={[x, 0.77, z]} />
        ))}
      </Instances>
      <Instances limit={DINING_TABLES.length}>
        <cylinderGeometry args={[0.09, 0.34, 0.75, 24]} />
        <meshStandardMaterial color="#d5dbdf" roughness={0.2} metalness={1} />
        {DINING_TABLES.map(([x, z], i) => (
          <Instance key={i} position={[x, 0.375, z]} />
        ))}
      </Instances>
      <Instances limit={DINING_TABLES.length}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshBasicMaterial color="#e2fffb" toneMapped={false} />
        {DINING_TABLES.map(([x, z], i) => (
          <Instance key={i} position={[x, 0.9, z]} />
        ))}
      </Instances>
      <Instances limit={chairs.length}>
        <cylinderGeometry args={[0.27, 0.22, 0.09, 24]} />
        <meshStandardMaterial color="#e9eef0" roughness={0.6} />
        {chairs.map((c, i) => (
          <Instance key={i} position={[c.x, 0.47 + lift(i), c.z]} />
        ))}
      </Instances>
      <Instances limit={chairs.length}>
        <cylinderGeometry args={[0.03, 0.2, 0.44, 12]} />
        <meshStandardMaterial color="#cfd6da" roughness={0.25} metalness={1} />
        {chairs.map((c, i) => (
          <Instance key={i} position={[c.x, 0.22 + lift(i), c.z]} />
        ))}
      </Instances>
      <Instances limit={chairs.length}>
        <cylinderGeometry args={[0.29, 0.29, 0.42, 20, 1, true, -0.9, 1.8]} />
        <meshStandardMaterial color="#e9eef0" roughness={0.6} side={THREE.DoubleSide} />
        {chairs.map((c, i) => (
          <Instance key={i} position={[c.x, 0.72 + lift(i), c.z]} rotation={[0, c.a, 0]} />
        ))}
      </Instances>

      {/* raised platform for the central table */}
      <mesh position={[0, 0.075, -26]}>
        <cylinderGeometry args={[4.3, 4.4, 0.15, 72]} />
        <meshStandardMaterial color="#f4f5f3" roughness={0.18} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.152, -26]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.25, 0.03, 8, 96]} />
        <meshBasicMaterial color={TEAL} toneMapped={false} />
      </mesh>

      {/* halo chandelier */}
      {(
        [
          [2.3, 4.1],
          [1.55, 4.6],
          [0.85, 5.05],
        ] as const
      ).map(([r, y]) => (
        <mesh key={r} position={[0, y, -26]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.035, 8, 96]} />
          <meshBasicMaterial color="#e9fffc" toneMapped={false} />
        </mesh>
      ))}

      {/* light wall at the back of the room */}
      <mesh position={[0, 2.4, -39.6]}>
        <boxGeometry args={[19, 4.8, 0.3]} />
        <meshStandardMaterial color="#eef1f1" roughness={0.4} />
      </mesh>
      <Instances limit={32}>
        <boxGeometry args={[0.05, 4.2, 0.05]} />
        <meshBasicMaterial color={TEAL} toneMapped={false} />
        {Array.from({ length: 31 }, (_, i) => (
          <Instance key={i} position={[-9 + i * 0.6, 2.4, -39.4]} />
        ))}
      </Instances>
    </group>
  );
}

function Reception() {
  const pendants = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4;
        const r = 0.25 + (i % 3) * 0.3;
        return { x: -5.2 + Math.cos(a) * r, z: -9.8 + Math.sin(a) * r, y: 3.4 + ((i * 7) % 5) * 0.22 };
      }),
    [],
  );
  return (
    <group>
      {/* curved desk */}
      <group position={[-5, 0, -10.5]}>
        <mesh position={[0, 0.53, 0]}>
          <cylinderGeometry args={[2.4, 2.4, 1.06, 48, 1, true, Math.PI / 4 - Math.PI * 0.36, Math.PI * 0.72]} />
          <meshStandardMaterial color="#f6f7f5" roughness={0.25} metalness={0.1} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.07, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4 - Math.PI * 0.36 - Math.PI / 2]}>
          <ringGeometry args={[1.9, 2.5, 48, 1, 0, Math.PI * 0.72]} />
          <meshStandardMaterial color="#d6dce0" roughness={0.15} metalness={1} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[2.43, 2.43, 0.06, 48, 1, true, Math.PI / 4 - Math.PI * 0.36, Math.PI * 0.72]} />
          <meshBasicMaterial color={TEAL} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* feature wall with emblem */}
      <group position={[-7.6, 0, -12.6]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 2.6, 0]}>
          <boxGeometry args={[6.4, 5.2, 0.3]} />
          <meshStandardMaterial color="#eef1f1" roughness={0.4} />
        </mesh>
        <mesh position={[0, 3, 0.22]}>
          <torusGeometry args={[0.75, 0.04, 10, 64]} />
          <meshBasicMaterial color={TEAL} toneMapped={false} />
        </mesh>
        <mesh position={[0, 3, 0.22]}>
          <torusGeometry args={[0.48, 0.02, 8, 48]} />
          <meshStandardMaterial color="#cdd4d9" metalness={1} roughness={0.2} />
        </mesh>
        <Instances limit={12}>
          <boxGeometry args={[0.06, 5, 0.12]} />
          <meshStandardMaterial color="#cdd4d9" metalness={1} roughness={0.2} />
          {Array.from({ length: 11 }, (_, i) => (i === 5 ? null : <Instance key={i} position={[-3 + i * 0.6, 2.6, 0.2]} />))}
        </Instances>
      </group>
      {/* pendant cluster */}
      {pendants.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]}>
          <mesh>
            <sphereGeometry args={[0.16, 20, 16]} />
            <meshStandardMaterial color="#e2f6f6" roughness={0.03} metalness={0.8} transparent opacity={0.35} depthWrite={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshBasicMaterial color="#effffd" toneMapped={false} />
          </mesh>
          <mesh position={[0, (H - p.y) / 2, 0]}>
            <cylinderGeometry args={[0.004, 0.004, H - p.y, 4]} />
            <meshStandardMaterial color="#c0c8cd" metalness={1} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* lounge */}
      <group position={[7.5, 0, -6.5]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[1.5, 1.5, 0.44, 40, 1, false, 0, Math.PI * 1.2]} />
          <meshStandardMaterial color="#e4eaec" roughness={0.7} />
        </mesh>
        <mesh position={[-1.9, 0.3, 1.2]}>
          <cylinderGeometry args={[0.5, 0.42, 0.6, 32]} />
          <meshStandardMaterial color="#d6dce0" metalness={1} roughness={0.2} />
        </mesh>
      </group>
      <Tree position={[11.5, 0, -10]} scale={0.8} />
      <Tree position={[-11.5, 0, -3]} scale={0.8} />
    </group>
  );
}

export function Restaurant({ reflective }: { reflective: boolean }) {
  const mullions = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let x = -W; x <= W; x += 4) if (Math.abs(x) > 2) out.push([x, H / 2, 0]);
    for (let x = -W; x <= W; x += 4) out.push([x, H / 2, -D]);
    for (let z = -4; z > -D; z -= 4) {
      out.push([-W, H / 2, z]);
      out.push([W, H / 2, z]);
    }
    return out;
  }, []);
  const columns = useMemo(() => {
    const out: [number, number, number][] = [];
    for (const x of [-W - 2.2, W + 2.2]) for (let z = 3; z >= -D - 1; z -= 8.4) out.push([x, H / 2, z]);
    for (const x of [-7.5, 7.5]) out.push([x, H / 2, 3.6]);
    return out;
  }, []);

  return (
    <group>
      {/* ground and plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#d3dbda" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 22]}>
        <planeGeometry args={[7, 46]} />
        <meshStandardMaterial color="#eceeec" roughness={0.22} metalness={0.2} />
      </mesh>
      <Glow position={[-3.5, 0.03, 22]} size={[0.07, 0.04, 46]} />
      <Glow position={[3.5, 0.03, 22]} size={[0.07, 0.04, 46]} />
      {/* reflecting pools */}
      {[-10.5, 10.5].map((x) => (
        <group key={x} position={[x, 0, 17]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <planeGeometry args={[12, 24]} />
            <meshStandardMaterial color="#7fc4c6" roughness={0.03} metalness={0.95} envMapIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[12.5, 0.1, 24.5]} />
            <meshStandardMaterial color="#f3f4f2" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* hedges */}
      {[-21, 21].map((x) => (
        <mesh key={x} position={[x, 0.5, 14]}>
          <boxGeometry args={[1.4, 1, 44]} />
          <meshStandardMaterial color="#a9c6b2" roughness={0.95} />
        </mesh>
      ))}
      {(
        [
          [-18.2, 26],
          [-18.2, 15],
          [-18.2, 5],
          [18.2, 26],
          [18.2, 15],
          [18.2, 5],
          [-5.4, 37],
          [5.4, 37],
          [-22, -12],
          [22, -12],
          [-22, -30],
          [22, -30],
        ] as const
      ).map(([x, z], i) => (
        <Tree key={i} position={[x, 0, z]} scale={0.95 + (i % 3) * 0.12} />
      ))}

      {/* plinth and interior floor */}
      <mesh position={[0, 0.02, -D / 2 + 2]}>
        <boxGeometry args={[W * 2 + 5, 0.08, D + 8]} />
        <meshStandardMaterial color="#eef0ee" roughness={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, -D / 2]}>
        <planeGeometry args={[W * 2, D]} />
        {reflective ? (
          <MeshReflectorMaterial
            color="#d9e1e2"
            roughness={0.35}
            metalness={0.2}
            mirror={0.55}
            resolution={512}
            blur={[300, 80]}
            mixBlur={0.9}
            mixStrength={0.9}
            depthScale={0}
          />
        ) : (
          <meshStandardMaterial color="#d9e1e2" roughness={0.1} metalness={0.45} envMapIntensity={1.3} />
        )}
      </mesh>

      <Roof />

      {/* glass skin */}
      <Glass position={[-(W + 2) / 2, H / 2, 0]} size={[W - 2, H]} />
      <Glass position={[(W + 2) / 2, H / 2, 0]} size={[W - 2, H]} />
      <Glass position={[0, 3.5 + (H - 3.5) / 2, 0]} size={[4, H - 3.5]} />
      <Glass position={[0, H / 2, -D]} size={[W * 2, H]} />
      <Glass position={[-W, H / 2, -D / 2]} size={[D, H]} rotation={[0, Math.PI / 2, 0]} />
      <Glass position={[W, H / 2, -D / 2]} size={[D, H]} rotation={[0, Math.PI / 2, 0]} />
      {/* interior glass screens between reception and dining */}
      <Glass position={[-10.5, 2.2, -13]} size={[7, 4.4]} />
      <Glass position={[10.5, 2.2, -13]} size={[7, 4.4]} />

      {/* entrance portal */}
      {[-2, 2].map((x) => (
        <mesh key={x} position={[x, 1.75, 0]}>
          <boxGeometry args={[0.16, 3.5, 0.5]} />
          <meshStandardMaterial color="#d3dade" metalness={1} roughness={0.18} />
        </mesh>
      ))}
      <mesh position={[0, 3.5, 0]}>
        <boxGeometry args={[4.16, 0.16, 0.5]} />
        <meshStandardMaterial color="#d3dade" metalness={1} roughness={0.18} />
      </mesh>
      <Glow position={[0, 3.4, 0.2]} size={[3.8, 0.04, 0.04]} />

      <Instances limit={mullions.length}>
        <boxGeometry args={[0.08, H, 0.14]} />
        <meshStandardMaterial color="#cfd6da" metalness={1} roughness={0.2} />
        {mullions.map((p, i) => (
          <Instance key={i} position={p} />
        ))}
      </Instances>
      <Instances limit={columns.length}>
        <cylinderGeometry args={[0.13, 0.13, H, 16]} />
        <meshStandardMaterial color="#dfe4e7" metalness={1} roughness={0.15} />
        {columns.map((p, i) => (
          <Instance key={i} position={p} />
        ))}
      </Instances>

      <Reception />
      <DiningRoom />
    </group>
  );
}
