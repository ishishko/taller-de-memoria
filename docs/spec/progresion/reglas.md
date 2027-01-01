---
dominio: progresion
prefijo: PRO
---

# Progresión y recorrido

### PRO-01 · Subir
Con tres partidas buenas se pasa solo al nivel siguiente y la cuenta vuelve a cero. Una partida son tres rondas o, en los de armado, un armado. Es buena con el 90 % bien y sin ayudas pedidas (la guía de la primera vez no lo es, SES-08); si pide entre 5 y 9 cosas se perdona una, y con menos de 5 tienen que estar todas. La que no llega no suma ni borra las anteriores. Al final se ve cuántas van y cuántas faltan. Una partida a medias no cuenta. En el último nivel no pasa nada.
- Código: src/progresion/niveles.ts, src/progresion/usePartida.ts
- Pruebas: src/progresion/niveles.test.ts, pruebas/recorrido.spec.ts

### PRO-02 · Repaso en el nivel anterior
Una partida bajo el 60 % pasa solo al nivel anterior: se juegan tres partidas ahí y se vuelve, salgan como salgan. Durante el repaso no se baja más. Del primer nivel no se baja. Aparte, al tocar Volver con una ronda en curso siempre se puede bajar a mano, y ahí se queda.
- Código: src/progresion/niveles.ts, src/progresion/usePartida.ts
- Pruebas: src/progresion/niveles.test.ts, pruebas/recorrido.spec.ts
- Motivo: cambiar de nivel por un rato corta la monotonía de repetir uno que no sale.

### PRO-03 · Nivel fijo
Con el nivel fijo no se sube ni se baja solo.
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
«Jugar», en la portada, abre el próximo juego de Entrenar hoy en su modalidad y nivel, sin elegir nada. Terminados los tres, sigue con el que hace más que no se juega. Al final de cada juego el botón principal es «Seguir jugando», en el mismo; pasar al siguiente queda a un toque.
- Código: src/progresion/hoy.ts, src/progresion/useHoy.ts, src/pantallas/PantallaInicio.vue
- Pruebas: src/progresion/hoy.test.ts, pruebas/recorrido.spec.ts
