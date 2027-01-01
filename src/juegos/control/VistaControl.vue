<script setup lang="ts">
import { computed } from 'vue'
import type { PropsVista } from '../contratos'
import DibujoPieza from './DibujoPieza.vue'
import { describir, type RespuestaControl, type RondaControl } from './motor'

const props = defineProps<PropsVista<RondaControl, RespuestaControl>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaControl] }>()

// CON-05: 328 px de alto libres en 360×560; el casillero sale de la cantidad de filas del nivel.
const casillero = computed(() => {
  const filas = Math.ceil(props.ronda.piezas.length / props.ronda.columnas)
  return `${Math.min(104, Math.floor((328 - 8 * (filas - 1)) / filas))}px`
})
const modelo = computed(() => describir(props.ronda.modelo))
const igual = (i: number) => describir(props.ronda.piezas[i]!) === modelo.value
const iguales = computed(() => props.ronda.piezas.filter((_, i) => igual(i)).length)
const marcada = (i: number) => props.respuesta.includes(i)
const alternar = (i: number) =>
  emit('cambiar', marcada(i) ? props.respuesta.filter((r) => r !== i) : [...props.respuesta, i])
const resultado = (i: number) => {
  if (igual(i)) return marcada(i) ? { clase: 'bien', signo: '✓', texto: 'bien' } : { clase: 'casi', signo: '○', texto: 'faltó marcarla' }
  return marcada(i) ? { clase: 'casi', signo: '✗', texto: 'no era igual' } : { clase: '', signo: '', texto: '' }
}
</script>

<template>
  <div class="modelo">
    <span class="modelo__pieza"><DibujoPieza :pieza="ronda.modelo" /></span>
    <p>
      <strong>Modelo</strong><span class="solo-lector" data-modelo>{{ modelo }}</span><br />
      <!-- CTR-02: la pista cuenta lo marcado, sin decir si está bien. -->
      <template v-if="pista">Hay {{ iguales }} iguales. Marcaste {{ respuesta.length }}.</template>
      <template v-else-if="paso">Marcaste {{ respuesta.length }}.</template>
      <template v-else>✓ bien · ○ faltó · ✗ no era</template>
    </p>
  </div>
  <ul class="tablero" data-tablero :style="{ '--columnas': ronda.columnas }">
    <li v-for="(pieza, i) in ronda.piezas" :key="i">
      <button
        v-if="paso"
        class="casillero"
        :class="{ elegido: marcada(i) }"
        type="button"
        :aria-pressed="marcada(i)"
        :aria-label="describir(pieza)"
        :data-opcion="i"
        @click="alternar(i)"
      >
        <DibujoPieza :pieza="pieza" />
      </button>
      <div v-else class="casillero" :class="resultado(i).clase">
        <DibujoPieza :pieza="pieza" />
        <span class="solo-lector">{{ describir(pieza) }}{{ resultado(i).texto && `, ${resultado(i).texto}` }}</span>
        <strong v-if="resultado(i).signo" class="signo" aria-hidden="true">{{ resultado(i).signo }}</strong>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.tablero {
  --casillero: v-bind(casillero);
}

.modelo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.modelo__pieza {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: 4px solid var(--color-principal);
  border-radius: 8px;
  background: var(--color-superficie);
}

.elegido {
  --fondo-pieza: var(--color-elegido);
}

.bien {
  --fondo-pieza: var(--color-bien-fondo);
}

.casi {
  --fondo-pieza: var(--color-casi-fondo);
}

.signo {
  position: absolute;
  top: 0;
  right: 0;
  width: 22px;
  border-radius: 0 0 0 6px;
  background: var(--color-superficie);
  font-size: 18px;
  line-height: 22px;
  text-align: center;
}
</style>
