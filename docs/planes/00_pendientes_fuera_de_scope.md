# Pendientes fuera de scope

Sólo trabajo abierto. Un pendiente resuelto se borra en el PR que lo resuelve.

### P01 — Prueba en un teléfono Android real
El botón Atrás, la instalación y el bloqueo de pantalla no se reproducen del todo en el navegador de pruebas. La
hace la persona con [prueba-android.md](../prueba-android.md).

### P02 — Abrir el sitio a los buscadores
Sacar la cabecera y la etiqueta `noindex`. Requiere autorización expresa.

### P03 — Conectar Cloudflare Pages
El repositorio todavía no tiene publicaciones. En Cloudflare: Workers y Pages, crear, Pages, conectar con GitHub y
elegir el repositorio; rama `main`, comando `npm run build`, salida `dist`. Lo hace la persona. Después hay que
revisar en la dirección publicada las cabeceras, `sw.js` y la vista previa de un PR.

### P04 — Sin conexión en iPhone
Playwright no simula el corte de red en Safari. Falta probar en un iPhone real que abre sin conexión y que se
agrega a la pantalla de inicio.

### P05 — Ver en Freesound la licencia de dos grabaciones
El motor diésel ([243783](https://freesound.org/people/fastson/sounds/243783/), de fastson) y los aplausos
([221567](https://freesound.org/people/AlaskaRobotics/sounds/221567/), de AlaskaRobotics) figuran como CC0 en la lista de
licencias de ESC-50, pero desde la sesión de trabajo no se pudo abrir su página de origen. Hay que abrir los dos enlaces y
ver que digan «Creative Commons 0». Si alguno no lo dice, se reemplaza con `scripts/sonidos.py`. Las demás figuran como CC0
en su página de origen.

### P06 — Escuchar los sonidos en un teléfono
Están medidos, sin saturación, pero nadie los escuchó todavía en un parlante de teléfono. Se cambian con
`scripts/sonidos.py`.

### P07 — Revisión de un mecánico
Que los textos de «Si está mal puesta» y «Dónde va» de los tres ejercicios sean correctos para alguien del oficio.
