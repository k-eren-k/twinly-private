"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import {
  Menu, X, ArrowRight, Sun, Moon,
  Layers, Shield, Zap, LayoutDashboard,
  Home, Users, CreditCard, RotateCcw
} from "lucide-react";
import {
  motion, AnimatePresence, useScroll, useMotionValueEvent,
  useSpring, useMotionValue
} from "framer-motion";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/components/LanguageProvider";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useBranding } from "@/components/BrandingProvider";

// --- UTILS: Magnetic Effect Hook ---
function useMagnetic(ref: React.RefObject<HTMLDivElement | null>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 });
  const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 });

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    x.set(middleX / 5);
    y.set(middleY / 5);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return { handleMouse, reset, x: springX, y: springY };
}

// --- COMPONENT: Main Navbar ---
export function PublicNavbar() {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { t } = useLanguage();
  const { data: session, status: sessionStatus } = useSession();
  const isAuthenticated = sessionStatus === "authenticated";
  const { logoUrl, siteTitle } = useBranding();

  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    setMounted(true);
    const checkScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    checkScroll();
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => { document.body.style.overflow = "unset"; };
  }, [mobileMenuOpen]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  return (
    <>
      <motion.header
        className="fixed top-0 left-0 right-0 z-[100] flex justify-center pt-4 sm:pt-6 pointer-events-none"
      >
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{
            y: 0,
            opacity: 1,
          }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 20,
            duration: 0.6
          }}
          className={cn(
            "pointer-events-auto relative flex items-center justify-between transition-all duration-500 ease-out",
            "backdrop-blur-xl",
            isScrolled
              ? "mx-2 sm:mx-4 bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-white/10 p-2 pr-3 shadow-2xl rounded-full max-w-[960px] w-[calc(100%-16px)] sm:w-full"
              : "px-6 py-2 bg-transparent border-transparent max-w-[1400px] w-full"
          )}
        >
          {/* NOISE TEXTURE */}
          {isScrolled && (
            <div
              className="absolute inset-0 rounded-full opacity-[0.03] pointer-events-none overflow-hidden z-0"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
              }}
            />
          )}

          {/* BORDER BEAM */}
          {isScrolled && (
            <div className="absolute -inset-[1px] rounded-full overflow-hidden pointer-events-none z-[-1]">
              <motion.div
                className="absolute w-1/2 h-[200%] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent blur-xl top-[-50%] left-[25%]"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </div>
          )}

          {/* --- LEFT: LOGO --- */}
          <Link href="/" className="relative z-10 pl-1 sm:pl-1 pr-4 sm:pr-8 group flex items-center gap-2.5">
            <motion.div
              whileHover={{ scale: 1.1 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <Image
                src={logoUrl || "/logo.png"}
                alt={siteTitle || "Twinly Logo"}
                width={120}
                height={80}
                quality={100}
                className="h-8 w-auto sm:h-9 object-contain"
              />
            </motion.div>
            <span className="font-bold text-xl tracking-tight hidden xs:block text-zinc-900 dark:text-white transition-colors duration-300">
              Twinly
            </span>
          </Link>

          {/* --- CENTER: DESKTOP NAVIGATION --- */}
          <nav className="hidden lg:flex items-center gap-1">
            {[
              { key: "public.nav.home", fallback: "Home", href: "/" },
              { key: "public.nav.features", fallback: "Features", href: "/features" },
              { key: "public.nav.about", fallback: "About", href: "/about" },
              { key: "public.nav.pricing", fallback: "Pricing", href: "/pricing" },
            ].map((item) => (
              <NavPill
                key={item.key}
                label={t(item.key) || item.fallback}
                href={item.href}
                isScrolled={isScrolled}
              />
            ))}
          </nav>

          {/* --- RIGHT: ACTIONS & SETTINGS --- */}
          <div className="flex items-center gap-2 sm:gap-3 pl-4 relative z-10">

            {/* Language & Theme Toggles */}
            <div className={cn(
              "hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-zinc-100/50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-white/5 transition-all duration-300"
            )}>
              <LanguageSelector variant="minimal" />

              <div className="w-[1px] h-4 mx-1 bg-zinc-300 dark:bg-zinc-700 transition-colors duration-300" />

              <SettingsButton
                icon={!mounted ? Sun : (isDark ? Sun : Moon)}
                onClick={() => setTheme(isDark ? "light" : "dark")}
                isScrolled={isScrolled}
              />
            </div>

            {/* Auth Dependent Section */}
            {!isAuthenticated ? (
              <>
                <Link href="/auth/login" className={cn(
                  "hidden sm:block text-sm font-medium px-3 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300"
                )}>
                  {t("public.nav.login") || "Log in"}
                </Link>

                <MagneticButton>
                  <Link href="/start" className="relative group block">
                    <button className={cn(
                      "relative rounded-full px-5 py-2.5 text-sm font-bold flex items-center gap-2 overflow-hidden transition-all duration-300",
                      "text-white shadow-xl hover:shadow-2xl hover:scale-105"
                    )}>
                      {/* Flag Background */}
                      <div
                        className="absolute inset-0 z-0 bg-cover bg-center"
                        style={{ backgroundImage: 'url("/images/turkey_background.png")' }}
                      />
                      <div className="absolute inset-0 z-1 bg-black/10 group-hover:bg-transparent transition-colors duration-300" />

                      <span className="relative z-10 drop-shadow-md">{t("public.nav.getStarted") || "Get Started"}</span>
                      <ArrowRight className="w-3.5 h-3.5 relative z-10 transition-transform duration-300 group-hover:translate-x-1 drop-shadow-md" />

                      <motion.div
                        className="absolute inset-0 z-2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.6, ease: "easeInOut" }}
                      />
                    </button>
                  </Link>
                </MagneticButton>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/dashboard" className="hidden sm:block">
                  <button className={cn(
                    "relative rounded-full px-5 py-2.5 text-sm font-semibold flex items-center gap-2 overflow-hidden bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95"
                  )}>
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="relative z-10">{t("public.nav.dashboard") || "Dashboard"}</span>
                  </button>
                </Link>

                <Link href="/dashboard/profile" className="relative group">
                  <Avatar className={cn(
                    "h-9 w-9 border-2 border-zinc-200 dark:border-zinc-800 transition-all duration-300 group-hover:scale-110 group-active:scale-95"
                  )}>
                    <AvatarImage src={session?.user?.image || ""} className="object-cover" />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs font-bold">
                      {session?.user?.name?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className={cn(
                "lg:hidden p-2 rounded-full text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-300"
              )}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </motion.div>
      </motion.header>

      {/* --- FULLSCREEN MOBILE MENU --- */}
      <AnimatePresence mode="wait">
        {mobileMenuOpen && (
          <MobileMenu
            onClose={() => setMobileMenuOpen(false)}
            mounted={mounted}
            theme={theme}
            setTheme={setTheme}
            session={session}
            isAuthenticated={isAuthenticated}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// --- SUB-COMPONENTS ---

function SettingsButton({ icon: Icon, onClick, label }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "p-1.5 rounded-full text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-300 flex items-center gap-1.5 group"
      )}
    >
      <Icon className="w-4 h-4" />
      {label && <span className="text-xs font-semibold pr-1">{label}</span>}
    </button>
  );
}

function MagneticButton({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { handleMouse, reset, x, y } = useMagnetic(ref);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      style={{ x, y }}
      className="hidden sm:block"
    >
      {children}
    </motion.div>
  );
}

function NavPill({ label, href }: { label: string, href: string, isScrolled: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 rounded-full"
      )}
    >
      <AnimatePresence>
        {hovered && (
          <motion.div
            layoutId="nav-bg"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
            className={cn(
              "absolute inset-0 rounded-full z-[-1] bg-zinc-100 dark:bg-zinc-800"
            )}
          />
        )}
      </AnimatePresence>
      <span className="relative z-10">{label}</span>
    </Link>
  );
}

function MobileMenu({ onClose, mounted, theme, setTheme, session, isAuthenticated }: any) {
  const { t, language } = useLanguage();
  const { logoUrl, siteTitle } = useBranding();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const links = [
    { label: t("public.nav.home") || "Home", href: "/" },
    { label: t("public.nav.features") || "Features", href: "/features" },
    { label: t("public.nav.about") || "About", href: "/about" },
    { label: t("public.nav.pricing") || "Pricing", href: "/pricing" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[110] bg-white dark:bg-[#050505] flex flex-col"
    >
      {/* Background elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100/20 via-transparent to-transparent dark:from-indigo-900/20 z-0" />
      
      <div className="p-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2 font-bold text-2xl tracking-tighter text-zinc-900 dark:text-white">
          <Image
            src={logoUrl || "/logo.png"}
            alt={siteTitle || "Twinly"}
            width={32}
            height={32}
            className="w-8 h-8 object-contain"
          />
          Twinly
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 px-6 py-8 flex flex-col justify-center relative z-10">
        <div className="flex flex-col gap-6">
          {links.map((item, i) => (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.4, ease: "easeOut" }}
            >
              <Link
                href={item.href}
                onClick={onClose}
                className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block"
              >
                {item.label}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="p-6 border-t border-zinc-100 dark:border-zinc-800/50 bg-zinc-50/50 dark:bg-zinc-900/20 backdrop-blur-md relative z-10"
      >
        <div className="flex items-center justify-between mb-8">
          <LanguageSelector variant="outline" />
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 rounded-full shadow-sm border border-zinc-200 dark:border-zinc-800 font-bold text-sm text-zinc-700 dark:text-zinc-300"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            <span>{isDark ? (language === 'tr' ? 'Açık Tema' : 'Light Mode') : (language === 'tr' ? 'Koyu Tema' : 'Dark Mode')}</span>
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="flex flex-col gap-3">
            <Link href="/start" onClick={onClose} className="flex items-center justify-center h-14 rounded-full bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 text-lg">
              {t("public.nav.getStarted") || "Get Started"}
            </Link>
            <Link href="/auth/login" onClick={onClose} className="flex items-center justify-center h-14 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-bold text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all text-lg">
              {t("public.nav.login") || "Log in"}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4 p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 mb-2">
              <Avatar className="h-12 w-12 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage src={session?.user?.image || ""} className="object-cover" />
                <AvatarFallback className="bg-indigo-600 text-white font-bold">
                  {session?.user?.name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-zinc-900 dark:text-white truncate text-base">{session?.user?.name}</p>
                <p className="text-sm text-zinc-500 truncate">{session?.user?.email}</p>
              </div>
            </div>
            <Link href="/dashboard" onClick={onClose} className="flex items-center justify-center h-14 rounded-full bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 text-lg">
              <LayoutDashboard className="w-5 h-5 mr-2" />
              {t("public.nav.dashboard") || "Dashboard"}
            </Link>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
