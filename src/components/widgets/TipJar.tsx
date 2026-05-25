"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Coffee, DollarSign, ExternalLink, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useWidgetTheme } from "./ThemeProvider";

interface TipMethod {
  type: 'stripe' | 'paypal' | 'kofi' | 'buymeacoffee';
  url: string;
}

interface TipJarProps {
  methods: TipMethod[];
  amounts?: number[];
  customAmount?: boolean;
  className?: string;
}

const platformIcons: Record<string, React.ReactNode> = {
  stripe: <DollarSign className="w-4 h-4" />,
  paypal: <DollarSign className="w-4 h-4" />,
  kofi: <Coffee className="w-4 h-4" />,
  buymeacoffee: <Coffee className="w-4 h-4" />,
};

export function TipJar({ methods, amounts = [5, 10, 25], customAmount = true, className = "" }: TipJarProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(amounts[1] || 10);
  const [customValue, setCustomValue] = useState<string>("");
  const theme = useWidgetTheme();

  if (methods.length === 0) return null;

  const handleTip = (method: TipMethod) => {
    const amount = customValue ? parseFloat(customValue) : selectedAmount;
    let url = method.url;
    if (amount) {
      url = `${method.url}${method.url.includes('?') ? '&' : '?'}amount=${amount}`;
    }
    window.open(url, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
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
      {/* Arka Plan Süslemesi */}
      <div
        className="absolute -top-24 -right-24 w-48 h-48 blur-[80px] rounded-full pointer-events-none"
        style={{ background: `${theme.text.accent}15` }}
      />

      {/* Header Bölümü */}
      <div className="flex items-center gap-4 mb-8 px-2">
        <div className="relative">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="absolute inset-0 blur-md"
            style={{ background: `${theme.text.accent}30`, borderRadius: theme.button.primary.borderRadius }}
          />
          <div
            className="relative p-3 shadow-lg"
            style={{
              background: theme.header.iconBackground,
              borderRadius: theme.button.primary.borderRadius,
              color: theme.header.iconColor,
            }}
          >
            <Heart className="w-6 h-6 fill-current" />
          </div>
        </div>
        <div>
          <h3
            className="text-base font-bold tracking-tight leading-none"
            style={{
              color: theme.header.titleColor,
              fontFamily: theme.text.fontFamily,
            }}
          >
            Support My Work
          </h3>
          <div className="flex items-center gap-1.5 mt-1">
            <Sparkles className="w-3 h-3" style={{ color: theme.text.accent }} />
            <span
              className="text-[11px] font-medium uppercase tracking-wider"
              style={{ color: theme.header.subtitleColor }}
            >
              Fuel the creativity
            </span>
          </div>
        </div>
      </div>

      {/* Miktar Seçimi */}
      <div className="grid grid-cols-4 gap-2.5 mb-6">
        {amounts.map((amount) => {
          const isSelected = selectedAmount === amount && !customValue;
          return (
            <button
              key={amount}
              onClick={() => { setSelectedAmount(amount); setCustomValue(""); }}
              className={cn(
                "relative h-14 transition-all duration-300 font-bold text-sm overflow-hidden",
                isSelected && "scale-[1.02]"
              )}
              style={{
                background: isSelected ? theme.button.primary.background : theme.input.background,
                color: isSelected ? theme.button.primary.color : theme.text.secondary,
                borderRadius: theme.button.primary.borderRadius,
                fontFamily: theme.text.fontFamilyMono,
                boxShadow: isSelected ? theme.container.boxShadow : "none",
              }}
            >
              <span className="relative z-10">${amount}</span>
            </button>
          );
        })}

        {/* Custom Input */}
        <div className="relative col-span-4 mt-1">
          <div
            className="absolute left-4 top-1/2 -translate-y-1/2 font-bold"
            style={{ color: theme.text.accent }}
          >
            $
          </div>
          <input
            type="number"
            placeholder="Custom Amount"
            value={customValue}
            onChange={(e) => { setCustomValue(e.target.value); setSelectedAmount(null); }}
            className="w-full pl-8 pr-4 h-14 text-sm font-bold transition-all focus:outline-none"
            style={{
              background: theme.input.background,
              borderRadius: theme.input.borderRadius,
              borderWidth: theme.container.borderWidth,
              borderStyle: "solid",
              borderColor: customValue ? theme.input.focusBorderColor : theme.container.borderColor,
              color: customValue ? theme.text.accent : theme.text.primary,
              fontFamily: theme.text.fontFamilyMono,
            }}
          />
        </div>
      </div>

      {/* Ödeme Yöntemleri */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {methods.map((method) => (
          <Button
            key={method.type}
            variant="outline"
            onClick={() => handleTip(method)}
            className="h-14 transition-all duration-300 group"
            style={{
              background: theme.button.secondary.background,
              color: theme.button.secondary.color,
              borderRadius: theme.button.secondary.borderRadius,
              borderWidth: theme.container.borderWidth,
              borderStyle: "solid",
              borderColor: theme.container.borderColor,
            }}
          >
            <div className="flex items-center justify-between w-full px-1">
              <div className="flex items-center gap-3">
                <div
                  className="p-2 transition-colors"
                  style={{
                    background: theme.badge.background,
                    color: theme.badge.color,
                    borderRadius: theme.badge.borderRadius,
                  }}
                >
                  {platformIcons[method.type]}
                </div>
                <span
                  className="text-xs font-bold uppercase tracking-tight"
                  style={{ fontFamily: theme.text.fontFamily }}
                >
                  {method.type}
                </span>
              </div>
              <ExternalLink
                className="w-3.5 h-3.5 opacity-30 group-hover:opacity-100 transition-opacity"
                style={{ color: theme.text.secondary }}
              />
            </div>
          </Button>
        ))}
      </div>

      {/* Footer */}
      <p
        className="mt-6 text-[10px] text-center font-medium uppercase tracking-[0.1em]"
        style={{ color: theme.text.secondary }}
      >
        Secure payment via official platforms
      </p>
    </motion.div>
  );
}
