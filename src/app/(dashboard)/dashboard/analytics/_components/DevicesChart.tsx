import { Smartphone, MoreHorizontal } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { BentoCard } from "./BentoCard";

export function DevicesChart({ data }: { data: any }) {
    const { t } = useLanguage();

    const deviceData = [
        { name: t("analytics.deviceDesktop"), value: data.devices.desktop, color: '#3b82f6' },
        { name: t("analytics.deviceMobile"), value: data.devices.mobile, color: '#8b5cf6' },
        { name: t("analytics.deviceTablet"), value: data.devices.tablet, color: '#10b981' },
    ].filter(d => d.value > 0);

    return (
        <BentoCard className="col-span-1 lg:col-span-4 lg:row-span-1 hover:-translate-y-1" delay={0.35}>
            <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Smartphone className="h-5 w-5 text-zinc-400" />
                    {t("analytics.devicesTitle")}
                </h3>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full"><MoreHorizontal className="h-4 w-4" /></Button>
            </div>
            <div className="flex items-center gap-4">
                <div className="h-36 w-36 shrink-0 relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={deviceData} innerRadius={50} outerRadius={65} paddingAngle={5} dataKey="value" cornerRadius={5} stroke="none">
                                {deviceData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="text-2xl font-black text-zinc-900 dark:text-white">
                            {data.totalViews > 1000 ? (data.totalViews / 1000).toFixed(1) + 'k' : data.totalViews}
                        </span>
                    </div>
                </div>
                <div className="flex flex-1 flex-col justify-center gap-3">
                    {deviceData.map((device) => (
                        <div key={device.name} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                                <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: device.color }} />
                                <span className="text-zinc-600 dark:text-zinc-400 font-medium">{device.name}</span>
                            </div>
                            <span className="font-bold text-zinc-900 dark:text-white">
                                {Math.round((device.value / (data.devices.desktop + data.devices.mobile + data.devices.tablet)) * 100)}%
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </BentoCard>
    );
}

