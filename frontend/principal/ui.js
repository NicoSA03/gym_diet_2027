'use strict';
const defaults={layout:'balance',big:false,dense:false,macros:true,progress:true,first:'train',shortcut:'progress',start:'today'};

const names={today:'Hoy',train:'Entreno',food:'Menús',progress:'Progreso',more:'Más',shop:'Compra',history:'Historial',guide:'Guía',user:'Perfil',calendar:'Calendario',watch:'Reloj',record:'Registro',style:'Apariencia'};
const paths={run:'M17 4A1.5 1.5 0 1 1 14 4A1.5 1.5 0 1 1 17 4M5 11 8 7 13 8 16 12H21M13 8 10 14 15 16 13 22M10 14 6 19H2',leaf:'M4 21 16 9M6 18Q-1 5 21 3Q20 24 6 18Z'};
const icon=(k,s=22)=>`<img class="glyph" alt="" aria-hidden="true" width="${s}" height="${s}" src="${iconUrl(k)}">`;
const logo='<svg width="35" height="32" viewBox="0 0 35 32" aria-hidden="true"><g fill="currentColor" transform="skewX(-20)"><rect x="9" y="12" width="7" height="16" rx="3"/><rect x="18" y="4" width="7" height="24" rx="3"/><rect x="27" y="8" width="7" height="16" rx="3"/></g></svg>';
function art(kind){
 const rings=Array.from({length:10},(_,i)=>`<ellipse cx="149" cy="127" rx="${68+i*10}" ry="${84+i*12}" stroke="var(--art)" stroke-opacity=".27" stroke-width="1" transform="rotate(32 149 127)" fill="none"/>`).join('');
 const plate=(x,y,w,h)=>`<rect x="${x+6}" y="${y+9}" width="${w}" height="${h}" rx="9" fill="#061716" opacity=".6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="var(--art)" stroke="var(--hero)" stroke-width="3"/><rect x="${x+2}" y="${y+2}" width="${w-10}" height="${h-7}" rx="7" fill="var(--pop)"/><path d="M${x+6} ${y+16}v${h-32}" stroke="white" opacity=".5" stroke-width="3" stroke-linecap="round"/>`;
 const weight=`<g transform="rotate(-33 133 127)"><rect x="21" y="117" width="219" height="26" rx="7" fill="#102d27"/><rect x="19" y="114" width="219" height="22" rx="6" fill="var(--art)"/><rect x="19" y="114" width="219" height="9" rx="4" fill="var(--pop)"/>${Array.from({length:10},(_,i)=>`<path d="M${97+i*6} 116l5 18" stroke="var(--hero)" opacity=".26" stroke-width="2"/>`).join('')}${plate(57,68,31,112)}${plate(30,85,27,79)}${plate(164,68,31,112)}${plate(195,85,27,79)}</g>`;
 return `<svg class="art" viewBox="0 0 260 250" aria-hidden="true">${rings}${kind==='train'?weight:`<g transform="translate(59 53) scale(6.1)" fill="none" stroke="var(--pop)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[kind]}"/></g>`}</svg>`;
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const btn=(a,t,c='text',extra='')=>`<button data-a="${a}" class="${c}" ${extra}>${t}</button>`;
const ib=(a,i,t)=>btn(a,icon(i),'icon',`aria-label="${t}" title="${t}"`);
const card=(inner,c='')=>`<section class="card ${c}">${inner}</section>`;
const head=(title,link='')=>`<div class="between cardhead"><h2>${title}</h2>${link}</div>`;
const tick=v=>`<span class="tick ${v?'checked':''}">${v?icon('check',16):''}</span>`;
const row=(a,i,t,d='',end=icon('right',17))=>btn(a,`${i?`<span class="tile">${icon(i)}</span>`:''}<span class="grow"><strong>${t}</strong>${d?`<small>${d}</small>`:''}</span>${end}`,'row');
const bar=(n,color='var(--accent)')=>`<div class="bar"><i style="width:${Math.min(n,100)}%;background:${color}"></i></div>`;
const toggle=(a,label,v)=>btn(a,`<span class="grow">${label}</span><span class="switch"></span>`,'row',`aria-pressed="${v}"`);
const segment=(key,opts,val)=>`<div class="segment">${Object.entries(opts).map(([v,t])=>btn(key+':'+v,t,'',`aria-pressed="${val===v}"`)).join('')}</div>`;
const fmt=n=>n.toLocaleString('de-DE');
const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];


