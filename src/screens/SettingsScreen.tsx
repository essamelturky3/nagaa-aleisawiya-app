import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../components/Header';
import { BLOG_CONFIG, SocialLink } from '../config/blogConfig';
import { useBlog } from '../context/BlogContext';
import { useTheme } from '../context/ThemeContext';
import {
  registerBackgroundPostCheck,
  requestNotificationPermission,
  sendTestNotification,
  unregisterBackgroundPostCheck,
} from '../services/notifications';
import { ThemePreference } from '../types/blog';
import { RTL_ALIGN_START, RTL_ROW, RTL_TEXT } from '../utils/rtl';
import { loadNotificationSettings, saveNotificationSettings } from '../utils/storage';

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { value: 'light', label: 'فاتح', icon: 'sunny-outline' },
  { value: 'dark', label: 'داكن', icon: 'moon-outline' },
  { value: 'system', label: 'تلقائي', icon: 'phone-portrait-outline' },
];

const SOCIAL_META: Record<SocialLink['id'], { icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  facebook: { icon: 'logo-facebook', color: '#1877F2' },
  instagram: { icon: 'logo-instagram', color: '#E1306C' },
  tiktok: { icon: 'logo-tiktok', color: '#111827' },
  youtube: { icon: 'logo-youtube', color: '#FF0000' },
  x: { icon: 'logo-twitter', color: '#0F172A' },
  website: { icon: 'globe-outline', color: '#0F766E' },
};

