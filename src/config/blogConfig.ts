export interface SocialLink {
  id: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x' | 'website';
  label: string;
  url: string;
}

export const BLOG_CONFIG = {
  /** اسم التطبيق الذي يظهر في الشريط العلوي */
  appName: 'نجع العيسوية',
  /** وصف قصير يظهر أسفل الاسم */
  tagline: 'أخبار وتغطيات على مدار الساعة',
  /** رابط مدونة بلوجر الأساسي (بدون شرطة مائلة في النهاية) */
  baseUrl: 'https://nagaa-aleisawiya.blogspot.com',
  /** عدد المقالات في كل صفحة عند التحميل */
  pageSize: 15,
  /** الحد الأقصى للمقالات التي تُجلب للفهرسة والتصنيف المحلي */
  initialFetchCount: 50,
  /** تفعيل التصنيف التلقائي بالذكاء النصي إذا لم توجد Labels في بلوجر */
  enableSmartAutoCategories: true,
  /**
   * مدة التحقق الدوري من المقالات الجديدة في الخلفية (بالدقائق).
   * Android يفرض حدّاً أدنى عملياً قريباً من 15 دقيقة.
   */
  backgroundCheckIntervalMinutes: 15,
  /** روابط التواصل الاجتماعي المستخرجة من المدونة */
  socialLinks: [
    {
      id: 'facebook',
      label: 'فيسبوك',
      url: 'https://www.facebook.com/profile.php?id=100069393019694',
    },
    {
      id: 'instagram',
      label: 'إنستغرام',
      url: 'https://www.instagram.com/aleisawiya',
    },
    {
      id: 'tiktok',
      label: 'تيك توك',
      url: 'https://www.tiktok.com/@aleisawiya?_r=1&_t=ZS-92lOL0d6hOM',
    },
  ] as SocialLink[],
  /** إصدار التطبيق المعروض في الإعدادات */
  version: '1.0.0',
  /** معرّف مشروع EAS للإشعارات السحابية البعيدة (أضفه عند إعداد EAS Build) */
  easProjectId: '',
} as const;
