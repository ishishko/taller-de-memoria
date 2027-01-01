<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Juego } from '../juegos/contratos'
import Dibujo from './Dibujo.vue'

defineProps<{ juego: Juego; a: string; hecho?: boolean }>()
</script>

<template>
  <RouterLink class="juego" :to="a">
    <span class="juego__dibujo"><Dibujo :id="juego.dibujo" /></span>
    <span class="juego__texto"><strong>{{ juego.nombre }}</strong><span>{{ juego.capacidad }}</span></span>
    <strong v-if="hecho" class="juego__hecho">✓ Hecho</strong>
  </RouterLink>
</template>

<style scoped>
.juego {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  min-height: 72px;
  padding: 8px 12px;
  border: 3px solid var(--color-texto);
  border-radius: 12px;
  background: #fff;
  line-height: 1.15;
  text-decoration: none;
}

.juego__dibujo {
  flex: none;
  width: 52px;
  height: 52px;
}

.juego__texto {
  display: grid;
  flex: 1 1 8rem;
  min-width: 0;
}

.juego__texto strong {
  font-weight: 900;
}

.juego__texto span {
  font-size: 0.9rem;
}

.juego__hecho {
  color: var(--color-bien);
}
</style>
