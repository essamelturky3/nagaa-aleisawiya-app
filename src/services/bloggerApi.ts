import { BLOG_CONFIG } from '../config/blogConfig';
import { BloggerFeedResponse, BlogPost } from '../types/blog';
import { parseBloggerEntry } from '../utils/htmlParser';

export interface FetchPostsResult {
  posts: BlogPost[];
  totalResults: number;
  hasMore: boolean;
}

const DEFAULT_TIMEOUT_MS = 12000;

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * جلب المقالات من Blogger JSON Feed العام (لا يتطلب API Key).
 */
export async function fetchPosts(options?: {
  startIndex?: number;
  maxResults?: number;
  label?: string;
  query?: string;
}): Promise<FetchPostsResult> {
  const startIndex = options?.startIndex ?? 1;
  const maxResults = options?.maxResults ?? BLOG_CONFIG.pageSize;

  let endpoint = `${BLOG_CONFIG.baseUrl}/feeds/posts/default`;
  if (options?.label) {
    endpoint += `/-/${encodeURIComponent(options.label)}`;
  }

  const params = new URLSearchParams({
    alt: 'json',
    'start-index': String(startIndex),
    'max-results': String(maxResults),
  });

  if (options?.query?.trim()) {
    params.set('q', options.query.trim());
  }

  const url = `${endpoint}?${params.toString()}`;
  const data = await fetchJsonWithTimeout<BloggerFeedResponse>(url);

  const entries = data.feed?.entry ?? [];
  const totalResults = Number(data.feed?.openSearch$totalResults?.$t ?? entries.length);
  const posts = entries.map(parseBloggerEntry);

  return {
    posts,
    totalResults: Number.isFinite(totalResults) ? totalResults : posts.length,
    hasMore: startIndex - 1 + posts.length < totalResults,
  };
}

/**
 * جلب أحدث مقال فقط (مفيد لفحص الإشعارات بأقل استهلاك للبيانات).
 */
export async function fetchLatestPost(): Promise<BlogPost | null> {
  const result = await fetchPosts({ startIndex: 1, maxResults: 1 });
  return result.posts[0] ?? null;
}

/**
 * جلب قائمة التصنيفات (Labels) الحقيقية المعرّفة في بلوجر إن وُجدت.
 */
export async function fetchBloggerLabels(): Promise<string[]> {
  const url = `${BLOG_CONFIG.baseUrl}/feeds/posts/summary?alt=json&max-results=0`;
  const data = await fetchJsonWithTimeout<BloggerFeedResponse>(url);
  return (data.feed?.category ?? [])
    .map((c) => c.term?.trim())
    .filter((t): t is string => Boolean(t));
}
