import * as THREE from "three";
import { useRef, useState, useEffect, Component, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";

/** Keeps WebGL/env-map failures (flaky network, driver issues) from
    unmounting the whole app. Degrade to plain spheres, not a blank page. */
class FancyEffectsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const textureLoader = new THREE.TextureLoader();
const imageUrls = [
  "/images/typescript.webp",
  "/images/javascript.webp",
  "/images/python.webp",
  "/images/php.webp",
  "/images/rust.webp",
  "/images/react2.webp",
  "/images/next2.webp",
  "/images/node2.webp",
  "/images/go.webp",
  "/images/bash.webp",
  "/images/git.webp",
  "/images/css3.webp",
  "/images/github.webp",
];
const textures = imageUrls.map((url) => textureLoader.load(url));

const materials = textures.map(
  (texture) =>
    new THREE.MeshPhysicalMaterial({
      map: texture,
      emissive: "#ffffff",
      emissiveMap: texture,
      emissiveIntensity: 0.3,
      metalness: 0.5,
      roughness: 1,
      clearcoat: 0.1,
    })
);

const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

// Sphere geometry + material assignment computed ONCE at module level.
// Previously the material index was re-rolled inside the component's render,
// so every isActive flip randomly reshuffled which sphere showed which logo.
const spheres = [...Array(30)].map(() => ({
  scale: [0.7, 1, 0.8, 1, 1][Math.floor(Math.random() * 5)],
  materialIndex: Math.floor(Math.random() * materials.length),
}));

type SphereProps = {
  vec?: THREE.Vector3;
  scale: number;
  r?: typeof THREE.MathUtils.randFloatSpread;
  material: THREE.MeshPhysicalMaterial;
  isActive: boolean;
};

function SphereGeo({
  vec = new THREE.Vector3(),
  scale,
  r = THREE.MathUtils.randFloatSpread,
  material,
  isActive,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);

  useFrame((_state, delta) => {
    if (!isActive || !api.current) return;
    delta = Math.min(0.1, delta);
    const impulse = vec
      .copy(api.current.translation())
      .normalize()
      .multiply(
        new THREE.Vector3(
          -50 * delta * scale,
          -150 * delta * scale,
          -50 * delta * scale
        )
      );

    api.current?.applyImpulse(impulse, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={[r(20), r(20) - 25, r(20) - 10]}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        castShadow
        receiveShadow
        scale={scale}
        geometry={sphereGeometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
    </RigidBody>
  );
}

type PointerProps = {
  vec?: THREE.Vector3;
  isActive: boolean;
};

function Pointer({ vec = new THREE.Vector3(), isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);

  useFrame(({ pointer, viewport }) => {
    if (!isActive) return;
    const targetVec = vec.lerp(
      new THREE.Vector3(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0
      ),
      0.2
    );
    ref.current?.setNextKinematicTranslation(targetVec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

const TechStack = () => {
  const skip = new URLSearchParams(window.location.search).has("noloader");
  const [isActive, setIsActive] = useState(false);
  const [inView, setInView] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // The canvas used to render every frame forever, even miles below the fold.
  // Pause the loop (and with it the rapier step) while the section is out of
  // view; a 200px margin keeps it warm just before it scrolls in.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const section = document.getElementById("work");
      if (!section) return;
      // Spheres wake up once the Work section reaches the viewport midpoint
      // and stay lively (rect.top only shrinks as you scroll down). Purely
      // viewport-relative. The old code compared absolute scrollY against
      // a viewport-relative rect.top, which triggered by accident.
      const isDeepEnough = section.getBoundingClientRect().top <
        window.innerHeight / 2;
      setIsActive(isDeepEnough);
    };
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  // ?noloader: same QA skip as the loader, headless/SwiftShader environments
  // crash on the physics canvas, and it isn't needed for layout QA.
  if (skip) return null;

  return (
    <div className="techstack" ref={wrapRef}>
      <h2> My Techstack</h2>

      <Canvas
        shadows
        frameloop={inView ? "always" : "never"}
        gl={{ alpha: true, stencil: false, depth: false, antialias: false }}
        camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
        onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
        className="tech-canvas"
      >
        <ambientLight intensity={1} />
        <spotLight
          position={[20, 20, 25]}
          penumbra={1}
          angle={0.2}
          color="white"
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[0, 5, -4]} intensity={2} />
        <Physics gravity={[0, 0, 0]}>
          <Pointer isActive={isActive} />
          {spheres.map(({ scale, materialIndex }, i) => (
            <SphereGeo
              key={i}
              scale={scale}
              material={materials[materialIndex]}
              isActive={isActive}
            />
          ))}
        </Physics>
        <FancyEffectsBoundary fallback={null}>
          <Environment
            files="/models/char_enviorment.hdr"
            environmentIntensity={0.5}
            environmentRotation={[0, 4, 2]}
          />
          <EffectComposer enableNormalPass={false}>
            <N8AO color="#0f002c" aoRadius={2} intensity={1.15} />
          </EffectComposer>
        </FancyEffectsBoundary>
      </Canvas>
    </div>
  );
};

export default TechStack;
