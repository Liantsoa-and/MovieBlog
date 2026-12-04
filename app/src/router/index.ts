
import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import RegisterPage from '@/views/RegisterPage.vue';
import HomePage from '@/views/HomePage.vue';
import LoginPage from '@/views/LoginPage.vue';
import SearchPage from '@/views/SearchPage.vue';
import ProfilePage from '@/views/ProfilePage.vue';
import PublishPage from '@/views/PublishPage.vue';
import FollowListPage from '@/views/FollowListPage.vue';
import NotificationsPage from '@/views/NotificationsPage.vue';

import { auth } from '@/services/firebase';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterPage,
  },
  {
    path: '/search',
    name: 'Search',
    component: SearchPage,
  },
  {
    path: '/profile',
    name: 'MyProfile',
    component: ProfilePage,
    beforeEnter: async () => {
      await auth.authStateReady();
      return auth.currentUser ? true : { name: 'Login' };
    },
  },
  {
    path: '/profile/:username/followers',
    name: 'Followers',
    component: FollowListPage,
  },
  {
    path: '/profile/:username/following',
    name: 'Following',
    component: FollowListPage,
  },
  {
    path: '/profile/:username',
    name: 'Profile',
    component: ProfilePage,
  },
  {
    path: '/publish',
    name: 'Publish',
    component: PublishPage,
  },
  {
    path: '/notifications',
    name: 'Notifications',
    component: NotificationsPage,
    beforeEnter: async () => {
      await auth.authStateReady();
      return auth.currentUser ? true : { name: 'Login' };
    },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
