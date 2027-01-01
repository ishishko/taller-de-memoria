<script setup lang="ts">
import Pagina from '../componentes/Pagina.vue'
import { dibujos, type Dibujo } from '../catalogo/dibujos'
import { objetos } from '../catalogo/objetos'

const sonidos = [
  { que: 'Motor diésel y burro de arranque', obra: 'Diesel-drive.wav', autor: 'fastson', pagina: 'https://freesound.org/people/fastson/sounds/243783/' },
  { que: 'Aplausos', obra: 'cheering and clapping crowd 2', autor: 'AlaskaRobotics', pagina: 'https://freesound.org/people/AlaskaRobotics/sounds/221567/' },
  { que: 'Bocina', obra: 'Locomotive Horn (whistle)', autor: 'kangaroovindaloo', pagina: 'https://freesound.org/people/kangaroovindaloo/sounds/278176/' },
  { que: 'Golpes de metal', obra: 'Impact Sounds', autor: 'Kenney', pagina: 'https://kenney.nl/assets/impact-sounds' },
  { que: 'Encastre y piezas', obra: 'RPG Audio', autor: 'Kenney', pagina: 'https://kenney.nl/assets/rpg-audio' },
  { que: 'Trinquete', obra: '68 Workshop Sounds', autor: 'bart', pagina: 'https://opengameart.org/content/68-workshop-sounds' },
  { que: 'Fanfarria y marimba', obra: 'VSCO 2 Community Edition', autor: 'Versilian Studios', pagina: 'https://github.com/sgossner/VSCO-2-CE' },
]

const nombresDe = (cumple: (dibujo: Dibujo) => boolean) =>
  objetos
    .filter((o) => cumple(dibujos[o.id]))
    .map((o) => o.nombre)
    .join(', ')
</script>

<template>
  <Pagina titulo="Acerca de">
    <p>
      Juegos para pasar el rato. Los resultados no miden tu salud, no sirven para diagnosticar y no reemplazan una
      consulta profesional.
    </p>
    <!-- CAT-02: las licencias piden nombrar a los autores. -->
    <h2>Créditos de los dibujos</h2>
    <p>
      <strong>Lorc</strong>, de <a href="https://game-icons.net" rel="noreferrer">Game Icons</a>:
      {{ nombresDe((d) => d.autor === 'lorc') }}.
    </p>
    <p>
      <strong>Delapouite</strong>, de <a href="https://game-icons.net" rel="noreferrer">Game Icons</a>:
      {{ nombresDe((d) => d.autor === 'delapouite') }}.
    </p>
    <p>
      Los dibujos de Game Icons tienen licencia
      <a href="https://creativecommons.org/licenses/by/3.0/deed.es" rel="noreferrer">CC BY 3.0</a>. Se cambió su color.
    </p>
    <p>
      <strong>Material Design Icons</strong>, de
      <a href="https://pictogrammers.com" rel="noreferrer">Pictogrammers</a>, con licencia
      <a href="https://www.apache.org/licenses/LICENSE-2.0" rel="noreferrer">Apache 2.0</a>:
      {{ nombresDe((d) => d.fuente === 'mdi') }}.
    </p>
    <p>Los demás dibujos son propios.</p>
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
    <p>
      <a href="https://rsms.me/inter/" rel="noreferrer">Inter</a>, de The Inter Project Authors, con
      <a href="/licencias/inter.txt">licencia SIL Open Font 1.1</a>.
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
