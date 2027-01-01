---
dominio: juegos/orden
prefijo: ORD
---

# Orden de trabajo

### ORD-01 · Recordar una secuencia
Se lee una lista numerada de pasos y después se arma tocándolos en orden; se pueden subir, bajar y quitar. Los pasos no tienen un orden deducible ni son instrucciones de reparación, tienen hasta 26 letras, y las opciones nunca aparecen ya ordenadas.
- Código: src/juegos/orden/motor.ts, src/juegos/orden/VistaOrden.vue
- Pruebas: src/juegos/orden/motor.test.ts

### ORD-02 · Precisión
Es la cantidad de pasos en su posición sobre el total.
- Código: src/juegos/orden/motor.ts
- Pruebas: src/juegos/orden/motor.test.ts
