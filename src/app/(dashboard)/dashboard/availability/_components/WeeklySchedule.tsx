import { Clock, Ban } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";
import { AvailabilitySlot } from "./availability-schema";

interface WeeklyScheduleProps {
    slots: AvailabilitySlot[];
    onChange: (index: number, field: "startTime" | "endTime" | "isActive", value: string | boolean) => void;
}

export function WeeklySchedule({ slots, onChange }: WeeklyScheduleProps) {
    const { t, language } = useLanguage();

    const DAYS = [0, 1, 2, 3, 4, 5, 6].map(i => {
        const date = new Date(2024, 0, i + 7);
        return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long' });
    });

    return (
        <BentoCard
            title={t("availability.weeklySchedule")}
            icon={Clock}
            description={t("availability.weeklyScheduleDesc")}
        >
            <div className="space-y-3">
                {DAYS.map((day, i) => (
                    <div
                        key={i}
                        className={cn(
                            "group flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-[20px] border transition-all duration-300",
                            slots[i].isActive
                                ? "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm"
                                : "bg-zinc-50/50 dark:bg-zinc-900/30 border-dashed border-zinc-200 dark:border-zinc-800 opacity-70"
                        )}
                    >
                        <div className="flex items-center justify-between min-w-[160px]">
                            <div className="flex items-center gap-3">
                                <Switch
                                    checked={slots[i].isActive}
                                    onCheckedChange={(v) => onChange(i, "isActive", v)}
                                    className="data-[state=checked]:bg-emerald-500"
                                />
                                <span className={cn("font-bold text-sm", slots[i].isActive ? "text-zinc-900 dark:text-white" : "text-zinc-500")}>
                                    {day}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 flex-1 sm:justify-start w-full sm:w-auto">
                            {slots[i].isActive ? (
                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    <div className="relative flex-1 sm:flex-none">
                                        <Input
                                            type="time"
                                            value={slots[i].startTime}
                                            onChange={(e) => onChange(i, "startTime", e.target.value)}
                                            className="w-full sm:w-32 bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 focus:ring-emerald-500 font-mono rounded-xl h-10"
                                        />
                                    </div>
                                    <span className="text-zinc-300 dark:text-zinc-700">➜</span>
                                    <div className="relative flex-1 sm:flex-none">
                                        <Input
                                            type="time"
                                            value={slots[i].endTime}
                                            onChange={(e) => onChange(i, "endTime", e.target.value)}
                                            className="w-full sm:w-32 bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 focus:ring-emerald-500 font-mono rounded-xl h-10"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <span className="text-sm font-medium text-zinc-400 italic flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full">
                                    <Ban className="w-3.5 h-3.5" /> {t("availability.closed")}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </BentoCard>
    );
}

