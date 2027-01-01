---
dominio: _transversal/infraestructura
prefijo: INF
---

# Infraestructura

### INF-01 · Sólo recursos propios
La CSP bloquea todo recurso de otro dominio. La vista previa local sirve las mismas cabeceras que producción.
- Código: public/_headers, vite.config.ts
- Pruebas: pruebas/inicio.spec.ts

### INF-02 · Sin indexar hasta la apertura
El sitio pide a los buscadores que no lo indexen, por cabecera y por etiqueta, hasta que la persona autorice abrirlo.
- Código: public/_headers, index.html
- Pruebas: pruebas/inicio.spec.ts

### INF-03 · Versiones exactas
Node está fijado en `.node-version` y las dependencias, en versiones exactas.
- Código: .node-version, package.json
- Pruebas: sin prueba — GitHub Actions instala con esas versiones en cada PR
- Motivo: TypeScript sigue en la 6 porque `vue-tsc` todavía no funciona con la 7; Playwright coincide con el Chrome de la sesión de trabajo.

### INF-04 · Dirección desconocida
Una dirección que no existe lleva a Inicio.
- Código: src/rutas.ts
- Pruebas: pruebas/inicio.spec.ts

### INF-05 · Funciona sin conexión
Después de la primera visita, todas las pantallas y los juegos abren sin conexión. Se puede instalar desde Ajustes.
- Código: vite.config.ts, src/instalacion.ts
- Pruebas: pruebas/instalable.spec.ts

### INF-06 · Actualizar sin cortar
Una versión nueva se ofrece fuera de las partidas y se aplica sólo cuando la persona la acepta.
- Código: src/App.vue, vite.config.ts
- Pruebas: pruebas/instalable.spec.ts

### INF-07 · Publicación en Cloudflare Workers
Cada cambio en `main` se publica solo, como archivos, en el Worker `taller-de-memoria`. La configuración está en el repositorio. Compila con `npm run build` y publica con `npx wrangler deploy`.
- Código: wrangler.jsonc
- Pruebas: sin prueba — la publicación la hace Cloudflare; se comprueba con `npx wrangler deploy --dry-run`
