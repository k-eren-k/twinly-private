"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Camera, Loader2, Check, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { compressImage, blobToFile, getFileSizeKB } from "@/lib/image-utils";
import { uploadAvatar } from "@/app/actions/upload-avatar";

interface AvatarUploadProps {
    currentAvatarUrl?: string;
    onUploadComplete?: (url: string) => void;
    className?: string;
}

export function AvatarUpload({ currentAvatarUrl, onUploadComplete, className }: AvatarUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
    const [quality, setQuality] = useState(0.4);
    const [originalSize, setOriginalSize] = useState(0);
    const [compressedSize, setCompressedSize] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            toast.error("Sadece resim dosyaları yükleyebilirsiniz");
            return;
        }

        setIsProcessing(true);
        setOriginalSize(getFileSizeKB(file));

        try {
            // If the uploaded image is already reasonably small (<200KB), skip aggressive compression
            const sizeKB = getFileSizeKB(file);
            if (sizeKB <= 200) {
                const url = URL.createObjectURL(file);
                setPreviewUrl(url);
                setCompressedBlob(file);
                setCompressedSize(Math.round(sizeKB * 100) / 100);
            } else {
                // Use higher-quality defaults and larger dimensions to preserve quality
                const result = await compressImage(file, {
                    maxWidth: 512,
                    maxHeight: 512,
                    quality: Math.max(0.75, quality),
                    // No aggressive target size by default to avoid visible artifacts
                    format: 'webp'
                });

                setPreviewUrl(result.dataUrl);
                setCompressedBlob(result.blob);
                setCompressedSize(result.sizeKB);
            }
        } catch (error) {
            console.error('Compression error:', error);
            toast.error("Resim işlenemedi");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleQualityChange = async (newQuality: number[]) => {
        if (!compressedBlob) return;

        setQuality(newQuality[0]);
        setIsProcessing(true);

        // Re-compress with new quality
        const file = blobToFile(compressedBlob, 'avatar.webp');
        try {
            const result = await compressImage(file, {
                maxWidth: 128,
                maxHeight: 128,
                quality: newQuality[0],
                format: 'webp'
            });
            setPreviewUrl(result.dataUrl);
            setCompressedBlob(result.blob);
            setCompressedSize(result.sizeKB);
        } catch (error) {
            console.error('Re-compression error:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleUpload = async () => {
        if (!compressedBlob) return;

        setIsUploading(true);
        try {
            const file = blobToFile(compressedBlob, 'avatar.webp');
            const formData = new FormData();
            formData.append('file', file);

            const result = await uploadAvatar(formData);

            if (result.success && result.url) {
                toast.success("Avatar güncellendi!");
                onUploadComplete?.(result.url);
                setPreviewUrl(null);
                setCompressedBlob(null);
            } else {
                toast.error(result.error || "Yükleme başarısız");
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error("Yükleme sırasında hata oluştu");
        } finally {
            setIsUploading(false);
        }
    };

    const handleCancel = () => {
        setPreviewUrl(null);
        setCompressedBlob(null);
        setOriginalSize(0);
        setCompressedSize(0);
    };

    const handleDragOver = (e: DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = async (e: DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) await handleFile(file);
    };

    const handleInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) await handleFile(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className={cn("space-y-4", className)}>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleInputChange}
                className="hidden"
            />

            {/* Preview Mode */}
            <AnimatePresence mode="wait">
                {previewUrl ? (
                    <motion.div
                        key="preview"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="space-y-4"
                    >
                        {/* Preview Image */}
                        <div className="relative w-32 h-32 mx-auto">
                            <img
                                src={previewUrl}
                                alt="Preview"
                                className="w-full h-full object-cover rounded-full border-4 border-white dark:border-zinc-800 shadow-xl"
                            />
                            {isProcessing && (
                                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                                </div>
                            )}
                        </div>

                        {/* Size Info */}
                        <div className="flex items-center justify-center gap-4 text-sm">
                            <span className="text-zinc-500">
                                Orijinal: <span className="font-mono text-red-500">{originalSize}KB</span>
                            </span>
                            <span className="text-zinc-400">→</span>
                            <span className="text-zinc-500">
                                Sıkıştırılmış: <span className={cn(
                                    "font-mono font-bold",
                                    compressedSize <= 4 ? "text-emerald-500" : compressedSize <= 6 ? "text-amber-500" : "text-red-500"
                                )}>{compressedSize}KB</span>
                            </span>
                        </div>

                        {/* Quality Slider */}
                        <div className="px-4 space-y-2">
                            <div className="flex items-center justify-between text-xs text-zinc-500">
                                <span>Kalite</span>
                                <span className="font-mono">{Math.round(quality * 100)}%</span>
                            </div>
                            <Slider
                                value={[quality]}
                                onValueChange={handleQualityChange}
                                min={0.1}
                                max={0.8}
                                step={0.05}
                                disabled={isProcessing}
                                className="w-full"
                            />
                            <div className="flex justify-between text-[10px] text-zinc-400">
                                <span>Küçük dosya</span>
                                <span>Yüksek kalite</span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2 justify-center">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCancel}
                                disabled={isUploading}
                                className="rounded-full"
                            >
                                <X className="w-4 h-4 mr-1" />
                                İptal
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleUpload}
                                disabled={isUploading || isProcessing || compressedSize > 10}
                                className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                            >
                                {isUploading ? (
                                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                ) : (
                                    <Check className="w-4 h-4 mr-1" />
                                )}
                                Kaydet
                            </Button>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                    >
                        {/* Drop Zone */}
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={cn(
                                "relative w-32 h-32 mx-auto rounded-full border-2 border-dashed cursor-pointer transition-all duration-200 overflow-hidden group",
                                isDragging
                                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 scale-105"
                                    : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600"
                            )}
                        >
                            {currentAvatarUrl ? (
                                <>
                                    <img
                                        src={currentAvatarUrl}
                                        alt="Current avatar"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                                        <Camera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                </>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400">
                                    <ImageIcon className="w-8 h-8 mb-1" />
                                    <span className="text-xs">Yükle</span>
                                </div>
                            )}
                        </div>

                        <p className="text-xs text-center text-zinc-500 mt-3">
                            Tıkla veya sürükle
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

