import { motion, useDragControls } from "framer-motion";
import { Trash2, Link as LinkIcon, PenLine, GripVertical } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useLanguage } from "@/components/LanguageProvider";
import { LinkFavicon } from "./LinkFavicon";

interface LinkCardProps {
    index: number;
    onRemove: () => void;
}

export function LinkCard({ index, onRemove }: LinkCardProps) {
    const { control, watch } = useFormContext();
    const { t } = useLanguage();
    const url = watch(`links.${index}.url`);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            className="group relative"
        >
            <div className="relative flex items-center gap-2 p-3 rounded-[24px] bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 dark:hover:shadow-black/50 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300">

                {/* Drag Handle */}
                <div className="pl-2 cursor-grab active:cursor-grabbing text-zinc-300 dark:text-zinc-600 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                    <GripVertical className="w-5 h-5 focus:outline-none" />
                </div>

                {/* Content Area */}
                <div className="flex-1 flex flex-col sm:flex-row items-center gap-4 pl-1 pr-12 sm:pr-4">

                    {/* Favicon */}
                    <div className="hidden sm:block shrink-0">
                        <LinkFavicon url={url} />
                    </div>

                    {/* Inputs Wrapper */}
                    <div className="flex-1 w-full grid gap-3">

                        {/* Title Field */}
                        <FormField
                            control={control}
                            name={`links.${index}.title`}
                            render={({ field }) => (
                                <FormItem className="space-y-0">
                                    <FormControl>
                                        <div className="relative group/input">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md text-zinc-400 group-focus-within/input:text-zinc-900 dark:group-focus-within/input:text-white transition-colors">
                                                <PenLine className="w-3.5 h-3.5" />
                                            </div>
                                            <Input
                                                placeholder={t("links.placeholderTitle")}
                                                className="h-11 pl-12 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:bg-white dark:focus:bg-black focus:border-zinc-300 dark:focus:border-zinc-700 focus:ring-4 focus:ring-zinc-100 dark:focus:ring-zinc-800 transition-all font-semibold text-sm"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* URL Field */}
                        <FormField
                            control={control}
                            name={`links.${index}.url`}
                            render={({ field }) => (
                                <FormItem className="space-y-0">
                                    <FormControl>
                                        <div className="relative group/input">
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md text-zinc-400 group-focus-within/input:text-indigo-500 transition-colors">
                                                <LinkIcon className="w-3.5 h-3.5" />
                                            </div>
                                            <Input
                                                placeholder="https://..."
                                                className="h-10 pl-12 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 focus:bg-white dark:focus:bg-black focus:border-indigo-500/30 focus:ring-4 focus:ring-indigo-500/10 transition-all text-xs font-mono text-zinc-600 dark:text-zinc-400"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                {/* Actions */}
                <div className="absolute right-3 top-3 sm:relative sm:top-auto sm:right-auto flex flex-col sm:flex-row gap-2">
                    <div className="sm:hidden">
                        <LinkFavicon url={url} />
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 rounded-full text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                        onClick={onRemove}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </motion.div>
    );
}

