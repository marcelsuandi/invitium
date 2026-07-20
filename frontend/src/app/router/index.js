import { createRouter, createWebHistory } from 'vue-router';
import { authRoutes } from '@modules/auth/routes.js';
import { homeRoutes } from '@modules/home/routes.js';
import { useAuthStore } from '@modules/auth/stores/authStore.js';

const routes = [
  ...homeRoutes,
  ...authRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'notFound',
    component: () => import('../views/NotFoundView.vue'),
    meta: { public: true, title: 'Halaman tidak ditemukan' },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
});

/**
 * Guard rute.
 *
 * Bawaannya TERTUTUP: sebuah rute dianggap butuh autentikasi kecuali menyatakan
 * `meta.public`. Bawaan sebaliknya berarti setiap rute baru terbuka sampai
 * seseorang ingat menutupnya — dan kebocoran yang lahir dari kelalaian seperti
 * itu tidak pernah terlihat saat menambah fitur.
 *
 * Rute tujuan disimpan pada query `lanjut` supaya pengguna kembali ke tempat
 * yang ia tuju setelah masuk, bukan dibuang ke beranda.
 */
router.beforeEach((to) => {
  const auth = useAuthStore();

  if (to.meta.public) {
    if (auth.isAuthenticated && to.name?.startsWith('auth.')) {
      return { name: 'home' };
    }
    return true;
  }

  if (!auth.isAuthenticated) {
    return { name: 'auth.signIn', query: { lanjut: to.fullPath } };
  }

  return true;
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · Invitium` : 'Invitium';
});
