<script setup lang="ts">
import Pagina from '../componentes/Pagina.vue'

const sonidos = [
  { que: 'Motor diésel y burro de arranque', obra: 'Diesel-drive.wav', autor: 'fastson', pagina: 'https://freesound.org/people/fastson/sounds/243783/' },
  { que: 'Aplausos', obra: 'cheering and clapping crowd 2', autor: 'AlaskaRobotics', pagina: 'https://freesound.org/people/AlaskaRobotics/sounds/221567/' },
  { que: 'Bocina', obra: 'Locomotive Horn (whistle)', autor: 'kangaroovindaloo', pagina: 'https://freesound.org/people/kangaroovindaloo/sounds/278176/' },
  { que: 'Golpes de metal', obra: 'Impact Sounds', autor: 'Kenney', pagina: 'https://kenney.nl/assets/impact-sounds' },
  { que: 'Encastre y piezas', obra: 'RPG Audio', autor: 'Kenney', pagina: 'https://kenney.nl/assets/rpg-audio' },
  { que: 'Trinquete', obra: '68 Workshop Sounds', autor: 'bart', pagina: 'https://opengameart.org/content/68-workshop-sounds' },
  { que: 'Fanfarria y marimba', obra: 'VSCO 2 Community Edition', autor: 'Versilian Studios', pagina: 'https://github.com/sgossner/VSCO-2-CE' },
]
</script>

<template>
  <Pagina titulo="Acerca de">
    <p>
      Juegos para pasar el rato. Los resultados no miden tu salud, no sirven para diagnosticar y no reemplazan una
      consulta profesional.
    </p>
    <h2>Dibujos</h2>
    <p>Todos son propios, hechos para este sitio. Son esquemas simplificados, no una guía de reparación.</p>
    <!-- SON-01: el origen y la licencia de cada grabación. -->
    <h2>Sonidos</h2>
    <p>
      Son grabaciones con licencia
      <a href="https://creativecommons.org/publicdomain/zero/1.0/deed.es" rel="noreferrer">CC0 1.0</a>, mezcladas para
      este sitio:
    </p>
    <ul class="sonidos">
      <li v-for="{ que, obra, autor, pagina } in sonidos" :key="pagina">
        {{ que }}: <a :href="pagina" rel="noreferrer">{{ obra }}</a>, de {{ autor }}.
      </li>
    </ul>
    <h2>Letra</h2>
    <p>
      <a href="https://overpassfont.org" rel="noreferrer">Overpass</a>, de The Overpass Project Authors, con
      <a href="/licencias/overpass.txt">licencia SIL Open Font 1.1</a>.
    </p>
  </Pagina>
</template>

<style scoped>
.sonidos {
  display: grid;
  gap: 0.5rem;
  padding-left: 1.2rem;
}
</style>
