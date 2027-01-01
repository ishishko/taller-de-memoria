# Sumar contenido

Receta para agregar niveles, modalidades u objetos sin tocar código. No necesita plan: alcanza una rama
`contenido/<tema>` y un PR.

## Un nivel nuevo

1. Abrir `src/juegos/<juego>/contenido.ts` y agregar una fila al final de la lista de niveles:

   ```ts
   { id: 'n6', params: { herramientas: 7, lado: 4 } },
   ```

2. Agregar ese `id` en `pruebas/contenido/publicado.json`, en la misma modalidad.
3. Verificar (ver abajo).

El orden lo da el lugar en la lista. El `id` **no se cambia nunca** después de publicarlo: el progreso guardado en
cada teléfono lo usa. Para meter un nivel en el medio se le pone un `id` nuevo, por ejemplo `n2b`.

## Una modalidad nueva

Es otro bloque en la misma lista `modalidades`, con sus niveles:

```ts
{
  id: 'ojo-fino',
  nombre: 'Ojo fino',
  descripcion: 'Cambia un solo detalle en cada pieza.',
  niveles: [
    { id: 'n1', params: { iguales: 3, total: 9, columnas: 3, diferencias: 1 } },
  ],
},
```

Aparece sola en la pantalla del juego, con progreso e historial propios. Se agrega también en `publicado.json`
como `"<juego>/<modalidad>": ["n1"]`.

## Qué se puede cambiar en cada juego

| Juego | Parámetros | Límites para que entre en 360×560 |
|---|---|---|
| `banco` | `herramientas`, `lado` | `lado` 3 o 4; hasta 12 herramientas y menos que casilleros |
| `pedido` | `objetivos` | Hasta 9 |
| `cajas` | `pares`, `ajenas` | Hasta 9 pares |
| `camiones` | `camiones`, `movimientos` | Hasta 5 camiones |
| `orden` | `pasos` | Hasta 8 |
| `falta` | `piezas`, `tableros`, `opciones` | Hasta 12 piezas; 4 opciones |
| `control` | `iguales`, `total`, `columnas`, `diferencias` | Hasta 5×5; el total, por lo menos el doble de las iguales |
| `corte`, `distribucion`, `embrague` | `piezas`, `silueta`, `ajenas` | Hasta 12 entre `piezas` y `ajenas`; las `ajenas` tienen que estar en `seccion.piezas` |
| `engranajes` | `minimo`, `maximo`, `correas`, `casos` | Hasta 6 engranajes; 8 casos |

Son una guía: la que decide es la verificación.

## Objetos y tareas

- **Tarea de Orden de trabajo:** una línea más en `tareas`, en `src/juegos/orden/contenido.ts`. Hasta 26 letras, sin
  orden deducible y sin ser una instrucción de reparación.
- **Herramienta, repuesto o camión:** el dibujo en `src/catalogo/dibujos.ts`, propio, a color y sobre una
  caja de 100×100, con los metales de `src/juegos/armado/metal.ts` (CAT-02); y el nombre en
  `src/catalogo/objetos.ts`. Lleva su movimiento (CAT-03): se envuelve la parte que se mueve con `girar`, `hamacar`,
  `correr`, `gota`, `humo` o `chispa`, de `src/catalogo/movimiento.ts`. Hasta 10 letras; las herramientas, hasta 8. Aparece en los juegos que usan esa categoría.

## Una sección de armado

Luces, frenos o cualquier mecanismo donde se pone cada pieza en su lugar. El motor, la pantalla, el arrastre, los sonidos
y el ejemplo ya están: una sección es una carpeta con datos y dibujos.

1. **Carpeta** `src/juegos/<seccion>/`, copiando `src/juegos/corte/`, que tiene tres archivos.
2. **`contenido.ts`**, los textos y los niveles:

   ```ts
   export const seccion = {
     piezas: {
       faro: {
         nombre: 'Faro',                                // hasta 16 letras; palabras de hasta 9
         con: 'el faro',                                // «Falta el faro.», «Ahora tocá dónde va el faro.»
         mal: 'Así como está, no alumbra.',             // qué pasa si está en otro lugar
         va: 'El faro va adelante, al final del cable.', // dónde va
       },
     },
     orden: ['bateria', 'llave', 'faro'],               // en qué orden se explican los problemas; sin las ajenas
     punto: false,                                      // true suma la puesta a punto
     boton: 'Encender',
   } satisfies Seccion
   ```

   Cada nivel dice qué `piezas` se ponen, si hay `silueta` y qué `ajenas` se mezclan. Las que no pide ya están puestas.
   La escalera es la de ARM-08: 3; 5; 5 más 2 que no van; 5 más 5; 6 más 6. La sexta pieza, recién en el último. Con más de 6 conviene un nombre de una palabra.
3. **`dibujos.ts`**, un `DibujoArmado` (`src/juegos/armado/dibujo.ts`): la `caja` del dibujo, `piezas` centradas en 0,0,
   `lugares` donde se sueltan, `donde` para el lector de pantalla, el `fondo` y `pose`, que da la posición de cada pieza
   según los grados. Los metales y bulones están en `src/juegos/armado/metal.ts`. Dibujos propios, sin marcas. Las
   piezas que no van usan el dibujo del catálogo: `filtro: ajena('filtro')`. Un dibujo
   apaisado lleva `ancho: true` y las piezas van abajo.
4. **`index.ts`:** `id`, un `orden` libre, nombre, descripción, `dibujo` (el objeto del catálogo que lo representa en las
   listas), y en `ejemploDeArmado` las piezas del nivel 1 y cuál pone
   la mano.
5. **Pruebas:** los niveles en `publicado.json`, el `id` en `deArmado` (`pruebas/apoyo.ts`) y una línea en
   `pruebas/jugadores.ts` con `armador`.
6. **Regla:** una fila en `docs/spec/INDICE.md` que lleve a `juegos/armado/reglas.md`. Sólo se escribe una regla nueva si la
   sección hace algo que las otras no.
7. Verificar. Arma 1.000 veces cada nivel, bien y con errores, y avisa si falta un texto. Los textos los revisa la persona
   antes de publicar.

Si en lugar de encender el motor tiene que pasar otra cosa, como prenderse una luz, eso sí es código y necesita plan.

## Verificar

```bash
npm run build
npm run verificar:contenido
```

No hace falta tocar el ejemplo animado ni la guía: son del juego, no del nivel. Juega 1.000 rondas de cada nivel y mide cada uno en el navegador. Si algo falla, el mensaje dice el juego, la
modalidad, el nivel y el motivo:

- `se pasa N px de alto`: hay demasiadas piezas para la pantalla.
- `Hay que agregarlos`: falta en `publicado.json`.
- `sigue existiendo`: se borró o renombró un `id` publicado.

## Un juego nuevo

Eso sí es código y necesita plan: una carpeta en `src/juegos/` con `motor.ts`, `contenido.ts`, su vista e
`index.ts` (CON-01), sus reglas en `docs/spec/juegos/` y su jugador en `pruebas/jugadores.ts`. En `index.ts` van
también:

- `dibujo`: el objeto del catálogo que lo representa en las listas.
- `ejemplo`: una ronda chica escrita a mano y los toques que la resuelven, con `ejemploDeRonda` (SES-07).
- `guia`: qué `data-opcion` conviene tocar en cada momento, o `null` si ya se puede confirmar (SES-08).
