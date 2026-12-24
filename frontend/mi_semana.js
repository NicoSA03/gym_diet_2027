'use strict';
// v4.1 «Mi semana»: preguntas que montan la semana. La cuenta está en ../menu/semana.js (SEMANA).
// En esta vista previa las respuestas y la semana viven en memoria, como el resto de apuntes.
const DC=SEMANA.DIAS;
const vacia=()=>Object.fromEntries(DC.map(d=>[d,[]]));
const wiz={paso:0,r:{patron:'rutina',horarios:{rutina:vacia(),vacaciones:vacia()},gimVacaciones:true,...Object.fromEntries(['prefiere','trabajo','desplaz','comidas','lesion'].map(k=>[k,SEMANA.DEF[k]])),noCome:[],km:0}};
let built=null,mine=null;
const original={plan:JSON.parse(JSON.stringify(plan)),kcal:kcal.slice(),records:JSON.parse(JSON.stringify(records))};
// Ejemplo de sesión sin gimnasio (la app real usa las de casa del plan, datos/plan_entreno.json)
const CASA=['Flexiones','Zancada búlgara','Peso muerto rumano con mancuernas','Remo con banda','Elevación de talones','Plancha'];
const PASOS=[
 {t:'Tu horario de trabajo',campos:['horarios']},
 {t:'¿Qué quieres conseguir?',campos:['objetivo']},
 {t:'¿Cuánto entrenas?',campos:['dias','min']},
 {t:'¿Dónde y a qué nivel?',campos:['material','nivel']},
 {t:'Tu sueño',campos:['levantarse','acostarse']},
 {t:'Tus datos',campos:['peso','altura','edad','sexo']},
 {t:'Para afinar',campos:[],opcional:true},
];
const OBJ={mantener:['Mantener mi forma','Con tus métricas actuales','leaf'],hibrido:['Deportista híbrido','Fuerza y carrera a la vez','run'],grasa:['Perder grasa','Sin perder músculo','progress']};
const NOMBRES={horarios:'horario',objetivo:'objetivo',dias:'días',min:'minutos',material:'dónde entrenas',nivel:'nivel',levantarse:'hora de levantarte',acostarse:'hora de acostarte',peso:'peso',altura:'altura',edad:'edad',sexo:'sexo'};
const TIPO_IC={turno_entreno:'train',turno:'record',libre_entreno:'run',descanso:'leaf'};
const val=v=>v==null?'':esc(v);
const hor=()=>wiz.r.horarios[wiz.r.patron];
const numIn=(k,ph,min,max)=>`<input type="number" inputmode="decimal" data-w="${k}" min="${min}" max="${max}" placeholder="${ph}" value="${val(wiz.r[k])}">`;
const seg=(k,opts)=>segment('wset:'+k,opts,String(wiz.r[k]??''));

