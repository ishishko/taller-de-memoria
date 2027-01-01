---
dominio: progresion
prefijo: PRO
---

# Progresión y recorrido

### PRO-01 · Subir
Con dos rondas seguidas de 0,8 o más sin ayudas se pasa al nivel siguiente y la cuenta vuelve a cero. En el último nivel no pasa nada. Una ronda con ayuda o bajo 0,8 corta la seguidilla.
- Código: src/progresion/niveles.ts, src/progresion/usePartida.ts
- Pruebas: src/progresion/niveles.test.ts, pruebas/recorrido.spec.ts

### PRO-02 · Bajar se ofrece, nunca es automático
Con dos rondas seguidas bajo 0,5 se ofrece bajar. Si la persona no quiere, la cuenta vuelve a cero. Al tocar Volver con una ronda en curso siempre se puede bajar. En el primer nivel no se ofrece.
- Código: src/progresion/niveles.ts, src/progresion/usePartida.ts
- Pruebas: src/progresion/niveles.test.ts, pruebas/recorrido.spec.ts

### PRO-03 · Nivel fijo
Con el nivel fijo no se sube ni se ofrece bajar.
- Código: src/progresion/niveles.ts
- Pruebas: src/progresion/niveles.test.ts

### PRO-04 · Entrenar hoy
Propone tres juegos distintos, de al menos dos grupos, con prioridad para los que hace más que no se juegan. La propuesta no cambia durante el día. Un juego cuenta como hecho con tres rondas de ese día; los de armado, con un armado.
- Código: src/progresion/hoy.ts, src/pantallas/PantallaHoy.vue
- Pruebas: src/progresion/hoy.test.ts, pruebas/recorrido.spec.ts, pruebas/armado.spec.ts

### PRO-05 · Recuerdo diferido
Al terminar una partida de un juego con recuerdo queda guardado el último pedido. Después de terminar otro juego distinto se ofrecen seis opciones: tres de ese pedido y tres que no aparecieron en él. Es opcional, se ofrece una sola vez, se guarda aparte y no mueve el nivel.
- Código: src/progresion/recuerdo.ts, src/pantallas/PantallaRecuerdo.vue
- Pruebas: src/progresion/recuerdo.test.ts, pruebas/recorrido.spec.ts

### PRO-06 · Un solo botón para empezar
«Jugar», en la portada, abre el próximo juego de Entrenar hoy en su modalidad y nivel, sin elegir nada. Terminados los tres, sigue con el que hace más que no se juega. Al final de cada juego se pasa al siguiente con un toque.
- Código: src/progresion/hoy.ts, src/progresion/useHoy.ts, src/pantallas/PantallaInicio.vue
- Pruebas: src/progresion/hoy.test.ts, pruebas/recorrido.spec.ts
