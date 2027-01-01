<script setup lang="ts">
import type { PropsVista } from '../contratos'
import type { RespuestaOrden, RondaOrden } from './motor'

const props = defineProps<PropsVista<RondaOrden, RespuestaOrden>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaOrden] }>()

const agregar = (tarea: string) => emit('cambiar', [...props.respuesta, tarea])
const quitar = (tarea: string) => emit('cambiar', props.respuesta.filter((t) => t !== tarea))
function mover(i: number, hacia: number) {
  const lista = [...props.respuesta]
  const [tarea] = lista.splice(i, 1)
  if (tarea) lista.splice(hacia, 0, tarea)
  emit('cambiar', lista)
}
</script>

<template>
  <ol v-if="paso?.tipo === 'observar'" class="lista mirar" data-tablero>
    <li v-for="(tarea, i) in ronda.orden" :key="tarea">
      <strong>{{ i + 1 }}</strong><span data-tarea>{{ tarea }}</span>
    </li>
  </ol>

  <template v-else-if="paso">
    <ol v-if="respuesta.length" class="lista" aria-label="Tu orden">
      <li v-for="(tarea, i) in respuesta" :key="tarea" class="armada">
        <strong>{{ i + 1 }}</strong>
        <span>{{ tarea }}</span>
        <button type="button" :disabled="i === 0" :aria-label="`Subir ${tarea}`" @click="mover(i, i - 1)">▲</button>
        <button
          type="button"
          :disabled="i === respuesta.length - 1"
          :aria-label="`Bajar ${tarea}`"
          @click="mover(i, i + 1)"
        >
          ▼
        </button>
        <button type="button" :data-opcion="`Quitar ${tarea}`" :aria-label="`Quitar ${tarea}`" @click="quitar(tarea)">✕</button>
      </li>
    </ol>
    <ul v-if="respuesta.length < ronda.opciones.length" class="lista" aria-label="Tareas para ordenar">
      <li v-for="tarea in ronda.opciones.filter((t) => !respuesta.includes(t))" :key="tarea">
        <button class="boton" type="button" :data-opcion="tarea" @click="agregar(tarea)">{{ tarea }}</button>
      </li>
    </ul>
  </template>

  <ol v-else class="lista">
    <li v-for="(tarea, i) in ronda.orden" :key="tarea" class="revisada" :class="respuesta[i] === tarea ? 'bien' : 'casi'">
      <span><strong>{{ respuesta[i] === tarea ? '✓' : '○' }} {{ i + 1 }}.</strong> {{ tarea }}</span>
      <span v-if="respuesta[i] !== tarea">Pusiste: {{ respuesta[i] ?? 'nada' }}</span>
    </li>
  </ol>
</template>

<style scoped>
.lista {
  display: grid;
  gap: 6px;
  padding: 0;
  list-style: none;
}

.mirar {
  gap: 0;
  padding: 0.2rem 0.8rem;
  border: 2px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-superficie);
}

.mirar li {
  display: flex;
  gap: 0.6rem;
  padding: 0.35rem 0;
}

.armada {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) repeat(3, 44px);
  align-items: center;
  column-gap: 0;
  min-height: 48px;
  padding-left: 0.5rem;
  border: 2px solid var(--color-principal);
  border-radius: 8px;
  background: var(--color-elegido);
  font-size: 0.9rem;
  line-height: 1.15;
}

.armada strong {
  margin-right: 0.5rem;
}

.armada button {
  min-width: 44px;
  min-height: 48px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-principal);
  font: inherit;
  font-size: 18px;
  cursor: pointer;
}

.armada button:disabled {
  visibility: hidden;
}

.boton {
  min-height: 48px;
}

.revisada {
  display: grid;
  padding: 0.3rem 0.6rem;
  border-left: 6px solid;
}

.revisada.bien {
  border-color: var(--color-bien);
  background: var(--color-bien-fondo);
}

.revisada.casi {
  border-color: var(--color-casi);
  background: var(--color-casi-fondo);
}
</style>
