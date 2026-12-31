# -*- coding: utf-8 -*-
"""Genera UN solo archivo HTML autocontenido con las seis secciones del sistema.
   No depende de Claude: se abre desde el móvil, el escritorio o donde sea.
   Para actualizarlo solo hay que volver a ejecutar esto y sustituir el archivo."""
import re, json, hashlib, datetime as dt

SECCIONES = [
    ("menus",   "Menús",        "menu/a2_menus.html",   ("menu/plazos.js", "menu/calculadora.js", "menu/escaner.js", "menu/mis_platos.js", "menu/modulos.js", "menu/rutina.js", "menu/a2.js"), "menu/pay_menus.json",   "M"),
    ("compra",  "La compra",    "menu/a3_compra.html",  "menu/a3.js", "menu/pay_compra.json",  "C"),
    ("entreno", "El entreno",   "menu/a4_entreno.html", ("menu/plazos.js", "menu/modulos.js", "menu/rutina.js", "menu/a4.js"), "menu/pay_entreno.json", "E"),
    ("registro","Registro",     "menu/a6_registro.html",("menu/conectividad.js", "menu/garmin.js", "menu/modulos.js", "menu/rutina.js", "menu/a6.js"), "menu/pay_registro.json","R"),
    ("teoria",  "La teoría",    "menu/a5_teoria.html",  "menu/a5.js", "menu/pay_entreno.json", "T"),
    ("info",    "Cómo funciona","menu/a1_info.html",    "menu/a1.js", "menu/pay_info.json",    "I"),
]

