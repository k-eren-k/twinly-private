import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

let prisma: PrismaClient | undefined;

if (process.env.DATABASE_URL) {
    prisma = globalForPrisma.prisma || new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ["query", "error", "warn"] : ["error"],
    });

    if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
} else {
    // Avoid throwing during build-time when DATABASE_URL is not set (e.g., on Vercel build step)
    // Consumers should check for `prisma` being undefined and handle accordingly.
    console.warn("DATABASE_URL not set — Prisma client not initialized.");
}

export default prisma;
export { prisma };
