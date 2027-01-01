<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import Pagina from '../componentes/Pagina.vue'
import { claveProgreso, useDatos } from '../datos/useDatos'
import { buscarJuego, buscarModalidad, posicionNivel } from '../juegos/registro'

const props = defineProps<{ juego: string }>()
const store = useDatos()
const juego = buscarJuego(props.juego)
const elegida = ref(juego?.modalidades[0]?.id)
const modalidad = computed(() => juego && buscarModalidad(juego, elegida.value))
const clave = computed(() => claveProgreso(props.juego, modalidad.value?.id ?? ''))
const progreso = computed(() => store.datos.progreso[clave.value])
const posicion = computed(() => (modalidad.value ? posicionNivel(modalidad.value, progreso.value?.nivel) : 0))

function guardar(nivel: string, fijo: boolean) {
  store.guardarProgreso(clave.value, { nivel, fijo, bien: 0, mal: 0 })
}
const nivelActual = () => modalidad.value?.niveles[posicion.value]?.id ?? ''
</script>

<template>
  <Pagina :titulo="juego?.nombre ?? 'No encontramos ese ejercicio'" volver="/ejercicios">
    <template v-if="juego && modalidad">
      <p>{{ juego.descripcion }}</p>

      <fieldset v-if="juego.modalidades.length > 1" class="tarjeta opciones-lista">
        <legend>Modalidad</legend>
        <label v-for="m in juego.modalidades" :key="m.id" class="opcion">
          <input v-model="elegida" type="radio" name="modalidad" :value="m.id" />
          <span><strong>{{ m.nombre }}</strong><br />{{ m.descripcion }}</span>
        </label>
      </fieldset>

      <div class="tarjeta nivel">
        <label for="nivel"><strong>Nivel</strong></label>
        <select
          id="nivel"
          :value="nivelActual()"
          @change="guardar(($event.target as HTMLSelectElement).value, progreso?.fijo ?? false)"
        >
          <option v-for="(nivel, i) in modalidad.niveles" :key="nivel.id" :value="nivel.id">
            {{ i + 1 }} de {{ modalidad.niveles.length }}
          </option>
        </select>
        <label class="opcion">
          <input
            type="checkbox"
            :checked="progreso?.fijo ?? false"
            @change="guardar(nivelActual(), ($event.target as HTMLInputElement).checked)"
          />
          <span>Quedarme siempre en este nivel</span>
        </label>
      </div>

      <div class="jugar">
        <RouterLink class="boton principal" :to="`/jugar/${juego.id}/${modalidad.id}`">Jugar</RouterLink>
      </div>
    </template>
  </Pagina>
</template>

<style scoped>
.opciones-lista,
.nivel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.5rem;
}

.opcion {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 48px;
}

.opcion input {
  flex: none;
  width: 26px;
  height: 26px;
  accent-color: var(--color-principal);
}

select {
  min-height: 56px;
  padding: 0 0.6rem;
  border: 2px solid var(--color-principal);
  border-radius: 10px;
  background: var(--color-superficie);
  color: inherit;
  font: inherit;
}

.jugar {
  position: sticky;
  bottom: 0;
  padding: 0.5rem 0;
  background: var(--color-fondo);
}
</style>
