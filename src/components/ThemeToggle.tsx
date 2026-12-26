"use client";

import * as React from "react";
import { Moon, Sun, Monitor, Check, Laptop } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
    const { theme, setTheme, forcedTheme } = useTheme();

    // Tema seçenekleri listesi
    const themes = [
        { name: "light", label: "Light", icon: Sun },
        { name: "dark", label: "Dark", icon: Moon },
        { name: "system", label: "System", icon: Laptop },
    ];

    // Tema sabitlenmişse seçim yapılamaz.
    if (forcedTheme) return null;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="relative w-9 h-9 rounded-full border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200"
                >
                    {/* Güneş İkonu (Light modda görünür) */}
                    <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0 text-zinc-600 dark:text-zinc-400" />
                    
                    {/* Ay İkonu (Dark modda görünür) */}
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100 text-zinc-600 dark:text-zinc-400" />
                    
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent 
                align="end" 
                className="w-40 p-2 bg-white/90 dark:bg-zinc-950/90  border-zinc-200 dark:border-zinc-800 shadow-none rounded-xl animate-in fade-in-0 zoom-in-95"
            >
                <DropdownMenuLabel className="text-xs font-medium text-zinc-400 px-2 py-1.5 uppercase tracking-wider">
                    Appearance
                </DropdownMenuLabel>
                
                <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-800 my-1" />

                {themes.map((item) => {
                    const Icon = item.icon;
                    const isActive = theme === item.name;

                    return (
                        <DropdownMenuItem 
                            key={item.name}
                            onClick={() => setTheme(item.name)}
                            className={cn(
                                "flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors outline-none my-0.5",
                                isActive 
                                    ? "bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300" 
                                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100"
                            )}
                        >
                            <div className="flex items-center gap-2.5">
                                <Icon className="h-4 w-4" />
                                <span className={cn("text-sm font-medium", isActive && "font-semibold")}>
                                    {item.label}
                                </span>
                            </div>
                            
                            {isActive && (
                                <Check className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                            )}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
