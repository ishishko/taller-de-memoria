---
dominio: catalogo
prefijo: CAT
---

# Catálogo

### CAT-01 · Un solo catálogo
Cada objeto tiene id, nombre, categoría y dibujo en el repositorio. Los nombres son los que se usan en Argentina y tienen hasta 10 letras; las herramientas, hasta 8, para entrar en las grillas de 76 px.
- Código: src/catalogo/objetos.ts, src/catalogo/dibujos.ts
- Pruebas: src/catalogo/objetos.test.ts, pruebas/contenido.spec.ts

### CAT-02 · Dibujos propios, a color
Cada dibujo es propio, sin marcas ni fotos, y usa los metales compartidos con los motores. No lleva estilos, identificadores ni referencias externas, porque la CSP los bloquea. El nombre se escribe siempre al lado.
- Código: src/catalogo/dibujos.ts, src/juegos/armado/metal.ts
- Pruebas: src/catalogo/objetos.test.ts

### CAT-03 · Cada dibujo se mueve
Cada objeto y cada pieza de armado lleva su funcionamiento básico en un ciclo corto, escrito en el dibujo. Arranca y termina quieto. Se mueven de a pocos, por turno: primero los recién aparecidos y después el que hace más que no se mueve, así el movimiento no da pistas. Al tocar uno, se mueve ése. Con «reducir movimiento» quedan quietos. En Control de piezas y antes de responder en Engranajes no se mueve nada, porque taparía o daría la respuesta.
- Código: src/catalogo/movimiento.ts, src/catalogo/dibujos.ts, src/componentes/vida.ts
- Pruebas: src/catalogo/objetos.test.ts, pruebas/armado.spec.ts
