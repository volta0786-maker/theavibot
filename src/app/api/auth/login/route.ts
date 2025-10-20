import { NextRequest, NextResponse } from 'next/server';
import { getAuthorizationUrl } from '@/lib/github-app';

/**
 * Initiate GitHub OAuth flow
 */
export async function GET(request: NextRequest) {
  try {
    // Generate random state for CSRF protection
    const state = Math.random().toString(36).substring(7);
    
    // Get authorization URL
    const authUrl = getAuthorizationUrl(state);
    
    // Redirect to GitHub
    return NextResponse.redirect(authUrl);
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate login' },
      { status: 500 }
    );
  }
}
