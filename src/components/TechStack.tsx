import * as THREE from "three";
import { useRef, useState, useEffect, useMemo, Component, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import TechWorld from "./TechWorld";

/**
 * The tech section ships three looks:
 *
 *   - TechBento (default): a static bento grid of logo tiles in
 *     src/components/TechBento.tsx — pure markup + CSS, mounted directly by
 *     MainContainer, so the (heavy) module you're reading loads only when a
 *     3D flag is present.
 *   - IcosaSection (?icosa): a white icosahedron whose 20 triangular faces
 *     carry the stack logos. All faces
 *     share ONE runtime-painted texture atlas (no logo downloads beyond the webp
 *     files the static grids use, no HDR, no physics runtime):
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
    original. Names map to /images/<name>.webp, same files the bento grid uses. */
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

  // Load the same webp files the bento grid uses, paint the atlas once, and
  // swap the map in. Until then the facet mesh renders pure white.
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

/**
 * Section dispatcher — the 3D flag variants ONLY. The default tech section
 * is the bento grid (TechBento), mounted straight from MainContainer, so
 * regular visitors never download this chunk at all. ?yard brings back the
 * playable Yard, ?icosa the white icosahedron; ?noloader kills everything,
 * same headless/SwiftShader guard as the loader.
 */
const TechStack = () => {
  if (new URLSearchParams(window.location.search).has("noloader")) return null;

  const params = new URLSearchParams(window.location.search);
  if (params.has("yard")) return <TechWorld />;
  if (params.has("icosa")) return <IcosaSection />;
  return null;
};

export default TechStack;
