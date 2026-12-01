# propuestas

Propuestas comerciales, una carpeta por cliente. Sitio estático, sin build.

- `fan-wheels/` — Fan Wheels, agosto 2026.
- `flota-weber/` — Panel de gestión de flota para la transportadora de Nahuel Weber, octubre 2026.
- `8bit-wheels/` — Catálogo 8 bits con panel para 8bit Wheels (Santiago Meza), octubre 2026. `src/body.html` es la fuente; `index.html` se arma con el `<head>` de metadatos.
- `vefaro/` — Tienda online para Vefaro (gráfica de Ciudad Evita), octubre 2026. Estilo Weber (vidrio, GSAP), sin precios, con maquetas animadas.
- `by-hornet/` — Tienda online y mantenimiento para ByHornet (Gian), sin precio, con maquetas. Octubre 2026. Misma estructura: `src/body.html` es la fuente.
- `catalogo-quimico/` — Estimación de catálogo digital para una empresa química de Ciudad de México, octubre 2026. Republicada el 30/10 desde la rama `archivo/catalogo-quimico`.
- `flipmarket/` — MVP de marketplace inmobiliario para H&E FlipMarket (Alejandro García Luque, Bogotá), noviembre 2026. US$ 2.200, 8 semanas, con vista previa navegable de comprador, vendedor y panel. `src/` es la fuente; `python3 flipmarket/src/build.py og-v1` arma `index.html`.
- `brenda-gamarra/` — Cuatro webs para Brenda Gamarra, One Green Grape, OneKlick y OneKlick Industrial (España), noviembre 2026. Dos opciones (diseño + desarrollo o solo desarrollo), temas propios en PHP con WCK y Elementor, maquetas navegables de las cuatro webs. `python3 brenda-gamarra/src/build.py og-v1` arma `index.html`.
- `eventos-nyc/` — Catálogo web de mobiliario con panel y presupuestos en PDF para Eventos NYC (Nati, Córdoba), diciembre 2026. $ 350.000 (lista $ 420.000, beneficio Fan Wheels) en 2 cuotas por Mercado Pago, mantenimiento $ 30.000/mes, 2 semanas (3 si se atrasa el contenido). HTML único.

Se sirve en propuestas.frontbeard.xyz y en propuestas.hakostudio.com.ar.

La raíz no lista nada a propósito: cada propuesta se comparte por su URL y
lleva `noindex`, así que un cliente no llega a la de otro.

Archivadas (fuera de línea, código guardado):

- App Fan Wheels — rama `archivo/fan-wheels-app`. Para volver a publicarla: `git checkout archivo/fan-wheels-app -- fan-wheels-app` y subir a master.
- Apart Matute — rama `archivo/apart-matute`. Para volver a publicarla: `git checkout archivo/apart-matute -- apart-matute` y subir a master.
