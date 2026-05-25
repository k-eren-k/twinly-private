import { PrismaClient } from "@prisma/client";

async function main() {
  const prisma = new PrismaClient();
  const settings = await prisma.settings.findUnique({
    where: { id: "global" },
  });
  console.log(JSON.stringify(settings, null, 2));
  await prisma.$disconnect();
}

main();
