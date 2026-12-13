import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('../views/DashboardView.vue') },
    { path: '/prs', component: () => import('../views/PrsView.vue') },
    { path: '/calculator', component: () => import('../views/CalculatorView.vue') },
    { path: '/profile', component: () => import('../views/ProfileView.vue') },
    { path: '/workout', component: () => import('../views/WorkoutView.vue') },
  ],
})