CSS_BASE = open('menu/base.css', encoding='utf8').read()
# Logo NK (docs/Icono@1x.png reescalado a 180x180). Va incrustado para que el HTML
# siga siendo un archivo unico que funciona sin cargar nada de fuera.
ICONO = ("data:image/png;base64,"
         "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAMAAAAKE/YAAAAAYFBMVEX///////f9/Pr59u708uvy7+jy7+fw7+3w7ufu6+Xe"
         "29Xat4Psp0Hpoz3ooz7ooz3pozroojrXo1bVljmLhn8yMC8SFBcQEhUPERUPEBQOEBQOEBMNEBUMDhMJCxABAwjIVJwmAAAG"
         "JElEQVR42u3d63LbKhAAYMWXWnKc+mQiLqEF3v8tC/LEFrBYCLCtnaP90clMouYrZZEMK2iaSGw29s/Dse8JIZSJpwSj5pf1"
         "/fFwE8yI4YKj8UqttVJSPCmkUuYXSiM/zmXbHzZiA1aCMca5eFpwbn6hUBZu3ensgUy1FpQ+kevQKRVa04GdTCZKy2f143j/"
         "llqRNPam6Xqp+ava2G1vrmXfTarN93ti+oVYSJheQvqJxt40h16rxZAHttL94Z56Y3qzfnVfDvu2Nj17Eze/M03F4oJq9h5T"
         "b5peyQWajVqqHlYbs/7DxCKD/dGg2prFQs1GLSC16c9KLtZs1FIF/dqMG2zJZqtm3hiy2RyIomLRQRU5OM9PtkMv3GxHPqdb"
         "ozAH6o4qvnw0V7TD1tBOU5uRQwokIX9GkE1DcDS0bWpyQZuGxtChf7r1panR9OhRrzYNTSWelpbUNjWqhr41NdEMD5ppMswj"
         "SYEqpJ17QtU7Lv2jwTNI34bqxjyTckxobp5Q0XXpoVP3mMaOy/jRY8vDSyYSfC1NGmR5OGQiTjTFN3rQhgl0wRqBMFb0il7R"
         "K3pFr+gVvaJX9P8ZzZ3IuGj6L03/e5v0Mq5RJH5yGF8Crmd6oeqiJSX0GiR1LWx8UXgFU9SPqmgz17A73qJLmv+T/NhdrzgG"
         "/1CzAvvlxpkk/hcmo9/a3TW2SWqD3u5/rgjQ1nz6GMcpeWIgHd211+isgaWgfy7a+WhmzZ/nUZzSp41moPe36N7e9WSuW3R7"
         "+fnWb2kKmr8fijbq6TnAO2jYzMVj0YYx2a3jaKpoYFbp5nz0bjIZo2jmmz9P/RxzNno/nYwxNGD+Ut9cPAF9ScYMNGieV/KV"
         "j55MRhhdwVyCnkpGEM1kaJZzS76K0PeTEUKbmq9ycxF6SMb4bwTQTIqv09k1i/mldUVom4wqemcM0YPZa+eccsAy9N1kDNDm"
         "+bmKOQ/d3r5q36Ld2kdDZqqYeAq663ZtSjJ6aPlXVTJnoftu1NbxO6Pf0rXaOQdtRmenr9hkFDwBXc2ch9bvrhpORg9dz5yJ"
         "puYzyRX9q92CahcdjM80v4w4D61IQjKO0L923enzt2MuKX3ObGlNtu1UMsbRheZctDdwg3fGKLrUnIvmXPVTyRhDf54+C8vi"
         "M9H2EXOcjHsgGWPoYnM22lZtTSRjBG3MpcU82WgxmYww+nQur6nLR4sgGXs3GUF0DXMJmnN9Nxkh9MdHjdrFAjSQjI4IQJtJ"
         "xhrFaSXoiWQM0ZXMZej7yRiiK5kL0WEyjmZTIbRKnhl9IJqzeDICfXrOfO7j0H4ytqPvQqPHqUrBZSn6TjLC43QNdTE6noyR"
         "O+Jrby5TyRh79njpbfy27gonY/Qp74UPTM4qJpSMMXT5LaYGOpKM0U8uxQ8gVdBwMsY/I5aq66DBZBTxT+OFD6iV0AJKRhf9"
         "3+/xElzRx5daaDAZx5M15PRxdtXPnqyh4Js+QTI602LEmWI6l0wjVENDyeigNfEnxshzJyBpwsy7SUZ3fhpS01ejhTeB025H"
         "X9oxsJq6JtpLxvEqx4A2NR51pk5rov1k3LtobufSwklq+mK0n4weWvDvOssBddGxtbvr4qeooq6M9mdT9/4ycxV1ZXSQjOGC"
         "PrDI9fgF/YnaAzAZx6UTFZZtq6PBZHSKVHy1uaNzyV6LhpLRLQcClvXnlSI8AO1/ZgwLr+R3WdHHA9DBbGpQ4jaUqpzz1Y9A"
         "h8noFxMWFgU9BB0kY1C2WVZ+Nb9AttslfFLyK2qBAllALWtX9Tbbn3hLQNtk3Oy2t2uCUuRB7caX/Mvrokc13ylziMb0fhxH"
         "sF2LVXuRWkCd8U5A2uvPzGwYeL9y3v8JmryNaiPmv0mReIFwXlIAN8Hz32RYwHsu02+DfHuxvpyzolf0il7RK3pFr+gVvaKR"
         "oVFuaYRy86h1b7GnoTFuPYdykz+U2ymi3LgS5RahKDdjxbntLcoNhjFu5Yxy02yU25Oj3Age55b7KA83wHmMBMoDO3AejYL0"
         "EBqMx/3gPFgJ5RFWOA8Lw3ksG84D8HAeNYjzUEecx2fiPKgU55GwOA/fRXrMMc4DpZEe3Y3zkPSlH0f/D+/gdtsvxW2WAAAA"
         "AElFTkSuQmCC")

