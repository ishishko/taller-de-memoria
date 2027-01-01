<script setup lang="ts">
import { computed } from 'vue'
import type { PropsVista } from '../contratos'
import DibujoCadena from './DibujoCadena.vue'
import { giroDe, type Caso, type Giro, type RespuestaEngranajes, type RondaEngranajes } from './motor'

const props = defineProps<PropsVista<RondaEngranajes, RespuestaEngranajes>>()
const emit = defineEmits<{ cambiar: [respuesta: RespuestaEngranajes] }>()

const indice = computed(() => props.paso?.indice ?? 0)
const caso = computed(() => props.ronda.casos[indice.value]!)
const giros: readonly { id: Giro; texto: string; signo: string }[] = [
  { id: 'izquierda', texto: 'A la izquierda', signo: '↺' },
  { id: 'derecha', texto: 'A la derecha', signo: '↻' },
]
const hayCorreas = computed(() => props.ronda.casos.some((c) => c.uniones.includes('correa')))

const ultimo = (c: Caso) => c.uniones.length
const describir = (c: Caso) =>
  `${c.uniones.length + 1} engranajes. El primero gira a la ${c.giroInicial}. ` +
  c.uniones.map((u, i) => `El ${i + 1} y el ${i + 2} ${u === 'contacto' ? 'se tocan' : 'están unidos por una correa'}.`).join(' ')

const elegir = (giro: Giro) =>
  emit('cambiar', props.respuesta.map((valor, i) => (i === indice.value ? giro : valor)))
</script>

<template>
  <template v-if="paso">
    <p class="regla">
      Si se tocan, giran al revés.<template v-if="hayCorreas"> Con correa, igual.</template>
    </p>
    <div class="cadena" data-tablero>
      <span class="solo-lector" data-cadena>{{ describir(caso) }}</span>
      <DibujoCadena :caso="caso" :mostrar="pista ? [0, 1] : [0]" />
    </div>
    <p v-if="pista" role="status">Pista: el segundo gira a la {{ giroDe(caso, 1) }}.</p>
    <div class="giros">
      <button
        v-for="giro in giros"
        :key="giro.id"
        class="casillero giro"
        :class="{ elegido: respuesta[indice] === giro.id }"
        type="button"
        :aria-pressed="respuesta[indice] === giro.id"
        :data-opcion="giro.id"
        @click="elegir(giro.id)"
      >
        <span class="giro__signo" aria-hidden="true">{{ giro.signo }}</span>{{ giro.texto }}
      </button>
    </div>
    <p>Caso {{ indice + 1 }} de {{ ronda.casos.length }}</p>
  </template>
  <ol v-else class="revision">
    <li v-for="(c, i) in ronda.casos" :key="i" class="tarjeta">
      <strong>{{ respuesta[i] === giroDe(c, ultimo(c)) ? '✓ Bien' : '○ Casi' }}, caso {{ i + 1 }}</strong>
      <div class="cadena chica">
        <span class="solo-lector">{{ describir(c) }}</span>
        <DibujoCadena :caso="c" :mostrar="c.uniones.map((_, j) => j).concat(ultimo(c))" />
      </div>
      <span>
        Gira a la {{ giroDe(c, ultimo(c))
        }}<template v-if="respuesta[i] !== giroDe(c, ultimo(c))">; elegiste {{ respuesta[i] ?? 'nada' }}</template>.
      </span>
    </li>
  </ol>
</template>

<style scoped>
.cadena {
  height: 168px;
  padding: 6px;
  border: 2px solid var(--color-borde);
  border-radius: 10px;
  background: var(--color-superficie);
}

.cadena.chica {
  height: 120px;
  border: 0;
}

.giros {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr));
  gap: 8px;
}

.giro {
  aspect-ratio: auto;
  flex-direction: column;
  min-height: 84px;
  font-weight: 700;
  line-height: 1.15;
}

.giro__signo {
  font-size: 32px;
  line-height: 1;
}

.revision {
  display: grid;
  gap: 8px;
  padding: 0;
  list-style: none;
}
</style>
