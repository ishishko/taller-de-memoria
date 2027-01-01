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
Cada pantalla pasa axe sin errores y su texto base mide 20 px.
- Código: src/estilos/base.css
- Pruebas: pruebas/inicio.spec.ts
