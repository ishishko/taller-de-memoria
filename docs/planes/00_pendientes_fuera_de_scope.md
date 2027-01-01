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
