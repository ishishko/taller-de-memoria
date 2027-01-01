---
dominio: juegos/control
prefijo: CTR
---

# Control de calidad

### CTR-01 · Encontrar las iguales al modelo
El modelo está siempre visible junto al tablero. Cada pieza combina contorno, agujero y muescas. Las distintas difieren del modelo en exactamente la cantidad de rasgos que indica el nivel, siempre de forma y nunca sólo de color. Cada pieza tiene una descripción para lectores de pantalla.
- Código: src/juegos/control/motor.ts, src/juegos/control/VistaControl.vue
- Pruebas: src/juegos/control/motor.test.ts

### CTR-02 · Precisión y pista
La precisión es `max(0, aciertos − marcadas de más) / iguales`; marcar todo da 0. La pista dice cuántas iguales hay en total y cuántas se marcaron, sin decir si están bien.
- Código: src/juegos/control/motor.ts
- Pruebas: src/juegos/control/motor.test.ts
