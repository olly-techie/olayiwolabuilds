import * as THREE from "three";
import { useRef, useState, useEffect, useMemo, Component, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import TechWorld from "./TechWorld";
import { WORDMARK_LOGOS } from "../data/site";

/**
 * The tech section ships three looks behind one dispatcher:
 *
 *   - BallPitSection (default): 18 glossy white balls in a weightless pit,
 *     each wearing a camera-facing sticker card so the logo reads at every
 *     angle — see the block comment above the pit for the sim and history.
 *   - IcosaSection (?icosa): a white icosahedron whose 20 triangular faces
 *     carry the stack logos, from commit 5e0696d's replacement of the first
 *     ball pit. All faces
 *     share ONE runtime-painted texture atlas (no logo downloads beyond the webp
 *     files TechGrid already uses, no HDR, no physics runtime):
 *
 *     - every one of the 20 facets is signed: the 12 logos plus twins of the
 *       8 core ones placed on the opposite hemisphere (twins were checked
 *       against the geometry's real face-adjacency, so no twin ever sits
 *       edge-to-edge with its original). No blank faces — they read as
 *       unfinished next to signed ones.
 *     - each face's UVs are computed with a similarity transform (face → plane,
 *       one edge horizontal, uniform pixel-per-unit scale), so logos render
 *       upright and unstretched on every facet.
 *     - faces get beveled edge lines painted into the atlas, giving the
 *       smooth-shaded mesh a hand-cut, faceted look.
 *   - TechWorld (?yard): the playable Yard, kept off the main path until
 *     game-dev-Olly ships something better (his words).
 */

/** Keeps WebGL/env-map failures (flaky network, driver issues) from
    unmounting the whole app. Degrade to a plain white shape, not a blank page. */
class FancyEffectsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** 20 faces = 12 unique + twins of the 8 core logos (indices 12..19).
    Twin placement checked against the icosahedron's real face adjacency
    (face i neighbors i's edge-sharing faces only) — no twin touches its
    original. Names map to /images/<name>.webp, same files TechGrid uses. */
const FACE_CONTENTS: (string | null)[] = [
  "typescript", "javascript", "python", "php", "react2",
  "next2", "node2", "go", "bash", "git", "css3", "github",
  "typescript", "javascript", "python", "php", "react2",
  "next2", "node2", "go",
];

const ATLAS_COLS = 5;
const CELL = 512; // px per cell
const ATLAS_W = ATLAS_COLS * CELL;
const ATLAS_H = (FACE_CONTENTS.length / ATLAS_COLS) * CELL;
// Triangle circumradius in cell pixels — sets how much of a cell a face samples.
const FACE_PX = 210;

type FacePaint = { pts: [number, number][]; cell: number };

/** Builds the icosahedron geometry and, because the UV layout depends on it,
    a paint plan (per-face triangle polygon in atlas pixel coordinates). */
function buildIcosa(radius: number) {
  const geo = new THREE.IcosahedronGeometry(radius, 0);
  geo.computeVertexNormals(); // non-indexed → crisp flat facets
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  const paints: FacePaint[] = [];

  const normal = new THREE.Vector3();
  const centroid = new THREE.Vector3();
  const edge = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const flat = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

  for (let face = 0; face < pos.count / 3; face++) {
    for (let k = 0; k < 3; k++) flat[k].fromBufferAttribute(pos, face * 3 + k);

    centroid.copy(flat[0]).add(flat[1]).add(flat[2]).divideScalar(3);
    normal
      .crossVectors(edge.copy(flat[1]).sub(flat[0]), edge.copy(flat[2]).sub(flat[0]))
      .normalize();
    if (normal.dot(centroid) < 0) normal.negate();

    // Lay the face flat on the XY plane, first edge horizontal, so the logo
    // in the atlas maps upright onto the facet.
    q.setFromUnitVectors(normal, zAxis);
    flat.forEach((p) => p.applyQuaternion(q));
    const theta = Math.atan2(flat[1].y - flat[0].y, flat[1].x - flat[0].x);
    const q2 = new THREE.Quaternion().setFromAxisAngle(zAxis, -theta);
    flat.forEach((p) => p.applyQuaternion(q2));

    const cx = (flat[0].x + flat[1].x + flat[2].x) / 3;
    const cy = (flat[0].y + flat[1].y + flat[2].y) / 3;
    const rad = Math.max(
      ...flat.map((p) => Math.hypot(p.x - cx, p.y - cy))
    );
    // One uniform scale for both UV axes — equilateral faces stay unstretched.
    const ppw = FACE_PX / rad;

    const cell = face;
    const col = cell % ATLAS_COLS;
    const row = Math.floor(cell / ATLAS_COLS);
    const pts: [number, number][] = [];
    for (let k = 0; k < 3; k++) {
      const px = CELL / 2 + (flat[k].x - cx) * ppw;
      const py = CELL / 2 - (flat[k].y - cy) * ppw; // atlas Y-down
      pts.push([px, py]);
      uv[(face * 3 + k) * 2] = (col * CELL + px) / ATLAS_W;
      uv[(face * 3 + k) * 2 + 1] = 1 - (row * CELL + py) / ATLAS_H;
    }
    paints.push({ pts, cell });
  }

  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return { geo, paints };
}

// Logo fits inside a facet's inscribed circle (~105px radius in atlas
// pixels); 150px keeps it clear of the beveled edge lines on any aspect.
const LOGO_BOX = 150;

function paintAtlas(paints: FacePaint[], images: Map<string, HTMLImageElement>) {
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const ctx = canvas.getContext("2d")!;

  for (const { pts, cell } of paints) {
    const col = cell % ATLAS_COLS;
    const row = Math.floor(cell / ATLAS_COLS);
    const ox = col * CELL;
    const oy = row * CELL;

    // Barely-there surface shading; the env reflections and lights do the real
    // facet modeling.
    const g = ctx.createRadialGradient(ox + CELL / 2, oy + CELL / 2, 120, ox + CELL / 2, oy + CELL / 2, 230);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#eef0f4");
    ctx.fillStyle = g;
    ctx.fillRect(ox, oy, CELL, CELL);

    // Hairline edge — enough to keep facet silhouettes from melting together
    // under flat light, without the drafting-board look of a heavy outline.
    ctx.beginPath();
    pts.forEach(([px, py], i) =>
      i === 0 ? ctx.moveTo(ox + px, oy + py) : ctx.lineTo(ox + px, oy + py)
    );
    ctx.closePath();
    ctx.strokeStyle = "#dde1e8";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();

    const name = FACE_CONTENTS[cell];
    const img = name ? images.get(name) : undefined;
    if (!img || !img.naturalWidth) continue;
    const fit = Math.min(
      LOGO_BOX / img.naturalWidth,
      LOGO_BOX / img.naturalHeight
    );
    const dw = img.naturalWidth * fit;
    const dh = img.naturalHeight * fit;
    ctx.drawImage(img, ox + CELL / 2 - dw / 2, oy + CELL / 2 - dh / 2, dw, dh);
  }
  return canvas;
}

/** Bakes the reaction on the GPU once from three's procedural room (no HDR
    asset). The faces are glossy white, so a soft room map carries all the
    reflections. */
function ProceduralEnv({ intensity }: { intensity: number }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    let env: THREE.WebGLRenderTarget | null = null;
    try {
      env = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = env.texture;
      scene.environmentIntensity = intensity;
      scene.environmentRotation.set(0, 4, 2);
    } catch (error) {
      console.warn("env map failed; plain lighting only", error);
    }
    return () => {
      scene.environment = null;
      env?.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);

  return null;
}

const DRAG_ROT = 0.006; // rad per px on drag
const AUTO_SPIN_Y = 0.22; // rad/s — a full showcase lap every ~28s
const AUTO_SPIN_X = 0.05;
const MAX_SPIN = 3.5; // clamp flick velocities

function Icosa({ radius }: { radius: number }) {
  const gl = useThree((state) => state.gl);
  // Portrait phones: sink the shape lower so the absolute "My Techstack"
  // heading at the top of the section keeps clear of the facets.
  const aspect = useThree((state) => state.size.width / state.size.height);
  const yOffset = aspect < 0.7 ? -1.1 : -0.45;
  const mesh = useRef<THREE.Mesh>(null);
  const [atlas, setAtlas] = useState<HTMLCanvasElement | null>(null);

  const { geo, paints } = useMemo(() => buildIcosa(radius), [radius]);

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 0,
        roughness: 0.3,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
      }),
    []
  );

  // Load the same webp files TechGrid uses, paint the atlas once, and swap
  // the map in. Until then the facet mesh renders pure white.
  useEffect(() => {
    let alive = true;
    const names = FACE_CONTENTS.filter((f): f is string => f !== null);
    const unique = [...new Set(names)];
    Promise.all(
      unique.map(
        (name) =>
          new Promise<[string, HTMLImageElement]>((resolve, reject) => {
            const img = new Image();
            img.decoding = "async";
            img.src = `/images/${name}.webp`;
            img.onload = () => resolve([name, img]);
            img.onerror = () => reject(img);
          })
      )
    )
      .then((entries) => {
        if (!alive) return;
        setAtlas(paintAtlas(paints, new Map(entries)));
      })
      .catch(() => {
        /* atlas stays null: white facets only */
      });
    return () => {
      alive = false;
    };
  }, [paints]);

  const atlasTexture = useMemo(() => {
    if (!atlas) return null;
    const tex = new THREE.CanvasTexture(atlas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [atlas]);

  useEffect(() => {
    material.map = atlasTexture;
    material.needsUpdate = true;
  }, [material, atlasTexture]);

  useEffect(
    () => () => {
      geo.dispose();
      material.dispose();
      atlasTexture?.dispose();
    },
    [geo, material, atlasTexture]
  );

  // Whole-canvas dragging (not just over the mesh) with inertia. Frame, not
  // gesture, applies idle velocity so release keeps momentum.
  const drag = useRef({
    active: false,
    id: 0,
    lastX: 0,
    lastY: 0,
    time: 0,
    vx: 0,
    vy: 0,
  });

  useEffect(() => {
    const el = gl.domElement;
    const d = drag.current;

    const onDown = (e: PointerEvent) => {
      d.active = true;
      d.id = e.pointerId;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.time = performance.now();
      d.vx = 0;
      d.vy = 0;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!d.active || e.pointerId !== d.id) return;
      const now = performance.now();
      const dt = Math.max(1, now - d.time) / 1000;
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.time = now;

      const node = mesh.current;
      if (node) {
        node.rotation.y += dx * DRAG_ROT;
        node.rotation.x += dy * DRAG_ROT;
      }
      const vx = THREE.MathUtils.clamp((dx * DRAG_ROT) / dt, -MAX_SPIN, MAX_SPIN);
      const vy = THREE.MathUtils.clamp((dy * DRAG_ROT) / dt, -MAX_SPIN, MAX_SPIN);
      d.vx = d.vx * 0.5 + vx * 0.5;
      d.vy = d.vy * 0.5 + vy * 0.5;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === d.id) d.active = false;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.releasePointerCapture?.(d.id);
      d.active = false;
    };
  }, [gl]);

  useFrame((_, delta) => {
    const node = mesh.current;
    if (!node) return;
    const dt = Math.min(0.1, delta);
    const d = drag.current;

    if (!d.active) {
      // Inertia decays toward the slow showcase tumbling.
      d.vx *= Math.exp(-2.2 * dt);
      d.vy *= Math.exp(-2.2 * dt);
      node.rotation.y += (AUTO_SPIN_Y + d.vx) * dt;
      node.rotation.x += (AUTO_SPIN_X + d.vy) * dt;
      node.rotation.x = THREE.MathUtils.clamp(node.rotation.x, -1.4, 1.4);
    }
  });

  return (
    <group position={[0, yOffset, 0]}>
      <mesh ref={mesh} geometry={geo} material={material} />
    </group>
  );
}

