"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Zap, Activity, Play, StopCircle, CheckCircle2, X,
  Gauge, Search, Accessibility,
  AlertTriangle, TrendingUp,
  ChevronDown, Download, RefreshCw,
  Timer
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// ─── Utility ────────────────────────────────────────────────────────────────
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Interfaces for Web Vitals ──────────────────────────────────────────────
interface LayoutShift extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
  lastInputTime: number;
}

// ─── Types ───────────────────────────────────────────────────────────────────
interface PageMetrics {
  path: string;
  fps: {
    current: number;
    min: number;
    max: number;
    avg: number;
    drops: number[];
  };
  vitals: {
    lcp: number;
    fid: number;
    cls: number;
    fcp: number;
    ttfb: number;
    tbt: number;
  };
  seo: {
    score: number;
    title: boolean;
    description: boolean;
    headings: boolean;
    images: boolean;
    links: boolean;
    mobile: boolean;
    https: boolean;
    canonical: boolean;
    sitemap: boolean;
    robots: boolean;
    structuredData: boolean;
  };
  accessibility: {
    score: number;
    contrast: boolean;
    altText: boolean;
    ariaLabels: boolean;
    keyboardNav: boolean;
    screenReader: boolean;
  };
  resources: {
    jsSize: number;
    cssSize: number;
    imageSize: number;
    totalRequests: number;
    domNodes: number;
    domDepth: number;
  };
  timestamp: number;
}

interface AnalysisReport {
  pages: PageMetrics[];
  summary: {
    avgFps: number;
    avgSeoScore: number;
    avgAccessibilityScore: number;
    totalIssues: number;
    criticalIssues: number;
    recommendations: string[];
  };
  trends: {
    fpsHistory: { time: number; value: number }[];
    loadTimeHistory: { time: number; value: number }[];
  };
}

