<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import BarraJuego from '../componentes/BarraJuego.vue'
import BotonesFinal from '../componentes/BotonesFinal.vue'
import BotonVoz from '../componentes/BotonVoz.vue'
import CierreNivel from '../componentes/CierreNivel.vue'
import Camion from '../componentes/Camion.vue'
import Confirmacion from '../componentes/Confirmacion.vue'
import Consigna from '../componentes/Consigna.vue'
import Ejemplo from '../componentes/Ejemplo.vue'
import Papelitos from '../componentes/Papelitos.vue'
import { useDatos } from '../datos/useDatos'
import {
  devolver,
  diagnosticar,
  enBandeja,
  juntas,
  primerIntento,
  sumarFallidas,
  type ParamsArmado,
  type RespuestaArmado,
  type RondaArmado,
} from '../juegos/armado/motor'
import { azarNuevo } from '../juegos/azar'
import type { Juego } from '../juegos/contratos'
import { diaLocal } from '../progresion/hoy'
import { alTerminar } from '../progresion/recuerdo'
import { usePartida } from '../progresion/usePartida'
import { useGuia, type Guia } from '../sesion/guia'
import { useSonido } from '../sonidos/sonidos'

const props = defineProps<{ juego: Juego<ParamsArmado, RondaArmado, RespuestaArmado>; modalidad: string }>()
const { seccion } = props.juego.armado!
const { motor } = props.juego
const store = useDatos()
const router = useRouter()
const nivel = usePartida(props.juego, props.modalidad)
const { posicion, cierre } = nivel
const { sonar, alternar } = useSonido(['tomar', 'poner', 'girar', 'burro', 'casi', 'motor', 'festejo', 'bocina'])

/** `probando` es lo que tarda el burro en saberse si arranca. */
type Etapa = 'armar' | 'probando' | 'explicar' | 'anda' | 'festejo'
const etapa = ref<Etapa>('armar')
const ronda = shallowRef<RondaArmado>(motor.generar(nivel.abrir() as ParamsArmado, azarNuevo()))
const respuesta = shallowRef<RespuestaArmado>(motor.respuestaVacia(ronda.value))
const actual = ref(0)
const elegida = ref<string | null>(null)
const fallidas = ref<string[]>([])
const explicacion = ref<{ problema: string; va: string; boton: string } | null>(null)
const resultado = ref({ aciertos: 0, objetivos: 0 })
/** Veces que se probó: cambia con cada toque del botón grande. */
const intentos = ref(0)
const conEjemplo = ref(store.datos.ejemplos?.[props.juego.id] !== diaLocal(new Date()))
const saliendo = ref(false)
const raiz = useTemplateRef<HTMLElement>('raiz')
/** SES-08: señala dónde tocar. */
const guia = ref<Guia>(store.datos.practicados.includes(props.juego.id) ? null : 'primera')
/** SES-09: veces que se explicó cada problema en este armado. */
const repetidos = ref<Record<string, number>>({})
const ofreceAyuda = computed(() => !guia.value && (repetidos.value[explicacion.value?.problema ?? ''] ?? 0) >= 2)

const pasos = computed(() => motor.pasos(ronda.value))
const paso = computed(() => pasos.value[actual.value]!)
const jugando = computed(() => etapa.value !== 'anda' && etapa.value !== 'festejo')
const completo = computed(() => ronda.value.piezas.every((lugar) => respuesta.value.puestas[lugar]))
const listas = computed(() => (actual.value === 1 ? juntas(respuesta.value) : completo.value))
const fallas = computed(() =>
  etapa.value === 'probando' || etapa.value === 'explicar'
    ? Object.entries(respuesta.value.puestas).flatMap(([lugar, pieza]) => (lugar === pieza ? [] : [lugar]))
    : [],
)

