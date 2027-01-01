<script setup lang="ts">
import { computed } from 'vue'
import { PARTIDAS, type ResultadoProgreso } from '../progresion/niveles'

/** Cómo sigue el nivel: cuántas partidas van y cuántas faltan (PRO-01, PRO-02). `posicion` es el nivel recién jugado. */
const props = defineProps<{ cierre: ResultadoProgreso; posicion: number; total: number }>()

const nivel = computed(() => props.posicion + 1)
const repaso = computed(() => props.cierre.progreso.repaso ?? 0)
const ultimo = computed(() => nivel.value >= props.total)
const cuenta = computed(() => !props.cierre.aviso && !props.cierre.progreso.fijo && (repaso.value > 0 || !ultimo.value))
const hechas = computed(() => (repaso.value ? PARTIDAS - repaso.value : props.cierre.progreso.bien))
const partidas = (cantidad: number) => (cantidad === 1 ? 'una partida' : `${cantidad} partidas`)

const texto = computed(() => {
  const { aviso, progreso, buena } = props.cierre
  if (aviso === 'subio') return `¡Pasás al nivel ${nivel.value + 1}!`
  if (aviso === 'vuelve') return `¡Volvés al nivel ${nivel.value + 1}!`
  if (aviso === 'repaso') return `Ahora ${partidas(PARTIDAS)} en el nivel ${nivel.value - 1} y volvés al ${nivel.value}.`
  if (progreso.fijo) return `Te quedás en el nivel ${nivel.value}.`
  if (repaso.value) return `Te falta${repaso.value > 1 ? 'n' : ''} ${partidas(repaso.value)} para volver al nivel ${nivel.value + 1}.`
  if (ultimo.value) return 'Estás en el último nivel.'
  const faltan = PARTIDAS - progreso.bien
  return `${buena ? '¡Sumaste una!' : 'Esta no sumó.'} Te falta${faltan > 1 ? 'n' : ''} ${faltan === 1 ? 'una partida bien' : `${faltan} partidas bien`} para el nivel ${nivel.value + 1}.`
})
</script>

<template>
  <div class="cierre" role="status">
    <span v-if="cuenta" class="cierre__marcas" aria-hidden="true">
      <span v-for="i in PARTIDAS" :key="i" :class="{ hecha: i <= hechas }">{{ i <= hechas ? '✓' : i }}</span>
    </span>
    <strong>{{ texto }}</strong>
  </div>
</template>

<style scoped>
.cierre {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 10px;
  line-height: 1.15;
}

.cierre__marcas {
  display: flex;
  gap: 5px;
}

.cierre__marcas span {
  display: grid;
  place-items: center;
  width: 1.7em;
  height: 1.7em;
  border: 2px solid var(--color-texto);
  border-radius: 50%;
  background: #fff;
  font-weight: 800;
  line-height: 1;
}

.cierre__marcas .hecha {
  border-color: var(--color-principal);
  background: var(--color-principal);
  color: #fff;
}
</style>
