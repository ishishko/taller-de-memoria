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
| `engranajes` | `minimo`, `maximo`, `correas`, `casos` | Hasta 6 engranajes; 8 casos |

Son una guía: la que decide es la verificación.

## Objetos y tareas

- **Tarea de Orden de trabajo:** una línea más en `tareas`, en `src/juegos/orden/contenido.ts`. Hasta 26 letras, sin
  orden deducible y sin ser una instrucción de reparación.
- **Herramienta, repuesto o camión:** la silueta en `src/catalogo/dibujos.ts`, con su origen y autor, y el nombre en
  `src/catalogo/objetos.ts`. Hasta 10 letras; las herramientas, hasta 8. Aparece en los juegos que usan esa categoría.

## Verificar

```bash
npm run build
npm run verificar:contenido
```

Juega 1.000 rondas de cada nivel y mide cada uno en el navegador. Si algo falla, el mensaje dice el juego, la
modalidad, el nivel y el motivo:

- `se pasa N px de alto`: hay demasiadas piezas para la pantalla.
- `Hay que agregarlos`: falta en `publicado.json`.
- `sigue existiendo`: se borró o renombró un `id` publicado.

## Un juego nuevo

Eso sí es código y necesita plan: una carpeta en `src/juegos/` con `motor.ts`, `contenido.ts`, su vista e
`index.ts` (CON-01), sus reglas en `docs/spec/juegos/` y su jugador en `pruebas/jugadores.ts`.
