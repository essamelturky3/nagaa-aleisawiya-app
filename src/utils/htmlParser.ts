import { BloggerRawEntry, BlogPost, NewsItem } from '../types/blog';
import { estimateReadingTime } from './arabic';
import { classifyPost } from './categorize';

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  laquo: '«',
  raquo: '»',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  copy: '©',
  reg: '®',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
};

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (match, name) => NAMED_ENTITIES[name] ?? match);
}

export function stripHtml(html: string): string {
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const withSpaces = withoutScripts
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withSpaces)
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitTitleAndSource(rawTitle: string): { cleanTitle: string; source?: string } {
  const trimmed = decodeHtmlEntities(rawTitle).replace(/\s+/g, ' ').trim();
  const dashIdx = trimmed.lastIndexOf(' - ');
  if (dashIdx > 8) {
    const candidateSource = trimmed.slice(dashIdx + 3).trim();
    if (candidateSource.length >= 2 && candidateSource.length <= 36) {
      return {
        cleanTitle: trimmed.slice(0, dashIdx).trim(),
        source: candidateSource,
      };
    }
  }
  return { cleanTitle: trimmed };
}

function extractImages(html: string, thumbnailUrl?: string): string[] {
  const urls: string[] = [];
  const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = imgRegex.exec(html)) !== null) {
    const url = decodeHtmlEntities(match[1]).replace(/\/s\d+-c\//, '/s1200/');
    if (url.startsWith('http') && !urls.includes(url)) {
      urls.push(url);
    }
  }
  if (thumbnailUrl) {
    const highRes = thumbnailUrl.replace(/\/s\d+(-c)?\//, '/s800/');
    if (highRes.startsWith('http') && !urls.includes(highRes)) {
      urls.unshift(highRes);
    }
  }
  return urls;
}

function extractDigestItems(html: string): NewsItem[] {
  const items: NewsItem[] = [];
  const seenUrls = new Set<string>();

  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let liMatch: RegExpExecArray | null;

  while ((liMatch = liRegex.exec(html)) !== null) {
    const liHtml = liMatch[1];
    const linkMatch = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i.exec(liHtml);
    if (!linkMatch) continue;

    const url = decodeHtmlEntities(linkMatch[1]).trim();
    const title = stripHtml(linkMatch[2]).replace(/\s+/g, ' ').trim();
    if (!title || !url.startsWith('http')) continue;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    // استخراج اسم المصدر من <font color="...">Source</font> أو النص المتبقي بعد الرابط
    let source: string | undefined;
    const fontMatch = /<font[^>]*>([\s\S]*?)<\/font>/i.exec(liHtml);
    if (fontMatch) {
      const s = stripHtml(fontMatch[1]).trim();
      if (s && s.length <= 48) source = s;
    } else {
      const afterLink = liHtml.slice(linkMatch.index + linkMatch[0].length);
      const s = stripHtml(afterLink).replace(/^[-–•|\s]+/, '').trim();
      if (s && s.length <= 40) source = s;
    }

    items.push({ title, url, source });
  }

  return items;
}

function extractSingleLinkItem(html: string, fallbackTitle: string): NewsItem | null {
  const linkRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null) {
    const url = decodeHtmlEntities(match[1]).trim();
    const text = stripHtml(match[2]).replace(/\s+/g, ' ').trim();
    if (!url.startsWith('http')) continue;
    // تجاهل رابط "عرض المزيد من العناوين ووجهات النظر على أخبار Google"
    if (text.includes('عرض المزيد من العناوين')) continue;
    const fontMatch = /<font[^>]*>([\s\S]*?)<\/font>/i.exec(html);
    const source = fontMatch ? stripHtml(fontMatch[1]).trim() : undefined;
    return { title: text || fallbackTitle, url, source };
  }
  return null;
}

function extractParagraphs(html: string): string[] {
  const cleaned = html
    .replace(/<ol[\s\S]*?<\/ol>/gi, '')
    .replace(/<ul[\s\S]*?<\/ul>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const rawText = stripHtml(cleaned);
  return rawText
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 0 && !line.includes('عرض المزيد من العناوين ووجهات النظر'));
}

export function parseBloggerEntry(entry: BloggerRawEntry): BlogPost {
  const id = entry.id.$t;
  const rawTitle = entry.title?.$t ?? 'بدون عنوان';
  const { cleanTitle, source: titleSource } = splitTitleAndSource(rawTitle);
  const rawHtml = entry.content?.$t ?? entry.summary?.$t ?? '';
  const blogUrl =
    entry.link?.find((l) => l.rel === 'alternate')?.href ?? '';
  const author = entry.author?.[0]?.name?.$t ?? 'نجع العيسوية';
  const publishedAt = entry.published.$t;
  const updatedAt = entry.updated?.$t ?? publishedAt;
  const labels = (entry.category ?? [])
    .map((c) => c.term?.trim())
    .filter((t): t is string => Boolean(t));

  const images = extractImages(rawHtml, entry.media$thumbnail?.url);
  const digestItems = extractDigestItems(rawHtml);

  let primaryExternalUrl: string | undefined;
  let source = titleSource;

  if (digestItems.length > 0) {
    primaryExternalUrl = digestItems[0].url;
    source = source ?? digestItems[0].source;
  } else {
    const single = extractSingleLinkItem(rawHtml, cleanTitle);
    if (single) {
      primaryExternalUrl = single.url;
      source = source ?? single.source;
      digestItems.push(single);
    }
  }

  const paragraphs = digestItems.length > 1 ? [] : extractParagraphs(rawHtml);
  const combinedText = [
    ...digestItems.map((i) => i.title),
    ...paragraphs,
  ].join(' ');

  let excerpt = '';
  if (digestItems.length > 1) {
    const secondTitle = digestItems[1]?.title;
    excerpt = secondTitle
      ? `تغطية مجمّعة تشمل: ${secondTitle}`
      : `تغطية مجمّعة من ${digestItems.length} مصادر إخبارية`;
  } else if (paragraphs.length > 0) {
    const firstNonDup = paragraphs.find((p) => !p.includes(cleanTitle.slice(0, 20))) ?? paragraphs[0];
    excerpt = firstNonDup.length > 140 ? `${firstNonDup.slice(0, 140).trim()}…` : firstNonDup;
  } else if (source) {
    excerpt = `خبر من ${source} — اضغط لعرض التفاصيل وقراءة المقال الكامل.`;
  }

  const classification = classifyPost(rawTitle, combinedText, labels);

  return {
    id,
    title: rawTitle,
    cleanTitle,
    source,
    blogUrl,
    primaryExternalUrl,
    author,
    publishedAt,
    updatedAt,
    excerpt,
    imageUrl: images[0],
    images,
    labels,
    categoryId: classification.categoryId,
    categoryLabel: classification.categoryLabel,
    isAutoCategory: classification.isAutoCategory,
    digestItems,
    paragraphs,
    rawHtml,
    readingTimeMinutes: estimateReadingTime(combinedText || rawTitle),
  };
}