CSS_APP = """
html{scroll-padding-top:60px;touch-action:pan-x pan-y;-webkit-text-size-adjust:100%}
body{padding-top:0;padding-bottom:calc(72px + env(safe-area-inset-bottom));font-family:var(--sans);font-size:16px;line-height:1.55}
.apptop{position:sticky;top:0;z-index:40;height:48px;display:flex;align-items:center;gap:10px;
  background:var(--ground);border-bottom:1px solid var(--line);
  padding:0 max(16px,env(safe-area-inset-right)) 0 max(16px,env(safe-area-inset-left))}
.apptop img{width:26px;height:26px;border-radius:8px;flex:none}
.apptop b{font-family:var(--sans);font-size:17px;font-weight:800;letter-spacing:-.01em}
.appnav{position:fixed;left:0;right:0;bottom:0;z-index:50;background:var(--surface);
  border-top:1px solid var(--line);padding:6px max(6px,env(safe-area-inset-right)) calc(6px + env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))}
.appnav .tiras{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;max-width:560px;margin:0 auto}
.appnav button{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:52px;justify-content:center;
  font-family:var(--sans);font-size:11px;font-weight:700;letter-spacing:.01em;
  padding:6px 2px;border:0;border-radius:14px;background:transparent;color:var(--ink-3);cursor:pointer;
  -webkit-tap-highlight-color:transparent;transition:color .12s,background .12s}
.appnav button svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.appnav button[aria-current="true"]{color:var(--ink);background:var(--accent-soft)}
.appnav button[aria-current="true"] svg{stroke:var(--accent-ink)}
.app-sec{display:none}
.app-sec.on{display:block}
.app-sec .hermanos{display:none}
.app-sec .masthead{padding-block:14px 0;border-bottom:0;gap:8px}
.app-sec .masthead h1{display:none}
.app-sec section{padding-block:24px 0}
.sello{max-width:900px;margin:0 auto;padding:22px 20px 24px;font-family:var(--sans);
  font-size:11px;color:var(--ink-3);line-height:1.7;border-top:1px solid var(--line)}
.sello b{color:var(--ink-2);font-weight:600}
"""

# v3.5: retoques que van despues de los estilos de cada pestaña (barra inferior y cabecera fija)
CSS_PIEL = """
.r-top{top:48px}
.barra-sup{top:56px}
.m-aviso{bottom:calc(86px + env(safe-area-inset-bottom))}
.r-descanso{bottom:calc(64px + env(safe-area-inset-bottom))}
.r-aviso{bottom:calc(150px + env(safe-area-inset-bottom))}
.card{border-radius:var(--r)}
"""

# Barra inferior (v3.7): cuatro pestañas de uso diario y Usuario (pestaña virtual sobre Registro)
ICONOS = {
  "menus": '<svg viewBox="0 0 24 24"><path d="M5 3v7a2.5 2.5 0 0 0 5 0V3M7.5 3v18M17 3c-2 1.5-3 4-3 7 0 1.5 1 2.5 3 2.5V21"/></svg>',
  "entreno": '<svg viewBox="0 0 24 24"><path d="M3 9v6M6.5 6.5v11M17.5 6.5v11M21 9v6M6.5 12h11"/></svg>',
  "registro": '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
  "compra": '<svg viewBox="0 0 24 24"><path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
  "usuario": '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6"/></svg>',
}
BARRA = ["menus", "entreno", "registro", "compra", "usuario"]
CORTO = {"menus": "Menús", "entreno": "Entreno", "registro": "Registro", "compra": "Compra", "usuario": "Usuario"}

