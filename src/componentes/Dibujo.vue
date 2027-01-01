<script setup lang="ts">
import { computed } from 'vue'
import { dibujos } from '../catalogo/dibujos'
import type { IdObjeto } from '../catalogo/objetos'

const props = defineProps<{ id: string }>()
const dibujo = computed(() => dibujos[props.id as IdObjeto])
</script>

<template>
  <!-- El cuerpo sale del catálogo del repositorio, nunca de datos de la persona. -->
  <svg class="dibujo" :viewBox="dibujo.caja" aria-hidden="true" focusable="false" v-html="dibujo.cuerpo"></svg>
</template>

<style scoped>
.dibujo {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentColor;
}
</style>
