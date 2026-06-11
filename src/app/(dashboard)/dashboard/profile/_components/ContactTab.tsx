import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, MapPin, Link as LinkIcon, Languages, Calendar } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function ContactTab() {
    const { control } = useFormContext();
    const { t } = useLanguage();

    return (
        <BentoCard className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
                <FormField
                    control={control}
                    name="contactEmail"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t("profile.labelEmail")}</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                    <Input className="h-11 rounded-2xl bg-zinc-50 pl-11 dark:bg-zinc-900/50" placeholder="hello@example.com" {...field} />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name="phone"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t("profile.labelPhone")}</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                    <Input className="h-11 rounded-2xl bg-zinc-50 pl-11 dark:bg-zinc-900/50" placeholder="+1 (555) 000-0000" {...field} />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name="location"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t("profile.labelLocation")}</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                    <Input className="h-11 rounded-2xl bg-zinc-50 pl-11 dark:bg-zinc-900/50" placeholder="San Francisco, CA" {...field} />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name="website"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t("profile.labelWebsite")}</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <LinkIcon className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                    <Input className="h-11 rounded-2xl bg-zinc-50 pl-11 dark:bg-zinc-900/50" placeholder="https://..." {...field} />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <Separator />
            <div className="grid gap-6 md:grid-cols-2">
                <FormField
                    control={control}
                    name="languages"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t("profile.labelLanguages")}</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Languages className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                    <Input className="h-11 rounded-2xl bg-zinc-50 pl-11 dark:bg-zinc-900/50" placeholder="English, Spanish..." {...field} />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={control}
                    name="birthDate"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t("profile.labelBirthDate")}</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Calendar className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                    <Input type="date" className="h-11 rounded-2xl bg-zinc-50 pl-11 dark:bg-zinc-900/50" {...field} />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </BentoCard>
    );
}

