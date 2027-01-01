# Plan 01 — Armar el motor y estilo Ruta

**Estado:** propuesto, falta aprobarlo
**Forma de ejecución:** un solo goal y dos PR: primero el juego del motor, después el rediseño

## 1. Objetivo

1. Sumar **Armar el motor**: poner las piezas en un motor visto en corte, encenderlo y ver si arranca.
2. Llevar el estilo **Ruta**, con sonido, a todo el sitio.
3. Dejar la base para una **sección nueva por día** (luces, frenos) cargando datos y dibujos.

Criterio para todo: se entiende y se usa sin ayuda. Una acción por pantalla, botones grandes, un solo camino, sin
tiempo en contra y sin que un error se sienta como un fracaso.

## 2. Armar el motor

### Cómo se juega

1. Se ve el motor en corte y, al lado, las piezas sueltas.
2. La persona arrastra una pieza, **o la toca y después toca el lugar**. También funciona con teclado. Al soltar cerca
   alcanza: toma el lugar más próximo.
3. **Encender** se puede tocar siempre.
   - Todo bien: arranca, gira con sonido y festeja: «¡Arrancó! ¡Sos un gran mecánico!».
   - Algo mal: hace fuerza y no arranca. Explica **un solo** problema, dónde va esa pieza, y vuelven a la bandeja las
     mal puestas. Las que están bien quedan.
4. Se prueba las veces que haga falta.

### Qué explica cada error

| Pieza | Si está mal puesta | Dónde va |
|---|---|---|
| Biela | Así como está, se va a romper la biela. | En el medio: une el pistón con el cigüeñal. |
| Pistón | Así como está, el pistón no puede subir y bajar. | Arriba, adentro del cilindro. |
| Cigüeñal | Así como está, el motor no puede girar. | Abajo de todo. |
| Bujía | Así como está, no hay chispa. | Arriba de todo, en el centro. |
| Válvulas | Así como está, no entra el aire ni salen los gases. | Arriba, a los costados de la bujía. |
| Freno (intruso) | El freno no va en el motor. | En las ruedas; se deja afuera. |

Si falta una pieza: «Falta la biela», con el mismo «dónde va». Si hay varios problemas se explican de a uno, en el
orden de la tabla.

### Niveles

| Nivel | Piezas | Guía |
|---|---|---|
| 1 | Pistón, biela y cigüeñal | Silueta de cada pieza en su lugar |
| 2 | Las mismas | Lugares vacíos, sin silueta |
| 3 | Más bujía y válvulas | Con silueta |
| 4 | Las cinco | Sin silueta |
| 5 | Las cinco y una que no va | Sin silueta |

Es un esquema de un cilindro, no una guía de reparación.

### Progreso e historial

- Una partida es un motor, no tres rondas.
- `aciertos` son las piezas bien puestas en el **primer** encendido; `objetivos`, las del nivel.
- Sube de nivel con las mismas reglas que los otros juegos (PRO-01). Bajar se ofrece, nunca se impone.

### Base para las próximas secciones

Un motor común de armado, `src/juegos/armado/motor.ts`, sin Vue. Cada sección es una carpeta con **datos**: piezas,
lugares, textos de error, niveles e intrusos, más sus dibujos y la animación de la prueba. El contrato del juego suma
un campo opcional, `armado`, y los 8 juegos actuales no cambian.

| Sección | Qué se arma | Cómo se prueba | Cuándo |
|---|---|---|---|
| Armar el motor | Piezas del motor | Encender | En este plan |
| Conectar las luces | Batería, llave, fusible, cables y faro | Prender las luces | La siguiente |
| Armar los frenos | Disco, pastillas, pinza y rueda | Pisar el freno | Después |

Luces y frenos se hacen cada una en su rama y su PR, con sus textos revisados por la persona antes de publicar.

## 3. Estilo Ruta en todo el sitio

- Cielo, ruta, camión y carteles viales. Letra Overpass, servida desde el sitio, con licencia SIL Open Font.
- **Portada:** un botón grande, «Jugar», que sigue con Entrenar hoy. Abajo, «Elegir un juego». Historial y Ajustes, más
  chicos.
- **Juego:** Volver, Sonido y Ayuda arriba; la consigna con su parlante; el tablero; un botón grande.
- **Avance:** un camión que va hacia la llegada, en lugar de «Ronda 1 de 3».
- **Errores:** «Casi, probá de nuevo», sin rojo ni cruces como señal principal.
- **Herramientas, repuestos y camiones** a color, sin cambiar sus nombres ni sus identificadores.
- Se mantienen: 360×560 sin desplazar, contraste 7:1 en los juegos, letra al 200%, sin conexión y sin otros dominios.

