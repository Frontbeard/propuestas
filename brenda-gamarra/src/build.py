"""Arma brenda-gamarra/index.html a partir de src/. Uso: python3 src/build.py og-v1 [ruta-artifact.html]"""
import pathlib, sys

src = pathlib.Path(__file__).parent
root = src.parent
og = sys.argv[1] if len(sys.argv) > 1 else "og-v1"
artifact = sys.argv[2] if len(sys.argv) > 2 else None

# common.css y style.css: base y componentes compartidos con las otras propuestas
css = "\n".join((src / f).read_text() for f in ("tokens.css", "common.css", "style.css", "bg.css"))
body = (src / "body.html").read_text()
js = (src / "app.js").read_text()

URL = "https://propuestas.hakostudio.com.ar/brenda-gamarra/"
title = "Brenda Gamarra · One Green Grape · OneKlick · Propuesta"
desc = "Propuesta de Hako Studio para las webs de Brenda Gamarra, One Green Grape, OneKlick y OneKlick Industrial: diseño en Figma, temas propios en WordPress, WCK y Elementor."
icon = ("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2032%2032%22%3E"
        "%3Crect%20width%3D%2232%22%20height%3D%2232%22%20rx%3D%229%22%20fill%3D%22%230c0a0f%22/%3E"
        "%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%224%22%20fill%3D%22%23b99af0%22/%3E"
        "%3Ccircle%20cx%3D%2220%22%20cy%3D%2212%22%20r%3D%224%22%20fill%3D%22%23b99af0%22/%3E"
        "%3Ccircle%20cx%3D%2216%22%20cy%3D%2219%22%20r%3D%224%22%20fill%3D%22%23a9c97a%22/%3E%3C/svg%3E")
fonts = ("https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700;14..32,800"
         "&family=DM+Serif+Display:ital@1&family=Pinyon+Script&family=Instrument+Serif:ital@0;1"
         "&family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Unbounded:wght@500;700;800"
         "&family=Archivo+Narrow:wght@700&family=IBM+Plex+Mono:wght@500;600&display=swap")
kanji = "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@900&text=%E7%AE%B1&display=swap"
scripts = """
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script>
""" + js + "</script>\n"

head = f"""<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<!-- Propuesta comercial: que no la indexe nadie. -->
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0c0a0f">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:locale" content="es_AR">
<meta property="og:site_name" content="Hako Studio">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}fotos/{og}.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Propuesta de Hako Studio para las webs de Brenda Gamarra, One Green Grape y OneKlick">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{URL}fotos/{og}.jpg">
<link rel="icon" href="{icon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{fonts}">
<link rel="stylesheet" href="{kanji}">
<style>body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
<!-- Vercel Web Analytics: visitas sin cookies -->
<script>window.va=window.va||function(){{(window.vaq=window.vaq||[]).push(arguments);}};</script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
<style>
{css}
</style>
"""
(root / "index.html").write_text(head + body + scripts + "</body>\n</html>\n", encoding="utf-8")
print("ok", (root / "index.html").stat().st_size, "bytes")

if artifact:
    page = (f'<title>Propuesta Brenda Gamarra</title>\n<meta name="robots" content="noindex">\n'
            f'<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
            f'<link rel="stylesheet" href="{fonts}">\n<link rel="stylesheet" href="{kanji}">\n<style>\n{css}\n</style>\n' + body + scripts)
    pathlib.Path(artifact).write_text(page, encoding="utf-8")
    print("artifact", pathlib.Path(artifact).stat().st_size, "bytes")
