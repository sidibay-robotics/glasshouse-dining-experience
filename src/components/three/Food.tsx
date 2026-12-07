import { useMemo, type ReactNode } from "react";
import * as THREE from "three";

// Procedural dish models. Each is built around the origin, sitting on the table
// surface (y = 0), and fits inside a 0.28 m radius.

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PORCELAIN = "#fbfbf8";

function Plate({ radius = 0.26 }: { radius?: number }) {
  return (
    <group>
      <mesh position={[0, 0.011, 0]}>
        <cylinderGeometry args={[radius, radius * 0.66, 0.022, 48]} />
        <meshStandardMaterial color={PORCELAIN} roughness={0.18} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius - 0.008, 0.007, 8, 48]} />
        <meshStandardMaterial color="#dfe5e8" roughness={0.2} metalness={0.7} />
      </mesh>
    </group>
  );
}

function Leaf({ position, rotation = 0, scale = 1 }: { position: [number, number, number]; rotation?: number; scale?: number }) {
  return (
    <mesh position={position} rotation={[0.2, rotation, 0.1]} scale={[0.034 * scale, 0.005, 0.02 * scale]}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color="#4f8f4a" roughness={0.6} />
    </mesh>
  );
}

function LemonWedge({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <mesh position={position} rotation={[Math.PI / 2, 0, rotation]} scale={[1, 1, 0.55]}>
      <sphereGeometry args={[0.042, 16, 12, 0, Math.PI]} />
      <meshStandardMaterial color="#f3dc58" roughness={0.45} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Pizza() {
  const bits = useMemo(() => {
    const r = rng(7);
    const spot = () => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 0.17;
      return [Math.cos(a) * d, Math.sin(a) * d] as const;
    };
    return {
      sauce: Array.from({ length: 9 }, () => ({ p: spot(), s: 0.03 + r() * 0.03 })),
      cheese: Array.from({ length: 8 }, () => ({ p: spot(), s: 0.022 + r() * 0.02 })),
      basil: Array.from({ length: 6 }, () => ({ p: spot(), a: r() * 6 })),
    };
  }, []);
  return (
    <group>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.275, 0.275, 0.02, 48]} />
        <meshStandardMaterial color="#cdb089" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.24, 0.235, 0.02, 48]} />
        <meshStandardMaterial color="#e0b76e" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.042, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.75]}>
        <torusGeometry args={[0.226, 0.022, 10, 48]} />
        <meshStandardMaterial color="#c9924f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.043, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.008, 48]} />
        <meshStandardMaterial color="#c9432e" roughness={0.6} />
      </mesh>
      {bits.sauce.map((b, i) => (
        <mesh key={`s${i}`} position={[b.p[0], 0.048, b.p[1]]} scale={[b.s, 0.004, b.s]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#efcf7e" roughness={0.5} />
        </mesh>
      ))}
      {bits.cheese.map((b, i) => (
        <mesh key={`c${i}`} position={[b.p[0], 0.051, b.p[1]]} scale={[b.s, 0.007, b.s]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#fdf8ea" roughness={0.35} />
        </mesh>
      ))}
      {bits.basil.map((b, i) => (
        <Leaf key={`b${i}`} position={[b.p[0], 0.058, b.p[1]]} rotation={b.a} />
      ))}
    </group>
  );
}