const consigna = computed(() => {
  if (!jugando.value) return '¡Arrancó!'
  if (actual.value === 1) return listas.value ? '¡Ahí están juntas! Tocá Encender.' : motor.consigna(ronda.value, paso.value)
  if (elegida.value) return `Ahora tocá dónde va ${seccion.piezas[elegida.value]!.con}.`
  if (completo.value) return `¡Listo! Tocá ${paso.value.boton}.`
  const nada = enBandeja(ronda.value, respuesta.value).length === ronda.value.bandeja.length
  return nada ? motor.consigna(ronda.value, paso.value) : 'Elegí otra pieza.'
})

/** El próximo toque que arma bien: la pieza, su lugar, el giro o el botón. */
function proximoToque(): string | null {
  if (!guia.value || etapa.value !== 'armar') return null
  if (listas.value && !malPuesta.value) return '[data-principal]'
  if (actual.value === 1) return `[data-girar="${respuesta.value.giro < 0 ? 1 : -1}"]`
  if (elegida.value)
    return ronda.value.piezas.includes(elegida.value) ? `[data-lugar="${elegida.value}"]` : `[data-pieza="${elegida.value}"]`
  if (malPuesta.value) return `[data-lugar="${malPuesta.value}"]`
  const pieza = enBandeja(ronda.value, respuesta.value).find((id) => ronda.value.piezas.includes(id))
  return pieza ? `[data-pieza="${pieza}"]` : '[data-principal]'
}
const malPuesta = computed(() => Object.entries(respuesta.value.puestas).find(([lugar, pieza]) => lugar !== pieza)?.[0])
useGuia(raiz, proximoToque)

let relojes: ReturnType<typeof setTimeout>[] = []
const en = (ms: number, hacer: () => void) => relojes.push(setTimeout(hacer, ms))
const frenar = () => {
  relojes.forEach(clearTimeout)
  relojes = []
}

// La duración sólo cuenta con la página a la vista.
let jugadoMs = 0
let desde = Date.now()
const medir = () => {
  jugadoMs += desde ? Date.now() - desde : 0
  desde = 0
}
const alOcultar = () => (document.hidden ? medir() : (desde = Date.now()))
onMounted(() => document.addEventListener('visibilitychange', alOcultar))
onBeforeUnmount(() => {
  frenar()
  document.removeEventListener('visibilitychange', alOcultar)
})

async function enfocar(selector: string) {
  await nextTick()
  raiz.value?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
}

function empezar() {
  frenar()
  nivel.empezar()
  ronda.value = motor.generar(nivel.abrir() as ParamsArmado, azarNuevo())
  respuesta.value = motor.respuestaVacia(ronda.value)
  etapa.value = 'armar'
  actual.value = 0
  elegida.value = null
  fallidas.value = []
  explicacion.value = null
  guia.value = null
  repetidos.value = {}
  jugadoMs = 0
  desde = Date.now()
  void enfocar('[data-pieza]')
}

function explicar(problema: string, va: string, boton: string, demora: number) {
  etapa.value = 'probando'
  repetidos.value = { ...repetidos.value, [problema]: (repetidos.value[problema] ?? 0) + 1 }
  sonar(paso.value.boton === 'Encender' ? 'burro' : 'girar')
  sonar('casi', demora / 1000)
  en(demora + 50, () => {
    explicacion.value = { problema, va, boton }
    etapa.value = 'explicar'
    void enfocar('[data-principal]')
  })
}

// ARM-02: se puede probar siempre; si algo está mal, explica un solo problema.
function probar() {
  if (etapa.value !== 'armar') return
  elegida.value = null
  intentos.value += 1
  if (actual.value === 1) {
    if (juntas(respuesta.value)) return arrancar()
    return explicar(
      'Las marcas no están juntas.',
      'Así, la chispa salta a destiempo. Girá el volante hasta que queden una frente a la otra.',
      'Arreglarlo',
      1000,
    )
  }
  fallidas.value = sumarFallidas(fallidas.value, ronda.value, respuesta.value)
  const problema = diagnosticar(seccion, ronda.value, respuesta.value)
  if (problema)
    return explicar(
      problema.problema,
      problema.va,
      problema.tipo === 'falta' ? 'Seguir' : 'Arreglarlo',
      paso.value.boton === 'Encender' ? 1000 : 300,
    )
  if (actual.value < pasos.value.length - 1) {
    actual.value += 1
    sonar('poner')
    return void enfocar('[data-girar]')
  }
  arrancar()
}

