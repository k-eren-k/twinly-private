const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Create REDDIT16 discount code - 50% off for 1 month
  const validUntil = new Date();
  validUntil.setMonth(validUntil.getMonth() + 1); // 1 month from now

  const existing = await prisma.discountCode.findUnique({
    where: { code: 'REDDIT16' }
  });

  if (existing) {
    console.log('REDDIT16 already exists, updating...');
    await prisma.discountCode.update({
      where: { code: 'REDDIT16' },
      data: {
        discountType: 'percentage',
        amount: 50,
        maxUses: 500,
        validFrom: new Date(),
        validUntil: validUntil,
        isActive: true,
      }
    });
    console.log('REDDIT16 updated successfully!');
  } else {
    await prisma.discountCode.create({
      data: {
        code: 'REDDIT16',
        discountType: 'percentage',
        amount: 50,
        maxUses: 500,
        currentUses: 0,
        validFrom: new Date(),
        validUntil: validUntil,
        isActive: true,
      }
    });
    console.log('REDDIT16 created successfully!');
  }

  console.log('Details: 50% off, valid until', validUntil.toISOString());
}

main().catch(console.error).finally(() => prisma.$disconnect());
