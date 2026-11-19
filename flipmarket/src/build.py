"""Arma flipmarket/index.html a partir de src/. Uso: python3 src/build.py og-v1"""
import pathlib, sys

src = pathlib.Path(__file__).parent
root = src.parent
og = sys.argv[1] if len(sys.argv) > 1 else "og-v1"

# common.css y style.css: base y componentes compartidos con las otras propuestas
css = "\n".join((src / f).read_text() for f in ("tokens.css", "common.css", "style.css", "flip.css"))

URL = "https://propuestas.hakostudio.com.ar/flipmarket/"
title = "H&amp;E FlipMarket · Propuesta por fases"
desc = "Propuesta de Hako Studio para H&amp;E FlipMarket, por fases: base comercial con su calculadora, inteligencia financiera y automatización con IA opcional."
icon = ("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2032%2032%22%3E"
        "%3Crect%20width%3D%2232%22%20height%3D%2232%22%20rx%3D%229%22%20fill%3D%22%230b0a08%22/%3E"
        "%3Cpath%20d%3D%22M7%2015L16%208l9%207v10H7z%22%20fill%3D%22none%22%20stroke%3D%22%23e6c487%22%20stroke-width%3D%222.4%22%20stroke-linejoin%3D%22round%22/%3E"
        "%3Crect%20x%3D%2213.5%22%20y%3D%2218%22%20width%3D%225%22%20height%3D%227%22%20fill%3D%22%23d97a4f%22/%3E%3C/svg%3E")

head = f"""<!doctype html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<!-- Propuesta comercial: que no la indexe nadie. -->
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0b0a08">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:locale" content="es_CO">
<meta property="og:site_name" content="Hako Studio">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}fotos/{og}.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Propuesta de Hako Studio para el MVP de H&amp;E FlipMarket">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{URL}fotos/{og}.jpg">
<link rel="icon" href="{icon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&family=DM+Serif+Display:ital@1&family=Pinyon+Script&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@900&text=%E7%AE%B1&display=swap">
<style>body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
</head>
<body>
<style>
{css}
</style>
"""
tail = """
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script>
""" + (src / "app.js").read_text() + """</script>
</body>
</html>
"""
(root / "index.html").write_text(head + (src / "body.html").read_text() + tail, encoding="utf-8")
print("ok", (root / "index.html").stat().st_size, "bytes")
