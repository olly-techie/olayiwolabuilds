import * as THREE from "three";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { projects } from "../data/projects";
import { WORDMARK_LOGOS } from "../data/site";
import "./styles/TechWorld.css";

/**
 * "The Yard" — the shipped tech section (v2): a Bruno-Simon-style playable
 * yard. A small kart drives between 12 station kiosks, each carrying a stack
 * logo; driving up (or tapping on touch) opens that tech's panel with the
 * Work projects built on it, deep-linking into #work/<slug> case studies.
 *
 * - Kinematic kart math in one useFrame; no physics engine, no extra deps.
 * - Keyboard engages only while the wheel is held; Esc hops out; scrolling
 *   away releases. Touch devices drive with the on-screen pad (coarse
 *   pointers only), tap a kiosk to glide there, pan-y keeps page scroll.
 * - Audio is synthesized in WebAudio (engine drone, station chime, bump
 *   thud) — no sound files, and it only starts once the visitor drives.
 */

/* ── Station content ─────────────────────────────────────────────────── */

type Stop = {
  label: string;
  blurb: string;
  chips: { slug: string; label: string }[];
  note?: string;
};

const chip = (slug: string) => {
  const p = projects.find((x) => x.slug === slug)!;
  return { slug, label: p.title };
};

const STOPS: Record<string, Stop> = {
  typescript: {
    label: "TypeScript",
    blurb:
      "This portfolio is TypeScript end to end — including the three.js yard you're driving through. Types carry the architecture so refactors stay boring.",
    chips: [],
    note: "See the Work section for what it's carrying.",
  },
  javascript: {
    label: "JavaScript",
    blurb:
      "The reliable glue: drag-and-drop pages, analytics, and dashboards that ship in days.",
    chips: [chip("lanshare"), chip("vibe-checker")],
  },
  python: {
    label: "Python",
    blurb:
      "Scripting that ships — a terminal that sings, plus the daily-job glue scripts.",
    chips: [chip("lyrics-tui")],
  },
  php: {
    label: "PHP",
    blurb:
      "The CGI-era workhorse, still the fast honest answer for a small web backend.",
    chips: [chip("vibe-checker")],
  },
  react2: {
    label: "React",
    blurb:
      "Component thinking, hooks everywhere — the same habits scale from a score dashboard to the WebGL yard under your wheels.",
    chips: [chip("vibe-checker")],
    note: "This portfolio is React + three.js, Vite-built.",
  },
  next2: {
    label: "Next.js",
    blurb:
      "App-router React for pages that need a server behind them — routing and caching in one move.",
    chips: [],
    note: "Currently on internal builds; nothing case-study ready in Work yet.",
  },
  node2: {
    label: "Node.js",
    blurb:
      "One-command servers other devices use over the local network, with zero accounts.",
    chips: [chip("lanshare")],
  },
  go: {
    label: "Go",
    blurb:
      "Where Node is overkill: static binaries and boring reliability for the services layer.",
    chips: [],
    note: "No showcase in Work yet — it lives in deployed services and tooling.",
  },
  bash: {
    label: "Bash",
    blurb:
      "Deployment scripts, backups, and one-command glue — plain Bash, own your toolchain.",
    chips: [chip("syncro")],
  },
  git: {
    label: "Git",
    blurb:
      "Branch-first repos with real history; releases and rollbacks are one tag away.",
    chips: [chip("lanshare"), chip("lyrics-tui"), chip("syncro"), chip("kayla")],
  },
  css3: {
    label: "CSS 3",
    blurb:
      "Layout and motion. This page is hand-rolled modern CSS — and the yard's whole surface under your wheels.",
    chips: [chip("vibe-checker")],
  },
  github: {
    label: "GitHub",
    blurb: "Every repo above, public where it can be.",
    chips: [chip("lanshare"), chip("lyrics-tui"), chip("syncro"), chip("kayla")],
  },
};

/* ── Layout ──────────────────────────────────────────────────────────── */

const YARD = 26; // ground half-size
const RING = 13.5; // station ring average radius
const STATION_IMAGES = [
  "typescript", "javascript", "python", "php", "react2", "next2",
  "node2", "go", "bash", "git", "css3", "github",
];
const ACCENT = "#5eead4";

type StationXZ = { x: number; z: number };

