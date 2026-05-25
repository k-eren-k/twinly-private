const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const profiles = await prisma.profile.findMany({
    where: {
      avatarUrl: {
        contains: 'http://localhost'
      }
    }
  });

  console.log(`Found ${profiles.length} profiles with localhost avatar URLs`);

  for (const p of profiles) {
    if (p.avatarUrl) {
      const newUrl = p.avatarUrl.replace(/https?:\/\/localhost:\d+/g, '');
      console.log(`Updating ${p.id}: ${p.avatarUrl} -> ${newUrl}`);
      await prisma.profile.update({
        where: { id: p.id },
        data: { avatarUrl: newUrl }
      });
    }
  }

  // Also fix settings
  const settings = await prisma.settings.findMany({
    where: {
      OR: [
        { logo1Url: { contains: 'http://localhost' } },
        { logo2Url: { contains: 'http://localhost' } },
        { logo3Url: { contains: 'http://localhost' } },
        { ogImage: { contains: 'http://localhost' } },
        { twitterImage: { contains: 'http://localhost' } }
      ]
    }
  });

  for (const s of settings) {
    await prisma.settings.update({
      where: { id: s.id },
      data: {
        logo1Url: s.logo1Url.replace(/https?:\/\/localhost:\d+/g, ''),
        logo2Url: s.logo2Url ? s.logo2Url.replace(/https?:\/\/localhost:\d+/g, '') : null,
        logo3Url: s.logo3Url ? s.logo3Url.replace(/https?:\/\/localhost:\d+/g, '') : null,
        ogImage: s.ogImage.replace(/https?:\/\/localhost:\d+/g, ''),
        twitterImage: s.twitterImage.replace(/https?:\/\/localhost:\d+/g, '')
      }
    });
  }

  console.log('Fixed DB URLs.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
