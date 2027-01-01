<script setup lang="ts">
import { objeto } from '../../catalogo/objetos'
import Opciones from '../../componentes/Opciones.vue'
import type { PropsVista } from '../contratos'
import type { RespuestaPedido, RondaPedido } from './motor'

const props = defineProps<PropsVista<RondaPedido, RespuestaPedido>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaPedido] }>()

const alternar = (id: string) =>
  emit('cambiar', props.respuesta.includes(id) ? props.respuesta.filter((r) => r !== id) : [...props.respuesta, id])
</script>

<template>
  <!-- PED-01: se lee sólo el nombre; el dibujo aparece recién en las opciones. -->
  <ul v-if="paso?.tipo === 'observar'" class="pedido" data-tablero>
    <li v-for="id in ronda.objetivos" :key="id">{{ objeto(id).nombre }}</li>
  </ul>
  <template v-else>
    <p v-if="paso">Marcaste {{ respuesta.length }} de {{ ronda.objetivos.length }}.</p>
    <Opciones
      :ids="ronda.opciones"
      :elegidas="respuesta"
      :correctas="paso ? undefined : ronda.objetivos"
      @elegir="alternar"
    />
  </template>
</template>

<style scoped>
.pedido {
  padding: 0.4rem 1rem 0.4rem 2rem;
  border: 2px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-superficie);
}

.pedido li {
  padding: 0.3rem 0;
  font-weight: 700;
}
</style>
