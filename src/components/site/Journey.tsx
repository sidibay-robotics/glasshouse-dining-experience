
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";

import arancini from "@/assets/menu/arancini.webp";
import burrata from "@/assets/menu/burrata.webp";
import lobster from "@/assets/menu/lobster-linguine.webp";
import wagyu from "@/assets/menu/wagyu-burger.webp";

import { useSite } from "@/hooks/use-site";

const dishes = [
  {
    name: "The Art of Flavour",
    subtitle: "An introduction to thoughtful craftsmanship.",
    image: arancini,
    number: "01",
  },
  {
    name: "Fresh Perspectives",
    subtitle: "A celebration of freshness and simplicity.",
    image: burrata,
    number: "02",
  },
  {
    name: "A Taste of Luxury",
    subtitle: "Discover a richer side of dining.",
    image: lobster,
    number: "03",
  },
  {
    name: "Made to Be Remembered",
    subtitle: "A final expression of culinary imagination.",
    image: wagyu,
    number: "04",
  },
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
  const plateMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const imageMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const rimMaterial = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
  }, [texture]);

  useFrame((state, delta) => {
    if (!group.current) return;

    const offset = index - progress;
    const distance = Math.abs(offset);

    const targetX = offset * 3.5;
    const targetY = -distance * 0.16;
    const targetZ = -distance * 1.2;
    const targetScale = THREE.MathUtils.clamp(
      1 - distance * 0.65,
      0.001,
      1
    );
    const targetOpacity = THREE.MathUtils.clamp(
      1 - distance * 1.1,
      0,
      1
    );

    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      targetX,
      4,
      delta
    );

    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      targetY + Math.sin(state.clock.elapsedTime * 0.7 + index) * 0.04,
      3,
      delta
    );

    group.current.position.z = THREE.MathUtils.damp(
      group.current.position.z,
      targetZ,
      4,
      delta
    );

    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      offset * 0.2 + state.pointer.x * 0.1,
      3,
      delta
    );

    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -offset * 0.1 + state.pointer.y * 0.06,
      3,
      delta
    );

    group.current.rotation.z = THREE.MathUtils.damp(
      group.current.rotation.z,
      -offset * 0.08,
      3,
      delta
    );

    const scale = THREE.MathUtils.damp(
      group.current.scale.x,
      targetScale,
      4,
      delta
    );

    group.current.scale.setScalar(scale);

    if (plateMaterial.current) {
      plateMaterial.current.opacity = targetOpacity;
    }

    if (imageMaterial.current) {
      imageMaterial.current.opacity = targetOpacity;
    }

    if (rimMaterial.current) {
      rimMaterial.current.opacity = targetOpacity;
    }
  });

  return (
    <group ref={group}>
      <Float
        speed={1}
        rotationIntensity={0.06}
        floatIntensity={0.1}
      >
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[1.4, 1.46, 0.12, 96]} />
          <meshStandardMaterial
            ref={plateMaterial}
            color="#eee9df"
            metalness={0.12}
            roughness={0.25}
            transparent
            opacity={1}
          />
        </mesh>

        <mesh position={[0, -0.005, 0]}>
          <torusGeometry args={[1.27, 0.018, 12, 96]} />
          <meshStandardMaterial
            ref={rimMaterial}
            color="#c7ad7b"
            metalness={0.7}
            roughness={0.25}
            transparent
            opacity={1}
          />
        </mesh>

        <mesh position={[0, 0.025, 0.02]}>
          <planeGeometry args={[2.35, 1.65]} />
          <meshBasicMaterial
            ref={imageMaterial}
            map={texture}
            transparent
            opacity={1}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </Float>
    </group>
  );
}

