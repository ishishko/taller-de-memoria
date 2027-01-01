<script setup lang="ts">
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'

const ruta = useRoute()
const { needRefresh, updateServiceWorker } = useRegisterSW()
// INF-06: una actualización nunca aparece ni recarga en medio de una partida.
const ofrecerActualizar = computed(() => needRefresh.value && !ruta.meta.partida)
</script>

<template>
  <div v-if="ofrecerActualizar" class="version" role="status">
    <p>Hay una versión nueva.</p>
    <button class="boton" type="button" @click="updateServiceWorker(true)">Actualizar</button>
  </div>
  <RouterView v-slot="{ Component, route }">
    <component :is="Component" :key="route.path" />
  </RouterView>
</template>

<style scoped>
.version {
  display: grid;
  gap: 0.4rem;
  max-width: 32rem;
  margin: 0 auto;
  padding: 0.6rem 0.8rem;
  border-bottom: 2px solid var(--color-borde);
  background: var(--color-aviso);
}
</style>
