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
  
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
