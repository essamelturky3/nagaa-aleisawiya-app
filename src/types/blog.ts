export interface NewsItem {
  title: string;
  url: string;
  source?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  /** العنوان النظيف بدون اسم المصدر في النهاية */
  cleanTitle: string;
  /** اسم المصدر الرئيسي إن وُجد (مثل BBC أو العربية) */
  source?: string;
  /** رابط التدوينة على مدونة بلوجر */
  blogUrl: string;
  /** رابط المقال الأصلي إن كانت التدوينة خبراً مجمّعاً */
  primaryExternalUrl?: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  /** نص مختصر للعرض في البطاقات */
  excerpt: string;
  /** رابط الصورة المصغرة إن وُجدت */
  imageUrl?: string;
  /** جميع الصور المستخرجة من المحتوى */
  images: string[];
  /** التصنيفات الحقيقية من بلوجر (Labels) */
  labels: string[];
  /** التصنيف المعتمد للعرض (حقيقي من بلوجر أو تلقائي) */
  categoryId: string;
  categoryLabel: string;
  /** True إذا كان التصنيف محسوباً تلقائياً لعدم وجود Labels */
  isAutoCategory: boolean;
  /** قائمة الأخبار والروابط المجمّعة إن كانت التدوينة على شكل <ol>/<ul> */
  digestItems: NewsItem[];
  /** فقرات نصية عادية للمقالات التقليدية */
  paragraphs: string[];
  /** محتوى HTML الأصلي */
  rawHtml: string;
  /** وقت القراءة التقديري بالدقائق */
  readingTimeMinutes: number;
}

export interface CategoryInfo {
  id: string;
  label: string;
  count: number;
  icon: string;
  color: string;
  latestTitle?: string;
  isAuto: boolean;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export interface NotificationSettings {
  enabled: boolean;
  lastSeenPostId: string | null;
  lastCheckedAt: string | null;
}

export interface BloggerFeedResponse {
  feed?: {
    title?: { $t: string };
    subtitle?: { $t: string };
    openSearch$totalResults?: { $t: string };
    category?: Array<{ term: string }>;
    entry?: BloggerRawEntry[];
  };
}

export interface BloggerRawEntry {
  id: { $t: string };
  published: { $t: string };
  updated?: { $t: string };
  title: { $t: string };
  content?: { $t: string };
  summary?: { $t: string };
  author?: Array<{ name?: { $t: string } }>;
  category?: Array<{ term: string }>;
  link?: Array<{ rel: string; href: string; type?: string }>;
  media$thumbnail?: { url: string };
}
