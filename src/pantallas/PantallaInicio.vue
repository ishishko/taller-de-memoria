<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useDatos } from '../datos/useDatos'

const store = useDatos()
</script>

<template>
  <div class="inicio">
    <main class="inicio__principal">
      <div class="inicio__titulo">
        <img src="/icono.svg" alt="" width="56" height="56" />
        <h1>Taller de Memoria</h1>
      </div>
      <p>
        Juegos de memoria, atención y razonamiento en un taller lleno de herramientas, repuestos y camiones.
        Gratis, sin registro y a tu ritmo.
      </p>
      <p v-if="store.aviso" class="aviso" role="status">{{ store.aviso }}</p>
      <nav class="inicio__acciones" aria-label="Principal">
        <RouterLink class="boton principal" to="/hoy">Entrenar hoy</RouterLink>
        <RouterLink class="boton" to="/ejercicios">Elegir ejercicios</RouterLink>
        <RouterLink class="boton" to="/historial">Historial</RouterLink>
      </nav>
    </main>
    <nav class="inicio__pie" aria-label="Más opciones">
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
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  max-width: 30rem;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 1rem 0.8rem 0.5rem;
}

.inicio__principal,
.inicio__acciones {
  display: grid;
  gap: 0.8rem;
}

.inicio__titulo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.inicio__pie {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 1rem;
}

.inicio__pie a {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
}
</style>
