import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BLOG_CONFIG } from '../config/blogConfig';
import { useTheme } from '../context/ThemeContext';
import { RTL_ALIGN_START, RTL_ROW, RTL_TEXT } from '../utils/rtl';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showThemeToggle?: boolean;
  isOffline?: boolean;
}

export function Header({
  title = BLOG_CONFIG.appName,
  subtitle = BLOG_CONFIG.tagline,
  showThemeToggle = true,
  isOffline = false,
}: HeaderProps) {
  const { theme, isDark, toggleTheme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.headerBg,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <View style={[styles.row, RTL_ROW]}>
        <View style={[styles.brandGroup, RTL_ROW]}>
          <View
            style={[
              styles.logoBadge,
              {
                backgroundColor: theme.colors.primary,
              },
            ]}
          >
            <Ionicons name="newspaper" size={20} color={theme.colors.primaryText} />
          </View>
          <View style={[styles.titleWrap, RTL_ALIGN_START]}>
            <Text style={[styles.title, RTL_TEXT, { color: theme.colors.text }]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={[styles.subtitle, RTL_TEXT, { color: theme.colors.textMuted }]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {showThemeToggle ? (
          <TouchableOpacity
            onPress={toggleTheme}
            activeOpacity={0.75}
            accessibilityLabel={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={20}
              color={isDark ? '#FBBF24' : theme.colors.textSecondary}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {isOffline ? (
        <View
          style={[
            styles.offlineBanner,
            RTL_ROW,
            { backgroundColor: theme.colors.accentSoft },
          ]}
        >
          <Ionicons name="cloud-offline-outline" size={14} color={theme.colors.accent} />
          <Text style={[styles.offlineText, RTL_TEXT, { color: theme.colors.accent }]}>
            أنت تتصفح النسخة المحفوظة بدون اتصال بالإنترنت
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandGroup: {
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  offlineBanner: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
    gap: 6,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
});
