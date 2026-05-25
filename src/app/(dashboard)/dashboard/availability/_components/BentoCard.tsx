import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import React from "react";

export const BentoCard = ({ children, className, title, icon: Icon, description }: { children: React.ReactNode, className?: string, title?: string, icon?: any, description?: string }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={cn(
            "relative overflow-hidden rounded-[32px] border border-zinc-200/60 bg-white/60 p-6 dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-xl transition-all",
            className
        )}
    >
        {(title || Icon) && (
            <div className="mb-6 flex items-start justify-between">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        {Icon && (
                            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm">
                                <Icon className="h-5 w-5" />
                            </div>
                        )}
                        {title && <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{title}</h3>}
                    </div>
                    {description && <p className="text-sm text-zinc-500 dark:text-zinc-400 ml-1">{description}</p>}
                </div>
            </div>
        )}
        {children}
    </motion.div>
);

