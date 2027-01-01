---
dominio: datos
prefijo: DAT
---

# Datos

### DAT-01 · Sólo en el dispositivo
Por ronda se guarda id, fecha, juego, modalidad, nivel, objetivos, aciertos, errores, precisión, ayudas y duración. Nada personal ni de salud. Todo queda en el almacenamiento del navegador.
- Código: src/datos/modelo.ts, src/datos/almacen.ts
- Pruebas: src/datos/almacen.test.ts

### DAT-02 · Si no se puede guardar, se juega igual
Leer, guardar y borrar devuelven un resultado, nunca una excepción. Si guardar falla, se avisa y la partida sigue con los datos en memoria.
- Código: src/datos/almacen.ts, src/datos/useDatos.ts
- Pruebas: src/datos/almacen.test.ts, pruebas/partida.spec.ts

### DAT-03 · Lo ilegible no se pisa
Si lo guardado está dañado, antes de empezar de nuevo queda una copia aparte. Si esa copia no se pudo hacer, no se guarda nada encima hasta que la persona borre los datos.
- Código: src/datos/almacen.ts
- Pruebas: src/datos/almacen.test.ts

### DAT-04 · Copia validada entera
Una copia se valida completa antes de reemplazar los datos: estructura, tipos, números finitos y precisión entre 0 y 1. Si algo falla, se rechaza y los datos actuales no cambian. Una copia de una versión más nueva se rechaza con su motivo.
- Código: src/datos/copia.ts
- Pruebas: src/datos/copia.test.ts

### DAT-05 · Conservar los datos
Al guardar la primera ronda se pide almacenamiento persistente. Ajustes permite descargar una copia, restaurarla y borrar todo, siempre con confirmación antes de reemplazar o borrar.
- Código: src/datos/useDatos.ts, src/pantallas/PantallaAjustes.vue
- Pruebas: pruebas/ajustes.spec.ts

### DAT-06 · Lo nuevo no invalida lo guardado
Un campo que se agrega es opcional: los datos y las copias de una versión anterior siguen valiendo sin migrar. «No mostrar más hoy» se guarda por juego con el día local y vence al día siguiente.
- Código: src/datos/modelo.ts, src/datos/copia.ts, src/componentes/Ejemplo.vue
- Pruebas: src/datos/copia.test.ts, pruebas/armado.spec.ts
