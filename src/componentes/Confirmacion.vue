<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'

defineProps<{ titulo: string; aceptar: string }>()
const emit = defineEmits<{ aceptar: []; cancelar: [] }>()
const dialogo = useTemplateRef<HTMLDialogElement>('dialogo')
onMounted(() => dialogo.value?.showModal())
</script>

<template>
  <dialog ref="dialogo" aria-labelledby="confirmacion-titulo" @cancel.prevent="emit('cancelar')">
    <h2 id="confirmacion-titulo">{{ titulo }}</h2>
    <slot />
    <button class="boton principal" type="button" @click="emit('cancelar')">Cancelar</button>
    <button class="boton" type="button" @click="emit('aceptar')">{{ aceptar }}</button>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(calc(100% - 1.6rem), 26rem);
  max-height: calc(100dvh - 1rem);
  overflow: auto;
  padding: 1rem;
  border: 3px solid var(--color-principal);
  border-radius: 12px;
  background: var(--color-fondo);
  color: inherit;
}

dialog[open] {
  display: grid;
  gap: 0.8rem;
}

dialog::backdrop {
  background: rgb(20 32 43 / 70%);
}
</style>
