<script setup lang="ts">
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { darVida } from './componentes/vida'
import { degradados } from './juegos/armado/metal'

const ruta = useRoute()
const { needRefresh, updateServiceWorker } = useRegisterSW()
// INF-06: una actualización nunca aparece ni recarga en medio de una partida.
const ofrecerActualizar = computed(() => needRefresh.value && !ruta.meta.partida)

let apagar = () => {}
onMounted(() => (apagar = darVida()))
onBeforeUnmount(() => apagar())
</script>

<template>
  <!-- Degradados de los dibujos. No se oculta con display: los dibujos dejarían de verse. -->
  <svg class="degradados" width="0" height="0" aria-hidden="true"><defs v-html="degradados" /></svg>
  <div v-if="ofrecerActualizar" class="version" role="status">
    <p>Hay una versión nueva.</p>
    <button class="boton" type="button" @click="updateServiceWorker(true)">Actualizar</button>
  </div>
  <RouterView v-slot="{ Component, route }">
    <component :is="Component" :key="route.path" />
  </RouterView>
</template>

<style scoped>
.degradados {
  position: absolute;
}

.version {
  display: grid;
  gap: 0.4rem;
  max-width: 32rem;
  margin: 0 auto;
  padding: 0.6rem 0.8rem;
  border-bottom: 2px solid var(--color-borde);
  background: #fff;
}
</style>
