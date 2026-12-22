"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { 
  MousePointer2, Check, Lock, Search, LayoutGrid, Cat, 
  Shapes, X, Loader2, Sword, Target, Zap, Sparkles, Palette, Gamepad2
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { updateCustomCursor } from "@/app/actions/dashboard";
import { cn } from "@/lib/utils";

// --- TYPES & CONSTANTS ---

interface CursorOption {
  id: string;
  name: string;
  value: string;
  isPremium: boolean;
  category: string;
  preview: "icon" | "image";
}

const CATEGORIES = [
  { id: "all", name: "TÜMÜ", icon: LayoutGrid },
  { id: "basic", name: "TEMEL", icon: Shapes },
  { id: "cute", name: "SEVİMLİ", icon: Cat },
  { id: "valorant", name: "VALORANT", icon: Target },
  { id: "minecraft", name: "MINECRAFT", icon: Sword },
  { id: "games", name: "OYUNLAR", icon: Gamepad2 },
  { id: "neon", name: "NEON", icon: Zap },
  { id: "misc", name: "DİĞER", icon: Sparkles },
] as const;

const CATEGORY_GRADIENTS: Record<string, string> = {
  basic: "from-blue-500/10 to-indigo-500/10",
  cute: "from-pink-500/10 to-rose-500/10",
  valorant: "from-red-600/10 to-zinc-900/10",
  minecraft: "from-green-500/10 to-emerald-500/10",
  games: "from-amber-500/10 to-lime-500/10",
  neon: "from-cyan-400/10 to-blue-600/10",
  misc: "from-purple-500/10 to-fuchsia-500/10",
};

