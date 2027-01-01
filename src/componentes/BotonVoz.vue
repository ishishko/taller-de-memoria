<script setup lang="ts">
import { useVoz } from '../sonidos/voz'

const props = defineProps<{ texto: string }>()
const { hay, leer } = useVoz()
</script>

<template>
  <button v-if="hay()" class="voz" type="button" aria-label="Escuchar" @click="leer(props.texto)">
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M4 14h8L23 5v30L12 26H4z" fill="currentColor" />
      <path d="M28 13q6 7 0 14M32 8q11 12 0 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" />
    </svg>
  </button>
</template>

<style scoped>
.voz {
  display: grid;
  flex: none;
  place-items: center;
  width: 54px;
  height: 54px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--color-principal);
  color: #fff;
  cursor: pointer;
}

svg {
  width: 32px;
}
</style>
