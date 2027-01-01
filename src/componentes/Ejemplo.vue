<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import { useDatos } from '../datos/useDatos'
import type { EscenaEjemplo, Juego } from '../juegos/contratos'
import { diaLocal } from '../progresion/hoy'

// SES-07: el ejemplo usa el mismo tablero del juego, con una mano que toca; no hay que leer instrucciones.
const props = defineProps<{ juego: Juego }>()
const emit = defineEmits<{ cerrar: [] }>()
const store = useDatos()
const ejemplo = props.juego.ejemplo
const dialogo = useTemplateRef<HTMLDialogElement>('dialogo')
const demo = useTemplateRef<HTMLElement>('demo')
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches

const escena = shallowRef<EscenaEjemplo<unknown>>(ejemplo.inicio)
const dice = ref('')
const mano = ref({ left: '70%', top: '70%' })
const toca = ref(false)
const extras = computed(() =>
  props.juego.armado
    ? { ...props.juego.armado, elegida: escena.value.elegida, andando: escena.value.andando }
    : {},
)

/** Los tableros de rondas se dibujan a su tamaño y se achican para entrar; los de armado ya se adaptan. */
const ANCHO = 320
const lienzo = useTemplateRef<HTMLElement>('lienzo')
const escala = ref(1)
async function ajustar() {
  if (props.juego.armado) return
  await nextTick()
  const [hoja, marco] = [lienzo.value, lienzo.value?.parentElement]
  if (hoja && marco) escala.value = Math.min(1, marco.clientWidth / ANCHO, marco.clientHeight / hoja.offsetHeight)
}
const textoBoton = computed(() => {
  const paso = escena.value.paso
  return paso?.boton ?? (paso?.tipo === 'observar' ? 'Estoy listo' : ejemplo.boton)
})

let relojes: ReturnType<typeof setTimeout>[] = []
const en = (ms: number, hacer: () => void) => relojes.push(setTimeout(hacer, ms))
const frenar = () => {
  relojes.forEach(clearTimeout)
  relojes = []
}

function llevarMano(selector: string) {
  const objetivo = demo.value?.querySelector(selector === 'boton' ? '.demo__boton' : selector)
  if (!objetivo || !demo.value) return
  const [de, marco] = [objetivo.getBoundingClientRect(), demo.value.getBoundingClientRect()]
  mano.value = {
    left: `${de.left - marco.left + de.width / 2}px`,
    top: `${de.top - marco.top + de.height * 0.45}px`,
  }
}

/** Lo que tarda cada paso: la mano va, toca y se ve qué pasó. */
const PASO = 2900
function mostrar() {
  frenar()
  escena.value = ejemplo.inicio
  void ajustar()
  ejemplo.pasos.forEach((paso, i) => {
    en(i * PASO + 50, () => {
      dice.value = paso.dice
      llevarMano(paso.toca)
    })
    en(i * PASO + 1300, () => (toca.value = true))
    en(i * PASO + 1550, () => {
      toca.value = false
      escena.value = paso.luego
      void ajustar().then(() => {
        if (paso.toca !== 'boton') llevarMano(paso.toca)
      })
    })
  })
}

onMounted(() => {
  dialogo.value?.showModal()
  if (quieto) escena.value = ejemplo.pasos.at(-2)?.luego ?? ejemplo.inicio
  else mostrar()
  void ajustar()
})
onBeforeUnmount(frenar)

// DAT-06: vale para este juego y hasta que cambie el día.
const ocultar = ref(store.datos.ejemplos?.[props.juego.id] === diaLocal(new Date()))
function cerrar() {
  store.ocultarEjemplo(props.juego.id, ocultar.value ? diaLocal(new Date()) : null)
  emit('cerrar')
}
</script>

