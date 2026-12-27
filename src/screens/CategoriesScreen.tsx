import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../components/EmptyState';
import { Header } from '../components/Header';
import { useBlog } from '../context/BlogContext';
import { useTheme } from '../context/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { RTL_ALIGN_START, RTL_ROW, RTL_TEXT } from '../utils/rtl';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function CategoriesScreen() {
  const navigation = useNavigation<NavProp>();
  const { theme } = useTheme();
  const { categories, posts, loading, refreshing, refresh } = useBlog();

  const hasOnlyAutoCategories = categories.length > 0 && categories.every((c) => c.isAuto);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.headerBg }]}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="التصنيفات" subtitle="تصفّح الأخبار حسب القسم" />

        {loading && posts.length === 0 ? (
          <EmptyState loading title="جارٍ تجهيز الأقسام…" />
        ) : categories.length === 0 ? (
          <EmptyState
            icon="grid-outline"
            title="لا توجد تصنيفات متاحة"
            subtitle="اسحب للأسفل لتحديث المقالات"
            actionLabel="تحديث"
            onAction={refresh}
          />
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor={theme.colors.primary}
                colors={[theme.colors.primary]}
              />
            }
          >
            {hasOnlyAutoCategories ? (
              <View
                style={[
                  styles.infoBox,
                  RTL_ROW,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderColor: theme.isDark ? '#1E4E4A' : '#99F6E4',
                  },
                ]}
              >
                <Ionicons name="sparkles-outline" size={16} color={theme.colors.primary} />
                <Text style={[styles.infoText, RTL_TEXT, { color: theme.colors.textSecondary }]}>
                  تصنيفات ذكية تلقائية بناءً على محتوى الأخبار — وعند إضافة Labels في بلوجر ستظهر هنا مباشرة.
                </Text>
              </View>
            ) : null}

            <View style={[styles.grid, RTL_ROW]}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.82}
                  onPress={() =>
                    navigation.navigate('CategoryPosts', {
                      categoryId: cat.id,
                      categoryLabel: cat.label,
                      color: cat.color,
                    })
                  }
                  style={[
                    styles.card,
                    RTL_ALIGN_START,
                    {
                      backgroundColor: theme.colors.card,
                      borderColor: theme.colors.border,
                    },
                  ]}
                >
                  <View style={[styles.cardTop, RTL_ROW]}>
                    <View
                      style={[
                        styles.iconWrap,
                        { backgroundColor: theme.isDark ? `${cat.color}33` : `${cat.color}18` },
                      ]}
                    >
                      <Ionicons
                        name={cat.icon as keyof typeof Ionicons.glyphMap}
                        size={22}
                        color={theme.isDark ? '#F1F5F9' : cat.color}
                      />
                    </View>
                    <View
                      style={[
                        styles.countBadge,
                        { backgroundColor: theme.colors.surfaceAlt },
                      ]}
                    >
                      <Text style={[styles.countText, { color: theme.colors.textSecondary }]}>
                        {cat.count}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[styles.catLabel, RTL_TEXT, { color: theme.colors.text }]}
                    numberOfLines={1}
                  >
                    {cat.label}
                  </Text>

                  {cat.latestTitle ? (
                    <Text
                      style={[styles.latestTitle, RTL_TEXT, { color: theme.colors.textMuted }]}
                      numberOfLines={2}
                    >
                      {cat.latestTitle}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}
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
  scrollContent: {
    padding: 14,
    paddingBottom: 28,
  },
  infoBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
    alignItems: 'center',
    marginBottom: 14,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 19,
  },
  grid: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  card: {
    width: '48.3%',
    padding: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 142,
    justifyContent: 'space-between',
  },
  cardTop: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
  catLabel: {
    width: '100%',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  latestTitle: {
    width: '100%',
    fontSize: 12,
    lineHeight: 18,
  },
});
