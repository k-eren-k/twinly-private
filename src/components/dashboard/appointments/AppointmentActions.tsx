"use client";

import { useState } from "react";
import { Loader2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateAppointmentStatus } from "@/app/actions/appointments";

export function AppointmentActions({ appointmentId }: { appointmentId: string }) {
    const [isLoading, setIsLoading] = useState<string | null>(null);

    async function handleAction(status: "confirmed" | "cancelled") {
        setIsLoading(status);
        const result = await updateAppointmentStatus(appointmentId, status);

        if (result.success) {
            toast.success(status === "confirmed" ? "Appointment confirmed!" : "Appointment cancelled");
        } else {
            toast.error(result.error || "Failed to update appointment");
        }

        setIsLoading(null);
    }

    return (
        <div className="flex gap-2">
            <Button
                variant="outline"
                size="sm"
                className="flex-1 border-green-200 text-green-700 hover:bg-green-50"
                onClick={() => handleAction("confirmed")}
                disabled={isLoading !== null}
            >
                {isLoading === "confirmed" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <>
                        <Check className="w-4 h-4 mr-1" />
                        Confirm
                    </>
                )}
            </Button>
            <Button
                variant="outline"
                size="sm"
                className="flex-1 border-red-200 text-red-700 hover:bg-red-50"
                onClick={() => handleAction("cancelled")}
                disabled={isLoading !== null}
            >
                {isLoading === "cancelled" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                    <>
                        <X className="w-4 h-4 mr-1" />
                        Decline
                    </>
                )}
            </Button>
        </div>
    );
}

