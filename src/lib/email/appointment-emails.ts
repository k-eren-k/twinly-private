/**
 * Self-Hosted Email System for Appointments
 * 
 * Uses Nodemailer with SMTP - no external service dependencies
 * 
 * Environment Variables Required:
 * - SMTP_HOST (e.g., smtp.gmail.com)
 * - SMTP_PORT (e.g., 587)
 * - SMTP_USER (your email)
 * - SMTP_PASS (app password)
 * - SMTP_FROM (sender address)
 */

import nodemailer from "nodemailer";

// ============================================================
// CONFIGURATION
// ============================================================

const config = {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "Twinly <noreply@twinly.me>",
};

// Create transporter (lazy initialization)
let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
    if (!transporter && config.user && config.pass) {
        transporter = nodemailer.createTransport({
            host: config.host,
            port: config.port,
            secure: config.secure,
            auth: {
                user: config.user,
                pass: config.pass,
            },
        });
    }
    return transporter;
}

// ============================================================
// EMAIL TEMPLATES
// ============================================================

interface AppointmentEmailData {
    visitorName: string;
    visitorEmail: string;
    hostName: string;
    hostEmail: string;
    scheduledAt: Date;
    duration: number;
    purpose?: string;
    meetingType?: string;
    meetingUrl?: string;
    status?: string;
}

