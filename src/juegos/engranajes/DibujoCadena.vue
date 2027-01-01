<script setup lang="ts">
import { computed } from 'vue'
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
const engranaje = (() => {
  const lados: string[] = []
  for (let i = 0; i < DIENTES * 4; i++) {
    const angulo = (i / (DIENTES * 4)) * Math.PI * 2
    const radio = i % 4 < 2 ? RADIO : RADIO - 4
    lados.push(`${(Math.cos(angulo) * radio).toFixed(1)} ${(Math.sin(angulo) * radio).toFixed(1)}`)
  }
  return `M${lados.join('L')}z`
})()
</script>

<template>
  <svg :viewBox="caja" aria-hidden="true" focusable="false">
    <g v-for="(p, i) in puntos" :key="i" :transform="`translate(${p.x} ${p.y})`">
      <path :d="engranaje" class="metal" :class="{ ultimo: i === puntos.length - 1 }" />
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

.metal {
  fill: #5b6a76;
}

.ultimo {
  fill: var(--color-principal);
}

.tapa {
  fill: var(--color-superficie);
}

.correa {
  fill: none;
  stroke: #8a1c12;
  stroke-width: 4;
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
