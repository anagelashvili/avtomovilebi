"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/** A company's best cars behind its name, fading one into the next. Stays
 * on the first one for visitors who ask for less motion. */
export function HeroPhotos({ photos }: { photos: string[] }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (photos.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % photos.length), 6000);
    return () => clearInterval(t);
  }, [photos.length]);

  return (
    <>
      {photos.map((src, n) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          priority={n === 0}
          sizes="100vw"
          className={`-z-20 object-cover transition-opacity duration-1000 ${n === i ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,14,26,.8)_0%,rgba(8,14,26,.62)_45%,rgba(8,14,26,.94)_100%)] lg:bg-[linear-gradient(90deg,rgba(8,14,26,.94)_0%,rgba(8,14,26,.78)_50%,rgba(8,14,26,.5)_100%)]"
      />
    </>
  );
}
