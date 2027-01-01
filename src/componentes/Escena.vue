<script setup lang="ts">
import Camion from './Camion.vue'
</script>

<!-- Paisaje de la portada y del final de una partida. -->
<template>
  <div class="escena" aria-hidden="true">
    <svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice">
      <path fill="url(#m-cie)" d="M-200-300h760v460h-760z" />
      <circle cx="306" cy="42" r="24" fill="#ffd21f" />
      <path d="M28 44q4-16 20-13 10-16 27-5 19-2 19 18z" fill="#fff" />
      <path d="M168 26q4-10 15-8 9-10 20-2 12 0 12 10z" fill="#fff" opacity=".8" />
      <path d="M-200 130L-60 76 20 112 92 50 150 96 214 58 300 110 380 76 560 130v50h-760z" fill="#8fb4cf" />
      <path d="M92 50l-20 17 13 4 9-5 11 6 8-5zM214 58l-17 11 14 2 7-3 12 1z" fill="#fff" />
      <path d="M-200 140Q0 112 180 136T560 128v60h-760z" fill="#8ccb6a" />
      <path d="M-200 152Q60 136 560 150v40h-760z" fill="#5fae57" />
      <path d="M288 104h6v50h-6z" fill="#8d9aa5" />
      <rect x="258" y="76" width="66" height="36" rx="5" fill="#fff" />
      <rect x="261" y="79" width="60" height="30" rx="3" fill="#006039" />
      <path d="M273 94h30M294 85l10 9-10 9" stroke="#fff" stroke-width="5" fill="none" />
      <path d="M-200 156h760v60h-760z" fill="#56616a" />
      <path d="M-200 156h760v3h-760z" fill="#fff" />
      <path d="M-200 190h760" stroke="#ffd21f" stroke-width="5" stroke-dasharray="34 22" />
    </svg>
    <Camion class="escena__camion" />
  </div>
</template>

<style scoped>
.escena {
  position: relative;
  overflow: hidden;
  min-height: 110px;
}

.escena > svg:first-child {
  position: absolute;
  width: 100%;
  height: 100%;
}

.escena__camion {
  position: absolute;
  bottom: 9%;
  left: 7%;
  height: min(62%, 130px);
  animation: entra 1.4s ease-out;
}

@keyframes entra {
  from {
    transform: translateX(-120%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .escena__camion {
    animation: none;
  }
}
</style>