function core(){return ['today','train','food',cfg.shortcut,'more']}
function extra(){return ['progress','record','history','calendar','shop','watch','guide','style'].filter(k=>!core().includes(k))}

function grid(a,b){return b?`<div class="grid"><div class="stack">${a}</div><div class="stack">${b}</div></div>`:`<div class="stack">${a}</div>`}
function home(){
 const h=hero(),n=nutrition(),m=meals(),s=cfg.progress?summary():'';
 const first=cfg.first==='train'?h:n,second=first===h?n:h;
 if(cfg.layout==='agenda')return grid(agenda(),first+second+s);
 if(cfg.layout==='focus')return `<div class="stack">${first}${second}${card(head('Accesos rápidos')+core().slice(1,-1).map(k=>row('go:'+k,k,names[k])).join(''))}${s}</div>`;

 return '<div class="dashboard">'+first+second+m+s+'</div>'
}


const desc={record:'Anotar una sesión o una comida',history:'Sesiones y comidas registradas',watch:'Garmin e importación manual',user:'Plan y preferencias',progress:'Evolución y estadísticas',guide:'Cómo funciona y teoría',calendar:'Tu semana de un vistazo',shop:'Productos de la semana',style:'Temas, secciones y tamaño del texto',food:'Registrar una comida',train:'Ejercicios, tiempos y series'};
const links=keys=>card(keys.map(k=>row('go:'+k,k,names[k],desc[k])).join(''));

function options(){
 const entries=core().filter(k=>['today','train','food'].includes(k));
 return `<div class="stack options">${pairOptions()}
 <div><h3>Diseño de Hoy</h3>${segment('opt:layout',{balance:'Resumen',agenda:'Agenda',focus:'Enfoque'},cfg.layout)}</div>
 ${cfg.layout!=='agenda'?`<div><h3>Mostrar primero</h3>${segment('opt:first',{train:'Entreno',food:'Menús'},cfg.first)}</div>`:''}
 <div><h3>Al abrir la app</h3>${segment('opt:start',Object.fromEntries(entries.map(k=>[k,names[k]])),cfg.start)}</div>
 <div><h3>Acceso rápido</h3>${segment('opt:shortcut',{progress:'Progreso',shop:'Compra',record:'Registro'},cfg.shortcut)}</div>
 <div>${toggle('flip:big','Texto grande',cfg.big)}${toggle('flip:dense','Vista compacta',cfg.dense)}${toggle('flip:macros','Mostrar macros',cfg.macros)}${toggle('flip:progress','Resumen semanal',cfg.progress)}</div>
 <div class="between wrap">${btn('reset',icon('restore',17)+'Restablecer')}${btn('copy','Copiar mi selección','secondary')}</div></div>`
}

const dlg=$('dialog');
dlg.addEventListener('close',()=>{if(!dlg.open)dlg.replaceChildren()});

function navigation(primary){
 const navButton=(k,side)=>btn('go:'+k,(side?icon(k):'<span>'+icon(k,22)+'</span>')+names[k],side?'side':'',page===k||(!side&&k==='more'&&page!=='user'&&!primary.includes(page))?'aria-current="page"':'');
 $('aside').innerHTML='<div class="brand">'+logo+'Gym Diet</div>'+primary.map(k=>navButton(k,true)).join('')+'<hr>'+extra().filter(k=>!['style','user'].includes(k)).map(k=>navButton(k,true)).join('')+'<footer class="stack" style="gap:2px">'+navButton('style',true)+navButton('user',true)+'</footer>';
 $('nav').innerHTML=[...primary,'user'].map(k=>navButton(k,false)).join('');
}

