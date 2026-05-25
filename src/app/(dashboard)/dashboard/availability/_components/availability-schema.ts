export type AvailabilitySlot = {
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isActive: boolean;
};

export type BlockedDate = {
    id: string;
    date: Date;
    reason: string | null;
};

export type AppointmentType = {
    id: string;
    name: string;
    duration: number;
    description: string | null;
    color: string | null;
    isActive: boolean;
};

