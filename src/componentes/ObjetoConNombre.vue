<script setup lang="ts">
import { objeto } from '../catalogo/objetos'
import Dibujo from './Dibujo.vue'

defineProps<{ id: string }>()
</script>

<template>
  <span class="objeto">
    <span class="objeto__dibujo"><Dibujo :id="id" /></span>
    <span class="objeto__nombre">{{ objeto(id).nombre }}</span>
  </span>
</template>

<style scoped>
.objeto {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 100%;
}

.objeto__dibujo {
  width: min(56px, 56cqi);
  height: min(56px, 56cqi);
}

/* 16 px en los casilleros de 76 px o más; por debajo acompaña al casillero. */
.objeto__nombre {
  font-size: min(16px, 21.5cqi);
  font-weight: 700;
  line-height: 1.15;
  white-space: nowrap;
}
</style>