const IcosaSection = () => {
  const skip = new URLSearchParams(window.location.search).has("noloader");
  const [inView, setInView] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Pause the render loop while the section is off-screen (200px margin keeps
  // it warm just before it scrolls in).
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

  // ?noloader: same QA skip as the loader, headless/SwiftShader environments
  // crash on the WebGL canvas, which layout QA doesn't need.
  if (skip) return null;

  return (
    <div className="techstack" ref={wrapRef}>
      <h2> My Techstack</h2>

      <Canvas
        frameloop={inView ? "always" : "never"}
        gl={{ alpha: true, stencil: false, antialias: true }}
        camera={{ position: [0, 0, 9], fov: 35 }}
        onCreated={(state) => (state.gl.toneMappingExposure = 1.1)}
        className="tech-canvas"
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 6, 10]} intensity={1.2} />
        <directionalLight position={[-6, -4, -6]} intensity={0.4} />
        <FancyEffectsBoundary fallback={null}>
          <ProceduralEnv intensity={0.85} />
        </FancyEffectsBoundary>
        <Icosa radius={1.8} />
      </Canvas>
    </div>
  );
};

/* ────────────────────────────────────────────────────────────────────────
   THE BALL PIT — the shipped default, round two.
   18 glossy white balls in a weightless cluster, each wearing a
   billboarded sticker card that always faces the camera. Round one
   texture-mapped logos onto the spheres, so every spin wrapped a logo
   around the curvature and hid it mid-read; now the logo lives on a flat
   white card floating just off its ball's surface, screen-facing at every
   angle. Underneath, the tuned hand-rolled sim from commit 378cdfb is
   restored near-verbatim:
     - centripetal pull (12, 36, 12)/scale³ toward the origin
     - linear damp 0.55, pairwise bounce restitution 0.7
     - pointer as an overlap-based push (radius 2, 0.2 lerp), REPEL 40
     - scheduled stirs (3 balls every 2.5s) so the cluster never settles
     - near-zero spin; the card's random yaw is set once at spawn
   ──────────────────────────────────────────────────────────────────────── */

