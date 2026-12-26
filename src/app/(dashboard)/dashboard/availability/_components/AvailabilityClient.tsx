"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/components/LanguageProvider";
import {
    saveAvailabilitySlots, addBlockedDate,
    removeBlockedDate, createAppointmentType,
    deleteAppointmentType,
} from "@/app/actions/availability";

import { AvailabilitySlot, BlockedDate, AppointmentType } from "./availability-schema";
import { AvailabilityHeader } from "./AvailabilityHeader";
import { WeeklySchedule } from "./WeeklySchedule";
import { AppointmentTypes } from "./AppointmentTypes";
import { BlockedDates } from "./BlockedDates";
import { ProTipWidget } from "./ProTipWidget";

interface AvailabilityClientProps {
    initialSlots: AvailabilitySlot[];
    initialBlockedDates: BlockedDate[];
    initialTypes: AppointmentType[];
}

const DEFAULT_SLOTS = Array.from({ length: 7 }).map((_, i) => ({
    dayOfWeek: i,
    startTime: "09:00",
    endTime: "17:00",
    isActive: i >= 1 && i <= 5,
}));

export function AvailabilityClient({
    initialSlots,
    initialBlockedDates,
    initialTypes,
}: AvailabilityClientProps) {
    const { t } = useLanguage();
    const [saving, setSaving] = useState(false);

    // Initialize Slots, Blocked Dates, Types from props
    const [slots, setSlots] = useState<AvailabilitySlot[]>(
        initialSlots.length > 0
            ? DEFAULT_SLOTS.map((def, i) => {
                const existing = initialSlots.find((s) => s.dayOfWeek === i);
                return existing ? { ...existing, id: existing.id || "" } : { ...def, id: "" };
            })
            : DEFAULT_SLOTS.map((s) => ({ ...s, id: "" }))
    );
    const [blockedDates, setBlockedDates] = useState(initialBlockedDates);
    const [types, setTypes] = useState(initialTypes);

    // --- Handlers ---
    const handleSlotChange = (index: number, field: "startTime" | "endTime" | "isActive", value: string | boolean) => {
        const updated = [...slots];
        updated[index] = { ...updated[index], [field]: value } as AvailabilitySlot;
        setSlots(updated);
    };

    const handleSaveSlots = async () => {
        setSaving(true);
        const result = await saveAvailabilitySlots(slots.filter((s) => s.isActive));
        if (result.success) toast.success(t("availability.savedSuccess"));
        else toast.error(result.error);
        setSaving(false);
    };

    const handleAddBlockedDate = async (date: string, reason: string) => {
        const result = await addBlockedDate({ date, allDay: true, reason: reason || undefined });
        if (result.success) {
            setBlockedDates([...blockedDates, { id: Date.now().toString(), date: new Date(date), reason: reason || null }]);
            toast.success(t("public.common.success"));
        } else toast.error(result.error);
    };

    const handleRemoveBlockedDate = async (id: string) => {
        const result = await removeBlockedDate(id);
        if (result.success) {
            setBlockedDates(blockedDates.filter((d) => d.id !== id));
            toast.success(t("public.common.success"));
        } else toast.error(result.error);
    };

    const handleCreateType = async (newType: Partial<AppointmentType>) => {
        if (!newType.name) return;
        const result = await createAppointmentType({
            name: newType.name,
            duration: newType.duration!,
            description: newType.description || "",
            bufferBefore: 0,
            bufferAfter: 5,
            isActive: true
        });
        if (result.success) {
            setTypes([...types, result.data as AppointmentType]);
            toast.success(t("public.common.success"));
        } else toast.error(result.error);
    };

    const handleDeleteType = async (id: string) => {
        const result = await deleteAppointmentType(id);
        if (result.success) {
            setTypes(types.filter((t) => t.id !== id));
            toast.success(t("public.common.success"));
        } else toast.error(result.error);
    };

    return (
        <div className="min-h-screen pb-24 bg-zinc-50/50 dark:bg-background text-zinc-900 dark:text-zinc-100">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 opacity-[0.03] pointer-events-none bg-[url('/noise.svg')]" />
            <div className="fixed -top-40 -right-40 z-0 h-[600px] w-[600px] rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />
            <div className="fixed top-1/2 left-0 z-0 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />

            <div className="relative z-10 mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">

                <AvailabilityHeader saving={saving} onSave={handleSaveSlots} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-8 space-y-6">
                        <WeeklySchedule slots={slots} onChange={handleSlotChange} />
                        <AppointmentTypes types={types} onCreate={handleCreateType} onDelete={handleDeleteType} />
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="lg:col-span-4 space-y-6">
                        <BlockedDates dates={blockedDates} onAdd={handleAddBlockedDate} onRemove={handleRemoveBlockedDate} />
                        <ProTipWidget />
                    </div>
                </div>
            </div>
        </div>
    );
}