// ─── Web Vitals Hook ─────────────────────────────────────────────────────────
// BUG FIX: PerformanceObserver instances were never disconnected → memory leak.
// BUG FIX: Observers created unconditionally; some entry types throw if unsupported.
function useWebVitals() {
  const [vitals, setVitals] = useState<PageMetrics["vitals"]>({
    lcp: 0, fid: 0, cls: 0, fcp: 0, ttfb: 0, tbt: 0,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const observers: PerformanceObserver[] = [];

    const observe = (
      types: PerformanceObserverInit,
      cb: (list: PerformanceObserverEntryList) => void
    ) => {
      try {
        const obs = new PerformanceObserver(cb);
        obs.observe(types);
        observers.push(obs);
      } catch {
        // Entry type not supported in this browser — skip silently
      }
    };

    // LCP
    observe({ entryTypes: ["largest-contentful-paint"] }, (list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1] as PerformanceEntry & { startTime: number };
      setVitals((prev) => ({ ...prev, lcp: last?.startTime ?? 0 }));
    });

    // FID (replaced by INP in newer specs, still useful)
    observe({ type: "first-input", buffered: true }, (list) => {
      const first = list.getEntries()[0] as PerformanceEventTiming;
      if (first) {
        setVitals((prev) => ({
          ...prev,
          fid: first.processingStart - first.startTime,
        }));
      }
    });

    // CLS
    let clsValue = 0;
    observe({ type: "layout-shift", buffered: true }, (list) => {
      for (const entry of list.getEntries()) {
        // BUG FIX: Cast properly instead of using `any`
        const ls = entry as LayoutShift;
        if (!ls.hadRecentInput) clsValue += ls.value;
      }
      setVitals((prev) => ({ ...prev, cls: clsValue }));
    });

    // FCP
    observe({ type: "paint", buffered: true }, (list) => {
      const fcp = list
        .getEntries()
        .find((e) => e.name === "first-contentful-paint");
      if (fcp) setVitals((prev) => ({ ...prev, fcp: fcp.startTime }));
    });

    // TTFB
    const [nav] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (nav) {
      setVitals((prev) => ({
        ...prev,
        ttfb: nav.responseStart - nav.startTime,
      }));
    }

    // BUG FIX: Disconnect all observers on cleanup to prevent memory leaks
    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  return vitals;
}

// ─── SEO Analyzer ────────────────────────────────────────────────────────────
// BUG FIX: `html.includes('sitemap.xml')` was always false (innerHTML doesn't contain <link> tags pointing to sitemap)
// BUG FIX: fetch HEAD to /sitemap.xml & /robots.txt could throw CORS errors in production — wrapped properly
async function safeHead(path: string): Promise<boolean> {
  try {
    const res = await fetch(path, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

async function analyzeSEO(): Promise<PageMetrics["seo"]> {
  const doc = document;

  const titleLen = doc.title.length;
  const descContent =
    doc.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";

  // BUG FIX: Check both /sitemap.xml and /sitemap_index.xml, and also <link> in <head>
  const hasSitemapLink = !!doc.querySelector('link[rel="sitemap"]');
  const sitemap = hasSitemapLink || (await safeHead("/sitemap.xml")) || (await safeHead("/sitemap_index.xml"));
  const robots = (await safeHead("/robots.txt"));

  const checks: Omit<PageMetrics["seo"], "score"> = {
    title: titleLen >= 10 && titleLen <= 60,
    description: descContent.length >= 50 && descContent.length <= 160,
    headings:
      doc.querySelectorAll("h1").length === 1 &&
      doc.querySelectorAll("h2, h3").length > 0,
    // BUG FIX: Decorative images without alt are valid with alt=""; only flag missing attribute
    images: Array.from(doc.querySelectorAll("img")).every((img) =>
      img.hasAttribute("alt")
    ),
    links: Array.from(doc.querySelectorAll("a")).every((a) =>
      a.hasAttribute("href")
    ),
    mobile: !!doc.querySelector('meta[name="viewport"]'),
    https: window.location.protocol === "https:",
    canonical: !!doc.querySelector('link[rel="canonical"]'),
    sitemap,
    robots,
    structuredData: !!doc.querySelector('script[type="application/ld+json"]'),
  };

  // BUG FIX: 11 boolean keys → max score should be 100, not 110
  const passCount = Object.values(checks).filter(Boolean).length;
  const score = Math.round((passCount / 11) * 100);

  return { score, ...checks };
}

// ─── Accessibility Analyzer ───────────────────────────────────────────────────
// BUG FIX: Original contrast check (color === bgColor) is essentially useless and always returns 0 issues
// Replaced with a basic luminance-based check for body-level contrast
function getLuminance(rgb: string): number {
  const match = rgb.match(/\d+/g);
  if (!match || match.length < 3) return 0.5;
  const [r, g, b] = match.map(Number);
  const toLinear = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(c1: string, c2: string): number {
  const l1 = getLuminance(c1);
  const l2 = getLuminance(c2);
  const [light, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

function analyzeAccessibility(): PageMetrics["accessibility"] {
  const doc = document;

  // Sample up to 20 text elements for contrast (full scan is too slow)
  const textEls = Array.from(
    doc.querySelectorAll("p, a, button, h1, h2, h3, label")
  ).slice(0, 20);

  let contrastIssues = 0;
  textEls.forEach((el) => {
    const style = window.getComputedStyle(el);
    const ratio = contrastRatio(style.color, style.backgroundColor);
    if (ratio < 4.5) contrastIssues++;
  });

  const checks: Omit<PageMetrics["accessibility"], "score"> = {
    contrast: contrastIssues === 0,
    altText: Array.from(doc.querySelectorAll("img")).every((img) =>
      img.hasAttribute("alt")
    ),
    ariaLabels:
      doc.querySelectorAll("[aria-label], [aria-labelledby]").length > 0,
    // BUG FIX: tabindex=0 means keyboard-focusable; also count naturally focusable elements
    keyboardNav:
      doc.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]'
      ).length > 0,
    screenReader:
      doc.querySelectorAll("[role], [aria-live], [aria-describedby]").length > 0,
  };

  // BUG FIX: 5 checks → each worth 20 → max 100 ✓ (was already correct but now more meaningful)
  const score = Object.values(checks).filter(Boolean).length * 20;

  return { score, ...checks };
}

// ─── Resource Analyzer ───────────────────────────────────────────────────────
// BUG FIX: transferSize is 0 for cached resources. Fall back to encodedBodySize.
// BUG FIX: Recursive DOM depth traversal can cause stack overflow on deep trees → use iterative approach
function analyzeResources(): PageMetrics["resources"] {
  const entries = performance.getEntriesByType(
    "resource"
  ) as PerformanceResourceTiming[];

  let jsSize = 0, cssSize = 0, imageSize = 0;
  entries.forEach((entry) => {
    const size =
      (entry.transferSize > 0 ? entry.transferSize : entry.encodedBodySize) || 0;
    if (entry.initiatorType === "script") jsSize += size;
    else if (entry.initiatorType === "link" || entry.initiatorType === "css")
      cssSize += size;
    else if (entry.initiatorType === "img") imageSize += size;
  });

  const domNodes = document.getElementsByTagName("*").length;

  // BUG FIX: Iterative depth calculation to avoid call-stack overflow
  let maxDepth = 0;
  const stack: [Element, number][] = [[document.body, 1]];
  while (stack.length > 0) {
    const [el, depth] = stack.pop()!;
    if (depth > maxDepth) maxDepth = depth;
    for (const child of Array.from(el.children)) {
      stack.push([child, depth + 1]);
    }
  }

  return {
    jsSize: Math.round(jsSize / 1024),
    cssSize: Math.round(cssSize / 1024),
    imageSize: Math.round(imageSize / 1024),
    totalRequests: entries.length,
    domNodes,
    domDepth: maxDepth,
  };
}

// ─── Route Discovery ──────────────────────────────────────────────────────────
// BUG FIX: Checking 20+ routes sequentially with fetch HEAD is very slow and can block the UI.
//          Use Promise.all with a concurrency limit. Also skip API/hash/external links properly.
async function discoverRoutes(): Promise<string[]> {
  const routes = new Set<string>(["/"]);

  document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (
      href &&
      href.startsWith("/") &&
      !href.startsWith("/api/") &&
      !href.includes("#") &&
      !href.includes(".")
    ) {
      routes.add(href.split("?")[0]);
    }
  });

  const commonRoutes = [
    "/about", "/contact", "/blog", "/docs", "/pricing",
    "/login", "/register", "/dashboard", "/profile", "/settings",
    "/products", "/services", "/features", "/faq", "/support",
    "/careers", "/privacy", "/terms",
  ];

  // BUG FIX: Concurrency-limited parallel fetch instead of sequential
  const CONCURRENCY = 5;
  const pending = [...commonRoutes];
  while (pending.length > 0) {
    const batch = pending.splice(0, CONCURRENCY);
    const results = await Promise.allSettled(
      batch.map((route) =>
        fetch(route, { method: "HEAD", redirect: "manual" }).then(
          (res) => ({ route, ok: res.status === 200 || res.status === 304 })
        )
      )
    );
    results.forEach((r) => {
      if (r.status === "fulfilled" && r.value.ok) routes.add(r.value.route);
    });
  }

  return Array.from(routes).sort();
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function AdvancedPerformanceAnalyzer() {
  const router = useRouter();
  const pathname = usePathname();

  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "vitals" | "seo" | "accessibility" | "resources"
  >("overview");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [routes, setRoutes] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [results, setResults] = useState<PageMetrics[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<Partial<PageMetrics>>({});

  // FPS
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const fpsHistory = useRef<{ time: number; value: number }[]>([]);
  const [currentFps, setCurrentFps] = useState(0);
  const minFpsThisPage = useRef(120);
  const maxFpsThisPage = useRef(0);
  const fpsDrops = useRef<number[]>([]);

  const webVitals = useWebVitals();

  // ── FPS Counter ────────────────────────────────────────────────────────────
  useEffect(() => {
    let requestId: number;
    const update = () => {
      frameCount.current++;
      const now = performance.now();
      const elapsed = now - lastTime.current;
      if (elapsed >= 1000) {
        const fps = Math.round((frameCount.current * 1000) / elapsed);
        setCurrentFps(fps);
        fpsHistory.current = [...fpsHistory.current.slice(-99), { time: Date.now(), value: fps }];
        if (isAnalyzing) {
          minFpsThisPage.current = Math.min(minFpsThisPage.current, fps);
          maxFpsThisPage.current = Math.max(maxFpsThisPage.current, fps);
          if (fps < 30) fpsDrops.current.push(fps);
        }
        frameCount.current = 0;
        lastTime.current = now;
      }
      requestId = requestAnimationFrame(update);
    };
    requestId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestId);
  }, [isAnalyzing]);

  // ── Route Discovery on mount ───────────────────────────────────────────────
  useEffect(() => {
    discoverRoutes().then(setRoutes);
  }, []);

  // ── Navigate to next page ──────────────────────────────────────────────────
  // BUG FIX: Effect had `router` and `routes` as deps but those change → infinite triggers.
  //          Use a ref for routes inside the effect.
  const routesRef = useRef(routes);
  useEffect(() => { routesRef.current = routes; }, [routes]);

  useEffect(() => {
    if (!isAnalyzing || currentIndex === -1) return;
    if (currentIndex >= routesRef.current.length) {
      finishAnalysis();
      return;
    }
    const targetPath = routesRef.current[currentIndex];
    if (pathname !== targetPath) {
      router.push(targetPath);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAnalyzing, currentIndex]);

  // ── Analyze current page once pathname settles ─────────────────────────────
  // BUG FIX: Original effect depended on `webVitals` and `currentFps` which change every second
  //          → infinite re-runs during analysis. Use refs for those values.
  const webVitalsRef = useRef(webVitals);
  useEffect(() => { webVitalsRef.current = webVitals; }, [webVitals]);
  const currentFpsRef = useRef(currentFps);
  useEffect(() => { currentFpsRef.current = currentFps; }, [currentFps]);

  // BUG FIX: Guard against re-running for the same pathname
  const analyzedPaths = useRef(new Set<string>());

  useEffect(() => {
    if (!isAnalyzing) return;
    if (analyzedPaths.current.has(pathname)) return;

    analyzedPaths.current.add(pathname);

    const analyze = async () => {
      minFpsThisPage.current = 120;
      maxFpsThisPage.current = 0;
      fpsDrops.current = [];

      await new Promise((r) => setTimeout(r, 1200)); // let page settle

      const seo = await analyzeSEO();
      const accessibility = analyzeAccessibility();
      const resources = analyzeResources();

      await new Promise((r) => setTimeout(r, 1500)); // FPS sampling window

      const avgFpsSlice = fpsHistory.current.slice(-10);
      const avgFps =
        avgFpsSlice.length > 0
          ? Math.round(avgFpsSlice.reduce((a, b) => a + b.value, 0) / avgFpsSlice.length)
          : currentFpsRef.current;

      const pageMetrics: PageMetrics = {
        path: pathname,
        fps: {
          current: currentFpsRef.current,
          min: minFpsThisPage.current === 120 ? currentFpsRef.current : minFpsThisPage.current,
          max: maxFpsThisPage.current,
          avg: avgFps,
          drops: [...fpsDrops.current],
        },
        vitals: { ...webVitalsRef.current },
        seo,
        accessibility,
        resources,
        timestamp: Date.now(),
      };

      setCurrentMetrics(pageMetrics);
      setResults((prev) => {
        // BUG FIX: Avoid duplicate entries for same path
        if (prev.find((p) => p.path === pathname)) return prev;
        return [...prev, pageMetrics];
      });

      setTimeout(() => setCurrentIndex((prev) => prev + 1), 300);
    };

    analyze();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, isAnalyzing]);

  const startAnalysis = useCallback(async () => {
    const discovered = await discoverRoutes();
    setRoutes(discovered);
    routesRef.current = discovered;
    setResults([]);
    analyzedPaths.current.clear();
    setCurrentMetrics({});
    setIsAnalyzing(true);
    setCurrentIndex(0);
    setIsExpanded(true);
    setActiveTab("overview");
  }, []);

  const stopAnalysis = useCallback(() => {
    setIsAnalyzing(false);
    setCurrentIndex(-1);
  }, []);

  const finishAnalysis = useCallback(() => {
    setIsAnalyzing(false);
    setCurrentIndex(-1);
    setActiveTab("overview");
  }, []);

  // ── Report Generation ──────────────────────────────────────────────────────
  // BUG FIX: Called on every render with no memoization; moved to useCallback
  const generateReport = useCallback((): AnalysisReport => {
    if (results.length === 0) {
      return {
        pages: [],
        summary: { avgFps: 0, avgSeoScore: 0, avgAccessibilityScore: 0, totalIssues: 0, criticalIssues: 0, recommendations: [] },
        trends: { fpsHistory: [], loadTimeHistory: [] },
      };
    }
    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;

    const recommendations: string[] = [];
    results.forEach((page) => {
      if (page.fps.min < 30)
        recommendations.push(`${page.path}: Critical FPS drops (min ${page.fps.min} FPS)`);
      if (page.vitals.lcp > 2500)
        recommendations.push(`${page.path}: Slow LCP (${Math.round(page.vitals.lcp)}ms) — optimise images/fonts`);
      if (page.vitals.cls > 0.1)
        recommendations.push(`${page.path}: Layout shift (CLS ${page.vitals.cls.toFixed(3)}) — add size attrs to images`);
      if (page.seo.score < 70)
        recommendations.push(`${page.path}: Low SEO score (${page.seo.score}%)`);
      if (page.resources.jsSize > 500)
        recommendations.push(`${page.path}: Large JS bundle (${page.resources.jsSize} KB) — code-split`);
      if (page.resources.domNodes > 1500)
        recommendations.push(`${page.path}: Heavy DOM (${page.resources.domNodes} nodes) — virtualise lists`);
    });

    return {
      pages: results,
      summary: {
        avgFps: Math.round(avg(results.map((r) => r.fps.avg))),
        avgSeoScore: Math.round(avg(results.map((r) => r.seo.score))),
        avgAccessibilityScore: Math.round(avg(results.map((r) => r.accessibility.score))),
        totalIssues: recommendations.length,
        criticalIssues: recommendations.filter((r) => r.includes("Critical")).length,
        recommendations,
      },
      trends: {
        fpsHistory: fpsHistory.current,
        loadTimeHistory: results.map((r) => ({ time: r.timestamp, value: r.vitals.lcp })),
      },
    };
  }, [results]);

  const exportReport = useCallback(() => {
    const report = generateReport();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `perf-report-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    // BUG FIX: Original code never revoked the object URL → memory leak
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }, [generateReport]);

  const report = generateReport();

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col items-end gap-3 font-sans">
      {/* ── Badge ── */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={cn(
          "flex items-center gap-3 rounded-full border border-white/20 bg-zinc-900/90 px-4 py-2 text-white shadow-2xl backdrop-blur-xl cursor-pointer hover:bg-zinc-800 transition-all select-none",
          isAnalyzing && "ring-2 ring-indigo-500 shadow-indigo-500/20"
        )}
        onClick={() => setIsExpanded((v) => !v)}
      >
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "h-2 w-2 rounded-full",
              isAnalyzing
                ? "bg-indigo-400 animate-pulse"
                : currentFps > 50
                  ? "bg-emerald-400 animate-pulse"
                  : currentFps > 30
                    ? "bg-amber-400 animate-pulse"
                    : "bg-red-400 animate-pulse"
            )}
          />
          <span className="font-mono text-sm font-bold">
            {isAnalyzing
              ? `${currentIndex + 1}/${routes.length} pages`
              : `${currentFps} FPS`}
          </span>
        </div>

        {isAnalyzing && (
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <RefreshCw className="h-3 w-3 animate-spin" />
            <span className="truncate max-w-[100px]">{pathname}</span>
          </div>
        )}

        {!isAnalyzing && results.length > 0 && (
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 text-xs">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
            <span>{results.length} pages</span>
          </div>
        )}

        <ChevronDown
          className={cn(
            "h-4 w-4 text-zinc-400 transition-transform",
            isExpanded && "rotate-180"
          )}
        />
      </motion.div>

      {/* ── Expanded Panel ── */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="w-[480px] rounded-2xl border border-white/10 bg-zinc-900/95 text-white shadow-2xl backdrop-blur-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-zinc-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-indigo-500/20">
                  <Gauge className="h-5 w-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Performance Lab</h3>
                  <p className="text-xs text-zinc-400">Advanced Site Analyzer</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {results.length > 0 && (
                  <button
                    onClick={exportReport}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                    title="Export JSON Report"
                  >
                    <Download className="h-4 w-4 text-zinc-400" />
                  </button>
                )}
                <button
                  onClick={() => setIsExpanded(false)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  aria-label="Close panel"
                >
                  <X className="h-4 w-4 text-zinc-400" />
                </button>
              </div>
            </div>

            {/* Body */}
            {!isAnalyzing && results.length === 0 ? (
              /* ── Idle ── */
              <div className="p-6 space-y-6">
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-zinc-200">
                    Automatic Site Analysis
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Discovers all routes and measures FPS, Web Vitals, SEO,
                    Accessibility, and Resource usage for every page.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: <Zap className="h-4 w-4 text-amber-400" />, label: "FPS Monitoring", sub: "Real-time frame drops" },
                    { icon: <Timer className="h-4 w-4 text-blue-400" />, label: "Web Vitals", sub: "LCP, FID, CLS, FCP, TTFB" },
                    { icon: <Search className="h-4 w-4 text-emerald-400" />, label: "SEO Score", sub: "Meta, links, structure" },
                    { icon: <Accessibility className="h-4 w-4 text-purple-400" />, label: "A11y Check", sub: "Contrast, ARIA, keyboard" },
                  ].map(({ icon, label, sub }) => (
                    <div
                      key={label}
                      className="p-3 rounded-xl bg-zinc-800/50 border border-white/5"
                    >
                      {icon}
                      <div className="text-xs font-medium text-zinc-300 mt-2">{label}</div>
                      <div className="text-[10px] text-zinc-500">{sub}</div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={startAnalysis}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold transition-all shadow-lg shadow-indigo-500/25"
                >
                  <Play className="h-4 w-4" />
                  Start Full Analysis
                </button>
              </div>
            ) : isAnalyzing ? (
              /* ── Analyzing ── */
              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-300">Analysing pages…</span>
                    <span className="text-indigo-400 font-mono">
                      {Math.round(
                        routes.length > 0
                          ? (currentIndex / routes.length) * 100
                          : 0
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${routes.length > 0 ? (currentIndex / routes.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-white/5">
                  <span className="text-xs text-zinc-400">Current Page</span>
                  <span className="text-xs font-mono text-indigo-400 truncate max-w-[220px]">
                    {pathname}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Stat value={currentFps} label="FPS" color="text-emerald-400" />
                  <Stat value={`${Math.round(webVitals.lcp)}ms`} label="LCP" color="text-blue-400" />
                  <Stat
                    value={(currentMetrics as PageMetrics)?.seo?.score ?? "—"}
                    label="SEO"
                    color="text-purple-400"
                  />
                </div>

                <button
                  onClick={stopAnalysis}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold transition-colors"
                >
                  <StopCircle className="h-4 w-4 text-red-400" />
                  Stop Analysis
                </button>
              </div>
            ) : (
              /* ── Results ── */
              <div className="flex flex-col h-[600px]">
                {/* Tabs */}
                <div className="flex border-b border-white/5 shrink-0">
                  {(["overview", "vitals", "seo", "accessibility", "resources"] as const).map(
                    (tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                          "flex-1 py-3 text-xs font-medium capitalize transition-colors relative",
                          activeTab === tab
                            ? "text-white"
                            : "text-zinc-500 hover:text-zinc-300"
                        )}
                      >
                        {tab}
                        {activeTab === tab && (
                          <motion.div
                            layoutId="activeTab"
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
                          />
                        )}
                      </button>
                    )
                  )}
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
                  {activeTab === "overview" && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <SummaryCard
                          icon={<Activity className="h-4 w-4 text-emerald-400" />}
                          label="Avg FPS"
                          value={report.summary.avgFps}
                          sub={
                            report.summary.avgFps > 50
                              ? "Excellent"
                              : report.summary.avgFps > 30
                                ? "Good"
                                : "Poor"
                          }
                          color="emerald"
                        />
                        <SummaryCard
                          icon={<Search className="h-4 w-4 text-blue-400" />}
                          label="SEO Score"
                          value={`${report.summary.avgSeoScore}%`}
                          sub={report.summary.avgSeoScore > 80 ? "Optimised" : "Needs work"}
                          color="blue"
                        />
                        <SummaryCard
                          icon={<Accessibility className="h-4 w-4 text-purple-400" />}
                          label="Accessibility"
                          value={`${report.summary.avgAccessibilityScore}%`}
                          color="purple"
                        />
                        <SummaryCard
                          icon={<AlertTriangle className="h-4 w-4 text-red-400" />}
                          label="Issues"
                          value={report.summary.totalIssues}
                          sub={`${report.summary.criticalIssues} critical`}
                          color="red"
                        />
                      </div>

                      {/* FPS Chart */}
                      {fpsHistory.current.length > 0 && (
                        <div className="p-4 rounded-xl bg-zinc-800/30 border border-white/5">
                          <h4 className="text-xs font-semibold mb-4 flex items-center gap-2">
                            <TrendingUp className="h-3.5 w-3.5 text-zinc-400" />
                            FPS History
                          </h4>
                          <div className="h-32">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={fpsHistory.current.slice(-30)}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="time" hide />
                                <YAxis domain={[0, 120]} hide />
                                <Tooltip
                                  contentStyle={{
                                    backgroundColor: "#18181b",
                                    border: "none",
                                    borderRadius: "8px",
                                    fontSize: "12px",
                                  }}
                                  itemStyle={{ color: "#10b981" }}
                                  formatter={(v: any) => [`${v} FPS`, "FPS"]}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="value"
                                  stroke="#10b981"
                                  strokeWidth={2}
                                  dot={false}
                                  isAnimationActive={false}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}

                      {/* Recommendations */}
                      {report.summary.recommendations.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-semibold text-zinc-300">
                            Recommendations
                          </h4>
                          <div className="space-y-2">
                            {report.summary.recommendations.slice(0, 6).map((rec, i) => (
                              <div
                                key={i}
                                className="flex items-start gap-2 p-3 rounded-lg bg-zinc-800/30 border border-white/5 text-xs"
                              >
                                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                                <span className="text-zinc-300">{rec}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {activeTab === "vitals" && (
                    <div className="space-y-4">
                      {results.map((page) => (
                        <div key={page.path} className="p-4 rounded-xl bg-zinc-800/30 border border-white/5">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-medium text-zinc-300 truncate max-w-[200px]">
                              {page.path}
                            </span>
                            <span
                              className={cn(
                                "text-xs px-2 py-1 rounded-full",
                                page.vitals.lcp < 2500
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : page.vitals.lcp < 4000
                                    ? "bg-amber-500/20 text-amber-400"
                                    : "bg-red-500/20 text-red-400"
                              )}
                            >
                              LCP {Math.round(page.vitals.lcp)} ms
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-center">
                            <MiniStat label="FCP" value={`${Math.round(page.vitals.fcp)}ms`} />
                            <MiniStat label="FID" value={`${Math.round(page.vitals.fid)}ms`} />
                            <MiniStat label="CLS" value={page.vitals.cls.toFixed(3)} />
                            <MiniStat label="TTFB" value={`${Math.round(page.vitals.ttfb)}ms`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === "seo" && (
                    <div className="space-y-4">
                      {results.map((page) => {
                        const { score, ...checks } = page.seo;
                        return (
                          <div key={page.path} className="p-4 rounded-xl bg-zinc-800/30 border border-white/5">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-medium text-zinc-300 truncate max-w-[200px]">
                                {page.path}
                              </span>
                              <ScoreCircle score={score} max={100} color="#10b981" />
                            </div>
                            <div className="grid grid-cols-5 gap-1.5">
                              {Object.entries(checks).map(([key, value]) => (
                                <div
                                  key={key}
                                  className={cn(
                                    "p-2 rounded-lg text-center",
                                    value ? "bg-emerald-500/15" : "bg-red-500/15"
                                  )}
                                  title={key}
                                >
                                  <div className="text-[9px] text-zinc-400 capitalize leading-tight">
                                    {key.replace(/([A-Z])/g, " $1").trim()}
                                  </div>
                                  {value ? (
                                    <CheckCircle2 className="h-3 w-3 text-emerald-400 mx-auto mt-1" />
                                  ) : (
                                    <X className="h-3 w-3 text-red-400 mx-auto mt-1" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === "accessibility" && (
                    <div className="space-y-4">
                      {results.map((page) => {
                        const { score, ...checks } = page.accessibility;
                        return (
                          <div key={page.path} className="p-4 rounded-xl bg-zinc-800/30 border border-white/5">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-medium text-zinc-300 truncate max-w-[200px]">
                                {page.path}
                              </span>
                              <span className="text-lg font-bold text-purple-400">{score}%</span>
                            </div>
                            <div className="space-y-2">
                              {Object.entries(checks).map(([key, value]) => (
                                <div
                                  key={key}
                                  className="flex items-center justify-between text-xs"
                                >
                                  <span className="text-zinc-400 capitalize">
                                    {key.replace(/([A-Z])/g, " $1").trim()}
                                  </span>
                                  {value ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                  ) : (
                                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === "resources" && (
                    <div className="space-y-4">
                      {results.map((page) => (
                        <div key={page.path} className="p-4 rounded-xl bg-zinc-800/30 border border-white/5">
                          <div className="text-xs font-medium text-zinc-300 mb-3">
                            {page.path}
                          </div>
                          <div className="space-y-3">
                            <ResourceBar label="JavaScript" value={page.resources.jsSize} max={1000} color="bg-amber-500" unit="KB" />
                            <ResourceBar label="CSS" value={page.resources.cssSize} max={500} color="bg-blue-500" unit="KB" />
                            <ResourceBar label="Images" value={page.resources.imageSize} max={2000} color="bg-purple-500" unit="KB" />
                          </div>
                          <div className="grid grid-cols-3 gap-2 mt-3">
                            <MiniStat label="Requests" value={page.resources.totalRequests} />
                            <MiniStat label="DOM Nodes" value={page.resources.domNodes} />
                            <MiniStat label="Max Depth" value={page.resources.domDepth} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/5 bg-zinc-800/30 shrink-0">
                  <button
                    onClick={startAnalysis}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold transition-all"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Run New Analysis
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sub-components (extracted to avoid inline complexity) ────────────────────

function Stat({
  value,
  label,
  color,
}: {
  value: string | number;
  label: string;
  color: string;
}) {
  return (
    <div className="p-3 rounded-xl bg-zinc-800/30 text-center">
      <div className={cn("text-lg font-bold", color)}>{value}</div>
      <div className="text-[10px] text-zinc-500 mt-0.5">{label}</div>
    </div>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="p-2 rounded-lg bg-zinc-800/50 text-center">
      <div className="text-sm font-bold text-zinc-200">{value}</div>
      <div className="text-[10px] text-zinc-500">{label}</div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color: "emerald" | "blue" | "purple" | "red";
}) {
  const colorMap = {
    emerald: "from-emerald-500/10 to-emerald-600/5 border-emerald-500/20",
    blue: "from-blue-500/10 to-blue-600/5 border-blue-500/20",
    purple: "from-purple-500/10 to-purple-600/5 border-purple-500/20",
    red: "from-red-500/10 to-red-600/5 border-red-500/20",
  };
  return (
    <div className={cn("p-4 rounded-xl bg-gradient-to-br border", colorMap[color])}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs font-medium text-zinc-300">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-[10px] text-zinc-400 mt-1">{sub}</div>}
    </div>
  );
}

function ScoreCircle({
  score,
  max,
  color,
}: {
  score: number;
  max: number;
  color: string;
}) {
  const pct = Math.round((score / max) * 100);
  return (
    <div
      className="h-8 w-8 rounded-full border-2 flex items-center justify-center"
      style={{ borderColor: color }}
    >
      <span className="text-[10px] font-bold" style={{ color }}>
        {pct}
      </span>
    </div>
  );
}

function ResourceBar({
  label,
  value,
  max,
  color,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  unit: string;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-zinc-400">{label}</span>
        <span className="text-zinc-300">
          {value} {unit}
        </span>
      </div>
      <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={cn("h-full transition-all", color)}
          style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
        />
      </div>
    </div>
  );
}

// ─── Custom scrollbar styles ──────────────────────────────────────────────────
// BUG FIX: Style injection repeated on every module import. Guard with a flag.
if (typeof document !== "undefined" && !document.getElementById("perf-lab-styles")) {
  const style = document.createElement("style");
  style.id = "perf-lab-styles";
  style.textContent = `
    .custom-scrollbar::-webkit-scrollbar { width: 5px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.04); border-radius: 3px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.18); border-radius: 3px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3); }
  `;
  document.head.appendChild(style);
}
