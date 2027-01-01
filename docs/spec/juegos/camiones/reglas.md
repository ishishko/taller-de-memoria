---
dominio: juegos/camiones
prefijo: CAM
---

# Camiones en el depósito

### CAM-01 · Seguir los movimientos
Hay seis andenes numerados, en 3×2. Se miran los camiones en su lugar y después los movimientos de a uno, sin ver los camiones: "El camión del andén 2 pasa al andén 5". Cada movimiento sale de un andén ocupado, va a uno libre y no deshace el anterior.
- Código: src/juegos/camiones/motor.ts, src/juegos/camiones/VistaCamiones.vue
- Pruebas: src/juegos/camiones/motor.test.ts

### CAM-02 · Preguntar dónde quedó cada uno
Se pregunta un camión por vez y se toca su andén. Dos camiones no pueden quedar en el mismo. La precisión es la cantidad de camiones bien ubicados sobre el total.
- Código: src/juegos/camiones/motor.ts
- Pruebas: src/juegos/camiones/motor.test.ts
