"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, X, ArrowRight, Fingerprint, AtSign } from "lucide-react";
import debounce from "lodash.debounce";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { checkUsernameAvailability } from "@/actions/username";
import { GlobalCursor } from "../shared/GlobalCursor";

// --- TEMPLATE IMPORTS ---
import { BlockPixel } from "./templates/BlockPixel";
import { MinimalGlass } from "./templates/MinimalGlass";
import { NeoBrutal } from "./templates/NeoBrutal";
import { SwissClean } from "./templates/SwissClean";
import { CyberGlitch } from "./templates/CyberGlitch";
import { ZenithAbstract } from "./templates/ZenithAbstract";
import { ZenithPro } from "./templates/ZenithPro";
import { NoirEditorial } from "./templates/NoirEditorial";
import { VanguardArchive } from "./templates/VanguardArchive";
import { TitanForge } from "./templates/TitanForge";
import { VelvetShadow } from "./templates/VelvetShadow";
import { NoirLux } from "./templates/NoirLux";
import { HoloGlass } from "./templates/HoloGlass";
import { MidnightVelvet } from "./templates/MidnightVelvet";
import { SwissPlatinum } from "./templates/SwissPlatinum";
import { RetroHorizon } from "./templates/RetroHorizon";
import { CrystalCavern } from "./templates/CrystalCavern";
import { LuminaGlass } from "./templates/LuminaGlass";
import { InkFlow } from "./templates/InkFlow";
import { AeroVision } from "./templates/AeroVision";
import { VantaModern } from "./templates/VantaModern";
import { HyperChrome } from "./templates/HyperChrome";
import { SolarisFlux } from "./templates/SolarisFlux";
import { EtherealMono } from "./templates/EtherealMono";
import { NeonZenith } from "./templates/NeonZenith";
import { PaperCraft } from "./templates/PaperCraft";
import { PixelVerse } from "./templates/PixelVerse";
import { EduFlow } from "./templates/EduFlow";
import { NeonFlux } from "./templates/NeonFlux";
import { VelvetNoir } from "./templates/VelvetNoir";
import { EcoSphere } from "./templates/EcoSphere";
import { TechMatrix } from "./templates/TechMatrix";
import { RetroVibe } from "./templates/RetroVibe";
import { ZenSpace } from "./templates/ZenSpace";
import { AuraMesh } from "./templates/AuraMesh";
import { LuminaVoid } from "./templates/LuminaVoid";
import { NeumorphicNexus } from "./templates/NeumorphicNexus";
import { DuskMirage } from "./templates/DuskMirage";

const QuantumPulse = () => null; const CyberPunk = () => null;
const EtherealAurora = () => null; const LiquidMetal = () => null; const BentoGridPro = () => null;

import { defaultWidgetSettings, type WidgetSettings, type Product } from "@/lib/widget-types";

// --- TYPES ---
interface LinkData { title: string; url: string; icon?: string; }
export interface ProfileData {
  name: string;
  username: string;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  links: LinkData[];
  colors?: string[] | null;
  skills: string[];
  theme?: string;
  designTemplate?: string;
  customCursor?: string;
  spotifyConnected?: boolean;
  widgetSettings?: string | null;
  parsedWidgetSettings?: WidgetSettings;
  products?: Product[];
  knowledgeBlocks?: any[];
  forcedMode?: 'light' | 'dark' | null;
  customCSS?: string | null;
}

