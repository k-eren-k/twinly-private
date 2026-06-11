import { useFormContext } from "react-hook-form";
import { AvatarUpload } from "@/components/dashboard/profile/AvatarUpload";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Globe, Lock } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";
import { cn } from "@/lib/utils";

export function IdentityTab() {
    const { control, watch, setValue } = useFormContext();
    const { t } = useLanguage();

    const name = watch("name");
    const avatarUrl = watch("avatarUrl");

    return (
        <div className="space-y-6">
            {/* Basic Info & Avatar */}
            <BentoCard>
                <div className="flex flex-col gap-8 sm:flex-row">
                    {/* Avatar */}
                    <div className="group relative flex-shrink-0 self-start">
                        <AvatarUpload
                            currentAvatarUrl={avatarUrl || ""}
                            onUploadComplete={(url) => {
                                setValue("avatarUrl", url, { shouldDirty: true });
                            }}
                        />
                    </div>

                    <div className="flex-1 space-y-5">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <FormField
                                control={control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t("profile.labelName")}</FormLabel>
                                        <FormControl>
                                            <Input placeholder="John Doe" {...field} className="h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={control}
                                name="headline"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t("profile.labelHeadline")}</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Product Designer at Acme" {...field} className="h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={control}
                            name="gender"
                            render={({ field }) => (
                                <FormItem className="space-y-3">
                                    <FormLabel>{t("public.auth.gender")}</FormLabel>
                                    <FormControl>
                                        <div className="flex flex-wrap gap-3">
                                            {["male", "female", "other"].map((g) => (
                                                <button
                                                    key={g}
                                                    type="button"
                                                    onClick={() => field.onChange(g)}
                                                    className={cn(
                                                        "px-5 py-2.5 rounded-2xl border-2 transition-all font-medium text-sm capitalize",
                                                        field.value === g
                                                            ? g === "male" ? "border-indigo-500 bg-indigo-500/10 text-indigo-500"
                                                                : g === "female" ? "border-pink-500 bg-pink-500/10 text-pink-500"
                                                                    : "border-zinc-500 bg-zinc-500/10 text-zinc-500"
                                                            : "border-zinc-100 bg-zinc-50 text-zinc-500 hover:border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900/50"
                                                    )}
                                                >
                                                    {t(`public.auth.${g}`)}
                                                </button>
                                            ))}
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={control}
                            name="avatarUrl"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-xs font-normal text-zinc-500">Avatar URL</FormLabel>
                                    <FormControl>
                                        <Input placeholder="https://..." {...field} className="h-10 rounded-2xl bg-zinc-50 text-xs dark:bg-zinc-900/50" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={control}
                            name="skills"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("profile.labelSkills")}</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Next.js, Tailwind, TypeScript..." {...field} className="h-10 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={control}
                            name="bio"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("profile.labelBio")}</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Tell us about yourself..." {...field} className="min-h-[120px] resize-none rounded-2xl bg-zinc-50 leading-relaxed dark:bg-zinc-900/50" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>
            </BentoCard>

            <Separator className="my-6" />

            <FormField
                control={control}
                name="isPublic"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-2xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
                        <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                                {field.value ? <Globe className="h-4 w-4 text-emerald-500" /> : <Lock className="h-4 w-4 text-zinc-400" />}
                                <FormLabel className="text-base font-bold">{t("profile.publicVisibility")}</FormLabel>
                            </div>
                            <FormDescription>
                                {field.value ? t("profile.visibilityPublic") : t("profile.visibilityPrivate")}
                            </FormDescription>
                        </div>
                        <FormControl>
                            <div
                                onClick={() => field.onChange(!field.value)}
                                className={cn(
                                    "relative inline-flex h-7 w-12 cursor-pointer items-center rounded-full transition-colors",
                                    field.value ? "bg-zinc-900 dark:bg-white" : "bg-zinc-200 dark:bg-zinc-700"
                                )}
                            >
                                <span className={cn(
                                    "inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition-transform dark:bg-black",
                                    field.value ? "translate-x-6" : "translate-x-1"
                                )} />
                            </div>
                        </FormControl>
                    </FormItem>
                )}
            />
        </div>
    );
}

