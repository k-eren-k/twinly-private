"use client";

import { motion } from "framer-motion";
import { ShoppingBag, ExternalLink, Tag, ArrowRight } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/widget-types";
import { useWidgetTheme } from "./ThemeProvider";

interface ProductShowcaseProps {
  products: Product[];
  layout?: 'grid' | 'carousel';
  className?: string;
}

export function ProductShowcase({ products, layout = 'grid', className = "" }: ProductShowcaseProps) {
  const activeProducts = products.filter(p => p.isActive).sort((a, b) => a.order - b.order);
  const theme = useWidgetTheme();

  if (activeProducts.length === 0) return null;

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(price);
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
              <ShoppingBag className="w-5 h-5" />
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
              Shop My Picks
            </h3>
            <div className="flex items-center gap-1.5 mt-1">
              <Tag className="w-3 h-3" style={{ color: theme.text.accent }} />
              <span
                className="text-[10px] font-medium uppercase tracking-[0.1em]"
                style={{ color: theme.header.subtitleColor }}
              >
                {activeProducts.length} items available
              </span>
            </div>
          </div>
        </div>

        <button
          className="text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center gap-1"
          style={{ color: theme.text.secondary }}
        >
          View Store <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Product Grid */}
      <div className={cn(
        "grid gap-6",
        layout === 'grid' ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
      )}>
        {activeProducts.map((product, index) => (
          <motion.a
            key={product.id}
            href={product.buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1"
            style={{
              background: theme.card.background,
              borderRadius: theme.card.borderRadius,
              borderWidth: theme.container.borderWidth,
              borderStyle: "solid",
              borderColor: theme.card.borderColor,
            }}
          >
            {/* Product Image */}
            {product.imageUrl && (
              <div
                className="relative aspect-square w-full overflow-hidden"
                style={{ background: theme.input.background }}
              >
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {/* Overlay */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(to top, ${theme.container.background}40, transparent)` }} />

                {/* Price Badge */}
                <div className="absolute top-4 right-4">
                  <div
                    className="px-3 py-1.5 shadow-lg"
                    style={{
                      background: theme.badge.background,
                      borderRadius: theme.badge.borderRadius,
                      backdropFilter: theme.container.backdropBlur,
                    }}
                  >
                    <span
                      className="text-xs font-bold"
                      style={{
                        fontFamily: theme.text.fontFamilyMono,
                        color: theme.text.primary,
                      }}
                    >
                      {formatPrice(product.price, product.currency)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Product Info */}
            <div className="p-5 flex flex-col flex-1">
              <div className="mb-2">
                <h4
                  className="font-bold text-sm transition-colors line-clamp-1"
                  style={{
                    color: theme.text.primary,
                    fontFamily: theme.text.fontFamily,
                  }}
                >
                  {product.name}
                </h4>
                {product.description && (
                  <p
                    className="text-[11px] font-medium mt-1 line-clamp-2 leading-relaxed"
                    style={{ color: theme.text.secondary }}
                  >
                    {product.description}
                  </p>
                )}
              </div>

              {/* Action Button */}
              <div className="mt-auto pt-4">
                <div
                  className="flex items-center justify-between gap-2 p-1 pl-4 transition-all duration-500"
                  style={{
                    background: theme.input.background,
                    borderRadius: theme.button.secondary.borderRadius,
                  }}
                >
                  <span
                    className="text-[10px] font-black uppercase tracking-widest transition-colors"
                    style={{ color: theme.text.secondary }}
                  >
                    Check Details
                  </span>
                  <div
                    className="p-2 shadow-sm group-hover:rotate-45 transition-transform duration-500"
                    style={{
                      background: theme.button.secondary.background,
                      color: theme.text.primary,
                      borderRadius: theme.badge.borderRadius,
                    }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </div>
          </motion.a>
        ))}
      </div>

      {/* Background Decoration */}
      <div
        className="absolute -top-24 -left-24 w-48 h-48 blur-[100px] rounded-full pointer-events-none"
        style={{ background: `${theme.text.accent}10` }}
      />
    </motion.div>
  );
}