function stepHorario(){
 const r=wiz.r,h=hor(),vac=r.patron==='vacaciones';
 return `<div class="stack"><p class="sub">Elige cada día si trabajas y en qué horas. Vale de noche y partido.</p>
 ${segment('wpat',{rutina:'Rutina',vacaciones:'Vacaciones'},r.patron)}
 ${vac&&SEMANA.OPC_GIM_VACACIONES?`<div><h3>¿Hay gimnasio?</h3>${segment('wgim',{si:'Sí',no:'No, en casa'},r.gimVacaciones?'si':'no')}</div>`:''}
 <div>${DC.map(d=>{const f=h[d];return `<div class="wday line"><div class="between"><b>${SEMANA.NOMBRE[d]}</b>${segment('wday:'+d,{libre:'Libre',trabajo:'Trabajo'},f.length?'trabajo':'libre')}</div>
  ${f.map((x,j)=>`<div class="flex wtimes"><input type="time" aria-label="${SEMANA.NOMBRE[d]} entrada ${j+1}" data-h="${d}:${j}:0" value="${x[0]}"><span>a</span><input type="time" aria-label="${SEMANA.NOMBRE[d]} salida ${j+1}" data-h="${d}:${j}:1" value="${x[1]}">${j?btn('wsplit:'+d,icon('close',16),'icon','aria-label="Quitar segunda franja"'):''}</div>`).join('')}
  ${f.length===1?btn('wsplit:'+d,icon('plus',15)+'Horario partido','text'):''}</div>`}).join('')}</div>
 ${h.L.length?btn('wcopy','Igual que el lunes de lunes a viernes','secondary'):''}</div>`
}
function stepObjetivo(){return card(Object.entries(OBJ).map(([k,[t,d,i]])=>row('wset:objetivo:'+k,i,t,d,wiz.r.objetivo===k?tick(true):icon('right',17))).join(''))}
function stepCuanto(){
 return `<div class="stack"><div><h3>Días a la semana</h3>${seg('dias',{2:'2',3:'3',4:'4',5:'5',6:'6',7:'7'})}</div>
 <div><h3>Minutos por sesión</h3>${seg('min',{45:'45',60:'60',75:'75',90:'90'})}<label class="stack wlab">Otra cifra${numIn('min','Entre 35 y 300',35,300)}</label></div></div>`
}
function stepDonde(){
 const forzado=wiz.r.patron==='vacaciones'&&!wiz.r.gimVacaciones;
 return `<div class="stack">${forzado?'<p class="sub">En vacaciones sin gimnasio entrenas en casa.</p>':`<div><h3>Dónde entrenas</h3>${seg('material',{gimnasio:'Gimnasio',casa:'Casa'})}</div>`}
 <div><h3>Nivel</h3>${seg('nivel',{inicio:'Empiezo',medio:'Medio',avanzado:'Avanzado'})}</div></div>`
}
function stepSueno(){
 return `<div class="stack"><label class="stack wlab">Me levanto<input type="time" data-w="levantarse" value="${val(wiz.r.levantarse)}"></label>
 <label class="stack wlab">Me acuesto<input type="time" data-w="acostarse" value="${val(wiz.r.acostarse)}"></label>
 <p class="sub">Si trabajas de noche, pon tu horario de los días libres: al salir del turno se cuenta el sueño.</p></div>`
}
function stepDatos(){
 return `<div class="stack"><p class="sub">Sirven para calcular tus kcal. No se inventan ni salen de aquí.</p>
 <div class="wgrid"><label class="stack wlab">Peso (kg)${numIn('peso','75',30,250)}</label><label class="stack wlab">Altura (cm)${numIn('altura','175',120,230)}</label><label class="stack wlab">Edad${numIn('edad','30',14,100)}</label></div>
 <div><h3>Sexo</h3>${seg('sexo',{h:'Hombre',m:'Mujer'})}</div>
 ${SEMANA.OPC_GRASA?`<label class="stack wlab">% de grasa (opcional)${numIn('grasa','Si lo sabes',3,60)}</label><p class="sub">Si no lo sabes, mídelo con una báscula de bioimpedancia, por ejemplo en una farmacia.</p>`:''}</div>`
}
function stepAfinar(){
 const r=wiz.r,nc=['carne','pescado','huevo','lactosa','gluten','frutos secos'];
 return `<div class="stack"><p class="sub">Todo es opcional. Puedes saltarlo.</p>
 <div><h3>Prefiero entrenar</h3>${seg('prefiere',{manana:'Pronto',tarde:'Tarde',igual:'Me da igual'})}</div>
 <div><h3>En el trabajo estoy</h3>${seg('trabajo',{sentado:'Sentado',pie:'De pie',fisico:'Físico'})}</div>
 <div><h3>Comidas al día</h3>${seg('comidas',{3:'3',4:'4',5:'5',6:'6'})}</div>
 <label class="stack wlab">Minutos de ida al trabajo${numIn('desplaz','0',0,180)}</label>
 <div><h3>No como</h3><div class="choices">${nc.map(x=>btn('wnc:'+x,x[0].toUpperCase()+x.slice(1)+(r.noCome.includes(x)?icon('check',15):''),'choice',`aria-pressed="${r.noCome.includes(x)}"`)).join('')}</div></div>
 <div><h3>Molestia o lesión</h3>${seg('lesion',{ninguna:'Ninguna',hombro:'Hombro',espalda:'Espalda',rodilla:'Rodilla'})}</div>
 ${r.objetivo==='hibrido'?`<label class="stack wlab">Km que corres a la semana${numIn('km','0',0,200)}</label>`:''}</div>`
}
const VISTAS=[stepHorario,stepObjetivo,stepCuanto,stepDonde,stepSueno,stepDatos,stepAfinar];

