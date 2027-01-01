<script setup lang="ts">
import { computed, nextTick, reactive, ref, useTemplateRef } from 'vue'
import type { PropsVista } from '../contratos'
import type { Caja, DibujoArmado } from './dibujo'
import { lugarCercano } from './cerca'
import Marcas from './Marcas.vue'
import Mecanismo from './Mecanismo.vue'
import { enBandeja, girar, poner, sacar, type RespuestaArmado, type RondaArmado, type Seccion } from './motor'

const props = withDefaults(
  defineProps<
    PropsVista<RondaArmado, RespuestaArmado> & {
      seccion: Seccion
      dibujo: DibujoArmado
      /** Pieza tomada con un toque, que espera su lugar. */
      elegida?: string | null
      andando?: boolean
      /** Lugares con una pieza equivocada, mientras se explica. */
      fallas?: readonly string[]
    }
  >(),
  { elegida: null, fallas: () => [] },
)
const emit = defineEmits<{
  cambiar: [respuesta: RespuestaArmado]
  elegir: [pieza: string | null]
  accion: [tipo: 'tomar' | 'poner' | 'girar']
  completo: []
}>()

const raiz = useTemplateRef<HTMLElement>('raiz')
const bandeja = computed(() => enBandeja(props.ronda, props.respuesta))
const silueta = computed(() => props.ronda.silueta || props.pista)
const enMarcas = computed(() => props.paso?.indice === 1 && !!props.dibujo.marcas)
const [vx, vy, ancho, alto] = props.dibujo.caja
const ubicar = ([x, y, w, h]: Caja) => ({
  left: `${((x - vx) / ancho) * 100}%`,
  top: `${((y - vy) / alto) * 100}%`,
  width: `${(w / ancho) * 100}%`,
  height: `${(h / alto) * 100}%`,
})
const nombre = (pieza?: string) => (pieza ? props.seccion.piezas[pieza]!.nombre : 'vacío')

function colocar(pieza: string, lugar: string) {
  emit('elegir', null)
  emit('accion', 'poner')
  emit('cambiar', poner(props.respuesta, pieza, lugar))
  void nextTick(() => {
    // Con el teclado se sigue con la pieza siguiente, sin volver a recorrer la pantalla.
    const siguiente = raiz.value?.querySelector<HTMLElement>('[data-pieza]')
    if (siguiente) siguiente.focus({ preventScroll: true })
    else emit('completo')
  })
}

function cercano(x: number, y: number): string | null {
  const lugares = [...(raiz.value?.querySelectorAll<HTMLElement>('[data-lugar]') ?? [])].map((boton) => {
    const { left, right, top, bottom } = boton.getBoundingClientRect()
    const id = boton.dataset.lugar!
    return { id, left, right, top, bottom, ocupado: !!props.respuesta.puestas[id] }
  })
  return lugarCercano(x, y, lugares)
}

function tocarLugar(evento: MouseEvent, propio: string) {
  // ARM-07: con el dedo vale el lugar más próximo; con el teclado (`detail` 0), el que tiene el foco.
  const lugar = evento.detail ? (cercano(evento.clientX, evento.clientY) ?? propio) : propio
  if (props.elegida) return colocar(props.elegida, lugar)
  const pieza = props.respuesta.puestas[lugar]
  if (!pieza) return
  emit('accion', 'tomar')
  emit('cambiar', sacar(props.respuesta, lugar))
}

function elegir(pieza: string) {
  if (arrastro) return
  emit('accion', 'tomar')
  emit('elegir', props.elegida === pieza ? null : pieza)
}

// Arrastre con eventos de puntero: sirve igual con dedo, lápiz y mouse.
/** Cuánto hay que mover para que sea un arrastre y no un toque. */
const UMBRAL = 9
/** La pieza se ve un poco por encima del dedo, y el lugar se busca ahí. */
const POR_ENCIMA = 22
const arrastre = reactive({ pieza: '', x: 0, y: 0 })
const apuntado = ref<string | null>(null)
let arrastro = false

function tomar(evento: PointerEvent, pieza: string) {
  arrastro = false
  if (evento.button) return
  const boton = evento.currentTarget as HTMLElement
  const [x0, y0] = [evento.clientX, evento.clientY]
  boton.setPointerCapture(evento.pointerId)

  const mover = ({ clientX, clientY }: PointerEvent) => {
    if (!arrastro && Math.hypot(clientX - x0, clientY - y0) < UMBRAL) return
    if (!arrastro) {
      arrastro = true
      emit('elegir', null)
      emit('accion', 'tomar')
    }
    Object.assign(arrastre, { pieza, x: clientX, y: clientY })
    apuntado.value = cercano(clientX, clientY - POR_ENCIMA)
  }
  const soltar = ({ type, clientX, clientY }: PointerEvent) => {
    boton.removeEventListener('pointermove', mover)
    boton.removeEventListener('pointerup', soltar)
    boton.removeEventListener('pointercancel', soltar)
    arrastre.pieza = ''
    apuntado.value = null
    const lugar = arrastro && type === 'pointerup' ? cercano(clientX, clientY - POR_ENCIMA) : null
    if (lugar) colocar(pieza, lugar)
  }
  boton.addEventListener('pointermove', mover)
  boton.addEventListener('pointerup', soltar)
  boton.addEventListener('pointercancel', soltar)
}

function mover(sentido: 1 | -1) {
  emit('accion', 'girar')
  emit('cambiar', girar(props.respuesta, sentido))
}
</script>