### Ejemplo animado

- Una ventana corta por juego, con «Empezar», «Ver otra vez» y «No mostrar más hoy».
- Aparece al entrar a cada juego hasta marcar «No mostrar más hoy». Al otro día vuelve. Se cuenta por juego.
- Ayuda la abre cuando se quiera. Reemplaza la pantalla de explicación escrita.
- Con «reducir movimiento» activado en el teléfono, muestra los pasos sin animar.

### Voz

El parlante lee la consigna con la voz del teléfono, en español. Si el teléfono no tiene una voz en español, el botón
no aparece. Nunca habla solo.

## 4. Sonido

Todos se generan por código en el momento: no hay archivos, ni licencias de terceros, ni pedidos a otros sitios.

| Sonido | Cuándo |
|---|---|
| Toque suave | Al tomar una pieza o elegir una opción |
| Golpecito metálico | Al encajar una pieza |
| Burro de arranque | Al tocar Encender |
| Motor en marcha | Cuando arranca, unos 4 segundos |
| Dos notas suaves | «Casi, probá de nuevo» |
| Festejo y bocina | Al terminar bien |

- Nunca es la única señal: todo se ve y se lee también.
- Se apaga con un toque desde cualquier juego y desde Ajustes; queda recordado.
- Se corta al salir, al bloquear el teléfono o al cambiar de aplicación.
- **Propuesta: que arranque prendido**, a volumen moderado. A quien ya lo tenía apagado le queda apagado, porque no se
  distingue si lo eligió.

## 5. Decisiones

| | Decisión | Recomendación |
|---|---|---|
| D1 | Sonido prendido de entrada | Sí, con el botón para apagarlo siempre a la vista |
| D2 | «Jugar» elige solo el juego y el nivel | Sí; «Elegir un juego» queda como segunda opción |
| D3 | Primera ronda de práctica guiada, que señala dónde tocar | Sí, sólo la primera vez en cada juego |
| D4 | Pista cuando la persona se traba | Sí: a los dos errores iguales, **ofrece** ayuda; no la da sola |
| D5 | Publicar el motor antes que el rediseño | Sí: sale con su estilo Ruta y el resto lo alcanza después |

## 6. Fases

### PR 1 — Armar el motor · rama `feat/ruta-y-motor`

- **F1 · Reglas y pruebas.** Motor de armado, datos del motor y sus reglas en `docs/spec/`. `verificar:contenido` arma
  1.000 veces cada nivel, bien y con errores.
- **F2 · Juego.** Dibujo en corte, arrastre, toque y teclado, error explicado, arranque, festejo, sonidos, ejemplo
  animado y voz. Entra en Elegir ejercicios y en Entrenar hoy.
- **F3 · Publicación y cierre.** Configuración de Cloudflare Workers en el repositorio (reemplaza P03), verificación
  completa, guía de Android y PR.

### PR 2 — Estilo Ruta · rama `feat/estilo-ruta`

- **F4 · Base.** Colores, letra, botones, carteles, portada, Elegir, Hoy, Historial y Ajustes.
- **F5 · Los 8 juegos.** Objetos a color, ejemplo animado de cada uno, voz, sonidos, avance y textos de error.
- **F6 · Guía y cierre.** D2, D3 y D4, si se aprueban; verificación completa, capturas y walkthrough.

El merge de cada PR lo hace la persona.

## 7. Pruebas

- Motor de armado: cada pieza en cada lugar equivocado da su explicación; falta, intruso y orden de los errores.
- Navegador, en 360×560: los niveles por arrastre, por toque y por teclado, hasta el festejo.
- El sonido se apaga y queda apagado; se corta al ocultar la página.
- «No mostrar más hoy» vale por juego y vence al día siguiente.
- Un progreso guardado con la versión actual sigue valiendo.
- axe, letra al 200%, sin conexión y sin pedidos a otros dominios, también en lo nuevo.

## 8. Documentos que cambian

- `docs/spec/`: juego nuevo, contenido, sesión, datos (preferencias nuevas) e infraestructura.
- `docs/contenido.md`: receta para una sección de armado.
- `docs/prueba-android.md`, `README.md` y pendientes.
- Se eliminan el plan y el walkthrough de la primera versión, ya publicada.

## 9. Fuera de alcance

Conectar las luces y Armar los frenos (sección 2), cuentas, servidor, analítica, dominio propio e indexación.