const PIT_TECHS: [name: string, label: string][] = [
  ["typescript", "TypeScript"],
  ["javascript", "JavaScript"],
  ["python", "Python"],
  ["php", "PHP"],
  ["react2", "React"],
  ["next2", "Next.js"],
  ["node2", "Node.js"],
  ["go", "Go"],
  ["bash", "Bash"],
  ["git", "Git"],
  ["css3", "CSS3"],
  ["github", "GitHub"],
];

// 12 unique logos + 6 repeats of the core techs = 18 balls.
const CORE_REPEATS = ["typescript", "javascript", "react2", "node2", "git", "css3"];

// Sim constants — the values tuned in the 378cdfb calm retune.
const PULL = new THREE.Vector3(12, 36, 12);
const POINTER_RADIUS = 2;
const REPEL = 40;
const WALL_Z = 6;
const DAMP = 0.55;
const BOUNCE = 0.7;
const JITTER = 3;
const STIR_PERIOD = 2.5;
const STIR_BALLS = 3;
const STIR_SPEED = 2;

type Ball = {
  tech: string;
  radius: number;
  invMass: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
};

const spread = THREE.MathUtils.randFloatSpread;

// Seeded once at module level, so remounts (HMR, section toggles) keep the
// same cluster instead of teleporting everything on re-entry.
const balls: Ball[] = [...PIT_TECHS.map(([t]) => t), ...CORE_REPEATS].map(
  (tech) => {
    const scale = [0.65, 0.75, 0.85, 1][Math.floor(Math.random() * 4)];
    return {
      tech,
      radius: scale,
      invMass: 1 / (scale * scale * scale),
      pos: new THREE.Vector3(
        spread(16),
        spread(12),
        spread(WALL_Z * 2)
      ),
      vel: new THREE.Vector3(spread(2), spread(2), spread(1)),
      spin: new THREE.Vector3(
        spread(0.08),
        spread(0.08),
        spread(0.08)
      ),
    };
  }
);

