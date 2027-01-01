---
dominio: juegos/armado
prefijo: ARM
---

# Juegos de armado

Motor en corte, Distribución y Embrague y puesta a punto comparten estas reglas. Cada uno es una sección: una carpeta con sus piezas, textos, niveles y dibujos. Son esquemas simplificados, no una guía de reparación.

### ARM-01 · Una pieza, un lugar
Cada pieza está en la bandeja o en un solo lugar. Poner una en un lugar ocupado devuelve la que estaba. Ninguna se pierde ni se repite.
- Código: src/juegos/armado/motor.ts
- Pruebas: src/juegos/armado/motor.test.ts

### ARM-02 · Un solo problema por vez
Al probar se explica un único problema y dónde va esa pieza: primero una que no corresponde a la sección, después una mal puesta y después una que falta. El orden entre piezas lo da la sección. Cada pieza tiene su propia explicación.
- Código: src/juegos/armado/motor.ts
- Pruebas: src/juegos/armado/motor.test.ts, pruebas/contenido/armado.test.ts, pruebas/armado.spec.ts
- Motivo: una lista de errores no dice por dónde empezar.

### ARM-03 · Lo que está bien queda
Después de la explicación vuelven a la bandeja sólo las piezas mal puestas. Se prueba las veces que haga falta.
- Código: src/juegos/armado/motor.ts
- Pruebas: src/juegos/armado/motor.test.ts

### ARM-04 · Cuenta el primer intento
Los objetivos son las piezas del nivel y los aciertos, las que nunca se probaron en un lugar equivocado. Probar con piezas todavía en la bandeja no suma errores. El giro de la puesta a punto no cuenta.
- Código: src/juegos/armado/motor.ts
- Pruebas: src/juegos/armado/motor.test.ts, src/juegos/armado/intentos.test.ts
- Motivo: como se reintenta hasta que arranca, el resultado final siempre sería perfecto y no serviría para elegir el nivel.

### ARM-05 · Puesta a punto
Después de montar, el volante queda desfasado entre 3 y 5 pasos de 12 grados hacia cualquier lado. Se enciende con las dos marcas juntas; en una vuelta completa también lo están.
- Código: src/juegos/armado/motor.ts
- Pruebas: src/juegos/armado/motor.test.ts, pruebas/armado.spec.ts

### ARM-06 · Los niveles son datos
Un nivel dice qué piezas se ponen, si se ve la silueta de cada una y qué piezas ajenas se mezclan en la bandeja. Las que no pide ya están puestas. Se puede probar en cualquier momento.
- Código: src/juegos/armado/motor.ts
- Pruebas: src/juegos/armado/motor.test.ts, pruebas/contenido/armado.test.ts

### ARM-07 · Sin puntería
Una pieza se pone arrastrándola, tocándola y después tocando el lugar, o con el teclado. Con el dedo vale el lugar más próximo, hasta 52 px afuera; si se suelta lejos, vuelve a la bandeja.
- Código: src/juegos/armado/cerca.ts, src/juegos/armado/TableroArmado.vue
- Pruebas: src/juegos/armado/cerca.test.ts, pruebas/armado.spec.ts

### ARM-08 · Cada nivel se nota
Los cinco niveles llevan 3, 5, 5, 5 y 6 piezas. El 1 y el 2 muestran la silueta. Desde el 3 no se ve y se mezclan piezas que no van: 2, 5 y 6. La sexta pieza de cada sección se pide recién en el 5. Entre todos los niveles se ponen todas las piezas de la sección.
- Código: src/juegos/corte/contenido.ts, src/juegos/distribucion/contenido.ts, src/juegos/embrague/contenido.ts
- Pruebas: pruebas/contenido/armado.test.ts
- Motivo: subir de a poco se sentía siempre igual.
