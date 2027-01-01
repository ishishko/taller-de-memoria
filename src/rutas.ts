import { createRouter, createWebHistory } from 'vue-router'
import PantallaInicio from './pantallas/PantallaInicio.vue'

export const rutas = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'inicio', component: PantallaInicio },
    { path: '/:resto(.*)*', redirect: { name: 'inicio' } },
  ],
})
