import * as BackgroundTask from 'expo-background-task';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { BLOG_CONFIG } from '../config/blogConfig';
import { BlogPost } from '../types/blog';
import { loadNotificationSettings, saveNotificationSettings } from '../utils/storage';
import { fetchLatestPost } from './bloggerApi';

export const NEW_POST_CHANNEL_ID = 'new-posts';
export const BACKGROUND_CHECK_TASK = 'NAGAA_CHECK_NEW_POSTS';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * تعريف مهمة الفحص الدوري في الخلفية لنظام Android.
 * يجب أن تُعرَّف في النطاق العام (module top-level).
 */
if (!TaskManager.isTaskDefined(BACKGROUND_CHECK_TASK)) {
  TaskManager.defineTask(BACKGROUND_CHECK_TASK, async () => {
    try {
      const settings = await loadNotificationSettings();
      if (!settings.enabled) {
        return BackgroundTask.BackgroundTaskResult.Success;
      }

      const latest = await fetchLatestPost();
      if (!latest) {
        return BackgroundTask.BackgroundTaskResult.Success;
      }

      const now = new Date().toISOString();
      if (!settings.lastSeenPostId) {
        await saveNotificationSettings({
          ...settings,
          lastSeenPostId: latest.id,
          lastCheckedAt: now,
        });
        return BackgroundTask.BackgroundTaskResult.Success;
      }

      if (latest.id !== settings.lastSeenPostId) {
        await scheduleNewPostNotification(latest);
        await saveNotificationSettings({
          ...settings,
          lastSeenPostId: latest.id,
          lastCheckedAt: now,
        });
      } else {
        await saveNotificationSettings({
          ...settings,
          lastCheckedAt: now,
        });
      }

      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(NEW_POST_CHANNEL_ID, {
    name: 'أخبار ومقالات جديدة',
    description: `إشعارات عند نشر خبر جديد على ${BLOG_CONFIG.appName}`,
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 200, 120, 200],
    lightColor: '#0F766E',
    sound: 'default',
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  await ensureAndroidChannel();
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  return finalStatus === 'granted';
}

/**
 * استخراج Expo Push Token (جاهز للربط مع Firebase FCM / Expo Push عند البناء عبر EAS).
 */
export async function getExpoPushTokenIfConfigured(): Promise<string | null> {
  if (!Device.isDevice) return null;
  const projectId =
    BLOG_CONFIG.easProjectId ||
    (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId;

  if (!projectId) return null;

  try {
    const granted = await requestNotificationPermission();
    if (!granted) return null;
    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return token.data;
  } catch {
    return null;
  }
}

export async function registerBackgroundPostCheck(): Promise<boolean> {
  try {
    const status = await BackgroundTask.getStatusAsync();
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) {
      return false;
    }
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_CHECK_TASK);
    if (!isRegistered) {
      await BackgroundTask.registerTaskAsync(BACKGROUND_CHECK_TASK, {
        minimumInterval: BLOG_CONFIG.backgroundCheckIntervalMinutes,
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function unregisterBackgroundPostCheck(): Promise<void> {
  try {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_CHECK_TASK);
    if (isRegistered) {
      await BackgroundTask.unregisterTaskAsync(BACKGROUND_CHECK_TASK);
    }
  } catch {
    // تجاهل الخطأ إن لم تكن المهمة مسجلة
  }
}

export async function scheduleNewPostNotification(post: BlogPost): Promise<void> {
  await ensureAndroidChannel();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `خبر جديد • ${BLOG_CONFIG.appName}`,
      body: post.cleanTitle,
      sound: 'default',
      data: {
        postId: post.id,
        categoryId: post.categoryId,
      },
      ...(Platform.OS === 'android' ? { channelId: NEW_POST_CHANNEL_ID } : {}),
    },
    trigger: null,
  });
}

export async function sendTestNotification(): Promise<boolean> {
  const granted = await requestNotificationPermission();
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `إشعار تجريبي • ${BLOG_CONFIG.appName}`,
      body: 'ممتاز! إشعارات الأخبار الجديدة تعمل بنجاح على هاتفك.',
      sound: 'default',
      data: { test: true },
      ...(Platform.OS === 'android' ? { channelId: NEW_POST_CHANNEL_ID } : {}),
    },
    trigger: null,
  });
  return true;
}

/**
 * فحص سريع عند فتح التطبيق أو التحديث: إذا وُجد مقال أحدث من آخر مقال شوهد، يُرسل إشعاراً محلياً.
 */
export async function checkForNewPostLocally(latestPost: BlogPost): Promise<boolean> {
  const settings = await loadNotificationSettings();
  const now = new Date().toISOString();

  if (!settings.lastSeenPostId) {
    await saveNotificationSettings({
      ...settings,
      lastSeenPostId: latestPost.id,
      lastCheckedAt: now,
    });
    return false;
  }

  const isNew = latestPost.id !== settings.lastSeenPostId;
  await saveNotificationSettings({
    ...settings,
    lastSeenPostId: latestPost.id,
    lastCheckedAt: now,
  });

  if (isNew && settings.enabled) {
    await scheduleNewPostNotification(latestPost);
    return true;
  }
  return false;
}
