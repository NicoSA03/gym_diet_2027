'use strict';
// v4.1.1: Hoy con tus datos reales. Publicada en docs/v4/, junto a la app, esta página abre la app
// en un marco oculto y lee lo que ya calcula (puentes GD.menus y GD.entreno, solo lectura).
// No escribe nada en tu móvil. Fuera de docs/v4/ sigue con los datos de ejemplo.
const REAL={ok:false,fechas:[],menus:[],ses:[]};
const realIso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function realCarga(){
 const g=REAL.gd,h=new Date(),lun=new Date(h.getFullYear(),h.getMonth(),h.getDate()-(h.getDay()+6)%7);
 REAL.fechas=days.map((_,i)=>new Date(lun.getFullYear(),lun.getMonth(),lun.getDate()+i));
 REAL.hoy=(h.getDay()+6)%7;
 REAL.ses=REAL.fechas.map(f=>{try{return g.entreno.dia(realIso(f))}catch(e){return null}});
 REAL.menus=REAL.fechas.map(f=>{try{return g.menus.dia(realIso(f))}catch(e){return null}});
}
function realConecta(){
 if(!/\/v4\//.test(location.pathname)||location.protocol==='file:')return;
 const f=document.createElement('iframe');
 f.src='../index.html';f.title='App';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.cssText='position:absolute;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
 document.body.append(f);
 let n=0;const t=setInterval(()=>{
  n++;let g=null;try{g=f.contentWindow.GD}catch(e){}
  if(g&&g.menus&&g.entreno){clearInterval(t);REAL.gd=g;try{realCarga();REAL.ok=true;day=REAL.hoy}catch(e){console.error(e)}paint()}
  else if(n>120){clearInterval(t);toast('No se han podido leer tus datos: se ven los de ejemplo')}
 },150);
}
const realFecha=i=>REAL.fechas[i];
const realTxt=i=>days[i]+', '+realFecha(i).getDate()+' de '+MESES[realFecha(i).getMonth()];
function realWeek(){
 return '<div class="week" role="group" aria-label="Esta semana">'+days.map((d,i)=>{const s=REAL.ses[i],m=REAL.menus[i],hecho=s&&!s.descanso?s.hecha:m&&m.tomas.length&&m.tomas.every(t=>t.hecha);
  return btn('day:'+i,`<span>${['L','M','X','J','V','S','D'][i]}</span><b>${realFecha(i).getDate()}</b><span class="dot ${hecho?'done':''}"></span>`,'',`aria-label="${realTxt(i)}" aria-pressed="${i===day}"${i===REAL.hoy?' aria-current="date"':''}`)}).join('')+'</div>'
}
function realHero(){
 const s=REAL.ses[day];
 if(!s||s.descanso)return `<section class="hero">${art('leaf')}<span class="label">${icon('leaf',18)} ${s?s.fase.replace(/^F/,'B'):''}</span><h2>Descanso</h2><p>Hoy no toca sesión</p>${btn('go:week','Mi semana'+icon('arr',16),'primary')}</section>`;
 const k=s.tipo==='carrera'?'run':'train';
 return `<section class="hero">${art(k)}<span class="label">${icon(k,18)} ${s.hecha?'Sesión hecha':'Bloque '+s.fase.replace(/^F/,'')}</span><h2>${esc(s.n)}</h2><p>${esc(s.sub)}</p>
 <div class="metadata">${icon('clock',15)}${esc(s.dur||'')}${s.ej.length?` <i></i>${s.ej.length} ejercicios`:''}</div>
 ${btn('app:entreno',(s.hecha?'Ver en la app':'Empezar en la app')+icon(s.hecha?'arr':'play',16),'primary')}</section>`
}
function realToma(t,i){return btn('rtoma:'+i,`<span class="time">${t.hora}</span><span class="grow"><b>${esc(t.n)}</b><small>${esc(t.platos)}</small></span><small>${fmt(t.kcal)} kcal</small>${t.hecha?tick(true):icon('right',17)}`,'row')}
function realNutrition(){
 const m=REAL.menus[day];if(!m)return '';
 const s=['kcal','prot','hc','grasa'].map(k=>m.tomas.filter(t=>t.hecha).reduce((a,t)=>a+t[k],0)),o=m.obj,p=o.kcal?s[0]/o.kcal:0,left=o.kcal-s[0];
 return card(head('Nutrición',btn('app:menus','Abrir Menús'+icon('right',15)))+`
 <div class="energy"><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" stroke="var(--rule)" stroke-width="10" fill="none"/><circle cx="60" cy="60" r="52" stroke="var(--protein)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${Math.min(1,p)*326.73} 327" fill="none" transform="rotate(-90 60 60)"/></svg>
 <div class="center"><strong>${fmt(Math.abs(left))}</strong><small>kcal ${left<0?'de más':'restantes'}</small></div></div>
 <div class="macro">${cfg.macros?[['Proteína',s[1],o.prot],['Carbohidratos',s[2],o.hc],['Grasas',s[3],o.grasa]].map(([n,v,g],i)=>`<div><div class="between"><b>${n}</b><span>${v} / ${g} g</span></div>${bar(g?v*100/g:0,['var(--protein)','var(--carb)','var(--fat)'][i])}</div>`).join(''):''}</div></div>
 <div class="line between note"><span>${fmt(s[0])} kcal registradas</span><strong>${fmt(o.kcal)} kcal</strong></div>`)
}
function realAgenda(){
 const m=REAL.menus[day],s=REAL.ses[day];
 const ses=s&&!s.descanso?btn('app:entreno',`<span class="time">${icon(s.tipo==='carrera'?'run':'train',18)}</span><span class="grow"><b>${esc(s.n)}</b><small>${esc(s.sub||s.dur)}</small></span>${s.hecha?tick(true):icon('right',17)}`,'row'):'';
 return card(head('Agenda',m?`<small>${esc(m.nombreTipo)}</small>`:'')+ses+(m?m.tomas.map(realToma).join(''):''),'timeline')
}
function realMeals(){
 const m=REAL.menus[day];if(!m)return '';const pend=m.tomas.map((t,i)=>[t,i]).filter(([t])=>!t.hecha);
 return card(head('Próximas comidas',btn('app:menus','Ver todas'+icon('right',15)))+(pend.slice(0,3).map(([t,i])=>realToma(t,i)).join('')||row('app:menus','check','Todo registrado','Revisar el día')))
}
function realHome(){
 const h=hasTrain()?realHero():'',n=hasFood()?realNutrition():'';
 const first=cfg.first==='train'?h||n:n||h,second=h&&n?(first===h?n:h):'';
 if(cfg.layout==='agenda')return grid(realAgenda(),first+second);
 if(cfg.layout==='focus')return `<div class="stack">${first}${card(head('Accesos rápidos')+core().slice(1,-1).map(k=>row('go:'+k,k,names[k])).join(''))}</div>`;
 return '<div class="dashboard">'+first+second+(hasFood()?realMeals():'')+'</div>'
}
function realToma1(i){
 const t=REAL.menus[day].tomas[i];
 modal(t.n,`<div><span class="label">${t.hora}${t.hecha?' / registrada':''}</span><h2>${esc(t.platos)}</h2><p class="sub">${fmt(t.kcal)} kcal / P ${t.prot} g / HC ${t.hc} g / G ${t.grasa} g</p></div>
 ${btn('app:menus','Cambiar o registrar en Menús'+icon('arr',16),'primary full')}${btn('close','Cerrar','secondary full')}`)
}
// Abre la app de siempre en la pestaña pedida (la misma preferencia que guarda su barra)
function realAbre(sec){try{localStorage.setItem('app_sec',sec)}catch(e){}location.href='../index.html'}
function realClick(a,k){
 if(!REAL.ok)return false;
 if(a==='rtoma'){realToma1(Number(k));return true}
 if(a==='app'){realAbre(k);return true}
 return false
}
realConecta();
