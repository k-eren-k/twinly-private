"use client";

import { useState, useEffect } from "react";
import { 
    getDiscounts, 
    createDiscount, 
    updateDiscount, 
    deleteDiscount 
} from "@/app/actions/discounts";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, RefreshCw, CalendarIcon, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminDiscountsPage() {
    const [discounts, setDiscounts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    
    // Form state
    const [code, setCode] = useState("");
    const [discountType, setDiscountType] = useState("percentage");
    const [amount, setAmount] = useState("");
    const [maxUses, setMaxUses] = useState("");
    const [validFrom, setValidFrom] = useState("");
    const [validUntil, setValidUntil] = useState("");
    const [paddleDiscountId, setPaddleDiscountId] = useState("");
    
    const fetchDiscounts = async () => {
        setLoading(true);
        try {
            const data = await getDiscounts();
            setDiscounts(data);
        } catch (error) {
            console.error("Failed to fetch discounts", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDiscounts();
    }, []);

    const handleCreate = async () => {
        if (!code || !amount) return;
        
        setIsCreating(true);
        try {
            const res = await createDiscount({
                code,
                discountType,
                amount: parseFloat(amount),
                maxUses: maxUses ? parseInt(maxUses) : null,
                validFrom: validFrom ? new Date(validFrom).toISOString() : null,
                validUntil: validUntil ? new Date(validUntil).toISOString() : null,
                paddleDiscountId: paddleDiscountId || null,
            });
            
            if (res.success) {
                setCode("");
                setAmount("");
                setMaxUses("");
                setValidFrom("");
                setValidUntil("");
                setPaddleDiscountId("");
                fetchDiscounts();
            } else {
                alert(res.error);
            }
        } catch (error) {
            console.error("Failed to create discount", error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleToggleActive = async (id: string, currentStatus: boolean) => {
        try {
            await updateDiscount(id, { isActive: !currentStatus });
            fetchDiscounts();
        } catch (error) {
            console.error("Failed to update discount", error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Bu indirim kodunu silmek istediğinizden emin misiniz?")) return;
        try {
            await deleteDiscount(id);
            fetchDiscounts();
        } catch (error) {
            console.error("Failed to delete discount", error);
        }
    };

    return (
        <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
            <AdminSidebar />
            <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">İndirim Kodları</h1>
                <p className="text-zinc-500 mt-2">Platform genelinde kullanılacak indirim kodlarını yönetin.</p>
            </div>

            {/* Create Form */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-semibold mb-4">Yeni İndirim Kodu Oluştur</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <Label>Kod (Örn: YAZ20)</Label>
                        <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="KOD" />
                    </div>
                    
                    <div className="space-y-2">
                        <Label>İndirim Tipi</Label>
                        <Select value={discountType} onValueChange={setDiscountType}>
                            <SelectTrigger>
                                <SelectValue placeholder="Tip seçin" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="percentage">Yüzde (%)</SelectItem>
                                <SelectItem value="fixed">Sabit Tutar ($)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tutar / Oran</Label>
                        <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="20" />
                    </div>

                    <div className="space-y-2">
                        <Label>Maksimum Kullanım (Boş = Sınırsız)</Label>
                        <Input type="number" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Örn: 100" />
                    </div>

                    <div className="space-y-2">
                        <Label>Başlangıç Tarihi (Opsiyonel)</Label>
                        <Input type="datetime-local" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label>Bitiş Tarihi (Opsiyonel)</Label>
                        <Input type="datetime-local" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label>Paddle Discount ID (Opsiyonel - Örn: dsc_01ksfz...)</Label>
                        <Input value={paddleDiscountId} onChange={(e) => setPaddleDiscountId(e.target.value)} placeholder="dsc_..." />
                    </div>
                </div>
                
                <div className="mt-6 flex justify-end">
                    <Button onClick={handleCreate} disabled={isCreating || !code || !amount}>
                        {isCreating ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                        Oluştur
                    </Button>
                </div>
            </div>

            {/* List */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                            <tr>
                                <th className="px-6 py-4 font-medium">Kod</th>
                                <th className="px-6 py-4 font-medium">Paddle ID</th>
                                <th className="px-6 py-4 font-medium">İndirim</th>
                                <th className="px-6 py-4 font-medium">Kullanım</th>
                                <th className="px-6 py-4 font-medium">Geçerlilik</th>
                                <th className="px-6 py-4 font-medium">Durum</th>
                                <th className="px-6 py-4 font-medium text-right">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">Yükleniyor...</td>
                                </tr>
                            ) : discounts.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">Henüz indirim kodu bulunmuyor.</td>
                                </tr>
                            ) : (
                                discounts.map((discount) => (
                                    <tr key={discount.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                                        <td className="px-6 py-4 font-bold text-zinc-900 dark:text-white">
                                            {discount.code}
                                        </td>
                                        <td className="px-6 py-4 font-mono text-xs text-zinc-500">
                                            {discount.paddleDiscountId || '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant="secondary" className="font-mono">
                                                {discount.discountType === 'percentage' ? `%${discount.amount}` : `$${discount.amount}`}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1.5 text-zinc-500">
                                                <Users className="w-4 h-4" />
                                                <span>{discount.currentUses} / {discount.maxUses ? discount.maxUses : '∞'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs text-zinc-500 space-y-1">
                                                {discount.validFrom && <div>Baş: {new Date(discount.validFrom).toLocaleDateString()}</div>}
                                                {discount.validUntil ? <div>Bit: {new Date(discount.validUntil).toLocaleDateString()}</div> : <div>Süresiz</div>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Switch 
                                                checked={discount.isActive} 
                                                onCheckedChange={() => handleToggleActive(discount.id, discount.isActive)}
                                            />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(discount.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            </div>
            </main>
        </div>
    );
}
