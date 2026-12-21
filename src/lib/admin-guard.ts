// Sunucu tarafı yetki kontrolü. "use server" DEĞİL: istemciden çağrılamaz.
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { ADMIN_SESSION_COOKIE, verifyAdminToken } from "@/lib/admin-token";

/** Geçerli admin paneli oturumu veya veritabanında isAdmin olan kullanıcı. */
export async function isAdminRequest(): Promise<boolean> {
    const cookieStore = await cookies();
    if (await verifyAdminToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value)) return true;

    const session = await auth();
    if (!session?.user?.id) return false;
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { isAdmin: true } });
    return !!user?.isAdmin;
}

export async function requireAdmin(): Promise<void> {
    if (!(await isAdminRequest())) throw new Error("Unauthorized");
}
