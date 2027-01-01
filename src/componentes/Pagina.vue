<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { useDatos } from '../datos/useDatos'

const { volver = '/' } = defineProps<{ titulo: string; volver?: string }>()
const store = useDatos()
const encabezado = useTemplateRef<HTMLElement>('encabezado')

// El foco en el título anuncia la pantalla nueva a un lector de pantalla.
onMounted(() => encabezado.value?.focus({ preventScroll: true }))
</script>

<template>
  <div class="pagina">
    <header class="pagina__cabecera">
      <RouterLink class="pagina__volver" :to="volver"><span aria-hidden="true">‹</span> Volver</RouterLink>
      <h1 ref="encabezado" tabindex="-1">{{ titulo }}</h1>
    </header>
    <main class="pagina__contenido">
      <p v-if="store.aviso" class="aviso" role="status">{{ store.aviso }}</p>
      <slot />
    </main>
  </div>
</template>

<style scoped>
.pagina {
  width: 100%;
  max-width: 32rem;
  margin: 0 auto;
  padding: 0.5rem 0.8rem 1.6rem;
}

.pagina__cabecera {
  display: grid;
  gap: 0.6rem;
  margin-bottom: 1rem;
}

.pagina__volver {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  min-height: 48px;
  gap: 6px;
  padding: 0 14px;
  border: 3px solid var(--color-texto);
  border-radius: 12px;
  background: #fff;
  text-decoration: none;
  font-weight: 800;
}

.pagina__contenido {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}
</style>
