<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import { idsDe } from '../catalogo/objetos'
import Opciones from '../componentes/Opciones.vue'
import Pagina from '../componentes/Pagina.vue'
import { useDatos } from '../datos/useDatos'
import { azarNuevo } from '../juegos/azar'
import type { Correccion } from '../juegos/contratos'
import { juegos } from '../juegos/registro'
import { armar, corregir, OBJETIVOS, type RondaRecuerdo } from '../progresion/recuerdo'

const store = useDatos()
const pendiente = store.datos.recuerdo
const ronda = shallowRef<RondaRecuerdo | null>(
  pendiente?.listo ? armar(pendiente, idsDe('repuesto'), azarNuevo()) : null,
)
const marcadas = ref<string[]>([])
const resultado = ref<Correccion | null>(null)

const alternar = (id: string) =>
  (marcadas.value = marcadas.value.includes(id) ? marcadas.value.filter((m) => m !== id) : [...marcadas.value, id])

function confirmar() {
  if (!ronda.value) return
  resultado.value = corregir(ronda.value, marcadas.value)
  // PRO-05: se guarda aparte y no toca el progreso de ningún nivel.
  store.registrar({
    id: crypto.randomUUID(),
    fecha: new Date().toISOString(),
    juego: juegos.find((juego) => juego.recuerdo)?.id ?? 'pedido',
    modalidad: 'recuerdo',
    nivel: 'recuerdo',
    diferido: true,
    ayudas: 0,
    ...resultado.value,
  })
  store.guardarRecuerdo(null)
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <Pagina titulo="¿Te acordás del pedido?">
    <p v-if="!ronda">No hay ningún pedido para recordar. Aparece después de jugar a Pedido y a otro juego.</p>
    <template v-else>
      <p v-if="!resultado">
        Marcá los {{ OBJETIVOS }} repuestos que estaban en el último pedido. Es opcional y no cambia tu nivel.
      </p>
      <p v-else role="status">
        <strong>{{ resultado.precision === 1 ? 'Bien hecho' : 'Revisemos las respuestas' }}</strong><br />
        {{ resultado.aciertos }} de {{ resultado.objetivos }}
      </p>
      <Opciones
        :ids="ronda.opciones"
        :elegidas="marcadas"
        :correctas="resultado ? ronda.objetivos : undefined"
        @elegir="alternar"
      />
      <button v-if="!resultado" class="boton principal" type="button" :disabled="!marcadas.length" @click="confirmar">
        Confirmar
      </button>
    </template>
    <RouterLink v-if="resultado || !ronda" class="boton principal" to="/hoy">Seguir</RouterLink>
  </Pagina>
</template>
