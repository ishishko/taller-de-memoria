<script setup lang="ts">
import { RouterLink } from 'vue-router'
import Pagina from '../componentes/Pagina.vue'
</script>

<template>
  <Pagina titulo="Privacidad">
    <p>Tus datos quedan sólo en este dispositivo. No hay cuentas y nadie más los recibe.</p>
    <h2>Qué se guarda</h2>
    <p>
      De cada ronda: fecha, juego, nivel, aciertos, errores, ayudas y duración. También tus ajustes, el nivel de
      cada juego y el último pedido, para el recuerdo opcional. Nada personal ni de salud.
    </p>
    <h2>Cómo descargarlos o borrarlos</h2>
    <p>
      En <RouterLink to="/ajustes">Ajustes</RouterLink> podés descargar una copia, restaurarla o borrar todo.
      También se borran si borrás los datos del sitio en el navegador.
    </p>
    <h2>Qué no hay</h2>
    <p>Publicidad, estadísticas de uso, cookies ni contenido de otros sitios.</p>
    <h2>El servicio que aloja el sitio</h2>
    <p>
      Como en cualquier página, al abrirla el servicio de alojamiento recibe datos técnicos, como tu dirección IP.
      El sitio está en Cloudflare:
      <a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">ver su política de privacidad</a>.
    </p>
  </Pagina>
</template>