const sphereGeometry = new THREE.SphereGeometry(1, 36, 36);
// Pearl-white bodies carry the lighting; the identity lives on the sticker.
const ballMaterial = new THREE.MeshPhysicalMaterial({
  color: "#ffffff",
  metalness: 0.1,
  roughness: 0.18,
  clearcoat: 1,
  clearcoatRoughness: 0.12,
});

const STICKER_PX = 512;

/** One sticker card per tech: rounded white card, logo art centered, and a
    typed caption only for icon-only logos — the wordmark lockups already
    spell their name (see WORDMARK_LOGOS), so a caption would show it twice. */
function drawSticker(
  name: string,
  label: string,
  img: HTMLImageElement | null
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = STICKER_PX;
  const ctx = canvas.getContext("2d")!;
  const isWordmark = WORDMARK_LOGOS.has(name);

  // Rounded card, hand-rolled path (ctx.roundRect is newer than Safari 16).
  const R = 64;
  ctx.beginPath();
  ctx.moveTo(8 + R, 8);
  ctx.arcTo(STICKER_PX - 8, 8, STICKER_PX - 8, STICKER_PX - 8, R);
  ctx.arcTo(STICKER_PX - 8, STICKER_PX - 8, 8, STICKER_PX - 8, R);
  ctx.arcTo(8, STICKER_PX - 8, 8, 8, R);
  ctx.arcTo(8, 8, STICKER_PX - 8, 8, R);
  ctx.closePath();
  ctx.fillStyle = "#f5f7fb";
  ctx.fill();
  ctx.strokeStyle = "#dde4ee";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Logo art: wordmarks spread into the caption's space; icons stay square.
  const boxW = isWordmark ? 384 : 300;
  const boxH = isWordmark ? 250 : 300;
  const cy = isWordmark ? 252 : 226;
  if (img && img.naturalWidth > 0) {
    const fit = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
    const dw = img.naturalWidth * fit;
    const dh = img.naturalHeight * fit;
    ctx.drawImage(img, (STICKER_PX - dw) / 2, cy - dh / 2, dw, dh);
  }
  if (!isWordmark) {
    ctx.fillStyle = "#1e2836";
    ctx.font = "700 58px Geist, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, STICKER_PX / 2, 396, STICKER_PX - 96);
  }
  return canvas;
}

