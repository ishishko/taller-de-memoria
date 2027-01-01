<script setup lang="ts">
import Pagina from '../componentes/Pagina.vue'
import { dibujos, type Dibujo } from '../catalogo/dibujos'
import { objetos } from '../catalogo/objetos'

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
    <h2>Letra</h2>
    <p>
      <a href="https://rsms.me/inter/" rel="noreferrer">Inter</a>, de The Inter Project Authors, con
      <a href="/licencias/inter.txt">licencia SIL Open Font 1.1</a>.
    </p>
  </Pagina>
</template>
