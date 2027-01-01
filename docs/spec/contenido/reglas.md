---
dominio: contenido
prefijo: CON
---

# Contenido y contratos

### CON-01 · Un juego es una carpeta
Cada carpeta de `src/juegos` con un `index.ts` es un juego completo: motor, contenido y vista. Se registra sola; sumar un juego no toca la sesión, el registro ni los otros juegos.
- Código: src/juegos/registro.ts, src/juegos/contratos.ts
- Pruebas: pruebas/contenido/contenido.test.ts, pruebas/recorrido.spec.ts

### CON-02 · Motor puro con azar por parámetro
El motor no usa Vue, DOM, fecha ni `Math.random`. Con la misma semilla genera la misma ronda.
- Código: src/juegos/azar.ts, src/juegos/contratos.ts
- Pruebas: pruebas/contenido/contenido.test.ts

### CON-03 · Identificadores estables
El `id` de un nivel, modalidad u objeto publicado no cambia. El orden de los niveles lo da su lugar en la lista. Un nivel desconocido en el progreso guardado vuelve al primero. Lo publicado figura en `pruebas/contenido/publicado.json`, y retirar algo exige sacarlo de ahí a propósito.
- Código: src/juegos/registro.ts
- Pruebas: pruebas/contenido/contenido.test.ts
- Motivo: se agregan niveles todos los días y el progreso guardado en cada teléfono tiene que seguir valiendo.

### CON-04 · Todo el contenido se verifica solo
Cada nivel genera 1.000 rondas válidas con semillas distintas; responder bien da 1, no responder da 0 y marcar todo da 0. Salen por lo menos 20 rondas distintas, o todas las posibles si el nivel tiene menos.
- Código: src/juegos/contratos.ts
- Pruebas: pruebas/contenido/contenido.test.ts

### CON-05 · El tablero entra en 360×560
En cada nivel, todo lo que hay que observar se ve sin desplazar en 360×560. En Control de calidad, Engranajes y los juegos de armado, también al responder. La letra es propia y se sirve desde el sitio, así la medida es la misma en todos los equipos.
- Código: src/estilos/tablero.css, src/estilos/base.css
- Pruebas: pruebas/contenido.spec.ts, pruebas/inicio.spec.ts
