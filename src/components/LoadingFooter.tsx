import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface LoadingFooterProps {
  loadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  totalLoaded: number;
}

export function LoadingFooter({
  loadingMore,
  hasMore,
  onLoadMore,
  totalLoaded,
}: LoadingFooterProps) {
  const { theme } = useTheme();

  if (loadingMore) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={[styles.text, { color: theme.colors.textMuted }]}>
          جارٍ تحميل المزيد من الأخبار…
        </Text>
      </View>
    );
  }

  if (hasMore) {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onLoadMore}
          style={[
            styles.button,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderStrong,
            },
          ]}
        >
          <Text style={[styles.buttonText, { color: theme.colors.primary }]}>
            تحميل المزيد
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (totalLoaded > 0) {
    return (
      <View style={styles.container}>
        <Text style={[styles.endText, { color: theme.colors.textMuted }]}>
          وصلت إلى نهاية الأخبار ({totalLoaded})
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    fontSize: 12.5,
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  buttonText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  endText: {
    fontSize: 12,
  },
});
