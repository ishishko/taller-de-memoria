<script setup lang="ts">
import type { Pieza } from './motor'

defineProps<{ pieza: Pieza }>()

const contornos = {
  hexagono: 'M50 6 90 28v44L50 94 10 72V28z',
  circulo: 'M50 7a43 43 0 1 1 0 86 43 43 0 0 1 0-86z',
  cuadrado: 'M12 12h76v76H12z',
  triangulo: 'M50 6 96 90H4z',
}
const agujeros = {
  redondo: 'M50 42a15 15 0 1 1 0 30 15 15 0 0 1 0-30z',
  cuadrado: 'M36 43h28v28H36z',
  cruz: 'M44 38h12v13h13v12H56v13H44V63H31V51h13z',
  ninguno: '',
}
</script>

<template>
  <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <path :d="contornos[pieza.contorno]" fill="url(#m-blo)" stroke="#10242f" stroke-width="2.5" />
    <path v-if="pieza.agujero !== 'ninguno'" class="vacio" :d="agujeros[pieza.agujero]" />
    <path v-if="pieza.muescas >= 2" class="vacio" d="M0 50h24v16H0zM76 50h24v16H76z" />
    <path v-if="pieza.muescas === 4" class="vacio" d="M42 0h16v28H42zM42 82h16v18H42z" />
  </svg>
</template>

<style scoped>
svg {
  display: block;
  width: 82%;
  height: 82%;
}

.vacio {
  fill: var(--fondo-pieza, var(--color-superficie));
  stroke: #10242f;
  stroke-width: 2.5;
}
</style>
