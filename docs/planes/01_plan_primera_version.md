# Plan 01 — Primera versión

**Estado:** aprobado el 2027-01-01, implementado, en revisión
**Forma de ejecución:** un solo goal, una rama (`feat/primera-version`) y un solo PR

## 1. Objetivo

Publicar 8 juegos completos en el celular y dejar el sitio listo para **sumar niveles y modalidades todos los
días cambiando sólo datos**.

## 2. Contenido que crece todos los días

Es la decisión que ordena el resto.

- **Modalidad:** una variante jugable de un juego, con su propia lista de niveles y su propio progreso.
- **Nivel:** una fila de parámetros. La cantidad de niveles es libre; los 5 iniciales son el punto de partida.

| Quiero sumar | Qué se toca |
|---|---|
| Un nivel | Una fila en `src/juegos/<juego>/contenido.ts` |
| Una modalidad con las mismas reglas | Un bloque en `contenido.ts` |
| Un objeto o un texto | Una entrada en `src/catalogo/` |
| Una modalidad con una regla nueva | Un parámetro del motor, su regla y sus pruebas |
| Un juego | Una carpeta nueva en `src/juegos/`; se registra sola |

`npm run verificar:contenido` recorre **todo** el contenido, sin escribir pruebas para cada nivel nuevo:

- 1.000 rondas válidas por nivel, con semillas distintas.
- Hay objetos suficientes en el catálogo para objetivos y distractores.
- Responder bien da 1; marcar todo no da ventaja.
- El tablero para observar entra en 360×560.
- Los identificadores son únicos y ningún nivel publicado desapareció.

**Historial estable:** cada nivel tiene un `id` fijo y el orden lo da su lugar en la lista. Se puede insertar un
nivel en el medio sin alterar el progreso guardado. Un nivel publicado no cambia de parámetros: se retira y se
agrega otro.

**Publicación:** rama `contenido/*`, PR, verificación en verde, merge y Cloudflare publica. Cada novedad llega en
la próxima visita, sin cortar una partida.

## 3. Estructura y contratos

```
src/
  juegos/<juego>/    motor.ts, contenido.ts, Vista.vue, index.ts y sus pruebas
  juegos/registro.ts reúne las carpetas con import.meta.glob
  sesion/            etapas comunes, pausa, ayuda y Atrás
  progresion/        subir, ofrecer bajar, nivel fijo y Entrenar hoy
  datos/             almacenamiento, migraciones y copia
  catalogo/          objetos, dibujos y créditos
  pantallas/  componentes/  estilos/
```

`juegos` no conoce `sesion` ni `datos`; la sesión no conoce ningún juego en particular.

```ts
interface Nivel<P> { id: string; params: P }
interface Modalidad<P> { id: string; nombre: string; descripcion: string; niveles: readonly Nivel<P>[] }

type Azar = () => number // con semilla en pruebas
interface Correccion { objetivos: number; aciertos: number; errores: number; precision: number }

// Una ronda es una lista de pasos: la misma sesión sirve para tableros, movimientos o casos sueltos.
type Paso = { tipo: 'observar' | 'responder'; indice: number }

interface Motor<P, R, A> {
  generar(params: P, azar: Azar): R
  pasos(ronda: R): readonly Paso[]
  respuestaCorrecta(ronda: R): A
  corregir(ronda: R, respuesta: A): Correccion
}

interface Juego<P, R, A> {
  id: string
  nombre: string
  capacidad: string
  grupo: 'memoria' | 'atencion' | 'razonamiento'
  ayuda: 'volver-a-mirar' | 'pista'
  motor: Motor<P, R, A>
  modalidades: readonly Modalidad<P>[]
}

interface RegistroRonda extends Correccion {
  id: string
  fecha: string
  juego: string
  modalidad: string
  nivel: string
  diferido: boolean
  ayudas: number
  duracionMs?: number
}
```

## 4. Reglas comunes

- Etapas: explicación, práctica sin puntaje la primera vez, observar, responder, revisar y resumen. Siempre se
  puede pausar, repetir, salir y bajar de nivel.
- Sube con dos rondas seguidas de 0,8 o más sin ayudas. Con dos seguidas bajo 0,5 ofrece bajar; nunca baja solo.
  El nivel se puede fijar.
- Se observa sin límite hasta "Estoy listo"; límite opcional en Ajustes. Al pausar se oculta el contenido.
- Una ayuda por ronda, que se registra: volver a mirar. En Control de calidad es cuántas faltan; en Engranajes,
  el giro del segundo.
