<script setup lang="ts">
import Pagina from '../componentes/Pagina.vue'
import TarjetaJuego from '../componentes/TarjetaJuego.vue'
import { juegos } from '../juegos/registro'

const grupos = (
  [
    ['memoria', 'Memoria'],
    ['atencion', 'Atención'],
    ['razonamiento', 'Razonamiento'],
  ] as const
)
  .map(([id, nombre]) => ({ id, nombre, juegos: juegos.filter((juego) => juego.grupo === id) }))
  .filter((grupo) => grupo.juegos.length > 0)
</script>

<template>
  <Pagina titulo="Elegir un juego">
    <section v-for="grupo in grupos" :key="grupo.id" class="grupo" :aria-labelledby="`grupo-${grupo.id}`">
      <h2 :id="`grupo-${grupo.id}`">{{ grupo.nombre }}</h2>
      <ul class="lista">
        <li v-for="juego in grupo.juegos" :key="juego.id">
          <TarjetaJuego :juego="juego" :a="`/ejercicios/${juego.id}`" />
        </li>
      </ul>
    </section>
  </Pagina>
</template>

<style scoped>
.grupo,
.lista {
  display: grid;
  gap: 0.6rem;
}

.lista {
  padding: 0;
  list-style: none;
}
</style>
