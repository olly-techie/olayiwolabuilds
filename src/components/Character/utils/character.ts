import * as THREE from "three";
import { DRACOLoader, GLTF, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";

/**
 * Character model. Self-hosted so it works regardless of third-party CDNs
 * (Ready Player Me's models.readyplayer.me is currently NXDOMAIN).
 *
 * Options in public/models/:
 *  - "xbot.glb"     → friendly robot; clips: idle, agree, headShake, run, walk
 *  - "soldier.glb"  → low-poly human; clips: Idle, Walk, Run, TPose
 *
 * Or drop in your own humanoid (e.g. from Mixamo — needs the rig in T-pose,
 * or a Ready Player Me avatar GLB when their CDN is back). The loader
 * auto-measures and re-scales any rig, so no manual sizing needed.
 */
const MODEL = "xbot"; // "xbot" | "soldier"
const AVATAR_URL = `/models/${MODEL}.glb`;

// Plain URL used as a fallback if the optimized request fails.
const BASE_URL = `/models/${MODEL}.glb`;

// Desired height of the character in scene units. The camera sits at
// y 13.1 / z 24.7 with a narrow FOV (~14.5°), so the visible vertical band
// is roughly y 10–16 — the character is framed inside that band.
const TARGET_HEIGHT = 6.5;
const CAMERA_Y = 13.1;

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  loader.setDRACOLoader(dracoLoader);

  /** Try the optimized URL; fall back to the plain one if it errors. */
  const loadGLTF = (url: string) =>
    new Promise<GLTF>((resolve, reject) => {
      loader.load(
        url,
        (gltf) => resolve(gltf),
        undefined,
        (error) => reject(error)
      );
    });

  const loadCharacter = () => {
    // Try the optimized URL, fall back to the plain one if it errors.
    return loadGLTF(AVATAR_URL)
      .catch((err) => {
        console.warn("Optimized avatar URL failed, retrying plain URL", err);
        return loadGLTF(BASE_URL);
      })
      .catch((error) => {
        console.error("Error loading GLTF model:", error);
        return null;
      })
      .then(async (gltf) => {
        if (!gltf) return null;
        const character = gltf.scene;
        await renderer.compileAsync(character, camera, scene);

        // Normalize the avatar into the scene's coordinate system, centered
        // in the camera's view band (standing on y = 0 sits below it).
        const bbox = new THREE.Box3().setFromObject(character);
        const height = Math.max(bbox.max.y - bbox.min.y, 0.001);
        const scale = TARGET_HEIGHT / height;
        character.scale.setScalar(scale);
        character.position.y =
          CAMERA_Y - (height * scale) / 2 - bbox.min.y * scale;

        character.traverse((child: any) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            child.frustumCulled = true;
          }
        });

        scene.add(character);
        setCharTimeline(character, camera);
        setAllTimeline();
        dracoLoader.dispose();
        return gltf;
      });
  };

  return { loadCharacter };
};

export default setCharacter;
