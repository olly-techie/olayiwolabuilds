import { createContext, PropsWithChildren, useContext, useState } from "react";
import Loading from "../components/Loading";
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
