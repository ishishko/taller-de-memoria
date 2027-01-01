<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRouter } from 'vue-router'
import Avance from '../componentes/Avance.vue'
import BarraJuego from '../componentes/BarraJuego.vue'
import BotonesFinal from '../componentes/BotonesFinal.vue'
import Confirmacion from '../componentes/Confirmacion.vue'
import Consigna from '../componentes/Consigna.vue'
import Ejemplo from '../componentes/Ejemplo.vue'
import Escena from '../componentes/Escena.vue'
import Papelitos from '../componentes/Papelitos.vue'
import { useDatos } from '../datos/useDatos'
import { azarNuevo } from '../juegos/azar'
import type { Correccion, Juego } from '../juegos/contratos'
import { diaLocal } from '../progresion/hoy'
import { alTerminar } from '../progresion/recuerdo'
import { useHoy } from '../progresion/useHoy'
import { usePartida } from '../progresion/usePartida'
import { useGuia } from '../sesion/guia'
import * as sesion from '../sesion/maquina'
import { useSonido } from '../sonidos/sonidos'

const RONDAS = 3
const props = defineProps<{ juego: Juego; modalidad: string }>()
const router = useRouter()
const store = useDatos()

const juego = props.juego
const nivel = usePartida(juego, props.modalidad)
const { posicion, aviso: avisoNivel } = nivel
const { sonar, alternar } = useSonido(['tomar', 'poner', 'casi', 'festejo'])
const hoy = useHoy()

const estado = ref(sesion.crear({ practicado: store.datos.practicados.includes(juego.id), total: RONDAS }))
const ronda = shallowRef<unknown>(null)
const respuesta = shallowRef<unknown>(null)
const correccion = ref<Correccion | null>(null)
const resultados = ref<Correccion[]>([])
const saliendo = ref(false)
const conEjemplo = ref(store.datos.ejemplos?.[juego.id] !== diaLocal(new Date()))
/** SES-08: la ronda señala dónde tocar. Es la de práctica o la que se pidió con ayuda. */
const guiada = ref(false)
/** SES-09: rondas seguidas con algún error, sin haber pedido ayuda. */
const conErrores = ref(0)
const raiz = useTemplateRef<HTMLElement>('raiz')
const zona = useTemplateRef<HTMLElement>('zona')

const paso = computed(() => estado.value.pasos[estado.value.actual] ?? null)
const jugando = computed(() => estado.value.etapa === 'jugando')
const consigna = computed(() => (ronda.value && paso.value ? juego.motor.consigna(ronda.value, paso.value) : ''))
const listo = computed(
  () => !!paso.value && (paso.value.tipo === 'observar' || juego.motor.listo(ronda.value, respuesta.value, paso.value)),
)
const boton = computed(() => paso.value?.boton ?? (paso.value?.tipo === 'observar' ? 'Estoy listo' : 'Confirmar'))
const conPista = computed(() => estado.value.pistaEn === estado.value.actual)
const puedeAyuda = computed(() => sesion.puedePedirAyuda(estado.value, juego.ayuda))
const momento = computed(() => {
  if (estado.value.practica) return 'Práctica, sin puntaje. Tocá lo marcado.'
  return `Nivel ${posicion.value + 1}${guiada.value ? '. Tocá lo marcado.' : ''}`
})

useGuia(raiz, () => {
  if (!guiada.value || !jugando.value || estado.value.pausada || !paso.value) return null
  const opcion =
    paso.value.tipo === 'responder' ? (juego.guia?.(ronda.value, respuesta.value, paso.value) ?? null) : null
  return opcion === null ? '[data-principal]' : `[data-opcion="${opcion}"]`
})

// SES-06: el límite es opcional y la pausa detiene la cuenta.
const restan = ref(0)
/** Pasos ya confirmados en la ronda: cambia en cada uno, aunque la consigna se repita. */
const numero = ref(0)
let reloj: ReturnType<typeof setInterval> | undefined
let jugadoMs = 0
let desde = 0

watch(
  () => [estado.value.etapa, estado.value.actual, estado.value.jugadas, estado.value.practica] as const,
  () => {
    clearInterval(reloj)
    restan.value = 0
    const limite = store.datos.ajustes.limiteObservar
    if (!jugando.value || paso.value?.tipo !== 'observar' || !limite) return
    restan.value = limite
    reloj = setInterval(() => {
      if (estado.value.pausada || conEjemplo.value) return
      restan.value -= 1
      if (restan.value <= 0) avanzar()
    }, 1000)
  },
)

const medir = () => {
  if (desde) jugadoMs += Date.now() - desde
  desde = 0
}

async function enfocar() {
  await nextTick()
  window.scrollTo({ top: 0 })
  zona.value?.focus({ preventScroll: true })
}

