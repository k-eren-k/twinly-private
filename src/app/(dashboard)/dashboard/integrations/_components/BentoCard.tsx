import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import React from "react";

export const BentoCard = ({ children, className, delay = 0, noHover = false }: { children: React.ReactNode, className?: string, delay?: number, noHover?: boolean }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay, ease: "easeOut" }}
        className={cn(
            "relative overflow-hidden rounded-[32px] border border-zinc-200/60 bg-white/60 p-6 dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-xl",
            !noHover && "transition-all duration-300 hover:shadow-2xl hover:shadow-zinc-200/50 dark:hover:shadow-black/50 hover:-translate-y-1",
            className
        )}
    >
        {children}
    </motion.div>
);

