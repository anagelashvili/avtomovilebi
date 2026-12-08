"use client";

import { useEffect } from "react";

/** Counts one view of a car page per browser session, for the partner's
 * statistics. Sent from the browser because the page itself is cached. */
export function ViewPing({ car }: { car: number }) {
  useEffect(() => {
    const key = `viewed-${car}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage blocked: still count, at most once per page load.
    }
    fetch(`/api/public/cars/${car}/view/`, { method: "POST", keepalive: true }).catch(() => {});
  }, [car]);
  return null;
}
