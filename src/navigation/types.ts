import { BlogPost } from '../types/blog';

export type RootStackParamList = {
  MainTabs: undefined;
  ArticleDetail: { post: BlogPost };
  CategoryPosts: { categoryId: string; categoryLabel: string; color: string };
};

export type MainTabParamList = {
  Home: undefined;
  Categories: undefined;
  Search: undefined;
  Settings: undefined;
};
