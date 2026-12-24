'use strict';
// Cada pareja contiene el fondo y el acento. El resto de colores se deriva aquí.
const seedPairs = {
  menta:['#f4f6f4','#086751'], noche:['#101213','#d2f582'],
  arena:['#f6f2ec','#a5411e'], azul:['#f2f5fb','#264fb7']
};
const validHex = s=>typeof s==='string' && /^#[0-9a-f]{6}$/i.test(s);
const validPair = p=>Array.isArray(p)&&p.length===2&&p.every(validHex);
function initPairs(c){
  if(!validPair(c.pair))c.pair=[...(seedPairs[c.theme]||seedPairs.menta)];
  if(!Array.isArray(c.saved))c.saved=[];
  c.saved=c.saved.filter(validPair);
  delete c.theme;
  delete c.mode;
}
function rgb(hex){return hex.slice(1).match(/../g).map(h=>parseInt(h,16))}
function mix(a,b,x){
  const z=rgb(b);
  return '#'+rgb(a).map((v,i)=>Math.round(v+(z[i]-v)*x).toString(16).padStart(2,'0')).join('');
}
function lum(hex){
  const [r,g,b]=rgb(hex).map(x=>x/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
function ratio(a,b){
  const x=lum(a)+.05,y=lum(b)+.05;
  return Math.max(x,y)/Math.min(x,y);
}
function contrastColor(bg){return lum(bg)>.179?'#000000':'#ffffff'}
function readable(color,bg,limit=4.5){
  const end=contrastColor(bg);
  for(let n=0;n<=100;n+=2){
    const c=mix(color,end,n/100);
    if(ratio(c,bg)>=limit)return c;
  }
  return end;
}
function applyPair(pair){
  const [bg,raw]=pair, root=document.documentElement;
  const dark=contrastColor(bg)==='#ffffff';
  const card=mix(bg,dark?'#000000':'#ffffff',dark ? .14 : .74);
  const ink=readable(mix(bg,contrastColor(bg),.88),bg);
  const accent=readable(raw,bg,4.7);
  const hero=lum(raw)<.11?mix(raw,'#000000',.16):mix(raw,'#081413',.78);
  const pop=readable(raw,hero,5);
  const tint=mix(card,accent,.085);
  const vars={bg,card,ink,muted:readable(mix(bg,ink,.60),bg,4.6),
    rule:mix(card,ink,.15),accent,hero,pop,tint,raw,
    'on-tint':readable(accent,tint),'on-pop':contrastColor(pop),
    'on-accent':contrastColor(accent),art:mix(hero,pop,.68),
    protein:readable(raw,card,3.2),carb:readable(mix(raw,ink,.39),card,3.1),
    fat:readable(mix(raw,bg,.32),card,3.1)};
  for(const [k,v] of Object.entries(vars))root.style.setProperty('--'+k,v);
  root.style.colorScheme=dark?'dark':'light';
  root.dataset.dark=String(dark);
  root.style.setProperty('--invert',dark?'1':'0');
  root.style.setProperty('--pop-invert',vars['on-pop']==='#ffffff'?'1':'0');
  root.style.setProperty('--accent-invert',vars['on-accent']==='#ffffff'?'1':'0');
}
function pairOptions(){
  const controls=['Fondo','Acento'].map((name,i)=>
    `<div class="colorField"><label for="picker${i}">${name}</label>
    <div><input id="picker${i}" type="color" value="${cfg.pair[i]}" data-color="${i}">
    <input type="text" maxlength="7" spellcheck="false" aria-label="HEX de ${name}" id="hex${i}" data-hex="${i}" value="${cfg.pair[i].toUpperCase()}"></div></div>`).join('');
  return `<section class="stack pairs"><h3>Mi pareja de colores</h3>
    <div class="choices">${controls}</div>
    <div class="colorSample between"><strong>Así se verá</strong><span>Empezar</span></div>
    <small>Elige dos colores. La app ajusta el contraste del texto y los controles.</small>
    <div class="between wrap">${btn('swap','Intercambiar')}${btn('savePair','Guardar pareja','secondary')}</div>
    ${cfg.saved.length?'<h3>Mis combinaciones</h3><div>'+cfg.saved.map(([a,b],i)=>
      `<div class="between saved">${btn('pair:'+i,`<span class="swatch" style="background:linear-gradient(90deg,${a} 50%,${b} 50%)"></span>${a} / ${b}`,'text')}${ib('delPair:'+i,'close','Eliminar pareja '+(i+1))}</div>`).join('')+'</div>':''}
    <span id="pairNote" role="status"></span></section>`
}
function updateColor(e){
  const node=e.target, index=node.dataset.color??node.dataset.hex;
  if(index==null)return;
  let v=node.value.trim();
  if(!v.startsWith('#'))v='#'+v;
  node.setAttribute('aria-invalid',String(!validHex(v)));
  if(!validHex(v))return;
  cfg.pair[Number(index)]=v.toLowerCase();
  $('#picker'+index).value=v;
  if(node.dataset.color!=null)$('#hex'+index).value=v.toUpperCase();
  $('#hex'+index).setAttribute('aria-invalid','false');
  applyPair(cfg.pair);
  persist();
}
document.addEventListener('input',updateColor);
document.addEventListener('change',e=>{
  const i=e.target.dataset.hex;
  if(i==null)return;
  e.target.value=cfg.pair[i].toUpperCase();
  e.target.setAttribute('aria-invalid','false');
});
function changePair(action,i){
  if(action==='savePair'){
    if(cfg.saved.some(p=>p.join()===cfg.pair.join())){
      $('#pairNote').textContent='Ya tienes guardada esta pareja.'; return;
    }
    cfg.saved.push([...cfg.pair]);
  }
  if(action==='swap')cfg.pair.reverse();
  if(action==='pair')cfg.pair=[...cfg.saved[i]];
  if(action==='delPair')cfg.saved.splice(i,1);
  persist();paint();
  if(dlg.open)settings(true);
  if(action==='savePair')$('#pairNote').textContent='Pareja guardada.';
  focusAgain(action+(Number.isInteger(i)?':'+i:''));
}
