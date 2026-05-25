"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Trash2, Loader2, Plus, Star, Lock } from "lucide-react"; // Lock ikonu eklendi
import { useState } from "react";
import { addPaymentMethod, updatePaymentMethod, deletePaymentMethod, setDefaultPaymentMethod } from "@/app/actions/billing";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

interface PaymentMethodModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    paymentMethods: any[];
}

const CARD_BRANDS = {
    troy: { label: "TROY", icon: "💳", color: "bg-blue-100 text-blue-700 border-blue-200" },
    visa: { label: "VISA", icon: "VISA", color: "bg-indigo-100 text-indigo-700 border-indigo-200" },
    mastercard: { label: "Mastercard", icon: "MC", color: "bg-orange-100 text-orange-700 border-orange-200" },
    amex: { label: "Amex", icon: "AMEX", color: "bg-sky-100 text-sky-700 border-sky-200" },
    discover: { label: "Discover", icon: "DISC", color: "bg-purple-100 text-purple-700 border-purple-200" },
    unknown: { label: "Kart", icon: "CREDIT", color: "bg-zinc-100 text-zinc-500 border-zinc-200" },
};

export function PaymentMethodModal({ open, onOpenChange, paymentMethods }: PaymentMethodModalProps) {
    const [loading, setLoading] = useState(false);
    const [showAddForm, setShowAddForm] = useState(paymentMethods.length === 0);
    const [cardNumber, setCardNumber] = useState("");
    const [cardBrand, setCardBrand] = useState<keyof typeof CARD_BRANDS>("unknown");
    const [expiryMonth, setExpiryMonth] = useState("");
    const [expiryYear, setExpiryYear] = useState("");
    const [cvc, setCvc] = useState(""); // CVC State eklendi
    const [cardHolder, setCardHolder] = useState("");
    const router = useRouter();
    const { t } = useLanguage();

    const detectCardBrand = (num: string): keyof typeof CARD_BRANDS => {
        const cleaned = num.replace(/\D/g, "");
        if (cleaned.startsWith("9792") || (cleaned.startsWith("65") && cleaned.length > 2)) return "troy";
        if (/^3[47]/.test(cleaned)) return "amex";
        if (cleaned.startsWith("4")) return "visa";
        if (/^5[1-5]/.test(cleaned) || /^2[2-7]/.test(cleaned)) return "mastercard";
        if (/^6(?:011|5[0-9]{2}|4[4-9]|22)/.test(cleaned)) return "discover";
        return "unknown";
    };

    const formatCardNumber = (value: string) => {
        const cleaned = value.replace(/\D/g, "");
        const currentBrand = detectCardBrand(cleaned);
        
        if (currentBrand === "amex") {
            const trimmed = cleaned.slice(0, 15);
            if (trimmed.length > 10) return `${trimmed.slice(0, 4)} ${trimmed.slice(4, 10)} ${trimmed.slice(10)}`;
            if (trimmed.length > 4) return `${trimmed.slice(0, 4)} ${trimmed.slice(4)}`;
            return trimmed;
        }

        const trimmed = cleaned.slice(0, 19);
        const groups = trimmed.match(/.{1,4}/g);
        return groups ? groups.join(" ") : trimmed;
    };

    const handleCardNumberChange = (value: string) => {
        if (value.length < cardNumber.length) {
            setCardNumber(value);
            setCardBrand(detectCardBrand(value));
            return;
        }
        const formatted = formatCardNumber(value);
        setCardNumber(formatted);
        setCardBrand(detectCardBrand(value));
    };

    // CVC Değişimi
    const handleCvcChange = (value: string) => {
        // Sadece rakam
        const cleaned = value.replace(/\D/g, "");
        // Amex ise 4 hane, değilse 3 hane
        const maxLength = cardBrand === "amex" ? 4 : 3;
        setCvc(cleaned.slice(0, maxLength));
    };

    const resetForm = () => {
        setCardNumber("");
        setCardBrand("unknown");
        setExpiryMonth("");
        setExpiryYear("");
        setCvc(""); // CVC sıfırla
        setCardHolder("");
        setShowAddForm(false);
    };

    const handleAdd = async () => {
        const cleaned = cardNumber.replace(/\s/g, "");
        const minLength = cardBrand === "amex" ? 15 : 13;
        const cvcLength = cardBrand === "amex" ? 4 : 3;

        if (cleaned.length < minLength) {
            toast.error(t("billing.pm_invalidCard") || "Lütfen geçerli bir kart numarası girin");
            return;
        }
        if (!expiryMonth || !expiryYear) {
            toast.error(t("billing.pm_invalidExpiry") || "Son kullanma tarihini girin");
            return;
        }
        if (cvc.length < cvcLength) {
            toast.error(t("billing.pm_invalidCvc") || "Geçerli bir CVC kodu girin");
            return;
        }

        setLoading(true);
        try {
            const result = await addPaymentMethod({
                type: "card",
                brand: cardBrand === "unknown" ? "other" : cardBrand,
                last4: cleaned.slice(-4),
                expiryMonth: parseInt(expiryMonth),
                expiryYear: parseInt(expiryYear)
            });

            if (result.success) {
                toast.success(t("billing.pm_addSuccess") || "Ödeme yöntemi eklendi");
                resetForm();
                router.refresh();
            } else {
                toast.error(result.error || t("billing.pm_addError") || "Ekleme başarısız");
            }
        } catch {
            toast.error(t("billing.pm_addError") || "Ekleme başarısız");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm(t("billing.pm_deleteConfirm") || "Bu kartı silmek istediğinize emin misiniz?")) return;
        setLoading(true);
        try {
            const result = await deletePaymentMethod(id);
            if (result.success) {
                toast.success(t("billing.pm_deleteSuccess") || "Kart silindi");
                router.refresh();
            } else {
                toast.error(result.error || t("billing.pm_deleteError") || "Silinemedi");
            }
        } catch {
            toast.error(t("billing.pm_deleteError") || "Silinemedi");
        } finally {
            setLoading(false);
        }
    };

    const handleSetDefault = async (id: string) => {
        setLoading(true);
        try {
            const result = await setDefaultPaymentMethod(id);
            if (result.success) {
                toast.success(t("billing.pm_defaultSuccess") || "Varsayılan kart güncellendi");
                router.refresh();
            }
        } catch {
            toast.error(t("billing.pm_defaultError") || "Güncelleme başarısız");
        } finally {
            setLoading(false);
        }
    };

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 15 }, (_, i) => currentYear + i);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800">
                <DialogHeader>
                    <DialogTitle>{t("billing.pm_title") || "Ödeme Yöntemleri"}</DialogTitle>
                    <DialogDescription>
                        {t("billing.pm_description") || "Fatura ve ödemeler için kartlarınızı yönetin."}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {paymentMethods.map((pm) => {
                         const brandInfo = CARD_BRANDS[pm.brand as keyof typeof CARD_BRANDS] || CARD_BRANDS.unknown;
                         return (
                        <div key={pm.id} className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${pm.isDefault ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20" : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50"}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-8 rounded flex items-center justify-center text-[10px] font-bold tracking-tight border ${brandInfo.color}`}>
                                    {brandInfo.icon}
                                </div>
                                <div>
                                    <p className="font-medium text-sm flex items-center gap-2">
                                        •••• {pm.last4}
                                        {pm.isDefault && (
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-semibold">
                                                {t("billing.pm_default") || "VARSAYILAN"}
                                            </span>
                                        )}
                                    </p>
                                    {pm.expiryMonth && pm.expiryYear && (
                                        <p className="text-xs text-muted-foreground">
                                            {t("billing.pm_expires") || "SKT"}: {String(pm.expiryMonth).padStart(2, "0")}/{pm.expiryYear}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                {!pm.isDefault && (
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-indigo-500" onClick={() => handleSetDefault(pm.id)} disabled={loading}>
                                        <Star className="w-4 h-4" />
                                    </Button>
                                )}
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-red-500" onClick={() => handleDelete(pm.id)} disabled={loading}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    )})}

                    {showAddForm ? (
                        <div className="space-y-4 p-4 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-900/30">
                            <div className="space-y-2">
                                <Label>{t("billing.pm_cardNumber") || "Kart Numarası"}</Label>
                                <div className="relative">
                                    <Input
                                        placeholder="0000 0000 0000 0000"
                                        value={cardNumber}
                                        onChange={(e) => handleCardNumberChange(e.target.value)}
                                        maxLength={cardBrand === 'amex' ? 17 : 19}
                                        className="pr-16 font-mono"
                                    />
                                    <div className={`absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold px-2 py-0.5 rounded border transition-all duration-300 ${CARD_BRANDS[cardBrand].color}`}>
                                        {CARD_BRANDS[cardBrand].label}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>{t("billing.pm_cardHolder") || "Kart Sahibi"}</Label>
                                <Input
                                    placeholder="Ad Soyad"
                                    value={cardHolder}
                                    onChange={(e) => setCardHolder(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label>{t("billing.pm_expiryMonth") || "Ay"}</Label>
                                    <Select value={expiryMonth} onValueChange={setExpiryMonth}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="AA" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                                <SelectItem key={m} value={String(m)}>
                                                    {String(m).padStart(2, "0")}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>{t("billing.pm_expiryYear") || "Yıl"}</Label>
                                    <Select value={expiryYear} onValueChange={setExpiryYear}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="YYYY" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {years.map((y) => (
                                                <SelectItem key={y} value={String(y)}>
                                                    {y}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-1">
                                        CVC <Lock className="w-3 h-3 text-zinc-400"/>
                                    </Label>
                                    <Input 
                                        placeholder={cardBrand === "amex" ? "1234" : "123"}
                                        value={cvc}
                                        onChange={(e) => handleCvcChange(e.target.value)}
                                        maxLength={cardBrand === "amex" ? 4 : 3}
                                        className="font-mono text-center"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button onClick={handleAdd} disabled={loading} className="flex-1">
                                    {loading ? (
                                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{t("billing.processing") || "İşleniyor..."}</>
                                    ) : (
                                        <>{t("billing.pm_addCard") || "Kartı Ekle"}</>
                                    )}
                                </Button>
                                {paymentMethods.length > 0 && (
                                    <Button variant="outline" onClick={resetForm} disabled={loading}>
                                        {t("public.common.cancel") || "İptal"}
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <Button variant="outline" className="w-full gap-2 border-dashed h-12" onClick={() => setShowAddForm(true)}>
                            <Plus className="w-4 h-4" />
                            {t("billing.pm_addNew") || "Yeni Ödeme Yöntemi Ekle"}
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