// SES-09: la ayuda se ofrece, nunca se da sola.
function aceptarAyuda() {
  guia.value = 'ayuda'
  arreglar()
}

// ARM-03: vuelven a la bandeja sólo las mal puestas.
function arreglar() {
  if (actual.value === 0) respuesta.value = devolver(respuesta.value)
  explicacion.value = null
  etapa.value = 'armar'
  void enfocar(actual.value === 1 ? '[data-girar]' : '[data-pieza]')
}

/** Segundos desde que se toca Encender. */
const TIEMPOS = { motor: 0.85, festejo: 2.2, bocina: 6 }
function arrancar() {
  etapa.value = 'anda'
  medir()
  // ARM-04: cuenta el primer intento de cada pieza.
  const correccion = motor.corregir(ronda.value, primerIntento(ronda.value, fallidas.value))
  resultado.value = correccion
  store.practicado(props.juego.id)
  // SES-08: la guía de la primera vez suma como cualquier armado; SES-09: la que se pidió, no.
  nivel.registrar(correccion, Number(guia.value === 'ayuda'), jugadoMs)
  nivel.terminar()
  store.guardarRecuerdo(alTerminar(store.datos.recuerdo, null))
  sonar('burro')
  sonar('motor', TIEMPOS.motor)
  sonar('festejo', TIEMPOS.festejo)
  sonar('bocina', TIEMPOS.bocina)
  en(2100, () => {
    etapa.value = 'festejo'
    void enfocar('[data-principal]')
  })
}

function bajar() {
  nivel.bajar()
  saliendo.value = false
  empezar()
}

// SES-05: sólo se pregunta si hay algo armado que se perdería.
let salir = false
onBeforeRouteLeave(() => {
  if (salir || !jugando.value || !Object.keys(respuesta.value.puestas).length) return true
  saliendo.value = true
  return false
})
const volver = () => router.push(`/ejercicios/${props.juego.id}`)
function confirmarSalida() {
  salir = true
  void router.push('/ejercicios')
}

function cerrarEjemplo() {
  conEjemplo.value = false
  void enfocar('[data-pieza], [data-girar], [data-principal]')
}
</script>

