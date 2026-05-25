"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { User } from "next-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { updateProfile } from "@/app/actions/settings";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";
import { Loader2, User as UserIcon, AtSign, Mail, Phone, Briefcase, MapPin } from "lucide-react";

type ProfileFormValues = {
    name: string;
    username: string;
    email: string;
    phone: string;
    jobTitle: string;
    location: string;
};

interface ProfileSettingsProps {
    user: User & { 
        username?: string;
        profile?: {
            phone?: string | null;
            headline?: string | null;
            location?: string | null;
        } | null;
    };
}

export function ProfileSettings({ user }: ProfileSettingsProps) {
    const { t } = useLanguage();
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<ProfileFormValues>({
        defaultValues: {
            name: user.name || "",
            username: (user as any).username || "",
            email: user.email || "",
            phone: user.profile?.phone || "",
            jobTitle: user.profile?.headline || "",
            location: user.profile?.location || "",
        }
    });

    const onSubmit = async (data: ProfileFormValues) => {
        setIsLoading(true);

        try {
            const res = await updateProfile({
                name: data.name,
                username: data.username,
                phone: data.phone,
                headline: data.jobTitle,
                location: data.location,
            });

            if (res.success) {
                toast.success(t("profile.successMessage") || "Profile updated successfully");
            } else {
                toast.error(res.error || "Failed to update profile");
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-zinc-100">
                    {t("settings.profile.title") || "Profile Information"}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">
                    {t("settings.profile.desc") || "Update your account's profile information and username."}
                </p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid gap-6">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("settings.profile.name") || "Name"}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <UserIcon className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                            <Input
                                                className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                placeholder={t("settings.profile.namePlaceholder") || "Enter your name"}
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("settings.profile.username") || "Username"}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <AtSign className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                            <Input
                                                className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                placeholder={t("settings.profile.usernamePlaceholder") || "username"}
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("settings.profile.email") || "Email"}</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                            <Input
                                                type="email"
                                                disabled
                                                className="h-11 rounded-xl bg-zinc-100 pl-11 text-zinc-500 cursor-not-allowed dark:bg-zinc-800"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormDescription>
                                        {t("settings.profile.emailDesc") || "Email cannot be changed currently."}
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid gap-6 sm:grid-cols-2 pt-4 border-t border-zinc-100 dark:border-zinc-800/60">
                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>{t("settings.preferences.phoneNumber") || "Phone Number"}</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Phone className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                                <Input
                                                    className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                    placeholder="+1 (555) 000-0000"
                                                    {...field}
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="jobTitle"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>{t("settings.preferences.jobTitle") || "Job Title"}</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Briefcase className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                                <Input
                                                    className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                    placeholder="Product Designer"
                                                    {...field}
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="location"
                                render={({ field }) => (
                                    <FormItem className="sm:col-span-2">
                                        <FormLabel>{t("settings.preferences.location") || "Location"}</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <MapPin className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
                                                <Input
                                                    className="h-11 rounded-xl bg-zinc-50 pl-11 dark:bg-zinc-900/50"
                                                    placeholder="San Francisco, CA"
                                                    {...field}
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button type="submit" disabled={isLoading} className="h-11 rounded-xl px-8">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t("public.common.save") || "Save Changes"}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
