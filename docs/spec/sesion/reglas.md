---
dominio: sesion
prefijo: SES
---

# Sesión de juego

### SES-01 · Etapas
Una partida tiene explicación, tres rondas y resumen. Cada ronda recorre sus pasos de observar y responder, y termina en la revisión. La práctica, sólo la primera vez, es una ronda del primer nivel: no cuenta entre las tres ni se guarda.
- Código: src/sesion/maquina.ts
- Pruebas: src/sesion/maquina.test.ts

### SES-02 · Una ayuda por ronda
"Volver a mirar" vuelve al comienzo de los pasos de observar inmediatamente anteriores y, al terminarlos, regresa a la misma pregunta con lo ya respondido. "Pista" se muestra sólo en el paso donde se pidió. Después de una ayuda no hay otra en esa ronda.
- Código: src/sesion/maquina.ts
- Pruebas: src/sesion/maquina.test.ts

### SES-03 · Pausa
Pausar oculta el contenido del juego. Se pausa sola al cambiar de aplicación o bloquear el teléfono. Sólo se pausa mientras se juega una ronda.
- Código: src/sesion/maquina.ts, src/pantallas/PantallaJuego.vue
- Pruebas: src/sesion/maquina.test.ts, pruebas/partida.spec.ts

### SES-04 · Repetir da una ronda nueva
Repetir descarta la ronda en curso sin guardarla y genera otra del mismo nivel.
- Código: src/sesion/maquina.ts
- Pruebas: src/sesion/maquina.test.ts
- Motivo: volver a ver el mismo tablero sería una ayuda sin registrar.

### SES-05 · Atrás no pierde la partida
Con una ronda en curso, Atrás pausa y pregunta antes de salir. Si la persona sigue, la ronda está como la dejó.
- Código: src/pantallas/PantallaJuego.vue
- Pruebas: pruebas/partida.spec.ts

### SES-06 · Observar sin apuro
Se observa sin límite hasta tocar el botón. Con un límite elegido en Ajustes, el paso avanza solo al cumplirse; la pausa detiene la cuenta.
- Código: src/pantallas/PantallaJuego.vue
- Pruebas: pruebas/partida.spec.ts
