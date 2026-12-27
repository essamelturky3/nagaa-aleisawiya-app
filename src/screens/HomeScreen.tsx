import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryChips } from '../components/CategoryChips';
import { EmptyState } from '../components/EmptyState';
import { Header } from '../components/Header';
import { LoadingFooter } from '../components/LoadingFooter';
import { PostCard } from '../components/PostCard';
import { useBlog } from '../context/BlogContext';
import { useTheme } from '../context/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { BlogPost } from '../types/blog';
import { RTL_ROW, RTL_TEXT } from '../utils/rtl';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const { theme } = useTheme();
  const {
    posts,
    categories,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    isOfflineCache,
    error,
    refresh,
    loadMore,
  } = useBlog();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'all') return posts;
    if (selectedCategory.startsWith('label:')) {
      const label = selectedCategory.replace('label:', '');
      return posts.filter((p) => p.labels.includes(label));
    }
    return posts.filter((p) => p.categoryId === selectedCategory);
  }, [posts, selectedCategory]);

  const openPost = (post: BlogPost) => {
    navigation.navigate('ArticleDetail', { post });
  };

  const showHero = selectedCategory === 'all' && filteredPosts.length > 0;
  const heroPost = showHero ? filteredPosts[0] : null;
  const listPosts = showHero ? filteredPosts.slice(1) : filteredPosts;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.headerBg }]}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header isOffline={isOfflineCache} />

        {loading && posts.length === 0 ? (
          <EmptyState
            loading
            title="جارٍ تحميل آخر الأخبار…"
            subtitle="يتم الاتصال بمدونة نجع العيسوية الآن"
          />
        ) : error && posts.length === 0 ? (
          <EmptyState
            icon="cloud-offline-outline"
            title="حدث خطأ في الاتصال"
            subtitle={error}
            actionLabel="إعادة المحاولة"
            onAction={refresh}
          />
        ) : (
          <FlatList
            data={listPosts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <PostCard post={item} onPress={openPost} />}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor={theme.colors.primary}
                colors={[theme.colors.primary]}
                progressBackgroundColor={theme.colors.surface}
              />
            }
            onEndReached={() => {
              if (selectedCategory === 'all' && hasMore) {
                loadMore();
              }
            }}
            onEndReachedThreshold={0.4}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View>
                <CategoryChips
                  categories={categories}
                  selectedId={selectedCategory}
                  onSelect={setSelectedCategory}
                />

                {heroPost ? (
                  <>
                    <PostCard post={heroPost} featured onPress={openPost} />
                    <View style={[styles.sectionHeader, RTL_ROW]}>
                      <Text style={[styles.sectionTitle, RTL_TEXT, { color: theme.colors.text }]}>
                        أحدث التغطيات
                      </Text>
                      <Text style={[styles.sectionCount, { color: theme.colors.textMuted }]}>
                        {filteredPosts.length} خبر
                      </Text>
                    </View>
                  </>
                ) : selectedCategory !== 'all' ? (
                  <View style={[styles.sectionHeader, RTL_ROW]}>
                    <Text style={[styles.sectionTitle, RTL_TEXT, { color: theme.colors.text }]}>
                      {categories.find((c) => c.id === selectedCategory)?.label ?? 'القسم'}
                    </Text>
                    <Text style={[styles.sectionCount, { color: theme.colors.textMuted }]}>
                      {filteredPosts.length} خبر
                    </Text>
                  </View>
                ) : null}
              </View>
            }
            ListEmptyComponent={
              <EmptyState
                icon="albums-outline"
                title="لا توجد مقالات في هذا القسم حالياً"
                subtitle="اختر قسماً آخر أو اسحب للأسفل لتحديث القائمة"
              />
            }
            ListFooterComponent={
              selectedCategory === 'all' ? (
                <LoadingFooter
                  loadingMore={loadingMore}
                  hasMore={hasMore}
                  onLoadMore={loadMore}
                  totalLoaded={filteredPosts.length}
                />
              ) : (
                <View style={styles.footerSpacer} />
              )
            }
          />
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
  listContent: {
    paddingBottom: 24,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sectionCount: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  footerSpacer: {
    height: 16,
  },
});
