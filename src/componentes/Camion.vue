<script setup lang="ts">
const ruedas = [34, 74, 170]
</script>

<!-- Camión propio, sin marca, que va hacia la derecha. -->
<template>
  <svg viewBox="0 0 210 114" aria-hidden="true">
    <path d="M4 16h134v70H4z" fill="url(#m-cer)" stroke="#39434a" />
    <path d="M4 44h134v10H4z" fill="#d8271c" />
    <path d="M26 16v70M48 16v70M70 16v70M92 16v70M114 16v70" stroke="#9aa6af" />
    <path d="M142 90V34q0-4 4-4h30q9 0 13 9l10 21q5 2 5 9v21z" fill="#d8271c" stroke="#7c120b" />
    <path d="M142 72h61v18h-61z" fill="#a81d14" />
    <path d="M168 36h9q6 0 9 7l7 15h-25z" fill="url(#m-agu)" stroke="#39434a" />
    <path d="M148 36h15v22h-15z" fill="url(#m-agu)" stroke="#39434a" />
    <path d="M149 64h9" stroke="#39434a" stroke-width="2.5" />
    <path d="M139 14h4v60h-4z" fill="url(#m-ace)" />
    <path d="M0 84h208v9H0z" fill="url(#m-oscV)" />
    <rect x="195" y="70" width="9" height="8" rx="2" fill="#ffe98a" stroke="#7c120b" />
    <g v-for="x in ruedas" :key="x" :transform="`translate(${x} 94)`">
      <circle r="17" fill="#15191c" />
      <circle r="13" fill="#2b343a" />
      <circle r="9" fill="url(#m-dis)" stroke="#39434a" />
      <circle r="3.5" fill="url(#m-osc)" />
    </g>
  </svg>
</template>
