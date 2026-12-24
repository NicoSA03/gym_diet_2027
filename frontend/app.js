'use strict';
// Prototipo aislado. Solo persiste la apariencia, nunca los apuntes de la sesión.
const $ = s=>document.querySelector(s), key='gymdiet_preview_4_prefs';
const defaults={theme:'noche',layout:'agenda',mode:'both',big:false,dense:false,macros:true,progress:true,first:'train',shortcut:'progress',start:'today'};
let cfg={...defaults};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(key))||{})}catch{}
const themes={menta:['Menta','#128268'],noche:['Noche','#323b23'],arena:['Arena','#c35f3a'],azul:['Océano','#3966da']};
const names={today:'Hoy',train:'Entreno',food:'Menús',progress:'Progreso',more:'Más',shop:'Compra',history:'Historial',guide:'Guía',user:'Perfil',calendar:'Calendario',watch:'Reloj',record:'Registro',style:'Apariencia',week:'Mi semana'};
const paths={run:'M17 4A1.5 1.5 0 1 1 14 4A1.5 1.5 0 1 1 17 4M5 11 8 7 13 8 16 12H21M13 8 10 14 15 16 13 22M10 14 6 19H2',leaf:'M4 21 16 9M6 18Q-1 5 21 3Q20 24 6 18Z'};
const icon=(k,s=22)=>`<img class="glyph" alt="" aria-hidden="true" width="${s}" height="${s}" src="icons/${k}.png">`;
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
const plan=[
 ['Fuerza A','Empuje y cuádriceps',70,['Sentadilla trasera','Press banca','Peso muerto rumano','Remo sentado','Flexiones','Curl con barra Z','Elevación de talones','Encogimientos']],
 ['Series','Carrera de calidad',55,['Calentamiento','Intervalos','Vuelta a la calma']],
 ['Fuerza B','Tirón y cadena posterior',65,['Peso muerto','Dominadas lastradas','Zancada búlgara','Press militar','Fondos en paralelas','Curl martillo','Elevación de talones']],
 ['Tirada larga','Carrera suave en zona 2',60,['Calentamiento','Carrera continua','Vuelta a la calma']],
 ['Fuerza C','Funcional y densidad',70,['Sentadilla jaca','Press inclinado','Hip thrust','Remo con mancuerna','Elevaciones laterales','Face pull','Crunch en polea']],
 ['Recuperación','Día sin sesión programada',0,[]],['Descanso','Día sin sesión programada',0,[]]
];
const recipes=['Plátano y batido','Tortitas de avena','Arroz con salmón','Almendras','Fruta triturada','Pasta con pollo'];
const baseMeals=[['Preentreno','06:30',220,13,35,3],['Desayuno','08:45',820,44,106,24],['Comida','14:00',850,48,105,26],['Merienda','17:00',180,6,6,15],['Fruta','19:30',110,1,26,0],['Cena','21:30',820,50,128,12]];
const kcal=[3000,3300,3000,3300,3530,3990,2900];
const shopping=['Plátanos','Copos de avena','Huevos','Arroz','Salmón','Verdura','Almendras','Pasta integral','Pollo'];
const groceries=new Set([0,2,3]);
const records=days.map((_,i)=>({eaten:baseMeals.map((m,j)=>j<(i<2?6:i===2?3:0)),meals:[...recipes],times:baseMeals.map(m=>m[1]),done:i<2,sets:{},active:false}));
const query=new URLSearchParams(location.search);
const presets={a:['menta','balance','train'],b:['noche','agenda','train'],c:['arena','focus','train'],d:['azul','balance','food']};
const example=Object.hasOwn(presets,query.get('demo'))?presets[query.get('demo')]:null;
if(example) cfg={...defaults,theme:example[0],layout:example[1],first:example[2]};
const previewPage=Object.hasOwn(names,query.get('view'))?query.get('view'):cfg.start;
let day=2,page=previewPage,metric='strength',sub=0,restUntil=0,restDay=-1,noticeTimer;
const current=()=>records[day],session=()=>plan[day],hasTrain=()=>cfg.mode!=='food',hasFood=()=>cfg.mode!=='train';
const kindOf=i=>!plan[i][2]?'leaf':plan[i][4]||([1,3].includes(i)?'run':'train'),type=()=>kindOf(day);

