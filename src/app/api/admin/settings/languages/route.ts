import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const settings = await prisma.settings.findUnique({
            where: { id: "global" },
            select: { enabledLanguages: true }
        });

        let enabledLanguages = ["en", "tr"];
        if (settings?.enabledLanguages) {
            try {
                const parsed = JSON.parse(settings.enabledLanguages);
                if (Array.isArray(parsed)) {
                    enabledLanguages = parsed;
                }
            } catch {
                enabledLanguages = ["en", "tr"];
            }
        }

        return NextResponse.json({
            enabledLanguages
        });
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
