<script setup lang="ts">
import { computed, ref } from 'vue'
import Pagina from '../componentes/Pagina.vue'
import type { RegistroRonda } from '../datos/modelo'
import { useDatos } from '../datos/useDatos'
import { buscarJuego, buscarModalidad, posicionNivel } from '../juegos/registro'

const store = useDatos()
const POR_TANDA = 30
const visibles = ref(POR_TANDA)
const recientes = computed(() => [...store.datos.rondas].reverse())

const formatoDia = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
const formatoHora = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

const dias = computed(() => {
  const grupos: { dia: string; rondas: RegistroRonda[] }[] = []
  for (const ronda of recientes.value.slice(0, visibles.value)) {
    const dia = formatoDia.format(new Date(ronda.fecha))
    const ultimo = grupos.at(-1)
    if (ultimo?.dia === dia) ultimo.rondas.push(ronda)
    else grupos.push({ dia, rondas: [ronda] })
  }
  return grupos
})

function detalle(ronda: RegistroRonda): string {
  const juego = buscarJuego(ronda.juego)
  if (ronda.diferido) return 'Recuerdo del pedido'
  if (!juego) return 'Ejercicio retirado'
  const modalidad = buscarModalidad(juego, ronda.modalidad)
  const numero = `nivel ${posicionNivel(modalidad, ronda.nivel) + 1}`
  return juego.modalidades.length > 1 ? `${modalidad.nombre}, ${numero}` : numero.replace('n', 'N')
}
</script>

<template>
  <Pagina titulo="Historial">
    <p v-if="!recientes.length">Todavía no hay rondas guardadas. Aparecen acá cuando terminás una.</p>
    <section v-for="grupo in dias" :key="grupo.dia" class="dia">
      <h2>{{ grupo.dia }}</h2>
      <ul>
        <li v-for="ronda in grupo.rondas" :key="ronda.id" class="tarjeta">
          <strong>{{ buscarJuego(ronda.juego)?.nombre ?? ronda.juego }}</strong>
          <span>{{ detalle(ronda) }}</span>
          <span>
            {{ ronda.aciertos }} de {{ ronda.objetivos }}<template v-if="ronda.ayudas">, con ayuda</template>
            · {{ formatoHora.format(new Date(ronda.fecha)) }}
          </span>
        </li>
      </ul>
    </section>
    <button v-if="recientes.length > visibles" class="boton" type="button" @click="visibles += POR_TANDA">
      Ver más
    </button>
  </Pagina>
</template>

<style scoped>
.dia,
ul {
  display: grid;
  gap: 0.5rem;
}

h2::first-letter {
  text-transform: uppercase;
}

ul {
  padding: 0;
  list-style: none;
}

li {
  display: grid;
}
</style>