function core(){return ['today',...(hasTrain()?['train']:[]),...(hasFood()?['food']:[]),...((cfg.shortcut==='shop'&&!hasFood())?['progress']:[cfg.shortcut]),'more']}
function extra(){return ['week','progress','record','history','calendar',...(hasFood()?['shop']:[]),'watch','user','guide','style'].filter(k=>!core().includes(k))}
const real=()=>typeof REAL!=='undefined'&&REAL.ok;
function week(){if(real())return realWeek();return '<div class="week" role="group" aria-label="Semana del 14 al 20 de diciembre">'+days.map((d,i)=>btn('day:'+i,`<span>${['L','M','X','J','V','S','D'][i]}</span><b>${14+i}</b><span class="dot ${(hasTrain()?records[i].done:records[i].eaten.every(Boolean))?'done':''}"></span>`,'',`aria-label="${d} ${14+i}" aria-pressed="${i===day}"`)).join('')+'</div>'}
function hero(){
 const [name,desc,time,ex]=session(),r=current();
 return `<section class="hero">${art(type())}<span class="label">${icon(type(),18)} ${r.done?'Sesión completada':r.active?'En curso':'Semana 15 / 39'}</span><h2>${name}</h2><p>${desc}</p>
 ${time?`<div class="metadata">${icon('clock',15)}${time} min <i></i>${ex.length} ${type()==='run'?'tramos':'ejercicios'}</div>`:''}
 ${btn(!time?'go:calendar':r.done?'summary':'start',(!time?'Ver semana':r.done?'Ver sesión':r.active?'Continuar':'Empezar')+icon(!time||r.done?'arr':'play',16),'primary')}</section>`
}
function nutrition(){
 const s=baseMeals.reduce((a,m,i)=>a.map((v,k)=>v+(current().eaten[i]?m[k+2]:0)),[0,0,0,0]);
 const goals=[kcal[day],...[162,406,80].map(g=>Math.round(g*kcal[day]/3000))],p=s[0]/goals[0],left=goals[0]-s[0];
 return card(head('Nutrición',btn('go:food','Ver menús'+icon('right',15)))+`
 <div class="energy"><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="var(--rule)" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="52" stroke="var(--protein)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${Math.min(1,p)*326.73} 327" fill="none" opacity="${p?1:0}"/></svg>
 <div class="center"><strong>${fmt(Math.abs(left))}</strong><small>kcal ${left<0?'de más':'restantes'}</small></div></div>
 <div class="macro">${cfg.macros?['Proteína','Carbohidratos','Grasas'].map((m,i)=>`<div><div class="between"><b>${m}</b><span>${s[i+1]} / ${goals[i+1]} g</span></div>${bar(s[i+1]*100/goals[i+1],['var(--protein)','var(--carb)','var(--fat)'][i])}</div>`).join(''):`<b>${fmt(s[0])} kcal</b><small>de ${fmt(goals[0])} kcal</small>${bar(p*100)}`}</div></div>
 <div class="line between note"><span>${fmt(s[0])} kcal registradas</span><strong>${fmt(goals[0])} kcal</strong></div>`)
}
function mealRow(i,time=false){
 const r=current(),m=baseMeals[i];
 return btn('meal:'+i,`${time?`<span class="time">${r.times[i]}</span>`:`<span class="tile">${icon(['bolt','cup','bowl','leaf','sun','food'][i])}</span>`}<span class="grow"><strong>${m[0]}</strong><small>${esc(r.meals[i])}</small></span><small>${m[2]} kcal</small>${r.eaten[i]?tick(true):icon('right',17)}`,'row')
}
function meals(all=false){
 const list=baseMeals.map((_,i)=>i).sort((a,b)=>current().times[a].localeCompare(current().times[b]));
 const pending=list.filter(i=>!current().eaten[i]);
 return card(head(all?'Comidas del día':'Próximas comidas',all?`<small>${6-pending.length} de 6</small>`:btn('go:food','Ver todas'+icon('right',15)))+
 ((all?list:pending.slice(0,3)).map(i=>mealRow(i,true)).join('')||row('go:food','check','Todo registrado','Revisar el día')))
}
function summary(){
 const count=records.filter(r=>r.done).length;
 return card(head('Esta semana',btn('go:progress','Progreso'+icon('right',15)))+
 `<div class="between"><span><b class="stat">${hasTrain()?count:records.reduce((a,r)=>a+r.eaten.filter(Boolean).length,0)}</b><small> / ${hasTrain()?'5 sesiones':'42 comidas'}</small></span>${icon('progress',27)}</div>
 <div class="flex" style="gap:6px;margin-top:8px">${records.slice(0,hasTrain()?5:7).map(r=>`<div class="grow">${bar(hasTrain()?Number(r.done)*100:r.eaten.filter(Boolean).length/6*100)}</div>`).join('')}</div>`)
}
function agenda(){
 if(typeof mine!=='undefined'&&mine)return agendaMine();
 const entries=hasFood()?baseMeals.map((v,i)=>[current().times[i],mealRow(i,true)]):[];
 if(hasTrain())entries.push(['07:00',btn('go:train',`<span class="time">07:00</span><span class="grow"><b>${session()[0]}</b><small>${session()[1]}</small></span>${current().done?tick(true):icon('right',17)}`,'row')]);
 return card(head('Agenda',btn('go:calendar',icon('calendar',19),'text','aria-label="Calendario"'))+entries.sort((a,b)=>a[0].localeCompare(b[0])).map(x=>x[1]).join(''),'timeline')
}
function grid(a,b){return b?`<div class="grid"><div class="stack">${a}</div><div class="stack">${b}</div></div>`:`<div class="stack">${a}</div>`}
function home(){
 if(real())return realHome();
 const h=hasTrain()?hero():'',n=hasFood()?nutrition():'',m=hasFood()?meals():'',s=cfg.progress?summary():'';
 const first=cfg.first==='train'?h||n:n||h,second=h&&n?(first===h?n:h):'';
 if(cfg.layout==='agenda')return grid(agenda(),first+second+s);
 if(cfg.layout==='focus')return `<div class="stack">${first}${card(head('Accesos rápidos')+core().slice(1,-1).map(k=>row('go:'+k,k,names[k])).join(''))}${s}</div>`;
 if(!n)return grid(h+exercises(),s+calendar());
 if(!h)return grid(n+m,s+shop());
 return '<div class="dashboard">'+first+second+m+s+'</div>'
}

