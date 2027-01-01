<script setup lang="ts">
import { computed } from 'vue'
import { objeto } from '../../catalogo/objetos'
import ObjetoConNombre from '../../componentes/ObjetoConNombre.vue'
import type { PropsVista } from '../contratos'
import { ANDENES, type RespuestaCamiones, type RondaCamiones } from './motor'

const props = defineProps<PropsVista<RondaCamiones, RespuestaCamiones>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaCamiones] }>()

const andenes = Array.from({ length: ANDENES }, (_, i) => i + 1)
const indice = computed(() => props.paso?.indice ?? 0)
/** Movimiento que se está contando; los camiones quedan ocultos para seguirlos de memoria. */
const movimiento = computed(() =>
  props.paso?.tipo === 'observar' && indice.value > 0 ? props.ronda.movimientos[indice.value - 1] : undefined,
)
const respondiendo = computed(() => props.paso?.tipo === 'responder')

function camionEn(anden: number): { id: string; bien: boolean } | undefined {
  if (movimiento.value) return undefined
  if (respondiendo.value) {
    const camion = props.ronda.camiones[props.respuesta.indexOf(anden)]
    return camion && { id: camion.id, bien: false }
  }
  const i = props.ronda.camiones.findIndex((c) => (props.paso ? c.inicio : c.final) === anden)
  const camion = props.ronda.camiones[i]
  return camion && { id: camion.id, bien: props.respuesta[i] === anden }
}
const deOtro = (anden: number) => {
  const i = props.respuesta.indexOf(anden)
  return i >= 0 && i !== indice.value
}
const fallas = computed(() =>
  props.ronda.camiones
    .map((c, i) => ({ id: c.id, final: c.final, puesto: props.respuesta[i] ?? null }))
    .filter((f) => f.puesto !== f.final),
)
const elegir = (anden: number) =>
  emit('cambiar', props.respuesta.map((valor, i) => (i === indice.value ? anden : valor)))
</script>

<template>
  <p v-if="movimiento">Movimiento {{ indice }} de {{ ronda.movimientos.length }}</p>
  <ul class="tablero" data-tablero :style="{ '--columnas': 3 }">
    <li v-for="anden in andenes" :key="anden">
      <component
        :is="respondiendo ? 'button' : 'div'"
        class="casillero anden"
        :class="{
          elegido: respondiendo && respuesta[indice] === anden,
          sale: movimiento?.desde === anden,
          llega: movimiento?.hasta === anden,
          bien: !paso && camionEn(anden)?.bien,
          casi: !paso && camionEn(anden) && !camionEn(anden)?.bien,
        }"
        :type="respondiendo ? 'button' : undefined"
        :disabled="respondiendo && deOtro(anden) ? true : undefined"
        :aria-pressed="respondiendo ? respuesta[indice] === anden : undefined"
        :data-opcion="respondiendo ? anden : undefined"
        @click="respondiendo && elegir(anden)"
      >
        <span class="anden__numero"><span class="solo-lector">Andén </span>{{ anden }}</span>
        <ObjetoConNombre v-if="camionEn(anden)" :id="camionEn(anden)!.id" />
        <strong v-if="movimiento?.desde === anden">Sale</strong>
        <strong v-if="movimiento?.hasta === anden">Llega</strong>
      </component>
    </li>
  </ul>
  <template v-if="!paso">
    <ul v-if="fallas.length" class="lista">
      <li v-for="falla in fallas" :key="falla.id">
        ✗ {{ objeto(falla.id).nombre }}: elegiste {{ falla.puesto ? `el andén ${falla.puesto}` : 'nada' }}.
      </li>
    </ul>
    <p>Salieron así: {{ ronda.camiones.map((c) => `${objeto(c.id).nombre} en el ${c.inicio}`).join(', ') }}.</p>
    <ol class="lista">
      <li v-for="(m, i) in ronda.movimientos" :key="i">{{ i + 1 }}. Del andén {{ m.desde }} al {{ m.hasta }}.</li>
    </ol>
  </template>
</template>

<style scoped>
.anden {
  align-items: end;
  padding-bottom: 6px;
}

.anden strong {
  margin: auto 0;
  font-size: min(1rem, 26cqi);
}

.anden__numero {
  position: absolute;
  top: 2px;
  left: 8px;
  font-size: 18px;
  font-weight: 700;
  line-height: 24px;
}

.sale {
  border: 4px dashed var(--color-principal);
}

.llega {
  border: 4px solid var(--color-principal);
  background: var(--color-elegido);
}

.lista {
  display: grid;
  gap: 4px;
  padding: 0;
  list-style: none;
}

button:disabled {
  color: inherit;
  cursor: default;
}
</style>
