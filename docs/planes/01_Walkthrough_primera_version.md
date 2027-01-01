# Walkthrough 01 — Primera versión

## 1. Implementación

### Resultado

Ocho juegos completos con 40 niveles, más dos modalidades con 10 niveles agregadas sólo con datos. Hay progresión,
Entrenar hoy, recuerdo del pedido, historial, ajustes, copia de seguridad y uso sin conexión.

### Interfaz

| Pantalla | Ruta |
|---|---|
| Inicio | `/` |
| Entrenar hoy | `/hoy` |
| Elegir ejercicios, por capacidad | `/ejercicios` |
| Un ejercicio: modalidad y nivel | `/ejercicios/:juego` |
| Juego | `/jugar/:juego/:modalidad` |
| Recuerdo del pedido | `/recuerdo` |
| Historial, Ajustes, Acerca de, Privacidad | `/historial`, `/ajustes`, `/acerca`, `/privacidad` |

### Datos

Una sola clave de `localStorage`, `taller-de-memoria`, con versión 1. Si lo guardado está dañado, queda una copia en
`taller-de-memoria:rescate`.

### Pruebas

| Qué | Resultado |
|---|---|
| Trazabilidad (`check-spec`) | 53 reglas, 0 errores |
| Motores, datos y contenido (Vitest) | 783 de 783 |
| Rondas generadas por `verificar:contenido` | 1.000 por nivel, 50 niveles |
| Navegador, en Chrome | 186 bien; 58 no aplican en escritorio |
| Tamaño | 79 kB de código comprimido; 319 kB para todo el uso sin conexión |

GitHub Actions suma WebKit en 360×560 en cada PR.

### Camino por fase

- **F1 · Núcleo.** Contratos, sesión, datos y Banco. Los límites de medida se fijaron acá: encabezado de 48 px, pie de
  72 y tablero de hasta 328.
- **F2 · Juegos.** Siete juegos en paralelo. La medición automática detectó que Control se pasaba entre 3 y 37 px y
  ¿Qué pieza falta? 5 px; ahora el casillero sale de la cantidad de filas.
- **F3 · Recorrido.** Entrenar hoy no guarda la propuesta: la calcula con las rondas de días anteriores.
- **F4 · Instalable.** Con la letra al 200% se salían Hoy, Ejercicios, Ajustes, Privacidad y Camiones; se corrigieron.
  La actualización se prueba publicando otra versión en un servidor aparte durante una partida.
- **F5 · Contenido diario.** Los límites de [contenido.md](../contenido.md) se comprobaron con niveles temporales.
- **F6 · Cierre.** Verificación completa y documentación. GitHub Actions detectó que los nombres largos se salían del
  casillero con otra letra de sistema; ahora el sitio sirve la suya. Se reprodujo acá con una letra ancha y se corrió
  toda la suite con ella.

### Estado de cierre

Falta lo que depende de la persona: P01, P03 y P04 en [pendientes](00_pendientes_fuera_de_scope.md), y el merge.

## 2. Recorrido en pantalla

**Preparación:** `npm ci`, `npm run build` y `npm run preview`, o la vista previa del PR. En el teléfono, seguir
[prueba-android.md](../prueba-android.md).

1. En Inicio, tocar Entrenar hoy. Hay tres juegos distintos y al menos uno no es de memoria.
2. Empezar el primero. Explicación, práctica sin puntaje y tres rondas.
3. Responder mal a propósito dos rondas en un nivel mayor que 1. Ofrece bajar y no baja solo.
4. Responder bien dos rondas seguidas sin ayuda. Pasa al nivel siguiente.
5. Pedir la ayuda. Se usa una sola vez por ronda y esa ronda no cuenta para subir.
6. Tocar Pausa. El tablero se oculta y se puede repetir con otra ronda o bajar de nivel.
7. Jugar a Pedido y después a otro. Ofrece recordar el pedido.
8. Mirar Historial. Están las rondas por día, con las de ayuda señaladas.
9. En Ajustes, descargar una copia, borrar todo y restaurarla.

**Invariantes**

- Nada sale del dispositivo: cero pedidos a otros dominios y cero cookies.
- El sitio sigue sin indexar.
- El nivel nunca baja solo, y fijo no cambia.
- Atrás no pierde la partida.
- Nada depende sólo del color ni del sonido.
