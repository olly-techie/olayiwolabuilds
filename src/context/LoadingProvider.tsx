import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Loading, { setProgress } from "../components/Loading";
import { isLiteMode } from "../utils/lite";

interface LoadingType {
  isLoading: boolean;
  setIsLoading: (state: boolean) => void;
  setLoading: (percent: number) => void;
}

export const LoadingContext = createContext<LoadingType | null>(null);

export const LoadingProvider = ({ children }: PropsWithChildren) => {
  // ?noloader skips the loader (dev/QA affordance; avoids the artificial
  // ramp when you only want to inspect the page). Lite mode skips it too: a
  // ten-second intro animation is exactly what that visitor opted out of.
  const skipLoader =
    new URLSearchParams(window.location.search).has("noloader") ||
    isLiteMode();
  const [isLoading, setIsLoading] = useState(!skipLoader);
  const [loading, setLoading] = useState(skipLoader ? 100 : 0);
  const progressRef = useRef<ReturnType<typeof setProgress> | null>(null);

  // The progress ramp lives here — in a component that always mounts — not
  // inside the character scene. It used to be owned by CharacterScene, which
  // MainContainer only renders above 1024px (and Landing drops entirely on
  // mobile). On any narrow viewport the scene never mounted, so nothing ever
  // advanced the percentage and the loader sat at 0% forever. Owning the ramp
  // here guarantees it always runs, regardless of viewport or child-chunk
  // failures.
  useEffect(() => {
    if (skipLoader) return;

    const progress = setProgress(setLoading);
    progressRef.current = progress;

    const release = () => void progress.loaded();

    // Release the ramp once the portrait has landed. We observe the same URL
    // as the <link rel="preload"> in index.html via a bare Image(), so this no
    // longer depends on the (desktop-only, lazy) character component being in
    // the DOM. The browser dedupes the request against the in-flight preload,
    // so this never downloads the asset twice. onload fires even for a
    // cache-hit, and onerror + the deadline mean a slow or missing asset can
    // never strand the loader.
    const portrait = new Image();
    portrait.onload = release;
    portrait.onerror = release;
    portrait.src = "/images/char.webp";
    if (portrait.complete) release();

    const deadline = window.setTimeout(release, 2500);

    return () => {
      portrait.onload = null;
      portrait.onerror = null;
      window.clearTimeout(deadline);
      progress.stop();
      progressRef.current = null;
    };
  }, [skipLoader]);

  const value = {
    isLoading,
    setIsLoading,
    setLoading,
  };

  return (
    <LoadingContext.Provider value={value as LoadingType}>
      {isLoading && <Loading percent={loading} />}
      <main className="main-body">{children}</main>
    </LoadingContext.Provider>
  );
};

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};