function prepararRonda() {
  if (estado.value.practica) guiada.value = true
  // La práctica es siempre del primer nivel (SES-01).
  ronda.value = juego.motor.generar(nivel.abrir(estado.value.practica), azarNuevo())
  respuesta.value = juego.motor.respuestaVacia(ronda.value)
  correccion.value = null
  estado.value = sesion.empezarRonda(estado.value, juego.motor.pasos(ronda.value))
  numero.value = 0
  jugadoMs = 0
  desde = Date.now()
  void enfocar()
}

function comenzar() {
  estado.value = sesion.comenzar(estado.value)
  prepararRonda()
}

function abrirEjemplo() {
  medir()
  conEjemplo.value = true
}

// SES-07: el ejemplo reemplaza a las instrucciones; al cerrarlo se empieza, o se sigue donde se estaba.
function cerrarEjemplo() {
  conEjemplo.value = false
  if (estado.value.etapa === 'explicacion') return comenzar()
  desde = Date.now()
  void enfocar()
}

function responder(nueva: unknown) {
  respuesta.value = nueva
  sonar('tomar')
}

function avanzar() {
  if (!jugando.value || !listo.value) return
  numero.value += 1
  estado.value = sesion.avanzar(estado.value)
  if (estado.value.etapa === 'revisar') terminarRonda()
  else sonar('poner')
  void enfocar()
}

function terminarRonda() {
  medir()
  const resultado = juego.motor.corregir(ronda.value, respuesta.value)
  correccion.value = resultado
  sonar(resultado.precision === 1 ? 'poner' : 'casi')
  if (estado.value.practica) {
    store.practicado(juego.id)
    return
  }
  resultados.value.push(resultado)
  // SES-08: una ronda guiada se guarda como hecha con ayuda, así no sube de nivel sola.
  const ayudas = estado.value.ayudas + Number(guiada.value)
  conErrores.value = resultado.precision === 1 || ayudas ? 0 : conErrores.value + 1
  nivel.registrar(resultado, ayudas, jugadoMs)
}

// PRO-02: bajar es siempre una decisión de la persona.
function bajarNivel() {
  nivel.bajar()
  conErrores.value = 0
  if (jugando.value) repetir()
  else seguirDespues()
}

function seguirDespues() {
  guiada.value = false
  seguirAhora()
}

// SES-09: la ayuda se ofrece, nunca se da sola.
function seguirConAyuda() {
  conErrores.value = 0
  guiada.value = true
  seguirAhora()
}

function seguirAhora() {
  estado.value = sesion.cerrarRevision(estado.value)
  if (estado.value.etapa === 'preparar') return prepararRonda()
  // PRO-05: el pedido recién jugado espera a que se termine otro juego.
  const nuevo = ronda.value && juego.recuerdo ? juego.recuerdo(ronda.value) : null
  store.guardarRecuerdo(alTerminar(store.datos.recuerdo, nuevo))
  sonar('festejo')
  void enfocar()
}

function pedirAyuda() {
  estado.value = sesion.pedirAyuda(estado.value, juego.ayuda)
  void enfocar()
}

function repetir() {
  saliendo.value = false
  estado.value = sesion.repetir(estado.value)
  prepararRonda()
}

function otraPartida() {
  resultados.value = []
  estado.value = sesion.otraPartida(estado.value)
  prepararRonda()
}

function pausar() {
  if (!jugando.value || estado.value.pausada) return
  medir()
  estado.value = sesion.pausar(estado.value)
  void enfocar()
}

function seguir() {
  estado.value = sesion.seguir(estado.value)
  desde = Date.now()
  void enfocar()
}

// SES-05: la guarda del router frena Atrás sin agregar entradas al historial.
let salir = false
onBeforeRouteLeave(() => {
  if (salir || !jugando.value) return true
  pausar()
  saliendo.value = true
  return false
})

function confirmarSalida() {
  salir = true
  void router.push('/ejercicios')
}

function quedarse() {
  saliendo.value = false
  seguir()
}

const volver = () => router.push(`/ejercicios/${juego.id}`)
const alOcultar = () => document.hidden && pausar()
onMounted(() => {
  document.addEventListener('visibilitychange', alOcultar)
  if (!conEjemplo.value) comenzar()
})
onBeforeUnmount(() => {
  clearInterval(reloj)
  document.removeEventListener('visibilitychange', alOcultar)
})

const total = computed(() => ({
  aciertos: resultados.value.reduce((suma, r) => suma + r.aciertos, 0),
  objetivos: resultados.value.reduce((suma, r) => suma + r.objetivos, 0),
}))
</script>