// --- MINIMALIST MODERN MODAL ---
const JoinTwinlyModal = ({ onClose }: { onClose: () => void }) => {
  const [username, setUsername] = useState("");
  const [visitorCount, setVisitorCount] = useState(240);
  const [status, setStatus] = useState<{ checking: boolean; available: boolean | null; reason?: string }>({
    checking: false,
    available: null,
  });

  useEffect(() => {
    // Lock body scroll when modal is open to prevent mobile freezing
    document.body.style.overflow = "hidden";
    const interval = setInterval(() => {
      setVisitorCount(prev => prev + (Math.random() > 0.7 ? 1 : 0));
    }, 5000);
    return () => {
      document.body.style.overflow = "unset";
      clearInterval(interval);
    };
  }, []);

  const debouncedCheck = useCallback(
    debounce(async (val: string) => {
      if (val.length < 3) {
        setStatus({ checking: false, available: null });
        return;
      }
      setStatus({ checking: true, available: null });
      try {
        const result = await checkUsernameAvailability(val);
        setStatus({ checking: false, available: result.available, reason: result.reason });
      } catch (error) {
        setStatus({ checking: false, available: false, reason: "Error" });
      }
    }, 500),
    []
  );

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^a-zA-Z0-9._-]/g, "").toLowerCase();
    setUsername(val);
    debouncedCheck(val);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0 overflow-hidden">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-[360px] isolate"
      >
        {/* Ambient Glows */}
        <div className={cn(
          "absolute -inset-16 opacity-30 blur-[80px] transition-colors duration-700 pointer-events-none -z-10",
          status.available === true ? "bg-o-emerald-500/40" :
            status.available === false ? "bg-red-500/40" :
              "bg-o-indigo-500/20"
        )} />

        <div className="relative overflow-hidden rounded-[32px] border border-white/20 dark:border-white/10 bg-white/80 dark:bg-o-zinc-950/90 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] backdrop-blur-2xl ring-1 ring-black/5 dark:ring-white/5">
          {/* Noise Texture Removed */}

          {/* Top Decorative Graphic */}
          <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-o-indigo-500/10 via-transparent to-transparent pointer-events-none" />

          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }} 
            className="absolute top-3 right-3 p-3 text-o-zinc-400 hover:text-o-zinc-900 dark:hover:text-white transition-all hover:rotate-90 z-50 rounded-full"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-7 flex flex-col items-center text-center">
            {/* Animated Icon Container */}
            <motion.div
              animate={status.available === true ? { scale: [1, 1.1, 1] } : {}}
              transition={{ repeat: Infinity, duration: 2 }}
              className={cn(
                "mb-4 h-14 w-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500 relative group",
                status.available === true ? "bg-o-emerald-500 dark:bg-o-emerald-400 text-white dark:text-black" :
                  status.available === false ? "bg-red-500 text-white" :
                    "bg-o-zinc-100 dark:bg-o-zinc-900 border border-o-zinc-200 dark:border-white/10 text-o-zinc-400 dark:text-o-zinc-500"
              )}
            >
              <Fingerprint className="w-7 h-7" />
              {status.available === true && (
                <div className="absolute -inset-1 bg-o-emerald-500/20 rounded-[18px] blur-md animate-pulse" />
              )}
            </motion.div>

            <h2 className="text-xl font-black text-o-zinc-900 dark:text-white tracking-tight mb-2">Kimliğini Ayırt</h2>
            <p className="text-o-zinc-500 dark:text-o-zinc-400 text-[13px] mb-6 leading-relaxed font-medium">
              Sana özel <span className="text-o-zinc-900 dark:text-o-zinc-200 decoration-1 underline underline-offset-4 decoration-o-indigo-500/30">twinly.me</span> bağlantısını rezerve et.
            </p>

            <div className="w-full space-y-2">
              <div className={cn(
                "group flex items-center rounded-2xl border-2 transition-all duration-500 relative",
                status.available === true ? "border-o-emerald-500/50 bg-o-emerald-500/5 shadow-[0_0_20px_rgba(16,185,129,0.12)]" :
                  status.available === false ? "border-red-500/50 bg-red-500/5 shadow-[0_0_20px_rgba(239,68,68,0.08)]" :
                    "border-o-zinc-200 dark:border-white/10 bg-o-zinc-50 dark:bg-black/40 focus-within:border-o-indigo-500/50 focus-within:ring-2 focus-within:ring-o-indigo-500/5"
              )}>
                <div className="pl-4 pr-2 text-o-zinc-400 dark:text-o-zinc-500 select-none">
                  <AtSign className="w-4 h-4 group-focus-within:text-o-indigo-500 transition-colors" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={handleInput}
                  placeholder="kullanıcıadı"
                  className="w-full bg-transparent border-none focus:ring-0 text-o-zinc-900 dark:text-white font-bold text-base py-3 pr-4 placeholder:text-o-zinc-300 dark:placeholder:text-o-zinc-700 outline-none"
                  autoFocus
                />
                <div className="pr-4">
                  <AnimatePresence mode="wait">
                    {status.checking ? (
                      <motion.div key="check" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}>
                        <Loader2 className="w-4 h-4 text-o-indigo-500 animate-spin" />
                      </motion.div>
                    ) : status.available === true ? (
                      <motion.div key="ok" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}>
                        <Check className="w-4 h-4 text-o-emerald-500 dark:text-o-emerald-400" />
                      </motion.div>
                    ) : status.available === false ? (
                      <motion.div key="fail" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}>
                        <X className="w-4 h-4 text-red-500 dark:text-red-400" />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </div>

              <div className="h-5 px-3 text-[11px] font-bold text-left overflow-hidden">
                <AnimatePresence mode="wait">
                  {status.available === false ? (
                    <motion.span key="r" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="text-red-500 dark:text-red-400 block tracking-wide">
                      × Bu isim zaten alınmış.
                    </motion.span>
                  ) : status.available === true ? (
                    <motion.span key="a" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="text-o-emerald-600 dark:text-o-emerald-400 block tracking-wide">
                      ✓ Harika! Bu isim müsait.
                    </motion.span>
                  ) : (
                    <motion.span key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-o-zinc-400 dark:text-o-zinc-600 block font-medium">
                      Harf, rakam ve nokta.
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <Link
              href={`/signup?username=${username}`}
              onClick={(e) => { if (!status.available) e.preventDefault(); }}
              className={cn(
                "w-full mt-4 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 transition-all duration-300 relative overflow-hidden group/btn",
                status.available === true
                  ? "bg-o-zinc-950 dark:bg-white text-white dark:text-black hover:scale-[1.02] shadow-lg active:scale-95"
                  : "bg-o-zinc-100 dark:bg-o-zinc-900/50 text-o-zinc-400 dark:text-o-zinc-600 cursor-not-allowed"
              )}
            >
              {status.available === true && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite] pointer-events-none" />
              )}
              <span>İsmi Sahiplen</span>
              <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            </Link>

            <div className="mt-6 flex items-center justify-center gap-2 px-3 py-1.5 bg-o-zinc-100/50 dark:bg-o-zinc-900/50 rounded-full text-[10px] text-o-zinc-500 dark:text-o-zinc-400 uppercase tracking-[0.1em] font-black">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute h-full w-full rounded-full bg-o-emerald-500 opacity-75"></span>
                <span className="relative h-1.5 w-1.5 rounded-full bg-o-emerald-500"></span>
              </span>
              <span>{visitorCount} Kişi İnceliyor</span>
            </div>
          </div>
        </div>
      </motion.div>

      <style jsx>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

