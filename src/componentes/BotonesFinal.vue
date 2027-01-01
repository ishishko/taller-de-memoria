<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useHoy } from '../progresion/useHoy'

/** Al terminar se sigue en el mismo juego; cambiar queda a un toque (PRO-06). */
defineEmits<{ otra: [] }>()
const ruta = useRoute()
const { ejercicios, siguiente } = useHoy()
const enHoy = computed(() => ejercicios.value.some((e) => e.juego.id === ruta.params.juego))
</script>

<template>
  <button class="boton principal" type="button" data-principal @click="$emit('otra')">Seguir jugando</button>
  <RouterLink v-if="!enHoy" class="boton" to="/ejercicios">Otro juego</RouterLink>
  <RouterLink v-else-if="siguiente" class="boton" :to="siguiente.ruta">Siguiente juego</RouterLink>
  <RouterLink v-else class="boton" to="/hoy">Terminar por hoy</RouterLink>
</template>
