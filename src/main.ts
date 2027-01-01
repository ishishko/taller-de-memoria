import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { prepararInstalacion } from './instalacion'
import { rutas } from './rutas'
import './estilos/base.css'
import './estilos/tablero.css'
import './estilos/partida.css'

prepararInstalacion()
const app = createApp(App).use(createPinia()).use(rutas)

await rutas.isReady()
// SES-05: si se entra directo a un juego, Inicio queda detrás para que Atrás no cierre el sitio.
const destino = rutas.currentRoute.value
if (destino.meta.partida && !window.history.state?.back) {
  await rutas.replace('/')
  await rutas.push(destino.fullPath)
}
app.mount('#app')
