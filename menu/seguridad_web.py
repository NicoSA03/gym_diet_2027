"""Política de la página principal, calculada tras integrar todos los scripts."""
import base64
import hashlib
import re


def proteger(doc, firma):
    doc = doc.replace("\r\n", "\n").replace("\r", "\n")
    scripts = re.findall(r"<script>(.*?)</script>", doc, re.S)
    if not scripts or len(scripts) != doc.count("<script"):
        raise ValueError("Revisar los scripts antes de publicar")
    hashes = " ".join("'sha256-" + base64.b64encode(
        hashlib.sha256(js.encode()).digest()).decode() + "'" for js in scripts)
    reglas = (
        "default-src 'none'", "base-uri 'none'", "object-src 'none'",
        "frame-src 'none'", "form-action 'none'", "script-src " + hashes + " 'strict-dynamic'",
        "style-src 'self' 'unsafe-inline'", "font-src 'self' data:",
        "img-src 'self' data: blob: https://static.exercisedb.dev",
        "media-src 'self' blob: data:", "manifest-src 'self'", "worker-src 'self' blob:",
        "connect-src 'self' https://world.openfoodfacts.org https://garmin-gymdiet.nicotenis01.workers.dev",
    )
    meta = '<meta http-equiv="Content-Security-Policy" content="' + "; ".join(reglas) + '">'
    marca = '<meta charset="utf-8">'
    if doc.count(marca) != 1 or "Content-Security-Policy" in doc or doc.count("versión " + firma) != 1:
        raise ValueError("Revisar la cabecera y la versión de la página")
    doc = doc.replace(marca, marca + "\n" + meta)
    nueva = hashlib.sha256(doc.encode()).hexdigest()[:8]
    return doc.replace("versión " + firma, "versión " + nueva), nueva