function Burger() {
  const seeds = useMemo(() => {
    const r = rng(21);
    return Array.from({ length: 16 }, () => {
      const a = r() * Math.PI * 2;
      const e = r() * 0.9;
      return { a, e };
    });
  }, []);
  const fries = useMemo(() => {
    const r = rng(4);
    return Array.from({ length: 12 }, () => ({ x: (r() - 0.5) * 0.06, z: (r() - 0.5) * 0.06, t: (r() - 0.5) * 0.5, h: 0.07 + r() * 0.04 }));
  }, []);
  const bun = "#cf9450";
  return (
    <group>
      <Plate />
      <group position={[-0.06, 0.022, 0]} scale={1.25}>
        <mesh position={[0, 0.014, 0]}>
          <cylinderGeometry args={[0.088, 0.08, 0.028, 32]} />
          <meshStandardMaterial color={bun} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]}>
          <torusGeometry args={[0.08, 0.016, 8, 14]} />
          <meshStandardMaterial color="#7fb659" roughness={0.6} flatShading />
        </mesh>
        <mesh position={[0, 0.047, 0]}>
          <cylinderGeometry args={[0.092, 0.092, 0.024, 32]} />
          <meshStandardMaterial color="#4b2d1f" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.061, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.165, 0.005, 0.165]} />
          <meshStandardMaterial color="#f4bf3a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.069, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.011, 32]} />
          <meshStandardMaterial color="#d2392f" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.074, 0]} scale={[1, 0.72, 1]}>
          <sphereGeometry args={[0.09, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={bun} roughness={0.45} />
        </mesh>
        {seeds.map((s, i) => {
          const rad = 0.09 * Math.sin(s.e);
          const y = 0.074 + 0.09 * 0.72 * Math.cos(s.e);
          return (
            <mesh key={i} position={[Math.cos(s.a) * rad, y, Math.sin(s.a) * rad]} scale={[0.005, 0.002, 0.003]} rotation={[0, s.a, 0]}>
              <sphereGeometry args={[1, 6, 6]} />
              <meshStandardMaterial color="#fbf1d6" roughness={0.6} />
            </mesh>
          );
        })}
      </group>
      <group position={[0.13, 0.022, 0.03]}>
        <mesh position={[0, 0.035, 0]}>
          <cylinderGeometry args={[0.05, 0.038, 0.07, 24, 1, true]} />
          <meshStandardMaterial color="#d5dbe0" metalness={0.9} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        {fries.map((f, i) => (
          <mesh key={i} position={[f.x, 0.03 + f.h / 2, f.z]} rotation={[f.t, 0, f.t * 0.6]}>
            <boxGeometry args={[0.012, f.h, 0.012]} />
            <meshStandardMaterial color="#edc461" roughness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function ChickenRice() {
  const grains = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 46 }, () => {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 0.17;
      const h = 0.022 + 0.05 * Math.max(0, 1 - (d / 0.18) ** 2);
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, y: h, a: r() * 3, c: r() > 0.7 };
    });
  }, []);
  const pieces: { p: [number, number, number]; r: number }[] = [
    { p: [-0.05, 0.085, 0.03], r: 0.3 },
    { p: [0.055, 0.082, 0.04], r: -0.5 },
    { p: [0.0, 0.092, -0.05], r: 1.2 },
  ];
  return (
    <group>
      <Plate />
      <mesh position={[0, 0.022, 0]} scale={[0.19, 0.055, 0.19]}>
        <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f4e3a1" roughness={1} />
      </mesh>
      {grains.map((g, i) => (
        <mesh key={i} position={[g.x, g.y, g.z]} rotation={[0, g.a, 0]} scale={[0.011, 0.004, 0.004]}>
          <sphereGeometry args={[1, 6, 4]} />
          <meshStandardMaterial color={g.c ? "#f0c648" : "#fbf3d0"} roughness={0.8} />
        </mesh>
      ))}
      {pieces.map((piece, i) => (
        <group key={i} position={piece.p} rotation={[0, piece.r, 0]}>
          <mesh scale={[0.075, 0.03, 0.05]}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshStandardMaterial color="#b97a3c" roughness={0.55} />
          </mesh>
          {[-0.035, 0, 0.035].map((x) => (
            <mesh key={x} position={[x, 0.026 - Math.abs(x) * 0.18, 0]} rotation={[0, 0.5, 0]}>
              <boxGeometry args={[0.008, 0.006, 0.075 - Math.abs(x) * 0.6]} />
              <meshStandardMaterial color="#3d2416" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      <LemonWedge position={[0.15, 0.05, -0.08]} rotation={0.6} />
      <Leaf position={[-0.02, 0.118, 0.0]} rotation={0.4} />
      <Leaf position={[0.07, 0.108, 0.06]} rotation={2} />
      <Leaf position={[-0.13, 0.05, -0.08]} rotation={1} scale={1.2} />
    </group>
  );
}

function Pasta() {
  const strands = useMemo(() => {
    const r = rng(33);
    return Array.from({ length: 13 }, (_, i) => ({
      radius: 0.045 + r() * 0.07,
      y: 0.045 + i * 0.005,
      rx: Math.PI / 2 + (r() - 0.5) * 0.7,
      rz: (r() - 0.5) * 0.7,
      x: (r() - 0.5) * 0.06,
      z: (r() - 0.5) * 0.06,
    }));
  }, []);
  const bowl = useMemo(
    () =>
      new THREE.LatheGeometry(
        [new THREE.Vector2(0.09, 0), new THREE.Vector2(0.16, 0.025), new THREE.Vector2(0.23, 0.07), new THREE.Vector2(0.265, 0.085)],
        48,
      ),
    [],
  );
  return (
    <group>
      <mesh geometry={bowl}>
        <meshStandardMaterial color={PORCELAIN} roughness={0.18} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.004, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.008, 32]} />
        <meshStandardMaterial color={PORCELAIN} roughness={0.2} />
      </mesh>
      {strands.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]} rotation={[s.rx, 0, s.rz]}>
          <torusGeometry args={[s.radius, 0.008, 6, 28]} />
          <meshStandardMaterial color="#efd68d" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0.105, 0]} scale={[0.075, 0.022, 0.075]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color="#c63f2b" roughness={0.45} />
      </mesh>
      <Leaf position={[0.01, 0.13, 0.0]} rotation={0.5} scale={1.3} />
      <Leaf position={[-0.03, 0.127, 0.02]} rotation={2.3} />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.9) * 0.06, 0.118, Math.sin(i * 1.9) * 0.06]} rotation={[0.3, i, 0.2]}>
          <boxGeometry args={[0.018, 0.002, 0.008]} />
          <meshStandardMaterial color="#fff8e3" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function Seafood() {
  const ice = useMemo(() => {
    const r = rng(52);
    return Array.from({ length: 14 }, () => {
      const a = r() * Math.PI * 2;
      const d = 0.03 + r() * 0.15;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, a: r() * 3, s: 0.02 + r() * 0.014 };
    });
  }, []);
  return (
    <group>
      <Plate radius={0.27} />
      <mesh position={[0, 0.022, 0]} scale={[0.21, 0.035, 0.21]}>
        <sphereGeometry args={[1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#eaf6f8" roughness={0.25} transparent opacity={0.92} />
      </mesh>
      {ice.map((c, i) => (
        <mesh key={i} position={[c.x, 0.05, c.z]} rotation={[c.a, c.a * 2, 0]}>
          <boxGeometry args={[c.s, c.s, c.s]} />
          <meshStandardMaterial color="#f4fbfc" roughness={0.08} metalness={0.2} transparent opacity={0.75} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        return (
          <group key={i} position={[Math.cos(a) * 0.12, 0.072, Math.sin(a) * 0.12]} rotation={[Math.PI / 2 - 0.25, 0, -a + 1.2]}>
            <mesh>
              <torusGeometry args={[0.038, 0.014, 10, 18, Math.PI * 1.25]} />
              <meshStandardMaterial color="#f29a80" roughness={0.45} />
            </mesh>
            <mesh position={[0.04, -0.004, 0]} scale={[0.5, 1.4, 0.3]}>
              <coneGeometry args={[0.016, 0.03, 6]} />
              <meshStandardMaterial color="#e2664d" roughness={0.5} />
            </mesh>
          </group>
        );
      })}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 1.4;
        return (
          <group key={i} position={[Math.cos(a) * 0.045, 0.068, Math.sin(a) * 0.045]} rotation={[0.15, a, 0]}>
            <mesh scale={[0.042, 0.012, 0.03]}>
              <sphereGeometry args={[1, 14, 8]} />
              <meshStandardMaterial color="#8d949a" roughness={0.8} flatShading />
            </mesh>
            <mesh position={[0, 0.009, 0]} scale={[0.032, 0.006, 0.022]}>
              <sphereGeometry args={[1, 14, 8]} />
              <meshStandardMaterial color="#f3ead9" roughness={0.15} metalness={0.3} />
            </mesh>
          </group>
        );
      })}
      <LemonWedge position={[0.17, 0.07, 0.05]} rotation={0.4} />
      <LemonWedge position={[-0.16, 0.07, -0.08]} rotation={2.4} />
    </group>
  );
}

