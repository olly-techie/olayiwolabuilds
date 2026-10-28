import * as THREE from "three";
import { useRef, useState, useEffect, Component, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * The "pit": 30 logo spheres floating in a buzzing cluster, repelled by the
 * pointer, active while the Work section is on screen.
 *
 * The physics is a hand-rolled velocity sim instead of @react-three/rapier,
 * whose WASM took ~60% of this chunk for zero-gravity centripetal drift +
 * sphere collisions. This reproduces the same feel in ~200 lines:
 *   - the old per-frame impulse was -normalize(pos) * (50, 150, 50) * dt on
 *     a ball collider of mass (4/3)π·scale³ (default density), i.e. an
 *     acceleration of (12, 36, 12) / scale³ toward the origin;
 *   - linear damping 0.75 and angular damping 0.15 like rapier's bodies;
 *   - pairwise sphere collisions with restitution 0.8, separation weighted
 *     by inverse mass;
 *   - the pointer is the old kinematic ball (radius 2, 0.2 lerp) turned into
 *     an overlap-based push instead of a collider.
 */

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
const r = THREE.MathUtils.randFloatSpread;
const spheres = [...Array(30)].map(() => ({
  scale: [0.7, 1, 0.8, 1, 1][Math.floor(Math.random() * 5)],
  materialIndex: Math.floor(Math.random() * materials.length),
}));

// Centripetal acceleration at scale 1 (see header note).
const PULL = new THREE.Vector3(12, 36, 12);
const POINTER_RADIUS = 2;
const REPEL = 44; // pointer shove, units/s², faded out by overlap proximity
const WALL_Z = 6;
// Rapier's linearDamping 0.75 put the balls to sleep; less bleed keeps the
// cluster permanently energised by collisions and pointer shoves.
const DAMP = 0.25;
// Keep-alive jitter: a tiny random shove per frame — polish only; the stir
// below is what actually keeps it moving.
const JITTER = 8;
// Periodic stirring: every STIR_PERIOD, STIR_BALLS random balls get kicked
// along a random direction. The pull jams the cluster into a press, which
// eats injected energy through collisions; a recurring kick is the only way
// to keep the swarm visibly alive without breaking its shape.
const STIR_PERIOD = 0.8;
const STIR_BALLS = 5;
const STIR_SPEED = 3;
const BOUNCE = 0.95;

type Ball = {
  scale: number;
  radius: number;
  invMass: number;
  material: THREE.MeshPhysicalMaterial;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
};

/** Pre-seeded world state, shared by the sim and the mesh refs. Spawned
    inside the future walls: the old rapier spawn (y -25..-15) relied on the
    pull to drift everything on screen, which a clamp-based wall would turn
    into teleports. */
const balls: Ball[] = spheres.map(({ scale, materialIndex }) => ({
  scale,
  radius: scale,
  invMass: 1 / (scale * scale * scale),
  material: materials[materialIndex],
  pos: new THREE.Vector3(r(16), r(12), r(2 * WALL_Z)),
  vel: new THREE.Vector3(r(5), r(5), r(3)),
  spin: new THREE.Vector3(r(1.2), r(1.2), r(1.2)),
}));

const pointerPos = new THREE.Vector3(100, 100, 100);
const scratchA = new THREE.Vector3();
const scratchN = new THREE.Vector3();

/** Bakes the reaction on the GPU once from three's procedural room (no HDR
    asset). The spheres are rough metal, so a soft room map carries all the
    reflections the old 292KB file did. */
function ProceduralEnv() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    let env: THREE.WebGLRenderTarget | null = null;
    try {
      env = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = env.texture;
      scene.environmentIntensity = 0.5;
      scene.environmentRotation.set(0, 4, 2);
    } catch (error) {
      console.warn("env map failed; plain lighting only", error);
    }
    return () => {
      scene.environment = null;
      env?.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

/** One component owns the world: a single useFrame steps every ball and
    writes the transforms into the mesh refs. 30 components each running
    their own physics would multiply the sim cost thirtyfold per frame. */
function Pit({ isActive }: { isActive: boolean }) {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const stirTimer = useRef(0);

  const setRef = (index: number) => (node: THREE.Mesh | null) => {
    meshes.current[index] = node;
    if (node) node.position.copy(balls[index].pos);
  };

  useFrame(({ pointer, viewport }, delta) => {
    if (!isActive) return; // frozen mid-air exactly like a paused rapier step
    const dt = Math.min(0.1, delta);

    // Pointer lag, exactly like the old kinematic body's 0.2 lerp.
    pointerPos.lerp(
      scratchA.set(
        (pointer.x * viewport.width) / 2,
        (pointer.y * viewport.height) / 2,
        0
      ),
      0.2
    );

    const damp = 1 / (1 + DAMP * dt);
    const spinDamp = 1 / (1 + 0.15 * dt); // rapier angularDamping 0.15

    // Stir on a schedule, so the jammed cluster never fully settles. The
    // paused canvas holds its frame when inactive, and this must not tick
    // behind its back either (isActive gates the whole frame body).
    stirTimer.current += dt;
    if (stirTimer.current >= STIR_PERIOD) {
      stirTimer.current %= STIR_PERIOD;
      for (let k = 0; k < STIR_BALLS; k++) {
        const ball = balls[Math.floor(Math.random() * balls.length)];
        ball.vel.addScaledVector(
          scratchN.set(r(2), r(2), r(2)).normalize(),
          STIR_SPEED * (0.6 + Math.random() * 0.4)
        );
      }
    }
    const wallX = Math.max(1, viewport.width / 2 - 0.5);
    const wallY = Math.max(1, viewport.height / 2 - 0.5);

    // Integration: centripetal pull, pointer shove, damping, drift. The
    // pull is anisotropic ((12, 36, 12) at scale 1), so it is applied
    // component-wise instead of via addScaledVector.
    for (let i = 0; i < balls.length; i++) {
      const ball = balls[i];

      scratchA.copy(ball.pos).normalize();
      const pullScale = dt * ball.invMass;
      ball.vel.x -= scratchA.x * PULL.x * pullScale;
      ball.vel.y -= scratchA.y * PULL.y * pullScale;
      ball.vel.z -= scratchA.z * PULL.z * pullScale;

      // Pointer shove: an overlap-decayed push along the away normal.
      const reach = POINTER_RADIUS + ball.radius + 0.4;
      const dist = pointerPos.distanceTo(ball.pos);
      if (dist < reach && dist > 0.0001) {
        const push = ((reach - dist) / reach) * REPEL * dt;
        ball.vel.addScaledVector(
          scratchN.copy(ball.pos).sub(pointerPos).normalize(),
          push
        );
      }

      ball.vel.multiplyScalar(damp);
      // Keep-alive jitter: a tiny random shove per frame. With the damping
      // above it settles at a lively ambient speed instead of a dead stop.
      ball.vel.addScaledVector(
        scratchN.set(r(JITTER), r(JITTER), r(JITTER)),
        dt
      );
      ball.pos.addScaledVector(ball.vel, dt);
      ball.spin.multiplyScalar(spinDamp);
    }

    // Pairwise collisions: resolve overlap (weighted by inverse mass) and
    // bounce off the contact normal with restitution 0.8.
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        scratchN.copy(b.pos).sub(a.pos);
        const dist = scratchN.length();
        const sum = a.radius + b.radius;
        if (dist >= sum || dist < 0.0001) continue;
        scratchN.divideScalar(dist);

        const invSum = a.invMass + b.invMass;
        const overlap = sum - dist;
        a.pos.addScaledVector(scratchN, -overlap * (a.invMass / invSum));
        b.pos.addScaledVector(scratchN, overlap * (b.invMass / invSum));

        const rel = b.vel.dot(scratchN) - a.vel.dot(scratchN);
        if (rel >= 0) continue; // already separating
        const impulse = (-(1 + BOUNCE) * rel) / invSum;
        a.vel.addScaledVector(scratchN, -impulse * a.invMass);
        b.vel.addScaledVector(scratchN, impulse * b.invMass);
      }
    }

    // Commit: wall reflections at the visible bounds, then transforms. The
    // 0.5-unit margin keeps shoved balls from pinning to the edges.
    for (let i = 0; i < balls.length; i++) {
      const ball = balls[i];
      const node = meshes.current[i];
      if (!node) continue;

      if (ball.pos.x > wallX || ball.pos.x < -wallX) {
        ball.pos.x = THREE.MathUtils.clamp(ball.pos.x, -wallX, wallX);
        ball.vel.x *= -0.9;
      }
      if (ball.pos.y > wallY || ball.pos.y < -wallY) {
        ball.pos.y = THREE.MathUtils.clamp(ball.pos.y, -wallY, wallY);
        ball.vel.y *= -0.9;
      }
      if (ball.pos.z > WALL_Z || ball.pos.z < -WALL_Z) {
        ball.pos.z = THREE.MathUtils.clamp(ball.pos.z, -WALL_Z, WALL_Z);
        ball.vel.z *= -0.9;
      }

      node.position.copy(ball.pos);
      node.rotateX(ball.spin.x * dt);
      node.rotateY(ball.spin.y * dt);
      node.rotateZ(ball.spin.z * dt);
    }
  });

  return (
    <>
      {balls.map((ball, i) => (
        <mesh
          key={i}
          ref={setRef(i)}
          geometry={sphereGeometry}
          material={ball.material}
          castShadow
        />
      ))}
    </>
  );
}

const TechStack = () => {
  const skip = new URLSearchParams(window.location.search).has("noloader");
  const [isActive, setIsActive] = useState(false);
  const [inView, setInView] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // The canvas used to render every frame forever, even miles below the fold.
  // Pause the loop (and with it the physics step) while the section is out of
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
        <FancyEffectsBoundary fallback={null}>
          <ProceduralEnv />
        </FancyEffectsBoundary>
        <Pit isActive={isActive} />
      </Canvas>
    </div>
  );
};

export default TechStack;
