"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Play, Loader2, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/LanguageProvider";

const READING_TEXT = "Merhaba, ben yapay zeka asistanınız. Sizinle tanıştığıma memnun oldum. Bu kısa ses kaydı, dijital ikizinizin ses karakterini oluşturmak için kullanılacak. Lütfen bu metni doğal ve akıcı bir şekilde okuyun. Ses tonunuzun net olması önemlidir. Teşekkürler.";

export function VoiceTrainer() {
    const { t } = useLanguage();
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState(30);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (audioUrl) URL.revokeObjectURL(audioUrl);
        };
    }, []);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                setAudioBlob(audioBlob);
                setAudioUrl(URL.createObjectURL(audioBlob));
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setTimeLeft(30);

            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        stopRecording();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

        } catch (error) {
            console.error("Microphone error:", error);
            toast.error(t("profile.micError"));
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const uploadVoice = async () => {
        if (!audioBlob) return;

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", audioBlob, "voice_sample.webm");

            const response = await fetch("/api/elevenlabs/clone", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || t("profile.voiceUploadError"));
            }

            const data = await response.json();
            setIsCompleted(true);
            toast.success(t("profile.voiceSuccess"));
        } catch (error: any) {
            console.error("Upload error:", error);
            toast.error(error.message || t("profile.voiceGenericError"));
            // Reset uploading state if error
        } finally {
            setIsUploading(false);
        }
    };

    const resetRecording = () => {
        setAudioBlob(null);
        setAudioUrl(null);
        setIsCompleted(false);
        setTimeLeft(30);
    };

    return (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg text-rose-600 dark:text-rose-400">
                    <Mic className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-bold text-zinc-900 dark:text-white">{t("profile.voiceTwinTitle")}</h3>
                    <p className="text-xs text-zinc-500">{t("profile.voiceTwinDesc")}</p>
                </div>
            </div>

            {isCompleted ? (
                <div className="text-center py-8">
                    <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-8 h-8 text-emerald-600" />
                    </div>
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">{t("profile.voiceProfileReady")}</h4>
                    <p className="text-zinc-500 text-sm mb-6">{t("profile.voiceProfileReadyDesc")}</p>
                    <Button variant="outline" onClick={resetRecording} className="rounded-xl">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        {t("profile.recordAgain")}
                    </Button>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="bg-zinc-50 dark:bg-zinc-800/50 p-6 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                        <p className="text-lg font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed text-center">
                            "{t("profile.voiceTwinText")}"
                        </p>
                    </div>

                    <div className="flex flex-col items-center gap-4">
                        {!audioBlob ? (
                            <div className="relative">
                                {/* Recording Ring Animation */}
                                {isRecording && (
                                    <span className="absolute inset-0 rounded-full animate-ping bg-rose-400 opacity-75"></span>
                                )}
                                <Button
                                    size="lg"
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className={cn(
                                        "w-20 h-20 rounded-full flex items-center justify-center transition-all bg-rose-500 hover:bg-rose-600 text-white shadow-lg relative z-10",
                                        isRecording && "scale-110"
                                    )}
                                >
                                    {isRecording ? (
                                        <Square className="w-8 h-8 fill-current" />
                                    ) : (
                                        <Mic className="w-8 h-8" />
                                    )}
                                </Button>
                            </div>
                        ) : (
                            <div className="flex gap-4">
                                <Button
                                    variant="outline"
                                    onClick={resetRecording}
                                    className="rounded-xl h-12 px-6 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    {t("profile.retry")}
                                </Button>
                                <Button
                                    onClick={uploadVoice}
                                    disabled={isUploading}
                                    className="rounded-xl h-12 px-8 bg-zinc-900 dark:bg-white text-white dark:text-black font-bold hover:opacity-90 transition-opacity"
                                >
                                    {isUploading ? (
                                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    ) : (
                                        <Check className="w-4 h-4 mr-2" />
                                    )}
                                    {t("profile.createProfile")}
                                </Button>
                            </div>
                        )}

                        {isRecording && (
                            <p className="text-rose-500 font-mono font-bold text-xl">{timeLeft}s</p>
                        )}

                        {audioBlob && !isUploading && (
                            <audio src={audioUrl!} controls className="h-8 mt-2" />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

