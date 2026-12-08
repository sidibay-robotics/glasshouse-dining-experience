import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { tableDishes } from "@/lib/menu";
import { DishModel } from "./Food";

export type TableControl = { target: number; dragging: boolean };

const DISH_RADIUS = 1.0;
const TOP_Y = 0.8;
const TAU = Math.PI * 2;

export const TABLE_CENTER: [number, number, number] = [0, 0.15, -26];

function dishAngle(index: number) {
  return (index / tableDishes.length) * TAU;
}

type Props = {
  selectedId: string | null;
  active: boolean;
  control: RefObject<TableControl>;
  onSelect: (id: string) => void;
  shadows: boolean;
};

export function DiningTable({ selectedId, active, control, onSelect, shadows }: Props) {
  const spin = useRef<THREE.Group>(null);
  const dishRefs = useRef<(THREE.Group | null)[]>([]);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rotation = useRef(0);

  // Turn the table so the selected dish faces the visitor.
  useEffect(() => {
    if (!active || !selectedId) return;
    const index = tableDishes.findIndex((d) => d.id === selectedId);
    if (index < 0) return;
    let target = -dishAngle(index);
    target += Math.round((control.current.target - target) / TAU) * TAU;
    control.current.target = target;
  }, [selectedId, active, control]);

  useLayoutEffect(() => {
    if (!shadows || !spin.current) return;
    spin.current.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  }, [shadows]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!active && !control.current.dragging) control.current.target += dt * 0.12;
    rotation.current += (control.current.target - rotation.current) * (1 - Math.exp(-6 * dt));
    if (spin.current) spin.current.rotation.y = rotation.current;
    const k = 1 - Math.exp(-8 * dt);
    tableDishes.forEach((dish, i) => {
      const group = dishRefs.current[i];
      const ring = ringRefs.current[i];
      const on = active && dish.id === selectedId;
      if (group) {
        group.position.y += ((on ? 0.13 : 0) - group.position.y) * k;
        const s = group.scale.x + ((on ? 1.6 : 1.3) - group.scale.x) * k;
        group.scale.setScalar(s);
        if (on) group.rotation.y += dt * 0.5;
        else group.rotation.y += (0 - (group.rotation.y % TAU)) * k * 0.5;
      }
      if (ring) {
        const m = ring.material as THREE.MeshBasicMaterial;
        m.opacity += ((on ? 0.95 : 0) - m.opacity) * k;
        ring.visible = m.opacity > 0.01;
      }
    });
  });

  const handleClick = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 8) return; // a drag, not a tap
    onSelect(id);
  };

  return (
    <group position={TABLE_CENTER}>
      {/* pedestal */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.75, 0.8, 0.04, 48]} />
        <meshStandardMaterial color="#d3dade" metalness={1} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.2, 0.55, 0.74, 48, 1]} />
        <meshStandardMaterial color="#dfe5e8" metalness={1} roughness={0.18} />
      </mesh>
      <mesh position={[0, TOP_Y - 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.42, 0.012, 8, 96]} />
        <meshBasicMaterial color="#8fe9e0" toneMapped={false} />
      </mesh>

      <group ref={spin}>
        {/* table top */}
        <mesh position={[0, TOP_Y - 0.03, 0]} receiveShadow>
          <cylinderGeometry args={[1.5, 1.46, 0.06, 96]} />
          <meshStandardMaterial color="#b9c8cb" roughness={0.12} metalness={0.35} />
        </mesh>
        <mesh position={[0, TOP_Y - 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.5, 0.03, 10, 96]} />
          <meshStandardMaterial color="#d6dde1" metalness={1} roughness={0.15} />
        </mesh>
        <mesh position={[0, TOP_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.3, 1.315, 96]} />
          <meshStandardMaterial color="#b9c4ca" metalness={1} roughness={0.2} />
        </mesh>
        <mesh position={[0, TOP_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.58, 0.59, 64]} />
          <meshStandardMaterial color="#b9c4ca" metalness={1} roughness={0.2} />
        </mesh>

        {/* centrepiece */}
        <group position={[0, TOP_Y, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.2, 0.24, 0.04, 48]} />
            <meshStandardMaterial color="#d6dde1" metalness={1} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.19, 0]}>
            <sphereGeometry args={[0.15, 32, 24]} />
            <meshStandardMaterial color="#dff5f4" roughness={0.02} metalness={0.7} transparent opacity={0.4} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.19, 0]}>
            <sphereGeometry args={[0.05, 16, 12]} />
            <meshBasicMaterial color="#c9fbf5" toneMapped={false} />
          </mesh>
        </group>

        {tableDishes.map((dish, i) => {
          const a = dishAngle(i);
          return (
            <group key={dish.id} position={[Math.sin(a) * DISH_RADIUS, TOP_Y, Math.cos(a) * DISH_RADIUS]} rotation={[0, a, 0]}>
              <mesh
                ref={(m) => {
                  ringRefs.current[i] = m;
                }}
                position={[0, 0.004, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                visible={false}
              >
                <ringGeometry args={[0.41, 0.45, 64]} />
                <meshBasicMaterial color="#6fe6da" toneMapped={false} transparent opacity={0} />
              </mesh>
              <group
                ref={(g) => {
                  dishRefs.current[i] = g;
                }}
                scale={1.3}
                onClick={handleClick(dish.id)}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  if (active) document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  document.body.style.cursor = "";
                }}
              >
                <DishModel id={dish.id} />
                {/* generous invisible tap target for touchscreens */}
                <mesh position={[0, 0.1, 0]}>
                  <cylinderGeometry args={[0.31, 0.31, 0.24, 16]} />
                  <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}
