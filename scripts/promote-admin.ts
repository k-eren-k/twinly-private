import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
    const user = await prisma.user.update({
        where: { username: 'eren' },
        data: { isAdmin: true }
    });
    console.log(`User ${user.username} is now an Admin: ${user.isAdmin}`);
    await prisma.$disconnect();
}

main();
