<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import Escena from '../componentes/Escena.vue'
import { useDatos } from '../datos/useDatos'
import { useHoy } from '../progresion/useHoy'

const store = useDatos()
const { ejercicios, siguiente, jugar } = useHoy()
const hechos = computed(() => ejercicios.value.filter((e) => e.hecho).length)
</script>

<template>
  <div class="inicio">
    <Escena class="inicio__escena" />
    <main class="inicio__principal">
      <h1>Taller de Memoria</h1>
      <p v-if="store.aviso" class="aviso" role="status">{{ store.aviso }}</p>
      <!-- PRO-06: un solo botón para empezar; el juego y el nivel se eligen solos. -->
      <p>{{ siguiente ? `Ahora: ${jugar.juego.nombre}` : '¡Listo por hoy! Podés seguir jugando.' }}</p>
      <RouterLink class="boton principal jugar" :to="jugar.ruta">Jugar</RouterLink>
      <RouterLink class="boton" to="/ejercicios">Elegir un juego</RouterLink>
    </main>
    <nav class="inicio__pie" aria-label="Más opciones">
      <RouterLink to="/hoy">Hoy: {{ hechos }} de {{ ejercicios.length }}</RouterLink>
      <RouterLink to="/historial">Historial</RouterLink>
      <RouterLink to="/ajustes">Ajustes</RouterLink>
      <RouterLink to="/acerca">Acerca de</RouterLink>
      <RouterLink to="/privacidad">Privacidad</RouterLink>
    </nav>
  </div>
</template>

<style scoped>
.inicio {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 30rem;
  min-height: 100dvh;
  margin: 0 auto;
}

.inicio__escena {
  flex: 1;
}

.inicio__principal {
  display: grid;
  gap: 10px;
  padding: 14px 18px 8px;
  text-align: center;
}

h1 {
  font-size: min(1.7rem, 11vw);
}

.boton.jugar {
  min-height: 76px;
  font-size: min(1.6rem, 12vw);
}

.inicio__pie {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 20px;
  padding: 0 12px 6px;
}

.inicio__pie a {
  display: inline-flex;
  align-items: center;
  min-height: 46px;
}
</style>
