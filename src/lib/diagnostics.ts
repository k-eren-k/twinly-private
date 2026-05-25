import prisma from "./db";
import nodemailer from "nodemailer";

export async function runDiagnostics() {
    console.log("\n🔍 Starting Twinly System Health Check...");
    console.log("-----------------------------------------");

    const results = {
        database: { status: "pending", message: "" },
        smtp: { status: "pending", message: "" },
        env: { status: "pending", message: "" },
    };

    // 1. Environment Variables Check
    const requiredEnv = [
        "DATABASE_URL",
        "NEXTAUTH_SECRET",
        ["SMTP_HOST", "EMAIL_SERVER_HOST"],
        ["SMTP_PORT", "EMAIL_SERVER_PORT"],
        ["SMTP_USER", "EMAIL_SERVER_USER"],
        ["SMTP_PASSWORD", "EMAIL_SERVER_PASSWORD"]
    ];

    const missingEnv = requiredEnv.filter(env => {
        if (Array.isArray(env)) {
            return !process.env[env[0]] && !process.env[env[1]];
        }
        return !process.env[env];
    });
    if (missingEnv.length === 0) {
        results.env = { status: "success", message: "All critical environment variables are set." };
    } else {
        results.env = { status: "error", message: `Missing variables: ${missingEnv.join(", ")}` };
    }

    // 2. Database Connection Check
    try {
        await prisma.$connect();
        results.database = { status: "success", message: "Connected to database successfully." };
    } catch (error: any) {
        results.database = { status: "error", message: `Connection failed: ${error.message}` };
    }

    // 3. SMTP Connection Check
    try {
        const host = process.env.SMTP_HOST || process.env.EMAIL_SERVER_HOST;
        const port = process.env.SMTP_PORT || process.env.EMAIL_SERVER_PORT || "587";
        const user = process.env.SMTP_USER || process.env.EMAIL_SERVER_USER;
        const pass = process.env.SMTP_PASSWORD || process.env.EMAIL_SERVER_PASSWORD;
        const secure = port === "465" || process.env.SMTP_SECURE === "true" || process.env.EMAIL_SERVER_SECURE === "true";

        const transporter = nodemailer.createTransport({
            host,
            port: parseInt(port),
            auth: { user, pass },
            secure,
            connectionTimeout: 5000,
        });

        await transporter.verify();
        results.smtp = { status: "success", message: "SMTP server is reachable and authenticated." };
    } catch (error: any) {
        results.smtp = { status: "error", message: `SMTP failed: ${error.message} (Check your .env or firewall)` };
    }

    // Print Report
    console.log(`[ENV]      ${results.env.status === "success" ? "✅" : "❌"} ${results.env.message}`);
    console.log(`[DATABASE] ${results.database.status === "success" ? "✅" : "❌"} ${results.database.message}`);
    console.log(`[SMTP]     ${results.smtp.status === "success" ? "✅" : "❌"} ${results.smtp.message}`);
    console.log("-----------------------------------------");
    
    const allSuccess = Object.values(results).every(r => r.status === "success");
    if (allSuccess) {
        console.log("✨ All systems operational!\n");
    } else {
        console.log("⚠️ Some systems are failing. Please check the errors above.\n");
    }

    return allSuccess;
}
