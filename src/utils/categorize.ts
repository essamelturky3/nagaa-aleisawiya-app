import { BLOG_CONFIG } from '../config/blogConfig';
import { BlogPost, CategoryInfo } from '../types/blog';
import { normalizeArabic } from './arabic';

interface AutoCategoryRule {
  id: string;
  label: string;
  icon: string;
  color: string;
  keywords: string[];
}

const AUTO_CATEGORY_RULES: AutoCategoryRule[] = [
  {
    id: 'sports',
    label: 'رياضة',
    icon: 'football-outline',
    color: '#059669',
    keywords: [
      'كره القدم',
      'هدف',
      'اهداف',
      'هاتريك',
      'مباراه',
      'دوري',
      'بطوله',
      'لاعب',
      'منتخب',
      'نادي',
      'الاهلي',
      'الزمالك',
      'ريال مدريد',
      'برشلونه',
      'ليفربول',
      'kooora',
      'كوووره',
      'كاس',
      'مدرب',
    ],
  },
  {
    id: 'economy',
    label: 'اقتصاد',
    icon: 'trending-up-outline',
    color: '#0284C7',
    keywords: [
      'اقتصاد',
      'اسواق',
      'اسهم',
      'استثمار',
      'دولار',
      'جنيه',
      'ذهب',
      'بنك',
      'تضخم',
      'فائده',
      'نفط',
      'بورصه',
      'تجاره',
      'اسعار',
      'ميزانيه',
      'تمويل',
      'مليار',
      'التحول الاقتصادي',
    ],
  },
  {
    id: 'tech',
    label: 'تكنولوجيا',
    icon: 'hardware-chip-outline',
    color: '#7C3AED',
    keywords: [
      'ذكاء اصطناعي',
      'تقني',
      'تقنيات',
      'تكنولوجيا',
      'ايفون',
      'ابل',
      'سامسونج',
      'جوجل',
      'واتساب',
      'تطبيق',
      'هاتف',
      'شاشات',
      'روبوت',
      'برمجه',
      'امن سيبراني',
      'انترنت',
      'سوني',
      'مايكروسوفت',
      'ميتا',
    ],
  },
  {
    id: 'health',
    label: 'صحة وعلوم',
    icon: 'medkit-outline',
    color: '#DC2626',
    keywords: [
      'علماء',
      'دراسه',
      'بحث علمي',
      'طبي',
      'صحه',
      'مرض',
      'علاج',
      'حقنه',
      'دواء',
      'لقاح',
      'ذاكره',
      'دماغ',
      'قلب',
      'سرطان',
      'فيروس',
      'مستشفي',
      'حكه',
      'جلد',
      'نوم',
      'غذاء',
      'فضاء',
      'ناسا',
    ],
  },
  {
    id: 'arts',
    label: 'فن وثقافة',
    icon: 'film-outline',
    color: '#DB2777',
    keywords: [
      'مسلسل',
      'فيلم',
      'سينما',
      'فنان',
      'فنانه',
      'اغنيه',
      'موسيقي',
      'محمد منير',
      'منير',
      'هاري بوتر',
      'مهرجان',
      'تمثيل',
      'مسرح',
      'روايه',
      'كتاب',
      'مشاهير',
      'حفل',
      'نجوم',
      'عزاء الفنان',
    ],
  },
  {
    id: 'politics',
    label: 'أخبار وسياسة',
    icon: 'globe-outline',
    color: '#EA580C',
    keywords: [
      'روسيا',
      'اوكرانيا',
      'كييف',
      'هدنه',
      'حرب',
      'غاره',
      'غارات',
      'جيش',
      'هجوم',
      'اعتداءات',
      'وزير',
      'رئيس',
      'حكومه',
      'برلمان',
      'سياسه',
      'سياده',
      'الكويت',
      'اليمن',
      'فلسطين',
      'غزه',
      'اسرائيل',
      'ايران',
      'امريكا',
      'ترامب',
      'سوريا',
      'لبنان',
      'السودان',
      'مصر',
      'مدبولي',
    ],
  },
];

