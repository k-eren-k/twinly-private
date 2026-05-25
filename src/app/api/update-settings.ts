import { PrismaClient } from "@prisma/client";

async function main() {
  const prisma = new PrismaClient();
  await prisma.settings.update({
    where: { id: "global" },
    data: { freeApiKeyLimit: 1 },
  });
  console.log("Updated freeApiKeyLimit to 1");
  await prisma.$disconnect();
}

main();
