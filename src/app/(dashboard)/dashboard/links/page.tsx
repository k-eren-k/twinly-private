"use client";

import { useState, useEffect } from "react";
import { useForm, useFieldArray, useFormState } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, Reorder } from "framer-motion";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Form } from "@/components/ui/form";
import { getProfile, updateLinks } from "@/app/actions/dashboard";
import { getUserSubscription } from "@/lib/subscription";
import { PLAN_LIMITS, type SubscriptionTier } from "@/lib/subscription-config";
import { useLanguage } from "@/components/LanguageProvider";

import { createLinksSchema, type LinksFormValues } from "./_components/links-schema";
import { LinksHeader } from "./_components/LinksHeader";
import { ImportSection } from "./_components/ImportSection";
import { LinkCard } from "./_components/LinkCard";
import { EmptyState } from "./_components/EmptyState";
import { AddLinkButton } from "./_components/AddLinkButton";
import { FooterActions } from "./_components/FooterActions";

export default function LinksPage() {
    const { t } = useLanguage();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [tier, setTier] = useState<SubscriptionTier>("free");

    const linksFormSchema = createLinksSchema(t);

    const form = useForm<LinksFormValues>({
        resolver: zodResolver(linksFormSchema),
        defaultValues: { links: [] },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "links",
    });

    const { isDirty } = useFormState({ control: form.control });

    const limits = PLAN_LIMITS[tier] || PLAN_LIMITS.free;
    const isLimitReached = fields.length >= (limits?.maxLinks || 5);

    useEffect(() => {
        async function fetchLinks() {
            const [profile, sub] = await Promise.all([
                getProfile(),
                getUserSubscription()
            ]);

            if (profile) form.reset({ links: profile.links || [] });
            if (sub) setTier(sub.tier);
            setIsFetching(false);
        }
        fetchLinks();
    }, [form]);

    async function onSubmit(data: LinksFormValues) {
        setIsLoading(true);
        const result = await updateLinks(data.links);
        if (result.success) {
            toast.success(t("links.success") || "Links updated successfully!");
            form.reset({ links: data.links });
        } else {
            toast.error(result.error || t("links.error") || "Failed to update links");
        }
        setIsLoading(false);
    }

    if (isFetching) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 bg-zinc-50/50 dark:bg-background">
                <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse"></div>
                    <Loader2 className="w-12 h-12 animate-spin text-zinc-900 dark:text-white relative z-10" />
                </div>
                <p className="text-zinc-500 font-medium animate-pulse">{t("links.loading")}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-40 bg-zinc-50/50 dark:bg-background text-zinc-900 dark:text-zinc-100 selection:bg-indigo-500/20">

            {/* Background Texture & Aurora */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed top-[-20%] right-[-10%] z-0 h-[600px] w-[600px] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
            <div className="fixed bottom-[10%] left-[-10%] z-0 h-[500px] w-[500px] rounded-full bg-fuchsia-500/10 blur-[120px] pointer-events-none" />

            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pt-12">

                {/* --- Header --- */}
                <LinksHeader />

                {/* --- Linktree Import --- */}
                <ImportSection
                    append={append}
                    currentCount={fields.length}
                    maxLinks={limits.maxLinks}
                />

                {/* --- Links List --- */}
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                        <div className="space-y-4">
                            <div className="flex items-center justify-between px-2 mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">{t("links.activeLinks")}</span>
                                <span className="text-xs font-medium text-zinc-500">{fields.length} / {limits.maxLinks}</span>
                            </div>

                            <Reorder.Group
                                axis="y"
                                values={fields}
                                onReorder={(newOrder) => {
                                    // React Hook Form fields move logic
                                    const currentLinks = form.getValues("links");
                                    const reorderedLinks = newOrder.map(item => {
                                        return currentLinks.find(l => (l as any).id === item.id) || item;
                                    });
                                    form.setValue("links", reorderedLinks as any, { shouldDirty: true });
                                }}
                                className="space-y-4"
                            >
                                {fields.map((field, index) => (
                                    <Reorder.Item
                                        key={field.id}
                                        value={field}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                    >
                                        <LinkCard
                                            index={index}
                                            onRemove={() => remove(index)}
                                        />
                                    </Reorder.Item>
                                ))}
                            </Reorder.Group>
                        </div>

                        {/* --- Empty State & Add Button --- */}
                        {fields.length === 0 ? (
                            <EmptyState onAddFirst={() => append({ title: "", url: "", icon: "" })} />
                        ) : (
                            <AddLinkButton
                                onAdd={() => append({ title: "", url: "", icon: "" })}
                                isLimitReached={isLimitReached}
                            />
                        )}

                        {/* --- Sticky Action Bar --- */}
                        <AnimatePresence>
                            {isDirty && (
                                <FooterActions
                                    isLoading={isLoading}
                                    count={fields.length}
                                    maxLinks={limits.maxLinks}
                                />
                            )}
                        </AnimatePresence>

                    </form>
                </Form>
            </div>
        </div>
    );
}
