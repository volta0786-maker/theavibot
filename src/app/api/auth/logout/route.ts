import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

/**
 * Logout user
 */
export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  cookieStore.delete('user_id');

  return NextResponse.redirect(new URL('/', request.url));
}
