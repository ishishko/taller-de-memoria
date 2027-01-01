# AGENTS.md — Taller de Memoria

Instrucciones comunes para los agentes que trabajan en este repositorio. Claude Code lo carga desde
`CLAUDE.md` con `@AGENTS.md`.

## Proyecto

Web de juegos de memoria, atención y razonamiento para adultos, con temática de taller mecánico y camiones.
Español rioplatense, sin cuentas ni servidor: los datos quedan en el dispositivo. Se usa sobre todo en el
celular. **El contenido crece todos los días**: sumar niveles y modalidades tiene que ser cambiar datos, no
código.

El repositorio es público. No se escriben datos personales en código, documentación, commits ni PR.

## Stack

Vue 3, Vite, TypeScript estricto, Vue Router y Pinia; Vitest, Playwright y axe. Se publica en
Cloudflare Workers desde `main`.

## Comandos

```bash
npm ci
npm run dev                  # desarrollo
npm run tipos                # control de tipos
npm run build                # tipos y compilación en dist
npm run prueba               # motores, datos y contenido (1.000 rondas por nivel)
npm run verificar:contenido  # contenido nuevo: rondas y medidas en 360×560, sobre dist
npm run prueba:web           # pruebas en el navegador, sobre dist ya compilado
node scripts/check-spec.mjs  # trazabilidad de docs/spec
```

### Niveles de verificación

| Nivel | Cuándo | Qué se corre |
|---|---|---|
| 1 · Cambio | Después de cada cambio | Sólo las pruebas del área tocada |
| 2 · Fase | Al terminar una fase del plan | `npm run build`, `check-spec` y las pruebas de las áreas de la fase |
| 3 · Cierre | Una vez, al terminar la implementación | Todo |

Si el nivel 3 falla, no se repite a ciegas: se corre sólo el caso que falla, se corrige, se confirma y recién
entonces se repite una vez. No se saltea ni se relaja una prueba para que pase.

## Ciclo de trabajo

El detalle está en [docs/README.md](docs/README.md). Una tarea nueva no empieza por el código.

1. **Revisar lo heredado:** `git status` y `docs/planes/`. Lo pendiente se resuelve con la persona.
2. **Ingreso:** mientras la persona entrega tareas, se analiza y no se modifica código.
3. **Plan:** un único `docs/planes/01_plan_<tema>.md` con fases, pruebas y documentos que cambian. Se versiona,
   con autorización, antes de tocar la aplicación.
4. **Implementación por fases:** al terminar cada una compila, pasa el nivel 2 y deja la documentación al día.
5. **Cierre:** plan actualizado con números reales, walkthrough y documentación viva.
6. **Revisión:** la persona prueba y manda devoluciones de a una. Se registran en el plan y se verifican con
   el nivel 1. La verificación completa se repite una sola vez, cuando la persona cierra la revisión.

**Contenido diario:** sumar niveles, modalidades u objetos sin cambiar reglas no necesita plan. Ver
[docs/contenido.md](docs/contenido.md).

### Implementaciones grandes: subagentes y TDD

La sesión principal orquesta; los roles están en `.claude/agents/`.

1. El orquestador escribe la regla y los casos, y reparte tareas que no comparten archivos.
2. `escritor-pruebas` escribe las pruebas; `verificador` comprueba que fallen sin el código.
3. El orquestador las revisa y las congela con `git hash-object`.
4. `implementador` escribe el código sin tocar las pruebas; `verificador` confirma resultado y hashes.

Una corrección puntual o una implementación chica no usa este método.

## Git

- `main` es producción y sólo cambia por PR. El merge lo hace la persona.
- Ramas cortas: `feat/*`, `fix/*`, `contenido/*`, `docs/*`. Se borran al mergear.
- El commit lo autoriza la persona. Un plan aprobado autoriza los commits de sus fases en su rama, no el merge.
- Los mensajes de commit no llevan coautor ni mencionan agentes.
- Hook contra push directo a `main`, una vez por clone: `git config core.hooksPath .githooks`.

## Citas de reglas

El índice es [docs/spec/INDICE.md](docs/spec/INDICE.md). Al crear o cambiar una regla, un comentario en el código
cita su identificador y el motivo, y el nombre de la prueba que la protege empieza por él. Nunca se cita una
decisión de un plan: lo duradero pasa a `docs/spec/`.
