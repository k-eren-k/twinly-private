import { useFormContext } from "react-hook-form";
import { Sparkles, Mic } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";
import { CVParser } from "@/components/dashboard/profile/CVParser";
import { VoiceTrainer } from "@/components/dashboard/profile/VoiceTrainer";
import { toast } from "sonner";

export function AiTab() {
    const { setValue } = useFormContext();
    const { t } = useLanguage();

    return (
        <div className="space-y-6">
            {/* CV Auto-Fill */}
            <BentoCard className="border-indigo-200 bg-gradient-to-br from-indigo-50/50 to-white dark:border-indigo-900/30 dark:from-indigo-950/20 dark:to-zinc-900">
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-zinc-900 dark:text-white">{t("profile.cvUploadTitle")}</h3>
                        <p className="text-xs text-zinc-500">{t("profile.cvUploadDesc")}</p>
                    </div>
                </div>
                <CVParser
                    onProfileParsed={async (parsedProfile: any) => {
                        if (parsedProfile.headline) setValue("headline", parsedProfile.headline, { shouldDirty: true });
                        if (parsedProfile.bio) setValue("bio", parsedProfile.bio, { shouldDirty: true });
                        if (parsedProfile.contactEmail) setValue("contactEmail", parsedProfile.contactEmail, { shouldDirty: true });
                        if (parsedProfile.phone) setValue("phone", parsedProfile.phone, { shouldDirty: true });
                        if (parsedProfile.location) setValue("location", parsedProfile.location, { shouldDirty: true });
                        if (parsedProfile.website) setValue("website", parsedProfile.website, { shouldDirty: true });
                        if (parsedProfile.skills?.length) setValue("skills", parsedProfile.skills.join(", "), { shouldDirty: true });
                        if (parsedProfile.languages?.length) setValue("languages", parsedProfile.languages.join(", "), { shouldDirty: true });
                        if (parsedProfile.education?.length) setValue("education", parsedProfile.education, { shouldDirty: true });
                        if (parsedProfile.workHistory?.length) setValue("workHistory", parsedProfile.workHistory, { shouldDirty: true });

                        try {
                            const response = await fetch("/api/user/profile/parse-cv", {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify(parsedProfile),
                            });
                            if (!response.ok) throw new Error("Failed to update");
                            toast.success(t("profile.cvUploadSuccess"));
                        } catch (error) {
                            console.error("Failed to update profile", error);
                        }
                    }}
                />
            </BentoCard>

            {/* Voice Trainer */}
            <BentoCard className="relative overflow-hidden border-indigo-200 bg-gradient-to-br from-indigo-50/50 to-white dark:border-indigo-900/30 dark:from-indigo-950/20 dark:to-zinc-900">
                <div className="absolute inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-sm dark:bg-black/80">
                    <div className="rounded-2xl border border-zinc-200 bg-zinc-900 px-8 py-3 font-semibold tracking-wide text-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-100 dark:text-zinc-900">
                        {t("nav.comingSoon")}
                    </div>
                </div>
                <div className="absolute top-0 right-0 p-3 z-40">
                    <span className="inline-flex items-center rounded-full bg-yellow-400/10 px-2 py-1 text-xs font-medium text-yellow-500 ring-1 ring-inset ring-yellow-400/20">
                        PREMIUM
                    </span>
                </div>
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                        <Mic className="h-5 w-5" />
                    </div>
                    <div>
                        <h3 className="font-bold text-zinc-900 dark:text-white">{t("profile.voiceTwinTitle")}</h3>
                        <p className="text-xs text-zinc-500">{t("profile.voiceTwinDesc")}</p>
                    </div>
                </div>
                <div className="mb-6 rounded-2xl bg-white/50 p-4 text-sm font-medium text-zinc-600 backdrop-blur-sm dark:bg-black/20 dark:text-zinc-400">
                    <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                        {t("profile.voiceTwinText")}
                    </span>
                </div>
                <VoiceTrainer />
            </BentoCard>
        </div>
    );
}

