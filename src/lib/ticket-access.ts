import { auth } from "@/lib/auth";
import { isAdminRequest } from "@/lib/admin-guard";

export async function getTicketViewer() {
    const [session, isAdmin] = await Promise.all([auth(), isAdminRequest()]);
    return { userId: session?.user?.id ?? null, userName: session?.user?.name ?? null, isAdmin };
}

export function canAccessTicket(viewer: { userId: string | null; isAdmin: boolean }, ticketUserId: string | null): boolean {
    return viewer.isAdmin || (!!viewer.userId && viewer.userId === ticketUserId);
}
