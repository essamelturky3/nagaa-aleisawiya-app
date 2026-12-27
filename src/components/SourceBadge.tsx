import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getSourceColor } from '../theme/theme';
import { useTheme } from '../context/ThemeContext';

interface SourceBadgeProps {
  source: string;
  inverted?: boolean;
  compact?: boolean;
}

export function SourceBadge({ source, inverted = false, compact = false }: SourceBadgeProps) {
  const { theme } = useTheme();
  const baseColor = getSourceColor(source, theme.colors.primary);

  return (
    <View
      style={[
        styles.badge,
        compact ? styles.compact : null,
        inverted
          ? { backgroundColor: 'rgba(255,255,255,0.18)' }
          : {
              backgroundColor: theme.isDark ? `${baseColor}33` : `${baseColor}14`,
              borderColor: theme.isDark ? `${baseColor}66` : `${baseColor}30`,
              borderWidth: StyleSheet.hairlineWidth,
            },
      ]}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: inverted ? '#FFFFFF' : baseColor },
        ]}
      />
      <Text
        style={[
          styles.text,
          compact ? styles.compactText : null,
          { color: inverted ? '#FFFFFF' : theme.isDark ? '#E2E8F0' : baseColor },
        ]}
        numberOfLines={1}
      >
        {source}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    maxWidth: 160,
  },
  compact: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  compactText: {
    fontSize: 10.5,
  },
});
