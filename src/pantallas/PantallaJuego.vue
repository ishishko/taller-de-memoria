<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRouter } from 'vue-router'
import Confirmacion from '../componentes/Confirmacion.vue'
import { claveProgreso, useDatos } from '../datos/useDatos'
import { azarNuevo } from '../juegos/azar'
import type { Correccion } from '../juegos/contratos'
import { buscarJuego, buscarModalidad, posicionNivel } from '../juegos/registro'
import { aplicarRonda, bajar, quedarse as limpiarCuentas } from '../progresion/niveles'
import { alTerminar } from '../progresion/recuerdo'
import { useHoy } from '../progresion/useHoy'
import * as sesion from '../sesion/maquina'
import { sonar } from '../sesion/sonido'

const RONDAS = 3
const props = defineProps<{ juego: string; modalidad: string }>()
const router = useRouter()
const store = useDatos()

const encontrado = buscarJuego(props.juego)
if (!encontrado) throw new Error(`No existe el juego ${props.juego}`)
const juego = encontrado
const modalidad = buscarModalidad(juego, props.modalidad)
const clave = claveProgreso(juego.id, modalidad.id)
const idsNiveles = modalidad.niveles.map((nivel) => nivel.id)
const hoy = useHoy()
const enHoy = computed(() => hoy.ejercicios.value.some((ejercicio) => ejercicio.juego.id === juego.id))

const estado = ref(sesion.crear({ practicado: store.datos.practicados.includes(juego.id), total: RONDAS }))
const ronda = shallowRef<unknown>(null)
const respuesta = shallowRef<unknown>(null)
const posicion = ref(0)
const correccion = ref<Correccion | null>(null)
const resultados = ref<Correccion[]>([])
const avisoNivel = ref<'subio' | 'ofrecer-bajar' | null>(null)
const saliendo = ref(false)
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
  if (estado.value.practica) return 'Práctica, sin puntaje'
  const numero = estado.value.jugadas + 1
  return `Nivel ${posicion.value + 1} · Ronda ${numero} de ${estado.value.total}`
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
      if (estado.value.pausada || saliendo.value) return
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
  // La práctica es siempre del primer nivel (SES-01).
  posicion.value = estado.value.practica ? 0 : posicionNivel(modalidad, store.datos.progreso[clave]?.nivel)
  const nivel = modalidad.niveles[posicion.value]
  if (!nivel) throw new Error(`${clave} no tiene niveles`)
  ronda.value = juego.motor.generar(nivel.params, azarNuevo())
  respuesta.value = juego.motor.respuestaVacia(ronda.value)
  correccion.value = null
  avisoNivel.value = null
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

function avanzar() {
  if (!jugando.value || !listo.value) return
  numero.value += 1
  estado.value = sesion.avanzar(estado.value)
  const termino = estado.value.etapa === 'revisar'
  if (store.datos.ajustes.sonido) sonar(termino ? 'final' : 'paso')
  if (termino) terminarRonda()
  void enfocar()
}

function terminarRonda() {
  medir()
  const resultado = juego.motor.corregir(ronda.value, respuesta.value)
  correccion.value = resultado
  if (estado.value.practica) {
    store.practicado(juego.id)
    return
  }
  resultados.value.push(resultado)
  store.registrar({
    id: crypto.randomUUID(),
    fecha: new Date().toISOString(),
    juego: juego.id,
    modalidad: modalidad.id,
    nivel: modalidad.niveles[posicion.value]?.id ?? '',
    diferido: false,
    ayudas: estado.value.ayudas,
    duracionMs: jugadoMs,
    ...resultado,
  })
  const progreso = aplicarRonda(store.datos.progreso[clave], idsNiveles, { ...resultado, ayudas: estado.value.ayudas })
  store.guardarProgreso(clave, progreso.progreso)
  avisoNivel.value = progreso.aviso
}

