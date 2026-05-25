/**
 * iCal Generator - Export appointments to .ics format
 * 
 * This allows users to import their appointments into any calendar app
 * (Google Calendar, Outlook, Apple Calendar, etc.) without API dependencies.
 */

export interface ICalEvent {
    id: string;
    title: string;
    description?: string;
    start: Date;
    end: Date;
    location?: string;
    organizer?: {
        name: string;
        email: string;
    };
    attendee?: {
        name: string;
        email: string;
    };
    url?: string;
    status?: "CONFIRMED" | "TENTATIVE" | "CANCELLED";
}

/**
 * Generate a valid UID for iCal events
 */
function generateUID(id: string): string {
    return `${id}@twinly.app`;
}

/**
 * Format date to iCal format (YYYYMMDDTHHMMSSZ)
 */
function formatICalDate(date: Date): string {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

/**
 * Escape special characters for iCal text
 */
function escapeICalText(text: string): string {
    return text
        .replace(/\\/g, "\\\\")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,")
        .replace(/\n/g, "\\n");
}

/**
 * Fold long lines (iCal spec requires lines <= 75 chars)
 */
function foldLine(line: string): string {
    const maxLength = 75;
    if (line.length <= maxLength) return line;

    const parts: string[] = [];
    let remaining = line;

    while (remaining.length > maxLength) {
        parts.push(remaining.slice(0, maxLength));
        remaining = " " + remaining.slice(maxLength);
    }
    parts.push(remaining);

    return parts.join("\r\n");
}

/**
 * Generate a single VEVENT block
 */
function generateVEvent(event: ICalEvent): string {
    const lines: string[] = [
        "BEGIN:VEVENT",
        `UID:${generateUID(event.id)}`,
        `DTSTAMP:${formatICalDate(new Date())}`,
        `DTSTART:${formatICalDate(event.start)}`,
        `DTEND:${formatICalDate(event.end)}`,
        `SUMMARY:${escapeICalText(event.title)}`,
    ];

    if (event.description) {
        lines.push(`DESCRIPTION:${escapeICalText(event.description)}`);
    }

    if (event.location) {
        lines.push(`LOCATION:${escapeICalText(event.location)}`);
    }

    if (event.url) {
        lines.push(`URL:${event.url}`);
    }

    if (event.organizer) {
        lines.push(
            `ORGANIZER;CN=${escapeICalText(event.organizer.name)}:mailto:${event.organizer.email}`
        );
    }

    if (event.attendee) {
        lines.push(
            `ATTENDEE;CN=${escapeICalText(event.attendee.name)};RSVP=TRUE:mailto:${event.attendee.email}`
        );
    }

    if (event.status) {
        lines.push(`STATUS:${event.status}`);
    }

    lines.push("END:VEVENT");

    return lines.map(foldLine).join("\r\n");
}

/**
 * Generate a complete iCal file content
 */
export function generateICalFile(events: ICalEvent[], calendarName = "Twinly Appointments"): string {
    const header = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Twinly//Appointment System//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        `X-WR-CALNAME:${escapeICalText(calendarName)}`,
    ].join("\r\n");

    const footer = "END:VCALENDAR";

    const eventBlocks = events.map(generateVEvent).join("\r\n");

    return `${header}\r\n${eventBlocks}\r\n${footer}`;
}

/**
 * Generate iCal file for a single appointment
 */
export function generateSingleAppointmentICal(
    appointment: {
        id: string;
        visitorName: string;
        visitorEmail: string;
        hostName: string;
        hostEmail: string;
        purpose?: string;
        scheduledAt: Date;
        duration: number; // minutes
        meetingType?: string;
        meetingUrl?: string;
        location?: string;
        status?: string;
    }
): string {
    const endTime = new Date(appointment.scheduledAt.getTime() + appointment.duration * 60000);

    let description = `Meeting with ${appointment.visitorName}`;
    if (appointment.purpose) {
        description += `\n\nPurpose: ${appointment.purpose}`;
    }
    if (appointment.meetingUrl) {
        description += `\n\nMeeting Link: ${appointment.meetingUrl}`;
    }

    const event: ICalEvent = {
        id: appointment.id,
        title: `Meeting: ${appointment.visitorName}`,
        description,
        start: appointment.scheduledAt,
        end: endTime,
        location: appointment.location || appointment.meetingUrl,
        organizer: {
            name: appointment.hostName,
            email: appointment.hostEmail,
        },
        attendee: {
            name: appointment.visitorName,
            email: appointment.visitorEmail,
        },
        url: appointment.meetingUrl,
        status: appointment.status === "confirmed"
            ? "CONFIRMED"
            : appointment.status === "cancelled"
                ? "CANCELLED"
                : "TENTATIVE",
    };

    return generateICalFile([event], `Meeting with ${appointment.visitorName}`);
}

/**
 * Parse iCal content to extract events (basic parser)
 * Note: This is a simplified parser for common use cases
 */
export function parseICalContent(content: string): ICalEvent[] {
    const events: ICalEvent[] = [];
    const eventBlocks = content.split("BEGIN:VEVENT");

    for (let i = 1; i < eventBlocks.length; i++) {
        const block = eventBlocks[i].split("END:VEVENT")[0];
        const lines = block.split(/\r?\n/);

        const event: Partial<ICalEvent> = {};

        for (const line of lines) {
            if (line.startsWith("UID:")) {
                event.id = line.slice(4).split("@")[0];
            } else if (line.startsWith("SUMMARY:")) {
                event.title = line.slice(8).replace(/\\n/g, "\n").replace(/\\,/g, ",");
            } else if (line.startsWith("DESCRIPTION:")) {
                event.description = line.slice(12).replace(/\\n/g, "\n").replace(/\\,/g, ",");
            } else if (line.startsWith("DTSTART:")) {
                const dateStr = line.slice(8);
                event.start = parseICalDate(dateStr);
            } else if (line.startsWith("DTEND:")) {
                const dateStr = line.slice(6);
                event.end = parseICalDate(dateStr);
            } else if (line.startsWith("LOCATION:")) {
                event.location = line.slice(9).replace(/\\n/g, "\n").replace(/\\,/g, ",");
            } else if (line.startsWith("URL:")) {
                event.url = line.slice(4);
            }
        }

        if (event.id && event.title && event.start && event.end) {
            events.push(event as ICalEvent);
        }
    }

    return events;
}

function parseICalDate(dateStr: string): Date {
    // Handle YYYYMMDDTHHMMSSZ format
    const cleaned = dateStr.replace(/[^0-9TZ]/g, "");

    if (cleaned.length >= 15) {
        const year = parseInt(cleaned.slice(0, 4));
        const month = parseInt(cleaned.slice(4, 6)) - 1;
        const day = parseInt(cleaned.slice(6, 8));
        const hour = parseInt(cleaned.slice(9, 11));
        const minute = parseInt(cleaned.slice(11, 13));
        const second = parseInt(cleaned.slice(13, 15));

        return new Date(Date.UTC(year, month, day, hour, minute, second));
    }

    return new Date(dateStr);
}