function Dessert() {
  return (
    <group>
      <Plate radius={0.24} />
      <mesh position={[0, 0.0235, 0]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <ringGeometry args={[0.12, 0.135, 40, 1, 0, Math.PI * 1.1]} />
        <meshStandardMaterial color="#a8203a" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.022, 0]}>
        <sphereGeometry args={[0.078, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#35201a" roughness={0.08} metalness={0.15} />
      </mesh>
      <mesh position={[0.008, 0.102, 0]} rotation={[0.4, 0.3, 0.2]}>
        <tetrahedronGeometry args={[0.014]} />
        <meshStandardMaterial color="#e6cb72" metalness={1} roughness={0.2} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.1 + i * 0.012, 0.038, 0.06 - i * 0.04]}>
          <sphereGeometry args={[0.017, 10, 8]} />
          <meshStandardMaterial color="#c2263f" roughness={0.5} flatShading />
        </mesh>
      ))}
      <mesh position={[-0.11, 0.04, 0.04]} rotation={[0, 0.6, 0]} scale={[0.04, 0.022, 0.024]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color="#fffaf0" roughness={0.4} />
      </mesh>
      <Leaf position={[-0.1, 0.064, 0.04]} rotation={1} scale={0.7} />
    </group>
  );
}

function Glass({ children, radius, height }: { children?: ReactNode; radius: number; height: number }) {
  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius, radius * 0.9, height, 28, 1, true]} />
        <meshStandardMaterial color="#e6f4f5" roughness={0.03} metalness={0.6} transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.004, 0]}>
        <cylinderGeometry args={[radius * 0.9, radius * 0.9, 0.008, 28]} />
        <meshStandardMaterial color="#e6f4f5" roughness={0.05} metalness={0.5} transparent opacity={0.5} />
      </mesh>
      {children}
    </group>
  );
}