function formatDateTime(date: Date): string {
    return date.toLocaleString("tr-TR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function getBaseTemplate(content: string, title: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    </style>
</head>
<body style="margin: 0; padding: 0; font-family: 'Inter', sans-serif; background-color: #f8fafc; color: #1e293b;">
    <table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="background-color: #f8fafc;">
        <tr>
            <td style="padding: 40px 20px;">
                <table role="presentation" cellspacing="0" cellpadding="0" width="600" style="margin: 0 auto;">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 32px 0; text-align: center;">
                             <a href="https://twinly.me" style="font-size: 26px; font-weight: 800; color: #18181b; text-decoration: none; font-family: 'Inter', sans-serif;">
                                Twinly<span style="color: #7c3aed;">.</span>
                            </a>
                        </td>
                    </tr>
                    <!-- Content -->
                    <tr>
                        <td style="background-color: #ffffff; border-radius: 24px; padding: 48px; box-shadow: 0 10px 40px -10px rgba(0,0,0,0.08); border: 1px solid rgba(0,0,0,0.04);">
                            ${content}
                        </td>
                    </tr>
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 32px 0; text-align: center;">
                            <p style="margin: 0; color: #94a3b8; font-size: 13px;">
                                © ${new Date().getFullYear()} Twinly Inc. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
`;
}

// ============================================================
// EMAIL FUNCTIONS
// ============================================================

/**
 * Send appointment request notification to host
 */
export async function sendAppointmentRequestEmail(data: AppointmentEmailData): Promise<boolean> {
    const transport = getTransporter();
    if (!transport) {
        console.log("[Email] SMTP not configured, skipping email");
        return false;
    }

    const content = `
        <h2 style="margin: 0 0 24px 0; color: #0f172a; font-size: 24px; font-weight: 700; letter-spacing: -0.02em;">New Appointment Request 📅</h2>
        <p style="margin: 0 0 24px 0; color: #64748b; line-height: 1.6; font-size: 16px;">
            You have a new appointment request from <strong style="color: #1e293b;">${data.visitorName}</strong>.
        </p>
        
        <div style="background-color: #f8fafc; border-radius: 16px; padding: 32px; margin-bottom: 32px; border: 1px solid #e2e8f0;">
            <table role="presentation" cellspacing="0" cellpadding="8" width="100%">
                <tr>
                    <td style="color: #64748b; width: 120px; font-weight: 500;">From:</td>
                    <td style="color: #1e293b; font-weight: 600;">${data.visitorName}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; font-weight: 500;">Email:</td>
                    <td style="color: #1e293b;">${data.visitorEmail}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; font-weight: 500;">Date & Time:</td>
                    <td style="color: #1e293b; font-weight: 600;">${formatDateTime(data.scheduledAt)}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; font-weight: 500;">Duration:</td>
                    <td style="color: #1e293b;">${data.duration} minutes</td>
                </tr>
                <tr>
                    <td style="color: #64748b; font-weight: 500;">Type:</td>
                    <td style="color: #1e293b;">${data.meetingType || "Video Call"}</td>
                </tr>
                ${data.purpose ? `
                <tr>
                    <td style="color: #64748b; vertical-align: top; font-weight: 500;">Purpose:</td>
                    <td style="color: #1e293b;">${data.purpose}</td>
                </tr>
                ` : ""}
            </table>
        </div>
        
        <p style="margin: 0 0 24px 0; color: #64748b; text-align: center;">
            Please log in to your dashboard to confirm or decline this request.
        </p>
        
        <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me"}/dashboard/appointments" 
               style="display: inline-block; background-color: #7c3aed; color: #ffffff; text-decoration: none; padding: 16px 32px; border-radius: 12px; font-weight: 600; box-shadow: 0 4px 6px -1px rgba(124, 58, 237, 0.3);">
                View Appointments
            </a>
        </div>
    `;

    try {
        await transport.sendMail({
            from: config.from,
            to: data.hostEmail,
            subject: `New Appointment Request from ${data.visitorName}`,
            html: getBaseTemplate(content, "New Appointment Request"),
        });
        console.log("[Email] Appointment request email sent to", data.hostEmail);
        return true;
    } catch (error) {
        console.error("[Email] Failed to send appointment request email:", error);
        return false;
    }
}

/**
 * Send appointment confirmation to visitor
 */
export async function sendAppointmentConfirmationEmail(data: AppointmentEmailData): Promise<boolean> {
    const transport = getTransporter();
    if (!transport) {
        console.log("[Email] SMTP not configured, skipping email");
        return false;
    }

    const content = `
        <h2 style="margin: 0 0 24px 0; color: #18181b; font-size: 24px;">Appointment Confirmed! ✅</h2>
        <p style="margin: 0 0 24px 0; color: #52525b; line-height: 1.6;">
            Great news! Your appointment with <strong>${data.hostName}</strong> has been confirmed.
        </p>
        
        <div style="background-color: #f0fdf4; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #86efac;">
            <table role="presentation" cellspacing="0" cellpadding="8" width="100%">
                <tr>
                    <td style="color: #6b7280; width: 120px;">With:</td>
                    <td style="color: #18181b; font-weight: 500;">${data.hostName}</td>
                </tr>
                <tr>
                    <td style="color: #6b7280;">Date & Time:</td>
                    <td style="color: #18181b; font-weight: 500;">${formatDateTime(data.scheduledAt)}</td>
                </tr>
                <tr>
                    <td style="color: #6b7280;">Duration:</td>
                    <td style="color: #18181b;">${data.duration} minutes</td>
                </tr>
                ${data.meetingUrl ? `
                <tr>
                    <td style="color: #6b7280;">Meeting Link:</td>
                    <td><a href="${data.meetingUrl}" style="color: #6366f1;">${data.meetingUrl}</a></td>
                </tr>
                ` : ""}
            </table>
        </div>
        
        <p style="margin: 0; color: #52525b; font-size: 14px;">
            Add this event to your calendar to avoid missing it.
        </p>
    `;

    try {
        await transport.sendMail({
            from: config.from,
            to: data.visitorEmail,
            subject: `Appointment Confirmed with ${data.hostName}`,
            html: getBaseTemplate(content, "Appointment Confirmed"),
        });
        console.log("[Email] Confirmation email sent to", data.visitorEmail);
        return true;
    } catch (error) {
        console.error("[Email] Failed to send confirmation email:", error);
        return false;
    }
}

/**
 * Send appointment cancellation to visitor
 */
export async function sendAppointmentCancellationEmail(data: AppointmentEmailData): Promise<boolean> {
    const transport = getTransporter();
    if (!transport) {
        console.log("[Email] SMTP not configured, skipping email");
        return false;
    }

    const content = `
        <h2 style="margin: 0 0 24px 0; color: #18181b; font-size: 24px;">Appointment Cancelled ❌</h2>
        <p style="margin: 0 0 24px 0; color: #52525b; line-height: 1.6;">
            Unfortunately, your appointment with <strong>${data.hostName}</strong> has been cancelled.
        </p>
        
        <div style="background-color: #fef2f2; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #fca5a5;">
            <table role="presentation" cellspacing="0" cellpadding="8" width="100%">
                <tr>
                    <td style="color: #6b7280; width: 120px;">With:</td>
                    <td style="color: #18181b; font-weight: 500;">${data.hostName}</td>
                </tr>
                <tr>
                    <td style="color: #6b7280;">Was scheduled for:</td>
                    <td style="color: #18181b; text-decoration: line-through;">${formatDateTime(data.scheduledAt)}</td>
                </tr>
            </table>
        </div>
        
        <p style="margin: 0; color: #52525b;">
            You can reschedule a new appointment anytime.
        </p>
    `;

    try {
        await transport.sendMail({
            from: config.from,
            to: data.visitorEmail,
            subject: `Appointment Cancelled - ${data.hostName}`,
            html: getBaseTemplate(content, "Appointment Cancelled"),
        });
        console.log("[Email] Cancellation email sent to", data.visitorEmail);
        return true;
    } catch (error) {
        console.error("[Email] Failed to send cancellation email:", error);
        return false;
    }
}

/**
 * Send appointment reminder
 */
export async function sendAppointmentReminderEmail(
    data: AppointmentEmailData,
    recipient: "host" | "visitor"
): Promise<boolean> {
    const transport = getTransporter();
    if (!transport) {
        console.log("[Email] SMTP not configured, skipping email");
        return false;
    }

    const toEmail = recipient === "host" ? data.hostEmail : data.visitorEmail;
    const withName = recipient === "host" ? data.visitorName : data.hostName;

    const content = `
        <h2 style="margin: 0 0 24px 0; color: #18181b; font-size: 24px;">Appointment Reminder ⏰</h2>
        <p style="margin: 0 0 24px 0; color: #52525b; line-height: 1.6;">
            This is a reminder that you have an upcoming appointment with <strong>${withName}</strong>.
        </p>
        
        <div style="background-color: #fef3c7; border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid #fcd34d;">
            <table role="presentation" cellspacing="0" cellpadding="8" width="100%">
                <tr>
                    <td style="color: #6b7280; width: 120px;">With:</td>
                    <td style="color: #18181b; font-weight: 500;">${withName}</td>
                </tr>
                <tr>
                    <td style="color: #6b7280;">When:</td>
                    <td style="color: #18181b; font-weight: 500;">${formatDateTime(data.scheduledAt)}</td>
                </tr>
                <tr>
                    <td style="color: #6b7280;">Duration:</td>
                    <td style="color: #18181b;">${data.duration} minutes</td>
                </tr>
                ${data.meetingUrl ? `
                <tr>
                    <td style="color: #6b7280;">Meeting Link:</td>
                    <td><a href="${data.meetingUrl}" style="color: #6366f1; font-weight: 500;">Join Meeting</a></td>
                </tr>
                ` : ""}
            </table>
        </div>
    `;

    try {
        await transport.sendMail({
            from: config.from,
            to: toEmail,
            subject: `Reminder: Appointment with ${withName}`,
            html: getBaseTemplate(content, "Appointment Reminder"),
        });
        console.log("[Email] Reminder email sent to", toEmail);
        return true;
    } catch (error) {
        console.error("[Email] Failed to send reminder email:", error);
        return false;
    }
}

/**
 * Test SMTP connection
 */
export async function testEmailConnection(): Promise<{ success: boolean; error?: string }> {
    const transport = getTransporter();
    if (!transport) {
        return { success: false, error: "SMTP not configured. Set SMTP_USER and SMTP_PASS environment variables." };
    }

    try {
        await transport.verify();
        return { success: true };
    } catch (error) {
        return { success: false, error: String(error) };
    }
}