NAV_JS = """
(function(){
  var SEC = %(lista)s, BARRA = %(barra)s, CORTO = %(corto)s, ICO = %(iconos)s;
  var nav = document.getElementById('appnav'), titulo = document.getElementById('apptit');
  var botones = {}, actual = '';
  // Qué usa la persona (modulos_v1, menu/modulos.js): con solo entreno o solo dieta se ocultan botones
  var OCULTAS = {entreno:['menus','compra'], dieta:['entreno','registro']};
  function visible(id){
    var uso = '';
    try{ var m = JSON.parse(localStorage.getItem('modulos_v1')); if(m && m.v===1) uso = m.uso; }catch(e){}
    return !((uso==='entreno' || uso==='dieta') && OCULTAS[uso].indexOf(id)>=0);
  }
  function filtra(){ BARRA.forEach(function(k){ botones[k].style.display = visible(k) ? '' : 'none'; }); }
  // «usuario» no es una sección propia: enseña s-registro en modo usuario (una sola copia del registro)
  function ir(id, guardar){
    actual = id;
    var real = id==='usuario' ? 'registro' : id;
    var marca = (id==='teoria' || id==='info') ? 'usuario' : id;
    SEC.forEach(function(s){
      var d = document.getElementById('s-'+s[0]);
      if(d) d.classList.toggle('on', s[0]===real);
      if(s[0]===real && titulo) titulo.textContent = id==='usuario' ? 'Usuario' : s[1];
    });
    BARRA.forEach(function(k){ if(botones[k]) botones[k].setAttribute('aria-current', k===marca ? 'true':'false'); });
    if(guardar){ try{ localStorage.setItem('app_sec', id); }catch(e){} }
    if(id==='usuario' || id==='registro') document.dispatchEvent(new CustomEvent('gd:modo', {detail: id}));
    window.scrollTo(0,0);
  }
  function boton(ico, texto){
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = ico;
    var t = document.createElement('span'); t.textContent = texto; b.append(t);
    return b;
  }
  BARRA.forEach(function(k){
    var b = boton(ICO[k], CORTO[k]);
    nav.append(b);
    b.addEventListener('click', function(){ ir(k, true); });
    botones[k] = b;
  });
  filtra();
  window.addEventListener('gd:modulos', function(){
    filtra();
    if(!visible(actual)) ir(BARRA.filter(visible)[0], true);
  });
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('[data-ir]');
    if(a){ e.preventDefault(); ir(a.getAttribute('data-ir'), true); }
  });
  // sin zoom: gestos de pellizco (iOS) y doble toque fuera de botones y campos
  ['gesturestart','gesturechange','gestureend'].forEach(function(n){ document.addEventListener(n, function(e){ e.preventDefault(); }); });
  var ultimo = 0;
  document.addEventListener('touchend', function(e){
    var t = Date.now(), x = e.target.closest ? e.target.closest('button,input,select,textarea,a,label,summary,[data-ir]') : null;
    if(!x && t-ultimo < 350) e.preventDefault();
    ultimo = t;
  }, {passive:false});
  var ini = SEC[0][0];
  try{ var g = localStorage.getItem('app_sec');
       if(g && (g==='usuario' || SEC.some(function(s){return s[0]===g;}))) ini = g; }catch(e){}
  if(!visible(ini)) ini = BARRA.filter(visible)[0];
  ir(ini, false);
})();
"""

# App instalable: solo se activa servida por https o localhost (GitHub Pages); abierta como
# archivo suelto no hace nada y el archivo sigue funcionando igual.
PWA_JS = """
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register("sw.js").catch(function(){});
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch(e) {}
}
"""

def objetivos_menus():
    """Objetivos por toma y tomas de cada tipo de día (lo justo de pay_menus.json) para que
       El entreno compare el diario con el objetivo en el calendario (v2.6)."""
    m = json.load(open('menu/pay_menus.json', encoding='utf8'))
    return json.dumps({"obj": {k: {b: [round(x, 1) for x in v] for b, v in t.items()} for k, t in m["obj"].items()},
                       "tipos": {k: {"tomas": v["tomas"]} for k, v in m["tipos"].items()}},
                      ensure_ascii=False, separators=(",", ":"))

def partes(ruta):
    """Separa los bloques <style> del cuerpo."""
    txt = open(ruta, encoding='utf8').read()
    estilos = re.findall(r'<style>(.*?)</style>', txt, re.S)
    cuerpo = re.sub(r'<style>.*?</style>\s*', '', txt, flags=re.S)
    return "\n".join(estilos), cuerpo.strip()

def construir():
    estilos, cuerpos, scripts = [], [], []
    for cod, etiqueta, html, js, datos, var in SECCIONES:
        css, cuerpo = partes(html)
        # v3.5: esquinas redondeadas comunes (--r y --r-s) en vez de 3 y 4 px
        css = re.sub(r'border-radius:3px(?=[;}])', 'border-radius:var(--r)', css)
        css = re.sub(r'border-radius:4px(?=[;}])', 'border-radius:var(--r-s)', css)
        estilos.append("/* === %s === */\n%s" % (cod, css))
        cuerpos.append('<div class="app-sec" id="s-%s">\n%s\n</div>' % (cod, cuerpo))

        codigo = "\n".join(open(f, encoding='utf8').read() for f in (js if isinstance(js, tuple) else (js,)))
        # cada sección busca sus elementos SOLO dentro de su propio contenedor,
        # así los identificadores repetidos entre secciones no chocan
        codigo = codigo.replace('document.getElementById(', '$(')
        carga = open(datos, encoding='utf8').read().replace("<", r"\u003c")
        if cod == "entreno":
            carga += ";\nconst MO = " + objetivos_menus()
        scripts.append(
            "(function(){\n"
            "var ROOT=document.getElementById('s-%s');\n"
            "var $=function(id){return ROOT.querySelector('#'+id);};\n"
            "const %s = %s;\n%s\n})();" % (cod, var, carga, codigo))

    lista = json.dumps([[c, e] for c, e, *_ in SECCIONES], ensure_ascii=False)
    hoy = dt.date.today()
    MES = {1:"enero",2:"febrero",3:"marzo",4:"abril",5:"mayo",6:"junio",
           7:"julio",8:"agosto",9:"septiembre",10:"octubre",11:"noviembre",12:"diciembre"}
    cuerpo_todo = "\n\n".join(cuerpos)
    firma = hashlib.sha256((cuerpo_todo + "".join(scripts)).encode()).hexdigest()[:8]

    doc = f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0A0A0C">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="GD plan">