<template>
  <div ref="raiz" class="taller" :class="{ ancho: dibujo.ancho }">
    <Marcas v-if="enMarcas && !andando" :marcas="dibujo.marcas!" :giro="respuesta.giro" @girar="mover" />
    <template v-else>
      <div class="lado">
        <div class="motor" :class="{ apunta: elegida || arrastre.pieza }" :style="{ '--forma': ancho / alto }">
          <Mecanismo
            :dibujo="dibujo"
            :piezas="ronda.piezas"
            :puestas="respuesta.puestas"
            :silueta="silueta"
            :andando="andando"
          />
          <template v-if="paso">
            <button
              v-for="lugar in ronda.piezas"
              :key="lugar"
              class="lugar"
              :class="{
                libre: !respuesta.puestas[lugar],
                silueta: silueta && !respuesta.puestas[lugar],
                cerca: apuntado === lugar,
                falla: fallas.includes(lugar),
              }"
              type="button"
              :data-lugar="lugar"
              :aria-label="`Lugar ${dibujo.donde[lugar]}: ${nombre(respuesta.puestas[lugar])}`"
              :style="ubicar(dibujo.lugares[lugar]!)"
              @click="tocarLugar($event, lugar)"
            >
              <span v-if="!respuesta.puestas[lugar] && !silueta" aria-hidden="true">?</span>
            </button>
          </template>
        </div>
      </div>
      <ul v-if="paso" class="bandeja" :class="{ dos: !dibujo.ancho && ronda.bandeja.length > 3, muchas: ronda.bandeja.length > 6 }" aria-label="Piezas sueltas">
        <li v-for="pieza in bandeja" :key="pieza">
          <button
            class="pieza"
            :class="{ elegida: elegida === pieza, tomada: arrastre.pieza === pieza }"
            type="button"
            data-opcion
            :data-pieza="pieza"
            :aria-pressed="elegida === pieza"
            @pointerdown="tomar($event, pieza)"
            @click="elegir(pieza)"
          >
            <svg data-vivo :viewBox="dibujo.piezas[pieza]!.caja.join(' ')" aria-hidden="true" v-html="dibujo.piezas[pieza]!.d" />
            <span>{{ seccion.piezas[pieza]!.nombre }}</span>
          </button>
        </li>
      </ul>
    </template>
    <svg
      v-if="arrastre.pieza"
      class="arrastra"
      :viewBox="dibujo.piezas[arrastre.pieza]!.caja.join(' ')"
      :style="{ left: `${arrastre.x}px`, top: `${arrastre.y}px` }"
      aria-hidden="true"
      v-html="dibujo.piezas[arrastre.pieza]!.d"
    />
  </div>
</template>

<style scoped>
.taller {
  display: flex;
  flex: 1 1 13rem;
  gap: 8px;
  min-width: 0;
  min-height: 13rem;
}

.lado {
  display: grid;
  flex: 1;
  place-items: center;
  min-width: 0;
  container-type: size;
}

.motor {
  position: relative;
  width: min(100cqw, calc(100cqh * var(--forma)));
  aspect-ratio: var(--forma);
}

.lugar {
  position: absolute;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: none;
  color: var(--color-texto);
  font: inherit;
  font-size: min(1.3rem, 26px);
  font-weight: 900;
  cursor: pointer;
  touch-action: manipulation;
}

.lugar.libre {
  border: 2.5px dashed var(--color-texto);
  background: rgb(255 255 255 / 85%);
}

.lugar.silueta {
  background: rgb(255 255 255 / 15%);
}

.apunta .lugar.libre {
  background: rgb(255 210 31 / 87%);
  animation: late 0.8s infinite alternate;
}

.apunta .lugar.silueta {
  background: rgb(255 210 31 / 60%);
}

.motor .lugar.cerca {
  outline: 5px solid var(--color-principal);
  background: var(--color-luz);
}

.lugar.falla {
  border: 5px dashed var(--color-rojo);
}

@keyframes late {
  to {
    opacity: 0.65;
  }
}

.bandeja {
  display: grid;
  flex: none;
  align-content: center;
  grid-auto-rows: minmax(0, 112px);
  gap: 6px;
  width: 112px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.bandeja.dos {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  width: 168px;
}

.pieza {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;
  min-height: 48px;
  padding: 4px 1px 3px;
  border: 3px solid var(--color-texto);
  border-radius: 12px;
  background: #fff;
  color: var(--color-texto);
  font: inherit;
  overflow-wrap: normal;
  font-size: min(0.95rem, 19px);
  line-height: 1;
  cursor: pointer;
  /* Arrastrar una pieza no tiene que desplazar la página. */
  touch-action: none;
  user-select: none;
}

.pieza svg {
  flex: 1;
  width: 86%;
  min-height: 0;
  pointer-events: none;
}

.pieza.elegida {
  background: var(--color-luz);
  box-shadow: 0 0 0 4px var(--color-principal);
}

.pieza.tomada {
  opacity: 0.3;
}

.dos .pieza {
  font-size: min(0.72rem, 14.4px);
  letter-spacing: -0.4px;
}

.taller.ancho {
  flex-direction: column;
}

.ancho .bandeja {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: clamp(66px, 13.5dvh, 104px);
  width: 100%;
}

/* Con muchas piezas el lugar va para el dibujo. */
.muchas .pieza {
  padding: 1px;
  border-width: 2px;
  line-height: 0.95;
}

.ancho .bandeja.muchas {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: clamp(54px, 10.5dvh, 90px);
}

.ancho .muchas .pieza {
  font-size: min(0.72rem, 14.4px);
  letter-spacing: -0.4px;
}

.ancho .pieza {
  font-size: min(0.85rem, 17px);
}

.arrastra {
  position: fixed;
  z-index: 9;
  width: 96px;
  height: 96px;
  margin: -70px 0 0 -48px;
  filter: drop-shadow(0 6px 5px rgb(0 0 0 / 35%));
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .apunta .lugar.libre {
    animation: none;
  }
}
</style>
