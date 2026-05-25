"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Download, ChevronLeft, ChevronRight, Maximize2, X, ExternalLink, Files } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "./ThemeProvider";

interface PDFFile {
  name: string;
  url: string;
}

interface PDFPortfolioProps {
  files: PDFFile[];
  className?: string;
}

export function PDFPortfolio({ files, className = "" }: PDFPortfolioProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const theme = useWidgetTheme();

  if (files.length === 0) return null;

  const currentFile = files[currentIndex];

  const handlePrev = () => setCurrentIndex((prev) => (prev === 0 ? files.length - 1 : prev - 1));
  const handleNext = () => setCurrentIndex((prev) => (prev === files.length - 1 ? 0 : prev + 1));

  return (
    <>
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
        {/* Header */}
        <div className="flex items-center justify-between mb-8 px-2">
          <div className="flex items-center gap-3">
            <div className="relative group">
              <div
                className="absolute -inset-1 blur opacity-20 group-hover:opacity-40 transition duration-500"
                style={{
                  background: theme.header.iconBackground,
                  borderRadius: theme.button.primary.borderRadius,
                }}
              />
              <div
                className="relative p-2.5 shadow-lg"
                style={{
                  background: theme.header.iconBackground,
                  color: theme.header.iconColor,
                  borderRadius: theme.button.primary.borderRadius,
                }}
              >
                <FileText className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3
                className="text-sm font-bold tracking-tight leading-none"
                style={{
                  color: theme.header.titleColor,
                  fontFamily: theme.text.fontFamily,
                }}
              >
                Portfolio
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <Files className="w-3 h-3" style={{ color: theme.text.secondary }} />
                <span
                  className="text-[10px] font-medium uppercase tracking-[0.1em]"
                  style={{ color: theme.header.subtitleColor }}
                >
                  {currentIndex + 1} of {files.length} Documents
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-1">
            <button
              onClick={handlePrev}
              className="p-2 transition-colors"
              style={{
                borderRadius: theme.badge.borderRadius,
                color: theme.text.secondary,
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-2 transition-colors"
              style={{
                borderRadius: theme.badge.borderRadius,
                color: theme.text.secondary,
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PDF Preview Card */}
        <div
          className="relative flex flex-col items-center p-8 shadow-inner overflow-hidden"
          style={{
            background: theme.card.background,
            borderRadius: theme.card.borderRadius,
            borderWidth: theme.container.borderWidth,
            borderStyle: "solid",
            borderColor: theme.card.borderColor,
          }}
        >
          {/* Background Glow */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 blur-3xl rounded-full"
            style={{ background: `${theme.text.accent}10` }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="flex flex-col items-center"
            >
              <div className="relative group mb-6">
                <div
                  className="absolute inset-0 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `${theme.text.accent}30` }}
                />
                <div
                  className="relative w-32 h-44 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)] flex items-center justify-center group-hover:rotate-2 transition-transform duration-500"
                  style={{
                    background: theme.button.secondary.background,
                    borderRadius: theme.button.primary.borderRadius,
                    borderWidth: theme.container.borderWidth,
                    borderStyle: "solid",
                    borderColor: theme.container.borderColor,
                  }}
                >
                  <FileText
                    className="w-16 h-16 transition-colors duration-500"
                    style={{ color: `${theme.text.accent}30` }}
                  />
                  <div className="absolute top-0 right-0 p-2">
                    <div
                      className="px-1.5 py-0.5 text-[8px] font-black uppercase tracking-tighter"
                      style={{
                        background: theme.text.accent,
                        color: theme.header.iconColor,
                        borderRadius: theme.badge.borderRadius,
                      }}
                    >
                      PDF
                    </div>
                  </div>
                </div>
              </div>

              <h4
                className="font-bold text-sm text-center line-clamp-1 max-w-[200px]"
                style={{ color: theme.text.primary }}
              >
                {currentFile.name}
              </h4>
            </motion.div>
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-8">
            <Button
              onClick={() => window.open(currentFile.url, "_blank")}
              className="h-11 px-6 hover:scale-105 transition-all gap-2 font-bold text-xs"
              style={{
                background: theme.button.primary.background,
                color: theme.button.primary.color,
                borderRadius: theme.badge.borderRadius,
              }}
            >
              <Maximize2 className="w-4 h-4" />
              View
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                const link = document.createElement('a');
                link.href = currentFile.url;
                link.download = currentFile.name;
                link.click();
              }}
              className="h-11 px-6 gap-2 font-bold text-xs"
              style={{
                background: theme.button.secondary.background,
                color: theme.button.secondary.color,
                borderRadius: theme.badge.borderRadius,
                borderWidth: theme.container.borderWidth,
                borderStyle: "solid",
                borderColor: theme.container.borderColor,
              }}
            >
              <Download className="w-4 h-4" />
              Save
            </Button>
          </div>
        </div>

        {/* Dots Navigation */}
        {files.length > 1 && (
          <div className="flex justify-center gap-1.5 mt-6">
            {files.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: index === currentIndex ? "1.5rem" : "0.375rem",
                  background: index === currentIndex ? theme.text.accent : theme.input.background,
                }}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Fullscreen modal removed: View opens in new tab to avoid modal fullscreen behavior */}
    </>
  );
}