const CURSORS: CursorOption[] = [
  // --- BASIC ---
  { id: "default", name: "Default", value: "auto", isPremium: false, category: "basic", preview: "icon" },
  { id: "pointer", name: "Pointer", value: "pointer", isPremium: false, category: "basic", preview: "icon" },
  { id: "crosshair", name: "Crosshair", value: "crosshair", isPremium: false, category: "basic", preview: "icon" },
  { id: "text", name: "Text", value: "text", isPremium: false, category: "basic", preview: "icon" },
  { id: "help", name: "Help", value: "help", isPremium: false, category: "basic", preview: "icon" },
  { id: "wait", name: "Wait", value: "wait", isPremium: false, category: "basic", preview: "icon" },

  // --- CUTE ---
  { id: "avakado", name: "Avocado", value: "url('/cursors/avakado_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "bee", name: "Bee", value: "url('/cursors/bee_cursor.png'), auto", isPremium: false, category: "cute", preview: "image" },
  { id: "cloudy", name: "Cloudy", value: "url('/cursors/cloudy_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "cup", name: "Coffee", value: "url('/cursors/cup_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "dog", name: "Dog", value: "url('/cursors/dog_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "ghost", name: "Ghost", value: "url('/cursors/ghost_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "heart", name: "Heart", value: "url('/cursors/heart_cursor.png'), auto", isPremium: false, category: "cute", preview: "image" },
  { id: "nanobanana", name: "Nano Banana", value: "url('/cursors/nanobanana_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "pinkcloud", name: "Pink Cloud", value: "url('/cursors/pinkcloud_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "pizza", name: "Pizza", value: "url('/cursors/pizza_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "star", name: "Star", value: "url('/cursors/star_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },
  { id: "strawberry", name: "Strawberry", value: "url('/cursors/strawberry_cursor.png'), auto", isPremium: true, category: "cute", preview: "image" },

  // --- VALORANT ---
  { id: "jett", name: "Jett", value: "url('/cursors/jett.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "jettx", name: "Jett X", value: "url('/cursors/jettx.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "omen", name: "Omen", value: "url('/cursors/omen.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "omenghost", name: "Omen Ghost", value: "url('/cursors/omenghost.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "phonix", name: "Phoenix", value: "url('/cursors/phonix.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "phonixe", name: "Phoenix E", value: "url('/cursors/phonixe.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "sage", name: "Sage", value: "url('/cursors/sage.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "sageq", name: "Sage Q", value: "url('/cursors/sageq.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "viper", name: "Viper", value: "url('/cursors/viper.png'), auto", isPremium: true, category: "valorant", preview: "image" },
  { id: "viperpump", name: "Viper Pump", value: "url('/cursors/viperpump.png'), auto", isPremium: true, category: "valorant", preview: "image" },

  // --- MINECRAFT ---
  { id: "mcbal", name: "MC Axe", value: "url('/cursors/mcbal.png'), auto", isPremium: true, category: "minecraft", preview: "image" },
  { id: "mcbalık", name: "MC Fish", value: "url('/cursors/mcbalık.png'), auto", isPremium: true, category: "minecraft", preview: "image" },
  { id: "mchavuc", name: "MC Carrot", value: "url('/cursors/mchavuc.png'), auto", isPremium: true, category: "minecraft", preview: "image" },
  { id: "mcip", name: "MC String", value: "url('/cursors/mcip.png'), auto", isPremium: true, category: "minecraft", preview: "image" },
  { id: "mcsise", name: "MC Bottle", value: "url('/cursors/mcsise.png'), auto", isPremium: true, category: "minecraft", preview: "image" },
  { id: "mcsise2", name: "MC Bottle 2", value: "url('/cursors/mcsise2.png'), auto", isPremium: true, category: "minecraft", preview: "image" },
  { id: "mcsut", name: "MC Milk", value: "url('/cursors/mcsut.png'), auto", isPremium: true, category: "minecraft", preview: "image" },

  // --- GAMES & ANIME ---
  { id: "amongus1", name: "Among Us Red", value: "url('/cursors/amongus1.png'), auto", isPremium: false, category: "games", preview: "image" },
  { id: "amongus1el", name: "Among Us Hand", value: "url('/cursors/amongus1el.png'), auto", isPremium: false, category: "games", preview: "image" },
  { id: "amonustek", name: "Among Us Solo", value: "url('/cursors/amonustek.png'), auto", isPremium: false, category: "games", preview: "image" },

  // --- NEON ---
  { id: "neon", name: "Neon Blue", value: "url('/cursors/neon.png'), auto", isPremium: true, category: "neon", preview: "image" },
  { id: "neonfrenzy", name: "Neon Frenzy", value: "url('/cursors/neonfrenzy.png'), auto", isPremium: true, category: "neon", preview: "image" },
  { id: "asdas2", name: "Neon Grid", value: "url('/cursors/asdas2.png'), auto", isPremium: true, category: "neon", preview: "image" },
  { id: "asd222", name: "Neon Spark", value: "url('/cursors/asd222.png'), auto", isPremium: true, category: "neon", preview: "image" },
  { id: "asdasd22", name: "Neon Glow", value: "url('/cursors/asdasd22.png'), auto", isPremium: true, category: "neon", preview: "image" },

  // --- MISC ---
  { id: "a", name: "Crystal Blue", value: "url('/cursors/a.png'), auto", isPremium: false, category: "misc", preview: "image" },
  { id: "aaa", name: "Crystal Red", value: "url('/cursors/aaa.png'), auto", isPremium: true, category: "misc", preview: "image" },
  { id: "aaaa", name: "Crystal Green", value: "url('/cursors/aaaa.png'), auto", isPremium: true, category: "misc", preview: "image" },
  { id: "aaaaa", name: "Crystal Gold", value: "url('/cursors/aaaaa.png'), auto", isPremium: true, category: "misc", preview: "image" },
  { id: "as", name: "Glass Point", value: "url('/cursors/as.png'), auto", isPremium: false, category: "misc", preview: "image" },
  { id: "asd2", name: "Shadow Pointer", value: "url('/cursors/asd2.png'), auto", isPremium: false, category: "misc", preview: "image" },
  { id: "asdas", name: "Matrix Green", value: "url('/cursors/asdas.png'), auto", isPremium: false, category: "misc", preview: "image" },
  { id: "ty2", name: "Tech Cursor", value: "url('/cursors/ty2.png'), auto", isPremium: true, category: "misc", preview: "image" },
  { id: "cs2", name: "CS:GO Cross", value: "url('/cursors/cs2.png'), auto", isPremium: true, category: "misc", preview: "image" },
  { id: "css", name: "Source Point", value: "url('/cursors/css.png'), auto", isPremium: true, category: "misc", preview: "image" },
];

// --- HELPERS ---

const extractImageUrl = (value: string): string | null => {
  const match = value.match(/url\(['"]?(.*?)['"]?\)/);
  return match?.[1] ?? null;
};

const getCursorPreviewStyle = (cursor: CursorOption): React.CSSProperties => {
  if (cursor.preview === "image") {
    const imageUrl = extractImageUrl(cursor.value);
    return imageUrl ? { cursor: `url('${imageUrl}'), auto` } : {};
  }
  return { cursor: cursor.value as React.CSSProperties["cursor"] };
};

// --- SUB-COMPONENTS ---

interface CursorCardProps {
  cursor: CursorOption;
  isSelected: boolean;
  isPremiumUser: boolean;
  isLoading: boolean;
  onSelect: (c: CursorOption) => void;
}

const CursorCard = React.memo(({ 
  cursor, 
  isSelected, 
  isPremiumUser, 
  isLoading,
  onSelect 
}: CursorCardProps) => {
  const isLocked = cursor.isPremium && !isPremiumUser;
  const imageUrl = extractImageUrl(cursor.value);
  const previewStyle = getCursorPreviewStyle(cursor);

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => onSelect(cursor)}
      disabled={isLoading}
      aria-label={`${cursor.name} imlecini sec`}
      role="button"
      className={cn(
        "group relative flex w-full flex-col items-center gap-3 rounded-[24px] border p-3 transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
        isSelected 
          ? "border-indigo-500 bg-white dark:bg-zinc-900 ring-4 ring-indigo-500/10 shadow-2xl shadow-indigo-500/20" 
          : "border-zinc-100 bg-white/50 hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:bg-zinc-900",
        isLocked && "grayscale-[0.8] opacity-60 cursor-not-allowed",
        isLoading && "opacity-70 pointer-events-none"
      )}
      style={!isLocked ? previewStyle : undefined}
    >
      <div className={cn(
        "relative flex aspect-square w-full items-center justify-center rounded-[18px] overflow-hidden transition-all duration-500 bg-gradient-to-br",
        CATEGORY_GRADIENTS[cursor.category] || "from-zinc-500/10 to-zinc-600/10",
        isSelected ? "scale-105 shadow-inner" : "group-hover:scale-105"
      )}>
        {/* Dekoratif Elementler */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('/noise.svg')]" />
        
        <div className="relative z-10 transition-all duration-500 group-hover:rotate-12 group-hover:scale-110 drop-shadow-2xl">
          {cursor.preview === 'image' && imageUrl ? (
            <img 
              src={imageUrl} 
              alt={cursor.name} 
              className="w-10 h-10 object-contain drop-shadow-md"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="text-zinc-500 dark:text-zinc-400">
              {cursor.id === 'default' && <MousePointer2 className="w-8 h-8" />}
              {cursor.id === 'pointer' && <MousePointer2 className="w-8 h-8 rotate-[-15deg] scale-x-[-1]" />}
              {cursor.id === 'crosshair' && <div className="text-3xl font-bold">+</div>}
              {cursor.id === 'text' && <div className="h-8 w-1 bg-current rounded-full" />}
              {cursor.id === 'help' && <div className="text-3xl font-bold">?</div>}
              {cursor.id === 'wait' && <Loader2 className="w-8 h-8 animate-spin" />}
            </div>
          )}
        </div>

        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[2px] z-20">
            <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
          </div>
        )}

        {isLocked && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-[2px]">
            <div className="bg-white/90 dark:bg-zinc-900/90 p-2 rounded-full shadow-lg">
              <Lock className="w-4 h-4 text-zinc-500" />
            </div>
          </div>
        )}
      </div>

      <div className="flex w-full flex-col gap-1 items-center">
        <span className={cn(
            "text-[11px] font-black tracking-tight truncate w-full text-center uppercase",
            isSelected ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-600 dark:text-zinc-400"
        )}>
          {cursor.name}
        </span>
        <div className="flex items-center gap-1.5">
            <span className="text-[8px] font-bold text-zinc-400 tracking-widest uppercase">
                {cursor.category}
            </span>
            {cursor.isPremium && (
                <div className="h-1 w-1 rounded-full bg-amber-400 animate-pulse" />
            )}
        </div>
      </div>

      {isSelected && (
        <motion.div 
          layoutId="activeCheckMark"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 bg-indigo-500 rounded-full p-1 shadow-lg ring-4 ring-white dark:ring-zinc-900"
        >
          <Check className="w-3 h-3 text-white" strokeWidth={4} />
        </motion.div>
      )}
    </motion.button>
  );
});

CursorCard.displayName = "CursorCard";

// --- MAIN COMPONENT ---

interface CursorSelectorProps {
  currentCursor?: string;
  isPremium: boolean;
  onCursorChange?: (cursor: CursorOption) => void;
}

export function CursorSelector({ 
  currentCursor = "auto", 
  isPremium,
  onCursorChange 
}: CursorSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // currentCursor'dan selectedId'yi bul
  useEffect(() => {
    const found = CURSORS.find(c => c.value === currentCursor);
    if (found) setSelectedId(found.id);
  }, [currentCursor]);

  const filtered = useMemo(() => {
    const searchLower = search.toLowerCase().trim();
    return CURSORS.filter(c => {
      const matchesCategory = activeTab === "all" || c.category === activeTab;
      const matchesSearch = !searchLower || 
        c.name.toLowerCase().includes(searchLower) || 
        c.category.toLowerCase().includes(searchLower);
      return matchesCategory && matchesSearch;
    });
  }, [activeTab, search]);

  const handleSelect = useCallback(async (cursor: CursorOption) => {
    if (cursor.isPremium && !isPremium) {
      toast.error("Bu imleç Premium üyeler içindir.", {
        icon: <Lock className="w-4 h-4" />,
      });
      return;
    }
    
    if (selectedId === cursor.id) {
      toast.info("Bu imleç zaten aktif.");
      return;
    }

    setLoadingId(cursor.id);
    try {
      const res = await updateCustomCursor(cursor.value);
      if (res.success) {
        setSelectedId(cursor.id);
        toast.success(`${cursor.name} başarıyla uygulandı!`);
        onCursorChange?.(cursor);
        // Başarılı olursa dialog'u kapat (opsiyonel)
        // setIsOpen(false);
      } else {
        toast.error(res.error || "Bir hata oluştu.");
      }
    } catch (error) {
      toast.error("Bağlantı hatası. Lütfen tekrar deneyin.");
      console.error("Cursor update error:", error);
    } finally {
      setLoadingId(null);
    }
  }, [isPremium, selectedId, onCursorChange]);

  const handleSearchClear = useCallback(() => {
    setSearch("");
  }, []);

  const activeCategoryName = useMemo(() => 
    CATEGORIES.find(c => c.id === activeTab)?.name ?? "TÜMÜ",
  [activeTab]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="icon"
          className="rounded-full w-10 h-10 border-zinc-200 dark:border-zinc-800 bg-white hover:bg-zinc-50 transition-all shadow-sm group"
        >
          <MousePointer2 className="w-4 h-4 text-indigo-500 group-hover:rotate-12 transition-transform" /> 
        </Button>
      </DialogTrigger>

      <DialogContent 
        className="max-w-5xl p-0 overflow-hidden bg-white dark:bg-zinc-950 rounded-[40px] border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)]"
      >
        <DialogTitle className="sr-only">İmleç Galerisi</DialogTitle>
        <DialogDescription className="sr-only">
          Özel imleç galerisi. Kategorilere göz atın ve istediğiniz imleci seçin.
        </DialogDescription>
        
        {/* Premium Header */}
        <div className="relative px-10 pt-10 pb-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full -mr-32 -mt-32 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-3xl font-black tracking-tighter text-zinc-900 dark:text-white uppercase italic leading-none">
                    İmleç Galerisi
                </h2>
                <span className="bg-indigo-500 text-[#0B0B0C] text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">
                    V2.0
                </span>
              </div>
              <p className="text-xs font-bold text-zinc-400 tracking-[0.2em] uppercase">
                {CURSORS.length} ÖZEL TASARIM KÜTÜPHANESİ
                {activeTab !== "all" && ` • ${activeCategoryName}`}
              </p>
            </div>
            
            {/* Search Bar */}
            <div className="relative group w-full md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="TASARIM ARA..." 
                className="w-full h-12 pl-12 pr-10 rounded-2xl bg-zinc-100 dark:bg-zinc-900 text-xs font-bold outline-none border-2 border-transparent focus:border-indigo-500/20 focus:bg-white dark:focus:bg-zinc-900 transition-all placeholder:text-zinc-400"
                aria-label="Imlec ara"
              />
              {search && (
                <button
                  onClick={handleSearchClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                  aria-label="Aramayi temizle"
                >
                  <X className="w-3 h-3 text-zinc-400" />
                </button>
              )}
            </div>
          </div>

          {/* Kategori Sekmeleri */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mt-8">
            {CATEGORIES.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveTab(c.id)}
                className={cn(
                  "flex items-center gap-2.5 px-6 py-3 rounded-2xl text-[11px] font-black transition-all whitespace-nowrap tracking-wide border-2",
                  activeTab === c.id 
                    ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white shadow-xl shadow-black/10 scale-105" 
                    : "bg-transparent text-zinc-400 border-zinc-100 hover:border-zinc-200 dark:border-zinc-800 dark:hover:border-zinc-700"
                )}
                aria-pressed={activeTab === c.id}
              >
                <c.icon className={cn("w-4 h-4", activeTab === c.id ? "text-indigo-400" : "text-zinc-300")} />
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Ana Galeri Alanı */}
        <div className="h-[420px] overflow-y-auto px-10 pb-10 custom-scrollbar">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            <AnimatePresence mode="popLayout">
              {filtered.map(cursor => (
                <CursorCard 
                  key={cursor.id} 
                  cursor={cursor} 
                  isSelected={selectedId === cursor.id}
                  isPremiumUser={isPremium}
                  isLoading={loadingId === cursor.id}
                  onSelect={handleSelect}
                />
              ))}
            </AnimatePresence>
          </div>

          {filtered.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-80 text-zinc-400 space-y-4"
            >
              <div className="p-6 rounded-full bg-zinc-50 dark:bg-zinc-900">
                <Search className="w-10 h-10 opacity-10" />
              </div>
              <div className="text-center">
                <p className="text-sm font-black tracking-widest uppercase text-zinc-900 dark:text-white">Sonuç Bulunamadı</p>
                <p className="text-xs font-bold text-zinc-400 uppercase mt-1">Farklı bir anahtar kelime dene</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Premium Alt Bilgi */}
        <div className="px-10 py-5 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]" />
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">PREMIUM TASARIMLAR</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">AKTİF SEÇİM</span>
                </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 rounded-full border border-zinc-100 dark:border-zinc-800 shadow-sm">
                <Zap className="w-3 h-3 text-indigo-500" />
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tight italic">Anında Senkronize Edilir</p>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}