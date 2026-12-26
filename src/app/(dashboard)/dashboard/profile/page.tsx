"use client";

import { useState, useEffect } from "react";
import { useForm, useFormState } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Form } from "@/components/ui/form";
import { getProfile, updateProfile } from "@/app/actions/dashboard";
import { getUserSubscription } from "@/lib/subscription";
import { type SubscriptionTier } from "@/lib/subscription-config";
import { useLanguage } from "@/components/LanguageProvider";

import { createProfileSchema, type ProfileFormValues } from "./_components/profile-schema";
import { ProfileHeader } from "./_components/ProfileHeader";
import { ProfileSidebar } from "./_components/ProfileSidebar";
import { SaveToolbar } from "./_components/SaveToolbar";
import { IdentityTab } from "./_components/IdentityTab";
import { ContactTab } from "./_components/ContactTab";
import { ExperienceTab } from "./_components/ExperienceTab";
import { AiTab } from "./_components/AiTab";

export default function ProfilePage() {
    const { t } = useLanguage();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [activeTab, setActiveTab] = useState<'identity' | 'contact' | 'experience' | 'ai'>('identity');
    const [tier, setTier] = useState<SubscriptionTier>("free");

    const profileFormSchema = createProfileSchema(t);

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            name: "", headline: "", bio: "", avatarUrl: "", skills: "", gender: "" as any, isPublic: true, theme: "blue", designTemplate: "blockpixel",
            contactEmail: "", phone: "", location: "", website: "",
            birthDate: "", languages: "",
            education: [], workHistory: [],
        },
    });

    const { isDirty, errors } = useFormState({ control: form.control });

    useEffect(() => {
        async function fetchProfile() {
            const profile = await getProfile();
            if (profile) {
                // Ensure name is at least 2 chars for validation if missing in DB
                const initialName = profile.name || "";

                // Ensure date is in YYYY-MM-DD format for the HTML input
                let formattedBirthDate = profile.birthDate || "";
                if (formattedBirthDate.includes(".")) {
                    const parts = formattedBirthDate.split(".");
                    if (parts.length === 3) {
                        formattedBirthDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
                    }
                }

                form.reset({
                    name: initialName,
                    headline: profile.headline || "",
                    bio: profile.bio || "",
                    avatarUrl: profile.avatarUrl || "",
                    gender: (profile.gender || "") as "" | "male" | "female" | "other",
                    skills: profile.skills?.join(", ") || "",
                    isPublic: profile.isPublic,
                    theme: profile.theme || "blue",
                    designTemplate: profile.designTemplate || "blockpixel",
                    contactEmail: profile.contactEmail || "",
                    phone: profile.phone || "",
                    location: profile.location || "",
                    website: profile.website || "",
                    birthDate: formattedBirthDate,
                    languages: profile.languages?.join(", ") || "",
                    education: profile.education || [],
                    workHistory: profile.workHistory || [],
                });
            }

            const sub = await getUserSubscription();
            if (sub) {
                setTier(sub.tier);
            }

            setIsFetching(false);
        }
        fetchProfile();
    }, []); // Run only on mount to prevent losing user changes on re-renders

    async function onSubmit(data: ProfileFormValues) {
        setIsLoading(true);
        console.log("Submitting profile data:", data);
        try {
            // Filter out empty education/work entries to avoid server-side validation errors
            const cleanedEducation = (data.education || []).filter((e) => {
                const school = (e as any).school?.toString().trim();
                const degree = (e as any).degree?.toString().trim();
                return !!school && !!degree;
            });
            const cleanedWork = (data.workHistory || []).filter((w) => {
                const company = (w as any).company?.toString().trim();
                const role = (w as any).role?.toString().trim();
                return !!company && !!role;
            });

            const result = await updateProfile({
                ...data,
                skills: data.skills?.split(",").map(s => s.trim()).filter(Boolean),
                languages: typeof data.languages === 'string' ? data.languages?.split(",").map(s => s.trim()).filter(Boolean) : (data.languages as any) || [],
                education: cleanedEducation,
                workHistory: cleanedWork,
            });

            if (result.success) {
                toast.success(t("profile.successMessage") || "Profile updated successfully!");
                form.reset(data); // Mark as not dirty after successful save
            } else {
                toast.error(result.error || t("profile.errorMessage") || "Failed to update profile");
            }
        } catch (error) {
            console.error("Submit error:", error);
            toast.error("An unexpected error occurred");
        }
        setIsLoading(false);
    }

    const onError = (errors: any) => {
        console.warn("Validation Errors:", errors);

        const keys = Object.keys(errors || {});
        if (keys.length === 0) return;

        const identityFields = ["name", "headline", "bio", "avatarUrl", "skills"];
        const contactFields = ["contactEmail", "phone", "location", "website", "birthDate", "languages"];
        const experiencePrefixes = ["education", "workHistory"];

        // Prioritize identity errors if any exist, then contact, then experience
        if (keys.some((k) => identityFields.includes(k) || identityFields.some(f => k.startsWith(f)))) {
            setActiveTab("identity");
        } else if (keys.some((k) => contactFields.includes(k) || contactFields.some(f => k.startsWith(f)))) {
            setActiveTab("contact");
        } else if (keys.some((k) => experiencePrefixes.some(p => k === p || k.startsWith(p)))) {
            setActiveTab("experience");
        }

        // Show the first validation message we can find
        const firstKey = keys[0];
        const firstError = errors[firstKey];
        const errorMessage = firstError?.message || "Invalid field";
        toast.error(`${t("profile.validationError") || "Validation error"}: ${errorMessage}`);
    };

    if (isFetching) {
        return (
            <div className="flex h-[80vh] items-center justify-center bg-zinc-50/50 dark:bg-black">
                <Loader2 className="h-10 w-10 animate-spin text-zinc-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50/50 pb-24 text-zinc-900 dark:bg-background dark:text-zinc-100">
            {/* Background Texture */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-[10%] right-[20%] z-0 h-[500px] w-[500px] rounded-full bg-blue-500/5 blur-[120px]" />

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit, onError)} className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">

                    {/* --- HEADER --- */}
                    <ProfileHeader />

                    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">

                        {/* --- LEFT SIDEBAR: NAVIGATION --- */}
                        <ProfileSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

                        {/* --- RIGHT CONTENT: FORM --- */}
                        <div className="lg:col-span-9 space-y-6">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {/* === IDENTITY TAB === */}
                                    {activeTab === 'identity' && <IdentityTab />}

                                    {/* === CONTACT TAB === */}
                                    {activeTab === 'contact' && <ContactTab />}

                                    {/* === EXPERIENCE TAB === */}
                                    {activeTab === 'experience' && <ExperienceTab tier={tier} />}

                                    {/* === AI TAB === */}
                                    {activeTab === 'ai' && <AiTab />}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* --- FLOATING SAVE BAR --- */}
                    <AnimatePresence>
                        {isDirty && (
                            <SaveToolbar isLoading={isLoading} />
                        )}
                    </AnimatePresence>

                </form>
            </Form>
        </div>
    );
}