const DEFAULT_CATEGORY: Omit<AutoCategoryRule, 'keywords'> = {
  id: 'general',
  label: 'منوعات',
  icon: 'newspaper-outline',
  color: '#0F766E',
};

const LABEL_COLOR_PALETTE = [
  '#0F766E',
  '#0284C7',
  '#7C3AED',
  '#EA580C',
  '#059669',
  '#DB2777',
  '#DC2626',
  '#4F46E5',
];

export function hashColor(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) | 0;
  }
  return LABEL_COLOR_PALETTE[Math.abs(hash) % LABEL_COLOR_PALETTE.length];
}

export function classifyPost(
  title: string,
  contentText: string,
  labels: string[],
): { categoryId: string; categoryLabel: string; isAutoCategory: boolean; color: string; icon: string } {
  // إذا وُجدت Labels حقيقية في بلوجر فهي لها الأولوية المطلقة
  if (labels.length > 0) {
    const primary = labels[0].trim();
    return {
      categoryId: `label:${primary}`,
      categoryLabel: primary,
      isAutoCategory: false,
      color: hashColor(primary),
      icon: 'pricetag-outline',
    };
  }

  if (!BLOG_CONFIG.enableSmartAutoCategories) {
    return {
      categoryId: DEFAULT_CATEGORY.id,
      categoryLabel: DEFAULT_CATEGORY.label,
      isAutoCategory: true,
      color: DEFAULT_CATEGORY.color,
      icon: DEFAULT_CATEGORY.icon,
    };
  }

  const normalizedTitle = normalizeArabic(title);
  const normalizedBody = normalizeArabic(contentText.slice(0, 600));

  let bestRule: AutoCategoryRule | null = null;
  let bestScore = 0;

  for (const rule of AUTO_CATEGORY_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      const nkw = normalizeArabic(kw);
      if (normalizedTitle.includes(nkw)) score += 3;
      else if (normalizedBody.includes(nkw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore >= 2) {
    return {
      categoryId: bestRule.id,
      categoryLabel: bestRule.label,
      isAutoCategory: true,
      color: bestRule.color,
      icon: bestRule.icon,
    };
  }

  return {
    categoryId: DEFAULT_CATEGORY.id,
    categoryLabel: DEFAULT_CATEGORY.label,
    isAutoCategory: true,
    color: DEFAULT_CATEGORY.color,
    icon: DEFAULT_CATEGORY.icon,
  };
}

export function getCategoryMeta(categoryId: string, label: string): { color: string; icon: string } {
  if (categoryId.startsWith('label:')) {
    return { color: hashColor(label), icon: 'pricetag-outline' };
  }
  const found = AUTO_CATEGORY_RULES.find((r) => r.id === categoryId);
  if (found) return { color: found.color, icon: found.icon };
  return { color: DEFAULT_CATEGORY.color, icon: DEFAULT_CATEGORY.icon };
}

export function buildCategories(posts: BlogPost[]): CategoryInfo[] {
  const map = new Map<string, CategoryInfo>();

  for (const post of posts) {
    if (post.labels.length > 0) {
      for (const lbl of post.labels) {
        const id = `label:${lbl}`;
        const existing = map.get(id);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(id, {
            id,
            label: lbl,
            count: 1,
            icon: 'pricetag-outline',
            color: hashColor(lbl),
            latestTitle: post.cleanTitle,
            isAuto: false,
          });
        }
      }
    } else {
      const existing = map.get(post.categoryId);
      if (existing) {
        existing.count += 1;
      } else {
        const meta = getCategoryMeta(post.categoryId, post.categoryLabel);
        map.set(post.categoryId, {
          id: post.categoryId,
          label: post.categoryLabel,
          count: 1,
          icon: meta.icon,
          color: meta.color,
          latestTitle: post.cleanTitle,
          isAuto: post.isAutoCategory,
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}
