<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'

const { cancelar = 'Cancelar' } = defineProps<{ titulo: string; aceptar: string; cancelar?: string }>()
const emit = defineEmits<{ aceptar: []; cancelar: [] }>()
const dialogo = useTemplateRef<HTMLDialogElement>('dialogo')
onMounted(() => dialogo.value?.showModal())
</script>

<template>
  <dialog ref="dialogo" aria-labelledby="confirmacion-titulo" @cancel.prevent="emit('cancelar')">
    <h2 id="confirmacion-titulo">{{ titulo }}</h2>
    <slot />
    <button class="boton principal" type="button" @click="emit('cancelar')">{{ cancelar }}</button>
    <button class="boton" type="button" @click="emit('aceptar')">{{ aceptar }}</button>
    <slot name="mas" />
  </dialog>
</template>

<style scoped>
dialog {
  width: min(calc(100% - 1.6rem), 26rem);
  max-height: calc(100dvh - 1rem);
  overflow: auto;
  padding: 1rem;
  border: 5px solid var(--color-texto);
  border-radius: 12px;
  background: #fff;
  color: inherit;
}

dialog[open] {
  display: grid;
  gap: 0.8rem;
}

dialog::backdrop {
  background: rgb(0 0 0 / 65%);
}
</style>
