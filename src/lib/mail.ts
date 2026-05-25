import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || process.env.EMAIL_SERVER_HOST,
    port: parseInt(process.env.SMTP_PORT || process.env.EMAIL_SERVER_PORT || "587"),
    auth: {
        user: process.env.SMTP_USER || process.env.EMAIL_SERVER_USER,
        pass: process.env.SMTP_PASSWORD || process.env.EMAIL_SERVER_PASSWORD,
    },
    secure: (process.env.SMTP_PORT === "465" || process.env.EMAIL_SERVER_PORT === "465" || process.env.SMTP_SECURE === "true" || process.env.EMAIL_SERVER_SECURE === "true"),
});

interface SendEmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
    // DEVELOPMENT LOGGING
    console.log(`[EMAIL_SENDER] Attempting to send email to: ${to}`);
    console.log(`[EMAIL_SENDER] Subject: ${subject}`);
    
    try {
        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER || '"Twinly" <noreply@twinly.me>',
            to,
            subject,
            text: text || "This is a system notification from Twinly.",
            html,
        });
        console.log("Email sent: %s", info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error("Error sending email:", error);
        
        // If it's a connection error or missing auth, and we're in development,
        // we "pretend" it worked so the user can see the link/code in their logs.
        if (process.env.NODE_ENV === "development") {
            console.log("-----------------------------------------");
            console.log("DEVELOPMENT MODE: Email Sending Failed.");
            console.log(`To: ${to}`);
            console.log(`Subject: ${subject}`);
            console.log("HTML Content Sample:", html.substring(0, 500) + "...");
            console.log("-----------------------------------------");
            return { success: true, simulated: true };
        }
        
        return { success: false, error };
    }
}

// Pre-defined templates
export const emailTemplates = {
    loginAlert: (name: string, ip: string, time: string) => ({
        subject: "New Login Detected - Twinly Security Alert",
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; rounded: 12px;">
                <h2 style="color: #4f46e5;">Security Alert</h2>
                <p>Hi ${name || 'there'},</p>
                <p>We detected a new login to your Twinly account:</p>
                <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p style="margin: 5px 0;"><strong>Time:</strong> ${time}</p>
                    <p style="margin: 5px 0;"><strong>IP Address:</strong> ${ip}</p>
                </div>
                <p>If this was you, you can safely ignore this email. If you don't recognize this activity, please change your password immediately.</p>
                <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">This is an automated security notification.</p>
            </div>
        `,
    }),
    marketing: (subject: string, content: string) => ({
        subject: subject,
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee;">
                <div style="background: #4f46e5; color: white; padding: 30px; text-align: center;">
                    <h1>Twinly Updates</h1>
                </div>
                <div style="padding: 30px;">
                    ${content}
                </div>
                <div style="padding: 20px; text-align: center; border-top: 1px solid #eee; color: #9ca3af; font-size: 12px;">
                    &copy; 2026 Twinly Inc. All rights reserved.<br>
                    You are receiving this because you opted in to marketing emails.
                </div>
            </div>
        `
    }),
    verification: (code: string) => ({
        subject: "Verify Your Email - Twinly",
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
                <h2 style="color: #4f46e5; text-align: center;">Welcome to Twinly!</h2>
                <p>Please use the following code to verify your email address:</p>
                <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #111827; border-radius: 8px; margin: 20px 0;">
                    ${code}
                </div>
                <p>This code will expire in 10 minutes. If you didn't create an account, you can safely ignore this email.</p>
            </div>
        `
    }),
    passwordReset: (token: string) => ({
        subject: "Reset Your Password - Twinly",
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
                <h2 style="color: #4f46e5;">Password Reset Request</h2>
                <p>You requested a password reset for your Twinly account. Click the button below to set a new password:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}" 
                       style="background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        Reset Password
                    </a>
                </div>
                <p>If you didn't request this, please ignore this email. The link will expire in 1 hour.</p>
            </div>
        `
    }),
    twoFactor: (code: string) => ({
        subject: "Your Two-Factor Authentication Code - Twinly",
        html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
                <h2 style="color: #4f46e5; text-align: center;">Two-Factor Authentication</h2>
                <p>Use the following code to complete your login:</p>
                <div style="background: #f3f4f6; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #111827; border-radius: 8px; margin: 20px 0;">
                    ${code}
                </div>
                <p>This code will expire in 10 minutes. If you didn't attempt to log in, please change your password immediately.</p>
            </div>
        `
    })
};

export async function sendVerificationEmail(to: string, code: string) {
    const { subject, html } = emailTemplates.verification(code);
    return sendEmail({ to, subject, html });
}

export async function sendPasswordResetEmail(to: string, token: string) {
    const { subject, html } = emailTemplates.passwordReset(token);
    return sendEmail({ to, subject, html });
}

export async function sendTwoFactorEmail(to: string, code: string) {
    const { subject, html } = emailTemplates.twoFactor(code);
    return sendEmail({ to, subject, html });
}

export async function sendLoginAlert(to: string, name: string) {
    const { subject, html } = emailTemplates.loginAlert(
        name,
        "Unknown (Privacy Protected)", // In a real app, you'd get the IP
        new Date().toLocaleString()
    );
    return sendEmail({ to, subject, html });
}

export async function sendMarketingEmail(to: string, name: string, subjectLine: string, content: string) {
    const { subject, html } = emailTemplates.marketing(subjectLine, content);
    return sendEmail({ to, subject, html });
}
