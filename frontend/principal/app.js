'use strict';
// Prototipo aislado. Solo persiste la apariencia, nunca los apuntes de la sesión.
const key='gymdiet_preview_4_prefs';
let cfg={...defaults};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(key))||{})}catch{}
initPairs(cfg);
const shopping=['Plátanos','Copos de avena','Huevos','Arroz','Salmón','Verdura','Almendras','Pasta integral','Pollo'];
const groceries=new Set([0,2,3]);
const records=days.map((_,i)=>record(i));
const query=new URLSearchParams(location.search);
const presets={a:['menta','balance','train'],b:['noche','agenda','train'],c:['arena','focus','train'],d:['azul','balance','food']};
const example=Object.hasOwn(presets,query.get('demo'))?presets[query.get('demo')]:null;
if(example)cfg={...defaults,pair:[...seedPairs[example[0]]],saved:[],layout:example[1],first:example[2]};
const previewPage=Object.hasOwn(names,query.get('view'))?query.get('view'):cfg.start;
let day=2,page=previewPage,metric='strength',noticeTimer;
const current=()=>records[day],session=()=>plan[day];
const type=()=>!session()[2]?'leaf':[1,3].includes(day)?'run':'train';

function week(){return '<div class="week" role="group" aria-label="Semana del 14 al 20 de diciembre">'+days.map((d,i)=>btn('day:'+i,`<span>${['L','M','X','J','V','S','D'][i]}</span><b>${14+i}</b><span class="dot ${records[i].done?'done':''}"></span>`,'',`aria-label="${d} ${14+i}" aria-pressed="${i===day}"`)).join('')+'</div>'}
function hero(){
 const [name,desc,time,ex]=session(),r=current();
 return `<section class="hero">${art(type())}<span class="label">${icon(type(),18)} ${r.done?'Sesión completada':r.active?'En curso':'Semana 15 / 39'}</span><h2>${name}</h2><p>${desc}</p>
 ${time?`<div class="metadata">${icon('clock',15)}${duration(day)} <i></i>${ex.length} ${type()==='run'?'tramos':'ejercicios'}</div>`:''}
 ${btn(!time?'go:calendar':r.done?'summary':'start',(!time?'Ver semana':r.done?'Ver sesión':r.active?'Continuar':'Empezar')+icon(!time||r.done?'arr':'play',16),'primary')}</section>`
}

