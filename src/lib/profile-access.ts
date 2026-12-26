import prisma from "@/lib/db";
import { auth } from "@/lib/auth";

/** Sohbete açık profili bulur. Gizli profile yalnızca sahibi, yasaklı profile hiç kimse erişemez. */
export async function findChatProfile(username: string) {
    const user = await prisma.user.findUnique({
        where: { username: username.toLowerCase() },
        select: { id: true, username: true, isBanned: true, banExpiresAt: true, profile: { select: { isPublic: true } } },
    });
    if (!user?.profile) return null;
    if (user.isBanned && (!user.banExpiresAt || user.banExpiresAt > new Date())) return null;
    if (!user.profile.isPublic && (await auth())?.user?.id !== user.id) return null;
    return { id: user.id, username: user.username };
}