function resultado(){
 const s=built;
 if(!s.ok&&s.faltan)return card(head('Faltan datos')+s.faltan.map(k=>row('wgo:'+PASOS.findIndex(p=>p.campos.includes(k)),'guide',NOMBRES[k]||k,'Toca para contestar')).join(''));
 if(!s.ok)return card(head('Imposible, reajuste')+`<p>${esc(s.motivo)}</p><p class="note">${esc(s.reajuste)}</p>`+btn('wgo:2','Cambiar respuestas','primary full'));
 const n=s.semana.filter(d=>d.sesion).length;
 return `<div class="stack">${card(`<span class="label">${icon('week',16)} ${n} sesiones / ${s.patron==='vacaciones'?'Vacaciones':'Rutina'}</span><div class="stat">${fmt(s.kcalReposo)} kcal</div><small>en reposo (${s.metodo==='katch'?'con tu % de grasa':'por peso, altura, edad y sexo'})</small>`+
  (s.avisos.length?s.avisos.map(a=>`<p class="note">${esc(a)}</p>`).join(''):''))}
 ${card(head('Tu semana')+s.semana.map((d,i)=>row('wver:'+i,TIPO_IC[d.tipo],d.dia+'  '+(d.sesion?d.sesion.hora+' '+d.sesion.n:SEMANA.TIPOS[d.tipo]),SEMANA.TIPOS[d.tipo]+(d.sesion?' / '+d.sesion.min+' min':'')+' / '+fmt(d.kcal)+' kcal')).join(''),'timeline')}
 ${typeof real==='function'&&real()?'<p class="note">Vista previa: todavía no cambia tu plan. Tu Hoy sigue siendo el de la app.</p>':btn('wuse',mine?'Usar esta semana (sustituye la anterior)':'Usar esta semana','primary full')}${btn('wgo:0','Cambiar respuestas','secondary full')}
 ${mine?btn('wundo','Volver al plan de antes','text'):''}</div>`
}
function verDia(i){
 const d=built.semana[i];
 modal(d.dia,`<div><span class="label">${SEMANA.TIPOS[d.tipo]}</span><h2>${fmt(d.kcal)} kcal</h2>${d.trabajo.length?`<small>Trabajo ${d.trabajo.map(x=>x.join(' a ')).join(' y ')}</small>`:''}</div>
 <div>${[...(d.sesion?[[d.sesion.t,`<span class="time">${d.sesion.hora}</span><span class="grow"><b>${d.sesion.n}</b><small>${esc(d.sesion.sub)} / ${d.sesion.min} min</small></span>`]]:[]),
  ...d.comidas.map(c=>[c.t,`<span class="time">${c.hora}</span><span class="grow"><b>${c.n}${c.post?' y postentreno':''}</b><small>${esc(c.plato)}${c.enTurno?' / en el turno':''}</small></span><small>${fmt(c.kcal)} kcal</small>`])]
  .sort((a,b)=>a[0]-b[0]).map(x=>`<div class="row">${x[1]}</div>`).join('')}</div>${btn('close','Cerrar','secondary full')}`)
}
function weekView(){
 if(wiz.paso>=PASOS.length&&built)return resultado();
 const p=PASOS[wiz.paso];
 return `<div class="stack wiz"><div><small>Paso ${wiz.paso+1} de ${PASOS.length}</small>${bar((wiz.paso+1)*100/PASOS.length)}</div>
 ${card(head(p.t)+VISTAS[wiz.paso]())}
 <div class="between">${wiz.paso?btn('wback',icon('back',15)+'Atrás'):btn('go:train','Salir')}
 ${wiz.paso<PASOS.length-1?btn('wnext','Siguiente'+icon('arr',17),'primary'):btn('wbuild','Montar mi semana'+icon('arr',17),'primary')}</div></div>`
}
// Pone la semana en la vista previa: sesiones, horas y kcal de cada día
function usar(s){
 s.semana.forEach((d,i)=>{
  const ses=d.sesion,fuerza=ses&&ses.clase==='fuerza',orig=original.plan[[0,2,4][(ses&&'ABC'.indexOf(ses.n.slice(-1)))||0]];
  const ej=fuerza?(ses.n.startsWith('Casa')?CASA.slice():orig[3].slice()):['Calentamiento',ses?ses.n:'','Vuelta a la calma'];
  plan[i]=ses?[ses.n,ses.sub,ses.min,ej,fuerza?'train':'run']:[SEMANA.TIPOS[d.tipo],'Día sin sesión programada',0,[]];
  kcal[i]=d.kcal;
  // Semana nueva: sin sesiones hechas ni comidas marcadas
  Object.assign(records[i],{done:false,active:false,sets:{},eaten:records[i].eaten.map(()=>false)});
 });
 mine=s;
}
function deshacer(){original.plan.forEach((p,i)=>plan[i]=JSON.parse(JSON.stringify(p)));original.kcal.forEach((k,i)=>kcal[i]=k);original.records.forEach((r,i)=>Object.assign(records[i],JSON.parse(JSON.stringify(r))));mine=null}
function falta(campos){return SEMANA.faltan(wiz.r).filter(k=>campos.includes(k))}
function weekClick(a,k,v){
 const r=wiz.r,repaint=()=>{paint();window.scrollTo(0,0)};
 switch(a){
 case 'wset':r[k]=/^\d+$/.test(v)?Number(v):v;paint();return true;
 case 'wpat':r.patron=k;paint();return true;
 case 'wgim':r.gimVacaciones=k==='si';paint();return true;
 case 'wday':hor()[k]=v==='trabajo'?[['08:00','16:00']]:[];paint();return true;
 case 'wsplit':{const f=hor()[k];f.length>1?f.pop():f.push(['17:00','20:00']);paint();return true}
 case 'wcopy':['M','X','J','V'].forEach(d=>hor()[d]=JSON.parse(JSON.stringify(hor().L)));paint();toast('Copiado de lunes a viernes');return true;
 case 'wnc':r.noCome=r.noCome.includes(k)?r.noCome.filter(x=>x!==k):[...r.noCome,k];paint();return true;
 case 'wback':wiz.paso=Math.max(0,Math.min(wiz.paso,PASOS.length)-1);repaint();return true;
 case 'wnext':{const f=falta(PASOS[wiz.paso].campos);if(f.length){toast('Falta: '+f.map(x=>NOMBRES[x]).join(', '));return true}wiz.paso++;repaint();return true}
 case 'wgo':wiz.paso=Number(k);built=null;repaint();return true;
 case 'wbuild':built=SEMANA.montar(r);wiz.paso=PASOS.length;repaint();return true;
 case 'wver':verDia(Number(k));return true;
 case 'wuse':usar(built);day=0;go('today');toast('Semana puesta en Hoy');return true;
 case 'wundo':deshacer();paint();toast('Vuelves al plan de antes');return true;
 }
 return false
}
function weekInput(e){
 const t=e.target,w=t.dataset.w,h=t.dataset.h;
 if(w){wiz.r[w]=t.value;return true}
 if(h){const [d,j,x]=h.split(':');hor()[d][j][x]=t.value;return true}
 return false
}
// Agenda de Hoy con la semana montada: sesión y comidas a sus horas
function agendaMine(){
 const d=mine.semana[day];
 const items=[...(d.sesion?[[d.sesion.t,btn('go:train',`<span class="time">${d.sesion.hora}</span><span class="grow"><b>${d.sesion.n}</b><small>${esc(d.sesion.sub)}</small></span>${current().done?tick(true):icon('right',17)}`,'row')]]:[]),
  ...d.comidas.map(c=>[c.t,`<div class="row"><span class="time">${c.hora}</span><span class="grow"><b>${c.n}</b><small>${esc(c.plato)}</small></span><small>${fmt(c.kcal)} kcal</small></div>`])];
 return card(head('Agenda',btn('go:week',icon('week',19),'text','aria-label="Mi semana"'))+items.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(''),'timeline')
}
// Si la app se abrió directamente en Mi semana (?view=week), se pinta ya con la vista cargada
if(page==='week')paint();
