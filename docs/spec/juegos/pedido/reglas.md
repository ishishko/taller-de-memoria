---
dominio: juegos/pedido
prefijo: PED
---

# Pedido de repuestos

### PED-01 · Reconocer lo que se leyó
Se lee una lista de repuestos sólo con nombres y después se marcan entre opciones con dibujo. Las opciones son los pedidos más la misma cantidad de ajenos, todos distintos y mezclados. La misma ronda da los repuestos para el recuerdo diferido.
- Código: src/juegos/pedido/motor.ts, src/juegos/pedido/VistaPedido.vue
- Pruebas: src/juegos/pedido/motor.test.ts

### PED-02 · Precisión
Es `max(0, aciertos − marcados de más) / pedidos`. Marcar todo da 0. Errores son los de más y los que faltaron.
- Código: src/juegos/pedido/motor.ts
- Pruebas: src/juegos/pedido/motor.test.ts
