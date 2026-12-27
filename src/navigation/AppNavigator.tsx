import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import React, { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBlog } from '../context/BlogContext';
import { useTheme } from '../context/ThemeContext';
import { ArticleDetailScreen } from '../screens/ArticleDetailScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { CategoryPostsScreen } from '../screens/CategoryPostsScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { IS_NATIVE_RTL } from '../utils/rtl';
import { MainTabParamList, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const tabScreens = [
    {
      name: 'Home' as const,
      label: 'الرئيسية',
      iconFocused: 'home' as const,
      iconOutline: 'home-outline' as const,
      component: HomeScreen,
    },
    {
      name: 'Categories' as const,
      label: 'التصنيفات',
      iconFocused: 'grid' as const,
      iconOutline: 'grid-outline' as const,
      component: CategoriesScreen,
    },
    {
      name: 'Search' as const,
      label: 'البحث',
      iconFocused: 'search' as const,
      iconOutline: 'search-outline' as const,
      component: SearchScreen,
    },
    {
      name: 'Settings' as const,
      label: 'الإعدادات',
      iconFocused: 'settings' as const,
      iconOutline: 'settings-outline' as const,
      component: SettingsScreen,
    },
  ];

  // عكس ترتيب التبويبات برمجياً في حال كان نظام الهاتف إنجليزياً حتى تبدأ "الرئيسية" من اليمين
  const orderedTabs = IS_NATIVE_RTL ? tabScreens : [...tabScreens].reverse();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBarBg,
          borderTopColor: theme.colors.border,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(8, insets.bottom),
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '700',
        },
      }}
    >
      {orderedTabs.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            tabBarLabel: tab.label,
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={focused ? tab.iconFocused : tab.iconOutline}
                size={size - 1}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { theme } = useTheme();
  const { getPostById } = useBlog();
  const navigationRef = useNavigationContainerRef<RootStackParamList>();

  // فتح المقال مباشرة عند الضغط على إشعار خبر جديد
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const postId = response.notification.request.content.data?.postId;
      if (typeof postId === 'string' && navigationRef.isReady()) {
        const found = getPostById(postId);
        if (found) {
          navigationRef.navigate('ArticleDetail', { post: found });
        }
      }
    });
    return () => subscription.remove();
  }, [getPostById, navigationRef]);

  const navTheme = {
    ...(theme.isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme.isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: theme.colors.background,
      card: theme.colors.card,
      text: theme.colors.text,
      border: theme.colors.border,
      primary: theme.colors.primary,
    },
  };

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_left',
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="ArticleDetail" component={ArticleDetailScreen} />
        <Stack.Screen name="CategoryPosts" component={CategoryPostsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
