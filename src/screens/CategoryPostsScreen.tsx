import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../components/EmptyState';
import { PostCard } from '../components/PostCard';
import { useBlog } from '../context/BlogContext';
import { useTheme } from '../context/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { RTL_ALIGN_START, RTL_ROW, RTL_TEXT } from '../utils/rtl';

type NavProp = NativeStackNavigationProp<RootStackParamList>;
type RouteType = RouteProp<RootStackParamList, 'CategoryPosts'>;

export function CategoryPostsScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteType>();
  const { categoryId, categoryLabel, color } = route.params;
  const { theme } = useTheme();
  const { posts, refreshing, refresh } = useBlog();

  const filtered = useMemo(() => {
    if (categoryId.startsWith('label:')) {
      const label = categoryId.replace('label:', '');
      return posts.filter((p) => p.labels.includes(label));
    }
    return posts.filter((p) => p.categoryId === categoryId);
  }, [posts, categoryId]);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.headerBg }]}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View
          style={[
            styles.header,
            RTL_ROW,
            {
              backgroundColor: theme.colors.headerBg,
              borderBottomColor: theme.colors.border,
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backBtn, { backgroundColor: theme.colors.surfaceAlt }]}
            accessibilityLabel="رجوع"
          >
            <Ionicons name="arrow-forward" size={20} color={theme.colors.text} />
          </TouchableOpacity>
          <View style={[styles.headerText, RTL_ALIGN_START]}>
            <Text style={[styles.headerTitle, RTL_TEXT, { color: theme.colors.text }]}>
              {categoryLabel}
            </Text>
            <Text style={[styles.headerSub, RTL_TEXT, { color: theme.colors.textMuted }]}>
              {filtered.length} خبر في هذا القسم
            </Text>
          </View>
          <View style={[styles.dot, { backgroundColor: color }]} />
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPress={(post) => navigation.navigate('ArticleDetail', { post })}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="albums-outline"
              title="لا توجد مقالات في هذا القسم"
              subtitle="اسحب للأسفل لتحديث المحتوى"
            />
          }
        />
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
  header: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 12,
    marginTop: 1,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 24,
  },
});
