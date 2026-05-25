import Link from "next/link";
import { User, Settings, Shield, BarChart3, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { cn } from "@/lib/utils";
import { BentoCard } from "./BentoCard";

interface ProfileSidebarProps {
    session: any;
    profile: any;
}

export function ProfileSidebar({ session, profile }: ProfileSidebarProps) {
    const { t } = useLanguage();

    return (
        <div className="space-y-8">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4 px-1">{t("public.common.status")}</h3>

            <BentoCard delay={0.6} className="p-0 overflow-visible border-none bg-transparent shadow-none" noHover>
                <div className="rounded-[40px] bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 p-8 flex flex-col gap-8 shadow-xl">

                    {/* Profile Summary */}
                    <div className="flex items-center gap-5">
                        <div className="h-20 w-20 rounded-full border-4 border-zinc-50 dark:border-zinc-800 bg-zinc-100 flex items-center justify-center text-2xl font-bold text-zinc-500 overflow-hidden shadow-xl">
                            {session?.user?.image || profile?.avatarUrl ? (
                                <img src={profile?.avatarUrl || session?.user?.image} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                session?.user?.name?.charAt(0) || <User className="w-8 h-8" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-xl truncate text-zinc-900 dark:text-white">{session?.user?.name}</h4>
                            <p className="text-sm text-zinc-500 truncate font-mono mt-1">@{session?.user?.username}</p>
                        </div>
                        <Link href="/dashboard/profile">
                            <Button size="icon" variant="ghost" className="rounded-full h-12 w-12 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                                <Settings className="w-6 h-6" />
                            </Button>
                        </Link>
                    </div>

                    <div className="h-px w-full bg-zinc-100 dark:bg-zinc-800" />

                    {/* Visibility Status */}
                    <div className="flex items-center justify-between p-5 rounded-[24px] bg-zinc-50 dark:bg-[#181818] border border-zinc-100 dark:border-zinc-800/50">
                        <div className="flex items-center gap-4">
                            <div className={cn("p-2.5 rounded-full", profile?.isPublic ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-zinc-200 text-zinc-500")}>
                                <Shield className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="font-bold text-zinc-900 dark:text-white">{t("public.common.visibility")}</p>
                                <p className="text-xs text-zinc-500 font-medium mt-0.5">{profile?.isPublic ? t("dashboard.publicProfile") : t("dashboard.privateProfile")}</p>
                            </div>
                        </div>
                        <Badge className={cn("rounded-full px-4 py-1.5 font-bold", profile?.isPublic ? 'bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20' : 'bg-zinc-300 text-zinc-600')}>
                            {profile?.isPublic ? t("dashboard.active") : t("dashboard.hidden")}
                        </Badge>
                    </div>

                    {/* Mini Analytics Widget */}
                    <div className="bg-zinc-900 dark:bg-white rounded-[32px] p-8 text-white dark:text-black shadow-2xl shadow-zinc-900/20">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <p className="text-[11px] opacity-60 uppercase tracking-widest font-black mb-2">{t("public.common.engagement")}</p>
                                <p className="text-3xl font-black">{t("dashboard.high")}</p>
                            </div>
                            <div className="p-3 bg-white/10 dark:bg-black/5 rounded-2xl backdrop-blur-sm">
                                <BarChart3 className="w-6 h-6 opacity-80" />
                            </div>
                        </div>

                        {/* Abstract Chart Bars */}
                        <div className="flex items-end gap-2 h-20">
                            {[35, 55, 40, 70, 60, 85, 65].map((h, i) => (
                                <div
                                    key={i}
                                    style={{ height: `${h}%` }}
                                    className="flex-1 bg-white/20 dark:bg-black/10 rounded-t-lg hover:bg-white/80 dark:hover:bg-black/60 transition-all cursor-pointer hover:h-full"
                                />
                            ))}
                        </div>
                        <div className="mt-6 pt-6 border-t border-white/10 dark:border-black/5 flex justify-between items-center">
                            <span className="text-xs font-medium opacity-50">{t("dashboard.last7Days")}</span>
                            <Link href="/dashboard/analytics" className="text-xs font-bold flex items-center gap-1 hover:underline underline-offset-4">
                                {t("dashboard.viewReport")} <ChevronRight className="w-3 h-3" />
                            </Link>
                        </div>
                    </div>

                </div>
            </BentoCard>
        </div>
    );
}

