"use client";

import { useEffect, useState } from "react";

/**
 * Campaign photo for the hero (drop the image at public/hero.jpg).
 * Probes first so a missing file never renders a broken-image icon.
 */
export function HeroPhoto() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const img = new Image();
    img.onload = () => setOk(true);
    img.src = "/hero.jpg";
  }, []);
  if (!ok) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="hero-photo rise" src="/hero.jpg" alt="" />;
}
