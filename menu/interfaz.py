"""Integra la interfaz móvil con el mismo documento, diario y PWA del plan."""
import base64
import hashlib
import json
from pathlib import Path

FRONT = Path(__file__).resolve().parents[1] / "frontend"


def integrar(doc, firma):
    def leer(nombre):
        return (FRONT / "principal" / nombre).read_text(encoding="utf-8")

    icons = {p.stem: "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode()
             for p in sorted((FRONT / "icons").glob("*.png"))}
    css = leer("app.css").replace("html.dense", ":host(.dense)").replace("html.big", ":host(.big)")
    css = css.replace("html{", ":host{").replace("\nbody{", "\n:host{")
    shell = """<style>""" + css + """
    slot[hidden]{display:none}nav{z-index:50}
    :host(.dense) .row{padding-block:9px}
    .hero h2,.hero p{overflow-wrap:anywhere}
    </style>
    <div id="shell"><aside></aside><main tabindex="-1">
    <div id="overview"></div><slot></slot>
    <div class="foot">Gym Diet 4.0 <button class="text" data-a="go:guide">Cómo funciona</button></div>
    </main><nav aria-label="Navegación principal"></nav></div>
    <dialog aria-labelledby="modalTitle"></dialog><div id="toast" role="status"></div>"""
    boot = """
    const api={};
    document.dispatchEvent(new CustomEvent('gd:conectar',{detail:api}));
    if(!api.menu||!api.registro)return;
    const host=document.createElement('div');
    host.id='gd4';
    const uiRoot=host.attachShadow({mode:'open'}), $=s=>uiRoot.querySelector(s);
    const iconUrl=k=>png[k];
    """
    js = "\n".join(leer(f) for f in ("ui.js", "colors.js", "live.js"))
    block = ('<style>' + leer("live.css") + '</style>\n<script>\n(function(){\n"use strict";\n'
             'if(window.top!==window||new URLSearchParams(location.search).get("clasica")==="1")return;\n'
             + boot + 'uiRoot.innerHTML=' + json.dumps(shell, ensure_ascii=False) + ';\n'
             'const png=' + json.dumps(icons) + ';\n' + js + '\n})();\n</script>\n')
    version = hashlib.sha256((doc + block).encode()).hexdigest()[:8]
    doc = doc.replace("versión " + firma, "versión " + version, 1)
    return doc.replace("</body>", block + "</body>"), version
