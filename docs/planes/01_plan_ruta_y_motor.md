# Plan 01 — Taller de motores y estilo Ruta

**Estado:** F1 a F6 implementadas, con D1 a D6 como estaban recomendadas; en revisión
**Forma de ejecución:** un solo goal y dos PR: primero los tres juegos de motor, después el rediseño

## 1. Objetivo

1. Sumar el **Taller de motores**: tres juegos en los que se ponen las piezas en su lugar, se prueba y se ve si arranca.
2. Llevar el estilo **Ruta**, con sonido, a todo el sitio.
3. Dejar la base para una **sección nueva por día** (luces, frenos) cargando datos y dibujos.

Criterio para todo: se entiende y se usa sin ayuda. Una acción por pantalla, botones grandes, un solo camino, sin
tiempo en contra y sin que un error se sienta como un fracaso.

## 2. Taller de motores

Tres ejercicios, cada uno un juego con su progreso:

| Ejercicio | Qué se arma | Cómo se prueba |
|---|---|---|
| **Motor en corte** | Las piezas de adentro del motor | Encender |
| **Distribución** | Los engranajes, la bomba de agua, el tensor y la correa que corresponde | Encender |
| **Embrague y puesta a punto** | El embrague sobre su eje; después se gira el volante hasta juntar las marcas | Montar y encender |

### Cómo se juega

1. Se ve el mecanismo y, al lado o abajo, las piezas sueltas.
2. La persona arrastra una pieza, **o la toca y después toca el lugar**. También funciona con teclado. Al soltar cerca
   alcanza: toma el lugar más próximo.
3. El botón grande se puede tocar siempre.
   - Todo bien: arranca, se mueve con sonido y festeja: «¡Arrancó! ¡Sos un gran mecánico!».
   - Algo mal: no arranca. Explica **un solo** problema, dónde va esa pieza, y vuelven a la bandeja las mal puestas.
     Las que están bien quedan.
4. Se prueba las veces que haga falta.

### Piezas y qué explica cada error

Si falta una pieza dice, por ejemplo, «Falta la biela», con el mismo «dónde va».

| Motor en corte | Si está mal puesta | Dónde va |
|---|---|---|
| Biela | Se va a romper la biela. | En el medio: une el pistón con el cigüeñal. |
| Pistón | El pistón no puede subir y bajar. | Adentro del cilindro. |
| Cigüeñal | El motor no puede girar. | Abajo, en el centro. |
| Bujía | No hay chispa. | Arriba, entre las dos válvulas. |
| Válvula de admisión | No entra aire al cilindro. | Del lado azul, por donde entra el aire. |
| Válvula de escape | No salen los gases. | Del lado marrón, por donde sale el humo. |
| Árbol de levas | Las válvulas no se abren. | Arriba de todo. |
| Cárter | Se pierde todo el aceite. | Abajo de todo. |

| Distribución | Si está mal puesta | Dónde va |
|---|---|---|
| Engranaje grande | Las válvulas se abren a destiempo. | Arriba, en el árbol de levas. |
| Engranaje chico | El cigüeñal no puede mover la correa. | Abajo, en el cigüeñal. |
| Correa dentada | Los engranajes no giran juntos. | En el medio: abraza los engranajes. |
| Tensor | La correa queda floja y se sale. | A la izquierda. |
| Bomba de agua | El agua no circula y el motor se recalienta. | A la derecha. |
| Correa lisa (no va) | Patina. | En el alternador. |

| Embrague | Si está mal puesta | Dónde va |
|---|---|---|
| Volante | El embrague no tiene dónde apoyarse. | Pegado al motor. |
| Disco | El motor gira pero la fuerza no llega a las ruedas. | Entre el volante y el plato. |
| Plato | Nada aprieta el disco y el embrague patina. | Después del disco. |
| Crapodina | No se puede apretar el embrague. | En el eje, entre el plato y la horquilla. |
| Horquilla | El pedal no mueve nada. | Al lado de la caja. |
| Bujía (no va) | No va en el embrague. | En la tapa del motor. |
| Marcas sin juntar | La chispa salta a destiempo. | Girar hasta que queden enfrentadas. |

### Niveles

