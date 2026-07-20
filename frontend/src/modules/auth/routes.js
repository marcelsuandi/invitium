/**
 * Rute milik modul auth.
 *
 * Modul mendaftarkan rutenya sendiri, lalu router aplikasi mengumpulkannya.
 * Konsekuensinya: menambah modul baru tidak pernah berarti menyunting berkas
 * router pusat — pola yang sama dengan container di backend, dan alasan yang
 * sama pula.
 */
export const authRoutes = [
  {
    path: '/masuk',
    name: 'auth.signIn',
    component: () => import('./views/SignInView.vue'),
    meta: { public: true, title: 'Masuk' },
  },
  {
    path: '/masuk/verifikasi',
    name: 'auth.verify',
    component: () => import('./views/VerifyOtpView.vue'),
    meta: { public: true, title: 'Verifikasi kode' },
  },
];
