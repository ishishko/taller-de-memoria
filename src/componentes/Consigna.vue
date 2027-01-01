<script setup lang="ts">
import BotonVoz from './BotonVoz.vue'

/** El título de la pantalla de juego, con su parlante. Arriba va el nivel y el avance. */
defineProps<{ texto: string; leer?: string }>()
</script>

<template>
  <div class="consigna">
    <div class="consigna__texto">
      <div class="consigna__nivel"><slot /></div>
      <h2 data-consigna aria-live="polite">{{ texto }}</h2>
    </div>
    <BotonVoz :texto="leer ?? texto" />
  </div>
</template>

<style scoped>
.consigna {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 68px;
  padding: 5px 8px 5px 14px;
  border-radius: 12px;
  background: #fff;
}

.consigna__texto {
  flex: 1;
  min-width: 0;
}

.consigna__nivel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 10px;
  font-size: 0.75rem;
  line-height: 1.2;
}

h2 {
  font-size: min(1.05rem, 11vw);
  line-height: 1.1;
}
</style>