export function SettingsScreen() {
  const { theme, preference, setPreference } = useTheme();
  const { clearCache, totalResults } = useBlog();

  const [notifEnabled, setNotifEnabled] = useState(true);
  const [testingNotif, setTestingNotif] = useState(false);

  useEffect(() => {
    loadNotificationSettings().then((s) => setNotifEnabled(s.enabled));
  }, []);

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          'إذن الإشعارات مطلوب',
          'يرجى السماح بالإشعارات لتطبيق نجع العيسوية من إعدادات الهاتف لتصلك أحدث الأخبار.',
        );
        return;
      }
      await registerBackgroundPostCheck();
    } else {
      await unregisterBackgroundPostCheck();
    }
    setNotifEnabled(value);
    const current = await loadNotificationSettings();
    await saveNotificationSettings({ ...current, enabled: value });
  };

  const handleTestNotification = async () => {
    setTestingNotif(true);
    try {
      const sent = await sendTestNotification();
      if (!sent) {
        Alert.alert(
          'تعذّر إرسال الإشعار',
          'تأكد من منح إذن الإشعارات للتطبيق من إعدادات Android.',
        );
      }
    } finally {
      setTestingNotif(false);
    }
  };

  const handleClearCache = async () => {
    await clearCache();
    Alert.alert('تم التنظيف', 'تم مسح الأخبار المحفوظة مؤقتاً. سيتم تحميلها مجدداً عند التحديث.');
  };

  const openLink = async (url: string) => {
    try {
      await WebBrowser.openBrowserAsync(url, {
        toolbarColor: theme.colors.headerBg,
        controlsColor: theme.colors.primary,
      });
    } catch {
      Alert.alert('خطأ', 'تعذّر فتح الرابط.');
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.colors.headerBg }]}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Header title="الإعدادات" subtitle="المظهر، الإشعارات، وحول التطبيق" />

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* المظهر */}
          <Text style={[styles.sectionLabel, RTL_TEXT, { color: theme.colors.textMuted }]}>
            المظهر
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={[styles.themeRow, RTL_ROW]}>
              {THEME_OPTIONS.map((opt) => {
                const active = preference === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    activeOpacity={0.8}
                    onPress={() => setPreference(opt.value)}
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: active
                          ? theme.colors.primarySoft
                          : theme.colors.surfaceAlt,
                        borderColor: active ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={20}
                      color={active ? theme.colors.primary : theme.colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.themeOptionText,
                        {
                          color: active ? theme.colors.primary : theme.colors.textSecondary,
                          fontWeight: active ? '800' : '600',
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* الإشعارات */}
          <Text style={[styles.sectionLabel, RTL_TEXT, { color: theme.colors.textMuted }]}>
            الإشعارات
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={[styles.settingRow, RTL_ROW]}>
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.primarySoft }]}>
                <Ionicons name="notifications-outline" size={20} color={theme.colors.primary} />
              </View>
              <View style={[styles.settingText, RTL_ALIGN_START]}>
                <Text style={[styles.settingTitle, RTL_TEXT, { color: theme.colors.text }]}>
                  إشعارات الأخبار الجديدة
                </Text>
                <Text style={[styles.settingSub, RTL_TEXT, { color: theme.colors.textMuted }]}>
                  فحص تلقائي في الخلفية وإشعار فوري عند نشر خبر جديد
                </Text>
              </View>
              <Switch
                value={notifEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: theme.colors.borderStrong, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

            <TouchableOpacity
              activeOpacity={0.75}
              disabled={testingNotif}
              onPress={handleTestNotification}
              style={[styles.settingRow, RTL_ROW]}
            >
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.accentSoft }]}>
                <Ionicons name="paper-plane-outline" size={19} color={theme.colors.accent} />
              </View>
              <View style={[styles.settingText, RTL_ALIGN_START]}>
                <Text style={[styles.settingTitle, RTL_TEXT, { color: theme.colors.text }]}>
                  إرسال إشعار تجريبي
                </Text>
                <Text style={[styles.settingSub, RTL_TEXT, { color: theme.colors.textMuted }]}>
                  للتأكد من عمل الإشعارات والصوت على هاتفك الآن
                </Text>
              </View>
              <Ionicons name="chevron-back" size={18} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* تابعنا */}
          <Text style={[styles.sectionLabel, RTL_TEXT, { color: theme.colors.textMuted }]}>
            تابع {BLOG_CONFIG.appName}
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {BLOG_CONFIG.socialLinks.map((social, idx) => {
              const meta = SOCIAL_META[social.id];
              const iconColor =
                social.id === 'tiktok' && theme.isDark ? '#F1F5F9' : meta.color;
              return (
                <React.Fragment key={social.id}>
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => openLink(social.url)}
                    style={[styles.settingRow, RTL_ROW]}
                  >
                    <View
                      style={[
                        styles.settingIcon,
                        { backgroundColor: theme.colors.surfaceAlt },
                      ]}
                    >
                      <Ionicons name={meta.icon} size={20} color={iconColor} />
                    </View>
                    <Text
                      style={[
                        styles.settingTitle,
                        RTL_TEXT,
                        { color: theme.colors.text, flex: 1 },
                      ]}
                    >
                      {social.label}
                    </Text>
                    <Ionicons name="open-outline" size={16} color={theme.colors.textMuted} />
                  </TouchableOpacity>
                  {idx < BLOG_CONFIG.socialLinks.length - 1 ? (
                    <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
                  ) : null}
                </React.Fragment>
              );
            })}
          </View>

          {/* حول التطبيق والتخزين */}
          <Text style={[styles.sectionLabel, RTL_TEXT, { color: theme.colors.textMuted }]}>
            حول التطبيق
          </Text>
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => openLink(BLOG_CONFIG.baseUrl)}
              style={[styles.settingRow, RTL_ROW]}
            >
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
                <Ionicons name="globe-outline" size={20} color={theme.colors.primary} />
              </View>
              <View style={[styles.settingText, RTL_ALIGN_START]}>
                <Text style={[styles.settingTitle, RTL_TEXT, { color: theme.colors.text }]}>
                  زيارة الموقع الرسمي
                </Text>
                <Text style={[styles.settingSub, RTL_TEXT, { color: theme.colors.textMuted }]}>
                  nagaa-aleisawiya.blogspot.com
                </Text>
              </View>
              <Ionicons name="open-outline" size={16} color={theme.colors.textMuted} />
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

            <TouchableOpacity
              activeOpacity={0.75}
              onPress={handleClearCache}
              style={[styles.settingRow, RTL_ROW]}
            >
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.dangerSoft }]}>
                <Ionicons name="trash-outline" size={19} color={theme.colors.danger} />
              </View>
              <View style={[styles.settingText, RTL_ALIGN_START]}>
                <Text style={[styles.settingTitle, RTL_TEXT, { color: theme.colors.text }]}>
                  مسح الذاكرة المؤقتة
                </Text>
                <Text style={[styles.settingSub, RTL_TEXT, { color: theme.colors.textMuted }]}>
                  حذف الأخبار المحفوظة محلياً
                </Text>
              </View>
              <Ionicons name="chevron-back" size={18} color={theme.colors.textMuted} />
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

            <View style={[styles.settingRow, RTL_ROW]}>
              <View style={[styles.settingIcon, { backgroundColor: theme.colors.surfaceAlt }]}>
                <Ionicons name="information-circle-outline" size={20} color={theme.colors.textSecondary} />
              </View>
              <View style={[styles.settingText, RTL_ALIGN_START]}>
                <Text style={[styles.settingTitle, RTL_TEXT, { color: theme.colors.text }]}>
                  إصدار التطبيق
                </Text>
                <Text style={[styles.settingSub, RTL_TEXT, { color: theme.colors.textMuted }]}>
                  v{BLOG_CONFIG.version} • {totalResults} مقال متاح على المدونة
                </Text>
              </View>
            </View>
          </View>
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
  scrollContent: {
    padding: 14,
    paddingBottom: 32,
  },
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    marginBottom: 6,
  },
  themeRow: {
    padding: 12,
    gap: 10,
  },
  themeOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  themeOptionText: {
    fontSize: 13,
  },
  settingRow: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    alignItems: 'center',
    gap: 12,
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  settingSub: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 14,
  },
});
