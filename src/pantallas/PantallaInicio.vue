<template>
  <main class="inicio">
    <img class="inicio__icono" src="/icono.svg" alt="" width="80" height="80" />
    <h1>Taller de Memoria</h1>
    <p>
      Juegos de memoria, atención y razonamiento en un taller lleno de herramientas, repuestos y
      camiones. Gratis, sin registro y a tu ritmo.
    </p>
    <p class="inicio__estado">Estamos armando el taller. Pronto vas a poder jugar acá.</p>
  </main>
</template>

<style scoped>
.inicio {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
  max-width: 30rem;
  min-height: 100dvh;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.inicio__icono {
  width: 4rem;
  height: 4rem;
}

.inicio__estado {
  padding: 1rem;
  border: 2px solid var(--color-principal);
  border-radius: 0.625rem;
  background: var(--color-superficie);
  font-weight: 600;
}
</style>