function Drinks() {
  return (
    <group>
      <mesh position={[0, 0.006, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.012, 48]} />
        <meshStandardMaterial color="#d8dee3" metalness={1} roughness={0.18} />
      </mesh>
      <group position={[-0.08, 0.012, 0.02]}>
        <Glass radius={0.046} height={0.19}>
          <mesh position={[0, 0.078, 0]}>
            <cylinderGeometry args={[0.042, 0.039, 0.14, 24]} />
            <meshStandardMaterial color="#7fd9d0" roughness={0.1} transparent opacity={0.78} />
          </mesh>
          {[0.11, 0.135].map((y, i) => (
            <mesh key={y} position={[i * 0.014 - 0.007, y, 0.004]} rotation={[0.4 * i, 0.6, 0.3]}>
              <boxGeometry args={[0.028, 0.028, 0.028]} />
              <meshStandardMaterial color="#ffffff" roughness={0.05} transparent opacity={0.6} />
            </mesh>
          ))}
          <mesh position={[0.02, 0.13, 0]} rotation={[0, 0, -0.2]}>
            <cylinderGeometry args={[0.0035, 0.0035, 0.24, 8]} />
            <meshStandardMaterial color="#cfd6db" metalness={1} roughness={0.2} />
          </mesh>
          <mesh position={[-0.04, 0.19, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.006, 20]} />
            <meshStandardMaterial color="#a5cf5d" roughness={0.5} />
          </mesh>
          <Leaf position={[0.0, 0.155, 0.02]} rotation={0.8} />
        </Glass>
      </group>
      <group position={[0.09, 0.012, -0.03]}>
        <Glass radius={0.04} height={0.13}>
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.036, 0.034, 0.095, 24]} />
            <meshStandardMaterial color="#f1e9a6" roughness={0.1} transparent opacity={0.8} />
          </mesh>
          <mesh position={[0, 0.105, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.012, 20]} />
            <meshStandardMaterial color="#f8fdfd" roughness={0.3} transparent opacity={0.85} />
          </mesh>
          <Leaf position={[0.01, 0.116, 0]} rotation={2} />
          <Leaf position={[-0.012, 0.118, 0.01]} rotation={0.3} />
        </Glass>
      </group>
      <group position={[0.02, 0.012, 0.13]}>
        <mesh position={[0, 0.006, 0]}>
          <cylinderGeometry args={[0.04, 0.035, 0.012, 24]} />
          <meshStandardMaterial color={PORCELAIN} roughness={0.2} />
        </mesh>
        <LemonWedge position={[0, 0.03, 0]} rotation={0.3} />
      </group>
    </group>
  );
}

export function DishModel({ id }: { id: string }) {
  switch (id) {
    case "margherita":
      return <Pizza />;
    case "wagyu-burger":
      return <Burger />;
    case "chicken-rice":
      return <ChickenRice />;
    case "tagliatelle":
      return <Pasta />;
    case "seafood-platter":
      return <Seafood />;
    case "chocolate-dome":
      return <Dessert />;
    case "spritz":
      return <Drinks />;
    default:
      return <Plate />;
  }
}
