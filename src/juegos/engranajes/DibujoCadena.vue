<script setup lang="ts">
import { computed } from 'vue'
import { girar } from '../../catalogo/movimiento'
import { engranaje } from '../armado/metal'
import { giroDe, type Caso } from './motor'

/** `mostrar` son los engranajes cuyo giro se dibuja; el último lleva un signo de pregunta si no está. */
const props = defineProps<{ caso: Caso; mostrar: readonly number[] }>()

const RADIO = 22
const DIENTES = 10

const puntos = computed(() => {
  const inclinacion = { fila: 0, subida: -1, bajada: 1 }[props.caso.disposicion]
  const lista = [{ x: 0, y: 0 }]
  props.caso.uniones.forEach((union, i) => {
    const anterior = lista[i]!
    // En fila se alternan apenas para que los dientes encajen; con pendiente, siempre hacia el mismo lado.
    const angulo = inclinacion ? inclinacion * 0.5 : i % 2 ? -0.3 : 0.3
    const distancia = union === 'correa' ? RADIO * 3.3 : RADIO * 2 + 1
    lista.push({ x: anterior.x + Math.cos(angulo) * distancia, y: anterior.y + Math.sin(angulo) * distancia })
  })
  return lista
})
const caja = computed(() => {
  const margen = RADIO + 6
  const xs = puntos.value.map((p) => p.x)
  const ys = puntos.value.map((p) => p.y)
  const x = Math.min(...xs) - margen
  const y = Math.min(...ys) - margen
  return `${x} ${y} ${Math.max(...xs) + margen - x} ${Math.max(...ys) + margen - y}`
})
const correas = computed(() =>
  props.caso.uniones.flatMap((union, i) => {
    if (union !== 'correa') return []
    const a = puntos.value[i]!
    const b = puntos.value[i + 1]!
    const largo = Math.hypot(b.x - a.x, b.y - a.y)
    const n = { x: (-(b.y - a.y) / largo) * 11, y: ((b.x - a.x) / largo) * 11 }
    return [
      `M${a.x + n.x} ${a.y + n.y}L${b.x + n.x} ${b.y + n.y}A11 11 0 0 0 ${b.x - n.x} ${b.y - n.y}L${a.x - n.x} ${a.y - n.y}A11 11 0 0 0 ${a.x + n.x} ${a.y + n.y}z`,
    ]
  }),
)
const pieza = engranaje(RADIO, DIENTES, { centro: 5 })
/** CAT-03: giran sólo cuando ya se ve para qué lado va cada uno; antes sería dar la respuesta. */
const resuelta = computed(() => puntos.value.every((_, i) => props.mostrar.includes(i)))
const girando = (i: number) => (resuelta.value ? girar(0, 0, pieza, giroDe(props.caso, i) === 'izquierda' ? -1 : 1) : pieza)
</script>

<template>
  <svg :data-vivo="resuelta || undefined" :viewBox="caja" aria-hidden="true" focusable="false">
    <g v-for="(p, i) in puntos" :key="i" :transform="`translate(${p.x} ${p.y})`">
      <circle v-if="i === puntos.length - 1" :r="RADIO + 2.5" class="ultimo" />
      <g v-html="girando(i)" />
    </g>
    <path v-for="d in correas" :key="d" :d="d" class="correa" />
    <g v-for="(p, i) in puntos" :key="`giro-${i}`" :transform="`translate(${p.x} ${p.y})`">
      <g v-if="mostrar.includes(i)" :transform="giroDe(caso, i) === 'izquierda' ? 'scale(-1 1)' : undefined">
        <circle r="15" class="tapa" />
        <path d="M-8.500 5A10 10 0 1 1 7 7" class="flecha" />
        <path d="M1.500 5 12 3.500 8.500 13z" class="punta" />
      </g>
      <template v-else-if="i === puntos.length - 1">
        <circle r="15" class="tapa" />
        <text y="8" text-anchor="middle">?</text>
      </template>
      <circle v-else r="4" class="tapa" />
    </g>
  </svg>
</template>

<style scoped>
svg {
  display: block;
  width: 100%;
  height: 100%;
}

.ultimo {
  fill: var(--color-luz);
  stroke: var(--color-texto);
}

.tapa {
  fill: var(--color-superficie);
}

.correa {
  fill: none;
  stroke: #1d2429;
  stroke-width: 4.5;
}

.flecha {
  fill: none;
  stroke: var(--color-texto);
  stroke-width: 4;
}

.punta {
  fill: var(--color-texto);
}

text {
  fill: var(--color-texto);
  font-size: 23px;
  font-weight: 700;
}
</style>
