import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '../components/EmptyState';
import { Header } from '../components/Header';
import { PostCard } from '../components/PostCard';
import { useBlog } from '../context/BlogContext';
import { useTheme } from '../context/ThemeContext';
import { RootStackParamList } from '../navigation/types';
import { fetchPosts } from '../services/bloggerApi';
import { BlogPost } from '../types/blog';
import { normalizeArabic } from '../utils/arabic';
import { RTL_ROW, RTL_TEXT } from '../utils/rtl';
import { loadRecentSearches, saveRecentSearches } from '../utils/storage';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const QUICK_SUGGESTIONS = ['مصر', 'اقتصاد', 'كرة القدم', 'ذكاء اصطناعي', 'روسيا', 'أبل'];

export function SearchScreen() {
  const navigation = useNavigation<NavProp>();
  const { theme } = useTheme();
  const { posts } = useBlog();

  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [remoteResults, setRemoteResults] = useState<BlogPost[] | null>(null);
  const [searchingRemote, setSearchingRemote] = useState(false);

  useEffect(() => {
    loadRecentSearches().then(setRecent);
  }, []);

  const normalizedQuery = useMemo(() => normalizeArabic(query), [query]);

  // بحث فوري محلي يدعم تطبيع الأحرف العربية (أ/إ/آ ← ا، ة ← ه، ى ← ي)
  const localMatches = useMemo(() => {
    if (!normalizedQuery) return [];
    const tokens = normalizedQuery.split(' ').filter(Boolean);
    return posts.filter((post) => {
      const haystack = normalizeArabic(
        [
          post.title,
          post.source ?? '',
          post.categoryLabel,
          ...post.digestItems.map((i) => `${i.title} ${i.source ?? ''}`),
          ...post.paragraphs,
        ].join(' '),
      );
      return tokens.every((t) => haystack.includes(t));
    });
  }, [posts, normalizedQuery]);

  // دمج نتائج البحث المحلي والبحث المباشر من بلوجر عند الإرسال
  const displayedResults = useMemo(() => {
    if (!normalizedQuery) return [];
    if (!remoteResults) return localMatches;
    const map = new Map<string, BlogPost>();
    for (const p of localMatches) map.set(p.id, p);
    for (const p of remoteResults) map.set(p.id, p);
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }, [localMatches, remoteResults, normalizedQuery]);

  const rememberSearch = async (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const updated = [clean, ...recent.filter((x) => x !== clean)].slice(0, 8);
    setRecent(updated);
    await saveRecentSearches(updated);
  };

  const handleSubmit = async (customQuery?: string) => {
    const q = (customQuery ?? query).trim();
    if (!q) return;
    if (customQuery !== undefined) setQuery(customQuery);
    Keyboard.dismiss();
    await rememberSearch(q);

    setSearchingRemote(true);
    try {
      const res = await fetchPosts({ query: q, maxResults: 25 });
      setRemoteResults(res.posts);
    } catch {
      // في حالة عدم توفر الإنترنت نكتفي بنتائج البحث المحلي الفوري
      setRemoteResults(null);
    } finally {
      setSearchingRemote(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setRemoteResults(null);
  };

  const clearRecent = async () => {
    setRecent([]);
    await saveRecentSearches([]);
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.headerBg }]}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="البحث" subtitle="ابحث في العناوين والمصادر والأقسام" />

        <View
          style={[
            styles.searchBarWrap,
            {
              backgroundColor: theme.colors.headerBg,
              borderBottomColor: theme.colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.searchInputBox,
              RTL_ROW,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons name="search-outline" size={20} color={theme.colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                setRemoteResults(null);
              }}
              onSubmitEditing={() => handleSubmit()}
              placeholder="ابحث عن خبر، موضوع، أو مصدر (مثل BBC)…"
              placeholderTextColor={theme.colors.textMuted}
              returnKeyType="search"
              style={[styles.input, RTL_TEXT, { color: theme.colors.text }]}
            />
            {searchingRemote ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : query.length > 0 ? (
              <TouchableOpacity onPress={handleClear} accessibilityLabel="مسح البحث">
                <Ionicons name="close-circle" size={20} color={theme.colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {!normalizedQuery ? (
          <View style={styles.suggestionsWrap}>
            {recent.length > 0 ? (
              <View style={styles.section}>
                <View style={[styles.sectionHeader, RTL_ROW]}>
                  <Text style={[styles.sectionTitle, RTL_TEXT, { color: theme.colors.text }]}>
                    عمليات البحث الأخيرة
                  </Text>
                  <TouchableOpacity onPress={clearRecent}>
                    <Text style={[styles.clearText, { color: theme.colors.danger }]}>مسح الكل</Text>
                  </TouchableOpacity>
                </View>
                <View style={[styles.chipsWrap, RTL_ROW]}>
                  {recent.map((term) => (
                    <TouchableOpacity
                      key={term}
                      activeOpacity={0.75}
                      onPress={() => handleSubmit(term)}
                      style={[
                        styles.chip,
                        RTL_ROW,
                        {
                          backgroundColor: theme.colors.card,
                          borderColor: theme.colors.border,
                        },
                      ]}
                    >
                      <Ionicons name="time-outline" size={14} color={theme.colors.textMuted} />
                      <Text style={[styles.chipText, { color: theme.colors.textSecondary }]}>
                        {term}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, RTL_TEXT, { color: theme.colors.text, marginBottom: 10 }]}>
                مواضيع مقترحة
              </Text>
              <View style={[styles.chipsWrap, RTL_ROW]}>
                {QUICK_SUGGESTIONS.map((term) => (
                  <TouchableOpacity
                    key={term}
                    activeOpacity={0.75}
                    onPress={() => handleSubmit(term)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: theme.colors.primarySoft,
                        borderColor: theme.isDark ? '#1E4E4A' : '#99F6E4',
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: theme.colors.primary, fontWeight: '700' }]}>
                      {term}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <FlatList
            data={displayedResults}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.resultsList}
            ListHeaderComponent={
              <Text style={[styles.resultsCount, RTL_TEXT, { color: theme.colors.textMuted }]}>
                {displayedResults.length > 0
                  ? `تم العثور على ${displayedResults.length} نتيجة`
                  : ''}
              </Text>
            }
            renderItem={({ item }) => (
              <PostCard
                post={item}
                onPress={(post) => navigation.navigate('ArticleDetail', { post })}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                icon="search-outline"
                title={`لا توجد نتائج لـ «${query.trim()}»`}
                subtitle="جرّب كلمات أخرى أو اضغط زر البحث في لوحة المفاتيح للبحث في أرشيف المدونة بالكامل"
                actionLabel="البحث في الأرشيف"
                onAction={() => handleSubmit()}
              />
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
  searchBarWrap: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchInputBox: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 46,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  suggestionsWrap: {
    padding: 16,
    gap: 22,
  },
  section: {},
  sectionHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  clearText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  chipsWrap: {
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
  },
  resultsList: {
    paddingTop: 10,
    paddingBottom: 24,
  },
  resultsCount: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
