import { Globe, Users } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function TopCountries({ data }: { data: any }) {
    const { t } = useLanguage();

    return (
        <BentoCard className="col-span-1 overflow-hidden lg:col-span-4 lg:row-span-1 hover:-translate-y-1" delay={0.4}>
            <div className="mb-6 flex items-center justify-between">
                <h3 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Globe className="h-5 w-5 text-zinc-400" />
                    {t("analytics.topCountries")}
                </h3>
            </div>
            <div className="space-y-4 overflow-y-auto max-h-[160px] pr-2 custom-scrollbar">
                {data.countries.slice(0, 5).map((country: any, i: number) => {
                    const flagCode = country.flag ? country.flag.toLowerCase() : 'un';
                    return (
                        <div key={i} className="group flex items-center justify-between rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-800/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                            <div className="flex items-center gap-4">
                                <img
                                    src={`https://flagcdn.com/w40/${flagCode}.png`}
                                    alt={country.name}
                                    className="h-5 w-8 object-cover rounded-sm shadow-sm"
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                    }}
                                />
                                <Globe className="hidden h-5 w-5 text-zinc-400" />
                                <span className="text-sm font-bold text-zinc-700 dark:text-zinc-200">{country.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-black text-zinc-900 dark:text-white">{country.visitors}</span>
                                <Users className="h-3 w-3 text-zinc-400" />
                            </div>
                        </div>
                    )
                })}
            </div>
        </BentoCard>
    );
}

