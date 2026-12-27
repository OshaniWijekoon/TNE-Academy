"use client";

import { useEffect, useRef, useState } from "react";

type RevealVariant = "up" | "scale" | "left" | "right" | "fade";

interface MotionRevealProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
}

export default function MotionReveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
}: MotionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const rafId = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass =
    variant === "scale"
      ? "tne-reveal-hidden-scale"
      : variant === "left"
        ? "tne-reveal-hidden-left"
        : variant === "right"
          ? "tne-reveal-hidden-right"
          : variant === "fade"
            ? "tne-reveal-hidden-fade"
            : "tne-reveal-hidden-up";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
      className={`tne-reveal ${visible ? "tne-reveal-visible" : hiddenClass} ${className}`}
    >
      {children}
    </div>
  );
}
