<script setup lang="ts">
import Camion from './Camion.vue'

/** `ronda` empieza en 1. El camión llega cuando se terminan todas. */
defineProps<{ ronda: number; total: number }>()
</script>

<template>
  <div class="avance" role="img" :aria-label="`Ronda ${ronda} de ${total}`">
    <Camion class="avance__camion" :style="{ left: `calc((100% - 62px) * ${(ronda - 1) / total})` }" />
    <svg class="avance__llegada" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 1h3v23H3z" fill="#10242f" />
      <path d="M6 2h16v12H6z" fill="#fff" stroke="#10242f" stroke-width="1.5" />
      <path d="M6 2h5.3v4H6zM16.7 2H22v4h-5.3zM11.3 6h5.4v4h-5.4zM6 10h5.3v4H6zM16.7 10H22v4h-5.3z" fill="#10242f" />
    </svg>
  </div>
</template>

<style scoped>
.avance {
  position: relative;
  flex: 1;
  min-width: 90px;
  height: 20px;
  border-bottom: 4px solid #56616a;
}

.avance__camion {
  position: absolute;
  bottom: -2px;
  height: 20px;
  transition: left 0.9s;
}

.avance__llegada {
  position: absolute;
  right: 0;
  bottom: -1px;
  height: 20px;
}

@media (min-height: 680px) {
  .avance {
    height: 30px;
  }

  .avance__camion {
    height: 28px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .avance__camion {
    transition: none;
  }
}
</style>
