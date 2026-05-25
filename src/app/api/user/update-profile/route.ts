import { auth } from '@/lib/auth';
import prisma from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { username, cvUrl } = await request.json();

    if (!username || username.length < 3) {
      return NextResponse.json(
        { error: 'Invalid username' },
        { status: 400 }
      );
    }

    // Check if username is already taken (different user)
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser && existingUser.id !== session.user.id) {
      return NextResponse.json(
        { error: 'Username already taken' },
        { status: 400 }
      );
    }

    // Update user username
    await prisma.user.update({
      where: { id: session.user.id },
      data: { username },
    });

    // Update profile with CV URL
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
          cvUrl: cvUrl || null,
        },
      });
    } else {
      profile = await prisma.profile.update({
        where: { userId: session.user.id },
        data: { cvUrl: cvUrl || profile.cvUrl },
      });
    }

    return NextResponse.json({
      success: true,
      username,
      cvUrl: profile.cvUrl,
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