| Nivel | Motor en corte | Distribución | Embrague | Guía |
|---|---|---|---|---|
| 1 | 3 piezas | 3 | 3 | Silueta de cada pieza en su lugar |
| 2 | Las mismas 3 | Las mismas 3 | Las mismas 3 | Sin silueta |
| 3 | 6 | 5 | 5 | Con silueta |
| 4 | Las mismas 6 | Las mismas 5 | Las mismas 5 | Sin silueta |
| 5 | 8 | 5 y una que no va | 5 y una que no va | Sin silueta |

Las piezas que un nivel no pide ya están puestas. Son esquemas simplificados, no una guía de reparación.

### Dibujos

Metal con luz y sombra, el motor cortado en rojo como los motores de escuela, y piezas con sus detalles: aros, resortes,
dientes, remaches y rosca. Son dibujos propios en SVG, hechos por código, sin fotos ni marcas. Los nombres se escriben
siempre al lado del dibujo.

### Progreso e historial

- Una partida es un armado, no tres rondas.
- `aciertos` son las piezas bien puestas en el **primer** intento; `objetivos`, las del nivel.
- Sube de nivel con las mismas reglas que los otros juegos (PRO-01). Bajar se ofrece, nunca se impone.

### Base para las próximas secciones

Un motor común de armado, `src/juegos/armado/motor.ts`, sin Vue. Cada sección es una carpeta con **datos**: piezas,
lugares, textos de error, niveles e intrusos, más sus dibujos y la animación de la prueba. El contrato del juego suma
un campo opcional, `armado`, y los 8 juegos actuales no cambian.

| Sección | Qué se arma | Cómo se prueba | Cuándo |
|---|---|---|---|
| Motor en corte, Distribución, Embrague | Sección 2 | Encender | En este plan |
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
- **Herramientas, repuestos y camiones** con el mismo detalle que las piezas del motor, sin cambiar sus nombres ni sus identificadores.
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

Son grabaciones reales, mezcladas y servidas desde el sitio: 8 archivos MP3, unos 210 KB en total. Todas tienen licencia
CC0, que permite usarlas y modificarlas sin pedir permiso ni nombrar al autor; igual se nombran en Acerca de.

| Sonido | Cuándo | Origen |
|---|---|---|
| Golpe corto de metal | Al tomar una pieza o elegir una opción | Kenney, RPG Audio |
| Encastre de dos golpes | Al colocar una pieza | Kenney, Impact Sounds y RPG Audio |
| Llave de trinquete | Al girar el volante en la puesta a punto | OpenGameArt, «68 Workshop Sounds», de bart |
| Burro de arranque | Al tocar Encender | El mismo motor diésel, girado despacio, con un zumbido generado |
| Motor diésel | Cuando arranca: acelera y queda regulando | Freesound 243783, fastson |
| Golpe y dos notas de marimba | «Casi, probá de nuevo» | VSCO 2 Community Edition y Kenney |
| Fanfarria con trompetas, trombones, timbales, redoblante y platillo | Al terminar bien | VSCO 2 Community Edition |
| Aplausos y gritos de festejo | Con el final de la fanfarria | Freesound 221567, AlaskaRobotics |
| Bocina de aire | Al final del festejo | Freesound 278176, kangaroovindaloo (es de una locomotora) |

- Los sonidos entran en la copia para usar sin conexión.
- El guion que arma la mezcla se guarda en `scripts/`, para cambiar un sonido sin rehacer todo.
- Antes de sumarlos se vuelve a comprobar la licencia en la página de origen de cada uno.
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
| D5 | Publicar los tres juegos de motor antes que el rediseño | Sí: salen con su estilo Ruta y el resto los alcanza después |
| D6 | La puesta a punto es juntar la marca del volante con la fija, después de montar el embrague | Sí; si se refería a la correa de distribución, pasa a ese ejercicio |

## 6. Fases

### PR 1 — Taller de motores · rama `feat/ruta-y-motor`

- **F1 · Reglas y pruebas.** Motor de armado, datos de los tres ejercicios y sus reglas en `docs/spec/`.
  `verificar:contenido` arma 1.000 veces cada nivel, bien y con errores.
- **F2 · Juegos.** Dibujos, arrastre, toque y teclado, error explicado, puesta a punto, arranque, festejo, sonidos,
  ejemplo animado y voz. Entran en Elegir ejercicios y en Entrenar hoy.
