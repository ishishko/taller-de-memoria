# Taller de Memoria

Juegos de memoria, atención y razonamiento en un taller lleno de herramientas, repuestos y camiones. Gratis, sin registro y a tu ritmo.

Los resultados no miden tu salud, no sirven para diagnosticar y no reemplazan una consulta profesional.

## Estado

11 juegos de 5 niveles o más, progresión, entrenamiento diario, historial local y uso sin conexión. Tres son de armado:
un motor en corte, su distribución y el embrague con la puesta a punto, con dibujos y sonidos propios del sitio.

Todo queda en el dispositivo: sin cuentas, analítica, cookies ni recursos de otros dominios.

## Desarrollo

Requiere la versión de Node indicada en `.node-version`.

```sh
npm ci
npm run dev         # desarrollo
npm run build       # control de tipos y compilación en dist
npm run prueba      # motores, datos y contenido
npm run prueba:web  # pruebas en el navegador; antes hay que compilar
```

Para sumar niveles o modalidades: [docs/contenido.md](docs/contenido.md). Las reglas del sitio están en
[docs/spec/INDICE.md](docs/spec/INDICE.md).

## Créditos

Dibujos de [Game Icons](https://game-icons.net), por Lorc y Delapouite
([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/deed.es)), y de
[Material Design Icons](https://pictogrammers.com) (Apache 2.0). El detalle está en la pantalla Acerca de.

Letras [Inter](https://rsms.me/inter/) y [Overpass](https://overpassfont.org), con licencia SIL Open Font 1.1.

Sonidos CC0 de fastson, AlaskaRobotics y kangaroovindaloo (Freesound), Kenney, bart (OpenGameArt) y VSCO 2 Community
Edition, mezclados con `scripts/sonidos.py`.
