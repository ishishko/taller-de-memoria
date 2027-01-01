<script setup lang="ts">
import { buscarJuego } from '../juegos/registro'
import ArmadoJuego from './ArmadoJuego.vue'
import RondasJuego from './RondasJuego.vue'

const props = defineProps<{ juego: string; modalidad: string }>()
const encontrado = buscarJuego(props.juego)
if (!encontrado) throw new Error(`No existe el juego ${props.juego}`)
const juego = encontrado
</script>

<template>
  <ArmadoJuego v-if="juego.armado" :juego="juego" :modalidad="modalidad" />
  <RondasJuego v-else :juego="juego" :modalidad="modalidad" />
</template>
