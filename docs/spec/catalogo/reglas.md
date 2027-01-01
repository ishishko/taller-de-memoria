---
dominio: catalogo
prefijo: CAT
---

# Catálogo

### CAT-01 · Un solo catálogo
Cada objeto tiene id, nombre, categoría y dibujo en el repositorio. Los nombres son los que se usan en Argentina y tienen hasta 10 letras; las herramientas, hasta 8, para entrar en las grillas de 76 px.
- Código: src/catalogo/objetos.ts, src/catalogo/dibujos.ts
- Pruebas: src/catalogo/objetos.test.ts

### CAT-02 · Dibujos propios, a color
Cada dibujo es propio, sin marcas ni fotos, y usa los metales compartidos con los motores. No lleva estilos, identificadores ni referencias externas, porque la CSP los bloquea. El nombre se escribe siempre al lado.
- Código: src/catalogo/dibujos.ts, src/juegos/armado/metal.ts
- Pruebas: src/catalogo/objetos.test.ts
