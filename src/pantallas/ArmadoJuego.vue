<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRouter } from 'vue-router'
import BarraJuego from '../componentes/BarraJuego.vue'
import BotonVoz from '../componentes/BotonVoz.vue'
import Camion from '../componentes/Camion.vue'
import Confirmacion from '../componentes/Confirmacion.vue'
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
import { useHoy } from '../progresion/useHoy'
import { usePartida } from '../progresion/usePartida'
import { useSonido } from '../sonidos/sonidos'

const props = defineProps<{ juego: Juego<ParamsArmado, RondaArmado, RespuestaArmado>; modalidad: string }>()
const { seccion } = props.juego.armado!
const { motor } = props.juego
const store = useDatos()
const router = useRouter()
const hoy = useHoy()
const nivel = usePartida(props.juego, props.modalidad)
const { posicion, aviso } = nivel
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
const enHoy = computed(() => hoy.ejercicios.value.some((e) => e.juego.id === props.juego.id))

const consigna = computed(() => {
  if (!jugando.value) return '¡Arrancó!'
  if (actual.value === 1) return listas.value ? '¡Ahí están juntas! Tocá Encender.' : motor.consigna(ronda.value, paso.value)
  if (elegida.value) return `Ahora tocá dónde va ${seccion.piezas[elegida.value]!.con}.`
  if (completo.value) return `¡Listo! Tocá ${paso.value.boton}.`
  const nada = enBandeja(ronda.value, respuesta.value).length === ronda.value.bandeja.length
  return nada ? motor.consigna(ronda.value, paso.value) : 'Elegí otra pieza.'
})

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
  ronda.value = motor.generar(nivel.abrir() as ParamsArmado, azarNuevo())
  respuesta.value = motor.respuestaVacia(ronda.value)
  etapa.value = 'armar'
  actual.value = 0
  elegida.value = null
  fallidas.value = []
  explicacion.value = null
  jugadoMs = 0
  desde = Date.now()
  void enfocar('[data-pieza]')
}

function explicar(problema: string, va: string, boton: string, demora: number) {
  etapa.value = 'probando'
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
  nivel.registrar(correccion, 0, jugadoMs)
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
  <div ref="raiz" class="ruta">
    <BarraJuego @volver="volver" @sonido="alternar" @ayuda="conEjemplo = true" />
    <main class="ruta__zona" :aria-label="juego.nombre">
      <h1 class="solo-lector">{{ juego.nombre }}</h1>
      <p v-if="store.aviso" class="aviso" role="status">{{ store.aviso }}</p>

      <div v-if="etapa !== 'explicar' && etapa !== 'festejo'" class="consigna">
        <div>
          <p class="consigna__nivel">Nivel {{ posicion + 1 }} de {{ nivel.total }}</p>
          <h2 data-consigna aria-live="polite">{{ consigna }}</h2>
        </div>
        <BotonVoz :texto="consigna" />
      </div>

      <component
        :is="juego.vista"
        v-bind="juego.armado"
        :data-paso="jugando ? 'responder' : undefined"
        :data-numero="jugando ? intentos : undefined"
        :ronda="ronda"
        :respuesta="respuesta"
        :paso="etapa === 'armar' ? paso : null"
        :pista="false"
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
      <button class="boton-ruta" type="button" data-principal @click="arreglar">{{ explicacion.boton }}</button>
    </div>

    <div v-else-if="etapa === 'festejo'" class="cartel bien" role="alertdialog" aria-labelledby="festejo">
      <div class="pista"><Camion /></div>
      <h2 id="festejo">¡Arrancó! ¡Sos un gran mecánico!</h2>
      <p>{{ resultado.aciertos }} de {{ resultado.objetivos }} piezas bien de primera.</p>
      <p v-if="aviso === 'subio'" role="status"><strong>Pasás al nivel {{ posicion + 2 }}.</strong></p>
      <RouterLink v-if="enHoy" class="boton-ruta" to="/hoy" data-principal>Volver a Entrenar hoy</RouterLink>
      <button class="boton-ruta" :class="{ claro: enHoy }" type="button" :data-principal="enHoy ? undefined : ''" @click="empezar">
        {{ aviso === 'subio' ? `Seguir: nivel ${posicion + 2}` : 'Armar otra vez' }}
      </button>
      <button v-if="aviso === 'ofrecer-bajar'" class="boton-ruta claro" type="button" @click="bajar">
        Algo más tranquilo: nivel {{ posicion }}
      </button>
      <RouterLink v-if="!enHoy" class="boton-ruta claro" to="/ejercicios">Otro ejercicio</RouterLink>
    </div>

    <footer v-else class="pie">
      <button
        class="boton-ruta rojo"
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
    <Confirmacion v-if="saliendo" titulo="¿Salir del ejercicio?" aceptar="Salir" @aceptar="confirmarSalida" @cancelar="saliendo = false">
      <p>El armado sin terminar no se guarda.</p>
      <button v-if="posicion > 0" class="boton" type="button" @click="bajar">Bajar al nivel {{ posicion }}</button>
    </Confirmacion>
  </div>
</template>

<style scoped>
.ruta {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 30rem;
  min-height: 100dvh;
  margin: 0 auto;
  background: var(--ruta-cielo);
  color: var(--ruta-tinta);
  font-family: var(--ruta-letra);
  font-weight: 700;
  line-height: 1.2;
}

.ruta__zona {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 0 10px 6px;
}

.consigna {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 70px;
  padding: 5px 10px 5px 14px;
  border-radius: 12px;
  background: #fff;
}

.consigna > div {
  min-width: 0;
}

.consigna__nivel {
  font-size: 0.75rem;
}

.consigna h2 {
  font-size: min(1.05rem, 11vw);
  font-weight: 900;
  line-height: 1.12;
}

.pie {
  padding: 0 12px 8px;
}

.lista {
  animation: titila 0.7s infinite alternate;
}

/* Titila sólo el borde: si cambiara de tamaño costaría acertarle. */
@keyframes titila {
  to {
    box-shadow:
      inset 0 0 0 3px var(--fondo),
      inset 0 0 0 8px var(--ruta-amarillo);
  }
}

.cartel {
  position: relative;
  display: grid;
  gap: 8px;
  padding: 10px 14px 12px;
  border-top: 8px solid var(--ruta-amarillo);
  background: #fff;
  text-align: center;
}

.cartel.bien {
  border-color: var(--ruta-cartel);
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
  background: linear-gradient(var(--ruta-cielo) 60%, #56616a 60%);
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