/** Alternating radii + steady spacing: not a carousel, still a readable ring. */
const stations: StationXZ[] = STATION_IMAGES.map((_, i) => {
  const angle = (i / STATION_IMAGES.length) * Math.PI * 2 + 0.22;
  const radius = RING + (i % 2 ? 2.2 : -2.2);
  return { x: Math.sin(angle) * radius, z: Math.cos(angle) * radius };
});

/* ── Station sprite: logo + name on one canvas ───────────────────────── */

const STATION_W = 512;
const STATION_H = 700;
const SPRITE_Y = 5.0; // clears the kiosk signboard

function drawStation(name: string, img: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = STATION_W;
  canvas.height = STATION_H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0a0e17";
  ctx.fillRect(0, 0, STATION_W, STATION_H);

  // Wordmark logos carry their own name in the art — no second caption, and
  // they get the freed vertical space back.
  const isWordmark = WORDMARK_LOGOS.has(name);
  const box = isWordmark ? 400 : 340;
  const fit = Math.min(box / img.naturalWidth, box / img.naturalHeight);
  const dw = img.naturalWidth * fit;
  const dh = img.naturalHeight * fit;
  ctx.drawImage(
    img,
    (STATION_W - dw) / 2,
    (STATION_H / 2 - dh) / 2 + (isWordmark ? 0 : 24),
    dw,
    dh
  );

  if (!isWordmark) {
    const label = STOPS[name]?.label ?? name;
    ctx.fillStyle = "#eae5ec";
    ctx.font = "700 60px Geist, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, STATION_W / 2, STATION_H * 0.76, STATION_W - 40);
  }
  return canvas;
}

/* ── Scene: kart + approach + camera step in one frame loop ──────────── */

const ACCEL = 9;
const MAX_SPEED = 7.5;
const REVERSE_TOP = -3.5;
const STEER_RATE = 1.9; // rad/s at full speed
const STATION_RADIUS = 1.7;
const APPROACH_DIST = 4.6;

type Keys = { up: boolean; down: boolean; left: boolean; right: boolean; boost: boolean };

const scratchD = new THREE.Vector3();
const scratchL = new THREE.Vector3();

/* WebAudio, all synthesized: engine drone tracks speed, a two-note chime on
   approach, a thud on station bumps. Created lazily on first drive (user
   gesture unlocks the context); closed on unmount. */
type Engine = {
  ctx: AudioContext;
  osc: OscillatorNode;
  filter: BiquadFilterNode;
  gain: GainNode;
};

function makeEngine(): Engine | null {
  try {
    const AC =
      window.AudioContext ??
      (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 40;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    return { ctx, osc, filter, gain };
  } catch {
    return null;
  }
}

function blip(
  engine: Engine | null,
  freq: number,
  when: number,
  dur: number,
  vol: number
) {
  if (!engine) return;
  const { ctx } = engine;
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.value = freq;
  const g = ctx.createGain();
  const t0 = ctx.currentTime + when;
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur);
}

