import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getUserSession, getAccountInstallations } from '@/lib/storage';

/**
 * Get current user info and installations
 */
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('user_id')?.value;

    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const session = await getUserSession(Number(userId));

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 401 }
      );
    }

    // Get user's installations
    const installations = await getAccountInstallations(session.userId);

    console.log('📊 Dashboard data for user:', {
      userId: session.userId,
      login: session.login,
      installationCount: installations.length,
      installations: installations.map(i => ({
        id: i.installationId,
        account: i.accountLogin,
        repos: i.repositories.length,
      })),
    });

    return NextResponse.json({
      user: {
        id: session.userId,
        login: session.login,
        name: session.name,
        email: session.email,
        avatar_url: session.avatar_url,
      },
      installations,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
