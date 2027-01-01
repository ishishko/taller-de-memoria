<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useHoy } from '../progresion/useHoy'

/** Qué hacer al terminar: seguir con los juegos de hoy o repetir (PRO-06). El texto de repetir va en el contenido. */
defineEmits<{ otra: [] }>()
const ruta = useRoute()
const { ejercicios, siguiente } = useHoy()
const enHoy = computed(() => ejercicios.value.some((e) => e.juego.id === ruta.params.juego))
</script>

<template>
  <template v-if="enHoy">
    <RouterLink v-if="siguiente" class="boton principal" :to="siguiente.ruta" data-principal>Siguiente juego</RouterLink>
    <RouterLink v-else class="boton principal" to="/hoy" data-principal>Terminar por hoy</RouterLink>
    <button class="boton" type="button" @click="$emit('otra')"><slot /></button>
  </template>
  <template v-else>
    <button class="boton principal" type="button" data-principal @click="$emit('otra')"><slot /></button>
    <RouterLink class="boton" to="/ejercicios">Otro juego</RouterLink>
  </template>
</template>
