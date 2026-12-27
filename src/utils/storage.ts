import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlogPost, NotificationSettings, ThemePreference } from '../types/blog';

const KEYS = {
  POSTS_CACHE: '@nagaa_posts_cache_v1',
  POSTS_TOTAL: '@nagaa_posts_total_v1',
  THEME_PREF: '@nagaa_theme_pref_v1',
  RECENT_SEARCHES: '@nagaa_recent_searches_v1',
  NOTIF_SETTINGS: '@nagaa_notif_settings_v1',
} as const;

export async function saveCachedPosts(posts: BlogPost[], total: number): Promise<void> {
  try {
    await AsyncStorage.multiSet([
      [KEYS.POSTS_CACHE, JSON.stringify(posts)],
      [KEYS.POSTS_TOTAL, String(total)],
    ]);
  } catch {
    // تجاهل أخطاء التخزين المؤقت حتى لا تؤثر على تجربة القراءة
  }
}

export async function loadCachedPosts(): Promise<{ posts: BlogPost[]; total: number }> {
  try {
    const [[, rawPosts], [, rawTotal]] = await AsyncStorage.multiGet([
      KEYS.POSTS_CACHE,
      KEYS.POSTS_TOTAL,
    ]);
    if (!rawPosts) return { posts: [], total: 0 };
    const posts = JSON.parse(rawPosts) as BlogPost[];
    const total = Number(rawTotal ?? posts.length);
    return { posts: Array.isArray(posts) ? posts : [], total: Number.isFinite(total) ? total : 0 };
  } catch {
    return { posts: [], total: 0 };
  }
}

export async function clearPostsCache(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.POSTS_CACHE, KEYS.POSTS_TOTAL]);
}

export async function saveThemePreference(pref: ThemePreference): Promise<void> {
  await AsyncStorage.setItem(KEYS.THEME_PREF, pref);
}

export async function loadThemePreference(): Promise<ThemePreference> {
  try {
    const value = await AsyncStorage.getItem(KEYS.THEME_PREF);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
    return 'system';
  } catch {
    return 'system';
  }
}

export async function loadRecentSearches(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.RECENT_SEARCHES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function saveRecentSearches(items: string[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.RECENT_SEARCHES, JSON.stringify(items.slice(0, 8)));
}

export async function loadNotificationSettings(): Promise<NotificationSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.NOTIF_SETTINGS);
    if (!raw) {
      return { enabled: true, lastSeenPostId: null, lastCheckedAt: null };
    }
    const parsed = JSON.parse(raw) as Partial<NotificationSettings>;
    return {
      enabled: parsed.enabled ?? true,
      lastSeenPostId: parsed.lastSeenPostId ?? null,
      lastCheckedAt: parsed.lastCheckedAt ?? null,
    };
  } catch {
    return { enabled: true, lastSeenPostId: null, lastCheckedAt: null };
  }
}

export async function saveNotificationSettings(settings: NotificationSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.NOTIF_SETTINGS, JSON.stringify(settings));
}
