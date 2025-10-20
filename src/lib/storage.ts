// Storage layer for user sessions, installations, and settings
// Uses Vercel KV (Redis) in production, in-memory storage for development

let kv: any;
let isKVAvailable = false;

// Try to import Vercel KV, fall back to in-memory storage
try {
  const vercelKV = require('@vercel/kv');
  kv = vercelKV.kv;
  isKVAvailable = !!process.env.KV_REST_API_URL;
} catch (error) {
  console.warn('Vercel KV not available, using in-memory storage');
  isKVAvailable = false;
}

// In-memory storage for development
const memoryStore = new Map<string, any>();
const memorySets = new Map<string, Set<any>>();

// Helper functions to abstract storage
async function set(key: string, value: any): Promise<void> {
  if (isKVAvailable) {
    await kv.set(key, value);
  } else {
    memoryStore.set(key, value);
  }
}

async function get<T = any>(key: string): Promise<T | null> {
  if (isKVAvailable) {
    const result: any = await kv.get(key);
    return result as T | null;
  } else {
    return (memoryStore.get(key) as T) || null;
  }
}

async function del(key: string): Promise<void> {
  if (isKVAvailable) {
    await kv.del(key);
  } else {
    memoryStore.delete(key);
  }
}

async function sadd(key: string, ...members: any[]): Promise<void> {
  if (isKVAvailable) {
    await kv.sadd(key, ...members);
  } else {
    if (!memorySets.has(key)) {
      memorySets.set(key, new Set());
    }
    members.forEach(m => memorySets.get(key)!.add(m));
  }
}

async function smembers(key: string): Promise<any[]> {
  if (isKVAvailable) {
    return await kv.smembers(key);
  } else {
    return Array.from(memorySets.get(key) || []);
  }
}

async function srem(key: string, ...members: any[]): Promise<void> {
  if (isKVAvailable) {
    await kv.srem(key, ...members);
  } else {
    const set = memorySets.get(key);
    if (set) {
      members.forEach(m => set.delete(m));
    }
  }
}

async function incr(key: string): Promise<void> {
  if (isKVAvailable) {
    await kv.incr(key);
  } else {
    const current = (memoryStore.get(key) as number) || 0;
    memoryStore.set(key, current + 1);
  }
}

export interface UserSession {
  userId: number;
  login: string;
  name: string | null;
  email: string | null;
  avatar_url: string;
  accessToken: string;
  createdAt: number;
  updatedAt: number;
}

export interface Installation {
  installationId: number;
  accountId: number;
  accountLogin: string;
  accountType: 'User' | 'Organization';
  repositories: string[]; // repo full names
  createdAt: number;
  updatedAt: number;
}

export interface UserSettings {
  userId: number;
  openaiApiKey?: string; // User can provide their own key
  enabledRepos: string[]; // Specific repos to enable
  disabledRepos: string[]; // Specific repos to disable
  reviewOnOpen: boolean;
  reviewOnUpdate: boolean;
  respondToMentions: boolean;
  updatedAt: number;
}

/**
 * Save user session
 */
export async function saveUserSession(session: UserSession): Promise<void> {
  await set(`user:${session.userId}`, session);
  await set(`user:login:${session.login}`, session.userId);
}

/**
 * Get user session by ID
 */
export async function getUserSession(userId: number): Promise<UserSession | null> {
  return await get(`user:${userId}`);
}

/**
 * Get user session by login
 */
export async function getUserSessionByLogin(login: string): Promise<UserSession | null> {
  const userId = await get<number>(`user:login:${login}`);
  if (!userId) return null;
  return getUserSession(userId);
}

/**
 * Delete user session
 */
export async function deleteUserSession(userId: number): Promise<void> {
  const session = await getUserSession(userId);
  if (session) {
    await del(`user:${userId}`);
    await del(`user:login:${session.login}`);
  }
}

/**
 * Save installation
 */
export async function saveInstallation(installation: Installation): Promise<void> {
  await set(`installation:${installation.installationId}`, installation);
  await sadd(`account:${installation.accountId}:installations`, installation.installationId);
}

/**
 * Get installation by ID
 */
export async function getInstallation(installationId: number): Promise<Installation | null> {
  return await get(`installation:${installationId}`);
}

/**
 * Get all installations for an account
 */
export async function getAccountInstallations(accountId: number): Promise<Installation[]> {
  const installationIds = await smembers(`account:${accountId}:installations`);
  
  if (!installationIds || installationIds.length === 0) {
    return [];
  }
  
  const installations = await Promise.all(
    installationIds.map((id: any) => getInstallation(Number(id)))
  );
  
  return installations.filter(Boolean) as Installation[];
}

/**
 * Delete installation
 */
export async function deleteInstallation(installationId: number): Promise<void> {
  const installation = await getInstallation(installationId);
  if (installation) {
    await del(`installation:${installationId}`);
    await srem(`account:${installation.accountId}:installations`, installationId);
  }
}

/**
 * Save user settings
 */
export async function saveUserSettings(settings: UserSettings): Promise<void> {
  await set(`settings:${settings.userId}`, settings);
}

/**
 * Get user settings
 */
export async function getUserSettings(userId: number): Promise<UserSettings | null> {
  const settings = await get(`settings:${userId}`);
  
  if (!settings) {
    // Return default settings
    return {
      userId,
      enabledRepos: [],
      disabledRepos: [],
      reviewOnOpen: true,
      reviewOnUpdate: true,
      respondToMentions: true,
      updatedAt: Date.now(),
    };
  }
  
  return settings;
}

/**
 * Check if review is enabled for a repository
 */
export async function isRepoEnabled(userId: number, repoFullName: string): Promise<boolean> {
  const settings = await getUserSettings(userId);
  
  if (!settings) return true; // Default to enabled
  
  // If in disabled list, return false
  if (settings.disabledRepos.includes(repoFullName)) {
    return false;
  }
  
  // If enabled list is empty, all repos are enabled
  if (settings.enabledRepos.length === 0) {
    return true;
  }
  
  // Otherwise, check if in enabled list
  return settings.enabledRepos.includes(repoFullName);
}

/**
 * Get statistics
 */
export async function getStats(): Promise<{
  totalUsers: number;
  totalInstallations: number;
  totalReviews: number;
}> {
  const totalReviews = (await get('stats:total_reviews')) || 0;
  
  // Note: Counting users and installations is expensive in Redis
  // For now, we'll return approximate counts
  return {
    totalUsers: 0, // Would need to scan all user: keys
    totalInstallations: 0, // Would need to scan all installation: keys
    totalReviews,
  };
}

/**
 * Increment review count
 */
export async function incrementReviewCount(): Promise<void> {
  await incr('stats:total_reviews');
}
