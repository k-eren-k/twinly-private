import { useFormContext, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Briefcase, Building2, GraduationCap, Lock, Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";
import { PLAN_LIMITS, type SubscriptionTier } from "@/lib/subscription-config";
import { toast } from "sonner";

interface ExperienceTabProps {
    tier: SubscriptionTier;
}

export function ExperienceTab({ tier }: ExperienceTabProps) {
    const { control } = useFormContext();
    const { t } = useLanguage();
    const limits = PLAN_LIMITS[tier] || PLAN_LIMITS.free;

    const { fields: workFields, append: appendWork, remove: removeWork } = useFieldArray({
        control,
        name: "workHistory"
    });

    const { fields: educationFields, append: appendEducation, remove: removeEducation } = useFieldArray({
        control,
        name: "education"
    });

    return (
        <div className="space-y-8">
            {/* Work Section */}
            <section className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-indigo-500" /> {t("profile.sectionWork")}
                    </h3>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-zinc-500">{workFields.length} / {limits.maxJobs === Infinity ? '∞' : limits.maxJobs}</span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                if (workFields.length >= limits.maxJobs) {
                                    toast.info(t("profile.upgradeMessageWork"));
                                    return;
                                }
                                appendWork({ company: "", role: "", startYear: "", endYear: "", description: "" });
                            }}
                            className="rounded-full border-dashed border-zinc-300 hover:border-zinc-400 dark:border-zinc-700"
                        >
                            {workFields.length >= limits.maxJobs ? <Lock className="mr-2 h-3.5 w-3.5 text-amber-500" /> : <Plus className="mr-2 h-4 w-4" />}
                            Add
                        </Button>
                    </div>
                </div>

                <div className="space-y-4">
                    {workFields.map((field, index) => (
                        <BentoCard key={field.id} className="relative group overflow-visible">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeWork(index)}
                                className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-white shadow-sm opacity-100 sm:opacity-0 transition-opacity sm:group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 dark:bg-zinc-800"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>

                            <div className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={control}
                                    name={`workHistory.${index}.company`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldCompany")}</FormLabel>
                                            <FormControl><Input placeholder="Acme Inc." {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={control}
                                    name={`workHistory.${index}.role`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldRole")}</FormLabel>
                                            <FormControl><Input placeholder="Senior Designer" {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-4">
                                <FormField
                                    control={control}
                                    name={`workHistory.${index}.startYear`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldStartYear")}</FormLabel>
                                            <FormControl><Input placeholder="2020" {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={control}
                                    name={`workHistory.${index}.endYear`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldEndYear")}</FormLabel>
                                            <FormControl><Input placeholder="Present" {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div className="mt-4">
                                <FormField
                                    control={control}
                                    name={`workHistory.${index}.description`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldAchievements")}</FormLabel>
                                            <FormControl><Textarea placeholder="Led design team..." {...field} className="min-h-[80px] rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </BentoCard>
                    ))}
                    {workFields.length === 0 && (
                        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-zinc-200 py-12 dark:border-zinc-800">
                            <div className="rounded-full bg-zinc-100 p-3 dark:bg-zinc-800">
                                <Building2 className="h-6 w-6 text-zinc-400" />
                            </div>
                            <p className="mt-2 text-sm text-zinc-500">{t("profile.noWorkHistory")}</p>
                        </div>
                    )}
                </div>
            </section>

            <Separator />

            {/* Education Section */}
            <section className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-emerald-500" /> {t("profile.sectionEducation")}
                    </h3>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-zinc-500">{educationFields.length} / {limits.maxSchools === Infinity ? '∞' : limits.maxSchools}</span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                if (educationFields.length >= limits.maxSchools) {
                                    toast.info(t("profile.upgradeMessageEducation"));
                                    return;
                                }
                                appendEducation({ school: "", degree: "", field: "", startYear: "", endYear: "" });
                            }}
                            className="rounded-full border-dashed border-zinc-300 hover:border-zinc-400 dark:border-zinc-700"
                        >
                            {educationFields.length >= limits.maxSchools ? <Lock className="mr-2 h-3.5 w-3.5 text-amber-500" /> : <Plus className="mr-2 h-4 w-4" />}
                            Add
                        </Button>
                    </div>
                </div>

                <div className="space-y-4">
                    {educationFields.map((field, index) => (
                        <BentoCard key={field.id} className="relative group overflow-visible">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeEducation(index)}
                                className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-white shadow-sm opacity-100 sm:opacity-0 transition-opacity sm:group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 dark:bg-zinc-800"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>

                            <div className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={control}
                                    name={`education.${index}.school`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldSchool")}</FormLabel>
                                            <FormControl><Input placeholder="Stanford University" {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={control}
                                    name={`education.${index}.degree`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldDegree")}</FormLabel>
                                            <FormControl><Input placeholder="Bachelor's" {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                <div className="col-span-2">
                                    <FormField
                                        control={control}
                                        name={`education.${index}.field`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldField")}</FormLabel>
                                                <FormControl><Input placeholder="Computer Science" {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={control}
                                    name={`education.${index}.endYear`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs uppercase text-zinc-500">{t("profile.fieldGradYear")}</FormLabel>
                                            <FormControl><Input placeholder="2022" {...field} className="h-11 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </BentoCard>
                    ))}
                    {educationFields.length === 0 && (
                        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-zinc-200 py-12 dark:border-zinc-800">
                            <div className="rounded-full bg-zinc-100 p-3 dark:bg-zinc-800">
                                <GraduationCap className="h-6 w-6 text-zinc-400" />
                            </div>
                            <p className="mt-2 text-sm text-zinc-500">{t("profile.noEducation")}</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

