import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import ResetPasswordView from '../views/ResetPasswordView.vue'
import DashBoardView from '../views/DashBoardView.vue'
import ProfileView from '../views/ProfileView.vue'
import SupportView from '../views/SupportView.vue'
import { useAuthStore } from '@/stores'
import api from '@/plugin/axios'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      component: ResetPasswordView
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashBoardView,
      meta: {
        requiresAuth: true,
        requiresAdmin: true
      }
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: {
        requiresAuth: true
      }
    },
    {
      path: '/support',
      name: 'support',
      component: SupportView
    }
  ]
})

// Consulta a permissao atual no backend e atualiza o que esta guardado.
// Devolve null se nao deu para consultar (rede fora, erro do servidor).
const fetchIsSuper = async (store) => {
  try {
    const response = await api.get('auth/verify')
    const isSuper = !!response.data.data?.isSuper
    store.authUser.user.isSuper = isSuper
    return isSuper
  } catch (error) {
    // Sessao invalida ja e tratada no interceptor do axios (refresh ou
    // logout). Qualquer outra falha nao pode derrubar o login.
    console.error(error)
    return null
  }
}

router.beforeEach(async (to) => {
  const store = useAuthStore()

  if (to.matched.length === 0) {
    return '/login'
  }

  if (to.meta.requiresAuth && !store.authUser.isLogged) {
    return '/login'
  }

  if (!to.meta.requiresAdmin) {
    return true
  }

  // Admin conhecido: entra na hora, sem esperar a rede. A permissao e
  // conferida em segundo plano; o backend valida cada chamada de qualquer
  // forma, entao esta checagem so decide qual tela mostrar.
  if (store.authUser.user?.isSuper) {
    fetchIsSuper(store).then((isSuper) => {
      if (isSuper === false && router.currentRoute.value.meta.requiresAdmin) {
        router.replace('/profile')
      }
    })

    return true
  }

  // Nao consta como admin: confere antes, pois pode ter sido promovido.
  const isSuper = await fetchIsSuper(store)

  if (!store.authUser.isLogged) {
    return '/login'
  }

  return isSuper ? true : '/profile'
})

export default router
