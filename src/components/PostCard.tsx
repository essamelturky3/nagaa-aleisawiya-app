import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { BlogPost } from '../types/blog';
import { formatRelativeTime } from '../utils/arabic';
import { getCategoryMeta } from '../utils/categorize';
import { RTL_ALIGN_START, RTL_ROW, RTL_TEXT } from '../utils/rtl';
import { SourceBadge } from './SourceBadge';

interface PostCardProps {
  post: BlogPost;
  featured?: boolean;
  onPress: (post: BlogPost) => void;
}

export function PostCard({ post, featured = false, onPress }: PostCardProps) {
  const { theme } = useTheme();
  const catMeta = getCategoryMeta(post.categoryId, post.categoryLabel);
  const relativeTime = formatRelativeTime(post.publishedAt);
  const sourceCount = post.digestItems.length;

  if (featured) {
    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => onPress(post)}
        style={[
          styles.heroCard,
          {
            backgroundColor: theme.isDark ? '#102A2C' : '#0F3D3A',
            borderColor: theme.isDark ? '#1F4D4E' : '#0B302E',
          },
        ]}
      >
        {post.imageUrl ? (
          <Image source={{ uri: post.imageUrl }} style={styles.heroImage} resizeMode="cover" />
        ) : null}

        <View style={styles.heroBody}>
          <View style={[styles.metaRow, RTL_ROW]}>
            <View style={[styles.heroCatBadge, { backgroundColor: catMeta.color }]}>
              <Ionicons name={catMeta.icon as keyof typeof Ionicons.glyphMap} size={12} color="#FFFFFF" />
              <Text style={styles.heroCatText}>{post.categoryLabel}</Text>
            </View>
            <View style={[styles.latestTag]}>
              <Text style={styles.latestTagText}>أحدث خبر</Text>
            </View>
          </View>

          <Text style={[styles.heroTitle, RTL_TEXT]} numberOfLines={3}>
            {post.cleanTitle}
          </Text>

          {post.excerpt ? (
            <Text style={[styles.heroExcerpt, RTL_TEXT]} numberOfLines={2}>
              {post.excerpt}
            </Text>
          ) : null}

          <View style={[styles.heroFooter, RTL_ROW]}>
            <View style={[styles.footerLeft, RTL_ROW]}>
              {post.source ? <SourceBadge source={post.source} inverted compact /> : null}
              {sourceCount > 1 ? (
                <View style={styles.countPillLight}>
                  <Ionicons name="layers-outline" size={11} color="#E2E8F0" />
                  <Text style={styles.countPillLightText}>{sourceCount} مصادر</Text>
                </View>
              ) : null}
            </View>
            <View style={[styles.timeGroup, RTL_ROW]}>
              <Ionicons name="time-outline" size={12} color="#CCFBF1" />
              <Text style={styles.heroTime}>{relativeTime}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={() => onPress(post)}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          shadowColor: theme.colors.shadow,
        },
      ]}
    >
      <View style={[styles.cardAccentBar, { backgroundColor: catMeta.color }]} />

      <View style={[styles.cardInner, RTL_ROW]}>
        <View style={[styles.cardContent, RTL_ALIGN_START]}>
          <View style={[styles.topMeta, RTL_ROW]}>
            <View
              style={[
                styles.catBadge,
                {
                  backgroundColor: theme.isDark ? `${catMeta.color}30` : `${catMeta.color}14`,
                },
              ]}
            >
              <Text style={[styles.catBadgeText, { color: theme.isDark ? '#F1F5F9' : catMeta.color }]}>
                {post.categoryLabel}
              </Text>
            </View>

            <View style={[styles.timeGroup, RTL_ROW]}>
              <Ionicons name="time-outline" size={12} color={theme.colors.textMuted} />
              <Text style={[styles.timeText, { color: theme.colors.textMuted }]}>
                {relativeTime}
              </Text>
            </View>
          </View>

          <Text style={[styles.cardTitle, RTL_TEXT, { color: theme.colors.text }]} numberOfLines={3}>
            {post.cleanTitle}
          </Text>

          {post.excerpt ? (
            <Text
              style={[styles.cardExcerpt, RTL_TEXT, { color: theme.colors.textMuted }]}
              numberOfLines={2}
            >
              {post.excerpt}
            </Text>
          ) : null}

          <View style={[styles.cardFooter, RTL_ROW]}>
            <View style={[styles.footerLeft, RTL_ROW]}>
              {post.source ? <SourceBadge source={post.source} compact /> : null}
              {sourceCount > 1 ? (
                <View
                  style={[
                    styles.countPill,
                    { backgroundColor: theme.colors.surfaceAlt },
                  ]}
                >
                  <Ionicons name="layers-outline" size={11} color={theme.colors.textMuted} />
                  <Text style={[styles.countPillText, { color: theme.colors.textSecondary }]}>
                    {sourceCount} مصادر
                  </Text>
                </View>
              ) : null}
            </View>

            <Ionicons name="chevron-back-outline" size={16} color={theme.colors.textMuted} />
          </View>
        </View>

        {post.imageUrl ? (
          <Image
            source={{ uri: post.imageUrl }}
            style={[styles.thumb, { backgroundColor: theme.colors.surfaceAlt }]}
            resizeMode="cover"
          />
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    marginHorizontal: 14,
    marginTop: 6,
    marginBottom: 12,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  heroImage: {
    width: '100%',
    height: 170,
  },
  heroBody: {
    padding: 18,
  },
  metaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heroCatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  heroCatText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  latestTag: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  latestTagText: {
    color: '#CCFBF1',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 30,
    marginBottom: 8,
  },
  heroExcerpt: {
    color: '#D1FAE5',
    fontSize: 13.5,
    lineHeight: 21,
    opacity: 0.9,
    marginBottom: 14,
  },
  heroFooter: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroTime: {
    color: '#CCFBF1',
    fontSize: 12,
    fontWeight: '600',
  },
  countPillLight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  countPillLightText: {
    color: '#F1F5F9',
    fontSize: 11,
    fontWeight: '600',
  },

  card: {
    marginHorizontal: 14,
    marginBottom: 10,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    elevation: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardAccentBar: {
    height: 3,
    width: '100%',
    opacity: 0.85,
  },
  cardInner: {
    padding: 14,
    gap: 12,
    alignItems: 'flex-start',
  },
  cardContent: {
    flex: 1,
    width: '100%',
  },
  topMeta: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  catBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  timeGroup: {
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 11.5,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 25,
    marginBottom: 6,
    width: '100%',
  },
  cardExcerpt: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 10,
    width: '100%',
  },
  cardFooter: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  footerLeft: {
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  countPillText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  thumb: {
    width: 84,
    height: 84,
    borderRadius: 10,
  },
});
