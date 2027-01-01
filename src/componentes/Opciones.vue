<script setup lang="ts">
import { objeto } from '../catalogo/objetos'
import ObjetoConNombre from './ObjetoConNombre.vue'

/** Opciones con dibujo y nombre. Con `correctas` se muestran corregidas y no se pueden tocar. */
const props = defineProps<{ ids: readonly string[]; elegidas: readonly string[]; correctas?: readonly string[] }>()
const emit = defineEmits<{ elegir: [id: string] }>()

const resultado = (id: string) => {
  const correcta = props.correctas?.includes(id)
  const elegida = props.elegidas.includes(id)
  if (correcta && elegida) return { clase: 'bien', texto: '✓ bien' }
  if (correcta) return { clase: 'casi', texto: '✗ faltó' }
  if (elegida) return { clase: 'casi', texto: '✗ no iba' }
  return { clase: '', texto: '' }
}
</script>

<template>
  <ul class="opciones">
    <li v-for="id in ids" :key="id">
      <div v-if="correctas" class="casillero" :class="resultado(id).clase">
        <span class="corregida">
          <ObjetoConNombre :id="id" />
          <strong v-if="resultado(id).texto">{{ resultado(id).texto }}</strong>
        </span>
      </div>
      <button
        v-else
        class="casillero"
        :class="{ elegido: elegidas.includes(id) }"
        type="button"
        :aria-pressed="elegidas.includes(id)"
        :data-opcion="objeto(id).nombre"
        :data-id="id"
        @click="emit('elegir', id)"
      >
        <ObjetoConNombre :id="id" />
      </button>
    </li>
  </ul>
</template>

<style scoped>
.corregida {
  display: grid;
  justify-items: center;
  max-width: 100%;
  padding: 4px 0;
  font-size: min(0.8rem, 16cqi);
  line-height: 1.2;
}
</style>