function WorldScene({
  driving,
  focus,
  active,
  muted,
  onNear,
  onPick,
  keys,
}: {
  driving: boolean;
  focus: number | null;
  /** the station the panel is currently showing (focus ?? near while driving) */
  active: number | null;
  muted: boolean;
  onNear: (i: number | null) => void;
  onPick: (i: number) => void;
  keys: MutableRefObject<Keys>;
}) {
  const car = useRef<THREE.Group>(null);
  const spriteRefs = useRef<(THREE.Sprite | null)[]>([]);
  const ring = useRef<THREE.Mesh>(null);
  const camera = useThree((s) => s.camera);
  const clock = useRef(0);
  const pos = useRef(new THREE.Vector3(0, 0, 6));
  const heading = useRef(Math.PI); // facing the ring from the spawn pad
  const speed = useRef(0);
  const drivingRef = useRef(driving);
  const near = useRef<number | null>(null);
  const camLook = useRef(new THREE.Vector3(0, 1.4, 0));
  const engine = useRef<Engine | null>(null);
  const lastBump = useRef(0);

  useEffect(() => {
    drivingRef.current = driving;
    if (driving) {
      if (!engine.current) engine.current = makeEngine();
      engine.current?.ctx.resume().catch(() => {});
    } else {
      keys.current = { up: false, down: false, left: false, right: false, boost: false };
      if (near.current !== null) {
        near.current = null;
        onNear(null);
      }
    }
  }, [driving, keys, onNear]);

  useEffect(
    () => () => {
      engine.current?.osc.stop();
      engine.current?.ctx.close().catch(() => {});
      engine.current = null;
    },
    []
  );

  // Keyboard engages only while driving (arrows deliberately stop scrolling
  // the page: the kart is the scroll). Esc hops out via a custom event so
  // the DOM layer owns the mode state in one place.
  useEffect(() => {
    const apply = (e: KeyboardEvent, down: boolean) => {
      switch (e.code) {
        case "ArrowUp": case "KeyW": keys.current.up = down; break;
        case "ArrowDown": case "KeyS": keys.current.down = down; break;
        case "ArrowLeft": case "KeyA": keys.current.left = down; break;
        case "ArrowRight": case "KeyD": keys.current.right = down; break;
        case "ShiftLeft": case "ShiftRight": keys.current.boost = down; break;
        default: return;
      }
      e.preventDefault();
    };
    const kd = (e: KeyboardEvent) => {
      if (!drivingRef.current) return;
      if (e.code === "Escape") window.dispatchEvent(new CustomEvent("techworld:exit"));
      else apply(e, true);
    };
    const ku = (e: KeyboardEvent) => {
      if (drivingRef.current) apply(e, false);
    };
    const drop = () =>
      (keys.current = { up: false, down: false, left: false, right: false, boost: false });
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    window.addEventListener("blur", drop);
    return () => {
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", drop);
    };
  }, [keys]);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    clock.current += dt;
    const t = clock.current;

    /* Kart kinematics */
    if (drivingRef.current) {
      const k = keys.current;
      const boosted = k.boost;
      const accel = boosted ? 14 : ACCEL;
      const top = boosted ? 10.5 : MAX_SPEED;
      const throttle = (k.up ? 1 : 0) - (k.down ? 1 : 0);
      const steer = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      if (throttle > 0) speed.current += accel * dt;
      else if (throttle < 0)
        speed.current = Math.max(REVERSE_TOP, speed.current - accel * dt);
      else speed.current *= Math.exp(-2.2 * dt);
      // Boost released while still fast: bleed back down instead of a clamp.
      if (Math.abs(speed.current) > top) speed.current *= Math.exp(-1.4 * dt);
      speed.current = THREE.MathUtils.clamp(speed.current, REVERSE_TOP, top);

      // Facing +Z (h=0), screen-right is -X. heading +ε tilts forward toward
      // +X = screen-left, so steering right must DECREASE heading. (v.1 got
      // this backwards — press right, kart went left.)
      const turn =
        -steer *
        STEER_RATE *
        dt *
        Math.min(1, Math.abs(speed.current) / 5) *
        Math.sign(speed.current);
      heading.current += turn;
      const fx = Math.sin(heading.current);
      const fz = Math.cos(heading.current);
      pos.current.x += fx * speed.current * dt;
      pos.current.z += fz * speed.current * dt;

      // Station colliders: soft bump + speed bleed + a thud.
      for (const st of stations) {
        const dx = pos.current.x - st.x;
        const dz = pos.current.z - st.z;
        const d = Math.hypot(dx, dz);
        const min = STATION_RADIUS + 1;
        if (d < min && d > 0.001) {
          pos.current.x += (dx / d) * (min - d);
          pos.current.z += (dz / d) * (min - d);
          if (
            Math.abs(speed.current) > 1.5 &&
            t - lastBump.current > 0.35 &&
            !muted
          ) {
            lastBump.current = t;
            blip(engine.current, 85, 0, 0.14, 0.06);
          }
          speed.current *= 0.35;
        }
      }
      // Yard bounds.
      for (const axis of ["x", "z"] as const) {
        if (Math.abs(pos.current[axis]) > YARD - 3) {
          pos.current[axis] = THREE.MathUtils.clamp(
            pos.current[axis],
            -(YARD - 3),
            YARD - 3
          );
          speed.current *= 0.4;
        }
      }

      /* Approach: nearest station within reach opens its panel. */
      let best: number | null = null;
      let bestD = APPROACH_DIST;
      stations.forEach((st, i) => {
        const d = Math.hypot(pos.current.x - st.x, pos.current.z - st.z);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      if (best !== near.current) {
        near.current = best;
        if (best != null && !muted) {
          blip(engine.current, 880, 0, 0.18, 0.045);
          blip(engine.current, 1318, 0.09, 0.3, 0.04);
        }
        onNear(best);
      }

      // Soft auto-brake once inside the kiosk radius (v3): panels read best
      // at a stop; any throttle overrides so leaving stays fluid.
      if (best != null && throttle <= 0) speed.current *= Math.exp(-3.2 * dt);
    }

    /* Kart transforms */
    if (car.current) {
      car.current.position.copy(pos.current);
      const k = keys.current;
      const steer = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      car.current.rotation.set(
        Math.abs(speed.current) * 0.006,
        heading.current,
        steer * 0.05 // lean into the turn (positive z = lean toward kart's right)
      );
      const w = speed.current * dt * 3.5;
      car.current.children.forEach((child) => {
        if (child.userData.wheel) child.rotation.x += w;
      });
    }

    /* Engine audio tracks speed (mute = silent, no blips elsewhere) */
    const eng = engine.current;
    if (eng && eng.ctx.state !== "closed") {
      const abs = Math.abs(speed.current);
      const target = drivingRef.current && !muted ? 0.03 + abs * 0.006 : 0;
      eng.gain.gain.setTargetAtTime(target, eng.ctx.currentTime, 0.1);
      eng.osc.frequency.setTargetAtTime(38 + abs * 9, eng.ctx.currentTime, 0.05);
      eng.filter.frequency.setTargetAtTime(150 + abs * 40, eng.ctx.currentTime, 0.1);
    }

    /* Camera: chase while driving, glide to focus, slow tour orbit otherwise */
    if (drivingRef.current) {
      const fx = Math.sin(heading.current);
      const fz = Math.cos(heading.current);
      scratchD.set(pos.current.x - fx * 7.2, 3.1, pos.current.z - fz * 7.2);
      scratchL.set(pos.current.x + fx * 2, 0.9, pos.current.z + fz * 2);
    } else if (focus != null) {
      const st = stations[focus];
      scratchD.set(st.x * 1.24 + 3.4, 3.1, st.z * 1.24 + 3.4);
      scratchL.set(st.x, 3.0, st.z);
    } else {
      const a = t * 0.065 + Math.PI * 0.25;
      scratchD.set(Math.sin(a) * 16.5, 6.2, Math.cos(a) * 16.5);
      scratchL.set(0, 1.6, 0);
    }
    const s = 1 - Math.exp(-3.6 * dt);
    camera.position.lerp(scratchD, s);
    camLook.current.lerp(scratchL, s);
    camera.lookAt(camLook.current);

    /* Boost FOV kick: subtle widen while boosting, back to base otherwise */
    const cam = camera as THREE.PerspectiveCamera;
    const targetFov = drivingRef.current && keys.current.boost ? 49 : 42;
    if (Math.abs(cam.fov - targetFov) > 0.05) {
      cam.fov += (targetFov - cam.fov) * Math.min(1, 5 * dt);
      cam.updateProjectionMatrix();
    }

    /* Floating name sprites bob gently */
    spriteRefs.current.forEach((sp, i) => {
      if (sp) sp.position.y = SPRITE_Y + Math.sin(t * 1.2 + i * 1.7) * 0.12;
    });

    /* Pulse ring over the live station */
    if (ring.current) {
      const idx = focus ?? near.current;
      if (idx != null) {
        ring.current.visible = true;
        ring.current.position.set(stations[idx].x, 0.02, stations[idx].z);
        ring.current.scale.setScalar(1.9 + Math.sin(t * 3.2) * 0.08);
      } else {
        ring.current.visible = false;
      }
    }
  });

  return (
    <>
      {stations.map((st, i) => (
        <StationGroup
          key={i}
          index={i}
          pos={st}
          spriteRefs={spriteRefs}
          onPick={onPick}
        />
      ))}

      {/* kart: nose at +Z; rotation.y = heading maps +Z to (sin, cos) */}
      <group ref={car}>
        <mesh position={[0, 0.62, 0]} castShadow>
          <boxGeometry args={[1.7, 0.55, 2.6]} />
          <meshStandardMaterial color="#f2f4f8" roughness={0.45} metalness={0.1} />
        </mesh>
        <mesh position={[0, 1.02, -0.25]} castShadow>
          <boxGeometry args={[1.25, 0.5, 1.05]} />
          <meshStandardMaterial color="#151b26" roughness={0.2} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.72, 1.31]}>
          <boxGeometry args={[1.4, 0.18, 0.06]} />
          <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={1.6} />
        </mesh>
        {([[0.62, 0.95], [-0.62, 0.95], [0.62, -0.85], [-0.62, -0.85]] as const).map(
          ([x, z], i) => (
            <mesh
              key={i}
              userData={{ wheel: true }}
              position={[x, 0.3, z]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.3, 0.3, 0.22, 18]} />
              <meshStandardMaterial color="#141920" roughness={0.8} />
            </mesh>
          )
        )}
      </group>

      {/* live-station pulse ring */}
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.88, 1.14, 40]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={0.85} />
      </mesh>

      {/* v3: the live kiosk's Work projects orbit in 3D, click-through to
          their case studies */}
      {active != null && (() => {
        const stop = STOPS[STATION_IMAGES[active]];
        return stop.chips.length > 0 ? (
          <Showcase
            key={active}
            station={stations[active]}
            slugs={stop.chips.map((c) => c.slug)}
          />
        ) : null;
      })()}
    </>
  );
}

