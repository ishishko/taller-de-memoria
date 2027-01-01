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
| [Catálogo](catalogo/reglas.md) | Objetos, nombres, dibujos |
| [Sesión](sesion/reglas.md) | Etapas, ejemplo, guía, ayudas, pausa y Atrás |
| [Progresión](progresion/reglas.md) | Niveles, Entrenar hoy y recuerdo diferido |
| [Sonido](sonido/reglas.md) | Grabaciones, botón de sonido y voz |
| [Datos](datos/reglas.md) | Qué se guarda, fallas y copias |
| [Banco de herramientas](juegos/banco/reglas.md) | Reglas del juego |
| [Pedido de repuestos](juegos/pedido/reglas.md) | Reglas del juego |
| [Cajas del taller](juegos/cajas/reglas.md) | Reglas del juego |
| [Camiones en el depósito](juegos/camiones/reglas.md) | Reglas del juego |
| [Orden de trabajo](juegos/orden/reglas.md) | Reglas del juego |
| [¿Qué pieza falta?](juegos/falta/reglas.md) | Reglas del juego |
| [Control de calidad](juegos/control/reglas.md) | Reglas del juego |
| [Engranajes](juegos/engranajes/reglas.md) | Reglas del juego |
| [Juegos de armado](juegos/armado/reglas.md) | Motor en corte, Distribución y Embrague |

## Por ruta

| Ruta | Leer |
|---|---|
| src/juegos/** | contenido/reglas.md |
| src/juegos/banco/** | juegos/banco/reglas.md, contenido/reglas.md |
| src/juegos/pedido/** | juegos/pedido/reglas.md, contenido/reglas.md |
| src/juegos/cajas/** | juegos/cajas/reglas.md, contenido/reglas.md |
| src/juegos/camiones/** | juegos/camiones/reglas.md, contenido/reglas.md |
| src/juegos/orden/** | juegos/orden/reglas.md, contenido/reglas.md |
| src/juegos/falta/** | juegos/falta/reglas.md, contenido/reglas.md |
| src/juegos/control/** | juegos/control/reglas.md, contenido/reglas.md |
| src/juegos/engranajes/** | juegos/engranajes/reglas.md, contenido/reglas.md |
| src/juegos/armado/** | juegos/armado/reglas.md, contenido/reglas.md |
| src/juegos/corte/** | juegos/armado/reglas.md, contenido/reglas.md |
| src/juegos/distribucion/** | juegos/armado/reglas.md, contenido/reglas.md |
| src/juegos/embrague/** | juegos/armado/reglas.md, contenido/reglas.md |
| src/catalogo/** | catalogo/reglas.md |
| src/sesion/** | sesion/reglas.md |
| src/sonidos/** | sonido/reglas.md |
| src/componentes/** | contenido/reglas.md |
| src/estilos/** | contenido/reglas.md |
| src/progresion/** | progresion/reglas.md |
| src/datos/** | datos/reglas.md |
| src/pantallas/RondasJuego.vue | sesion/reglas.md, progresion/reglas.md |
| src/pantallas/ArmadoJuego.vue | juegos/armado/reglas.md, sesion/reglas.md, sonido/reglas.md |
| src/componentes/Ejemplo.vue | sesion/reglas.md, datos/reglas.md |
| src/pantallas/PantallaAjustes.vue | datos/reglas.md |
| src/App.vue | _transversal/infraestructura/reglas.md |
| src/** | _transversal/infraestructura/reglas.md |
| wrangler.jsonc | _transversal/infraestructura/reglas.md |
| public/** | _transversal/infraestructura/reglas.md |
| pruebas/** | _transversal/pruebas/reglas.md |
| scripts/sonidos.py | sonido/reglas.md |
| scripts/** | _transversal/proceso/reglas.md |
