# Walkthrough 01 — Taller de motores y estilo Ruta

## 1. Implementación

### Resultado

**PR 1.** Tres juegos de armado, con 15 niveles: Motor en corte, Distribución y Embrague y puesta a punto. Con ellos son
11 juegos. Tienen dibujos propios, grabaciones reales, ejemplo animado y voz.

**PR 2.** Todo el sitio en estilo Ruta: paisaje con camión, carteles viales y objetos a color. Un solo botón para empezar,
ejemplo animado en los 11 juegos, primera vez guiada y ayuda que se ofrece cuando algo no sale.

### Interfaz

| Pantalla | Ruta |
|---|---|
| Juegos de armado | `/jugar/corte/clasico`, `/jugar/distribucion/clasico`, `/jugar/embrague/clasico` |

Las demás rutas no cambian. Los tres aparecen en Elegir un juego y en Entrenar hoy.

La portada abre con «Jugar», que va directo al próximo juego del día. La pantalla de explicación escrita ya no existe: la
reemplaza el ejemplo animado.

### Datos

La versión guardada sigue siendo la 1. Se agrega un campo opcional, `ejemplos`, con el día en que se pidió no ver más el
ejemplo de cada juego. El sonido viene prendido sólo para quien no tenía datos.

### Pruebas

| Qué | Resultado |
|---|---|
| Trazabilidad (`check-spec`) | 72 reglas, 0 errores |
| Motores, datos y contenido (Vitest) | 1.079 de 1.079 |
| `verificar:contenido` | 65 niveles; 1.000 rondas por nivel, y 1.000 armados con errores en cada uno de los 15 nuevos |
| Navegador, en Chrome | 337 bien; 119 no aplican en escritorio |
| Niveles de armado jugados en 360×560 | 15 por arrastre, 15 por toque y 15 por teclado |
| Primera vez, tocando sólo lo marcado | Los 11 juegos |
| Tamaño | 97 kB de código comprimido; 574 KiB para todo el uso sin conexión, 208 kB de sonidos |

### Camino por fase

- **F1 · Reglas y pruebas.** El motor de armado se escribió contra pruebas congeladas. Con 3 piezas hay 6 bandejas
  posibles, menos que las 20 rondas distintas que pedía CON-04: ahora pide 20 o, si hay menos, que salgan todas. Los
  otros juegos siguen con 20.
- **F2 · Juegos.** Se portó la muestra aprobada. Desvíos: el rojo y el verde de los carteles se oscurecieron para
  llegar a 7:1, y probar con piezas todavía en la bandeja no cuenta como error.
- **F3 · Publicación.** La configuración de Cloudflare Workers quedó en `wrangler.jsonc`, comprobada con
  `wrangler deploy --dry-run`.
- **F4 · Base.** 41 objetos redibujados a color, sin Game Icons ni Inter. Una sola letra, Overpass.
- **F5 · Los 8 juegos.** La barra, la consigna y el pie son los mismos que en los de armado. El tablero de Control de
  calidad perdió 42 px de alto y sus casilleros se recalcularon; ninguno baja de 44 px.
- **F6 · Guía y cierre.** La guía marca un elemento por vez en la pantalla, sin que cada tablero sepa de ella. Lo hecho con
  ayuda se guarda como tal y no sube de nivel.
- **Devolución 1.** La dificultad de los tres juegos de armado sube más rápido: 3 piezas; 5; 5 sin silueta y 2 que no van;
  5 y 5; 6 y 6, con la sexta pieza recién en el último (ARM-08).
- **Devolución 2.** El nivel sube solo con tres partidas buenas, y bajo el 60 % repasa tres en el anterior y vuelve (PRO-01,
  PRO-02). «Seguir jugando» es el botón principal del final.
- **Devoluciones 3 a 5.** 61 objetos, 20 más, y cada uno con su movimiento (CAT-03). Motor en corte muestra aire, explosión,
  humo y aceite al arrancar.

### Estado de cierre

Falta lo que depende de la persona: P01 y P04 a P07 en [pendientes](00_pendientes_fuera_de_scope.md), y el merge.

## 2. Recorrido en pantalla

**Preparación:** `npm ci`, `npm run build` y `npm run preview`, o la vista previa del PR. En el teléfono, seguir
[prueba-android.md](../prueba-android.md).

1. En la portada, tocar Jugar. Una mano muestra cómo se hace. Tocar Empezar.
2. Jugar la práctica tocando lo marcado con borde amarillo. No lleva puntaje ni se guarda.
3. Jugar las tres rondas. El camión avanza en cada una y al final hay festejo y «Seguir jugando», con lo que falta para subir.
4. Responder mal dos rondas seguidas. Muestra cómo era y ofrece «Sí, mostrame dónde tocar».
5. Tocar Volver en medio de una ronda. Pregunta antes de salir y permite seguir, empezar otra ronda o bajar de nivel.
6. En Elegir un juego, abrir Motor en corte y tocar Jugar.
7. Tocar Empezar y arrastrar el pistón al lugar del cigüeñal. Tocar Encender. No arranca y explica un solo problema.
8. Tocar Arreglarlo. El pistón vuelve a la bandeja.
9. Poner las tres piezas y tocar Encender. Arranca, se mueve, suena y festeja.
10. Jugar Distribución en el nivel 5, con 6 piezas que van y 6 que no. Poner la correa lisa: explica que no va en la distribución.
11. Jugar Embrague. Después de Montar, girar el volante hasta juntar las marcas y encender.
12. Apagar el sonido con la nota musical. Sigue apagado en los demás juegos y en Ajustes.
13. Marcar No mostrar más hoy. El ejemplo de ese juego no vuelve hasta mañana; Ayuda lo abre igual.

**Invariantes**

- Lo que está bien puesto no vuelve a la bandeja.
- Se explica un solo problema por vez, y se puede probar siempre.
- La ayuda se ofrece; nunca se da sola ni baja el nivel.
- El sonido nunca es la única señal y se corta al salir o bloquear el teléfono.
- El progreso y las copias de la versión anterior siguen valiendo.
- Nada sale del dispositivo y el sitio sigue sin indexar.
