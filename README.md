# propuestas

Propuestas comerciales, una carpeta por cliente. Sitio estático, sin build.

- `fan-wheels/` — Fan Wheels, agosto 2026.
- `flota-weber/` — Panel de gestión de flota para la transportadora de Nahuel Weber, octubre 2026.
- `8bit-wheels/` — Catálogo 8 bits con panel para 8bit Wheels (Santiago Meza), octubre 2026. `src/body.html` es la fuente; `index.html` se arma con el `<head>` de metadatos.

Se sirve en propuestas.frontbeard.xyz y en propuestas.hakostudio.com.ar.

La raíz no lista nada a propósito: cada propuesta se comparte por su URL y
lleva `noindex`, así que un cliente no llega a la de otro.
- `apart-matute/` — Sitio WordPress de Apart Matute (Bariloche, contacto Matías), octubre 2026: dos opciones, actualizar The7 (US$ 750) o tema propio con WCK (US$ 1.100, recomendada). `src/` es la fuente: `python3 apart-matute/src/build.py og-v1` arma `index.html`.
- `catalogo-quimico/` — Estimación para un catálogo digital de la industria química (Ciudad de México, vía LinkedIn), octubre 2026: catálogo esencial (US$ 2,200) o B2B (US$ 3,400), sin cancelación ni firma hasta la propuesta cerrada. `src/` es la fuente: `python3 catalogo-quimico/src/build.py og-v1` arma `index.html`.

Archivadas (fuera de línea, código guardado):

- App Fan Wheels — rama `archivo/fan-wheels-app`. Para volver a publicarla: `git checkout archivo/fan-wheels-app -- fan-wheels-app` y subir a master.
