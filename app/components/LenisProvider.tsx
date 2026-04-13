"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

export default function LenisProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;
    // expose for other components (navbar) to listen to lenis events
    try {
      (window as any).__lenis = lenis;
    } catch (e) {}

    let rafId = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      lenis.destroy();
      cancelAnimationFrame(rafId);
      try {
        // clean up global reference
        delete (window as any).__lenis;
      } catch (e) {}
    };
  }, []);

  return <>{children}</>;
}
