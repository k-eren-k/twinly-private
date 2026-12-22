"use client";

import { Wrench, Clock, Mail, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MaintenancePageProps {
    message?: string | null;
}

export function MaintenancePage({ message }: MaintenancePageProps) {
    return (
        <div className="min-h-screen bg-background text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
            {/* Background Glow */}
            <div className="absolute top-0 left-0 w-full h-full">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />
            </div>

            <div className="relative z-10 max-w-2xl w-full text-center space-y-8 animate-in fade-in zoom-in duration-700">
                {/* Logo Area */}
                <div className="flex justify-center mb-12">
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                        <div className="relative bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-2xl">
                            <Wrench className="w-12 h-12 text-blue-500 animate-pulse" />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500">
                        System Maintenance
                    </h1>
                    <p className="text-xl text-zinc-400 font-medium">
                        {message || "We're currently performing some scheduled maintenance to improve your experience. We'll be back shortly."}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8">
                    <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl backdrop-blur-xl">
                        <Clock className="w-6 h-6 text-blue-500 mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Estimated Time</h3>
                        <p className="text-zinc-500 text-xs mt-2">~ 45 Minutes</p>
                    </div>
                    <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl backdrop-blur-xl">
                        <Globe className="w-6 h-6 text-purple-500 mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Status</h3>
                        <p className="text-zinc-500 text-xs mt-2">Updating Nodes</p>
                    </div>
                    <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl backdrop-blur-xl">
                        <Mail className="w-6 h-6 text-emerald-500 mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Support</h3>
                        <p className="text-zinc-500 text-xs mt-2">support@twinly.me</p>
                    </div>
                </div>

                <div className="pt-12">
                    <Button 
                        onClick={() => window.location.reload()}
                        className="bg-lime-400 text-[#0B0B0C] hover:bg-lime-300 font-bold px-8 py-6 rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-xl"
                    >
                        Check Again
                    </Button>
                </div>

                <p className="text-zinc-600 text-sm pt-12">
                    &copy; 2026 Twinly Platform. All rights reserved.
                </p>
            </div>
        </div>
    );
}
