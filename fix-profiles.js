const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ where: { profile: null } });
  console.log('Found', users.length, 'users without profile');
  for (const u of users) {
    await prisma.profile.create({
      data: {
        userId: u.id,
        avatarUrl: u.image || 'https://twinly.me/avatars/default.png',
        bio: '',
        headline: '',
        isPublic: true
      }
    });
    console.log('Created profile for', u.username);
    
    // While we are here, let's clean up usernames with dots or dashes if they are default
    if (u.username.includes('.') || u.username.includes('-')) {
        const cleanName = u.username.replace(/[^a-z0-9]/gi, '');
        try {
            await prisma.user.update({
                where: { id: u.id },
                data: { username: cleanName }
            });
            console.log('Cleaned username to', cleanName);
        } catch (e) {
            console.log('Could not clean username (maybe taken):', cleanName);
        }
    }
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
