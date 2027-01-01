<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import Pagina from '../componentes/Pagina.vue'
import { useHoy } from '../progresion/useHoy'

const { ejercicios, siguiente, hayRecuerdo } = useHoy()
const hechos = computed(() => ejercicios.value.filter((e) => e.hecho).length)
</script>

<template>
  <Pagina titulo="Entrenar hoy">
    <p v-if="siguiente">Tres juegos para hoy. Hacelos en el orden que quieras, o los que tengas ganas.</p>
    <p v-else><strong>Listo por hoy.</strong> Si querés seguir, podés elegir cualquier ejercicio.</p>
    <ul>
      <li v-for="{ juego, modalidad, hecho } in ejercicios" :key="juego.id">
        <RouterLink class="ejercicio" :to="`/jugar/${juego.id}/${modalidad}`">
          <span><strong>{{ juego.nombre }}</strong><br />{{ juego.capacidad }}</span>
          <strong v-if="hecho">✓ Hecho</strong>
        </RouterLink>
      </li>
      <li v-if="hayRecuerdo">
        <RouterLink class="ejercicio" to="/recuerdo">
          <span><strong>¿Te acordás del pedido?</strong><br />Opcional, un minuto</span>
        </RouterLink>
      </li>
    </ul>
    <p v-if="hechos" role="status">Hiciste {{ hechos }} de {{ ejercicios.length }}.</p>
    <RouterLink v-if="siguiente" class="boton principal" :to="`/jugar/${siguiente.juego.id}/${siguiente.modalidad}`">
      {{ hechos ? 'Seguir' : 'Empezar' }}
    </RouterLink>
    <RouterLink v-else class="boton principal" to="/ejercicios">Elegir ejercicios</RouterLink>
  </Pagina>
</template>

<style scoped>
ul {
  display: grid;
  gap: 0.6rem;
  padding: 0;
  list-style: none;
}

.ejercicio {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 0.6rem;
  min-height: 64px;
  padding: 0.5rem 0.8rem;
  border: 2px solid var(--color-principal);
  border-radius: 10px;
  background: var(--color-superficie);
  text-decoration: none;
}
</style>
