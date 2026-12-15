"use client";
import { useEffect, useState } from "react";

export type Capability = "unknown" | "3d" | "lite";

/** Decide whether to load the WebGL layer. Reduced motion, Save-Data, very
    low memory/CPU, missing WebGL or `?lite=1` all get the composed fallback. */
export function useCapability(): [Capability, (c: Capability) => void] {
  const [cap, setCap] = useState<Capability>("unknown");
  useEffect(() => {
    const decide = (): Capability => {
      try {
        if (new URLSearchParams(location.search).get("lite") === "1") return "lite";
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "lite";
        const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
        if (nav.connection?.saveData) return "lite";
        if ((nav.deviceMemory ?? 8) < 2 || (nav.hardwareConcurrency ?? 8) < 3) return "lite";
        const c = document.createElement("canvas");
        const gl = c.getContext("webgl2") || c.getContext("webgl");
        if (!gl) return "lite";
        return "3d";
      } catch {
        return "lite";
      }
    };
    const id = requestAnimationFrame(() => setCap(decide()));
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => mq.matches && setCap("lite");
    mq.addEventListener("change", onChange);
    return () => {
      cancelAnimationFrame(id);
      mq.removeEventListener("change", onChange);
    };
  }, []);
  return [cap, setCap];
}