function StationGroup({
  index,
  pos,
  spriteRefs,
  onPick,
}: {
  index: number;
  pos: StationXZ;
  spriteRefs: MutableRefObject<(THREE.Sprite | null)[]>;
  onPick: (i: number) => void;
}) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  // One canvas per station (logo + name), drawn once the webp arrives.
  useEffect(() => {
    let alive = true;
    const name = STATION_IMAGES[index];
    const img = new Image();
    img.decoding = "async";
    img.src = `/images/${name}.webp`;
    img.onload = () => {
      if (!alive) return;
      const tex = new THREE.CanvasTexture(drawStation(name, img));
      tex.colorSpace = THREE.SRGBColorSpace;
      setTexture(tex);
    };
    return () => {
      alive = false;
      setTexture((prev) => {
        prev?.dispose();
        return null;
      });
    };
  }, [index]);

  // Kiosk: pedestal + signboard facing the yard center so the skyline reads
  // from the tour orbit.
  const angle = Math.atan2(pos.x, pos.z);
  const awayX = Math.sin(angle);
  const awayZ = Math.cos(angle);
  const boardX = pos.x + awayX * 2.05;
  const boardZ = pos.z + awayZ * 2.05;

  const sprite = texture ? (
    <sprite
      ref={(node: THREE.Sprite | null) => {
        spriteRefs.current[index] = node;
      }}
      position={[0, SPRITE_Y, 0]}
      scale={[2.0, (STATION_H / STATION_W) * 2.0, 2.0]}
    >
      <spriteMaterial map={texture} transparent />
    </sprite>
  ) : null;

  return (
    <group
      position={[pos.x, 0, pos.z]}
      onPointerDown={(e) => {
        e.stopPropagation();
        onPick(index);
      }}
    >
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.15, 1.45, 1.6, 26]} />
        <meshStandardMaterial color="#e9ecf1" roughness={0.5} metalness={0.05} />
      </mesh>
      <mesh position={[0, 1.612, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.15, 26]} />
        <meshStandardMaterial
          color={ACCENT}
          emissive={ACCENT}
          emissiveIntensity={0.35}
          roughness={0.6}
        />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.9, 2.15, 40]} />
        <meshBasicMaterial color="#263342" transparent opacity={0.5} />
      </mesh>

      {/* signboard: white panel grounded with trim strips, facing the yard */}
      <group position={[boardX - pos.x, 0, boardZ - pos.z]} rotation={[0, angle + Math.PI, 0]}>
        <mesh position={[0, 1.5, 0]} castShadow>
          <boxGeometry args={[3.1, 3.0, 0.16]} />
          <meshStandardMaterial color="#f1f3f7" roughness={0.5} metalness={0.05} />
        </mesh>
        <mesh position={[0, 3.06, 0]}>
          <boxGeometry args={[3.25, 0.14, 0.22]} />
          <meshStandardMaterial color={ACCENT} emissive={ACCENT} emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[3.25, 0.14, 0.22]} />
          <meshStandardMaterial color="#263342" roughness={0.6} />
        </mesh>
      </group>

      {sprite}
    </group>
  );
}

