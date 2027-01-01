<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import Pagina from '../componentes/Pagina.vue'
import TarjetaJuego from '../componentes/TarjetaJuego.vue'
import { useHoy } from '../progresion/useHoy'

const { ejercicios, siguiente, hayRecuerdo } = useHoy()
const hechos = computed(() => ejercicios.value.filter((e) => e.hecho).length)
</script>

<template>
  <Pagina titulo="Entrenar hoy">
    <p v-if="siguiente">Tres juegos para hoy. Hacelos en el orden que quieras, o los que tengas ganas.</p>
    <p v-else><strong>Listo por hoy.</strong> Si querés seguir, podés elegir cualquier juego.</p>
    <ul>
      <li v-for="{ juego, ruta, hecho } in ejercicios" :key="juego.id">
        <TarjetaJuego :juego="juego" :a="ruta" :hecho="hecho" />
      </li>
      <li v-if="hayRecuerdo">
        <RouterLink class="recuerdo" to="/recuerdo">
          <span><strong>¿Te acordás del pedido?</strong><br />Opcional, un minuto</span>
        </RouterLink>
      </li>
    </ul>
    <p v-if="hechos" role="status">Hiciste {{ hechos }} de {{ ejercicios.length }}.</p>
    <RouterLink v-if="siguiente" class="boton principal" :to="siguiente.ruta">
      {{ hechos ? 'Seguir' : 'Empezar' }}
    </RouterLink>
    <RouterLink v-else class="boton principal" to="/ejercicios">Elegir un juego</RouterLink>
  </Pagina>
</template>

<style scoped>
ul {
  display: grid;
  gap: 0.6rem;
  padding: 0;
  list-style: none;
}

.recuerdo {
  display: block;
  padding: 10px 14px;
  border: 3px dashed var(--color-texto);
  border-radius: 12px;
  background: #fff;
  text-decoration: none;
}
</style>
