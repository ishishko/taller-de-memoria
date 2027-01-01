# Especificación vigente

Antes de modificar una ruta, leer sus reglas. En la tabla por ruta se lee la fila más específica.
`node scripts/check-spec.mjs` verifica identificadores, rutas y citas; no interpreta si el código cumple la regla.

## Por dominio

| Dominio | Qué cubre |
|---|---|
| [Proceso](_transversal/proceso/reglas.md) | Plan, goal, subagentes y autorizaciones |
| [Infraestructura](_transversal/infraestructura/reglas.md) | Versiones, publicación, CSP e indexación |
| [Pruebas](_transversal/pruebas/reglas.md) | Navegadores, medidas y accesibilidad |
| [Contenido](contenido/reglas.md) | Contratos de un juego, niveles, modalidades y verificación |
| [Catálogo](catalogo/reglas.md) | Objetos, nombres, siluetas y créditos |
| [Sesión](sesion/reglas.md) | Etapas, ayudas, pausa y Atrás |
| [Datos](datos/reglas.md) | Qué se guarda, fallas y copias |
| [Banco de herramientas](juegos/banco/reglas.md) | Reglas del juego |

## Por ruta

| Ruta | Leer |
|---|---|
| src/juegos/** | contenido/reglas.md |
| src/juegos/banco/** | juegos/banco/reglas.md, contenido/reglas.md |
| src/catalogo/** | catalogo/reglas.md |
| src/sesion/** | sesion/reglas.md |
| src/componentes/** | contenido/reglas.md |
| src/estilos/** | contenido/reglas.md |
| src/datos/** | datos/reglas.md |
| src/pantallas/PantallaJuego.vue | sesion/reglas.md |
| src/** | _transversal/infraestructura/reglas.md |
| public/** | _transversal/infraestructura/reglas.md |
| pruebas/** | _transversal/pruebas/reglas.md |
| scripts/** | _transversal/proceso/reglas.md |
