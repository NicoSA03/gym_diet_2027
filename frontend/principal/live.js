// Las secciones originales siguen gestionando sus formularios, cálculos y almacenamiento.
const {menu,registro,actividad}=api;
let volverTrasCambio=null;
function cambiarActividad(){
  const origen=page;
  go('calendar');
  volverTrasCambio=origen;
  actividad.editar();
}
const key='gymdiet_4_prefs';
let cfg={...defaults},page,noticeTimer,model,weekDays,day,selected;
try{Object.assign(cfg,JSON.parse(localStorage.getItem(key))||{})}catch{}
initPairs(cfg);
delete cfg.shortcut;
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(cfg))}catch{toast('Cambios solo para esta sesión')}};
const current=()=>model, dailyTotals=current, mealValues=m=>[m.kcal];
const display=n=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:1});
const dateOf=f=>new Date(f+'T12:00:00');
const pretty=f=>dateOf(f).toLocaleDateString('es-ES',{day:'numeric',month:'long'});
function refresh(){
  selected=menu.fecha();
  day=(dateOf(selected).getDay()+6)%7;
  weekDays=days.map((name,i)=>{
    const date=menu.sumaDias(selected,i-day);
    return {date,name,...registro.dia(date),logged:menu.registrado(date)};
  });
  model=menu.resumen();
}
function week(){
  return '<div class="week" role="group" aria-label="Semana">'+weekDays.map(({date,hecho,logged,name},i)=>
    btn('day:'+i,`<span>${['L','M','X','J','V','S','D'][i]}</span><b>${dateOf(date).getDate()}</b><span class="dot ${hecho||logged?'done':''}"></span>`,'',
      `aria-pressed="${day===i}" aria-label="${name} ${pretty(date)}"`)).join('')+'</div>';
}
function hero(){
  const d=weekDays[day], libre=d.tipo==='descanso', fuerza=d.tipo==='fuerza';
  const personal=d.tipo==='actividad';
  const tipo=libre?'leaf':fuerza||d.actividad==='fuerza'?'train':'run', hoy=selected===menu.hoy();
  const label=d.activa?'En curso':d.hecho?'Sesión completada':
    d.semana>0&&d.semana<=d.semanas?'Semana '+d.semana+' / '+d.semanas:'Plan semanal';
  const soloCambio=hoy&&!d.activa&&!d.hecho&&!d.pendiente&&(libre||personal&&d.actividad!=='carrera');
  const action=soloCambio?'changeDay':d.activa?'go:train':d.hecho?'go:history':!hoy?'go:calendar':fuerza&&!d.pendiente?'start':'go:train';
  const text=soloCambio?'Cambiar actividad':d.activa?'Continuar':d.hecho?'Ver historial':!hoy?'Ver plan':d.pendiente?'Continuar sesión':fuerza?'Empezar':'Registrar carrera';
  return `<section class="hero">${art(tipo)}<span class="label">${icon(tipo,18)} ${label}</span>
  <h2>${esc(d.nombre)}</h2><p>${esc(d.detalle)}</p>
  ${d.ejercicios||d.dur?'<div class="metadata">'+[esc(d.dur||""),d.ejercicios?d.ejercicios+' ejercicios':''].filter(Boolean).join(' · ')+'</div>':''}
  <div class="heroActions">${btn(action,text+icon(action==='start'?'play':'arr',16),'primary')}
  ${hoy&&!soloCambio&&!d.activa&&!d.pendiente?btn('changeDay','Cambiar','changeDay','aria-label="Cambiar actividad de hoy"'):''}</div></section>`;
}
function summary(){
  const done=weekDays.filter(d=>d.hecho).length, planned=weekDays.filter(d=>d.tipo!=='descanso').length;
  return card(head('Esta semana',btn('go:progress','Progreso '+icon('right',15)))+
    `<b class="stat">${done}</b> <small>/ ${planned} sesiones previstas</small>`+
    '<div class="flex" style="gap:6px;margin-top:8px">'+weekDays.map(d=>'<div class="grow">'+bar(d.hecho?100:0)+'</div>').join('')+'</div>');
}
function agenda(){
  const d=weekDays[day];
  return card(head('Agenda',btn('go:calendar','Plan semanal'))+
    row(selected===menu.hoy()&&!d.activa?'changeDay':'go:calendar',d.tipo==='descanso'?'leaf':d.tipo==='fuerza'?'train':'run',esc(d.nombre),esc([d.dur,d.detalle].filter(Boolean).join(' · ')))+
    model.meals.map((m,i)=>[m.time<'05:00'?'z'+m.time:m.time,i]).sort().map(([,i])=>mealRow(i)).join(''));
}
const sections={train:'registro',food:'menus',shop:'compra',plan:'entreno',calendar:'entreno',guide:'info',theory:'teoria',
  history:'usuario',account:'usuario',progress:'usuario',watch:'usuario',body:'registro'};
