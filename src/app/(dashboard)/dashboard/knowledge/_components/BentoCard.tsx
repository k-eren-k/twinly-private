import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import React from "react";

export const BentoCard = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={cn(
            "relative overflow-hidden rounded-[32px] border border-zinc-200/60 bg-white/60 p-6 dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-xl",
            className
        )}
    >
        {children}
    </motion.div>
);

