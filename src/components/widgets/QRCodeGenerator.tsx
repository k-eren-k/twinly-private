"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QrCode, Download, Copy, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import QRCodeLib from "qrcode";
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "./ThemeProvider";

interface QRCodeGeneratorProps {
  url: string;
  foregroundColor?: string;
  backgroundColor?: string;
  showOnProfile?: boolean;
  className?: string;
}

export function QRCodeGenerator({
  url,
  foregroundColor,
  backgroundColor,
  showOnProfile = true,
  className = "",
}: QRCodeGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [dataUrl, setDataUrl] = useState<string>("");
  const theme = useWidgetTheme();

  const fgColor = foregroundColor || theme.text.accent;

  useEffect(() => {
    if (canvasRef.current && url) {
      const isDark = document.documentElement.classList.contains("dark");
      const effectiveFgColor = fgColor === "#000000" && isDark ? "#ffffff" : fgColor;

      QRCodeLib.toCanvas(
        canvasRef.current,
        url,
        {
          width: 320,
          margin: 2, // QR kodun kendi içindeki beyaz çerçeve
          color: {
            dark: effectiveFgColor,
            light: "#00000000",
          },
        },
        (error) => {
          if (error) console.error("QR Code error:", error);
        }
      );

      QRCodeLib.toDataURL(url, {
        width: 1024,
        margin: 2,
        color: { dark: effectiveFgColor, light: "#ffffff" },
      }).then(setDataUrl);
    }
  }, [url, fgColor]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.download = `qr-${new Date().getTime()}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  if (!showOnProfile || !url) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("relative overflow-hidden p-6", className)}
      style={{
        background: theme.container.background,
        borderRadius: theme.container.borderRadius,
        borderWidth: theme.container.borderWidth,
        borderStyle: "solid",
        borderColor: theme.container.borderColor,
        boxShadow: theme.container.boxShadow,
        backdropFilter: theme.container.backdropBlur,
      }}
    >
      <div className="flex flex-col sm:flex-row items-center gap-6">
        
        {/* --- QR KOD KONTEYNERİ --- */}
        <div
          className="relative group shrink-0 flex items-center justify-center shadow-sm transition-all duration-300 hover:shadow-md"
          style={{
            width: "160px",
            height: "160px",
            background: theme.card.background,
            // Daha modern ve yuvarlak bir görünüm için border-radius artırıldı
            borderRadius: "1.5rem", // Temadan bağımsız, daha belirgin bir yuvarlaklık
            borderWidth: theme.container.borderWidth,
            borderStyle: "solid",
            borderColor: theme.card.borderColor,
            overflow: "hidden", // Köşelerin yuvarlatılmasını garantiye alır
          }}
        >
          {/* Lazer Tarama Animasyonu */}
          <motion.div
            animate={{ top: ["5%", "95%", "5%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute left-[5%] right-[5%] h-[2px] z-10 blur-[1px]"
            style={{
              background: `linear-gradient(to right, transparent, ${theme.text.accent}, transparent)`,
            }}
          />

          <div className="relative z-0 transition-transform duration-500 group-hover:scale-105 w-full h-full flex items-center justify-center p-4">
            {/* p-4 ile QR kodun etrafına padding eklendi */}
            <canvas ref={canvasRef} className="w-[80%] h-[80%] object-contain" />
          </div>
        </div>

        {/* --- SAĞ TARAF: İÇERİK --- */}
        <div className="flex-1 w-full min-w-0 flex flex-col justify-center space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="p-2"
                style={{
                  background: theme.header.iconBackground,
                  color: theme.header.iconColor,
                  borderRadius: theme.button.primary.borderRadius,
                }}
              >
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3
                  className="text-sm font-bold tracking-tight leading-none mb-1"
                  style={{
                    color: theme.header.titleColor,
                    fontFamily: theme.text.fontFamily,
                  }}
                >
                  Quick Share
                </h3>
                <span
                  className="text-[10px] font-medium uppercase tracking-wider block"
                  style={{ color: theme.header.subtitleColor }}
                >
                  Profile Link
                </span>
              </div>
            </div>
            <Share2 className="w-4 h-4 opacity-50" style={{ color: theme.text.secondary }} />
          </div>

          <div
            className="px-3 py-2 w-full"
            style={{
              background: theme.input.background,
              borderRadius: theme.input.borderRadius,
              borderWidth: theme.container.borderWidth,
              borderStyle: "solid",
              borderColor: theme.input.borderColor,
            }}
          >
            <p
              className="text-[11px] truncate text-left"
              style={{
                fontFamily: theme.text.fontFamilyMono,
                color: theme.text.secondary,
              }}
            >
              {url.replace(/(^\w+:|^)\/\//, "")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={handleDownload}
              variant="outline"
              className="h-10 gap-2 text-xs font-bold transition-all active:scale-95"
              style={{
                background: theme.button.secondary.background,
                color: theme.button.secondary.color,
                borderRadius: theme.button.secondary.borderRadius,
                borderColor: theme.container.borderColor,
              }}
            >
              <Download className="w-3.5 h-3.5" style={{ color: theme.text.accent }} />
              Download
            </Button>

            <Button
              onClick={handleCopy}
              variant="outline"
              className="h-10 gap-2 text-xs font-bold transition-all active:scale-95"
              style={{
                background: theme.button.secondary.background,
                color: theme.button.secondary.color,
                borderRadius: theme.button.secondary.borderRadius,
                borderColor: theme.container.borderColor,
              }}
            >
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.div
                    key="check"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Check className="w-3.5 h-3.5" style={{ color: theme.text.accent }} />
                    Copied
                  </motion.div>
                ) : (
                  <motion.div
                    key="copy"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Copy className="w-3.5 h-3.5" style={{ color: theme.text.secondary }} />
                    Copy Link
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </div>
        </div>
      </div>
      <div
        className="absolute -bottom-12 -right-12 w-32 h-32 blur-[60px] rounded-full pointer-events-none"
        style={{ background: `${theme.text.accent}20` }}
      />
    </motion.div>
  );
}
