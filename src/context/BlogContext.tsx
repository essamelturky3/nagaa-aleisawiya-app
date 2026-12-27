import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BLOG_CONFIG } from '../config/blogConfig';
import { fetchPosts } from '../services/bloggerApi';
import { checkForNewPostLocally } from '../services/notifications';
import { BlogPost, CategoryInfo } from '../types/blog';
import { buildCategories } from '../utils/categorize';
import { clearPostsCache, loadCachedPosts, saveCachedPosts } from '../utils/storage';

interface BlogContextValue {
  posts: BlogPost[];
  categories: CategoryInfo[];
  totalResults: number;
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  isOfflineCache: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  clearCache: () => Promise<void>;
  getPostById: (id: string) => BlogPost | undefined;
}

const BlogContext = createContext<BlogContextValue | null>(null);

function mergeUniquePosts(existing: BlogPost[], incoming: BlogPost[]): BlogPost[] {
  const map = new Map<string, BlogPost>();
  for (const p of existing) map.set(p.id, p);
  for (const p of incoming) map.set(p.id, p);
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export function BlogProvider({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [isOfflineCache, setIsOfflineCache] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadInitial = useCallback(async () => {
    // اعرض النسخة المحفوظة فوراً إن وُجدت لتسريع الفتح
    const cached = await loadCachedPosts();
    if (mountedRef.current && cached.posts.length > 0) {
      setPosts(cached.posts);
      setTotalResults(cached.total);
      setHasMore(cached.posts.length < cached.total);
      setLoading(false);
    }

    try {
      const result = await fetchPosts({
        startIndex: 1,
        maxResults: BLOG_CONFIG.initialFetchCount,
      });
      if (!mountedRef.current) return;

      setPosts(result.posts);
      setTotalResults(result.totalResults);
      setHasMore(result.hasMore);
      setIsOfflineCache(false);
      setError(null);
      await saveCachedPosts(result.posts, result.totalResults);

      if (result.posts[0]) {
        await checkForNewPostLocally(result.posts[0]);
      }
    } catch {
      if (!mountedRef.current) return;
      if (cached.posts.length > 0) {
        setIsOfflineCache(true);
        setError(null);
      } else {
        setError('تعذّر تحميل الأخبار. تأكد من اتصالك بالإنترنت وحاول مجدداً.');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const result = await fetchPosts({
        startIndex: 1,
        maxResults: Math.max(BLOG_CONFIG.initialFetchCount, posts.length || BLOG_CONFIG.pageSize),
      });
      if (!mountedRef.current) return;
      setPosts(result.posts);
      setTotalResults(result.totalResults);
      setHasMore(result.hasMore);
      setIsOfflineCache(false);
      setError(null);
      await saveCachedPosts(result.posts, result.totalResults);

      if (result.posts[0]) {
        await checkForNewPostLocally(result.posts[0]);
      }
    } catch {
      if (!mountedRef.current) return;
      if (posts.length > 0) {
        setIsOfflineCache(true);
      } else {
        setError('تعذّر تحديث الأخبار. تحقق من الاتصال بالإنترنت.');
      }
    } finally {
      if (mountedRef.current) {
        setRefreshing(false);
      }
    }
  }, [posts.length]);

  const loadMore = useCallback(async () => {
    if (loadingMore || refreshing || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextIndex = posts.length + 1;
      const result = await fetchPosts({
        startIndex: nextIndex,
        maxResults: BLOG_CONFIG.pageSize,
      });
      if (!mountedRef.current) return;
      const merged = mergeUniquePosts(posts, result.posts);
      setPosts(merged);
      setTotalResults(result.totalResults);
      setHasMore(merged.length < result.totalResults && result.posts.length > 0);
      await saveCachedPosts(merged, result.totalResults);
    } catch {
      // احتفظ بالمقالات الحالية عند فشل تحميل المزيد
    } finally {
      if (mountedRef.current) {
        setLoadingMore(false);
      }
    }
  }, [loadingMore, refreshing, hasMore, posts]);

  const clearCache = useCallback(async () => {
    await clearPostsCache();
  }, []);

  const getPostById = useCallback(
    (id: string) => posts.find((p) => p.id === id),
    [posts],
  );

  const categories = useMemo(() => buildCategories(posts), [posts]);

  const value = useMemo(
    () => ({
      posts,
      categories,
      totalResults,
      loading,
      refreshing,
      loadingMore,
      hasMore,
      isOfflineCache,
      error,
      refresh,
      loadMore,
      clearCache,
      getPostById,
    }),
    [
      posts,
      categories,
      totalResults,
      loading,
      refreshing,
      loadingMore,
      hasMore,
      isOfflineCache,
      error,
      refresh,
      loadMore,
      clearCache,
      getPostById,
    ],
  );

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>;
}

export function useBlog(): BlogContextValue {
  const ctx = useContext(BlogContext);
  if (!ctx) throw new Error('useBlog must be used within BlogProvider');
  return ctx;
}
