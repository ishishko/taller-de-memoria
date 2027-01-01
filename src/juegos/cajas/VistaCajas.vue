<script setup lang="ts">
import { computed } from 'vue'
import { objeto } from '../../catalogo/objetos'
import ObjetoConNombre from '../../componentes/ObjetoConNombre.vue'
import Opciones from '../../componentes/Opciones.vue'
import type { PropsVista } from '../contratos'
import type { RespuestaCajas, RondaCajas } from './motor'

const props = defineProps<PropsVista<RondaCajas, RespuestaCajas>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaCajas] }>()

const indice = computed(() => props.paso?.indice ?? 0)
const enOrden = computed(() =>
  props.ronda.cajas
    .map((caja, i) => ({ ...caja, elegida: props.respuesta[i] ?? null }))
    .sort((a, b) => a.numero - b.numero),
)
const elegida = computed(() => props.respuesta[indice.value] ?? null)
const elegir = (id: string) =>
  emit('cambiar', props.respuesta.map((valor, i) => (i === indice.value ? id : valor)))
</script>

<template>
  <Opciones v-if="paso?.tipo === 'responder'" :ids="ronda.opciones" :elegidas="elegida ? [elegida] : []" @elegir="elegir" />
  <ul v-else class="tablero" data-tablero :style="{ '--columnas': 3 }">
    <li v-for="caja in enOrden" :key="caja.numero">
      <div
        class="casillero caja"
        :class="{ bien: !paso && caja.elegida === caja.id, casi: !paso && caja.elegida !== caja.id }"
      >
        <span class="caja__numero"><span class="solo-lector">Caja </span>{{ caja.numero }}</span>
        <ObjetoConNombre :id="caja.id" />
        <span v-if="!paso" class="solo-lector">{{ caja.elegida === caja.id ? ', bien' : ', era esta' }}</span>
      </div>
    </li>
  </ul>
  <ul v-if="!paso" class="fallas">
    <li v-for="caja in enOrden.filter((c) => c.elegida !== c.id)" :key="caja.numero">
      Caja {{ caja.numero }}: elegiste {{ caja.elegida ? objeto(caja.elegida).nombre : 'nada' }}.
    </li>
  </ul>
</template>

<style scoped>
.caja {
  border-top-width: 8px;
}

.caja__numero {
  position: absolute;
  top: 2px;
  left: 2px;
  min-width: 24px;
  border-radius: 6px;
  background: var(--color-principal);
  color: var(--color-superficie);
  font-size: 18px;
  font-weight: 700;
  line-height: 24px;
  text-align: center;
}

.fallas {
  display: grid;
  gap: 4px;
  padding: 0;
  list-style: none;
}
</style>
