---
dominio: sesion
prefijo: SES
---

# Sesión de juego

### SES-01 · Etapas
Una partida tiene ejemplo, tres rondas y final. Cada ronda recorre sus pasos de observar y responder, y termina en la revisión. La primera ronda de la primera vez es guiada (SES-08) y cuenta entre las tres. En los juegos de armado la partida es un solo armado, que se reintenta hasta que arranca.
- Código: src/sesion/maquina.ts
- Pruebas: src/sesion/maquina.test.ts

### SES-02 · Una ayuda por ronda
"Volver a mirar" vuelve al comienzo de los pasos de observar inmediatamente anteriores y, al terminarlos, regresa a la misma pregunta con lo ya respondido. "Pista" se muestra sólo en el paso donde se pidió. Después de una ayuda no hay otra en esa ronda.
- Código: src/sesion/maquina.ts
- Pruebas: src/sesion/maquina.test.ts

### SES-03 · Pausa
Pausar oculta el contenido del juego. Se pausa sola al cambiar de aplicación o bloquear el teléfono. Con la ayuda abierta también se frena la cuenta. Sólo se pausa mientras se juega una ronda. En los de armado no hay nada que ocultar ni cuenta que frenar: se corta el sonido y deja de contar la duración.
- Código: src/sesion/maquina.ts, src/pantallas/RondasJuego.vue
- Pruebas: src/sesion/maquina.test.ts, pruebas/partida.spec.ts

### SES-04 · Repetir da una ronda nueva
Repetir descarta la ronda en curso sin guardarla y genera otra del mismo nivel.
- Código: src/sesion/maquina.ts
- Pruebas: src/sesion/maquina.test.ts
- Motivo: volver a ver el mismo tablero sería una ayuda sin registrar.

### SES-05 · Atrás no pierde la partida
Con una ronda en curso, Atrás pausa y pregunta antes de salir. Ahí también se puede empezar otra ronda o bajar de nivel. Si la persona sigue, la ronda está como la dejó. En los de armado pregunta sólo si ya hay piezas puestas.
- Código: src/pantallas/RondasJuego.vue, src/pantallas/ArmadoJuego.vue
- Pruebas: pruebas/partida.spec.ts, pruebas/armado.spec.ts

### SES-06 · Observar sin apuro
Se observa sin límite hasta tocar el botón. Con un límite elegido en Ajustes, el paso avanza solo al cumplirse; la pausa detiene la cuenta.
- Código: src/pantallas/RondasJuego.vue
- Pruebas: pruebas/partida.spec.ts

### SES-07 · Ejemplo animado
Antes de jugar, una mano resuelve una ronda fija en el mismo tablero del juego, con «Empezar», «Ver otra vez» y «No mostrar más hoy». Ayuda lo abre cuando se quiera. Con «reducir movimiento» en el teléfono, se leen los pasos sin animar.
- Código: src/componentes/Ejemplo.vue, src/juegos/ejemplo.ts, src/juegos/armado/ejemplo.ts
- Pruebas: pruebas/armado.spec.ts, pruebas/contenido/contenido.test.ts
- Motivo: ver cómo se hace se entiende sin ayuda; leer instrucciones, no siempre.

### SES-08 · Primera vez guiada
La primera vez que se juega a cada juego, en la primera ronda o en el primer armado, lo que hay que tocar se marca de a una cosa por vez, también para el lector de pantalla. Si se toca otra cosa no pasa nada: la guía señala cómo corregirlo. Se guarda y suma para subir de nivel como cualquier otra (PRO-01).
- Código: src/sesion/guia.ts, src/juegos/contratos.ts, src/pantallas/RondasJuego.vue, src/pantallas/ArmadoJuego.vue
- Pruebas: pruebas/partida.spec.ts, pruebas/contenido/contenido.test.ts

### SES-09 · La ayuda se ofrece
Tras dos rondas seguidas con errores se ofrece una ronda guiada. En los de armado, cuando se repite el mismo error, se ofrece mostrar dónde va. Nunca se da sola, y lo hecho con esa ayuda no suma para subir de nivel.
- Código: src/pantallas/RondasJuego.vue, src/pantallas/ArmadoJuego.vue
- Pruebas: pruebas/partida.spec.ts, pruebas/armado.spec.ts
- Motivo: que se pueda seguir jugando sin que nadie tenga que explicar.
