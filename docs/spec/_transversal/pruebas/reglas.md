---
dominio: _transversal/pruebas
prefijo: PRU
---

# Pruebas

### PRU-01 · Navegadores y medidas
Las pruebas corren en Chrome con 360×560 y con 1280×800. En GitHub Actions se suma WebKit con 360×560.
- Código: playwright.config.ts, .github/workflows/pruebas.yml
- Pruebas: sin prueba — es la configuración de la propia suite

### PRU-02 · Accesibilidad automática
Cada pantalla pasa axe sin errores y su texto base mide 20 px. En los juegos el contraste es de 7:1 o más.
- Código: src/estilos/base.css
- Pruebas: pruebas/inicio.spec.ts, pruebas/accesibilidad.spec.ts, pruebas/partida.spec.ts, pruebas/armado.spec.ts

### PRU-03 · Texto agrandado
Con el tamaño de letra al doble se puede desplazar, pero ningún texto se corta ni aparece desplazamiento de costado.
- Código: src/estilos/base.css, src/estilos/tablero.css
- Pruebas: pruebas/accesibilidad.spec.ts
