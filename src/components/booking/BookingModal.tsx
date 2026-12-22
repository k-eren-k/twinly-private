"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    Loader2, Calendar as CalendarIcon, LogIn, Clock,
    ChevronLeft, ChevronRight, Check, Sparkles,
    Video, Phone, MapPin, ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import { useSession, signIn } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
    format, addMonths, subMonths, startOfMonth,
    endOfMonth, eachDayOfInterval, isSameMonth,
    isSameDay, isToday, isBefore, startOfDay
} from "date-fns";
import { tr } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { bookAppointment } from "@/app/actions/appointments";
import { getAvailableSlots, getPublicAppointmentTypes } from "@/app/actions/availability";
import { cn } from "@/lib/utils";

const bookingSchema = z.object({
    purpose: z.string().max(500).optional(),
    selectedDate: z.string().min(1, "Lütfen bir tarih seçin"),
    selectedTime: z.string().min(1, "Lütfen bir saat seçin"),
    typeId: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

interface BookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    hostUsername: string;
    hostName: string;
}

export function BookingModal({ isOpen, onClose, hostUsername, hostName }: BookingModalProps) {
    const { data: session, status } = useSession();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [step, setStep] = useState<"service" | "datetime" | "details" | "success">("service");

    const [appointmentTypes, setAppointmentTypes] = useState<any[]>([]);
    const [loadingTypes, setLoadingTypes] = useState(false);
    const [selectedType, setSelectedType] = useState<any>(null);

    const form = useForm<BookingFormValues>({
        resolver: zodResolver(bookingSchema),
        defaultValues: {
            purpose: "",
            selectedDate: "",
            selectedTime: "",
            typeId: "",
        },
    });

    useEffect(() => {
        if (isOpen) {
            setStep("service");
            setSelectedDate(undefined);
            setSelectedType(null);
            setAppointmentTypes([]);
            fetchAppointmentTypes();
            form.reset();
        }
    }, [isOpen, hostUsername]);

    async function fetchAppointmentTypes() {
        setLoadingTypes(true);
        const res = await getPublicAppointmentTypes(hostUsername);
        if (res.success && res.data) {
            setAppointmentTypes(res.data);
            if (res.data.length === 0) {
                setStep("datetime");
            }
        }
        setLoadingTypes(false);
    }

    useEffect(() => {
        async function fetchSlots() {
            if (!selectedDate) return;

            setLoadingSlots(true);
            const dateStr = format(selectedDate, "yyyy-MM-dd");
            const result = await getAvailableSlots(hostUsername, dateStr, selectedType?.id);

            if (result.success) {
                setAvailableSlots(result.slots || []);
            } else {
                toast.error(result.error || "Müsait saatler yüklenemedi");
                setAvailableSlots([]);
            }
            setLoadingSlots(false);
        }

        fetchSlots();
    }, [selectedDate, hostUsername, selectedType]);

    function handleTypeSelect(type: any) {
        setSelectedType(type);
        form.setValue("typeId", type.id);
        setStep("datetime");
    }

    async function onSubmit(data: BookingFormValues) {
        if (!session?.user) {
            toast.error("Randevu almak için giriş yapmalısınız");
            return;
        }

        setIsSubmitting(true);
        const scheduledAt = `${data.selectedDate}T${data.selectedTime}:00`;

        const result = await bookAppointment({
            hostUsername,
            visitorName: session.user.name || "Visitor",
            visitorEmail: session.user.email || "",
            purpose: data.purpose,
            scheduledAt,
            typeId: selectedType?.id,
            duration: selectedType?.duration
        });

        if (result.success) {
            setStep("success");
        } else {
            toast.error(result.error || "Randevu oluşturulamadı");
        }
        setIsSubmitting(false);
    }

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const calendarDays = eachDayOfInterval({
        start: startOfMonth(currentMonth),
        end: endOfMonth(currentMonth),
    });

    const startDay = startOfMonth(currentMonth).getDay();
    const adjustedStartDay = startDay === 0 ? 6 : startDay - 1;

    const getTypeIcon = (name: string) => {
        const n = name.toLowerCase();
        if (n.includes("video") || n.includes("zoom") || n.includes("meet")) return <Video className="w-5 h-5" />;
        if (n.includes("phone") || n.includes("tel")) return <Phone className="w-5 h-5" />;
        return <MapPin className="w-5 h-5" />;
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-zinc-200/50 dark:border-zinc-800/50 shadow-2xl transition-all">
                <div className="flex flex-col h-[650px]">
                    {/* Premium Header */}
                    <div className="p-8 pb-6 bg-gradient-to-b from-indigo-50/50 to-transparent dark:from-indigo-950/20 dark:to-transparent relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                            <Sparkles className="w-24 h-24 text-indigo-500" />
                        </div>
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                                    {step === "success" ? "Harika Bir Haber!" : "Randevu Planla"}
                                    {step !== "success" && <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />}
                                </h2>
                                <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                                    {hostName} ile özel görüşmenizi hemen ayarlayın.
                                </p>
                            </div>
                            {step !== "success" && (
                                <div className="flex gap-2">
                                    {[1, 2, 3].map((i) => (
                                        <div
                                            key={i}
                                            className={cn(
                                                "h-1.5 rounded-full transition-all duration-500",
                                                (step === "service" && i === 1) ||
                                                    (step === "datetime" && i <= 2) ||
                                                    (step === "details" && i <= 3)
                                                    ? "w-8 bg-indigo-600 dark:bg-indigo-400 shadow-[0_0_10px_rgba(79,70,229,0.3)]"
                                                    : "w-4 bg-zinc-200 dark:bg-zinc-800"
                                            )}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-8 py-2 relative custom-scrollbar">
                        <AnimatePresence mode="wait">
                            {/* Loading Overlay */}
                            {status === "loading" && (
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-zinc-950/60 backdrop-blur-sm z-50"
                                >
                                    <div className="flex flex-col items-center gap-4">
                                        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 shadow-indigo-500/20" />
                                        <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Yükleniyor...</p>
                                    </div>
                                </motion.div>
                            )}

                            {/* Authentication Guard */}
                            {status === "unauthenticated" && (
                                <motion.div
                                    key="login"
                                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
                                    className="flex flex-col items-center justify-center h-full text-center py-10"
                                >
                                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center text-[#0B0B0C] shadow-xl shadow-indigo-500/30 mb-6 rotate-3">
                                        <LogIn className="w-10 h-10" />
                                    </div>
                                    <h3 className="text-2xl font-bold mb-2">Başlamadan Önce</h3>
                                    <p className="text-zinc-500 dark:text-zinc-400 max-w-sm">
                                        Randevu oluşturmak ve takviminizi yönetmek için lütfen hesabınıza giriş yapın.
                                    </p>
                                    <div className="flex gap-4 w-full max-w-sm mt-10">
                                        <Button variant="outline" className="flex-1 h-12 rounded-xl" onClick={() => signIn()}>
                                            Giriş Yap
                                        </Button>
                                        <Button className="flex-1 h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-[#0B0B0C] shadow-lg shadow-indigo-500/20">
                                            Kayıt Ol
                                        </Button>
                                    </div>
                                </motion.div>
                            )}

                            {/* STEP 1: SERVICE SELECTION */}
                            {status === "authenticated" && step === "service" && (
                                <motion.div
                                    key="service"
                                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6 py-4"
                                >
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">Görüşme Türü Seçin</h3>
                                    {loadingTypes ? (
                                        <div className="grid gap-4">
                                            {[1, 2, 3].map(i => <div key={i} className="h-28 bg-zinc-100 dark:bg-zinc-900 rounded-2xl animate-pulse" />)}
                                        </div>
                                    ) : appointmentTypes.length === 0 ? (
                                        <div className="text-center py-16 bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                                            <CalendarIcon className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                                            <p className="text-zinc-500">Kullanıcı henüz özel bir hizmet tanımlamamış.</p>
                                            <Button variant="ghost" className="mt-4 text-indigo-600" onClick={() => setStep("datetime")}>
                                                Standart Görüşme İle Devam Et <ArrowRight className="w-4 h-4 ml-2" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="grid gap-4">
                                            {appointmentTypes.map((type) => (
                                                <motion.button
                                                    key={type.id}
                                                    whileHover={{ scale: 1.02, y: -2 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => handleTypeSelect(type)}
                                                    className="flex items-center p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl hover:border-indigo-500 dark:hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/5 transition-all text-left group relative cursor-pointer"
                                                >
                                                    <div className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 mr-5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 transition-colors group-hover:bg-indigo-600 group-hover:text-[#0B0B0C]">
                                                        {getTypeIcon(type.name)}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-center mb-1">
                                                            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                                {type.name}
                                                            </h3>
                                                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full">
                                                                <Clock className="w-3 h-3 text-zinc-500" />
                                                                <span className="text-[10px] font-bold text-zinc-600 dark:text-zinc-300 truncate max-w-[50px]">
                                                                    {type.duration} dk
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-1 opacity-80 group-hover:opacity-100">
                                                            {type.description || "Görüşme detayları ve hazırlık."}
                                                        </p>
                                                    </div>
                                                    <div className="ml-4 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 dark:bg-indigo-900/30">
                                                        <ChevronRight className="w-5 h-5 text-indigo-600" />
                                                    </div>
                                                </motion.button>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {/* STEP 2: DATE & TIME */}
                            {status === "authenticated" && step === "datetime" && (
                                <motion.div
                                    key="datetime"
                                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                                    className="py-4 space-y-8"
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-start gap-10">
                                        {/* Premium Calendar */}
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-6">
                                                <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">Tarih Belirleyin</h3>
                                                <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={prevMonth} disabled={isBefore(currentMonth, startOfMonth(new Date()))}>
                                                        <ChevronLeft className="w-4 h-4" />
                                                    </Button>
                                                    <span className="text-xs font-bold w-28 text-center uppercase tracking-tight">
                                                        {format(currentMonth, "MMMM yyyy", { locale: tr })}
                                                    </span>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={nextMonth}>
                                                        <ChevronRight className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-7 gap-2 text-center mb-4">
                                                {["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map(d => (
                                                    <span key={d} className="text-[10px] font-bold text-zinc-300 dark:text-zinc-600 uppercase">{d}</span>
                                                ))}
                                            </div>

                                            <div className="grid grid-cols-7 gap-1.5">
                                                {Array.from({ length: adjustedStartDay }).map((_, i) => (
                                                    <div key={`empty-${i}`} />
                                                ))}
                                                {calendarDays.map((day, i) => {
                                                    const isDisabled = isBefore(day, startOfDay(new Date()));
                                                    const isSelected = selectedDate && isSameDay(day, selectedDate);

                                                    return (
                                                        <motion.button
                                                            key={i}
                                                            whileHover={!isDisabled ? { scale: 1.1 } : {}}
                                                            whileTap={!isDisabled ? { scale: 0.95 } : {}}
                                                            disabled={isDisabled}
                                                            onClick={() => {
                                                                setSelectedDate(day);
                                                                form.setValue("selectedDate", format(day, "yyyy-MM-dd"));
                                                                form.setValue("selectedTime", "");
                                                            }}
                                                            className={cn(
                                                                "h-10 w-full rounded-xl text-xs transition-all relative flex items-center justify-center font-medium",
                                                                isSelected ? "bg-indigo-600 text-white shadow-xl shadow-indigo-500/40 z-10" :
                                                                    isDisabled ? "text-zinc-200 dark:text-zinc-800 cursor-not-allowed" :
                                                                        "text-zinc-700 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 hover:text-indigo-600",
                                                                isToday(day) && !isSelected && "border border-indigo-200 dark:border-indigo-800 text-indigo-600"
                                                            )}
                                                        >
                                                            {format(day, "d")}
                                                            {isToday(day) && !isSelected && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-indigo-500 rounded-full border-2 border-white dark:border-zinc-950" />}
                                                        </motion.button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Modern Time Selector */}
                                        <div className="w-full lg:w-[240px] bg-zinc-50/50 dark:bg-zinc-900/30 rounded-3xl p-6 border border-zinc-100 dark:border-zinc-800/50">
                                            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 mb-6">Müsaitlik</h3>

                                            {!selectedDate ? (
                                                <div className="flex flex-col items-center justify-center h-[200px] text-center">
                                                    <Clock className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mb-3 opacity-20" />
                                                    <p className="text-xs text-zinc-400 leading-relaxed font-medium">Lütfen soldaki takvimden bir gün seçin.</p>
                                                </div>
                                            ) : loadingSlots ? (
                                                <div className="flex flex-col items-center justify-center h-[200px] gap-3">
                                                    <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                                                    <span className="text-[10px] font-bold text-indigo-500 uppercase">Aranıyor...</span>
                                                </div>
                                            ) : availableSlots.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center h-[200px] text-center p-4">
                                                    <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/20 rounded-full flex items-center justify-center text-rose-500 mb-4">
                                                        <Clock className="w-6 h-6" />
                                                    </div>
                                                    <p className="text-xs text-zinc-500 font-medium">Üzgünüz, bugün tamamen dolu.</p>
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-3 lg:grid-cols-2 gap-2 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
                                                    {availableSlots.map(time => (
                                                        <motion.button
                                                            key={time}
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={() => {
                                                                form.setValue("selectedTime", time);
                                                                setStep("details");
                                                            }}
                                                            className={cn(
                                                                "py-2.5 px-2 rounded-xl text-xs font-bold border transition-all text-center",
                                                                form.getValues("selectedTime") === time
                                                                    ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                                                                    : "border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-indigo-400 hover:text-indigo-600 dark:text-zinc-300"
                                                            )}
                                                        >
                                                            {time}
                                                        </motion.button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {appointmentTypes.length > 0 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setStep("service")}
                                            className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-2 group transition-all"
                                        >
                                            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                            Görüşme Türüne Dön
                                        </Button>
                                    )}
                                </motion.div>
                            )}

                            {/* STEP 3: DETAILS */}
                            {status === "authenticated" && step === "details" && (
                                <motion.div
                                    key="details"
                                    initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }}
                                    className="py-4 space-y-8"
                                >
                                    {/* Selection Summary Card */}
                                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-10 -mt-10 blur-2xl group-hover:bg-indigo-500/10 transition-colors" />

                                        <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex flex-col items-center justify-center text-[#0B0B0C] shadow-xl shadow-indigo-500/20 shrink-0 transform -rotate-3 group-hover:rotate-0 transition-transform">
                                            <span className="text-2xl font-black leading-none">{selectedDate ? format(selectedDate, "d") : ""}</span>
                                            <span className="text-[10px] uppercase font-black tracking-widest">{selectedDate ? format(selectedDate, "MMM", { locale: tr }) : ""}</span>
                                        </div>

                                        <div className="flex-1 text-center sm:text-left">
                                            <h4 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
                                                {selectedType ? selectedType.name : "Görüşme Randevusu"}
                                            </h4>
                                            <div className="flex flex-wrap justify-center sm:justify-start items-center gap-4 text-xs font-semibold text-zinc-500 mt-2">
                                                <span className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 rounded-full">
                                                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                                                    {form.getValues("selectedTime")}
                                                </span>
                                                {selectedType && (
                                                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 rounded-full">
                                                        <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                                                        {selectedType.duration} Dakika
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <motion.button
                                            whileHover={{ rotate: -90 }}
                                            onClick={() => setStep("datetime")}
                                            className="p-3 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-400"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </motion.button>
                                    </div>

                                    <Form {...form}>
                                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                            <FormField
                                                control={form.control}
                                                name="purpose"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Özel Bir Notunuz Var mı?</FormLabel>
                                                        <FormControl>
                                                            <Textarea
                                                                placeholder="Görüşme hakkında hosta iletmek istediğiniz detaylar..."
                                                                className="min-h-[140px] rounded-2xl border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:ring-indigo-500 focus:border-indigo-500 transition-all p-4 resize-none"
                                                                {...field}
                                                            />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />

                                            <div className="flex gap-4 pt-4">
                                                <Button
                                                    type="submit"
                                                    className="w-full h-14 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-[#0B0B0C] rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-3 relative overflow-hidden group"
                                                    disabled={isSubmitting}
                                                >
                                                    <AnimatePresence mode="wait">
                                                        {isSubmitting ? (
                                                            <motion.div
                                                                key="submitting"
                                                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                                                className="flex items-center gap-2"
                                                            >
                                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                                <span>Hazırlanıyor...</span>
                                                            </motion.div>
                                                        ) : (
                                                            <motion.div
                                                                key="ready"
                                                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                                                className="flex items-center gap-2"
                                                            >
                                                                <span>Rezervasyonu Tamamla</span>
                                                                <Check className="w-6 h-6 group-hover:scale-125 transition-transform" />
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </Button>
                                            </div>
                                        </form>
                                    </Form>
                                </motion.div>
                            )}

                            {/* STEP 4: SUCCESS OVERHAUL */}
                            {step === "success" && (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center justify-center py-10 text-center"
                                >
                                    <div className="relative mb-10">
                                        <motion.div
                                            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }}
                                            className="w-24 h-24 bg-gradient-to-tr from-emerald-400 to-teal-500 text-white rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/30 relative z-10"
                                        >
                                            <Check className="w-12 h-12 stroke-[3px]" />
                                        </motion.div>
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-emerald-500/20 blur-2xl rounded-full animate-pulse" />
                                    </div>

                                    <h3 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 mb-3 tracking-tight">Onay Bekliyor! 🎉</h3>
                                    <p className="text-zinc-500 dark:text-zinc-400 mb-10 max-w-xs font-medium">
                                        Randevu talebiniz <strong>{hostName}</strong> kullanıcısına iletildi. Onaylandığında e-posta alacaksınız.
                                    </p>

                                    <div className="w-full max-w-sm bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 space-y-4 mb-10">
                                        <div className="flex justify-between items-center text-sm px-2">
                                            <span className="text-zinc-500 font-bold uppercase tracking-widest text-[10px]">Randevu Tarihi</span>
                                            <span className="font-bold text-zinc-900 dark:text-zinc-100">
                                                {selectedDate && format(selectedDate, "d MMMM yyyy", { locale: tr })}
                                            </span>
                                        </div>
                                        <div className="h-px bg-zinc-200 dark:bg-zinc-800 mx-2" />
                                        <div className="flex justify-between items-center text-sm px-2">
                                            <span className="text-zinc-500 font-bold uppercase tracking-widest text-[10px]">Görüşme Saati</span>
                                            <span className="font-bold text-indigo-600 dark:text-indigo-400">
                                                {form.getValues("selectedTime")}
                                            </span>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={onClose}
                                        className="min-w-[240px] h-14 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-black hover:opacity-90 transition-opacity"
                                    >
                                        Harika, Teşekkürler!
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

