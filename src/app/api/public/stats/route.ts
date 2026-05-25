import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET() {
    try {
        const count = await prisma.profile.count({
            where: {
                isPublic: true
            }
        });

        return NextResponse.json({ count });
    } catch (error) {
        console.error("Error fetching stats:", error);
        return NextResponse.json({ count: 0 }, { status: 500 });
    }
}