/* ── Kiosk showcase: the active kiosk's Work projects orbit in 3D ─────── */

const texCache = new Map<string, THREE.Texture>();

function useProjectTex(slug: string) {
  const [tex, setTex] = useState<THREE.Texture | null>(
    () => texCache.get(slug) ?? null
  );

  useEffect(() => {
    const cached = texCache.get(slug);
    if (cached) {
      setTex(cached);
      return;
    }
    let alive = true;
    const img = new Image();
    img.decoding = "async";
    img.src = `/images/${slug}.webp`; // project showcase images share this scheme
    img.onload = () => {
      if (!alive) return;
      const t = new THREE.CanvasTexture(img);
      t.colorSpace = THREE.SRGBColorSpace;
      texCache.set(slug, t);
      setTex(t);
    };
    return () => {
      alive = false;
    };
  }, [slug]);

  return tex;
}

function ShowcasePlane({ slug }: { slug: string }) {
  const tex = useProjectTex(slug);
  const plane = useRef<THREE.Mesh>(null);

  // Billboard toward the camera + pointer cursor while hoverable.
  useFrame(({ camera }) => {
    plane.current?.lookAt(camera.position);
  });
  return (
    <mesh
      ref={plane}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
      onClick={(e) => {
        e.stopPropagation();
        window.location.hash = `#work/${slug}`;
      }}
    >
      <planeGeometry args={[1.9, 1.2]} />
      {tex ? (
        <meshBasicMaterial map={tex} toneMapped={false} />
      ) : (
        <meshBasicMaterial color="#121a26" />
      )}
    </mesh>
  );
}

