"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import {
  Menu, X, ArrowRight, Sun, Moon,
  Layers, Shield, Zap, LayoutDashboard,
  Home, Users, CreditCard, RotateCcw,
  ChevronRight, LogOut, Globe, Sparkles, Info
} from "lucide-react";
import {
  motion, AnimatePresence, useScroll, useMotionValueEvent,
  useSpring, useMotionValue
} from "framer-motion";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/components/LanguageProvider";
import { useSession, signOut } from "next-auth/react";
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
              ? "mx-2 sm:mx-4 bg-white/85 dark:bg-zinc-900/85 border border-zinc-200/80 dark:border-white/10 p-2 pr-3 shadow-2xl rounded-full max-w-[960px] w-[calc(100%-16px)] sm:w-full"
              : "px-6 py-2 bg-transparent border-transparent max-w-[1400px] w-full"
          )}
        >
          {/* Removed expensive animated border beam for performance */}

          {/* --- LEFT: LOGO --- */}
          <Link href="/" className="relative z-10 pl-1.5 sm:pl-1 pr-4 sm:pr-8 group flex items-center gap-2.5">
            <motion.div
              whileHover={{ scale: 1.1 }}
              transition={{ duration: 0.3 }}
              className="relative shrink-0"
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

            {/* Auth Dependent Section (Desktop vs Mobile specific actions) */}
            {!isAuthenticated ? (
              <>
                {/* Desktop Auth Buttons */}
                <div className="hidden lg:flex items-center gap-3">
                  <Link href="/auth/login" className="text-sm font-medium px-3 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300">
                    {t("public.nav.login") || "Log in"}
                  </Link>

                  <MagneticButton>
                    <Link href="/start" className="relative group block">
                      <button className={cn(
                        "relative rounded-full px-5 py-2.5 text-sm font-bold flex items-center gap-2 overflow-hidden transition-all duration-300",
                        "text-white shadow-xl hover:shadow-2xl hover:scale-105"
                      )}>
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
                </div>

                {/* Mobile Auth Buttons (Right next to the menu icon) */}
                <div className="flex lg:hidden items-center gap-1.5 pr-0.5">
                  <Link href="/auth/login" className="text-xs font-bold px-3 py-1.5 rounded-full text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50 transition-colors">
                    {t("public.nav.login") || "Log in"}
                  </Link>
                  <Link href="/start">
                    <button className="rounded-full px-4 py-1.5 text-xs font-black text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all shadow-md shadow-indigo-500/20">
                      {t("public.nav.getStarted") || "Start"}
                    </button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                {/* Desktop & Mobile Authenticated State */}
                <div className="flex items-center gap-2 md:gap-3">
                  {/* Panel Button: Hidden on xs/mobile, visible on sm and up */}
                  <Link href="/dashboard" className="hidden sm:block">
                    <button className={cn(
                      "relative rounded-full px-5 py-2.5 text-sm font-semibold flex items-center gap-2 overflow-hidden bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95"
                    )}>
                      <LayoutDashboard className="w-4 h-4" />
                      <span className="relative z-10">{t("public.nav.dashboard") || "Dashboard"}</span>
                    </button>
                  </Link>

                  {/* Panel Button for mobile view */}
                  <Link href="/dashboard" className="block sm:hidden">
                    <button className="rounded-full px-3 py-1.5 text-xs font-black flex items-center gap-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 active:scale-95 transition-all shadow-md">
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span>Panel</span>
                    </button>
                  </Link>

                  {/* User Profile Avatar Link */}
                  <Link href="/dashboard/profile" className="relative group shrink-0">
                    <Avatar className={cn(
                      "h-8 w-8 sm:h-9 sm:w-9 border-2 border-zinc-200 dark:border-zinc-800 transition-all duration-300 group-hover:scale-110 group-active:scale-95"
                    )}>
                      <AvatarImage src={session?.user?.image || ""} className="object-cover" />
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs font-bold">
                        {session?.user?.name?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                </div>
              </>
            )}

            {/* Mobile Menu Toggle */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              className={cn(
                "lg:hidden p-2 rounded-full text-zinc-900 dark:text-white bg-zinc-100/80 dark:bg-zinc-800/80 border border-zinc-200/50 dark:border-white/5 transition-all duration-300 shrink-0 shadow-sm"
              )}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </motion.button>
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
    { 
      label: t("public.nav.home") || "Home", 
      href: "/", 
      icon: Home,
      description: language === 'tr' ? 'Ana sayfa ve genel bakış' : 'Main page and overview',
      gradient: 'from-blue-500/10 to-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20'
    },
    { 
      label: t("public.nav.features") || "Features", 
      href: "/features", 
      icon: Zap,
      description: language === 'tr' ? 'Güçlü özelliklerimizi keşfedin' : 'Explore our powerful features',
      gradient: 'from-amber-500/10 to-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
    },
    { 
      label: t("public.nav.about") || "About", 
      href: "/about", 
      icon: Info,
      description: language === 'tr' ? 'Hikayemiz ve vizyonumuz' : 'Our story and vision',
      gradient: 'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    { 
      label: t("public.nav.pricing") || "Pricing", 
      href: "/pricing", 
      icon: CreditCard,
      description: language === 'tr' ? 'Bütçenize uygun esnek planlar' : 'Flexible plans to fit your budget',
      gradient: 'from-purple-500/10 to-pink-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[110] h-[100dvh] w-full bg-zinc-950/40 backdrop-blur-xl flex justify-end"
    >
      {/* Background Interactive Mesh overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40 dark:opacity-20 bg-[radial-gradient(circle_at_100%_0%,rgba(99,102,241,0.25),transparent_40%),radial-gradient(circle_at_0%_100%,rgba(168,85,247,0.15),transparent_50%)]" />

      {/* Main Drawer Panel */}
      <motion.div
        initial={{ x: "100%", opacity: 0.9 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0.9 }}
        transition={{ type: "spring", damping: 26, stiffness: 220 }}
        className="w-full max-w-[440px] h-full bg-white/95 dark:bg-zinc-950/95 border-l border-zinc-200/50 dark:border-white/10 shadow-2xl flex flex-col justify-between relative z-10 overflow-y-auto"
      >
        <div>
          {/* Header */}
          <div className="p-5 flex justify-between items-center border-b border-zinc-100 dark:border-white/5 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-md sticky top-0 z-20">
            <Link href="/" onClick={onClose} className="flex items-center gap-2.5 font-black text-xl tracking-tight text-zinc-900 dark:text-white">
              <Image
                src={logoUrl || "/logo.png"}
                alt={siteTitle || "Twinly"}
                width={36}
                height={36}
                className="w-8 h-8 object-contain"
              />
              <span>Twinly</span>
            </Link>
            <motion.button
              whileHover={{ rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="p-2.5 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200/30 dark:border-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Navigation Links */}
          <div className="px-5 py-6 flex flex-col gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-1">
              {language === 'tr' ? 'Navigasyon' : 'Navigation'}
            </span>
            <div className="flex flex-col gap-2.5">
              {links.map((item, i) => {
                const IconComponent = item.icon;
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3, ease: "easeOut" }}
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="group flex items-center justify-between p-3.5 rounded-3xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900/40 dark:hover:bg-zinc-900/90 border border-zinc-200/30 dark:border-white/5 transition-all duration-300 hover:scale-[1.01]"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={cn(
                          "w-10 h-10 rounded-2xl flex items-center justify-center border bg-gradient-to-br shadow-inner transition-transform duration-300 group-hover:scale-110",
                          item.gradient
                        )}>
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100 transition-colors duration-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                            {item.label}
                          </span>
                          <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">
                            {item.description}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-600 dark:group-hover:text-zinc-400 transition-all duration-300 transform group-hover:translate-x-1" />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Drawer Actions */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.3 }}
          className="p-5 border-t border-zinc-100 dark:border-white/5 bg-zinc-50/70 dark:bg-zinc-900/30 backdrop-blur-md"
        >
          {/* Quick Controls: Theme & Language */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="flex items-center justify-center bg-white dark:bg-zinc-900 rounded-full border border-zinc-200/50 dark:border-white/5 p-1 shadow-sm">
              <LanguageSelector variant="minimal" />
            </div>

            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="flex items-center justify-center gap-2 h-[42px] bg-white dark:bg-zinc-900 rounded-full border border-zinc-200/50 dark:border-white/5 p-2 font-bold text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-sm active:scale-95"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
              <span>{isDark ? (language === 'tr' ? 'Açık' : 'Light') : (language === 'tr' ? 'Koyu' : 'Dark')}</span>
            </button>
          </div>

          {/* User Auth Dependent Section */}
          {!isAuthenticated ? (
            <div className="flex flex-col gap-3">
              <Link href="/start" onClick={onClose} className="relative group overflow-hidden flex items-center justify-center h-13 rounded-full text-white font-extrabold shadow-lg shadow-indigo-500/25 text-sm transition-all duration-300 hover:scale-[1.02] active:scale-95">
                <div
                  className="absolute inset-0 z-0 bg-cover bg-center"
                  style={{ backgroundImage: 'url("/images/turkey_background.png")' }}
                />
                <div className="absolute inset-0 z-1 bg-black/10 group-hover:bg-transparent transition-colors duration-300" />
                <span className="relative z-10 flex items-center gap-1.5">
                  {t("public.nav.getStarted") || "Get Started"}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
              
              <Link href="/auth/login" onClick={onClose} className="flex items-center justify-center h-13 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-white/10 font-bold text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800/80 transition-all text-sm active:scale-95">
                {t("public.nav.login") || "Log in"}
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {/* User Identity Mini Card */}
              <div className="flex items-center gap-3.5 p-3.5 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/60 dark:border-white/10 shadow-sm">
                <Avatar className="h-11 w-11 border border-zinc-200/80 dark:border-zinc-800">
                  <AvatarImage src={session?.user?.image || ""} className="object-cover" />
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-sm">
                    {session?.user?.name?.charAt(0)?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate text-sm leading-tight">{session?.user?.name}</p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate mt-0.5">{session?.user?.email}</p>
                </div>
              </div>

              {/* Panel & Sign Out Controls */}
              <div className="grid grid-cols-5 gap-2.5">
                <Link href="/dashboard" onClick={onClose} className="col-span-4 flex items-center justify-center gap-2 h-13 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-extrabold text-sm hover:opacity-90 active:scale-95 transition-all shadow-md">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t("public.nav.dashboard") || "Dashboard"}</span>
                </Link>

                <button
                  onClick={() => {
                    onClose();
                    signOut({ redirectTo: "/" });
                  }}
                  className="col-span-1 flex items-center justify-center h-13 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-600 dark:text-red-400 active:scale-95 transition-all"
                  title={language === 'tr' ? 'Çıkış Yap' : 'Sign out'}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
