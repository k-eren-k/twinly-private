import { useState } from "react";
import { Tag, Plus, Clock, Trash2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";
import { AppointmentType } from "./availability-schema";

interface AppointmentTypesProps {
    types: AppointmentType[];
    onCreate: (type: Partial<AppointmentType>) => void;
    onDelete: (id: string) => void;
}

export function AppointmentTypes({ types, onCreate, onDelete }: AppointmentTypesProps) {
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const [newType, setNewType] = useState({ name: "", duration: 30, description: "", bufferBefore: 0, bufferAfter: 5, isActive: true });

    const handleCreate = () => {
        onCreate(newType);
        setNewType({ name: "", duration: 30, description: "", bufferBefore: 0, bufferAfter: 5, isActive: true });
        setOpen(false);
    };

    return (
        <BentoCard
            title={t("availability.appointmentTypes")}
            icon={Tag}
            description={t("availability.appointmentTypesDesc")}
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Create New Card */}
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <button className="flex flex-col items-center justify-center p-6 h-full min-h-[160px] rounded-[24px] border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-all group bg-zinc-50/30 dark:bg-zinc-900/30">
                            <div className="h-14 w-14 rounded-full bg-white dark:bg-zinc-800 shadow-sm group-hover:scale-110 group-hover:shadow-md transition-all flex items-center justify-center mb-3 border border-zinc-100 dark:border-zinc-700">
                                <Plus className="w-6 h-6 text-zinc-400 group-hover:text-emerald-500 dark:group-hover:text-emerald-400" />
                            </div>
                            <span className="font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">{t("availability.addNew")}</span>
                        </button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] bg-white dark:bg-[#121212] border-zinc-200 dark:border-zinc-800 rounded-[32px] p-0 overflow-hidden">
                        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold">{t("availability.newType")}</DialogTitle>
                                <DialogDescription>{t("availability.newTypeDesc")}</DialogDescription>
                            </DialogHeader>
                        </div>
                        <div className="p-6 space-y-5">
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase text-zinc-500">{t("availability.name")}</Label>
                                <Input
                                    className="h-11 rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                                    placeholder="Example: 30 min consultation"
                                    value={newType.name}
                                    onChange={(e) => setNewType({ ...newType, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase text-zinc-500">{t("availability.duration")}</Label>
                                    <Input
                                        type="number"
                                        className="h-11 rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                                        value={newType.duration}
                                        onChange={(e) => setNewType({ ...newType, duration: parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase text-zinc-500">{t("availability.description")}</Label>
                                <Input
                                    className="h-11 rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                                    placeholder="..."
                                    value={newType.description}
                                    onChange={(e) => setNewType({ ...newType, description: e.target.value })}
                                />
                            </div>
                            <Button onClick={handleCreate} className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg shadow-emerald-500/20">
                                {t("availability.create")}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Existing Types */}
                {types.map((type) => (
                    <motion.div
                        key={type.id}
                        layout
                        className="relative group p-6 rounded-[24px] border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:shadow-xl hover:shadow-zinc-200/50 dark:hover:shadow-black/50 hover:border-blue-500/30 transition-all duration-300"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-inner">
                                <Clock className="w-6 h-6" />
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => onDelete(type.id)} className="h-8 w-8 rounded-full text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all -mr-2 -mt-2">
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>

                        <h4 className="font-bold text-lg text-zinc-900 dark:text-white mb-1 leading-tight">{type.name}</h4>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 min-h-[40px] leading-relaxed">{type.description || "No description"}</p>

                        <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                            <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                                {type.duration} min
                            </span>
                            <div className="h-8 w-8 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                <ArrowRight className="w-4 h-4" />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </BentoCard>
    );
}