<template>
  <dialog ref="dialogo" class="ejemplo" aria-labelledby="ejemplo-titulo" @cancel.prevent="cerrar">
    <h2 id="ejemplo-titulo">{{ juego.nombre }}</h2>
    <div ref="demo" class="demo" :class="{ rondas: !juego.armado }" aria-hidden="true" inert>
      <div class="demo__marco">
        <div ref="lienzo" class="demo__lienzo" :style="juego.armado ? undefined : { transform: `scale(${escala})` }">
          <component
            :is="juego.vista"
            v-bind="extras"
            :ronda="ejemplo.ronda"
            :respuesta="escena.respuesta"
            :paso="escena.paso"
            :pista="false"
          />
        </div>
      </div>
      <span class="demo__boton" :class="{ rojo: juego.armado }">{{ textoBoton }}</span>
      <svg v-if="!quieto" class="mano" :class="{ toca }" :style="mano" viewBox="0 0 60 70">
        <path
          d="M20 8q0-7 6.500-7t6.500 7v22l16 4q8 2 7 11l-3 15q-2 9-11 9H29q-6 0-10-6L5 43q-3-6 2-8t9 3l4 5z"
          fill="#ffe0c2"
          stroke="#33200f"
          stroke-width="3.5"
          stroke-linejoin="round"
        />
      </svg>
    </div>
    <!-- Quien usa lector de pantalla o pidió menos movimiento tiene los pasos juntos, en orden. -->
    <p v-if="!quieto" class="dice" aria-hidden="true">{{ dice }}</p>
    <ol :class="quieto ? 'pasos' : 'solo-lector'">
      <li v-for="paso in ejemplo.pasos" :key="paso.dice">{{ paso.dice }}</li>
    </ol>
    <button class="boton principal" type="button" data-principal autofocus @click="cerrar">Empezar</button>
    <button v-if="!quieto" class="otra" type="button" @click="mostrar">Ver otra vez</button>
    <label><input v-model="ocultar" type="checkbox" /> No mostrar más hoy</label>
  </dialog>
</template>

<style scoped>
.ejemplo {
  width: min(calc(100% - 20px), 26rem);
  max-height: calc(100dvh - 12px);
  overflow: auto;
  padding: 10px 14px;
  border: 5px solid var(--color-texto);
  border-radius: 12px;
  background: #fff;
  color: var(--color-texto);
  font-weight: 700;
  text-align: center;
}

.ejemplo[open] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
}

.ejemplo::backdrop {
  background: rgb(0 0 0 / 65%);
}

h2 {
  font-size: min(1.35rem, 11vw);
  font-weight: 900;
}

.demo {
  position: relative;
  display: flex;
  height: clamp(190px, 38dvh, 300px);
  overflow: hidden;
  padding: 8px;
  border-radius: 10px;
  background: var(--color-fondo);
}

.demo__boton {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--color-principal);
  color: #fff;
  font-size: 17px;
}

.demo__boton.rojo {
  background: var(--color-rojo);
}

.demo__marco,
.demo__lienzo {
  display: flex;
  flex: 1;
  min-width: 0;
}

.demo.rondas {
  flex-direction: column;
  gap: 6px;
  height: clamp(210px, 42dvh, 330px);
}

.rondas .demo__marco {
  position: relative;
  min-height: 0;
  overflow: hidden;
}

.rondas .demo__lienzo {
  position: absolute;
  left: 50%;
  flex-direction: column;
  gap: 6px;
  width: 320px;
  margin-left: -160px;
  transform-origin: top center;
}

.rondas .demo__boton {
  position: static;
  align-self: center;
}

.demo :deep(.cadena) {
  height: 120px;
}

.demo :deep(.elegido) {
  background: var(--color-luz);
}

.demo :deep(.taller) {
  min-height: 0;
  margin-bottom: 0;
}

.demo :deep(.bandeja) {
  align-content: start;
  width: 84px;
}

.demo :deep(.ancho .bandeja) {
  grid-auto-rows: 62px;
  width: 100%;
}

.demo :deep(.pieza) {
  max-height: 88px;
  font-size: 14.4px;
  letter-spacing: -0.4px;
}

.mano {
  position: absolute;
  z-index: 2;
  width: 48px;
  margin: -4px 0 0 -20px;
  transition:
    left 0.9s,
    top 0.9s,
    transform 0.18s;
}

.mano.toca {
  transform: scale(0.8);
}

.dice {
  display: grid;
  place-items: center;
  min-height: 2.5em;
  font-size: 1rem;
  line-height: 1.15;
}

.pasos {
  display: grid;
  gap: 4px;
  padding-left: 1.3rem;
  font-size: 0.95rem;
  text-align: left;
}

.otra {
  min-height: 44px;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;
}

label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 44px;
  cursor: pointer;
}

input {
  flex: none;
  width: 28px;
  height: 28px;
  accent-color: var(--color-principal);
}
</style>
