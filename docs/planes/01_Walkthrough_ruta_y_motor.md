# Walkthrough 01 — Taller de motores y estilo Ruta

## 1. Implementación

### Resultado

Tres juegos de armado, con 15 niveles: Motor en corte, Distribución y Embrague y puesta a punto. Con ellos son 11 juegos.
Tienen dibujos propios, grabaciones reales, ejemplo animado y voz. El estilo Ruta en el resto del sitio llega en el PR
siguiente.

### Interfaz

| Pantalla | Ruta |
|---|---|
| Juegos de armado | `/jugar/corte/clasico`, `/jugar/distribucion/clasico`, `/jugar/embrague/clasico` |

Las demás rutas no cambian. Los tres aparecen en Elegir ejercicios y en Entrenar hoy.

### Datos

La versión guardada sigue siendo la 1. Se agrega un campo opcional, `ejemplos`, con el día en que se pidió no ver más el
ejemplo de cada juego. El sonido viene prendido sólo para quien no tenía datos.

### Pruebas

| Qué | Resultado |
|---|---|
| Trazabilidad (`check-spec`) | 67 reglas, 0 errores |
| Motores, datos y contenido (Vitest) | 964 de 964 |
| `verificar:contenido` | 65 niveles; 1.000 rondas por nivel, y 1.000 armados con errores en cada uno de los 15 nuevos |
| Navegador, en Chrome | 287 bien; 119 no aplican en escritorio |
| Niveles de armado jugados en 360×560 | 15 por arrastre, 15 por toque y 15 por teclado |
| Tamaño | 97 kB de código comprimido; 621 kB para todo el uso sin conexión, 208 de sonidos |

### Camino por fase

- **F1 · Reglas y pruebas.** El motor de armado se escribió contra pruebas congeladas. Con 3 piezas hay 6 bandejas
  posibles, menos que las 20 rondas distintas que pedía CON-04: ahora pide 20 o, si hay menos, que salgan todas. Los
  otros juegos siguen con 20.
- **F2 · Juegos.** Se portó la muestra aprobada. Desvíos: el rojo y el verde de los carteles se oscurecieron para
  llegar a 7:1, y probar con piezas todavía en la bandeja no cuenta como error.
- **F3 · Publicación.** La configuración de Cloudflare Workers quedó en `wrangler.jsonc`, comprobada con
  `wrangler deploy --dry-run`.

### Estado de cierre

Falta lo que depende de la persona: P01 y P04 a P07 en [pendientes](00_pendientes_fuera_de_scope.md), y el merge.

## 2. Recorrido en pantalla

**Preparación:** `npm ci`, `npm run build` y `npm run preview`, o la vista previa del PR. En el teléfono, seguir
[prueba-android.md](../prueba-android.md).

1. En Elegir ejercicios, abrir Motor en corte y tocar Jugar. Una mano muestra cómo se hace.
2. Tocar Empezar y arrastrar el pistón al lugar del cigüeñal. Tocar Encender. No arranca y explica un solo problema.
3. Tocar Arreglarlo. El pistón vuelve a la bandeja.
4. Poner las tres piezas y tocar Encender. Arranca, se mueve, suena y festeja.
5. Jugar Distribución en el nivel 5. Poner la correa lisa: explica que no va en la distribución.
6. Jugar Embrague. Después de Montar, girar el volante hasta juntar las marcas y encender.
7. Apagar el sonido con la nota musical. Sigue apagado en los demás juegos y en Ajustes.
8. Marcar No mostrar más hoy. El ejemplo de ese juego no vuelve hasta mañana; Ayuda lo abre igual.

**Invariantes**

- Lo que está bien puesto no vuelve a la bandeja.
- Se explica un solo problema por vez, y se puede probar siempre.
- El sonido nunca es la única señal y se corta al salir o bloquear el teléfono.
- El progreso y las copias de la versión anterior siguen valiendo.
- Nada sale del dispositivo y el sitio sigue sin indexar.