- Al revisar se ve la respuesta correcta junto a la propia.
- Atrás pausa y pregunta antes de salir. Cambiar de app o bloquear el teléfono pausa.
- Tablero para observar sin desplazar: 3×3 de 104 px, 4×4 de 76 y 5×5 de 59. Las respuestas pueden desplazarse.
- Texto de 20 px; 16 px en negrita sólo para los nombres dentro de las grillas. Botones de 56 px, 44 en grillas.
  Contraste 7:1 en los juegos.
- Sin arrastrar. Nada depende sólo del color o del sonido; el sonido arranca apagado. Sin rankings ni rachas.
- Con el texto al 200% se desplaza, pero nada se corta.

## 5. Juegos y niveles iniciales

P es la precisión, de 0 a 1.

| Juego | Capacidad | Niveles 1 a 5 | P |
|---|---|---|---|
| Banco de herramientas | Memoria espacial | Herramientas 2, 3, 4, 5, 6; grilla 3×3, 3×3, 3×3, 4×4, 4×4 | Bien ubicadas / total |
| Pedido de repuestos | Memoria verbal | Objetivos 3, 4, 5, 6, 7 e igual cantidad de distractores | max(0, aciertos − de más) / objetivos |
| Cajas del taller | Memoria asociativa | Pares 3, 4, 5, 6, 7, más 2 opciones ajenas | Pares correctos / total |
| Camiones en el depósito | Memoria de trabajo | Camiones 2, 3, 3, 4, 4; movimientos 1, 1, 3, 3, 5 | Bien ubicados / total |
| Orden de trabajo | Memoria secuencial | Pasos 3, 4, 5, 6, 7 | Posiciones correctas / total |
| ¿Qué pieza falta? | Memoria visual | Piezas 4, 6, 8, 10, 12; 3 tableros por ronda | Acertados / 3 |
| Control de calidad | Atención selectiva | Iguales/total 3/9, 4/16, 5/20, 6/25, 8/25; parecido bajo, bajo, medio, medio, alto | Como Pedido |
| Engranajes | Razonamiento | Engranajes 2-3, 3-4, 4-5, 3-4 con correa, 5-6 con correa; 8 casos | Acertados / 8 |

Detalles que definen la ronda:

- **Banco:** aparece una herramienta por vez y se toca su casillero.
- **Pedido:** se lee en texto y se reconoce entre opciones con dibujo.
- **Cajas:** se pregunta una caja por vez; las opciones no se agotan.
- **Camiones:** 6 andenes de 3×2. "El camión del andén 2 pasa al andén 5", de a uno y sólo a un andén libre.
- **Orden:** tocar en orden o subir y bajar. Los pasos no tienen un orden deducible ni son instrucciones reales.
- **Falta:** queda visible el hueco y las demás no se mueven; 4 opciones. Las incorrectas no salen en ningún
  tablero. La grilla es de hasta 3 de ancho por 4 de alto.
- **Control:** modelo siempre visible; diferencias grandes de forma, no sólo de color. Sin nombres en pantalla,
  con descripción para lector de pantalla.
- **Engranajes:** cadena abierta y regla siempre visible. Dos que se tocan giran al revés; unidos por correa,
  igual. Con 2 o 3 engranajes se varía la disposición para llegar a 8 casos distintos.

**Recuerdo diferido:** después de Pedido y otro juego más, 3 repuestos de esa orden entre 6 opciones. Opcional; se
guarda aparte y no mueve el nivel.

**Entrenar hoy:** 3 juegos distintos, de dos grupos o más, y el diferido si corresponde.

**Catálogo:** siluetas de Game Icons (CC BY 3.0) y Material Design Icons (Apache 2.0), con créditos en Acerca de;
las que falten se dibujan en el mismo estilo. Nombres argentinos y de hasta 8 letras para las grillas de 76 px.

## 6. Datos y privacidad

- `localStorage` detrás de una interfaz, con versión y migraciones. Si falla, se avisa y se puede jugar.
- Exportar e importar JSON validado entero antes de reemplazar. Borrar pide confirmación.
- Nada personal ni de salud. Sin analítica, cookies ni recursos de otros dominios.
- Ofrecer instalar, pedir almacenamiento persistente y explicar cómo agregarla en iPhone, donde Safari puede
  borrar los datos tras 7 días de uso sin visitarla.

**Textos fijos**

- Inicio: "Juegos de memoria, atención y razonamiento en un taller lleno de herramientas, repuestos y camiones.
  Gratis, sin registro y a tu ritmo."
