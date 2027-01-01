---
dominio: juegos/falta
prefijo: FAL
---

# ¿Qué pieza falta?

### FAL-01 · Descubrir qué falta
Cada ronda tiene tres tableros. Se mira uno, desaparece una pieza y se elige entre cuatro opciones. El hueco queda visible y las demás no se mueven. La pieza que falta es distinta en cada tablero y su lugar entre las opciones varía. La grilla tiene hasta 3 de ancho por 4 de alto.
- Código: src/juegos/falta/motor.ts, src/juegos/falta/VistaFalta.vue
- Pruebas: src/juegos/falta/motor.test.ts

### FAL-02 · Opciones incorrectas
Las opciones incorrectas no aparecen en ningún tablero de la ronda. La precisión es la cantidad de tableros acertados sobre tres.
- Código: src/juegos/falta/motor.ts
- Pruebas: src/juegos/falta/motor.test.ts
