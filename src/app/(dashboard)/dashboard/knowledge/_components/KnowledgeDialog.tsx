import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Edit2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";
import { createKnowledgeBlock, updateKnowledgeBlock } from "@/app/actions/dashboard";
import { createKnowledgeSchema, KnowledgeBlockValues, KnowledgeBlock } from "./knowledge-schema";

interface KnowledgeDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editingBlock: KnowledgeBlock | null;
    onSuccess: () => void;
}

export function KnowledgeDialog({ open, onOpenChange, editingBlock, onSuccess }: KnowledgeDialogProps) {
    const { t } = useLanguage();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const schema = createKnowledgeSchema(t);
    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: { title: "", content: "", category: "", priority: 50, isActive: true, blockType: "text", metadata: "" },
    });

    useEffect(() => {
        if (open) {
            if (editingBlock) {
                form.reset({
                    title: editingBlock.title,
                    content: editingBlock.content,
                    category: editingBlock.category || "",
                    priority: editingBlock.priority,
                    isActive: editingBlock.isActive,
                    blockType: editingBlock.blockType as any,
                    metadata: editingBlock.metadata || ""
                });
            } else {
                form.reset({ title: "", content: "", category: "", priority: 50, isActive: true, blockType: "text", metadata: "" });
            }
        }
    }, [open, editingBlock, form]);

    async function onSubmit(data: KnowledgeBlockValues) {
        setIsSubmitting(true);
        const formData = {
            title: data.title,
            content: data.content,
            category: data.category || "",
            priority: data.priority ?? 50,
            isActive: data.isActive ?? true,
            blockType: data.blockType || "text" as const,
            metadata: data.metadata || "",
        };

        try {
            const result = editingBlock
                ? await updateKnowledgeBlock(editingBlock.id, formData)
                : await createKnowledgeBlock(formData);

            if (result.success) {
                toast.success(editingBlock ? t("knowledge.updatedSuccess") : t("knowledge.createdSuccess"));
                onOpenChange(false);
                onSuccess();
            } else {
                toast.error(result.error || t("knowledge.error"));
            }
        } catch {
            toast.error(t("knowledge.error"));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] p-0 max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white dark:bg-[#121212] border-zinc-200 dark:border-zinc-800 sm:rounded-[32px] shadow-none">
                <DialogHeader className="px-8 pt-8 pb-0">
                    <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                        <div className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
                            {editingBlock ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5 text-amber-500" />}
                        </div>
                        {editingBlock ? t("knowledge.refineMemory") : t("knowledge.newConnection")}
                    </DialogTitle>
                    <DialogDescription className="text-base pt-2 text-zinc-500 ml-1">
                        {editingBlock ? t("knowledge.dialogEditDesc") : t("knowledge.dialogNewDesc")}
                    </DialogDescription>
                </DialogHeader>

                <div className="p-4 sm:p-8">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="title"
                                        render={({ field }) => (
                                            <FormItem className="col-span-2">
                                                <FormLabel className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">{t("knowledge.fieldTitle")}</FormLabel>
                                                <FormControl>
                                                    <Input placeholder={t("knowledge.placeholderTitle")} className="h-12 rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 font-medium focus:ring-amber-500/20 focus:border-amber-500" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField control={form.control} name="category" render={({ field }) => (
                                        <FormItem className="col-span-2 sm:col-span-1">
                                            <FormLabel className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">{t("knowledge.fieldCategory")}</FormLabel>
                                            <FormControl><Input placeholder={t("knowledge.general")} className="h-12 rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                    <FormField control={form.control} name="priority" render={({ field }) => (
                                        <FormItem className="col-span-2 sm:col-span-1">
                                            <FormLabel className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1 flex justify-between">{t("knowledge.fieldPriority")} <span>{field.value}%</span></FormLabel>
                                            <FormControl>
                                                <div className="h-12 flex items-center px-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                                                    <input type="range" min="0" max="100" step="10" value={field.value} onChange={(e) => field.onChange(parseInt(e.target.value))} className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer dark:bg-zinc-700 accent-amber-500" />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                </div>

                                <FormField control={form.control} name="content" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs font-bold uppercase tracking-wider text-zinc-500 ml-1">{t("knowledge.fieldContent")}</FormLabel>
                                        <FormControl><Textarea placeholder={t("knowledge.placeholderContent")} className="min-h-[120px] sm:min-h-[160px] resize-none rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 p-4 leading-relaxed focus:ring-amber-500/20 focus:border-amber-500" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />

                                <FormField control={form.control} name="isActive" render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 bg-zinc-50/50 dark:bg-zinc-900/50">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-sm font-bold text-zinc-900 dark:text-white">{t("knowledge.fieldStatus")}</FormLabel>
                                            <FormDescription className="text-xs">{t("knowledge.statusDesc")}</FormDescription>
                                        </div>
                                        <FormControl>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input type="checkbox" className="sr-only peer" checked={field.value} onChange={field.onChange} />
                                                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                            </label>
                                        </FormControl>
                                    </FormItem>
                                )} />

                                {/* CUSTOM KEYWORDS (METADATA) */}
                                <FormField control={form.control} name="metadata" render={({ field }) => {
                                    // Parse current metadata to get keywords
                                    let currentKeywords = "";
                                    try {
                                        if (field.value) {
                                            const meta = JSON.parse(field.value);
                                            currentKeywords = meta.customKeywords || "";
                                        }
                                    } catch (e) { }

                                    return (
                                        <FormItem>
                                            <FormLabel className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-500 ml-1 flex items-center gap-2">
                                                {t("knowledge.fieldKeywords") || "Dominance Keywords"}
                                                <span className="bg-amber-100 dark:bg-amber-900/30 text-[10px] px-2 py-0.5 rounded-full text-amber-700 dark:text-amber-400">RAG Boost</span>
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder={t("knowledge.keywordsPlaceholder")}
                                                    className="h-12 rounded-xl bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-900/50 focus:ring-amber-500/20 focus:border-amber-500"
                                                    value={currentKeywords}
                                                    onChange={(e) => {
                                                        // Update just the keywords part of metadata
                                                        let newMeta = {};
                                                        try {
                                                            newMeta = field.value ? JSON.parse(field.value) : {};
                                                        } catch (e) { }

                                                        const newVal = { ...newMeta, customKeywords: e.target.value };
                                                        field.onChange(JSON.stringify(newVal));
                                                    }}
                                                />
                                            </FormControl>
                                            <FormDescription className="text-xs text-zinc-500">
                                                {t("knowledge.keywordsHint")}
                                            </FormDescription>
                                        </FormItem>
                                    );
                                }} />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">{t("knowledge.cancel")}</Button>
                                <Button type="submit" disabled={isSubmitting} className="rounded-full px-8 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black font-bold">
                                    {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : t("knowledge.save")}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
            </DialogContent>
        </Dialog>
    );
}

