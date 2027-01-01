<script setup lang="ts">
import { RouterLink } from 'vue-router'
import Pagina from '../componentes/Pagina.vue'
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
  <Pagina titulo="Elegir ejercicios">
    <section v-for="grupo in grupos" :key="grupo.id" class="grupo" :aria-labelledby="`grupo-${grupo.id}`">
      <h2 :id="`grupo-${grupo.id}`">{{ grupo.nombre }}</h2>
      <ul class="lista">
        <li v-for="juego in grupo.juegos" :key="juego.id">
          <RouterLink class="ejercicio" :to="`/ejercicios/${juego.id}`">
            <strong>{{ juego.nombre }}</strong>
            <span>{{ juego.capacidad }}</span>
          </RouterLink>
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

.ejercicio {
  display: grid;
  min-height: 64px;
  padding: 0.5rem 0.8rem;
  border: 2px solid var(--color-principal);
  border-radius: 10px;
  background: var(--color-superficie);
  text-decoration: none;
}

.ejercicio span {
  color: var(--color-texto);
}
</style>