- Acerca de: "Juegos para pasar el rato. Los resultados no miden tu salud, no sirven para diagnosticar y no
  reemplazan una consulta profesional."
- Privacidad: los datos están sólo en el dispositivo, cómo descargarlos y borrarlos; el hosting recibe datos
  técnicos como la IP, con enlace a su política.

## 7. Fases

Cada fase termina con el nivel 2 en verde, sus reglas en `docs/spec/`, un commit y push. La vista previa del PR se
actualiza sola.

| Fase | Qué entrega | Criterios |
|---|---|---|
| F1 · Núcleo | Contratos, registro, sesión, datos, catálogo, Ajustes, Historial, Acerca de, Privacidad, `verificar:contenido` y Banco | Partida completa por toque y por teclado en 360×560; Atrás no pierde la partida; los datos siguen al recargar; se juega aunque falle guardar |
| F2 · Juegos | Los otros 7, en paralelo: cada uno en su carpeta | `verificar:contenido` en verde; marcar todo en Pedido da 0; nivel 5 cómodo; 25 piezas y modelo entran juntos |
| F3 · Recorrido | Progresión, Entrenar hoy, diferido y Elegir por capacidad | Sin juegos repetidos; nivel fijo respetado; el diferido no mueve el nivel |
| F4 · Instalable | PWA, copia de seguridad y accesibilidad | 8 juegos sin conexión; una copia dañada se rechaza sin perder datos; texto al 200% sin cortes; axe sin errores graves; actualizar no corta una partida |
| F5 · Contenido diario | `docs/contenido.md` con la receta y una modalidad nueva de prueba, hecha sólo con datos | La modalidad aparece, se juega y pasa la verificación sin tocar motor, sesión ni otros juegos |
| F6 · Cierre | Nivel 3, walkthrough y guía de prueba en Android | Cero pedidos a otros dominios; Privacidad coincide con el sitio; sigue sin indexar |

**Método:** subagentes y TDD, como indica `AGENTS.md`. F1 va primero porque fija los contratos; los 7 juegos de F2
no comparten archivos y por eso se hacen en paralelo.

## 8. Riesgos

| Riesgo | Mitigación |
|---|---|
| Un solo PR es grande para revisar | Un commit por fase, vista previa actualizada y walkthrough por fase |
| El contrato no alcanza para algún juego | Antes de cerrar F1 se escribe en papel la ronda de los 8 contra el contrato |
| Atrás en Android no se reproduce del todo | P01: lo confirma la persona en su teléfono |
| Subir de nivel exige casi la perfección con pocos objetivos | Se conserva la regla y se evalúa al probar |

## 9. Fuera de alcance

Cuentas, backend, pagos, publicidad, analítica y dominio propio.

## 10. Estado

| Fase | Estado | Verificación |
|---|---|---|
| F1 · Núcleo | terminada | 132 pruebas de motores y datos; 32 en el navegador |
| F2 · Juegos | terminada | 551 pruebas de juegos y contenido; 40 niveles medidos en 360×560 |
| F3 · Recorrido | terminada | 48 pruebas de progresión; 6 recorridos en el navegador |
| F4 · Instalable | terminada | 8 juegos sin conexión; axe en 9 pantallas y 8 juegos; texto al 200% |
| F5 · Contenido diario | terminada | 2 modalidades y 10 niveles nuevos en dos `contenido.ts`: 24 líneas |
| F6 · Cierre | terminada | Nivel 3: 783 pruebas de Vitest y 186 en Chrome, todas bien; 53 reglas sin errores |

Las 58 pruebas de navegador que figuran como omitidas no aplican en escritorio: 50 miden niveles en 360×560 y 8
usan pantalla táctil. Las 58 corren en la medida de celular.

En GitHub Actions se suma WebKit, que omite 3 más: Playwright no simula ahí el corte de red (P04).

**Diferencias con el plan**

- El contrato sumó `consigna`, `listo`, `validar` y `respuestaTodo` al motor, para verificar cualquier juego sin
  nombrarlo.
- Con letra muy grande el pie del juego deja de quedar fijo, porque taparía el tablero.
- La pista de Control dice cuántas iguales hay y cuántas se marcaron; decir cuántas faltan revelaba si las
  marcadas estaban bien.
- Se agregó una letra propia, Inter. La primera corrida de GitHub Actions falló en 20 medidas porque la letra del
  sistema era más ancha; en un teléfono podía pasar lo mismo.
- Se hicieron dos modalidades nuevas en vez de una: Ojo fino (Control) y Muchos viajes (Camiones).
