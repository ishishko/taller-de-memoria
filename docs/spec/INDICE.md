# Especificación vigente

Antes de modificar una ruta, leer sus reglas. En la tabla por ruta se lee la fila más específica.
`node scripts/check-spec.mjs` verifica identificadores, rutas y citas; no interpreta si el código cumple la regla.

## Por dominio

| Dominio | Qué cubre |
|---|---|
| [Proceso](_transversal/proceso/reglas.md) | Plan, goal, subagentes y autorizaciones |
| [Infraestructura](_transversal/infraestructura/reglas.md) | Versiones, publicación, CSP e indexación |
| [Pruebas](_transversal/pruebas/reglas.md) | Navegadores, medidas y accesibilidad |

## Por ruta

| Ruta | Leer |
|---|---|
| src/** | _transversal/infraestructura/reglas.md |
| public/** | _transversal/infraestructura/reglas.md |
| pruebas/** | _transversal/pruebas/reglas.md |
| scripts/** | _transversal/proceso/reglas.md |
