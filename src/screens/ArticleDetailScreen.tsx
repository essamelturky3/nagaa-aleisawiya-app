import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as WebBrowser from 'expo-web-browser';
import React, { useMemo } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PostCard } from '../components/PostCard';
import { SourceBadge } from '../components/SourceBadge';
import { BLOG_CONFIG } from '../config/blogConfig';
import { useBlog } from '../context/BlogContext';
import { useTheme } from '../context/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { formatArabicDateTime, formatRelativeTime } from '../utils/arabic';
import { getCategoryMeta } from '../utils/categorize';
import { RTL_ALIGN_START, RTL_ROW, RTL_TEXT } from '../utils/rtl';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
type RouteType = RouteProp<RootStackParamList, 'ArticleDetail'>;

export function ArticleDetailScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteType>();
  const { post } = route.params;
  const { theme } = useTheme();
  const { posts } = useBlog();

  const catMeta = getCategoryMeta(post.categoryId, post.categoryLabel);

  const relatedPosts = useMemo(() => {
    return posts
      .filter((p) => p.id !== post.id && p.categoryId === post.categoryId)
      .slice(0, 4);
  }, [posts, post.id, post.categoryId]);

  const openUrl = async (url?: string) => {
    if (!url) return;
    try {
      await WebBrowser.openBrowserAsync(url, {
        toolbarColor: theme.colors.headerBg,
        controlsColor: theme.colors.primary,
        showTitle: true,
        enableBarCollapsing: true,
      });
    } catch {
      Alert.alert('خطأ', 'تعذّر فتح الرابط في المتصفح.');
    }
  };

  const handleShare = async () => {
    const shareUrl = post.blogUrl || post.primaryExternalUrl || BLOG_CONFIG.baseUrl;
    try {
      await Share.share({
        message: `${post.cleanTitle}\n\nاقرأ المزيد على ${BLOG_CONFIG.appName}:\n${shareUrl}`,
        url: shareUrl,
      });
    } catch {
      // تجاهل إلغاء المشاركة
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.headerBg }]}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* شريط علوي */}
        <View
          style={[
            styles.topBar,
            RTL_ROW,
            {
              backgroundColor: theme.colors.headerBg,
              borderBottomColor: theme.colors.border,
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.iconBtn, { backgroundColor: theme.colors.surfaceAlt }]}
            accessibilityLabel="رجوع"
          >
            <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
          </TouchableOpacity>

          <Text style={[styles.topTitle, { color: theme.colors.textSecondary }]} numberOfLines={1}>
            تفاصيل الخبر
          </Text>

          <View style={[styles.topActions, RTL_ROW]}>
            <TouchableOpacity
              onPress={handleShare}
              style={[styles.iconBtn, { backgroundColor: theme.colors.surfaceAlt }]}
              accessibilityLabel="مشاركة الخبر"
            >
              <Ionicons name="share-social-outline" size={19} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* البطاقة الرئيسية للعنوان والبيانات */}
          <View
            style={[
              styles.articleCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {post.imageUrl ? (
              <Image
                source={{ uri: post.imageUrl }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.coverAccent, { backgroundColor: catMeta.color }]} />
            )}

            <View style={styles.articleBody}>
              <View style={[styles.metaRow, RTL_ROW]}>
                <View
                  style={[
                    styles.catBadge,
                    { backgroundColor: theme.isDark ? `${catMeta.color}33` : `${catMeta.color}18` },
                  ]}
                >
                  <Ionicons
                    name={catMeta.icon as keyof typeof Ionicons.glyphMap}
                    size={13}
                    color={theme.isDark ? '#F1F5F9' : catMeta.color}
                  />
                  <Text style={[styles.catText, { color: theme.isDark ? '#F1F5F9' : catMeta.color }]}>
                    {post.categoryLabel}
                  </Text>
                </View>

                {post.source ? <SourceBadge source={post.source} /> : null}
              </View>

              <Text style={[styles.title, RTL_TEXT, { color: theme.colors.text }]}>
                {post.cleanTitle}
              </Text>

              <View style={[styles.authorDateRow, RTL_ROW]}>
                <View style={[styles.infoItem, RTL_ROW]}>
                  <Ionicons name="person-circle-outline" size={15} color={theme.colors.textMuted} />
                  <Text style={[styles.infoText, { color: theme.colors.textMuted }]}>
                    {post.author}
                  </Text>
                </View>
                <View style={[styles.infoItem, RTL_ROW]}>
                  <Ionicons name="calendar-outline" size={14} color={theme.colors.textMuted} />
                  <Text style={[styles.infoText, { color: theme.colors.textMuted }]}>
                    {formatArabicDateTime(post.publishedAt)}
                  </Text>
                </View>
              </View>

              <Text style={[styles.relativeHint, RTL_TEXT, { color: theme.colors.primary }]}>
                نُشر {formatRelativeTime(post.publishedAt)}
              </Text>

              {/* فقرات المقال العادي إن وُجدت */}
              {post.paragraphs.length > 0 ? (
                <View style={styles.paragraphsWrap}>
                  {post.paragraphs.map((para, idx) => (
                    <Text
                      key={idx}
                      style={[styles.paragraph, RTL_TEXT, { color: theme.colors.textSecondary }]}
                    >
                      {para}
                    </Text>
                  ))}
                </View>
              ) : null}

              {/* صور إضافية إن وُجدت داخل المقال */}
              {post.images.slice(1).map((imgUrl, idx) => (
                <Image
                  key={idx}
                  source={{ uri: imgUrl }}
                  style={styles.inlineImage}
                  resizeMode="cover"
                />
              ))}

              {/* زر القراءة من المصدر الرئيسي */}
              {post.primaryExternalUrl ? (
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => openUrl(post.primaryExternalUrl)}
                  style={[styles.primaryBtn, RTL_ROW, { backgroundColor: theme.colors.primary }]}
                >
                  <Ionicons name="open-outline" size={18} color={theme.colors.primaryText} />
                  <Text style={[styles.primaryBtnText, { color: theme.colors.primaryText }]}>
                    {post.source
                      ? `اقرأ المقال الكامل على ${post.source}`
                      : 'قراءة المقال الكامل من المصدر'}
                  </Text>
                </TouchableOpacity>
              ) : null}

              {/* زر فتح التدوينة على بلوجر ومشاركة */}
              <View style={[styles.secondaryActions, RTL_ROW]}>
                {post.blogUrl ? (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => openUrl(post.blogUrl)}
                    style={[
                      styles.secondaryBtn,
                      RTL_ROW,
                      {
                        backgroundColor: theme.colors.surfaceAlt,
                        borderColor: theme.colors.border,
                      },
                    ]}
                  >
                    <Ionicons name="globe-outline" size={16} color={theme.colors.textSecondary} />
                    <Text style={[styles.secondaryBtnText, { color: theme.colors.textSecondary }]}>
                      عرض على المدونة
                    </Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleShare}
                  style={[
                    styles.secondaryBtn,
                    RTL_ROW,
                    {
                      backgroundColor: theme.colors.surfaceAlt,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <Ionicons name="share-outline" size={16} color={theme.colors.textSecondary} />
                  <Text style={[styles.secondaryBtnText, { color: theme.colors.textSecondary }]}>
                    مشاركة الخبر
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* قائمة التغطيات والمصادر الأخرى لنفس الخبر */}
          {post.digestItems.length > 1 ? (
            <View style={styles.sectionBlock}>
              <View style={[styles.sectionHeader, RTL_ROW]}>
                <Ionicons name="layers-outline" size={18} color={theme.colors.primary} />
                <Text style={[styles.sectionTitle, RTL_TEXT, { color: theme.colors.text }]}>
                  تغطيات ومصادر ذات صلة ({post.digestItems.length})
                </Text>
              </View>

              <View
                style={[
                  styles.digestCard,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                {post.digestItems.map((item, idx) => (
                  <TouchableOpacity
                    key={`${item.url}-${idx}`}
                    activeOpacity={0.78}
                    onPress={() => openUrl(item.url)}
                    style={[
                      styles.digestRow,
                      RTL_ROW,
                      idx < post.digestItems.length - 1
                        ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border }
                        : null,
                    ]}
                  >
                    <View style={[styles.digestNumber, { backgroundColor: theme.colors.surfaceAlt }]}>
                      <Text style={[styles.digestNumText, { color: theme.colors.primary }]}>
                        {idx + 1}
                      </Text>
                    </View>
                    <View style={[styles.digestContent, RTL_ALIGN_START]}>
                      <Text style={[styles.digestTitle, RTL_TEXT, { color: theme.colors.text }]}>
                        {item.title}
                      </Text>
                      {item.source ? (
                        <View style={styles.digestSource}>
                          <SourceBadge source={item.source} compact />
                        </View>
                      ) : null}
                    </View>
                    <Ionicons name="open-outline" size={16} color={theme.colors.textMuted} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}

          {/* أخبار قد تهمك */}
          {relatedPosts.length > 0 ? (
            <View style={styles.relatedBlock}>
              <Text
                style={[
                  styles.relatedHeading,
                  RTL_TEXT,
                  { color: theme.colors.text },
                ]}
              >
                أخبار أخرى في «{post.categoryLabel}»
              </Text>
              {relatedPosts.map((rp) => (
                <PostCard
                  key={rp.id}
                  post={rp}
                  onPress={(next) => navigation.push('ArticleDetail', { post: next })}
                />
              ))}
            </View>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  topTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  topActions: {
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  articleCard: {
    margin: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  coverImage: {
    width: '100%',
    height: 210,
  },
  coverAccent: {
    height: 5,
    width: '100%',
  },
  articleBody: {
    padding: 18,
  },
  metaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 8,
  },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  catText: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 33,
    marginBottom: 12,
  },
  authorDateRow: {
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'center',
    marginBottom: 6,
  },
  infoItem: {
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
  },
  relativeHint: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 14,
  },
  paragraphsWrap: {
    gap: 12,
    marginBottom: 16,
  },
  paragraph: {
    fontSize: 15.5,
    lineHeight: 27,
  },
  inlineImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  primaryBtn: {
    marginTop: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryActions: {
    marginTop: 10,
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionBlock: {
    paddingHorizontal: 14,
    marginTop: 4,
    marginBottom: 14,
  },
  sectionHeader: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  digestCard: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  digestRow: {
    padding: 14,
    alignItems: 'center',
    gap: 12,
  },
  digestNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digestNumText: {
    fontSize: 13,
    fontWeight: '800',
  },
  digestContent: {
    flex: 1,
    gap: 6,
  },
  digestTitle: {
    width: '100%',
    fontSize: 14.5,
    fontWeight: '700',
    lineHeight: 22,
  },
  digestSource: {},
  relatedBlock: {
    marginTop: 6,
  },
  relatedHeading: {
    paddingHorizontal: 16,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: '800',
  },
});
