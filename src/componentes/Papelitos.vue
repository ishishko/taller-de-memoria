<script setup lang="ts">
const colores = ['#ffd21f', '#d8271c', '#00693e', '#fff', '#2f6fb0']
const papeles = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: colores[i % colores.length],
  animationDelay: `${((i * 7) % 20) / 20}s`,
}))
</script>

<template>
  <div class="papelitos" aria-hidden="true"><i v-for="(papel, i) in papeles" :key="i" :style="papel" /></div>
</template>

<style scoped>
.papelitos {
  position: fixed;
  z-index: 5;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

i {
  position: absolute;
  top: -20px;
  width: 12px;
  height: 18px;
  animation: cae 2.6s linear forwards;
}

@keyframes cae {
  to {
    top: 105%;
    transform: rotate(700deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .papelitos {
    display: none;
  }
}
</style>
