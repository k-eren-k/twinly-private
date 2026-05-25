import { useState } from "react";
import { CalendarX, Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";
import { BlockedDate } from "./availability-schema";

interface BlockedDatesProps {
    dates: BlockedDate[];
    onAdd: (date: string, reason: string) => void;
    onRemove: (id: string) => void;
}

export function BlockedDates({ dates, onAdd, onRemove }: BlockedDatesProps) {
    const { t, language } = useLanguage();
    const [newBlockedDate, setNewBlockedDate] = useState("");
    const [newBlockedReason, setNewBlockedReason] = useState("");

    const handleAdd = () => {
        if (!newBlockedDate) return;
        onAdd(newBlockedDate, newBlockedReason);
        setNewBlockedDate("");
        setNewBlockedReason("");
    };

    return (
        <BentoCard
            title={t("availability.blockedDates")}
            icon={CalendarX}
            className="h-full min-h-[500px]"
        >
            <div className="flex flex-col gap-3 mb-8 p-4 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800">
                <Label className="text-xs font-bold uppercase text-zinc-500 ml-1">{t("availability.addDate")}</Label>
                <Input
                    type="date"
                    value={newBlockedDate}
                    onChange={(e) => setNewBlockedDate(e.target.value)}
                    className="bg-white dark:bg-black border-zinc-200 dark:border-zinc-800 rounded-xl h-10"
                />
                <div className="flex gap-2">
                    <Input
                        placeholder={t("availability.reason")}
                        value={newBlockedReason}
                        onChange={(e) => setNewBlockedReason(e.target.value)}
                        className="flex-1 bg-white dark:bg-black border-zinc-200 dark:border-zinc-800 rounded-xl h-10"
                    />
                    <Button onClick={handleAdd} size="icon" className="h-10 w-10 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-black shadow-lg hover:scale-105 transition-transform">
                        <Plus className="w-5 h-5" />
                    </Button>
                </div>
            </div>

            <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-zinc-200 via-zinc-200 to-transparent dark:from-zinc-800 dark:via-zinc-800 rounded-full" />

                <AnimatePresence mode="popLayout">
                    {dates.length === 0 ? (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-zinc-400 text-center py-8 italic">
                            {t("availability.noBlockedDates")}
                        </motion.p>
                    ) : (
                        dates.map((bd) => (
                            <motion.div
                                key={bd.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="relative pl-10 py-3 group"
                            >
                                {/* Timeline Dot */}
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-[3px] border-white dark:border-zinc-950 bg-red-400 z-10 shadow-sm group-hover:scale-125 transition-transform" />

                                <div className="flex items-center justify-between p-3 rounded-[18px] bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/50 hover:bg-red-50 dark:hover:bg-red-900/10 hover:border-red-100 dark:hover:border-red-900/30 hover:shadow-md transition-all duration-300">
                                    <div>
                                        <p className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
                                            {new Date(bd.date).toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </p>
                                        <p className="text-xs text-zinc-500 mt-0.5 font-medium">
                                            {bd.reason || "No reason specified"}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => onRemove(bd.id)}
                                        className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 p-2 rounded-xl transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </BentoCard>
    );
}

