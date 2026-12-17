
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Html, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";

import arancini from "@/assets/menu/arancini.webp";
import burrata from "@/assets/menu/burrata.webp";
import lobster from "@/assets/menu/lobster-linguine.webp";
import wagyu from "@/assets/menu/wagyu-burger.webp";

const dishes = [
  { name: "The Art of Flavour", image: arancini },
  { name: "Fresh Perspectives", image: burrata },
  { name: "A Taste of Luxury", image: lobster },
  { name: "Made to Be Remembered", image: wagyu },
];

function FoodDish({
  image,
  index,
  progress,
}: {
  image: string;
  index: number;
  progress: number;
}) {
  const texture = useTexture(image);
  const group = useRef<THREE.Group>(null);

  const position = index - progress * (dishes.length - 1);
  const distance = Math.abs(position);

  useFrame((state, delta) => {
    if (!group.current) return;

    const targetY = -position * 0.18;
    const targetScale = Math.max(0.001, 1 - distance * 0.55);

    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      position * 2.5,
      5,
      delta
    );

    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      targetY,
      5,
      delta
    );

    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      position * 0.3 + state.pointer.x * 0.12,
      4,
      delta
    );

    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -position * 0.12 + state.pointer.y * 0.08,
      4,
      delta
    );

    group.current.scale.setScalar(
      THREE.MathUtils.damp(
        group.current.scale.x,
        targetScale,
        5,
        delta
      )
    );
  });

  return (
    <group ref={group}>
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.12}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[1.35, 1.42, 0.09, 96]} />
          <meshStandardMaterial
            color="#eee9df"
            metalness={0.12}
            roughness={0.24}
          />
        </mesh>

        <mesh position={[0, 0.08, 0]}>
          <torusGeometry args={[1.22, 0.018, 12, 96]} />
          <meshStandardMaterial color="#c8b58c" metalness={0.65} />
        </mesh>

        <mesh position={[0, 0.14, 0]}>
          <planeGeometry args={[2.35, 1.65]} />
          <meshBasicMaterial
            map={texture}
            transparent
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </Float>
    </group>
  );
}

function Scene({ progress }: { progress: number }) {
  const cameraGroup = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!cameraGroup.current) return;

    cameraGroup.current.position.z = THREE.MathUtils.damp(
      cameraGroup.current.position.z,
      7.5 - Math.sin(progress * Math.PI) * 1.2,
      3,
      delta
    );

    cameraGroup.current.rotation.y = THREE.MathUtils.damp(
      cameraGroup.current.rotation.y,
      (state.pointer.x * 0.035),
      3,
      delta
    );
  });

  return (
    <>
      <group ref={cameraGroup}>
        <FoodDish
          image={dishes[0].image}
          index={0}
          progress={progress}
        />
        <FoodDish
          image={dishes[1].image}
          index={1}
          progress={progress}
        />
        <FoodDish
          image={dishes[2].image}
          index={2}
          progress={progress}
        />
        <FoodDish
          image={dishes[3].image}
          index={3}
          progress={progress}
        />
      </group>

      <ambientLight intensity={1.4} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <pointLight position={[-4, 2, -3]} intensity={1.5} color="#c7a879" />

      <Environment preset="studio" />
    </>
  );
}

export function CinematicExperience() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      setProgress(
        maxScroll > 0
          ? THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1)
          : 0
      );
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  const activeIndex = Math.min(
    dishes.length - 1,
    Math.round(progress * (dishes.length - 1))
  );

  return (
    <section className="relative h-[100svh] min-h-[650px] overflow-hidden bg-[#10100f] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#39332a_0%,_#171614_48%,_#090909_100%)]" />

      <div className="absolute inset-0 z-10">
        <Canvas
          camera={{ position: [0, 0, 7.5], fov: 38 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <Scene progress={progress * (dishes.length - 1)} />
          </Suspense>
        </Canvas>
      </div>

      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-7 sm:p-12 lg:p-20">
        <div>
          <p className="text-[10px] tracking-[0.45em] text-[#d4bc91] uppercase">
            AURELLE · DINING REIMAGINED
          </p>
        </div>

        <div className="max-w-xl">
          <p className="mb-5 text-[10px] tracking-[0.4em] text-[#d4bc91] uppercase">
            An extraordinary culinary journey
          </p>

          <h2 className="font-display text-5xl leading-[0.95] sm:text-7xl lg:text-8xl">
            {dishes[activeIndex].name}
          </h2>

          <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
            Discover a world of flavour, craftsmanship and unforgettable
            dining experiences.
          </p>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[9px] tracking-[0.3em] text-white/55 uppercase">
            Scroll to explore
          </span>

          <span className="text-xs tracking-[0.25em] text-[#d4bc91]">
            0{activeIndex + 1} / 0{dishes.length}
          </span>
        </div>
      </div>
    </section>
  );
}