function exercises(){
 const list=session()[3];
 return card(head('Sesión del día',btn('go:calendar','Semana'+icon('right',15)))+(list.length?
 list.map((name,i)=>row('ex:'+i,'',`${i+1}. ${name}`,type()==='run'?['10 min','Ritmo previsto','5 min'][i]:[i<2?'5 series de 3 a 5':i<4?'3 series de 6 a 8':'2 series de 10 a 12','RIR 2'].join(' / '),current().done||completed(i)?tick(true):icon('right',17))).join(''):'<p class="sub">Sin ejercicios programados.</p>'))
}
function completed(i){const sets=current().sets[i];return sets&&sets.every(s=>s.ok)}
function training(){
 return grid(hero()+card(head('Mi plan')+row('go:calendar','calendar','Semana 15','B2 / Fuerza')+row('go:week','week','Montar mi semana','Preguntas y semana a tu medida')+row('routine','style','Adaptar mi rutina','Ejercicios y duración')+row('go:guide','guide','Guía de entrenamiento','Series, descansos y RIR')),exercises()+(current().active?btn('finish','Finalizar sesión','primary full'):''))
}
function shop(){return card(head('Lista de la compra',`<small>${groceries.size} de ${shopping.length}</small>`)+bar(groceries.size*100/shopping.length)+shopping.map((n,i)=>btn('buy:'+i,tick(groceries.has(i))+`<span class="grow">${groceries.has(i)?'<s>'+n+'</s>':n}</span>`,'row',`aria-pressed="${groceries.has(i)}"`)).join(''))}
function calendar(){
 return card(head('Semana 15','<small>Bloque 2</small>')+days.map((n,i)=>row('pick:'+i,hasTrain()?kindOf(i):'food',n+' '+(14+i),hasTrain()?plan[i][0]:records[i].eaten.filter(Boolean).length+' comidas',hasTrain()&&records[i].done?tick(true):icon('right',17))).join(''))
}
function history(){
 const items=records.map((r,i)=>hasTrain()&&r.done?row('view:'+i,'train',plan[i][0],days[i]+' '+(14+i)+' de diciembre'):hasFood()&&r.eaten.some(Boolean)?row('log:'+i,'food',r.eaten.filter(Boolean).length+' comidas',days[i]+' '+(14+i)+' de diciembre'):'');
 return card(head('Últimos registros')+(items.reverse().join('')||'<small>Aún no hay registros.</small>'))
}
function progress(){
 const values={strength:[55,56,55,59,58,60,61,64],weight:[76,75,77,76,78,79,77,78],km:[4,6,5,7,9,7,8,10]};
 const v=values[metric],lo=Math.min(...v),hi=Math.max(...v),pts=v.map((n,i)=>[i*48+4,94-84*(n-lo)/(hi-lo)]);
 const line=pts.map(p=>p.join(',')).join(' ');
 return grid(card(head('Evolución')+segment('metric',hasTrain()?{strength:'Press banca',km:'Carrera',weight:'Peso'}:{weight:'Peso'},metric)+`
 <p class="note">Últimas 8 semanas</p><div class="stat">${v[7]} ${metric==='km'?'km':'kg'}</div>
 <svg role="img" aria-label="Valores por semana: ${v.join(', ')}" class="chart" viewBox="0 0 344 104" preserveAspectRatio="none">
 <path d="M4 10H340M4 52H340M4 94H340" stroke="var(--rule)" stroke-dasharray="4 4"/>
 <polygon points="4,100 ${line} 340,100" fill="var(--protein)" opacity=".11"/><polyline points="${line}" stroke="var(--protein)" stroke-width="3" stroke-linejoin="round" fill="none"/>
 ${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="var(--accent)"/>`).join('')}</svg>
 <div class="between"><small>Semana 8</small><small>Semana 15</small></div>`)+summary(),history()+card(row('go:watch','watch','Gestionar reloj','Garmin y archivos de actividad')))
}
const desc={record:'Anotar una sesión o una comida',history:'Sesiones y comidas registradas',watch:'Garmin e importación manual',user:'Plan y preferencias',progress:'Evolución y estadísticas',guide:'Cómo funciona y teoría',calendar:'Tu semana de un vistazo',shop:'Productos de la semana',style:'Temas, secciones y tamaño del texto',week:'Preguntas que montan tu semana',food:'Registrar una comida',train:'Ejercicios, tiempos y series'};
const links=keys=>card(keys.map(k=>row('go:'+k,k,names[k],desc[k])).join(''));
function guide(){
 let faq=[['¿Dónde empiezo?','En Hoy, pulsa una fecha. Desde Entreno puedes empezar una sesión y guardar cada serie. En Menús, abre una comida para cambiarla o registrarla.'],['¿Dónde está el registro?','La sesión se apunta dentro de Entreno. Para revisar días anteriores, entra en Más y abre Historial. También puedes fijar Registro en la barra inferior.'],['¿Cómo cambio las vistas?','En Apariencia elige un inicio, los módulos visibles y el acceso rápido. Siempre puedes volver a los ajustes iniciales.'],['¿Qué significa RIR?','Indica las repeticiones que crees que podrías hacer al terminar la serie. RIR 2 significa que te quedarían dos.'],['¿Cómo funciona el plan?','El plan de ejemplo dura 39 semanas. El bloque de fuerza ocupa las semanas 13 a 17. El calendario muestra una semana de prueba.'],['¿Cómo se lee el anillo?','El número central muestra la energía que queda por registrar en el día. Las barras comparan los gramos anotados con el objetivo de ejemplo.'],['¿Qué se guarda?','Solo se recuerdan las preferencias visuales de esta vista previa en este dispositivo. Los registros de ejemplo se reinician al recargar la página.']];
 return card(faq.map(([q,a],i)=>`<details ${!i?'open':''}><summary>${q}</summary><p>${a}</p></details>`).join(''))
}
function profile(){return card(head('Mi plan')+row('go:calendar','calendar','Fuerza','Bloque 2 / Semana 15 de 39')+row('go:style','style','Apariencia',themes[cfg.theme][0])+row('go:watch','watch','Reloj','Conexiones')+row('go:guide','guide','Ayuda y teoría'))}
function watch(){return card(head('Garmin Connect')+'<p class="sub">Simulación sin conexión a tu cuenta. En esta vista previa no se solicitan claves.</p>'+row('sync','watch','Simular sincronización','Ver cómo se importaría una carrera')+row('files','record','Importación manual','FIT, CSV, GPX, TCX y XML'))}
function options(){
 const entries=core().filter(k=>['today','train','food'].includes(k));
 return `<div class="stack options"><div><h3>Tema</h3><div class="choices">${Object.entries(themes).map(([v,[n,c]])=>btn('opt:theme:'+v,`<span class="swatch" style="--c:${c}"></span>${n}${v===cfg.theme?icon('check',15):''}`,'choice',`aria-pressed="${v===cfg.theme}"`)).join('')}</div></div>
 <div><h3>Diseño de Hoy</h3>${segment('opt:layout',{balance:'Resumen',agenda:'Agenda',focus:'Enfoque'},cfg.layout)}</div>
 <div class="line"><h3>Qué quieres usar</h3>${segment('opt:mode',{both:'Ambos',train:'Entreno',food:'Dieta'},cfg.mode)}</div>
 ${cfg.mode==='both'&&cfg.layout!=='agenda'?`<div><h3>Mostrar primero</h3>${segment('opt:first',{train:'Entreno',food:'Menús'},cfg.first)}</div>`:''}
 <div><h3>Al abrir la app</h3>${segment('opt:start',Object.fromEntries(entries.map(k=>[k,names[k]])),cfg.start)}</div>
 <div><h3>Acceso rápido</h3>${segment('opt:shortcut',hasFood()?{progress:'Progreso',shop:'Compra',record:'Registro'}:{progress:'Progreso',record:'Registro'},cfg.shortcut)}</div>
 <div>${toggle('flip:big','Texto grande',cfg.big)}${toggle('flip:dense','Vista compacta',cfg.dense)}${hasFood()?toggle('flip:macros','Mostrar macros',cfg.macros):''}${toggle('flip:progress','Resumen semanal',cfg.progress)}</div>
 <div class="between wrap">${btn('reset',icon('restore',17)+'Restablecer')}${btn('copy','Copiar mi selección','secondary')}</div></div>`
}
function section(){
 switch(page){
 case 'today':return home();
 case 'train':return training();
 case 'food':return grid(nutrition()+links(['shop']),meals(true));
 case 'progress':return progress();
 case 'calendar':return calendar();
 case 'shop':return shop();
 case 'history':return history();
 case 'record':return links([...(hasTrain()?['train']:[]),...(hasFood()?['food']:[]),'history']);
 case 'guide':return guide();
 case 'user':return profile();
 case 'watch':return watch();
 case 'more':return links(extra());
 case 'week':return typeof weekView==='function'?weekView():'';
 case 'style':return grid(card(options()),card(head('Vista previa')+'<p class="sub">Toca una opción para probarla. Elige Hoy para ver el resultado en pantalla completa.</p>'+btn('go:today','Ver mi inicio '+icon('arr')))+(hasTrain()?hero():'')+(hasFood()?nutrition():''));
 }
}
const dlg=$('dialog');
function paint(){
 const root=document.documentElement;
 root.dataset.theme=cfg.theme;
 root.classList.toggle('big',cfg.big);
 root.classList.toggle('dense',cfg.dense);
 if(!hasTrain())metric='weight';
 if(!names[page]||(!hasTrain()&&page==='train')||(!hasFood()&&['food','shop'].includes(page)))page='today';
 const daily=['today','train','food','record'].includes(page),primary=core();
 const navButton=(k,side)=>btn('go:'+k,(side?icon(k):'<span>'+icon(k,22)+'</span>')+names[k],side?'side':'',page===k||(!side&&k==='more'&&!primary.includes(page))?'aria-current="page"':'');
 $('aside').innerHTML='<div class="brand">'+logo+'Gym Diet</div>'+primary.slice(0,-1).map(k=>navButton(k,true)).join('')+'<hr>'+extra().filter(k=>!['style','user'].includes(k)).map(k=>navButton(k,true)).join('')+'<footer class="stack" style="gap:2px">'+navButton('style',true)+navButton('user',true)+'</footer>';
 $('nav').innerHTML=primary.map(k=>navButton(k,false)).join('');
 $('main').innerHTML=`<header class="heading"><div><h1>${page==='today'&&day!==(real()?REAL.hoy:2)?days[day]:names[page]}</h1>
 <div class="sub">${daily?(real()?realTxt(day):days[day]+', '+(14+day)+' de diciembre'):desc[page]||'Vista previa 4.0'}</div></div>
 <div class="actions">${btn('custom',icon('style',18)+'Personalizar','pill desktop')}${ib('custom','style','Personalizar').replace('class="icon"','class="icon mobile"')}${ib('quick','plus','Registrar')}</div></header>
 ${daily?week():''}${section()}<div class="foot">Vista previa 4.0 / ${real()?'Tus datos, solo lectura':'Datos de ejemplo'} ${btn('go:guide','Cómo funciona')} ${!example?'<a class="text" href="comparar.html">Comparar diseños</a>':''}</div>`;
 document.title=names[page]+' | Gym Diet 4.0';
}
function go(k){dlg.close();page=k;paint();$('main').focus({preventScroll:true});window.scrollTo(0,0)}
function modal(title,body,stay=false){
 const top=stay?dlg.scrollTop:0;
 dlg.innerHTML=`<div class="between modalhead"><h2 id="modalTitle">${title}</h2>${ib('close','close','Cerrar')}</div><div class="modalbody stack">${body}</div>`;
 if(!dlg.open)dlg.showModal();else if(!stay)dlg.querySelector('button').focus({preventScroll:true});
 dlg.scrollTop=top;
}
function toast(text){const t=$('#toast');clearTimeout(noticeTimer);t.textContent=text;noticeTimer=setTimeout(()=>t.textContent='',2800)}
function chooseMeal(i){
 const r=current();
 modal(baseMeals[i][0],`<div><h2>${esc(r.meals[i])}</h2><p class="sub">${baseMeals[i][2]} kcal de ejemplo</p></div>
 <label class="stack" style="gap:7px">Plato<input id="dish" maxlength="64" value="${esc(r.meals[i])}"></label>
 <label class="stack" style="gap:7px">Hora del ${days[day].toLowerCase()}<input type="time" id="mealTime" value="${r.times[i]}"></label>
 ${btn('saveMeal:'+i,'Guardar cambios','secondary full')}${btn('eat:'+i,r.eaten[i]?'Quitar del registro':'Registrar comida','primary full')}`)
}
function showEx(i){
 sub=i;const r=current(),run=type()==='run';
 const sets=r.sets[i]??=Array.from({length:run?1:i<2?5:i<4?3:2},()=>({a:'',b:'',ok:r.done}));
 modal(session()[3][i],`<div class="between"><small>${run?'Tramo':'Ejercicio'} ${i+1} de ${session()[3].length}</small><b id="timer"></b></div>
 <div><div class="set label"><span>Nº</span><span>${run?'Km':'Kg'}</span><span>${run?'Min':'Reps'}</span><span>Hecho</span></div>
 ${sets.map((s,j)=>`<div class="set"><b>${j+1}</b>${['a','b'].map((k,l)=>`<input type="number" min="0" inputmode="decimal" step="any" aria-label="${(run?['Distancia','Minutos']:['Peso','Repeticiones'])[l]} ${j+1}" data-j="${j}" data-k="${k}" value="${esc(s[k])}">`).join('')}${btn('set:'+j,tick(s.ok),'',`aria-label="Completar serie ${j+1}" aria-pressed="${s.ok}"`)}</div>`).join('')}</div>
 ${!run?btn('addset',icon('plus',17)+'Añadir serie','secondary'):''}
 <div class="between">${i?btn('ex:'+(i-1),icon('back',15)+'Anterior'):btn('close','Sesión')}
 ${i+1<session()[3].length?btn('ex:'+(i+1),'Siguiente'+icon('arr',17),'primary'):btn('finish','Finalizar','primary')}</div>`);
 updateTimer()
}
function updateTimer(){const t=$('#timer');if(t)t.textContent=restUntil>Date.now()&&restDay===day?'Descanso '+Math.ceil((restUntil-Date.now())/1000)+' s':''}
setInterval(updateTimer,1000);
function selection(){
 const a={balance:'Resumen',focus:'Enfoque',agenda:'Agenda'};
 return ['Gym Diet v4.0',themes[cfg.theme][0],a[cfg.layout],cfg.mode==='both'?'Ambos, primero '+names[cfg.first]:names[cfg.mode],'Inicio en '+names[cfg.start],'Acceso a '+names[cfg.shortcut],cfg.big?'Texto grande':'Texto normal',cfg.dense?'Compacto':'Espaciado',cfg.macros?'Con macros':'Sin macros',cfg.progress?'Con resumen semanal':'Sin resumen semanal'].join(' / ')
}
function settings(stay=false){modal('Personalizar',options()+btn('apply','Ver mi inicio','primary full'),stay)}
function persist(){if(example)return;try{localStorage.setItem(key,JSON.stringify(cfg))}catch{toast('Cambios solo para esta sesión')}}

function focusAgain(action){
 const scope=dlg.open?dlg:document;
 [...scope.querySelectorAll('button')].find(el=>el.dataset.a===action&&el.offsetWidth)?.focus({preventScroll:true})
}
document.addEventListener('input',e=>{
 if(weekInput(e))return;
 const {j,k}=e.target.dataset;
 if(j!=null)current().sets[sub][j][k]=e.target.value
});
document.addEventListener('click',async e=>{
 const button=e.target.closest('button[data-a]');
 if(!button)return;
 const action=button.dataset.a,[a,k,v]=action.split(':'),i=Number(k),r=current();
 if(typeof realClick==='function'&&realClick(a,k))return;
 if(weekClick(a,k,v))return;
 switch(a){
 case 'go':return go(k);
 case 'close':dlg.close();return;
 case 'day':day=i;paint();focusAgain(action);return;
 case 'pick':day=i;return go('today');
 case 'log':day=i;return go('food');
 case 'metric':metric=k;paint();focusAgain(action);return;
 case 'quick':return modal('Registrar',links([...(hasTrain()?['train']:[]),...(hasFood()?['food']:[]),'history']));
 case 'custom':return settings();
 case 'opt':case 'flip':case 'reset':{
   if(a==='reset')cfg={...defaults};else cfg[k]=a==='flip'?!cfg[k]:v;
   if(!hasFood()&&cfg.shortcut==='shop')cfg.shortcut='progress';
   if(!core().includes(cfg.start))cfg.start='today';
   persist();paint();if(dlg.open)settings(true);focusAgain(action);return;
 }
 case 'apply':if(example&&window.top===window.self){try{localStorage.setItem(key,JSON.stringify(cfg))}catch{}}return go('today');
 case 'copy':{
   try{await navigator.clipboard.writeText(selection());button.textContent='Selección copiada'}
   catch{modal('Mi selección','<p>'+selection()+'</p><small>Selecciona y copia este texto para compartir tu elección.</small>')}
   return;
 }
 case 'meal':return chooseMeal(i);
 case 'saveMeal':case 'eat':{
   const name=$('#dish').value.trim(),time=$('#mealTime').value;
   if(!name||!time){(!name?$('#dish'):$('#mealTime')).focus();return}
   r.meals[i]=name;r.times[i]=time;if(a==='eat')r.eaten[i]=!r.eaten[i];
   dlg.close();paint();toast(a==='saveMeal'?'Comida actualizada':r.eaten[i]?'Comida registrada':'Registro retirado');return;
 }
 case 'start':r.active=true;go('train');return showEx(Math.max(0,session()[3].findIndex((_,j)=>!completed(j))));
 case 'ex':if(r.done){document.querySelector('[data-a="summary"]').click();return}return showEx(i);
 case 'set':{
   const s=r.sets[sub][i];
   const inputs=Array.from(dlg.querySelectorAll('input[data-j="'+i+'"]'));
   if(!s.ok&&!r.done){
    const missing=inputs.find((x,l)=>!x.value||!x.checkValidity()||(l===1&&Number(x.value)<=0));
    if(missing){missing.focus();missing.setCustomValidity('Indica un valor válido');missing.reportValidity();missing.oninput=()=>missing.setCustomValidity('');return}
   }
   s.ok=!s.ok;if(!r.done)r.active=true;
   if(s.ok&&type()==='train'){restUntil=Date.now()+90000;restDay=day}
   else restUntil=0;
   paint();showEx(sub);focusAgain(action);return;
 }
 case 'addset':r.sets[sub].push({a:'',b:'',ok:false});showEx(sub);dlg.querySelector('input[data-j="'+(r.sets[sub].length-1)+'"]').focus();return;
 case 'finish':{
   const count=Object.values(r.sets).flat().filter(s=>s.ok).length;
   return modal('Finalizar sesión',`<p>Has marcado ${count} ${type()==='run'?'tramos':'series'}. Se guardarán solo en esta demostración.</p>${btn('confirm','Guardar sesión','primary',count?'':'disabled')}${btn('close','Volver al entreno','secondary')}`);
 }
 case 'confirm':r.active=false;r.done=true;restUntil=0;go('train');toast('Sesión completada');return;
 case 'summary':case 'view':{
   let j=a==='view'?i:day,rec=records[j];
   return modal(plan[j][0],`<small>${days[j]} ${14+j} de diciembre</small><div>${plan[j][3].map((n,l)=>{
     let done=(rec.sets[l]||[]).filter(s=>s.ok);
     return '<div class="row"><span class="grow"><b>'+n+'</b><small>'+(done.length?done.map(s=>s.a+(kindOf(j)==='run'?' km en '+s.b+' min':' kg × '+s.b)).join(', '):j<2?'Completado':'Sin registro')+'</small></span></div>'
   }).join('')}</div>${btn('close','Cerrar','secondary')}`);
 }
 case 'routine':{
   if(r.done||r.active)return modal('Rutina del día','<p>La sesión ya se ha iniciado. Elige un día sin registros para adaptar su rutina.</p>'+btn('go:calendar','Ver semana','primary'));
   if(!session()[2])return modal('Descanso','<p>Selecciona un día de entrenamiento para editar la sesión.</p>'+btn('go:calendar','Ver semana','primary'));
   return modal('Adaptar mi rutina',`<label class="stack">Duración en minutos<input id="duration" type="number" min="5" max="240" required value="${session()[2]}"></label>
   <div><h3>Ejercicios</h3>${session()[3].map((name,j)=>`<label class="row"><input type="checkbox" value="${j}" checked>${name}</label>`).join('')}</div>
   ${btn('saveRoutine','Aplicar a este día','primary')}`);
 }
 case 'saveRoutine':{
   const t=$('#duration'),valid=[...dlg.querySelectorAll(':checked')].map(e=>Number(e.value));
   if(!t.reportValidity())return;
   if(!valid.length){dlg.querySelector('input[type=checkbox]').focus();return}
   const prev=r.sets; r.sets={};valid.forEach((v,j)=>{if(prev[v])r.sets[j]=prev[v]});
   session()[2]=Number(t.value);session()[3]=valid.map(j=>session()[3][j]);
   dlg.close();paint();toast('Rutina actualizada');return;
 }
 case 'buy':groceries.has(i)?groceries.delete(i):groceries.add(i);paint();focusAgain(action);return;
 case 'sync':return modal('Carrera encontrada','<h3>Martes 15 de diciembre</h3><p>5 km en 28 min. Ya hay una carrera anotada en ese día.</p><small>Ejemplo de aviso para evitar duplicados. No se ha consultado tu reloj.</small>'+btn('close','Mantener la anotada','primary'));
 case 'files':return modal('Archivo del reloj','<p>La app actual permite importar una actividad o un archivo de salud. La vista previa usa solo ejemplos.</p>'+btn('close','Entendido','primary'));
 }
});
paint();