<meta name="description" content="Organiza tus entrenamientos, comidas y registro de actividad con GD plan.">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow">
<meta property="og:title" content="GD plan · Entrenamiento y alimentación">
<meta property="og:image" content="https://nicosa03.github.io/gym_diet_2027/icon-512.png">
<meta property="og:image:alt" content="Icono de GD plan">
<title>GD plan · Entrenamiento y alimentación</title>
<link rel="icon" href="{ICONO}">
<link rel="apple-touch-icon" href="{ICONO}">
<link rel="manifest" href="manifest.webmanifest">
<style>
{CSS_BASE}
{CSS_APP}
{"".join(chr(10)+e for e in estilos)}
{CSS_PIEL}
</style>
</head>
<body>
<header class="apptop"><img src="{ICONO}" alt=""><b id="apptit"></b></header>
<main>
{cuerpo_todo}
</main>
<nav class="appnav"><div class="tiras" id="appnav"></div></nav>
<div class="sello">
  versión {firma}, {hoy.day} de {MES[hoy.month]} de {hoy.year}
</div>
<script>
{NAV_JS % {"lista": lista, "barra": json.dumps(BARRA), "corto": json.dumps(CORTO, ensure_ascii=False), "iconos": json.dumps(ICONOS)}}
{PWA_JS}
</script>
{"".join(chr(10)+"<script>"+chr(10)+s+chr(10)+"</script>" for s in scripts)}
</body>
</html>
"""
    from interfaz import integrar
    doc, firma = integrar(doc, firma)
    from seguridad_web import proteger
    doc, firma = proteger(doc, firma)
    import os
    os.makedirs('salida', exist_ok=True); os.makedirs('docs', exist_ok=True)
    destino = 'salida/planificacion_dieta_gym.html'
    open(destino, 'w', encoding='utf8').write(doc)
    from pathlib import Path
    perfil = Path("datos/perfil.json")
    if perfil.exists() and perfil.read_bytes() != Path("datos/perfil_ejemplo.json").read_bytes():
        print("Perfil personal detectado. Solo se ha actualizado la copia local en salida/.")
    else:
        Path("docs/index.html").write_text(doc, encoding="utf8")
    print(f"planificacion_dieta_gym.html: {len(doc)//1024} KB, versión {firma}, {len(SECCIONES)} secciones")
    return destino

def publicar_v4():
    """v4.1.1: copia el frontend 4.0 a docs/v4/, junto a la app, para que lea tus datos (solo lectura)."""
    import os, shutil
    destino = 'docs/v4'
    if os.path.isdir(destino): shutil.rmtree(destino)
    os.makedirs(destino + '/icons')
    for f in ('app.css', 'app.js', 'mi_semana.js', 'datos.js', 'comparar.html'):
        shutil.copy('frontend/' + f, destino + '/' + f)
    for f in sorted(os.listdir('frontend/icons')):
        shutil.copy('frontend/icons/' + f, destino + '/icons/' + f)
    shutil.copy('menu/semana.js', destino + '/semana.js')
    html = open('frontend/index.html', encoding='utf8').read().replace('../menu/semana.js', 'semana.js')
    open(destino + '/index.html', 'w', encoding='utf8').write(html)
    print("docs/v4: frontend 4.0 copiado")

if __name__ == "__main__":
    construir()
    publicar_v4()
