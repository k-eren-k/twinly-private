import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { ArrowLeft, HelpCircle, CreditCard, Wrench, User, Lightbulb, Send, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BentoCard } from "./BentoCard";
import { cn } from "@/lib/utils";
import { createTicket } from "@/app/actions/support";
import { motion } from "framer-motion";

interface CreateTicketFormProps {
    setShowForm: (show: boolean) => void;
    onTicketCreated: () => void;
}

export function CreateTicketForm({ setShowForm, onTicketCreated }: CreateTicketFormProps) {
    const { t } = useLanguage();
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        category: "general",
        subject: "",
        message: ""
    });

    const categories = [
        { value: "general", label: t("public.support.categoryGeneral") || "General", icon: HelpCircle, bg: "bg-blue-500", text: "text-blue-600" },
        { value: "billing", label: t("public.support.categoryBilling") || "Billing", icon: CreditCard, bg: "bg-emerald-500", text: "text-emerald-600" },
        { value: "technical", label: t("public.support.categoryTechnical") || "Technical", icon: Wrench, bg: "bg-orange-500", text: "text-orange-600" },
        { value: "account", label: t("public.support.categoryAccount") || "Account", icon: User, bg: "bg-violet-500", text: "text-violet-600" },
        { value: "feature", label: t("public.support.categoryFeature") || "Feature", icon: Lightbulb, bg: "bg-pink-500", text: "text-pink-600" },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const result = await createTicket(formData.category, formData.subject, formData.message);
            if (result.success) {
                setSubmitted(true);
                onTicketCreated();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <BentoCard key="form" delay={0.1} noHover className="min-h-[500px]">
                <div className="flex h-full flex-col items-center justify-center py-20 text-center">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                        <CheckCircle2 className="h-12 w-12" />
                    </motion.div>
                    <h3 className="mb-2 text-2xl font-bold">{t("public.support.ticketReceived") || "Received!"}</h3>
                    <p className="mb-8 max-w-md text-zinc-500">{t("public.support.ticketReceivedDesc")}</p>
                    <Button variant="outline" onClick={() => { setShowForm(false); setSubmitted(false); setFormData({ category: "general", subject: "", message: "" }); }} className="rounded-full">
                        {t("public.support.viewMyTickets") || "Return to Tickets"}
                    </Button>
                </div>
            </BentoCard>
        );
    }

    return (
        <BentoCard key="form" delay={0.1} noHover className="min-h-[500px]">
            <div className="mb-8 flex items-center justify-between border-b border-zinc-100 pb-6 dark:border-zinc-800">
                <div>
                    <h2 className="text-2xl font-bold">{t("public.support.createRequest")}</h2>
                    <p className="text-sm text-zinc-500">{t("public.support.fillDetails")}</p>
                </div>
                <button onClick={() => setShowForm(false)} className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <ArrowLeft className="h-4 w-4" /> {t("public.support.cancel")}
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {categories.map((cat) => (
                        <button
                            key={cat.value}
                            type="button"
                            onClick={() => setFormData({ ...formData, category: cat.value })}
                            className={cn(
                                "flex flex-col items-center gap-3 rounded-2xl border p-4 transition-all hover:scale-105",
                                formData.category === cat.value
                                    ? `border-transparent ring-2 ring-offset-2 ring-offset-white dark:ring-offset-black ${cat.bg} bg-opacity-10 ring-${cat.bg.split('-')[1]}-500`
                                    : "border-zinc-200 bg-transparent hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
                            )}
                        >
                            <div className={cn("rounded-xl p-2.5 transition-colors", formData.category === cat.value ? "bg-white dark:bg-black shadow-sm" : "bg-zinc-100 dark:bg-zinc-800")}>
                                <cat.icon className={cn("h-5 w-5", formData.category === cat.value ? cat.text : "text-zinc-500")} />
                            </div>
                            <span className={cn("text-xs font-semibold", formData.category === cat.value ? "text-zinc-900 dark:text-white" : "text-zinc-500")}>{cat.label}</span>
                        </button>
                    ))}
                </div>

                <div className="space-y-4">
                    <div className="group relative">
                        <input
                            type="text"
                            required
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            className="peer w-full rounded-2xl border border-zinc-200 bg-zinc-50/50 px-5 py-4 text-lg font-medium outline-none transition-all placeholder:text-zinc-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10 dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:bg-black"
                            placeholder=" "
                        />
                        <label className="pointer-events-none absolute left-5 top-4 text-zinc-400 transition-all peer-focus:-top-2.5 peer-focus:bg-white peer-focus:px-2 peer-focus:text-xs peer-focus:font-bold peer-focus:text-violet-500 peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-2 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-bold dark:peer-focus:bg-zinc-950 dark:peer-[:not(:placeholder-shown)]:bg-zinc-950">
                            {t("public.support.subject") || "Subject"}
                        </label>
                    </div>

                    <div className="group relative">
                        <textarea
                            rows={6}
                            required
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            className="peer w-full resize-none rounded-2xl border border-zinc-200 bg-zinc-50/50 px-5 py-4 outline-none transition-all placeholder:text-zinc-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/10 dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:bg-black"
                            placeholder=" "
                        />
                        <label className="pointer-events-none absolute left-5 top-4 text-zinc-400 transition-all peer-focus:-top-2.5 peer-focus:bg-white peer-focus:px-2 peer-focus:text-xs peer-focus:font-bold peer-focus:text-violet-500 peer-[:not(:placeholder-shown)]:-top-2.5 peer-[:not(:placeholder-shown)]:bg-white peer-[:not(:placeholder-shown)]:px-2 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-bold dark:peer-focus:bg-zinc-950 dark:peer-[:not(:placeholder-shown)]:bg-zinc-950">
                            {t("public.support.yourMessage") || "Detailed description"}
                        </label>
                    </div>
                </div>

                <Button type="submit" disabled={loading} className="h-14 w-full rounded-2xl bg-zinc-900 text-lg font-bold text-white shadow-xl hover:bg-zinc-800 hover:shadow-2xl hover:shadow-zinc-900/20 disabled:opacity-50 dark:bg-white dark:text-black">
                    {loading ? <Loader2 className="mr-2 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
                    {t("public.support.submitTicket")}
                </Button>
            </form>
        </BentoCard>
    );
}

