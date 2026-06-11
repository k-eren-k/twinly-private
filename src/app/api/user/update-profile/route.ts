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

    const { username, cvUrl, avatarUrl, gender } = await request.json();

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

    // Update user username and image if avatarUrl is provided
    await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        username,
        ...(avatarUrl && { image: avatarUrl })
      },
    });

    // Update profile with CV URL, gender, and avatarUrl
    let profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId: session.user.id,
          cvUrl: cvUrl || null,
          gender: gender || null,
          avatarUrl: avatarUrl || null,
        },
      });
    } else {
      profile = await prisma.profile.update({
        where: { userId: session.user.id },
        data: { 
          cvUrl: cvUrl || profile.cvUrl,
          gender: gender || profile.gender,
          avatarUrl: avatarUrl || profile.avatarUrl,
        },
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