function summary(){
 const count=records.filter(r=>r.done).length;
 return card(head('Esta semana',btn('go:progress','Progreso'+icon('right',15)))+
 `<div class="between"><span><b class="stat">${count}</b><small> / 5 sesiones</small></span>${icon('progress',27)}</div>
 <div class="flex" style="gap:6px;margin-top:8px">${records.slice(0,5).map(r=>`<div class="grow">${bar(Number(r.done)*100)}</div>`).join('')}</div>`)
}
function agenda(){
 const entries=current().meals.map((m,i)=>[m.time<'05:00'?'z'+m.time:m.time,mealRow(i)]);
 entries.push(['07:00',btn('go:train',`<span class="time">07:00</span><span class="grow"><b>${session()[0]}</b><small>${session()[1]}</small></span>${current().done?tick(true):icon('right',17)}`,'row')]);
 return card(head('Agenda',btn('go:calendar',icon('calendar',19),'text','aria-label="Calendario"'))+entries.sort((a,b)=>a[0].localeCompare(b[0])).map(x=>x[1]).join(''),'timeline')
}
function shop(){return card(head('Lista de la compra',`<small>${groceries.size} de ${shopping.length}</small>`)+bar(groceries.size*100/shopping.length)+shopping.map((n,i)=>btn('buy:'+i,tick(groceries.has(i))+`<span class="grow">${groceries.has(i)?'<s>'+n+'</s>':n}</span>`,'row',`aria-pressed="${groceries.has(i)}"`)).join(''))}
function calendar(){
 return card(head('Semana 15','<small>Bloque 2</small>')+days.map((n,i)=>row('pick:'+i,plan[i][2]?[1,3].includes(i)?'run':'train':'leaf',n+' '+(14+i),plan[i][0],records[i].done?tick(true):icon('right',17))).join(''))
}
function history(){
 const items=records.map((r,i)=>{
  const date=days[i]+' '+(14+i)+' de diciembre';
  return (r.done?row('view:'+i,running(i)?'run':'train',plan[i][0],date+' / '+clock(r.elapsed)+' / '+totals(i).value):'')+
    (r.eaten.some(Boolean)?row('log:'+i,'food',r.eaten.filter(Boolean).length+' comidas',date):'');
 });
 return card(head('Últimos registros')+(items.reverse().join('')||'<small>Aún no hay registros.</small>'))
}
function progress(){
 const values={strength:[55,56,55,59,58,60,61,64],weight:[76,75,77,76,78,79,77,78],km:[4,6,5,7,9,7,8,10]};
 const v=values[metric],lo=Math.min(...v),hi=Math.max(...v),pts=v.map((n,i)=>[i*48+4,94-84*(n-lo)/(hi-lo)]);
 const line=pts.map(p=>p.join(',')).join(' ');
 return grid(card(head('Evolución')+segment('metric',{strength:'Press banca',km:'Carrera',weight:'Peso'},metric)+`
 <p class="note">Últimas 8 semanas</p><div class="stat">${v[7]} ${metric==='km'?'km':'kg'}</div>
 <svg role="img" aria-label="Valores por semana: ${v.join(', ')}" class="chart" viewBox="0 0 344 104" preserveAspectRatio="none">
 <path d="M4 10H340M4 52H340M4 94H340" stroke="var(--rule)" stroke-dasharray="4 4"/>
 <polygon points="4,100 ${line} 340,100" fill="var(--protein)" opacity=".11"/><polyline points="${line}" stroke="var(--protein)" stroke-width="3" stroke-linejoin="round" fill="none"/>
 ${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="var(--accent)"/>`).join('')}</svg>
 <div class="between"><small>Semana 8</small><small>Semana 15</small></div>`)+summary(),history()+card(row('go:watch','watch','Gestionar reloj','Garmin y archivos de actividad')))
}
function guide(){
 let faq=[['¿Dónde empiezo?','En Hoy, pulsa una fecha. Desde Entreno puedes empezar una sesión y guardar cada serie. En Menús, abre una comida para cambiarla o registrarla.'],['¿Dónde está el registro?','La sesión se apunta dentro de Entreno. Para revisar días anteriores, entra en Perfil y abre Historial.'],['¿Cómo cambio las vistas?','En Apariencia elige un inicio, la sección prioritaria y el acceso rápido. Siempre puedes volver a los ajustes iniciales.'],['¿Qué significa RIR?','Indica las repeticiones que crees que podrías hacer al terminar la serie. RIR 2 significa que te quedarían dos.'],['¿Cómo funciona el plan?','El plan de ejemplo dura 39 semanas. El bloque de fuerza ocupa las semanas 13 a 17. El calendario muestra una semana de prueba.'],['¿Cómo se lee el balance?','El balance compara las calorías ingeridas con el objetivo diario. Si lo superas, verás el exceso con el signo +. Las barras comparan los gramos anotados con el objetivo de ejemplo.'],['¿Qué se guarda?','Solo se recuerdan las preferencias visuales de esta vista previa en este dispositivo. Los registros de ejemplo se reinician al recargar la página.']];
 return card(faq.map(([q,a],i)=>`<details ${!i?'open':''}><summary>${q}</summary><p>${a}</p></details>`).join(''))
}
function profile(){
 return '<div class="profileGrid">'+profileGroup('Seguimiento',profileRow('progress')+profileRow('history')+profileRow('record'))+
   profileGroup('Configuración',profileRow('style')+profileRow('watch'))+
   profileGroup('Mi plan',profileRow('calendar')+profileRow('shop'))+profileGroup('Ayuda',profileRow('guide'))+'</div>';
}
function watch(){return card(head('Garmin Connect')+'<p class="sub">Simulación sin conexión a tu cuenta. En esta vista previa no se solicitan claves.</p>'+row('sync','watch','Simular sincronización','Ver cómo se importaría una carrera')+row('files','record','Importación manual','FIT, CSV, GPX, TCX y XML'))}
function section(){
 switch(page){
 case 'today':return home();
 case 'train':return training();
 case 'food':return grid(nutrition(),meals(true));
 case 'progress':return progress();
 case 'calendar':return calendar();
 case 'shop':return shop();
 case 'history':return history();
 case 'record':return links(['train','food','history']);
 case 'guide':return guide();
 case 'user':return profile();
 case 'watch':return watch();
 case 'style':return grid(card(options()),card(head('Vista previa')+'<p class="sub">Toca una opción para probarla. Elige Inicio para ver el resultado en pantalla completa.</p>'+btn('go:today','Ver mi inicio '+icon('arr')))+hero()+nutrition());
 }
}
function paint(){
 const root=document.documentElement;
 applyPair(cfg.pair);
 root.classList.toggle('big',cfg.big);
 root.classList.toggle('dense',cfg.dense);

 if(!names[page])page='today';
 const daily=['today','train','food','record'].includes(page),primary=core();
 navigation(primary);
 $('main').innerHTML=`<header class="heading"><div><h1>${page==='today'&&day!==2?days[day]:names[page]}</h1>
 <div class="sub">${daily?days[day]+', '+(14+day)+' de diciembre':desc[page]||'Vista previa 4.0'}</div></div>
 <div class="actions">${btn('custom',icon('style',18)+'Personalizar','pill desktop')}${ib('custom','style','Personalizar').replace('class="icon"','class="icon mobile"')}${ib('quick','plus','Registrar')}</div></header>
 ${daily?week():''}${section()}<div class="foot">Vista previa 4.0 / Datos de ejemplo ${btn('go:guide','Cómo funciona')} ${!example?'<a class="text" href="comparar.html">Comparar diseños</a>':''}</div>`;
 updateTimer();
 document.title=names[page]+' | Gym Diet 4.0';
}
function go(k){dlg.close();$('#toast').textContent='';page=k;paint();$('main').focus({preventScroll:true});window.scrollTo(0,0)}
function persist(){if(example&&window.top!==window.self)return;try{localStorage.setItem(key,JSON.stringify(cfg))}catch{toast('Cambios solo para esta sesión')}}

document.addEventListener('click',async e=>{
 const button=e.target.closest('button[data-a]');
 if(!button)return;
 const action=button.dataset.a,[a,k,v]=action.split(':'),i=Number(k),r=current();
 switch(a){
 case 'go':return go(k);
 case 'close':dlg.close();return;
 case 'day':day=i;paint();focusAgain(action);return;
 case 'pick':day=i;return go('today');
 case 'log':day=i;return go('food');
 case 'metric':metric=k;paint();focusAgain(action);return;
 case 'quick':return modal('Registrar',links(['train','food','history']));
 case 'custom':if(page==='style'){window.scrollTo(0,0);$('#picker0').focus();return}return settings();
 case 'opt':case 'flip':case 'reset':{
   if(a==='reset')cfg={...defaults,pair:[...seedPairs.menta],saved:cfg.saved};else cfg[k]=a==='flip'?!cfg[k]:v;

   if(!core().includes(cfg.start))cfg.start='today';
   persist();paint();if(dlg.open)settings(true);focusAgain(action);return;
 }
 case 'apply':return go('today');
 case 'copy':{
   try{await navigator.clipboard.writeText(selection());button.textContent='Selección copiada'}
   catch{modal('Mi selección','<p>'+selection()+'</p><small>Selecciona y copia este texto para compartir tu elección.</small>')}
   return;
 }
 case 'meal':return chooseMeal(i);
 case 'saveMeal':case 'eat':return commitMeal(i,a==='eat');
 case 'swap':case 'savePair':case 'pair':case 'delPair':return changePair(a,i);
 case 'jump':return jumpTo(i);
 case 'start':return begin();
 case 'pause':{
   if(r.started){r.elapsed=elapsed(r);r.started=0}else r.started=Date.now();
   paint();focusAgain(action);return;
 }
 case 'rest':r.rest=Math.max(0,r.rest+i);updateTimer();return;
 case 'skip':r.rest=0;updateTimer();return;
 case 'mark':case 'phase':return timedEvent(k,a==='mark');
 case 'endPhase':if(r.phase)timedEvent(r.phase.id,true);return;
 case 'kind':{
   const set=r.sets[i][Number(v)];
   set.kind=({N:'C',C:'F',F:'N'})[set.kind];
   paint();focusAgain(action);return;
 }
 case 'set':return updateSet(i,Number(v));
 case 'addset':r.sets[i].push(emptySet());paint();focusAgain(action);return;
 case 'removeSet':r.sets[i].pop();paint();return;
 case 'finish':{
   return modal('Finalizar sesión',stats(day,true)+'<small>Se guardarán las series y tramos marcados en esta demostración.</small>'+btn('confirm','Guardar sesión','primary',r.sets.flat().some(s=>s.ok)?'':'disabled')+btn('close','Volver al entreno','secondary'));
 }
 case 'discard':return modal('Descartar sesión','<p>Se perderán las series de esta sesión.</p>'+btn('discardYes','Descartar','secondary')+btn('close','Seguir entrenando','primary'));
 case 'discardYes':return endSession(true);
 case 'confirm':return endSession(false);
 case 'summary':case 'view':if(a==='view')day=i;return go('train');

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
   r.sets=valid.map(j=>r.sets[j]);routines[day]=valid.map(j=>routines[day][j]);r.planned=Number(t.value);
   session()[2]=Number(t.value);session()[3]=valid.map(j=>session()[3][j]);
   dlg.close();paint();toast('Rutina actualizada');return;
 }
 case 'buy':groceries.has(i)?groceries.delete(i):groceries.add(i);paint();focusAgain(action);return;
 case 'sync':return modal('Carrera encontrada','<h3>Martes 15 de diciembre</h3><p>5 km en 28 min. Ya hay una carrera anotada en ese día.</p><small>Ejemplo de aviso para evitar duplicados. No se ha consultado tu reloj.</small>'+btn('close','Mantener la anotada','primary'));
 case 'files':return modal('Archivo del reloj','<p>La app actual permite importar una actividad o un archivo de salud. La vista previa usa solo ejemplos.</p>'+btn('close','Entendido','primary'));
 }
});
paint();
