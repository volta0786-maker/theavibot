import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForToken, getUserInfo } from '@/lib/github-app';
import { saveUserSession } from '@/lib/storage';
import { cookies } from 'next/headers';

/**
 * GitHub OAuth callback handler
 * Handles the redirect after user authorizes the app
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const error = searchParams.get('error');

    // Handle OAuth errors
    if (error) {
      return NextResponse.redirect(
        new URL(`/?error=${encodeURIComponent(error)}`, request.url)
      );
    }

    // Validate code
    if (!code) {
      return NextResponse.redirect(
        new URL('/?error=missing_code', request.url)
      );
    }

    // Exchange code for access token
    const { accessToken } = await exchangeCodeForToken(code);

    // Get user info
    const userInfo = await getUserInfo(accessToken);

    console.log('🔐 User logged in:', {
      id: userInfo.id,
      login: userInfo.login,
    });

    // Save user session
    const session = {
      userId: userInfo.id,
      login: userInfo.login,
      name: userInfo.name,
      email: userInfo.email,
      avatar_url: userInfo.avatar_url,
      accessToken,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    await saveUserSession(session);
    
    console.log('✅ Session saved for user:', userInfo.id);

    // Set session cookie
    const cookieStore = await cookies();
    cookieStore.set('user_id', userInfo.id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    // Redirect to dashboard
    return NextResponse.redirect(new URL('/dashboard', request.url));
  } catch (error) {
    console.error('OAuth callback error:', error);
    return NextResponse.redirect(
      new URL(
        `/?error=${encodeURIComponent(error instanceof Error ? error.message : 'auth_failed')}`,
        request.url
      )
    );
  }
}
