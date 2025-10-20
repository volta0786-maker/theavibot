import { App } from '@octokit/app';
import { Octokit } from '@octokit/rest';

// GitHub App configuration
const APP_ID = process.env.GITHUB_APP_ID!;
const PRIVATE_KEY = process.env.GITHUB_PRIVATE_KEY?.replace(/\\n/g, '\n')!;
const CLIENT_ID = process.env.GITHUB_CLIENT_ID!;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET!;

let app: App | null = null;

/**
 * Get or create GitHub App instance
 */
function getApp(): App {
  if (!app && APP_ID && PRIVATE_KEY) {
    app = new App({
      appId: APP_ID,
      privateKey: PRIVATE_KEY,
    });
  }
  
  if (!app) {
    throw new Error('GitHub App not configured');
  }
  
  return app;
}

/**
 * Get an authenticated Octokit instance for a specific installation
 */
export async function getInstallationOctokit(installationId: number): Promise<Octokit> {
  const githubApp = getApp();
  
  const octokit = await githubApp.getInstallationOctokit(installationId);
  
  return octokit as unknown as Octokit;
}

/**
 * Exchange OAuth code for access token
 */
export async function exchangeCodeForToken(code: string): Promise<{
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}> {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code,
    }),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(`OAuth error: ${data.error_description || data.error}`);
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresIn: data.expires_in,
  };
}

/**
 * Get user info from GitHub
 */
export async function getUserInfo(accessToken: string): Promise<{
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string;
}> {
  const octokit = new Octokit({ auth: accessToken });
  const { data } = await octokit.users.getAuthenticated();
  
  return {
    id: data.id,
    login: data.login,
    name: data.name,
    email: data.email,
    avatar_url: data.avatar_url,
  };
}

/**
 * Get user's installations
 */
export async function getUserInstallations(accessToken: string): Promise<any[]> {
  const response = await fetch('https://api.github.com/user/installations', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github.v3+json',
    },
  });

  const data = await response.json();
  return data.installations || [];
}

/**
 * Check if GitHub App is properly configured
 */
export function isAppConfigured(): boolean {
  return !!(APP_ID && PRIVATE_KEY && CLIENT_ID && CLIENT_SECRET);
}

/**
 * Get GitHub App installation URL
 */
export function getInstallationUrl(): string {
  if (!CLIENT_ID) {
    throw new Error('GitHub App not configured');
  }
  
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const redirectUri = `${baseUrl}/api/auth/callback`;
  
  return `https://github.com/apps/${process.env.GITHUB_APP_SLUG || 'ai-pr-reviewer'}/installations/new`;
}

/**
 * Get OAuth authorization URL
 */
export function getAuthorizationUrl(state?: string): string {
  if (!CLIENT_ID) {
    throw new Error('GitHub App not configured');
  }
  
  // Use environment variable or fallback to localhost for development
  let baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  
  // Force production URL if not in development
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    baseUrl = `${window.location.protocol}//${window.location.host}`;
  }
  
  // Ensure no trailing slash
  baseUrl = baseUrl.replace(/\/$/, '');
  
  const redirectUri = `${baseUrl}/api/auth/callback`;
  
  // Debug logging
  console.log('🔍 OAuth Debug:');
  console.log('  NEXT_PUBLIC_APP_URL:', process.env.NEXT_PUBLIC_APP_URL);
  console.log('  baseUrl:', baseUrl);
  console.log('  redirectUri:', redirectUri);
  
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: redirectUri,
    scope: 'user:email',
  });
  
  if (state) {
    params.append('state', state);
  }
  
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}