function Showcase({
  station,
  slugs,
}: {
  station: StationXZ;
  slugs: string[];
}) {
  const group = useRef<THREE.Group>(null);

  // Entrance pop + slow orbit; children billboard themselves each frame.
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const t = ((g.userData.t as number) ?? 0) + Math.min(0.1, delta);
    g.userData.t = t;
    const enter = Math.min(1, t / 0.45);
    g.scale.setScalar(0.25 + 0.75 * (1 - Math.pow(1 - enter, 3)));
    g.rotation.y = t * 0.45;
  });

  return (
    <group ref={group} position={[station.x, 3.5, station.z]}>
      {slugs.map((slug, i) => (
        <group
          key={slug}
          position={[
            Math.sin((i / slugs.length) * Math.PI * 2) * 3.0,
            0,
            Math.cos((i / slugs.length) * Math.PI * 2) * 3.0,
          ]}
        >
          <ShowcasePlane slug={slug} />
        </group>
      ))}
    </group>
  );
}

/* ── Ground: canvas-grid plane ───────────────────────────────────────── */

function Ground() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#0d1421";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#1b2430";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 254, 254);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 10);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[YARD * 2, YARD * 2]} />
      <meshStandardMaterial map={texture} roughness={0.95} metalness={0} />
    </mesh>
  );
}

/* ── Section: canvas + HUD + D-pad + mode wiring ─────────────────────── */

const AUDIO_KEY = "olly-yard-audio";

