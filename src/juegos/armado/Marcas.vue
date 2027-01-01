<script setup lang="ts">
import type { DibujoArmado } from './dibujo'

// ARM-05: la marca del volante se lleva frente a la fija.
defineProps<{ marcas: NonNullable<DibujoArmado['marcas']>; giro: number }>()
defineEmits<{ girar: [sentido: 1 | -1] }>()
const sentidos = [
  { sentido: -1, nombre: 'Girar a la izquierda', d: 'M12 12a13 13 0 1 1-4 13M5 6l6 8 9-4' },
  { sentido: 1, nombre: 'Girar a la derecha', d: 'M28 12a13 13 0 1 0 4 13M35 6l-6 8-9-4' },
] as const
</script>

<template>
  <div class="marcas">
    <svg class="marcas__volante" :viewBox="marcas.caja.join(' ')" aria-hidden="true">
      <g v-html="marcas.fondo" />
      <g :transform="`rotate(${giro})`" v-html="marcas.gira" />
      <g v-html="marcas.frente" />
    </svg>
  </div>
  <div class="girar">
    <button
      v-for="{ sentido, nombre, d } in sentidos"
      :key="sentido"
      type="button"
      :aria-label="nombre"
      :data-girar="sentido"
      data-opcion
      @click="$emit('girar', sentido)"
    >
      <svg viewBox="0 0 40 40" aria-hidden="true"><path :d="d" fill="none" stroke="currentColor" stroke-width="4.5" /></svg>
    </button>
  </div>
</template>

<style scoped>
.marcas {
  position: relative;
  flex: 1 1 12rem;
  min-height: 9rem;
}

.marcas__volante {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.girar {
  display: grid;
  flex: none;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.girar button {
  display: grid;
  place-items: center;
  min-height: 76px;
  padding: 0;
  border: 3px solid var(--color-texto);
  border-radius: 12px;
  background: #fff;
  color: var(--color-texto);
  cursor: pointer;
  touch-action: manipulation;
}

.girar svg {
  width: 52px;
}
</style>
