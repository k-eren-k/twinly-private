import { Settings2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

export function ProTipWidget() {
    const { t } = useLanguage();

    return (
        <div className="rounded-[32px] bg-gradient-to-br from-orange-400 to-pink-500 p-6 text-white shadow-xl shadow-orange-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10" />
            <h3 className="font-bold text-lg mb-2 relative z-10 flex items-center gap-2">
                <Settings2 className="w-5 h-5" /> {t("availability.tipTitle")}
            </h3>
            <p className="text-white/90 text-sm leading-relaxed relative z-10 font-medium">
                {t("availability.tipDesc")}
            </p>
        </div>
    );
}

