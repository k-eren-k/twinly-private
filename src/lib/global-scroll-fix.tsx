"use client";

import { useEffect } from "react";

export function GlobalScrollFix() {
  useEffect(() => {
    // Bu fonksiyon sayfa yüklendiğinde ve her DOM değişiminde çalışır
    const handleWheel = (e: WheelEvent) => {
      // 1. Olayın gerçekleştiği yerden yukarı doğru tüm elementleri tara
      const path = e.composedPath();

      for (const node of path) {
        const el = node as HTMLElement;
        
        // Sadece HTML elementlerini kontrol et (document/window hariç)
        if (!el || !el.style || el.tagName === "BODY" || el.tagName === "HTML") {
          continue;
        }

        // 2. Elementin özelliklerini kontrol et
        const style = window.getComputedStyle(el);
        const overflowY = style.overflowY;
        const isScrollable = (overflowY === 'auto' || overflowY === 'scroll') && 
                             (el.scrollHeight > el.clientHeight);

        // 3. EĞER: Element scroll edilebilir bir alansa (Chat vb.)
        if (isScrollable) {
          // A. Lenis veya ana sayfa scroll'unu engelle (Olayı burada öldür)
          e.stopPropagation(); 

          // B. Zincirlemeyi kırmak için CSS özelliğini o an OTOMATİK ekle
          // (Daha önce eklenmediyse)
          if (el.style.overscrollBehavior !== 'contain') {
             el.style.overscrollBehavior = 'contain';
          }
          
          // C. Lenis'in "data-lenis-prevent" özelliğini OTOMATİK ekle
          if (!el.hasAttribute('data-lenis-prevent')) {
            el.setAttribute('data-lenis-prevent', 'true');
          }

          // Doğru elementi bulduk, döngüyü bitir.
          return;
        }
      }
    };

    // 'capture: true' ÇOK ÖNEMLİDİR. 
    // Olayı Lenis'ten veya başka kütüphanelerden ÖNCE yakalamamızı sağlar.
    window.addEventListener("wheel", handleWheel, { passive: false, capture: true });
    window.addEventListener("touchmove", (e) => {
        // Dokunmatik ekranlar için de aynı mantık (basitleştirilmiş)
        const target = e.target as HTMLElement;
        let el = target;
        while(el && el.tagName !== "BODY") {
             const style = window.getComputedStyle(el);
             if ((style.overflowY === 'auto' || style.overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
                 e.stopPropagation();
                 return;
             }
             el = el.parentElement as HTMLElement;
        }
    }, { passive: false, capture: true });

    return () => {
      window.removeEventListener("wheel", handleWheel, { capture: true });
    };
  }, []);

  return null; // Bu bileşen ekranda görünmez, sadece arkada çalışır.
}
