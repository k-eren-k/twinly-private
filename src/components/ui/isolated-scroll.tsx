// components/ui/isolated-scroll.tsx
"use client";

import React, { useRef, useEffect } from "react";

interface IsolatedScrollProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const IsolatedScroll = ({ children, className = "", ...props }: IsolatedScrollProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Bu olay dinleyicisi, mouse tekerleği olayının
    // yukarıya (Lenis'e veya Body'ye) ulaşmasını engeller (Stop Propagation).
    const handleWheel = (e: WheelEvent) => {
      // Sadece scroll edilebilir bir alan varsa durdur
      const isScrollable = element.scrollHeight > element.clientHeight;
      if (isScrollable) {
        e.stopPropagation();
      }
    };

    // 'passive: false' önemlidir, yoksa preventDefault/stopPropagation çalışmayabilir.
    element.addEventListener("wheel", handleWheel, { passive: false });
    element.addEventListener("touchmove", (e) => e.stopPropagation(), { passive: false });

    return () => {
      element.removeEventListener("wheel", handleWheel);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-lenis-prevent="true" // Lenis'in resmi durdurma etiketi
      className={`overflow-y-auto overscroll-contain ${className}`} // overscroll-contain: Tarayıcı zincirlemesini kırar
      {...props}
    >
      {children}
    </div>
  );
};
