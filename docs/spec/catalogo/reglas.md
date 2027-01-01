---
dominio: catalogo
prefijo: CAT
---

# Catálogo

### CAT-01 · Un solo catálogo
Cada objeto tiene id, nombre, categoría y silueta propia en el repositorio. Los nombres son los que se usan en Argentina y tienen hasta 10 letras; las herramientas, hasta 8, para entrar en las grillas de 76 px.
- Código: src/catalogo/objetos.ts, src/catalogo/dibujos.ts
- Pruebas: src/catalogo/objetos.test.ts

### CAT-02 · Origen de cada silueta
Cada silueta declara su origen y, si es de Game Icons, su autor. Acerca de muestra los créditos y las licencias.
- Código: src/catalogo/dibujos.ts
- Pruebas: src/catalogo/objetos.test.ts
