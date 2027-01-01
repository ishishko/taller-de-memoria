<script setup lang="ts">
import { computed } from 'vue'
import { objeto } from '../../catalogo/objetos'
import ObjetoConNombre from '../../componentes/ObjetoConNombre.vue'
import Opciones from '../../componentes/Opciones.vue'
import type { PropsVista } from '../contratos'
import type { RespuestaFalta, RondaFalta } from './motor'

const props = defineProps<PropsVista<RondaFalta, RespuestaFalta>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaFalta] }>()

const indice = computed(() => props.paso?.indice ?? 0)
const tablero = computed(() => props.ronda.tableros[indice.value]!)
const respondiendo = computed(() => props.paso?.tipo === 'responder')
const elegida = computed(() => props.respuesta[indice.value] ?? null)
const elegir = (id: string) =>
  emit('cambiar', props.respuesta.map((valor, i) => (i === indice.value ? id : valor)))
</script>

<template>
  <template v-if="paso">
    <!-- Las opciones van primero para que estén a la vista también con 12 piezas. -->
    <Opciones
      v-if="respondiendo"
      class="de-a-dos"
      :ids="tablero.opciones"
      :elegidas="elegida ? [elegida] : []"
      @elegir="elegir"
    />
    <!-- El hueco queda en su lugar y las demás piezas no se mueven (FAL-01). -->
    <ul class="tablero" data-tablero :class="{ chico: respondiendo }" :style="{ '--columnas': 3 }">
      <li v-for="(id, i) in tablero.piezas" :key="id">
        <div class="casillero" :class="{ hueco: respondiendo && i === tablero.falta }">
          <template v-if="respondiendo && i === tablero.falta">
            <span aria-hidden="true">?</span><span class="solo-lector">Falta esta pieza</span>
          </template>
          <ObjetoConNombre v-else :id="id" />
        </div>
      </li>
    </ul>
  </template>
  <ol v-else class="revision">
    <li v-for="(t, i) in ronda.tableros" :key="i" class="tarjeta">
      <p>
        <strong>{{ respuesta[i] === t.piezas[t.falta] ? '✓ Bien' : '○ Casi' }}, tablero {{ i + 1 }}:</strong>
        faltaba {{ objeto(t.piezas[t.falta]!).nombre
        }}<template v-if="respuesta[i] !== t.piezas[t.falta]">
          y elegiste {{ respuesta[i] ? objeto(respuesta[i]!).nombre : 'nada' }}</template
        >.
      </p>
    </li>
  </ol>
</template>

<style scoped>
.de-a-dos {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.tablero {
  --casillero: 104px;
  --proporcion: 104 / 80;
}

.tablero.chico {
  --casillero: 84px;
  --proporcion: 1;
}

.hueco {
  font-size: 28px;
  font-weight: 700;
}

.revision {
  display: grid;
  gap: 8px;
  padding: 0;
  list-style: none;
}
</style>
