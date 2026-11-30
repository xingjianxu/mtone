import * as React from "react";

const query = "(prefers-reduced-motion: no-preference)";

function subscribe(listener: () => void) {
  const preference = globalThis.matchMedia?.(query);
  preference?.addEventListener?.("change", listener);
  return () => preference?.removeEventListener?.("change", listener);
}

function motionAllowed() {
  return globalThis.matchMedia?.(query).matches ?? false;
}

/** Retain custom surfaces for a short visual exit; callers immediately set inert. */
export function useMotionPresence(active: boolean, exitMs = 120): boolean {
  const animate = React.useSyncExternalStore(
    subscribe,
    motionAllowed,
    () => false,
  );
  const [retained, setRetained] = React.useState(active);
  React.useEffect(() => {
    if (active || !animate || exitMs <= 0) {
      setRetained(active);
      return;
    }
    if (!retained) return;
    const id = window.setTimeout(() => setRetained(false), exitMs + 32);
    return () => window.clearTimeout(id);
  }, [active, animate, exitMs, retained]);
  return active || (animate && exitMs > 0 && retained);
}
