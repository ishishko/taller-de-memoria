import { createRouter, createWebHistory } from 'vue-router'
import { buscarJuego } from './juegos/registro'
import PantallaAcerca from './pantallas/PantallaAcerca.vue'
import PantallaAjustes from './pantallas/PantallaAjustes.vue'
import PantallaEjercicio from './pantallas/PantallaEjercicio.vue'
import PantallaEjercicios from './pantallas/PantallaEjercicios.vue'
import PantallaHistorial from './pantallas/PantallaHistorial.vue'
import PantallaHoy from './pantallas/PantallaHoy.vue'
import PantallaInicio from './pantallas/PantallaInicio.vue'
import PantallaJuego from './pantallas/PantallaJuego.vue'
import PantallaPrivacidad from './pantallas/PantallaPrivacidad.vue'
import PantallaRecuerdo from './pantallas/PantallaRecuerdo.vue'

declare module 'vue-router' {
  interface RouteMeta {
    titulo?: string
    /** Pantalla de juego: cuida la partida en curso. */
    partida?: boolean
  }
}

export const rutas = createRouter({
  history: createWebHistory(),
  scrollBehavior: (_a, _de, guardada) => guardada ?? { top: 0 },
  routes: [
    { path: '/', name: 'inicio', component: PantallaInicio },
    { path: '/hoy', component: PantallaHoy, meta: { titulo: 'Entrenar hoy' } },
    { path: '/recuerdo', component: PantallaRecuerdo, meta: { titulo: '¿Te acordás del pedido?' } },
    { path: '/ejercicios', component: PantallaEjercicios, meta: { titulo: 'Elegir ejercicios' } },
    { path: '/ejercicios/:juego', component: PantallaEjercicio, props: true, meta: { titulo: 'Ejercicio' } },
    {
      path: '/jugar/:juego/:modalidad',
      component: PantallaJuego,
      props: true,
      // INF-04: un juego que no existe lleva a la lista.
      beforeEnter: (a) => (buscarJuego(String(a.params.juego)) ? true : '/ejercicios'),
      meta: { titulo: 'Juego', partida: true },
    },
    { path: '/historial', component: PantallaHistorial, meta: { titulo: 'Historial' } },
    { path: '/ajustes', component: PantallaAjustes, meta: { titulo: 'Ajustes' } },
    { path: '/acerca', component: PantallaAcerca, meta: { titulo: 'Acerca de' } },
    { path: '/privacidad', component: PantallaPrivacidad, meta: { titulo: 'Privacidad' } },
    // INF-04: una dirección vieja o mal escrita no deja a nadie en una pantalla vacía.
    { path: '/:resto(.*)*', redirect: { name: 'inicio' } },
  ],
})

rutas.afterEach((a) => {
  document.title = a.meta.titulo ? `${a.meta.titulo} · Taller de Memoria` : 'Taller de Memoria'
})
