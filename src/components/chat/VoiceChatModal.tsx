"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, X, Volume2, VolumeX, Loader2, AlertCircle, Headphones, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface VoiceChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    username: string;
    profileName: string;
    onSendMessage: (message: string) => Promise<string>;
}

type VoiceStatus = "idle" | "listening" | "thinking" | "speaking" | "error";

export function VoiceChatModal({
    isOpen,
    onClose,
    username,
    profileName,
    onSendMessage,
}: VoiceChatModalProps) {
    // --- STATE ---
    const [status, setStatus] = useState<VoiceStatus>("idle");
    const [transcript, setTranscript] = useState("");
    const [aiResponse, setAiResponse] = useState("");
    const [isMuted, setIsMuted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [audioLevel, setAudioLevel] = useState(0);
    const [preferredVoice, setPreferredVoice] = useState<SpeechSynthesisVoice | null>(null);
    const [isHearing, setIsHearing] = useState(false);

    // --- REFS ---
    const recognitionRef = useRef<any>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationRef = useRef<number | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const synthRef = useRef<SpeechSynthesis | null>(null);
    const audioUrlRef = useRef<string | null>(null);

    // Track status in ref for event listeners (immediate access)
    const statusRef = useRef<VoiceStatus>(status);
    // Ses tanıma dinleyicileri bir kez kurulur; güncel prop ve durum bu ref'lerden okunur.
    const isOpenRef = useRef(isOpen);
    const isMutedRef = useRef(isMuted);
    const onSendMessageRef = useRef(onSendMessage);
    useEffect(() => {
        isOpenRef.current = isOpen;
        isMutedRef.current = isMuted;
        onSendMessageRef.current = onSendMessage;
    });

    // --- CLEANUP UTILITIES ---
    const revokeAudioUrl = useCallback(() => {
        if (audioUrlRef.current) {
            URL.revokeObjectURL(audioUrlRef.current);
            audioUrlRef.current = null;
        }
    }, []);

    const updateStatus = useCallback((newStatus: VoiceStatus) => {
        setStatus(newStatus);
        statusRef.current = newStatus;
    }, []);

    // --- AUDIO VISUALIZER ---
    const stopAudioVisualization = useCallback(() => {
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = null;
        }

        if (audioContextRef.current) {
            if (audioContextRef.current.state !== 'closed') {
                audioContextRef.current.close().catch(() => { });
            }
            audioContextRef.current = null;
        }

        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }

        analyserRef.current = null;
        setAudioLevel(0);
    }, []);

    const startAudioVisualization = useCallback(async () => {
        try {
            stopAudioVisualization();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
            audioContextRef.current = new AudioContextClass();
            analyserRef.current = audioContextRef.current.createAnalyser();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            source.connect(analyserRef.current);
            analyserRef.current.fftSize = 256;

            const updateLevel = () => {
                if (!analyserRef.current) return;
                const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
                analyserRef.current.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
                const average = sum / dataArray.length;
                setAudioLevel(average / 128); // 0-2 range
                animationRef.current = requestAnimationFrame(updateLevel);
            };
            updateLevel();
        } catch (err) {
            console.warn("Visualizer failed:", err);
        }
    }, [stopAudioVisualization]);

    // --- SPEECH RECOGNITION ---
    const initSpeechRecognition = useCallback(() => {
        if (typeof window === "undefined") return;

        // Cleanup any existing instance
        if (recognitionRef.current) {
            try { recognitionRef.current.abort(); } catch { }
            recognitionRef.current = null;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setError("Tarayıcınız ses tanımayı desteklemiyor. Lütfen Chrome veya Edge kullanın.");
            return;
        }

        console.log("Speech Recognition: Initializing (Browser: " + navigator.userAgent + ")");
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "tr-TR";
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            console.log("Speech Recognition: Started (Status: Listening)");
            updateStatus("listening");
            setError(null);
            startAudioVisualization();
        };

        recognition.onsoundstart = () => {
            console.log("Speech Recognition: Sound detected...");
            setIsHearing(true);
        };
        recognition.onsoundend = () => {
            console.log("Speech Recognition: Sound ended.");
            setIsHearing(false);
        };

        recognition.onresult = (event: any) => {
            let interimTranscript = "";
            let finalTranscript = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcriptText = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcriptText;
                } else {
                    interimTranscript += transcriptText;
                }
            }

            setTranscript(interimTranscript || finalTranscript);

            if (finalTranscript.trim().length > 1) {
                handleProcessMessage(finalTranscript.trim());
            }
        };

        recognition.onerror = (event: any) => {
            const err = event.error;

            // Silently handle expected non-critical status
            if (err === 'no-speech' || err === 'aborted') {
                console.log(`Speech Recognition Status: ${err}`);
                return;
            }

            // Suppress full error log for "network" to avoid UI overlays in dev
            if (err === 'network') {
                console.warn("Speech Recognition: Network connection interrupted. Will retry automatically.");
                return;
            }

            console.error("Speech Recognition Error:", err);

            if (err === 'not-allowed' || err === 'service-not-allowed') {
                setError("Mikrofon izni reddedildi. Lütfen tarayıcı adres çubundaki kilit simgesine tıklayıp izin verin.");
                updateStatus("error");
                stopAudioVisualization();
            } else {
                setError(`Mikrofon hatası: ${err}`);
                updateStatus("error");
                stopAudioVisualization();
            }
        };

        recognition.onend = () => {
            console.log("Speech Recognition: Ended");
            setIsHearing(false); // Ensure hearing state is cleared

            if (statusRef.current === "listening") {
                console.log("Speech Recognition: Status is listening, auto-restarting in 100ms...");
                // Brief delay to prevent race conditions and hangs in Edge/Chrome
                setTimeout(() => {
                    try {
                        if (statusRef.current === "listening") recognition.start();
                    } catch (e) {
                        console.warn("Speech Recognition: Auto-restart failed.");
                        updateStatus("idle");
                    }
                }, 100);
            }
        };

        recognitionRef.current = recognition;
    }, [startAudioVisualization, stopAudioVisualization]);

    const startListening = useCallback(async () => {
        const isLocalhost = typeof window !== "undefined" &&
            (window.location.hostname === 'localhost' ||
                window.location.hostname === '127.0.0.1' ||
                window.location.hostname === '::1' ||
                window.location.hostname === '0.0.0.0');

        if (typeof window !== "undefined" && !window.isSecureContext && !isLocalhost) {
            console.error("Secure context check failed. Context is not secure.");
            setError("Mikrofon erişimi için HTTPS gereklidir. (Localhost dışında)");
            updateStatus("error");
            return;
        }

        setError(null);
        console.log("Attempting to start listening...");

        try {
            // First, try to start the Speech Recognition (this is the most critical part)
            if (!recognitionRef.current) initSpeechRecognition();

            if (recognitionRef.current) {
                try {
                    recognitionRef.current.start();
                } catch (e: any) {
                    if (e.message && e.message.includes('already started')) {
                        console.log("Recognition already running.");
                    } else {
                        throw e;
                    }
                }
            }

            // Then start visualization (this also requests mic if needed)
            // We do this after recognition to let recognition have priority
            await startAudioVisualization();

        } catch (err: any) {
            console.error("Comprehensive mic start failure:", err);
            updateStatus("error");

            if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
                setError("Mikrofon izni engellenmiş. Lütfen adres çubuğundaki kilit simgesine tıklayıp 'Sıfırla' veya 'İzin Ver' diyerek sayfayı yenileyin.");
            } else if (err.name === "NotFoundError") {
                setError("Kullanılabilir bir mikrofon bulunamadı.");
            } else if (err.name === "NotReadableError") {
                setError("Mikrofon başka bir sekme veya uygulama tarafından kullanılıyor.");
            } else {
                setError(`Başlatma hatası: ${err.message || 'Bilinmeyen hata'}`);
            }
            stopAudioVisualization();
        }
    }, [initSpeechRecognition, startAudioVisualization, stopAudioVisualization]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        updateStatus("idle");
        stopAudioVisualization();
    }, [stopAudioVisualization]);

    // --- MESSAGE PROCESSING & TTS ---
    const handleProcessMessage = async (message: string) => {
        if (statusRef.current === "thinking" || statusRef.current === "speaking") return;

        updateStatus("thinking");
        setAiResponse(""); // Clear previous response
        if (recognitionRef.current) recognitionRef.current.stop();
        stopAudioVisualization();

        try {
            const response = await onSendMessageRef.current(message);
            if (!isOpenRef.current) return;
            setAiResponse(response);

            if (response && !isMutedRef.current) {
                await speak(response);
            } else {
                finishInteraction();
            }
        } catch (err) {
            setError("Bir hata oluştu. Lütfen tekrar deneyin.");
            updateStatus("error");
        }
    };

    const speak = async (text: string) => {
        updateStatus("speaking");
        try {
            // Priority 1: Edge TTS (High Quality & Free with our API route)
            const response = await fetch("/api/edge-tts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    text,
                    voice: "tr-TR-EmelNeural"
                }),
            });

            if (!response.ok) throw new Error("Edge TTS failed");

            const blob = await response.blob();
            if (!isOpenRef.current || isMutedRef.current) return finishInteraction();
            revokeAudioUrl(); // Clean up previous before creating new
            const url = URL.createObjectURL(blob);
            audioUrlRef.current = url;

            if (audioRef.current) {
                audioRef.current.src = url;
                audioRef.current.onended = () => {
                    revokeAudioUrl();
                    finishInteraction();
                };
                audioRef.current.onerror = () => {
                    revokeAudioUrl();
                    finishInteraction();
                };
                await audioRef.current.play();
            }
        } catch (err) {
            console.warn("Edge TTS failed, falling back to ElevenLabs/Local:", err);

            try {
                // Priority 2: ElevenLabs (High Quality API)
                const response = await fetch("/api/elevenlabs/tts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text }),
                });

                if (!response.ok) throw new Error();

                const blob = await response.blob();
                if (!isOpenRef.current || isMutedRef.current) return finishInteraction();
                revokeAudioUrl();
                const url = URL.createObjectURL(blob);
                audioUrlRef.current = url;

                if (audioRef.current) {
                    audioRef.current.src = url;
                    audioRef.current.onended = () => {
                        revokeAudioUrl();
                        finishInteraction();
                    };
                    audioRef.current.onerror = () => {
                        revokeAudioUrl();
                        finishInteraction();
                    };
                    await audioRef.current.play();
                }
            } catch (err2) {
                console.warn("API TTS failed, falling back to local voice:", err2);
                // Priority 3: Native Browser TTS (with Emel preference)
                if (synthRef.current && isOpenRef.current && !isMutedRef.current) {
                    const utterance = new SpeechSynthesisUtterance(text);
                    utterance.lang = "tr-TR";

                    if (preferredVoice) {
                        utterance.voice = preferredVoice;
                    }

                    utterance.rate = 1.0;
                    utterance.pitch = 1.0;
                    utterance.onend = finishInteraction;
                    utterance.onerror = finishInteraction;
                    synthRef.current.speak(utterance);
                } else {
                    finishInteraction();
                }
            }
        }
    };

    const finishInteraction = () => {
        updateStatus("idle");
        setTranscript("");
        // Brief delay before restart listening if modal still open
        setTimeout(() => {
            if (isOpenRef.current && statusRef.current === "idle") startListening();
        }, 1000);
    };

    const stopPlayback = useCallback(() => {
        if (audioRef.current) {
            audioRef.current.onended = null;
            audioRef.current.onerror = null;
            audioRef.current.pause();
        }
        synthRef.current?.cancel();
        revokeAudioUrl();
    }, [revokeAudioUrl]);

    const toggleMute = () => {
        setIsMuted(!isMuted);
        if (!isMuted && statusRef.current === "speaking") {
            stopPlayback();
            finishInteraction();
        }
    };

    // --- LIFECYCLE ---
    useEffect(() => {
        if (typeof window === "undefined" || !('speechSynthesis' in window)) return;

        synthRef.current = window.speechSynthesis;
        audioRef.current = new Audio();

        const loadVoices = () => {
            const voices = synthRef.current?.getVoices() || [];
            // Target 'Emel' first, then 'Ahmet'
            const emel = voices.find(v => v.lang.startsWith("tr") && v.name.toLowerCase().includes("emel"));
            const ahmet = voices.find(v => v.lang.startsWith("tr") && v.name.toLowerCase().includes("ahmet"));
            const anyTr = voices.find(v => v.lang.startsWith("tr"));

            if (emel) {
                setPreferredVoice(emel);
                console.log("Selected voice (Emel):", emel.name);
            } else if (ahmet) {
                setPreferredVoice(ahmet);
                console.log("Selected voice (Ahmet):", ahmet.name);
            } else if (anyTr) {
                setPreferredVoice(anyTr);
            }
        };

        loadVoices();
        if (synthRef.current?.onvoiceschanged !== undefined) {
            synthRef.current.onvoiceschanged = loadVoices;
        }

        return () => {
            stopListening();
            revokeAudioUrl();
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = "";
                audioRef.current = null;
            }
            if (synthRef.current) {
                synthRef.current.cancel();
            }
        };
    }, [stopListening]);

    useEffect(() => {
        if (isOpen) {
            // Increased delay to ensure modal is fully ready and stable
            const timer = setTimeout(startListening, 1000);
            return () => clearTimeout(timer);
        } else {
            stopPlayback();
            stopListening();
            setTranscript("");
            setAiResponse("");
            setError(null);
        }
    }, [isOpen, startListening, stopListening, stopPlayback]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] bg-o-zinc-950/90 backdrop-blur-2xl flex flex-col items-center justify-center overflow-hidden"
            >
                {/* Background Decoration */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[120px] animate-pulse" />
                    <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[80px]" />
                </div>

                {/* Top Controls */}
                <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-center z-50">
                    <button
                        onClick={toggleMute}
                        aria-label={isMuted ? "Sesi aç" : "Sesi kapat"}
                        className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all active:scale-95"
                    >
                        {isMuted ? <VolumeX className="w-6 h-6 text-o-zinc-400" /> : <Volume2 className="w-6 h-6 text-white" />}
                    </button>

                    <div className="text-center">
                        <p className="text-o-zinc-500 text-xs font-medium uppercase tracking-widest mb-1">Bağlantıda</p>
                        <h3 className="text-white font-semibold text-lg">{profileName}</h3>
                    </div>

                    <button
                        onClick={onClose}
                        className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all active:scale-95"
                    >
                        <X className="w-6 h-6 text-white" />
                    </button>
                </div>

                {/* Error Banner */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ y: -100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -100, opacity: 0 }}
                            className="absolute top-24 left-1/2 -translate-x-1/2 px-6 py-3 bg-red-500/10 border border-red-500/20 rounded-full flex items-center gap-3 backdrop-blur-xl z-50"
                        >
                            <AlertCircle className="w-4 h-4 text-red-500" />
                            <span className="text-red-200 text-sm font-medium">{error}</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main Visualizer Area */}
                <div className="relative w-full max-w-lg aspect-square flex items-center justify-center">
                    {/* Ripple Effects */}
                    <AnimatePresence>
                        {(status === "listening" || status === "speaking") && (
                            <>
                                {[1, 2, 3].map((i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{
                                            scale: [1, 1.5 + (audioLevel * i * 0.3), 1],
                                            opacity: [0.1, 0.3, 0.1],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                            delay: i * 0.4,
                                            ease: "easeInOut"
                                        }}
                                        className="absolute inset-0 border border-white/10 rounded-full"
                                    />
                                ))}
                            </>
                        )}
                    </AnimatePresence>

                    {/* Central Orbit */}
                    <motion.div
                        className={cn(
                            "relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-700",
                            "shadow-[0_0_80px_rgba(0,0,0,0.5)] border border-white/10",
                            status === "listening" ? "bg-orange-500 shadow-orange-500/40" :
                                status === "thinking" ? "bg-o-zinc-800" :
                                    status === "speaking" ? "bg-blue-600 shadow-blue-500/40" :
                                        "bg-o-zinc-900"
                        )}
                        animate={{
                            scale: status === "listening" ? [1, 1 + audioLevel * 0.1, 1] : 1,
                            rotate: status === "thinking" ? 360 : 0
                        }}
                        transition={status === "thinking" ? { duration: 2, repeat: Infinity, ease: "linear" } : {}}
                    >
                        <AnimatePresence mode="wait">
                            {status === "thinking" ? (
                                <motion.div
                                    key="thinking"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <Loader2 className="w-16 h-16 text-white animate-spin" />
                                </motion.div>
                            ) : status === "listening" ? (
                                <motion.div
                                    key="listening"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.5, opacity: 0 }}
                                >
                                    <Mic className="w-16 h-16 text-white" />
                                </motion.div>
                            ) : status === "speaking" ? (
                                <motion.div
                                    key="speaking"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.5, opacity: 0 }}
                                >
                                    <Headphones className="w-16 h-16 text-white" />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="idle"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <MicOff className="w-16 h-16 text-white/20" />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Status Ring */}
                        <div className="absolute inset-0 rounded-full border-2 border-white/5 border-t-white/40 animate-[spin_3s_linear_infinite]" />
                    </motion.div>
                </div>

                {/* Subtitles Area */}
                <div className="w-full max-w-2xl px-8 mt-12 text-center min-h-[120px]">
                    <AnimatePresence mode="wait">
                        {transcript ? (
                            <motion.p
                                key="transcript"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-2xl font-light text-white/90 leading-tight"
                            >
                                "{transcript}"
                            </motion.p>
                        ) : aiResponse ? (
                            <motion.div
                                key="aiResponse"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-left w-full bg-o-zinc-900/90 p-6 rounded-3xl border border-white/10 max-h-[350px] overflow-y-auto custom-scrollbar shadow-2xl"
                            >
                                <div className="flex items-center gap-2 mb-4 text-orange-400 font-bold text-xs uppercase tracking-[0.2em]">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                                    {profileName} AI
                                </div>
                                <div className="prose prose-invert prose-p:!text-white prose-p:text-lg prose-p:leading-relaxed prose-headings:text-orange-300 max-w-none prose-strong:!text-orange-200">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {aiResponse}
                                    </ReactMarkdown>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="placeholder"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="space-y-2"
                            >
                                <p className="text-o-zinc-500 font-medium uppercase tracking-[0.2em] text-xs">
                                    {status === "thinking" ? "Yapay zeka düşünüyor..." :
                                        status === "error" ? "Bağlantı hatası" :
                                            status === "idle" ? "Hazır bekliyor" :
                                                isHearing ? "Sizi dinliyor..." : "Konuşmanızı bekliyor..."}
                                </p>
                                {status !== "error" && (
                                    <div className="flex gap-1 justify-center">
                                        <motion.div
                                            animate={{ scaleY: [1, 2, 1] }}
                                            transition={{ repeat: Infinity, duration: 1 }}
                                            className="w-1 h-3 bg-white/10 rounded-full"
                                        />
                                        <motion.div
                                            animate={{ scaleY: [1, 2, 1] }}
                                            transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                                            className="w-1 h-4 bg-white/20 rounded-full"
                                        />
                                        <motion.div
                                            animate={{ scaleY: [1, 2, 1] }}
                                            transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                                            className="w-1 h-3 bg-white/10 rounded-full"
                                        />
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Bottom Controls */}
                <div className="absolute bottom-12 flex flex-col items-center gap-4 w-full px-8">
                    {(status === "error" || status === "idle") && (
                        <button
                            onClick={startListening}
                            className="w-full max-w-xs px-10 py-4 bg-white text-black rounded-2xl font-bold hover:bg-o-zinc-200 transition-all active:scale-95 shadow-xl shadow-white/10 flex items-center justify-center gap-3"
                        >
                            <Mic className="w-5 h-5" />
                            {status === "error" ? "Tekrar Dene" : "Mikrofonu Başlat"}
                        </button>
                    )}

                    {status === "speaking" && (
                        <button
                            onClick={() => {
                                stopPlayback();
                                finishInteraction();
                            }}
                            className="px-8 py-3 bg-o-zinc-800 text-white rounded-xl font-medium border border-white/5 hover:bg-o-zinc-700 transition-all"
                        >
                            Yanıtı Kes
                        </button>
                    )}
                </div>

                <style jsx>{`
                        .custom-scrollbar::-webkit-scrollbar {
                            width: 4px;
                        }
                        .custom-scrollbar::-webkit-scrollbar-track {
                            background: transparent;
                        }
                        .custom-scrollbar::-webkit-scrollbar-thumb {
                            background: rgba(255, 255, 255, 0.1);
                            border-radius: 10px;
                        }
                    `}</style>
            </motion.div>
        </AnimatePresence>
    );
}