const tabs={train:'entrenar',history:'historial',progress:'progreso',account:'cuenta',watch:'reloj',body:'cuerpo'};
const native=document.querySelector('body > main');
function profile(){
  const {nombre,correo,sesiones,km,peso,cambio,objetivo,opciones}=registro.perfil();
  const initials=nombre.split(/\s+/).slice(0,2).map(p=>p.charAt(0)).join('').toUpperCase();
  const identity=btn('go:account',`<span class="avatar">${initials?esc(initials):icon('user',25)}</span>
    <span class="grow"><strong>${esc(nombre||'Datos personales')}</strong><small>${esc(correo||'Nombre, correo y fecha de inicio')}</small></span>${icon('right',17)}`,'identity');
  const choices=Object.entries(opciones).map(([v,label])=>`<option value="${v}" ${objetivo===v?'selected':''}>${esc(label)}</option>`).join('');
  const goal=`<section class="goalCard"><label for="profileGoal">Mi objetivo</label>
    <div class="goalChoice"><select id="profileGoal"><option value="">Elegir objetivo</option>${choices}</select>${icon('right',19)}</div>
    ${btn('go:plan',icon('style',17)+'Ajustar mi plan','primary')}</section>`;
  const stats=[[sesiones,'Sesiones'],[km+' km','Distancia'],[peso===null?'—':peso+' kg','Último peso']];
  const evolution=card(head('Mi evolución',btn('go:progress','Progreso'+icon('right',15)))+
    '<small>Últimos 7 días</small><dl class="profileStats">'+stats.map(([value,label])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')+'</dl>'+
    (cambio?'<small>'+esc(cambio)+'</small>':''),'evolution');
  const simulator=/^https?:$/.test(location.protocol)?profileLink('v4/?view=week','Mi semana','week','Simulación'):'';
  return '<div class="profileHome">'+identity+'<div class="profileHighlights">'+goal+evolution+'</div><div class="profileGrid">'+
    profileGroup('Seguimiento',profileRow('history')+profileRow('body','Peso y carrera','record'))+
    profileGroup('Configuración',profileRow('style')+profileRow('watch','Reloj y conexiones'))+
    profileGroup('Mi plan',profileRow('calendar','Calendario y rutinas')+profileRow('shop','Lista de la compra')+profileRow('record','Registro rápido')+simulator)+
    profileGroup('Ayuda',profileLink('privacidad.html','Privacidad y condiciones','guide')+profileRow('guide','Cómo funciona')+profileRow('theory','La teoría','food')+profileLink('?clasica=1','Interfaz anterior','restore'))+
    '</div></div>';
}
function content(){
  switch(page){
    case 'today':return home();
    case 'food':return '<div id="balance">'+nutrition()+'</div>';
    case 'train':return card(row('go:calendar','calendar','Plan y rutinas','Ver semana, ejercicios y tiempos'));
    case 'user':return profile();
    case 'plan':return '<p class="sub">Elige cómo quieres entrenar y revisa la semana antes de pulsar «Usar este plan».</p>';
    case 'record':return links(['train','food','history'])+card(row('go:body','record','Peso y carrera'));
    case 'style':return '<div class="profileHome">'+card(options())+'</div>';
    default:return '';
  }
}
Object.assign(names,{plan:'Ajustar mi plan',account:'Datos personales',guide:'Cómo funciona',body:'Peso y carrera',theory:'La teoría'});
function paint(){
  refresh();
  applyPair(cfg.pair);
  host.classList.toggle('big',cfg.big);
  host.classList.toggle('dense',cfg.dense);
  document.documentElement.classList.toggle('gd-big',cfg.big);
  navigation(core());
  const daily=page==='today'||page==='food';
  const title=page==='today'&&selected!==menu.hoy()?days[day]:names[page];
  const child=!core().includes(page);
  const back=child?ib('go:user','right','Volver a Perfil'):'';
  const actions=child||page==='user'?'':ib('quick','plus','Registrar');
  const date=daily?'<div class="sub">'+days[day]+', '+pretty(selected)+'</div>':'';
  $('#overview').innerHTML=`<header class="heading${child?' childHeading':''}">${back}<div><h1>${title}</h1>${date}</div>${actions}</header>
    ${daily?week():''}<div class="stack">${content()}</div>`;
  $('slot').hidden=!sections[page];
  document.title=names[page]+' | Gym Diet 4.0';
}
function go(k,start=false){
  if(!Object.hasOwn(names,k))return;
  volverTrasCambio=null;
  host.dataset.page=k;
  dlg.close(); $('#toast').textContent='';page=k;
  if(sections[k]){
    const target=sections[k]==='usuario'?'registro':sections[k];
    native.querySelectorAll('.app-sec').forEach(el=>el.classList.toggle('on',el.id==='s-'+target));
    if(tabs[k])registro.abrir(tabs[k],start);
    if(k==='plan')actividad.ajustes(registro.perfil().objetivo);
  }
  paint();$('main').focus({preventScroll:true});window.scrollTo(0,0);
}
uiRoot.addEventListener('change',e=>{
  if(e.target.id!=='profileGoal')return;
  const ok=registro.objetivo(e.target.value);
  if(!ok)e.target.value=registro.perfil().objetivo;
  toast(ok?'Objetivo guardado':'No se pudo guardar el objetivo');
});
uiRoot.addEventListener('click',async e=>{
  const button=e.target.closest('button[data-a]');
  if(!button)return;
  const action=button.dataset.a,[a,k,v]=action.split(':'),i=Number(k);
  switch(a){
    case 'go':return go(k);
    case 'changeDay':return cambiarActividad();
    case 'start':return go('train',true);
    case 'close':dlg.close();return;
    case 'day':menu.elegir(weekDays[i].date);focusAgain(action);return;
    case 'quick':return modal('Registrar',links(['train','food','history'])+row('go:body','record','Peso y carrera'));
    case 'meal':{
      const meal=model.meals[i];
      menu.elegir(selected,meal.code);go('food');
      native.querySelector('.m-toma.abierta')?.scrollIntoView({block:'start'});return;
    }
    case 'opt':case 'flip':case 'reset':{
      if(a==='reset')cfg={...defaults,pair:[...seedPairs.menta],saved:cfg.saved};
      else cfg[k]=a==='flip'?!cfg[k]:v;
      persist();paint();if(dlg.open)settings(true);focusAgain(action);return;
    }
    case 'apply':return go('today');
    case 'copy':try{await navigator.clipboard.writeText(selection());button.textContent='Selección copiada'}
      catch{modal('Mi selección','<p>'+esc(selection())+'</p>')}return;
    case 'swap':case 'savePair':case 'pair':case 'delPair':return changePair(a,i);
  }
});
function updateMenu(){
  if(page==='food'||page==='today'||page==='user')paint();
}
function jump(e){
  const a=e.target.closest('[data-ir]');
  if(!a)return;
  const k={registro:'train',usuario:'user',menus:'food',entreno:'calendar',teoria:'theory',info:'guide',compra:'shop'}[a.dataset.ir];
  if(k){e.stopPropagation();e.preventDefault();go(k)}
}
document.documentElement.dataset.v4='';
try{
  menu.elegir(menu.fecha());
  go(registro.dia(menu.hoy()).pendiente?'train':['today','food','train'].includes(cfg.start)?cfg.start:'today');
  native.parentNode.insertBefore(host,native);host.append(native);
  document.addEventListener('gd:menu',updateMenu);
  document.addEventListener('gd:planAplicado',()=>{
    if(page==='plan'){go('user');toast('Plan actualizado')}
  });
  document.addEventListener('gd:editarActividad',cambiarActividad);
  document.addEventListener('gd:actividad',()=>{
    if(selected!==menu.hoy())menu.elegir(menu.hoy());
    if(volverTrasCambio)go(volverTrasCambio);
    else updateMenu();
  });
  document.addEventListener('gd:cancelarActividad',()=>{
    if(volverTrasCambio)go(volverTrasCambio);
  });
  native.addEventListener('click',jump);
  let today=menu.hoy();
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&today!==menu.hoy()){
      const wasToday=selected===today;
      today=menu.hoy();if(wasToday)menu.elegir(today);
    }
  });
}catch(error){
  delete document.documentElement.dataset.v4;
  if(host.isConnected)host.replaceWith(native);
  throw error;
}
