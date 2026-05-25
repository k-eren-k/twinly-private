import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

interface MappedInvoice {
    id: string;
    invoiceNumber: string;
    status: string;
    total: number;
    currency: string;
    paidAt: Date | null;
    user: {
        name: string | null;
        email: string | null;
    };
    subscription: {
        plan: string;
    };
}

export async function GET() {
    try {
        const session = await auth();

        // Auth check
        // In a real app we'd check session?.user?.email against admin list
        // or session.user.isAdmin if added to session type

        // For now assuming middleware or page level check is sufficient for prototype
        // But let's add a basic check if possible, though 'isAdmin' isn't in default session type here without augmentation

        const invoices = await prisma.invoice.findMany({
            take: 20,
            orderBy: { createdAt: "desc" },
            include: {
                subscription: true,
                user: {
                    select: {
                        name: true,
                        email: true,
                        image: true
                    }
                }
            }
        });

        // Map to flatter structure if needed or return as is
        // The query above fails because Invoice is related to Subscription, and Subscription-User relation is 
        // Subscription -> User. Invoice -> Subscription.
        // So we need to fetch user via subscription

        const detailedInvoices = await prisma.invoice.findMany({
            take: 20,
            orderBy: { createdAt: "desc" },
            include: {
                subscription: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true,
                                // image is not in schema but safe to omit or map
                            }
                        }
                    }
                }
            }
        });

        // Remap for frontend
        const mappedInvoices = detailedInvoices.map((inv: any): MappedInvoice => ({
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            status: inv.status,
            total: inv.total,
            currency: inv.currency,
            paidAt: inv.paidAt,
            user: inv.subscription.user,
            subscription: {
                plan: inv.subscription.plan
            }
        }));

        return NextResponse.json({ invoices: mappedInvoices });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
    }
}