/** Loads the 12 logo webps once, then bakes one CanvasTexture per tech.
    A failed image still yields a caption card — the section never blanks. */
function useStickerTextures() {
  const [texes, setTexes] = useState<Map<string, THREE.CanvasTexture> | null>(
    null
  );

  useEffect(() => {
    let alive = true;
    const built = new Map<string, THREE.CanvasTexture>();
    const images = new Map<string, HTMLImageElement | null>();

    const finish = () => {
      if (!alive) return;
      for (const [name, label] of PIT_TECHS) {
        const tex = new THREE.CanvasTexture(
          drawSticker(name, label, images.get(name) ?? null)
        );
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        built.set(name, tex);
      }
      setTexes(built);
    };

    let pending = PIT_TECHS.length;
    const settle = (name: string, img: HTMLImageElement | null) => {
      images.set(name, img);
      if (--pending === 0) finish();
    };
    for (const [name] of PIT_TECHS) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => settle(name, img);
      img.onerror = () => settle(name, null);
      img.src = `/images/${name}.webp`;
    }
    return () => {
      alive = false;
      built.forEach((t) => t.dispose());
    };
  }, []);

  return texes;
}

/** One component owns the world: a single useFrame steps every ball, writes
    transforms into the mesh refs and slides each sticker along the camera
    axis on top of its ball. */
