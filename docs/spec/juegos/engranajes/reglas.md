---
dominio: juegos/engranajes
prefijo: ENG
---

# Engranajes

### ENG-01 · Deducir el giro
Es una cadena abierta de engranajes. Los que se tocan giran al revés y los unidos por una correa giran igual; esa regla está siempre a la vista. Se ve el giro del primero y se pregunta el del último.
- Código: src/juegos/engranajes/motor.ts, src/juegos/engranajes/VistaEngranajes.vue
- Pruebas: src/juegos/engranajes/motor.test.ts

### ENG-02 · Ocho casos distintos
Cada ronda tiene ocho casos distintos entre sí, cuatro para cada lado. En los niveles con correa, todos los casos tienen una.
- Código: src/juegos/engranajes/motor.ts
- Pruebas: src/juegos/engranajes/motor.test.ts

### ENG-03 · Precisión y pista
La precisión es la cantidad de casos acertados sobre ocho. La pista muestra el giro del segundo engranaje.
- Código: src/juegos/engranajes/motor.ts
- Pruebas: src/juegos/engranajes/motor.test.ts
