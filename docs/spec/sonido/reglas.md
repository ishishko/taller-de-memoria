---
dominio: sonido
prefijo: SON
---

# Sonido y voz

### SON-01 · Grabaciones propias del sitio
Los sonidos son grabaciones mezcladas y servidas desde el sitio, también sin conexión. Nunca son la única señal: todo se ve y se lee. Si el navegador no puede reproducirlos, se juega en silencio. Cada origen y su licencia figuran en Acerca de.
- Código: src/sonidos/sonidos.ts, scripts/sonidos.py, src/pantallas/PantallaAcerca.vue
- Pruebas: pruebas/armado.spec.ts, pruebas/instalable.spec.ts

### SON-02 · Se apaga con un toque
Cada juego tiene el botón de sonido a la vista. Es el mismo ajuste que está en Ajustes y queda recordado en el dispositivo. Viene prendido; a quien ya tenía datos guardados se le respeta lo que tenía.
- Código: src/sonidos/sonidos.ts, src/componentes/BarraJuego.vue
- Pruebas: pruebas/armado.spec.ts

### SON-03 · Se corta al salir
Salir del juego, bloquear el teléfono o cambiar de aplicación corta lo que suena y lo que estaba por sonar.
- Código: src/sonidos/sonidos.ts
- Pruebas: pruebas/armado.spec.ts

### SON-04 · La voz se pide
El parlante lee la consigna con una voz en español del teléfono; prefiere la rioplatense. Si no hay ninguna, el botón no aparece. Nunca habla sola.
- Código: src/sonidos/voz.ts, src/componentes/BotonVoz.vue
- Pruebas: src/sonidos/voz.test.ts, pruebas/armado.spec.ts
