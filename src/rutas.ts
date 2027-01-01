import { createRouter, createWebHistory } from 'vue-router'
import PantallaInicio from './pantallas/PantallaInicio.vue'

export const rutas = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'inicio', component: PantallaInicio },
    // INF-04: una dirección vieja o mal escrita no deja a nadie en una pantalla vacía.
    { path: '/:resto(.*)*', redirect: { name: 'inicio' } },
  ],
})