// --- MAIN PAGE COMPONENT ---
export function PublicProfile({ profile }: { profile: ProfileData }) {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Popup logic: Trigger faster and ignore session check for testing ease if user is developing
    const timer = setTimeout(() => {
      setShowModal(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  let Template;
  switch (profile.designTemplate) {
    case "minimalglass": Template = MinimalGlass; break;
    case "neobrutal": Template = NeoBrutal; break;
    case "swissclean": Template = SwissClean; break;
    case "cyberglitch": Template = CyberGlitch; break;
    case "zenithabstract": Template = ZenithAbstract; break;
    case "zenithpro": Template = ZenithPro; break;
    case "noirEditorial": Template = NoirEditorial; break;
    case "vanguardArchive": Template = VanguardArchive; break;
    case "titanForge": Template = TitanForge; break;
    case "quantumPulse": Template = QuantumPulse; break;
    case "velvetShadow": Template = VelvetShadow; break;
    case "noirlux": Template = NoirLux; break;
    case "cyberpunk": Template = CyberPunk; break;
    case "hologlass": Template = HoloGlass; break;
    case "midnightvelvet": Template = MidnightVelvet; break;
    case "swissplatinum": Template = SwissPlatinum; break;
    case "etherealaurora": Template = EtherealAurora; break;
    case "retrohorizon": Template = RetroHorizon; break;
    case "crystalcavern": Template = CrystalCavern; break;
    case "inkflow": Template = InkFlow; break;
    case "aerovision": Template = AeroVision; break;
    case "vantamodern": Template = VantaModern; break;
    case "hyperchrome": Template = HyperChrome; break;
    case "solarisflux": Template = SolarisFlux; break;
    case "etherealmono": Template = EtherealMono; break;
    case "neonzenith": Template = NeonZenith; break;
    case "etherealaurora": Template = EtherealAurora; break;
    case "auramesh": Template = AuraMesh; break;
    case "luminavoid": Template = LuminaVoid; break;
    case "neumorphicnexus": Template = NeumorphicNexus; break;
    case "duskmirage":
    case "duskMirage": Template = DuskMirage; break;
    case "prismFlux":
    case "prismflux": Template = AeroVision; break;
    case "quantumPulse":
    case "quantumpulse": Template = TechMatrix; break;
    case "cyberpunk":
    case "CyberPunk": Template = CyberGlitch; break;
    case "liquidmetal":
    case "LiquidMetal": Template = LuminaGlass; break;
    case "bentogridpro":
    case "BentoGridPro":
    case "bentogrid": Template = AuraMesh; break;
    case "luminaglass":
    case "LuminaGlass":
    case "luminaGlass": Template = LuminaGlass; break;
    case "papercraft": Template = PaperCraft; break;
    case "pixelverse": Template = PixelVerse; break;
    case "eduflow": Template = EduFlow; break;
    case "neonflux": Template = NeonFlux; break;
    case "velvetnoir": Template = VelvetNoir; break;
    case "ecosphere": Template = EcoSphere; break;
    case "techmatrix": Template = TechMatrix; break;
    case "retrovibe": Template = RetroVibe; break;
    case "zenspace": Template = ZenSpace; break;
    case "blockpixel":
    case "BlockPixel":
    default: Template = BlockPixel; break;
  }

  const hasCustomCursor = profile.customCursor && profile.customCursor !== 'auto' && profile.customCursor !== 'default';

  const rawSettings = profile.widgetSettings ? JSON.parse(profile.widgetSettings) : {};
  const parsedWidgetSettings: WidgetSettings = { ...defaultWidgetSettings, ...rawSettings };

  if (parsedWidgetSettings.youtube && !parsedWidgetSettings.youtube.videoId) {
    const videoUrl = (rawSettings.youtube as any)?.videoUrl;
    if (videoUrl) {
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
        /youtube\.com\/shorts\/([^&\n?#]+)/,
      ];
      let extractedId = null;
      for (const pattern of patterns) {
        const match = videoUrl.match(pattern);
        if (match) {
          extractedId = match[1];
          break;
        }
      }
      if (extractedId) {
        parsedWidgetSettings.youtube.videoId = extractedId;
      }
    }
  }

  const profileWithSettings: ProfileData = {
    ...profile,
    parsedWidgetSettings
  };

  return (
    <div className={cn("relative min-h-screen", profile.forcedMode)} id="profile-root">
      {profile.customCSS && <style dangerouslySetInnerHTML={{ __html: profile.customCSS }} />}
      {hasCustomCursor && <GlobalCursor cursor={profile.customCursor!} />}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.8,
          ease: [0.22, 1, 0.36, 1],
          delay: 0.1
        }}
      >
        <Template profile={profileWithSettings} />
      </motion.div>
      <AnimatePresence>
        {showModal && <JoinTwinlyModal onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </div>
  );
}