// PRO-02: bajar es siempre una decisión de la persona.
function bajarNivel() {
  store.guardarProgreso(clave, bajar(store.datos.progreso[clave], idsNiveles))
  if (estado.value.pausada) repetir()
  else seguirDespues()
}

function quedarseEnNivel() {
  const progreso = store.datos.progreso[clave]
  if (progreso) store.guardarProgreso(clave, limpiarCuentas(progreso))
  avisoNivel.value = null
}

function seguirDespues() {
  estado.value = sesion.cerrarRevision(estado.value)
  if (estado.value.etapa === 'preparar') return prepararRonda()
  // PRO-05: el pedido recién jugado espera a que se termine otro juego.
  const nuevo = ronda.value && juego.recuerdo ? juego.recuerdo(ronda.value) : null
  store.guardarRecuerdo(alTerminar(store.datos.recuerdo, nuevo))
  void enfocar()
}

function pedirAyuda() {
  estado.value = sesion.pedirAyuda(estado.value, juego.ayuda)
  void enfocar()
}

function repetir() {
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

const alOcultar = () => document.hidden && pausar()
onMounted(() => document.addEventListener('visibilitychange', alOcultar))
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
  <div class="juego">
    <header class="juego__cabecera">
      <template v-if="jugando">
        <button class="juego__pausa" type="button" :disabled="estado.pausada" @click="pausar">Pausa</button>
        <h1>{{ juego.nombre }}<small>{{ momento }}</small></h1>
      </template>
      <template v-else>
        <RouterLink class="juego__pausa" :to="`/ejercicios/${juego.id}`">Salir</RouterLink>
        <h1>{{ juego.nombre }}<small v-if="estado.etapa === 'revisar'">{{ momento }}</small></h1>
      </template>
    </header>

    <main ref="zona" class="juego__zona" tabindex="-1" :aria-label="juego.nombre">
      <p v-if="store.aviso && !jugando" class="aviso" role="status">{{ store.aviso }}</p>

      <div v-if="estado.etapa === 'explicacion'" class="bloque">
        <h2>Cómo se juega</h2>
        <ol>
          <li v-for="linea in juego.explicacion" :key="linea">{{ linea }}</li>
        </ol>
        <p v-if="estado.practica">Empezamos con una ronda de práctica, sin puntaje.</p>
      </div>

      <div v-else-if="estado.pausada" class="bloque">
        <h2>En pausa</h2>
        <p>La ronda queda como está.</p>
        <button v-if="posicion > 0" class="boton" type="button" @click="bajarNivel">Bajar al nivel {{ posicion }}</button>
      </div>

      <template v-else-if="jugando">
        <div class="juego__paso" :data-paso="paso?.tipo" :data-numero="numero">
          <h2 data-consigna>{{ consigna }}</h2>
          <span v-if="restan" aria-hidden="true">{{ restan }} s</span>
        </div>
        <component
          :is="juego.vista"
          :key="`${estado.jugadas}-${estado.practica}`"
          :ronda="ronda"
          :respuesta="respuesta"
          :paso="paso"
          :pista="conPista"
          @cambiar="respuesta = $event"
        />
      </template>

      <template v-else-if="estado.etapa === 'revisar' && correccion">
        <h2>{{ correccion.precision === 1 ? 'Bien hecho' : 'Revisemos las respuestas' }}</h2>
        <p>{{ correccion.aciertos }} de {{ correccion.objetivos }}</p>
        <p v-if="avisoNivel === 'subio'" class="aviso" role="status">
          <strong>Pasás al nivel {{ posicion + 2 }}.</strong>
        </p>
        <div v-if="avisoNivel === 'ofrecer-bajar'" class="aviso bloque" role="status">
          <p>¿Preferís algo más tranquilo?</p>
          <button class="boton" type="button" @click="bajarNivel">Bajar al nivel {{ posicion }}</button>
          <button class="boton" type="button" @click="quedarseEnNivel">Seguir en este nivel</button>
        </div>
        <component :is="juego.vista" :ronda="ronda" :respuesta="respuesta" :paso="null" :pista="false" />
      </template>

      <div v-else class="bloque">
        <h2>Terminaste las {{ estado.total }} rondas</h2>
        <p>{{ total.aciertos }} de {{ total.objetivos }} respuestas bien.</p>
        <ul class="juego__resumen">
          <li v-for="(r, i) in resultados" :key="i">Ronda {{ i + 1 }}: {{ r.aciertos }} de {{ r.objetivos }}</li>
        </ul>
        <div v-if="hoy.hayRecuerdo.value" class="tarjeta bloque">
          <p>Hace un rato leíste un pedido.</p>
          <RouterLink class="boton" to="/recuerdo">¿Te acordás del pedido?</RouterLink>
        </div>
      </div>
    </main>

    <footer class="juego__pie">
      <button v-if="estado.etapa === 'explicacion'" class="boton principal" type="button" data-principal @click="comenzar">
        Empezar
      </button>
      <template v-else-if="estado.pausada">
        <button class="boton" type="button" @click="repetir">Repetir con otra ronda</button>
        <button class="boton principal" type="button" data-principal @click="seguir">Seguir</button>
      </template>
      <template v-else-if="jugando">
        <button v-if="puedeAyuda" class="boton" type="button" @click="pedirAyuda">
          {{ juego.ayuda === 'pista' ? 'Pista' : 'Volver a mirar' }}
        </button>
        <button class="boton principal" type="button" data-principal :disabled="!listo" @click="avanzar">{{ boton }}</button>
      </template>
      <button v-else-if="estado.etapa === 'revisar'" class="boton principal" type="button" data-principal @click="seguirDespues">
        Siguiente
      </button>
      <template v-else>
        <button class="boton" :class="{ principal: !enHoy }" type="button" data-principal @click="otraPartida">
          Jugar otra vez
        </button>
        <RouterLink v-if="enHoy" class="boton principal" to="/hoy">Volver a Entrenar hoy</RouterLink>
        <RouterLink v-else class="boton" to="/ejercicios">Otro ejercicio</RouterLink>
      </template>
    </footer>

    <Confirmacion v-if="saliendo" titulo="¿Salir del ejercicio?" aceptar="Salir" @aceptar="confirmarSalida" @cancelar="quedarse">
      <p>La ronda sin terminar no se guarda.</p>
    </Confirmacion>
  </div>
</template>

<style scoped>
.juego {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 32rem;
  min-height: 100dvh;
  margin: 0 auto;
}

.juego__cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  min-height: 48px;
  padding: 0 16px 0 0;
}

.juego__cabecera h1 {
  flex: 1 1 8rem;
  min-width: 0;
  font-size: 0.9rem;
}

.juego__cabecera small {
  display: block;
  font-size: 0.8rem;
  font-weight: 400;
}

.juego__pausa {
  display: inline-flex;
  align-items: center;
  min-width: 48px;
  min-height: 48px;
  padding: 0 16px;
  border: 0;
  background: none;
  color: var(--color-principal);
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.2em;
  cursor: pointer;
}

.juego__zona {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  padding: 4px 16px 8px;
}

.juego__paso {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
}

.juego__paso h2 {
  min-width: 0;
  font-size: 1rem;
}

.bloque,
.juego__resumen {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.6rem;
}

ol,
.juego__resumen {
  padding-left: 1.2rem;
}

.juego__pie {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 16px;
  background: var(--color-fondo);
}

/* El pie queda a mano al desplazarse, salvo con letra muy grande: ahí taparía el juego (PRU-03). */
@media (min-height: 24em) {
  .juego__pie {
    position: sticky;
    bottom: 0;
  }
}

.juego__pie .boton {
  flex: 1 1 7rem;
  width: auto;
}
</style>