function Scene({ progress }: { progress: number }) {
  const camera = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!camera.current) return;

    camera.current.position.z = THREE.MathUtils.damp(
      camera.current.position.z,
      7.5 - Math.sin(progress * Math.PI) * 0.9,
      2.5,
      delta
    );

    camera.current.rotation.y = THREE.MathUtils.damp(
      camera.current.rotation.y,
      state.pointer.x * 0.035,
      2.5,
      delta
    );

    camera.current.rotation.x = THREE.MathUtils.damp(
      camera.current.rotation.x,
      -state.pointer.y * 0.02,
      2.5,
      delta
    );
  });

  return (
    <>
      <group ref={camera}>
        {dishes.map((dish, index) => (
          <FoodDish
            key={dish.number}
            image={dish.image}
            index={index}
            progress={progress}
          />
        ))}
      </group>

      <ambientLight intensity={1.5} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={2.4}
      />
      <pointLight
        position={[-4, 2, -3]}
        intensity={1.5}
        color="#c7a879"
      />
      <pointLight
        position={[3, -2, 3]}
        intensity={0.6}
        color="#fff1d8"
      />

      <Environment preset="studio" />
    </>
  );
}

export function CinematicExperience() {
  const site = useSite();
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollDistance = section.offsetHeight - window.innerHeight;

      const nextProgress =
        scrollDistance > 0
          ? THREE.MathUtils.clamp(-rect.top / scrollDistance, 0, 1)
          : 0;

      setProgress((previous) =>
        Math.abs(previous - nextProgress) > 0.001
          ? nextProgress
          : previous
      );
    };

    window.addEventListener("scroll", updateProgress, {
      passive: true,
    });

    window.addEventListener("resize", updateProgress);
    updateProgress();

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const activeIndex = Math.min(
    dishes.length - 1,
    Math.floor(progress * dishes.length)
  );

  const activeDish = dishes[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative h-[360svh] bg-[#10100f] text-white"
    >
      <div className="sticky top-0 h-[100svh] min-h-[650px] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#39332a_0%,_#171614_48%,_#090909_100%)]" />

        <div className="absolute inset-0">
          <Canvas
            camera={{
              position: [0, 0, 7.5],
              fov: 38,
            }}
            dpr={[1, 1.5]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
            }}
          >
            <Suspense fallback={null}>
              <Scene progress={progress * (dishes.length - 1)} />
            </Suspense>
          </Canvas>
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/65" />

        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 lg:p-16">
          <header className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium tracking-[0.45em] text-[#d4bc91] uppercase sm:text-xs">
                {site.name} · {site.tagline}
              </p>

              <p className="mt-3 text-[9px] tracking-[0.3em] text-white/55 uppercase">
                A new perspective on dining
              </p>
            </div>

            <span className="text-[9px] tracking-[0.25em] text-white/60 uppercase">
              Culinary stories
            </span>
          </header>

          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-xl">
              <p className="mb-5 text-[10px] tracking-[0.4em] text-[#d4bc91] uppercase">
                {activeDish.number} / 04 · The experience
              </p>

              <h1
                key={activeDish.name}
                className="font-display text-5xl leading-[0.95] font-normal tracking-tight sm:text-7xl lg:text-8xl"
              >
                {activeDish.name}
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/70 sm:text-base">
                {activeDish.subtitle}
              </p>

              <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
                <a
                  href="#menu"
                  className="inline-flex h-12 items-center gap-3 rounded-full bg-white px-6 text-xs font-medium text-black transition hover:bg-[#e9ddc8]"
                >
                  Explore the menu
                  <ArrowUpRight className="size-4" />
                </a>

                <a
                  href="#reservations"
                  className="inline-flex h-12 items-center gap-3 rounded-full border border-white/50 bg-white/10 px-6 text-xs text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  Reserve a table
                  <ArrowRight className="size-4" />
                </a>
              </div>
            </div>
          </div>

          <footer className="flex items-end justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full border border-white/35">
                <ArrowDown className="size-4" />
              </span>

              <span className="text-[9px] tracking-[0.3em] text-white/65 uppercase">
                Scroll to discover
              </span>
            </div>

            <div className="text-right">
              <p className="text-xs tracking-[0.25em] text-[#d4bc91]">
                {activeDish.number} / 04
              </p>

              <div className="mt-3 flex gap-1.5">
                {dishes.map((dish, index) => (
                  <span
                    key={dish.number}
                    className={`h-[2px] w-8 transition-all duration-500 ${
                      index === activeIndex
                        ? "bg-[#d4bc91]"
                        : "bg-white/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