<template>
  <div ref="raiz" class="partida">
    <BarraJuego @volver="volver" @sonido="alternar" @ayuda="abrirEjemplo" />
    <main ref="zona" class="partida__zona" tabindex="-1" :aria-label="juego.nombre">
      <h1 class="solo-lector">{{ juego.nombre }}</h1>
      <p v-if="store.aviso && !jugando" class="aviso" role="status">{{ store.aviso }}</p>

      <Consigna v-if="estado.pausada" texto="En pausa">La ronda queda como está.</Consigna>

      <template v-else-if="jugando">
        <Consigna :texto="consigna" :data-paso="paso?.tipo" :data-numero="numero">
          <span>{{ momento }}</span>
          <span v-if="restan" aria-hidden="true">{{ restan }} s</span>
          <Avance v-if="!estado.practica" :ronda="estado.jugadas + 1" :total="estado.total" />
        </Consigna>
        <component
          :is="juego.vista"
          :key="`${estado.jugadas}-${estado.practica}`"
          :ronda="ronda"
          :respuesta="respuesta"
          :paso="paso"
          :pista="conPista"
          @cambiar="responder"
        />
      </template>

      <template v-else-if="estado.etapa === 'revisar' && correccion">
        <Consigna :texto="correccion.precision === 1 ? '¡Bien hecho!' : 'Casi. Mirá cómo era.'">
          <span>{{ correccion.aciertos }} de {{ correccion.objetivos }}</span>
        </Consigna>
        <p v-if="avisoNivel === 'subio'" class="aviso" role="status">
          <strong>Pasás al nivel {{ posicion + 2 }}.</strong>
        </p>
        <!-- SES-09, PRO-02: se ofrece ayuda o un nivel menos; seguir igual es el botón de siempre. -->
        <div v-if="conErrores >= 2 || avisoNivel === 'ofrecer-bajar'" class="aviso ofertas" role="status">
          <p>¿Te ayudo en la próxima?</p>
          <button class="boton" type="button" @click="seguirConAyuda">Sí, mostrame dónde tocar</button>
          <button v-if="avisoNivel === 'ofrecer-bajar'" class="boton" type="button" @click="bajarNivel">
            Bajar al nivel {{ posicion }}
          </button>
        </div>
        <component :is="juego.vista" :ronda="ronda" :respuesta="respuesta" :paso="null" :pista="false" />
      </template>

      <template v-else-if="estado.etapa === 'resumen'">
        <Escena class="final" />
        <div class="resumen">
          <h2>¡Terminaste las {{ estado.total }} rondas!</h2>
          <p>{{ total.aciertos }} de {{ total.objetivos }} respuestas bien.</p>
          <RouterLink v-if="hoy.hayRecuerdo.value" class="boton" to="/recuerdo">¿Te acordás del pedido?</RouterLink>
        </div>
        <Papelitos />
      </template>
    </main>

    <footer v-if="estado.etapa !== 'explicacion'" class="partida__pie">
      <button v-if="estado.pausada" class="boton principal" type="button" :data-principal="conEjemplo ? undefined : ''" @click="seguir">
        Seguir
      </button>
      <template v-else-if="jugando">
        <button v-if="puedeAyuda" class="boton" type="button" @click="pedirAyuda">
          {{ juego.ayuda === 'pista' ? 'Pista' : 'Volver a mirar' }}
        </button>
        <button
          class="boton principal"
          type="button"
          :data-principal="conEjemplo ? undefined : ''"
          :disabled="!listo"
          @click="avanzar"
        >
          {{ boton }}
        </button>
      </template>
      <button v-else-if="estado.etapa === 'revisar'" class="boton principal" type="button" data-principal @click="seguirDespues">
        Siguiente
      </button>
      <BotonesFinal v-else @otra="otraPartida">Jugar otra vez</BotonesFinal>
    </footer>

    <Ejemplo v-if="conEjemplo" :juego="juego" @cerrar="cerrarEjemplo" />
    <Confirmacion
      v-if="saliendo"
      titulo="¿Salir del juego?"
      aceptar="Salir"
      cancelar="Seguir jugando"
      @aceptar="confirmarSalida"
      @cancelar="quedarse"
    >
      <p>La ronda sin terminar no se guarda.</p>
      <template #mas>
        <button class="boton" type="button" @click="repetir">Empezar otra ronda</button>
        <button v-if="posicion > 0" class="boton" type="button" @click="bajarNivel">Bajar al nivel {{ posicion }}</button>
      </template>
    </Confirmacion>
  </div>
</template>

<style scoped>
.ofertas,
.resumen {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

.final {
  flex: 1;
  margin: 0 -10px;
}

.resumen {
  padding: 8px;
  text-align: center;
}
</style>
