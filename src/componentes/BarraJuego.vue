<script setup lang="ts">
import { useDatos } from '../datos/useDatos'

defineEmits<{ volver: []; sonido: []; ayuda: [] }>()
const store = useDatos()
</script>

<template>
  <header class="barra">
    <button type="button" @click="$emit('volver')"><span aria-hidden="true">‹</span> Volver</button>
    <!-- SON-02: el sonido se apaga con un toque desde cualquier juego. -->
    <button type="button" aria-label="Sonido" :aria-pressed="store.datos.ajustes.sonido" @click="$emit('sonido')">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M15 31V8l18-4v22" fill="none" stroke="currentColor" stroke-width="4" />
        <circle cx="11" cy="31" r="6" fill="currentColor" />
        <circle cx="29" cy="27" r="6" fill="currentColor" />
        <path v-if="!store.datos.ajustes.sonido" d="M4 4l32 32" stroke="#a81d14" stroke-width="5" />
      </svg>
    </button>
    <button type="button" @click="$emit('ayuda')"><span aria-hidden="true">?</span> Ayuda</button>
  </header>
</template>

<style scoped>
.barra {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
}

button {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 48px;
  min-height: 48px;
  padding: 0 13px;
  border: 3px solid var(--color-texto);
  border-radius: 12px;
  background: #fff;
  color: var(--color-texto);
  font: inherit;
  font-size: 0.95rem;
  cursor: pointer;
}

svg {
  width: 26px;
}
</style>
