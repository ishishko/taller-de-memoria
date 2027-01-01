<script setup lang="ts">
import { ref } from 'vue'
import Confirmacion from '../componentes/Confirmacion.vue'
import Pagina from '../componentes/Pagina.vue'
import { exportar, importar } from '../datos/copia'
import type { Datos } from '../datos/modelo'
import { useDatos } from '../datos/useDatos'
import { esIphone, instalada, instalar, puedeInstalar } from '../instalacion'

const store = useDatos()
const mensaje = ref('')
const copia = ref<Datos | null>(null)
const borrando = ref(false)

function cambiarLimite(valor: string) {
  store.guardarAjustes({ ...store.datos.ajustes, limiteObservar: valor ? Number(valor) : null })
}

function descargar() {
  const direccion = URL.createObjectURL(new Blob([exportar(store.datos)], { type: 'application/json' }))
  const enlace = document.createElement('a')
  enlace.href = direccion
  enlace.download = `taller-de-memoria-${new Date().toISOString().slice(0, 10)}.json`
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(direccion), 10_000)
  mensaje.value = 'Descargamos la copia en este dispositivo.'
}

async function leerCopia(evento: Event) {
  const entrada = evento.target as HTMLInputElement
  const archivo = entrada.files?.[0]
  entrada.value = ''
  if (!archivo) return
  // DAT-04: se valida entera antes de ofrecer el reemplazo.
  const leida = importar(await archivo.text().catch(() => ''))
  if (leida.ok) copia.value = leida.valor
  else mensaje.value = `No se restauró nada: ${leida.motivo} Tus datos siguen como estaban.`
}

function restaurar() {
  if (copia.value) store.reemplazar(copia.value)
  copia.value = null
  mensaje.value = 'Restauramos la copia.'
}

function borrar() {
  borrando.value = false
  mensaje.value = store.borrarTodo() ? 'Borramos todos los datos.' : 'No pudimos borrar los datos guardados.'
}
</script>

<template>
  <Pagina titulo="Ajustes">
    <section class="tarjeta bloque">
      <h2>Al jugar</h2>
      <label class="opcion">
        <input
          type="checkbox"
          :checked="store.datos.ajustes.sonido"
          @change="
            store.guardarAjustes({
              ...store.datos.ajustes,
              sonido: ($event.target as HTMLInputElement).checked,
            })
          "
        />
        <span>Sonidos</span>
      </label>
      <label for="limite">Tiempo para observar</label>
      <select
        id="limite"
        :value="store.datos.ajustes.limiteObservar ?? ''"
        @change="cambiarLimite(($event.target as HTMLSelectElement).value)"
      >
        <option value="">Sin límite</option>
        <option v-for="segundos in [10, 20, 30, 60]" :key="segundos" :value="segundos">
          {{ segundos }} segundos
        </option>
      </select>
    </section>

    <p class="mensaje" role="status">{{ mensaje }}</p>

    <section v-if="!instalada" class="tarjeta bloque">
      <h2>Tenerlo en la pantalla de inicio</h2>
      <p>Se abre como una aplicación y funciona sin conexión.</p>
      <button v-if="puedeInstalar" class="boton" type="button" @click="instalar">Instalar</button>
      <p v-else-if="esIphone">
        En Safari, tocá Compartir y después "Agregar a inicio". Además evita que el iPhone borre tus datos si pasás
        una semana sin entrar.
      </p>
      <p v-else>En el menú del navegador, elegí "Instalar" o "Agregar a la pantalla principal".</p>
    </section>

    <section class="tarjeta bloque">
      <h2>Copia de seguridad</h2>
      <p>Guarda tu historial y tus niveles en un archivo, para restaurarlos acá o en otro dispositivo.</p>
      <button class="boton" type="button" @click="descargar">Descargar copia</button>
      <label class="boton archivo">
        Restaurar copia
        <input type="file" accept="application/json,.json" @change="leerCopia" />
      </label>
    </section>

    <section class="tarjeta bloque">
      <h2>Borrar datos</h2>
      <p>Borra el historial, los niveles y los ajustes de este dispositivo.</p>
      <button class="boton" type="button" @click="borrando = true">Borrar todo</button>
    </section>

    <Confirmacion v-if="borrando" titulo="¿Borrar todos los datos?" aceptar="Sí, borrar" @aceptar="borrar" @cancelar="borrando = false">
      <p>No se puede deshacer. Si querés conservarlos, descargá antes una copia.</p>
    </Confirmacion>
    <Confirmacion v-if="copia" titulo="¿Restaurar esta copia?" aceptar="Sí, restaurar" @aceptar="restaurar" @cancelar="copia = null">
      <p>Tiene {{ copia.rondas.length }} rondas y reemplaza las {{ store.datos.rondas.length }} que hay ahora.</p>
    </Confirmacion>
  </Pagina>
</template>

<style scoped>
.bloque {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.6rem;
}

.opcion {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 48px;
}

.opcion input {
  width: 26px;
  height: 26px;
  accent-color: var(--color-principal);
}

select {
  min-height: 56px;
  padding: 0 0.6rem;
  border: 2px solid var(--color-principal);
  border-radius: 10px;
  background: var(--color-superficie);
  color: inherit;
  font: inherit;
}

.mensaje {
  font-weight: 700;
}

.mensaje:empty {
  display: none;
}

.archivo {
  position: relative;
}

.archivo input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.archivo:focus-within {
  outline: 3px solid var(--color-principal);
  outline-offset: 3px;
}
</style>
