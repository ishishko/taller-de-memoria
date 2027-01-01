<script setup lang="ts">
import { computed, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import type { DibujoArmado, Pose } from './dibujo'

const props = defineProps<{
  dibujo: DibujoArmado
  /** Las que pide el nivel; el resto ya está puesto. */
  piezas: readonly string[]
  puestas: Readonly<Record<string, string>>
  silueta: boolean
  andando: boolean
}>()
const svg = useTemplateRef<SVGSVGElement>('svg')
const quieta = props.dibujo.pose(0, 0)

const partes = computed(() =>
  props.dibujo.orden.flatMap((id) => {
    const puesta = !props.piezas.includes(id) || props.puestas[id] === id
    if (!puesta && (!props.silueta || props.puestas[id])) return []
    return [{ id, silueta: !puesta, d: props.dibujo.enSitio?.[id] ?? props.dibujo.piezas[id]!.d }]
  }),
)
/** Las mal puestas se ven adentro del lugar donde quedaron. */
const corridas = computed(() =>
  Object.entries(props.puestas)
    .filter(([lugar, pieza]) => lugar !== pieza)
    .map(([lugar, pieza]) => ({ lugar, caja: props.dibujo.lugares[lugar]!, ...trazo(pieza) })),
)
const trazo = (id: string) => ({ d: props.dibujo.piezas[id]!.d, vista: props.dibujo.piezas[id]!.caja.join(' ') })

// El movimiento cambia atributos a mano, cuadro por cuadro: volver a armar el dibujo entero trabaría un teléfono.
function mover({ mover, dientes, chispa }: Pose) {
  for (const parte of svg.value?.querySelectorAll('[data-g]') ?? []) {
    const id = (parte as SVGElement).dataset.g!
    if (id === 'chispa') parte.setAttribute('opacity', chispa ? '1' : '0')
    else if (id === 'dientes') parte.setAttribute('stroke-dashoffset', String(dientes ?? 0))
    else if (mover[id] !== undefined) parte.setAttribute('transform', mover[id])
  }
}

const DURACION = 14_000
let cuadro = 0
function andar() {
  // Con «reducir movimiento» queda armado, sin girar.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return mover(props.dibujo.pose(0, 1))
  let [inicio, anterior, grados] = [0, 0, 0]
  const pintar = (ahora: number) => {
    inicio ||= ahora
    const pasado = ahora - inicio
    // Mientras suena el burro gira despacio; después toma velocidad.
    grados += Math.min(40, ahora - (anterior || ahora)) * (pasado < 900 ? 0.1 : props.dibujo.velocidad)
    anterior = ahora
    mover(props.dibujo.pose(grados, Math.min(1, pasado / 800)))
    if (pasado < DURACION) cuadro = requestAnimationFrame(pintar)
  }
  cuadro = requestAnimationFrame(pintar)
}

watch(
  () => props.andando,
  (anda) => {
    cancelAnimationFrame(cuadro)
    if (anda) andar()
    else mover(quieta)
  },
  { flush: 'post' },
)
onBeforeUnmount(() => cancelAnimationFrame(cuadro))
</script>

<template>
  <!-- v-html sólo con dibujos propios y fijos del código; nunca con datos de la persona. -->
  <svg ref="svg" class="mecanismo" :viewBox="dibujo.caja.join(' ')" aria-hidden="true">
    <g v-html="dibujo.fondo" />
    <g v-for="parte in partes" :key="parte.id" :class="{ silueta: parte.silueta }">
      <g :data-g="parte.id" :transform="quieta.mover[parte.id]" v-html="parte.d" />
    </g>
    <svg
      v-for="{ lugar, caja, vista, d } in corridas"
      :key="lugar"
      :viewBox="vista"
      :x="caja[0]"
      :y="caja[1]"
      :width="caja[2]"
      :height="caja[3]"
      v-html="d"
    />
  </svg>
</template>

<style scoped>
.mecanismo {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.silueta {
  filter: grayscale(1);
  opacity: 0.3;
}
</style>
