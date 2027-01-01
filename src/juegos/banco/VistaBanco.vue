<script setup lang="ts">
import { computed } from 'vue'
import { objeto } from '../../catalogo/objetos'
import ObjetoConNombre from '../../componentes/ObjetoConNombre.vue'
import type { PropsVista } from '../contratos'
import type { RespuestaBanco, RondaBanco } from './motor'

const props = defineProps<PropsVista<RondaBanco, RespuestaBanco>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaBanco] }>()

const casilleros = computed(() => Array.from({ length: props.ronda.lado ** 2 }, (_, i) => i))
const observando = computed(() => props.paso?.tipo === 'observar')
const indice = computed(() => props.paso?.indice ?? 0)
const piezaEn = (casillero: number) => props.ronda.piezas.find((p) => p.casillero === casillero)
const ubicadaEn = (casillero: number) => {
  const i = props.respuesta.indexOf(casillero)
  return i < 0 ? undefined : props.ronda.piezas[i]
}
const lugar = (casillero: number) =>
  `Fila ${Math.floor(casillero / props.ronda.lado) + 1}, columna ${(casillero % props.ronda.lado) + 1}`
const ocupadoPorOtra = (casillero: number) => {
  const i = props.respuesta.indexOf(casillero)
  return i >= 0 && i !== indice.value
}
const bien = (casillero: number) => ubicadaEn(casillero)?.casillero === casillero

const fallas = computed(() =>
  props.ronda.piezas
    .map((pieza, i) => ({ id: pieza.id, casillero: pieza.casillero, puesto: props.respuesta[i] ?? null }))
    .filter((f) => f.puesto !== f.casillero),
)

const elegir = (casillero: number) =>
  emit('cambiar', props.respuesta.map((valor, i) => (i === indice.value ? casillero : valor)))
</script>

<template>
  <ul v-if="observando || !paso" class="tablero" data-tablero :style="{ '--columnas': ronda.lado }">
    <li v-for="c in casilleros" :key="c">
      <div
        class="casillero"
        :class="{ hueco: !piezaEn(c), bien: !paso && piezaEn(c) && bien(c), casi: !paso && piezaEn(c) && !bien(c) }"
      >
        <span class="solo-lector">{{ lugar(c) }}: {{ piezaEn(c) ? '' : 'vacío' }}</span>
        <ObjetoConNombre v-if="piezaEn(c)" :id="piezaEn(c)!.id" />
        <span v-if="!paso && piezaEn(c)" class="marca">
          {{ bien(c) ? '✓' : '✗' }}<span class="solo-lector">{{ bien(c) ? 'bien' : 'era acá' }}</span>
        </span>
      </div>
    </li>
  </ul>
  <template v-else>
    <p>Tocá el lugar donde estaba.</p>
    <ul class="tablero" data-tablero :style="{ '--columnas': ronda.lado }">
      <li v-for="c in casilleros" :key="c">
        <button
          class="casillero"
          :class="{ elegido: respuesta[indice] === c }"
          type="button"
          :aria-pressed="respuesta[indice] === c"
          :disabled="ocupadoPorOtra(c)"
          :aria-label="lugar(c) + (ubicadaEn(c) ? `: ${objeto(ubicadaEn(c)!.id).nombre}` : '')"
          :data-opcion="c"
          @click="elegir(c)"
        >
          <ObjetoConNombre v-if="ubicadaEn(c)" :id="ubicadaEn(c)!.id" />
        </button>
      </li>
    </ul>
  </template>
  <ul v-if="!paso && fallas.length" class="fallas">
    <li v-for="falla in fallas" :key="falla.id">
      ✗ {{ objeto(falla.id).nombre }}: pusiste {{ falla.puesto === null ? 'nada' : lugar(falla.puesto).toLowerCase() }}.
    </li>
  </ul>
</template>

<style scoped>
.tablero {
  --casillero: v-bind("ronda.lado === 3 ? '104px' : '100px'");
}

.marca {
  position: absolute;
  top: 0;
  right: 4px;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.2;
}

.fallas {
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