function Pit({ isActive }: { isActive: boolean }) {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const stickers = useRef<(THREE.Sprite | null)[]>([]);
  const texes = useStickerTextures();
  const stirTimer = useRef(0);

  const setRef = (index: number) => (node: THREE.Mesh | null) => {
    meshes.current[index] = node;
    if (node) {
      node.position.copy(balls[index].pos);
      // Upright with a random yaw, set once: with near-zero spin the logo
      // card never tilts away from a reader mid-look.
      node.rotation.set(0, Math.random() * Math.PI * 2, 0);
    }
  };

  useFrame(({ pointer, viewport, camera }, delta) => {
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

    // Stir on a schedule so the jammed cluster never fully settles; gated by
    // isActive so the paused canvas doesn't tick behind its back either.
    stirTimer.current += dt;
    if (stirTimer.current >= STIR_PERIOD) {
      stirTimer.current %= STIR_PERIOD;
      for (let k = 0; k < STIR_BALLS; k++) {
        const ball = balls[Math.floor(Math.random() * balls.length)];
        ball.vel.addScaledVector(
          scratchN.set(spread(2), spread(2), spread(2)).normalize(),
          STIR_SPEED * (0.6 + Math.random() * 0.4)
        );
      }
    }
    const wallX = Math.max(1, viewport.width / 2 - 0.5);
    const wallY = Math.max(1, viewport.height / 2 - 0.5);

    // Integration: anisotropic pull is component-wise, then pointer shove,
    // damping, keep-alive jitter, and the positional step.
    for (let i = 0; i < balls.length; i++) {
      const ball = balls[i];

      scratchA.copy(ball.pos).normalize();
      const pullScale = dt * ball.invMass;
      ball.vel.x -= scratchA.x * PULL.x * pullScale;
      ball.vel.y -= scratchA.y * PULL.y * pullScale;
      ball.vel.z -= scratchA.z * PULL.z * pullScale;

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
      ball.vel.addScaledVector(
        scratchN.set(spread(JITTER), spread(JITTER), spread(JITTER)),
        dt
      );
      ball.pos.addScaledVector(ball.vel, dt);
      ball.spin.multiplyScalar(spinDamp);
    }

    // Pairwise collisions: overlap resolved by inverse mass, bounce off the
    // contact normal.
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
        if (rel >= 0) continue;
        const impulse = (-(1 + BOUNCE) * rel) / invSum;
        a.vel.addScaledVector(scratchN, -impulse * a.invMass);
        b.vel.addScaledVector(scratchN, impulse * b.invMass);
      }
    }

    // Commit: wall reflections at the visible bounds, then transforms and
    // the sticker ride (just off the sphere along the camera axis; the
    // Sprite's own billboarding keeps the card screen-facing).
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

      const card = stickers.current[i];
      if (card) {
        toCam.copy(camera.position).sub(ball.pos).normalize();
        card.position.copy(ball.pos).addScaledVector(toCam, ball.radius + 0.04);
      }
    }
  });

  return (
    <>
      {balls.map((_, i) => (
        <mesh
          key={i}
          ref={setRef(i)}
          geometry={sphereGeometry}
          material={ballMaterial}
          castShadow
        />
      ))}
      {texes &&
        balls.map((ball, i) => (
          <sprite
            key={`s${i}`}
            ref={(node: THREE.Sprite | null) => {
              stickers.current[i] = node;
            }}
            scale={[ball.radius * 2.3, ball.radius * 2.3, 1]}
          >
            <spriteMaterial
              map={texes.get(ball.tech)!}
              transparent
              depthWrite={false}
            />
          </sprite>
        ))}
    </>
  );
}

const pointerPos = new THREE.Vector3(100, 100, 100);
const scratchA = new THREE.Vector3();
const scratchN = new THREE.Vector3();
const toCam = new THREE.Vector3();

const BallPitSection = () => {
  const skip = new URLSearchParams(window.location.search).has("noloader");
  const [isActive, setIsActive] = useState(false);
  const [inView, setInView] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Pause the render loop (and with it the physics step) while the section
  // is off-screen; a 200px margin keeps it warm just before it scrolls in.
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

  // Wake the cluster once the Work section reaches the viewport midpoint
  // (rect.top only shrinks as you scroll deeper) — the same gate as round
  // one, purely viewport-relative.
  useEffect(() => {
    const wake = () => {
      const section = document.getElementById("work");
      if (!section) return;
      setIsActive(
        section.getBoundingClientRect().top < window.innerHeight / 2
      );
    };
    window.addEventListener("scroll", wake);
    window.addEventListener("resize", wake);
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  // ?noloader: same QA skip as the loader, headless/SwiftShader environments
  // crash on the WebGL canvas, which layout QA doesn't need.
  if (skip) return null;

  return (
    <div className="techstack" ref={wrapRef}>
      <h2> My Techstack</h2>

      <Canvas
        shadows
        frameloop={inView ? "always" : "never"}
        gl={{ alpha: true, stencil: false, antialias: true }}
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
          <ProceduralEnv intensity={0.5} />
        </FancyEffectsBoundary>
        <Pit isActive={isActive} />
      </Canvas>
    </div>
  );
};

/**
 * Section dispatcher. The ball pit (sticker-card logos) is the shipped
 * default; the Yard rides along for game-dev-Olly behind ?yard, the white
 * icosahedron stays reviewable behind ?icosa, and ?noloader kills all
 * three with the same headless/SwiftShader guard as the loader.
 */
const TechStack = () => {
  if (new URLSearchParams(window.location.search).has("noloader")) return null;

  const params = new URLSearchParams(window.location.search);
  if (params.has("yard")) return <TechWorld />;
  if (params.has("icosa")) return <IcosaSection />;
  return <BallPitSection />;
};

export default TechStack;