const TechWorld = () => {
  const [inView, setInView] = useState(false);
  const [driving, setDriving] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [near, setNear] = useState<number | null>(null);
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUDIO_KEY) === "off";
    } catch {
      return false;
    }
  });
  const wrapRef = useRef<HTMLDivElement>(null);
  const keys = useRef<Keys>({ up: false, down: false, left: false, right: false, boost: false });

  const coarse = useMemo(
    () => window.matchMedia("(pointer: coarse)").matches,
    []
  );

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

  // Leaving the section releases the wheel + focus.
  useEffect(() => {
    if (inView) return;
    setDriving(false);
    setFocus(null);
  }, [inView]);

  useEffect(() => {
    const exit = () => {
      setDriving(false);
      setFocus(null);
    };
    window.addEventListener("techworld:exit", exit);
    return () => window.removeEventListener("techworld:exit", exit);
  }, []);

  const toggleSound = () => {
    setMuted((m) => {
      const next = !m;
      try {
        localStorage.setItem(AUDIO_KEY, next ? "off" : "on");
      } catch {
        /* storage disabled: setting stays session-only */
      }
      return next;
    });
  };

  const active = focus ?? (driving ? near : null);
  const stop = active != null ? STOPS[STATION_IMAGES[active]] : null;

  const hold = (key: keyof Keys, down: boolean) =>
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      keys.current[key] = down;
    };

  return (
    <div className="techstack techworld-wrap" ref={wrapRef}>
      <h2> My Techstack</h2>

      <Canvas
        shadows
        frameloop={inView ? "always" : "never"}
        gl={{ alpha: true, stencil: false, antialias: true }}
        dpr={[1, 1.75]}
        camera={{ position: [0, 6.4, 15.5], fov: 42, far: 120 }}
        onPointerMissed={() => {
          if (!coarse) setDriving(true);
        }}
        className="tech-canvas"
      >
        <fog attach="fog" args={["#0a0e17", 26, 72]} />
        <hemisphereLight args={["#cfe0f5", "#141a26", 0.55]} />
        <ambientLight intensity={0.25} />
        <directionalLight
          position={[12, 16, 8]}
          intensity={1.15}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <Ground />
        <WorldScene
          driving={driving}
          focus={focus}
          active={active}
          muted={muted}
          onNear={setNear}
          onPick={setFocus}
          keys={keys}
        />
      </Canvas>

      <div className={`tech-hint${driving ? " is-driving" : ""}`}>
        {coarse
          ? driving
            ? "Hold the pad to drive · ⚡ boosts · tap a station to read it"
            : "Tap a station to look it over — or hit Drive"
          : driving
            ? "WASD / arrows · Shift boosts · Esc hops out"
            : "Click the yard to take the wheel — or click a station"}
      </div>

      <button
        type="button"
        className={`tech-sound${muted ? " is-off" : ""}`}
        aria-label={muted ? "Turn yard audio on" : "Turn yard audio off"}
        onClick={toggleSound}
      >
        {muted ? "🔇" : "🔊"}
      </button>
      <button
        type="button"
        className={`tech-drive${coarse ? (driving ? " tech-hop" : " tech-drive-top") : ""}`}
        onClick={() => setDriving((d) => !d)}
      >
        {driving ? "Hop out" : "Drive"}
      </button>

      {coarse && driving && (
        <div className="tech-pad">
          <div className="tech-pad-steer">
            <button
              type="button"
              aria-label="Steer left"
              onPointerDown={hold("left", true)}
              onPointerUp={hold("left", false)}
              onPointerCancel={hold("left", false)}
              onPointerLeave={hold("left", false)}
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="Steer right"
              onPointerDown={hold("right", true)}
              onPointerUp={hold("right", false)}
              onPointerCancel={hold("right", false)}
              onPointerLeave={hold("right", false)}
            >
              ▶
            </button>
          </div>
          <div className="tech-pad-gas">
            <button
              type="button"
              aria-label="Drive forward"
              onPointerDown={hold("up", true)}
              onPointerUp={hold("up", false)}
              onPointerCancel={hold("up", false)}
              onPointerLeave={hold("up", false)}
            >
              ▲
            </button>
            <button
              type="button"
              aria-label="Boost"
              className="tech-pad-boost"
              onPointerDown={hold("boost", true)}
              onPointerUp={hold("boost", false)}
              onPointerCancel={hold("boost", false)}
              onPointerLeave={hold("boost", false)}
            >
              ⚡
            </button>
            <button
              type="button"
              aria-label="Reverse"
              onPointerDown={hold("down", true)}
              onPointerUp={hold("down", false)}
              onPointerCancel={hold("down", false)}
              onPointerLeave={hold("down", false)}
            >
              ▼
            </button>
          </div>
        </div>
      )}

      {stop && (
        <aside className="tech-panel" key={stop.label}>
          <button
            type="button"
            className="tech-panel-close"
            aria-label="Close panel"
            onClick={() => setFocus(null)}
          >
            ×
          </button>
          <h3>{stop.label}</h3>
          <p>{stop.blurb}</p>
          {stop.chips.length > 0 && (
            <ul className="tech-chips">
              {stop.chips.map((c) => (
                <li key={c.slug}>
                  <a href={`#work/${c.slug}`}>{c.label}</a>
                </li>
              ))}
            </ul>
          )}
          {stop.note && <span className="tech-note">{stop.note}</span>}
        </aside>
      )}
    </div>
  );
};

export default TechWorld;