- **F3 · Publicación y cierre.** Configuración de Cloudflare Workers en el repositorio (reemplaza P03), verificación
  completa, guía de Android y PR.

### PR 2 — Estilo Ruta · rama `feat/estilo-ruta`

- **F4 · Base.** Colores, letra, botones, carteles, portada, Elegir, Hoy, Historial y Ajustes.
- **F5 · Los 8 juegos.** Objetos a color, ejemplo animado de cada uno, voz, sonidos, avance y textos de error.
- **F6 · Guía y cierre.** D2, D3 y D4, si se aprueban, en los 11 juegos; verificación completa, capturas y walkthrough.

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

## 9. Resultado

| Fase | Resultado |
|---|---|
| F1 a F3, PR 1 | 3 juegos y 15 niveles nuevos; 67 reglas; 964 pruebas de Vitest; 287 de navegador |
| F4 | Portada con «Jugar», todas las pantallas en estilo Ruta y 41 objetos a color |
| F5 | Los 8 juegos con ejemplo animado, parlante, sonidos, avance y textos de error nuevos |
| F6 | Primera vez guiada y ayuda ofrecida en los 11 juegos; 70 reglas; 964 pruebas de Vitest; 337 de navegador |

Sitio completo: 97 kB de código comprimido y 574 KiB para usarlo sin conexión, con 208 kB de sonidos.

**Cambios respecto de lo planeado**

- CON-04 pedía 20 rondas distintas por nivel. Con 3 piezas sólo hay 6 bandejas posibles: ahora pide 20 o, si hay menos,
  que salgan todas.
- El error dice «Casi. Mirá cómo era.», porque lo que sigue es una ronda nueva y no la misma.
- La guía y la ayuda (F6) se hicieron junto con los 8 juegos (F5), porque usan la misma pantalla.
- Los dibujos anteriores, de Game Icons, se reemplazaron todos por propios.

El detalle está en el [walkthrough](01_Walkthrough_ruta_y_motor.md).

## 10. Devoluciones

| N.º | Devolución | Qué se hizo |
|---|---|---|
| 1 | La dificultad del Taller de motores sube muy despacio | Escalera nueva en los tres juegos: 3 piezas; 5; 5 sin silueta y 2 que no van; 5 y 4; 6 y 6 (ARM-08). Reemplaza la tabla de niveles de la sección 2. Piezas nuevas: rodillo guía en Distribución y rulemán piloto en Embrague. Motor en corte conserva sus 8 piezas, repartidas entre los niveles |
| 2 | El nivel sube solo con el 90 %, y bajo el 60 % repasa el anterior | Sube con tres partidas buenas; bajo el 60 % pasa al nivel anterior por tres partidas y vuelve (PRO-01 y PRO-02, que antes contaban rondas y sólo ofrecían bajar). «Seguir jugando» es el botón principal del final y se ve cuánto falta |
| 3 | Dibujos más vivos en todos los juegos | Cada objeto y cada pieza tiene su movimiento (CAT-03). Al arrancar Motor en corte entra aire, explota más grande, sale humo y salpica el aceite |
| 4 | Más objetos | De 41 a 61: 8 herramientas, 9 repuestos y 3 camiones nuevos |
| 5 | Nivel 4 con 5 que van y 5 que no; sexta pieza sólo en el último nivel | ARM-08. La sexta es la tapa de válvulas en Motor en corte, el rodillo guía en Distribución y la carcasa en Embrague, en lugar del rulemán piloto |
| 6 | Lubricación en Motor en corte | Tres piezas nuevas: bomba, filtro de aceite y varilla. El radiador ocupa el lugar del filtro entre las que no van. Al arrancar se ve el recorrido: sale oscuro del cárter y vuelve claro del filtro. Las cantidades por nivel no cambian (ARM-08) |
| 7 | Que la primera vez guiada sume | En los 11 juegos cuenta para subir, con la misma regla del 90 %. En los de rondas la práctica aparte se quita: la primera de las tres rondas es la guiada. La ayuda que se pide después de errores sigue sin sumar (SES-01, SES-08, SES-09, PRO-01) |

## 11. Fuera de alcance

Conectar las luces y Armar los frenos (sección 2), cuentas, servidor, analítica, dominio propio e indexación.
