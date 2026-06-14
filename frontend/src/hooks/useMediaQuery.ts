import { useEffect, useState } from "react";

/** Reactive media-query match. Defaults to false during SSR/initial paint. */
export function useMediaQuery(query: string): boolean {
  const getMatch = () =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(query).matches
      : false;

  const [matches, setMatches] = useState(getMatch);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mql = window.matchMedia(query);
    const handler = () => setMatches(mql.matches);
    handler();
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

/** Desktop breakpoint per FR-019 (split-pane ≥768px). */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 768px)");
}