<template>
  <div ref="raiz" class="partida">
    <BarraJuego @volver="volver" @sonido="alternar" @ayuda="conEjemplo = true" />
    <main class="partida__zona" :aria-label="juego.nombre">
      <h1 class="solo-lector">{{ juego.nombre }}</h1>
      <p v-if="store.aviso" class="aviso" role="status">{{ store.aviso }}</p>

      <Consigna v-if="etapa !== 'explicar' && etapa !== 'festejo'" :texto="consigna">
        Nivel {{ posicion + 1 }} de {{ nivel.total }}{{ guia && jugando ? '. Tocá lo marcado.' : '' }}
      </Consigna>

      <component
        :is="juego.vista"
        v-bind="juego.armado"
        :class="{ festeja: etapa === 'festejo' }"
        :data-paso="jugando ? 'responder' : undefined"
        :data-numero="jugando ? intentos : undefined"
        :ronda="ronda"
        :respuesta="respuesta"
        :paso="etapa === 'armar' ? paso : null"
        :pista="!!guia"
        :elegida="elegida"
        :andando="!jugando"
        :fallas="fallas"
        @cambiar="respuesta = $event"
        @elegir="elegida = $event"
        @accion="sonar($event)"
        @completo="enfocar('[data-principal]')"
      />
    </main>

    <div v-if="etapa === 'explicar' && explicacion" class="cartel" role="alertdialog" aria-labelledby="problema" aria-describedby="va">
      <div class="cartel__texto">
        <div>
          <h2 id="problema">Casi. {{ explicacion.problema }}</h2>
          <p id="va">{{ explicacion.va }}</p>
        </div>
        <BotonVoz :texto="`Casi. ${explicacion.problema} ${explicacion.va}`" />
      </div>
      <button class="boton principal" type="button" data-principal @click="arreglar">{{ explicacion.boton }}</button>
      <button v-if="ofreceAyuda" class="boton" type="button" @click="aceptarAyuda">Mostrame dónde va</button>
    </div>

    <div v-else-if="etapa === 'festejo'" class="cartel bien" role="alertdialog" aria-labelledby="festejo">
      <div class="pista"><Camion /></div>
      <h2 id="festejo">¡Arrancó! ¡Sos un gran mecánico!</h2>
      <p>{{ resultado.aciertos }} de {{ resultado.objetivos }} piezas bien de primera.</p>
      <CierreNivel v-if="cierre" :cierre="cierre" :posicion="posicion" :total="nivel.total" />
      <BotonesFinal @otra="empezar" />
    </div>

    <footer v-else class="partida__pie">
      <button
        class="boton principal rojo"
        :class="{ lista: listas && jugando }"
        type="button"
        :data-principal="conEjemplo ? undefined : ''"
        :disabled="etapa !== 'armar'"
        @click="probar"
      >
        {{ paso.boton }}
      </button>
    </footer>

    <Papelitos v-if="etapa === 'festejo'" />
    <Ejemplo v-if="conEjemplo" :juego="juego" @cerrar="cerrarEjemplo" />
    <Confirmacion
      v-if="saliendo"
      titulo="¿Salir del juego?"
      aceptar="Salir"
      cancelar="Seguir jugando"
      @aceptar="confirmarSalida"
      @cancelar="saliendo = false"
    >
      <p>El armado sin terminar no se guarda.</p>
      <template #mas>
        <button v-if="posicion > 0" class="boton" type="button" @click="bajar">Bajar al nivel {{ posicion }}</button>
      </template>
    </Confirmacion>
  </div>
</template>

<style scoped>
/* El motor andando deja lugar para el cartel y los dos botones. */
.partida .festeja {
  flex-basis: 8rem;
  min-height: 8rem;
}

.lista {
  animation: titila 0.7s infinite alternate;
}

/* Titila sólo el borde: si cambiara de tamaño costaría acertarle. */
@keyframes titila {
  to {
    box-shadow:
      inset 0 0 0 3px var(--cartel),
      inset 0 0 0 8px var(--color-luz);
  }
}

.cartel {
  position: relative;
  display: grid;
  gap: 8px;
  padding: 10px 14px 12px;
  border-top: 8px solid var(--color-luz);
  background: #fff;
  text-align: center;
}

.cartel.bien {
  border-color: var(--color-principal);
}

.cartel__texto {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
}

.cartel h2 {
  font-size: min(1.2rem, 11vw);
  font-weight: 900;
  line-height: 1.08;
}

.cartel p {
  font-size: 0.95rem;
}

.pista {
  position: relative;
  height: 60px;
  overflow: hidden;
  margin: -10px -14px 0;
  background: linear-gradient(var(--color-fondo) 60%, #56616a 60%);
}

.pista svg {
  position: absolute;
  bottom: 5px;
  left: 0;
  height: 50px;
  animation: pasa 4.5s linear infinite;
}

@keyframes pasa {
  from {
    transform: translateX(-110px);
  }

  to {
    transform: translateX(32rem);
  }
}

@media (max-height: 620px) {
  .pista {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .lista,
  .pista svg {
    animation: none;
  }

  .pista svg {
    left: 30%;
  }
}
</style>