function modal(title,body,stay=false){
 const top=stay?dlg.scrollTop:0;
 dlg.innerHTML=`<div class="between modalhead"><h2 id="modalTitle">${title}</h2>${ib('close','close','Cerrar')}</div><div class="modalbody stack">${body}</div>`;
 if(!dlg.open)dlg.showModal();else if(!stay)dlg.querySelector('button').focus({preventScroll:true});
 dlg.scrollTop=top;
}
function toast(text){const t=$('#toast');clearTimeout(noticeTimer);t.textContent=text;noticeTimer=setTimeout(()=>t.textContent='',2800)}

function selection(){
 const a={balance:'Resumen',focus:'Enfoque',agenda:'Agenda'};
 return ['Gym Diet v4.0',pairName(cfg.pair),a[cfg.layout],'Primero '+names[cfg.first],'Inicio en '+names[cfg.start],'Acceso a '+names[cfg.shortcut],cfg.big?'Texto grande':'Texto normal',cfg.dense?'Compacto':'Espaciado',cfg.macros?'Con macros':'Sin macros',cfg.progress?'Con resumen semanal':'Sin resumen semanal'].join(' / ')
}
function settings(stay=false){modal('Personalizar',options()+btn('apply','Ver mi inicio','primary full'),stay)}

function focusAgain(action){
 const scope=dlg.open?dlg:uiRoot;
 [...scope.querySelectorAll('button')].find(el=>el.dataset.a===action&&el.offsetWidth)?.focus({preventScroll:true})
}


function nutrition(){
  const {goals,logged}=dailyTotals(), left=goals[0]-logged[0];
  const difference=left===0?'Objetivo alcanzado':fmt(Math.abs(left))+' kcal '+(left<0?'por encima del objetivo':'restantes');
  const macros=['Proteína','Carbohidratos','Grasas'].map((m,i)=>{
    const g=goals[i+1],n=logged[i+1];
    return `<div><div class="between"><b>${m}</b><span>${n} / ${g} g</span></div>${bar(n*100/g,['var(--protein)','var(--carb)','var(--fat)'][i])}</div>`;
  }).join('');
  return card(head('Nutrición',page==='food'?btn('go:shop','Compra '+icon('shop',18)):btn('go:food','Ver menús'+icon('right',15)))+
    `<div class="balance" aria-live="polite">
      <div class="energyTotals">
        <div>Ingeridas<strong>${fmt(logged[0])} <span>kcal</span></strong></div>
        <div>Objetivo del día<strong>${fmt(goals[0])} <span>kcal</span></strong></div>
      </div>
      ${bar(logged[0]*100/goals[0])}
      <div class="difference">${difference}</div>
    </div>
    ${cfg.macros?'<div class="macro line">'+macros+'</div>':''}`,'nutrition');
}
function mealRow(i,full=false){
  const r=current(),m=r.meals[i],copy=mealValues(m);
  const ingredients=m.items.map(([n,g])=>`<span><span>${esc(n)}</span><b>${display(g)} g</b></span>`).join('');
  return btn('meal:'+i,`<span class="time">${esc(m.time)}</span><span class="grow"><strong>${esc(m.label)}</strong><small>${esc(m.name)}</small></span><small>${fmt(copy[0])} kcal</small>${r.eaten[i]?tick(true):icon('right',17)}
  ${full?`<span class="ingredients">${ingredients}</span>`:''}`,'row meal');
}
function meals(all=false){
  const r=current(),order=r.meals.map((_,i)=>i);
  const schedule=i=>r.meals[i].time<'05:00'?'z'+r.meals[i].time:r.meals[i].time;
  order.sort((a,b)=>schedule(a).localeCompare(schedule(b)));
  const pending=order.filter(i=>!r.eaten[i]);
  return card(head(all?'Comidas del día':'Próximas comidas',all?`<small>${order.length-pending.length} de ${order.length}</small>`:btn('go:food','Ver todas'+icon('right',15)))+
    ((all?order:pending.slice(0,3)).map(i=>mealRow(i,all)).join('')||row('go:food','check','Todo registrado','Revisar el día')));
}
