import { createApp } from 'vue'
import App from './App.vue'
import { rutas } from './rutas'
import './estilos/base.css'

createApp(App).use(rutas).mount('#app')
