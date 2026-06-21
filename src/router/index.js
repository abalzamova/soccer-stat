import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'leagues',
    component: () => import('../views/LeaguesPage.vue')
  },
  {
    path: '/league/:id',
    name: 'leagueCalendar',
    component: () => import('../views/LeagueCalendar.vue')
  },
  {
    path: '/teams',
    name: 'teams',
    component: () => import('../views/TeamsPage.vue')
  },
  {
    path: '/team/:id',
    name: 'teamCalendar',
    component: () => import('../views/TeamCalendar.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
