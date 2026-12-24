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
// El nombre es aproximado. Conservamos siempre el color exacto del selector.
const colorNames=Object.entries({
  'Negro':'#000000','Carbón':'#101213','Azul noche':'#171820','Grafito':'#34363a',
  'Pizarra':'#526172','Gris':'#808080','Plata':'#bfc1c4','Gris perla':'#e0e1e4',
  'Nieve':'#f4f6f4','Blanco':'#ffffff','Marfil':'#fffde6','Crema':'#f6f2ec',
  'Arena':'#dfc9a5','Beige':'#eadfca','Marrón':'#814d2c','Chocolate':'#46281f',
  'Terracota':'#a5411e','Cobre':'#bd6f3a','Naranja':'#ff8800','Melocotón':'#ffbf95',
  'Coral':'#ff705e','Rojo':'#ff0000','Carmesí':'#cb173b','Granate':'#82001f',
  'Burdeos':'#4c0925','Salmón':'#f99e94','Rosa':'#ff89ba','Rosa palo':'#d99ca7',
  'Rosa pastel':'#eba2e4','Rosa claro':'#ffd5e6','Fucsia':'#ff0088','Magenta':'#ff00ff',
  'Ciruela':'#732b61','Malva':'#ae79ac','Lila':'#cc9cf5','Lavanda':'#ded4ff',
  'Morado':'#8622aa','Violeta':'#8125ff','Índigo':'#45148e','Azul marino':'#001750',
  'Azul':'#0000ff','Azul real':'#264fb7','Azul cielo':'#83c8ff','Azul hielo':'#eaf4ff',
  'Azul claro':'#b6dafe','Azul acero':'#5986ac','Azul eléctrico':'#0084ff',
  'Cian':'#00ffff','Turquesa':'#28c9bd','Aguamarina':'#73ffd7','Petróleo':'#00525d',
  'Verde azulado':'#008080','Menta':'#acf2ce','Jade':'#086751','Esmeralda':'#00b87c',
  'Verde bosque':'#104629','Verde':'#008000','Verde vivo':'#00ff00','Salvia':'#9ab59e',
  'Verde claro':'#91e483','Oliva':'#787d1d','Lima':'#b5f200','Pistacho':'#d2f582',
  'Amarillo':'#ffff00','Limón':'#fff68e','Mostaza':'#c99913','Dorado':'#ffcc00'
}).map(([name,value])=>[name,rgb(value)]);
function colorName(value){
  const [r,g,b]=rgb(value);
  let min=Infinity,closest='';
  for(const [name,[red,green,blue]] of colorNames){
    const distance=2*(r-red)**2+4*(g-green)**2+3*(b-blue)**2;
    if(distance<min){min=distance;closest=name}
  }
  return closest;
}
function pairName(pair){return pair.map(colorName).join(' / ')}
function pairOptions(){
  const controls=['Fondo','Acento'].map((name,i)=>
    `<div class="colorField"><label for="picker${i}">${name}</label>
    <div><input id="picker${i}" type="color" value="${cfg.pair[i]}" data-color="${i}" aria-describedby="tone${i}">
    <label for="picker${i}" id="tone${i}" class="tone" aria-live="polite">${colorName(cfg.pair[i])}</label></div></div>`).join('');
  return `<section class="stack pairs"><h3>Mi pareja de colores</h3>
    <div class="choices">${controls}</div>
    <div class="colorSample between"><strong>Así se verá</strong><span>Empezar</span></div>
    <small>Elige dos colores. La app ajusta el contraste del texto y los controles.</small>
    <div class="between wrap">${btn('swap','Intercambiar')}${btn('savePair','Guardar pareja','secondary')}</div>
    ${cfg.saved.length?'<h3>Mis combinaciones</h3><div>'+cfg.saved.map(([a,b],i)=>
      `<div class="between saved">${btn('pair:'+i,`<span class="swatch" style="background:linear-gradient(90deg,${a} 50%,${b} 50%)"></span>${pairName([a,b])}`,'text')}${ib('delPair:'+i,'close','Eliminar pareja '+(i+1))}</div>`).join('')+'</div>':''}
    <span id="pairNote" role="status"></span></section>`
}
document.addEventListener('input',e=>{
  const node=e.target, index=node.dataset.color;
  if(index==null||!validHex(node.value))return;
  cfg.pair[Number(index)]=node.value.toLowerCase();
  node.closest('.colorField').querySelector('.tone').textContent=colorName(node.value);
  applyPair(cfg.pair);
  persist();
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
