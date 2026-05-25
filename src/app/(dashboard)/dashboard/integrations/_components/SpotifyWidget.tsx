import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Disc3, Pause, Play, Music, Signal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function SpotifyWidget({ isConnected }: { isConnected: boolean }) {
    const { t } = useLanguage();
    const [isPlaying, setIsPlaying] = useState(true);
    const [progress, setProgress] = useState(65);

    const mockSong = {
        title: "Midnight City",
        artist: "M83",
        albumArt: "https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36",
        duration: "4:03",
        currentTime: "2:38"
    };

    useEffect(() => {
        if (!isConnected || !isPlaying) return;
        const interval = setInterval(() => {
            setProgress(prev => prev >= 100 ? 0 : prev + 0.5);
        }, 1000);
        return () => clearInterval(interval);
    }, [isConnected, isPlaying]);

    if (!isConnected) {
        return (
            <BentoCard delay={0.5} className="border-dashed border-zinc-300 dark:border-zinc-700 bg-transparent">
                <div className="flex flex-col items-center justify-center text-center py-8">
                    <div className="mb-4 rounded-full bg-zinc-100 p-4 dark:bg-zinc-800">
                        <Music className="h-6 w-6 text-zinc-400" />
                    </div>
                    <h4 className="font-bold text-zinc-900 dark:text-white">{t("integrations.musicWidget")}</h4>
                    <p className="mt-1 text-sm text-zinc-500">{t("integrations.connectSpotifyDesc")}</p>
                </div>
            </BentoCard>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">{t("integrations.livePreview")}</span>
                <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-500">
                    <Signal className="h-3 w-3" /> {t("integrations.online")}
                </span>
            </div>
            <div className="relative overflow-hidden rounded-2xl bg-zinc-900 p-4 text-white shadow-xl ring-1 ring-white/10">
                <div
                    className="absolute inset-0 z-0 opacity-30 blur-xl"
                    style={{ backgroundImage: `url(${mockSong.albumArt})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                />

                <div className="relative z-10 flex items-center gap-4">
                    <motion.div
                        animate={{ rotate: isPlaying ? 360 : 0 }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full shadow-lg ring-2 ring-white/20"
                    >
                        <img src={mockSong.albumArt} alt="Album" className="h-full w-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <div className="h-4 w-4 rounded-full bg-zinc-900 ring-4 ring-zinc-800" />
                        </div>
                    </motion.div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <Disc3 className={cn("h-3 w-3 text-[#1DB954]", isPlaying && "animate-spin")} />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#1DB954]">Now Playing</span>
                        </div>
                        <h4 className="truncate font-bold text-white text-lg leading-tight mt-1">{mockSong.title}</h4>
                        <p className="truncate text-sm text-zinc-400">{mockSong.artist}</p>
                    </div>

                    <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1DB954] text-black shadow-lg shadow-[#1DB954]/20 transition-transform hover:scale-105 active:scale-95"
                    >
                        {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current pl-1" />}
                    </button>
                </div>

                <div className="relative z-10 mt-4 flex items-center gap-3 text-xs font-medium text-zinc-400">
                    <span>{mockSong.currentTime}</span>
                    <div className="group relative h-1.5 flex-1 cursor-pointer rounded-full bg-white/10">
                        <div className="absolute h-full rounded-full bg-white/30 group-hover:bg-[#1DB954]" style={{ width: `${progress}%` }} />
                        <div className="absolute top-1/2 -mt-1.5 h-3 w-3 rounded-full bg-white opacity-0 shadow transition-opacity group-hover:opacity-100" style={{ left: `${progress}%`, marginLeft: '-6px' }} />
                    </div>
                    <span>{mockSong.duration}</span>
                </div>
            </div>
        </motion.div>
    );
}

