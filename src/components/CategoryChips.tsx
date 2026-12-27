import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { CategoryInfo } from '../types/blog';
import { IS_NATIVE_RTL } from '../utils/rtl';

interface CategoryChipsProps {
  categories: CategoryInfo[];
  selectedId: string;
  onSelect: (categoryId: string) => void;
}

export function CategoryChips({ categories, selectedId, onSelect }: CategoryChipsProps) {
  const { theme } = useTheme();

  const items = [
    { id: 'all', label: 'الكل', color: theme.colors.primary },
    ...categories.map((c) => ({ id: c.id, label: c.label, color: c.color })),
  ];

  const ordered = IS_NATIVE_RTL ? items : [...items].reverse();

  return (
    <View style={[styles.wrapper, { borderBottomColor: theme.colors.border }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {ordered.map((item) => {
          const active = selectedId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => onSelect(item.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? item.color : theme.colors.chipBg,
                  borderColor: active ? item.color : theme.colors.chipBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color: active ? '#FFFFFF' : theme.colors.textSecondary,
                    fontWeight: active ? '700' : '600',
                  },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingVertical: 10,
  },
  scrollContent: {
    paddingHorizontal: 14,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
  },
});
