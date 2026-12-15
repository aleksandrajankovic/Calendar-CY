// src/components/FitToVisible.js (CLIENT COMPONENT)
"use client";

import { useLayoutEffect, useRef } from "react";

// Kalendar se prikazuje i kroz iframe na meridianbet.com.cy, gde je često viši od prostora koji mu
// sajt ostavlja (pa se donji redovi ne vide i pojavi se skrol). Ovaj blok se, kad ne staje, smanji
// (CSS zoom) tačno toliko da ceo stane u deo ekrana koji se zaista vidi. Gornji razmak ispod logoa
// ostaje iste visine. IntersectionObserver (radi i cross-origin) kaže koliko je dna iframe-a odsečeno.
const MIN_ZOOM = 0.6;
const BOTTOM_GAP = 8;

export default function FitToVisible({ className = "", children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cut = 0;
    let basePad = null;

    const fit = () => {
      el.style.zoom = "";
      el.style.paddingTop = "";
      if (basePad === null) basePad = parseFloat(getComputedStyle(el).paddingTop) || 0;
      const avail = innerHeight - cut - BOTTOM_GAP;
      const top = el.getBoundingClientRect().top + scrollY;
      const height = el.offsetHeight;
      if (top + height <= avail) return;
      // gornji razmak (ispod logoa) ostaje iste visine, smanjuje se samo sadržaj ispod njega
      const content = height - basePad;
      const room = avail - top - basePad;
      const z = Math.max(MIN_ZOOM, Math.min(1, room / content));
      if (z >= 0.995) return;
      el.style.zoom = String(z);
      el.style.paddingTop = `${basePad / z}px`;
      // trake koje se skroluju (npr. datumi na telefonu) ponovo centriraju izabrani dan
      dispatchEvent(new Event("calendar-fit"));
    };

    fit();
    document.fonts?.ready.then(fit);
    // slike (kuglice), pozadine i fontovi menjaju visinu posle učitavanja; mobilni raspored se
    // dovršava i posle hidratacije — zato još jednom kad se sve učita i kratko posle toga
    const imgs = [...el.querySelectorAll("img")].filter((img) => !img.complete);
    imgs.forEach((img) => img.addEventListener("load", fit, { once: true }));
    if (document.readyState !== "complete") addEventListener("load", fit, { once: true });
    const later = [setTimeout(fit, 400), setTimeout(fit, 1500)];

    let lastSize = `${innerWidth}x${innerHeight}`;
    const onResize = () => {
      const now = `${innerWidth}x${innerHeight}`;
      if (now === lastSize) return;
      lastSize = now;
      basePad = null;
      fit();
    };
    addEventListener("resize", onResize);

    let io = null;
    let probe = null;
    let timer = 0;
    if (window.top !== window.self && "IntersectionObserver" in window) {
      probe = document.createElement("div");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:50%;pointer-events:none;visibility:hidden";
      document.body.appendChild(probe);
      io = new IntersectionObserver(
        ([e]) => {
          const h = innerHeight;
          const visBottom = e.isIntersecting ? e.intersectionRect.bottom : h / 2;
          const next = h - visBottom > 4 && visBottom > 360 ? Math.round(h - visBottom) : 0;
          clearTimeout(timer);
          timer = setTimeout(() => {
            // samo kad se odsečeni deo poveća — skrol sajta naniže ne menja raspored
            if (next < cut + 3) return;
            cut = next;
            fit();
          }, 120);
        },
        { threshold: Array.from({ length: 101 }, (_, i) => i / 100) },
      );
      io.observe(probe);
    }

    return () => {
      clearTimeout(timer);
      later.forEach(clearTimeout);
      removeEventListener("load", fit);
      io?.disconnect();
      probe?.remove();
      removeEventListener("resize", onResize);
      imgs.forEach((img) => img.removeEventListener("load", fit));
      el.style.zoom = "";
      el.style.paddingTop = "";
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
