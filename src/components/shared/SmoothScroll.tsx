"use client";

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafHandleRef = useRef<number | null>(null);

  useEffect(() => {
    // 1. Lenis Kurulumu
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,

      // 🔥 TAM OTOMATİK ALGILAMA SİSTEMİ 🔥
      prevent: (node: any) => {
        // Node'un kendisi veya herhangi bir üst ebeveyni "scroll edilebilir" mi kontrol et.
        let el: HTMLElement | null = node instanceof HTMLElement ? node : node.parentElement;

        while (el && el !== document.body) {
          // 0. ÖNCELİKLİ: data-lenis-prevent attribute'u var mı?
          if (el.hasAttribute('data-lenis-prevent')) {
            // Overscroll davranışını da ayarla
            if (el.style.overscrollBehavior !== 'contain') {
              el.style.overscrollBehavior = 'contain';
            }
            return true; // Lenis'e "Bu element benim, dokunma!" de.
          }

          // 1. CSS özelliklerini al
          const { overflowY } = window.getComputedStyle(el);

          // 2. Kutu "auto" veya "scroll" özelliğine sahip mi?
          const isScrollConfig = overflowY === 'auto' || overflowY === 'scroll';

          // 3. İçerik gerçekten taşıyor mu? (1px tolerans payı ile)
          // Bazen tarayıcılar milimetrik farkla scroll yok sanabilir, o yüzden -1 yapıyoruz.
          const hasOverflowContent = el.scrollHeight > el.clientHeight;

          // EĞER: Kutu scroll özelliğindeyse VE içeriği taşıyorsa
          if (isScrollConfig && hasOverflowContent) {
            // EKSTRA GÜVENLİK:
            // Bu kutuya CSS seviyesinde de "zincirlemeyi kır" emri veriyoruz.
            // Bu satır sayesinde Lenis dursa bile tarayıcının kendi "bounce" etkisi sayfayı kaydırmaz.
            if (el.style.overscrollBehavior !== 'contain') {
              el.style.overscrollBehavior = 'contain';
            }

            return true; // Lenis'e "DUR, BURASI BENİM" de.
          }

          // Yukarı tırmanmaya devam et
          el = el.parentElement;
        }

        return false;
      },
    });

    lenisRef.current = lenis;

    // 2. Animasyon Döngüsü
    function raf(time: number) {
      lenis.raf(time);
      rafHandleRef.current = requestAnimationFrame(raf);
    }

    rafHandleRef.current = requestAnimationFrame(raf);

    // 3. Link Tıklama Desteği (Anchor Links)
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');

      if (anchor && anchor.hash && anchor.hash.startsWith('#') && anchor.origin === window.location.origin) {
        if (anchor.hash.length > 1) {
          const element = document.querySelector(anchor.hash) as HTMLElement;
          if (element) {
            // e.preventDefault(); // Next.js Link kullanıyorsan burası kapalı kalsın
            lenis.scrollTo(element, { offset: 0, duration: 1.5 });
          }
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    // 4. Temizlik
    return () => {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      if (rafHandleRef.current) {
        cancelAnimationFrame(rafHandleRef.current);
        rafHandleRef.current = null;
      }
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  return (
    <>
      {children}
    </>
  );
}
