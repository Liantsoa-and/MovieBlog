
import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import RegisterPage from '@/views/RegisterPage.vue';

import HomePage from '@/views/HomePage.vue';
import LoginPage from '@/views/LoginPage.vue';
import SearchPage from '@/views/SearchPage.vue';
import ProfilePage from '@/views/ProfilePage.vue';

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
  path: '/profile/:username',
  name: 'Profile',
  component: ProfilePage,
},
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
