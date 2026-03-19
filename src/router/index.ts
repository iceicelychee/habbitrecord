import { createRouter, createWebHistory } from 'vue-router'
import login from '../views/Login.vue'
import register from '../views/Register.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: login
  },
  {
    path: '/register',
    name: 'register',
    component: register
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    mata: { requiresAuth: true },
    component: () => import('../views/Dashboard.vue'),
    redirect: '/dashboard/task',
    children: [
      {
        path: 'task',
        name: 'task',
        component: () => import('../views/Task.vue')
      }
    ]
  },

  {
    path: '/',
    redirect: '/login'
  }
 
]


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 路由守卫
router.beforeEach((to, from) => {
  const token = localStorage.getItem('token')
  const publicPages = ['login', 'register']
  if (!publicPages.includes(to.name as string) && !token) {
    return '/login'
  }
  if(token && (to.name === 'login' || to.name === 'register')){
    return '/dashboard'
  }
})

export default router
 