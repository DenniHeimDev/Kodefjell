import {main} from './course.js';
import {courses} from './bokmal.js';
import {icons} from './icons.js';
import {check} from './check.js';
import {execute,stop} from './runner.js';
import {downloadProgress,readProgress} from './progress.js';

const $=s=>document.querySelector(s);
const page=$('#page'),dialog=$('#popup');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,size=19,cl='')=>`<svg width="${size}" height="${size}" class="ico ${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const spriteURL=n=>`art/${n}.webp`;
const art=(n,cl='')=>`<img alt="" class="sprite ${cl}" src="${spriteURL(n)}">`;
const pad=n=>('0'+n).slice(-2);
const tally=(list,fn)=>list.filter(fn).length;
function dateKey(offset=0) {
  const d=new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
}
const key='kodefjell-v1';
let state={language:'nn',done:{},draft:{},seen:{},dates:{},goal:3,rewards:[],sound:true,results:[],name:'Fjellvandrar',avatar:15};
try {Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
const tr = (nn,nb) => state.language==='nb' ? nb : nn;
let chapters,all,groups,exam;
function selectLanguage(language) {
  state.language = language==='nb' ? 'nb' : 'nn';
  document.documentElement.lang=state.language;
  ({chapters,all,groups,exam}=courses[state.language]);
  document.querySelector('meta[name="description"]').content=tr(
    'Øv på C-programmering for ING1503. Køyr kode, løys oppgåver og test deg på ein prøveeksamen.',
    'Øv på C-programmering for ING1503. Kjør kode, løs oppgaver og test deg på en prøveeksamen.');
}
selectLanguage(state.language);
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch {toast(tr('Nettlesaren kunne ikkje lagre framgangen din.','Nettleseren kunne ikke lagre fremgangen din.'))}
}
const solved=t=>!!state.done[t.id];
const finished=c=>c.tasks.every(solved);
const total=()=>tally(all,solved);
const xp=()=>all.reduce((x,t)=>x+(solved(t)?t.xp:0),0)+state.rewards.length*50+(state.examXP?100:0);
const level=()=>1+Math.floor(xp()/200);
const today=()=>state.dates[dateKey()]||0;
const streak=()=>{
  let n=0,start=today()?0:1;
  while(state.dates[dateKey(-start-n)])n++;
  return n;
};
const badges=()=>[
  [tr('Første steg','Første skritt'),0,tr('Løys den første oppgåva di.','Løs din første oppgave.'),total()>0],
  [tr('På rett veg','På rett vei'),1,tr('Fullfør eit heilt kapittel.','Fullfør et helt kapittel.'),chapters.some(finished)],
  ['Varm i trøya',2,tr('Løys oppgåver tre dagar på rad.','Løs oppgaver tre dager på rad.'),streak()>=3||state.hot],
  ['Skattejeger',12,'Nå dagsmålet ditt.',state.rewards.length>0],
  [tr('Kodeknekkar','Kodeknekker'),5,tr('Klar ti kodeoppgåver.','Klar ti kodeoppgaver.'),tally(all,t=>t.tests&&solved(t))>=10],
  [tr('Halvvegs','Halvveis'),4,tr('Fullfør seks kapittel.','Fullfør seks kapitler.'),tally(chapters,finished)>=6],
  [tr('Stifinnar','Stifinner'),3,tr('Løys alle oppgåvene om peikarar.','Løs alle oppgavene om pekere.'),finished(chapters[8])],
  ['Eksamenstrent',13,'Få minst 90 poeng på prøveeksamen.',state.results.some(t=>t.score>=90)],
  ['På toppen',11,tr('Fullfør heile læringsstien.','Fullfør hele læringsstien.'),total()===all.length]
];
const nav=[['sti','map','Læringssti'],['lab','square-terminal','Kodelab'],['eksamen','clipboard-list','Prøveeksamen'],['bragder','trophy','Bragder']];
let filter='all', view, routeId=0, active, editor, timer, toastTimeout, chosen, busy=false, revision=0, soundCtx;
function toast(s){
  clearTimeout(toastTimeout);
  $('#toast').textContent=s;
  $('#toast').classList.add('show');
  toastTimeout=setTimeout(()=>$('#toast').classList.remove('show'),3500);
}
function chime(){
  if(!state.sound||!window.AudioContext)return;
  try{
    const ctx=soundCtx||=new AudioContext();
    ctx.resume();
    [523.25,659.25,784].forEach((hz,i)=>{
      const t=ctx.currentTime+i*.08,o=ctx.createOscillator(),g=ctx.createGain();
      o.frequency.value=hz;o.type='triangle';o.connect(g);g.connect(ctx.destination);
      g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);
      o.start(t);o.stop(t+.25);
    });
  }catch{}
}
function reward(t){
  if(solved(t))return null;
  const before=badges(),d=dateKey(),oldLevel=level();
  state.done[t.id]=d;
  state.dates[d]=today()+1;
  if(streak()>=3)state.hot=true;
  let msg='+'+t.xp+' XP';
  if(today()>=state.goal&&!state.rewards.includes(d)){
    state.rewards.push(d);
    msg+=' · Dagsmål! +50 XP';
  }
  if(level()>oldLevel)msg+=' · Nivå '+level();
  const awards=badges().filter((b,i)=>b[3]&&!before[i][3]);
  if(awards.length)toast('Ny bragd! '+awards.map(a=>a[0]).join(' og '));
  save();header();chime();confetti();
  const step=$('.steps .here');
  if(step){step.classList.add('answered');step.innerHTML=icon('check',16)}
  return msg;
}
function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(let i=0;i<30;i++) {
    const p=document.createElement('i');p.className='particle';
    p.style.background=['#58ebbd','#ffbd46','#85afff','#e67ad3'][i%4];
    document.body.append(p);
    const x=(Math.random()-.5)*500;
    p.animate([{transform:'translate(0,0)'},{transform:`translate(${x*.66}px,${-120-Math.random()*160}px) rotate(220deg)`,offset:.45},{transform:`translate(${x}px,160px) rotate(440deg)`,opacity:0}],{duration:820+Math.random()*500,easing:'ease-out'}).onfinish=()=>p.remove();
  }
}
function header(){
  const selected=view==='oppgave'?'sti':view;
  $('#header').innerHTML=`<div class="wrap bar">
    <a class="brand" href="#sti"><img src="art/logo.svg" alt="">Kodefjell</a>
    <nav aria-label="${tr('Hovudmeny','Hovedmeny')}">${nav.map(([id,ic,n])=>`<a href="#${id}" ${selected===id?'aria-current="page"':''}>${icon(ic,18)}${n}</a>`).join('')}</nav>
    <div class="player">
      <button class="stat" data-act="activity" aria-label="${streak()} ${tr('dagar på rad','dager på rad')}"><span class="fire">🔥</span>${streak()}</button>
      <button class="stat gold" data-act="profile">${icon('zap',21,'fill')}${xp()} XP</button>
      <label class="language" data-short="${state.language.toUpperCase()}" title="Språk">
        ${icon('languages',17)}
        <select id="language" aria-label="Språk" ${busy||grading?'disabled':''}>
          <option lang="nn" value="nn" ${tr('selected','')}>Nynorsk</option>
          <option lang="nb" value="nb" ${tr('','selected')}>Bokmål</option>
        </select>
        ${icon('chevron-down',14)}
      </label>
      <button class="profile" data-act="profile" aria-label="Min profil"><span>${art(state.avatar)}</span>${icon('chevron-down',16)}</button>
    </div>
  </div>`;
}
function modal(title,content){
  dialog.innerHTML=`<div class="row"><h2 id="modal-title">${title}</h2><button class="iconbtn" aria-label="Lukk" data-act="close">${icon('x')}</button></div>${content}`;
  if(!dialog.open)dialog.showModal();
}
function meter(pct){return `<div class="meter" role="progressbar" aria-label="Framgang" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>`}
function daily(){
  const done=state.rewards.includes(dateKey());
  return `<section class="panel daily">
    <div class="row"><h2>Dagens mål</h2><button class="iconbtn" data-act="goal" aria-label="Endre dagsmål">${icon('pencil-line',18)}</button></div>
    <div class="mission">${art(12)}<div><strong>${done?'Dagsmålet er nådd!':'Fullfør '+state.goal+' '+(state.goal===1?tr('oppgåve','oppgave'):tr('oppgåver','oppgaver'))}</strong>
      <div class="bonus">${icon(done?'check':'zap',16,done?'':'fill')} +50 XP</div></div></div>
    <div class="row dailybar">${meter(Math.min(100,Math.round(today()/state.goal*100)))}<b>${Math.min(today(),state.goal)} / ${state.goal}</b></div></section>`;
}
function activity(){
  const start=(new Date().getDay()+6)%7;
  return `<section class="panel activity">
    <div class="row"><h2>${tr('Vekesaktivitet','Ukesaktivitet')}</h2>${icon('calendar-days',20,'muted')}</div>
    <div class="week">${['M','T','O','T','F','L','S'].map((name,i)=>{
      const d=dateKey(i-start),n=state.dates[d]||0;
      return `<div class="day ${n?'achieved':''} ${i===start?'today':''}" title="${d} · ${n} ${tr('løyste','løst')}"><span>${name}</span><div>${n?icon('check',17):''}</div></div>`
    }).join('')}</div>
    <div class="streak"><span class="fire">🔥</span><b>${streak()} ${streak()===1?'dag':tr('dagar','dager')} på rad</b></div>
  </section>`;
}
function home(){
  const next=all.find(t=>!solved(t)),n=total(),pct=Math.round(100*n/all.length),recent=badges().filter(b=>b[3]);
  page.innerHTML=`<div class="wrap">
    <section class="hero">
      <div class="hero-copy">
        <div class="course">ING1503 <span>•</span> C-PROGRAMMERING</div>
        <h1>${tr('Vegen til','Veien til')} <em>A</em></h1>
        <div class="overall"><div class="row"><span>${n} av ${all.length} ${tr('oppgåver fullførte','oppgaver fullført')}</span><b>${pct} %</b></div>${meter(pct)}</div>
        <a href="${next?'#oppgave/'+next.id:'#eksamen'}" class="btn primary start">${icon('play',18,'fill')}${!next?'Ta prøveeksamen':n||state.seen[next.id]?tr('Hald fram','Fortsett'):'Start læringsstien'}</a>
      </div>
    </section>
    <div class="dashboard">
      <section class="path">
        <div class="row sectionhead"><h2>Læringsstien</h2>
        <label class="select">${icon('list-filter',18)}<select id="filter" aria-label="${tr('Filtrer kapittel','Filtrer kapitler')}">
          ${[['all',tr('Alle kapittel','Alle kapitler')],['new',tr('Ikkje starta','Ikke startet')],['going',tr('Påbyrja','Påbegynt')],['done','Fullførte']].map(([id,label])=>`<option value="${id}" ${id===filter?'selected':''}>${label}</option>`).join('')}
        </select>${icon('chevron-down',16)}</label></div>
        <div id="chapters">${trail()}</div>
      </section>
      <aside>${daily()}${activity()}
        <section class="panel sidebadges"><div class="row"><h2>Bragder</h2><a href="#bragder" class="mint no-margin">Vis alle</a></div>
        <div class="prizes">${[...recent,...badges().filter(b=>!b[3])].slice(0,4).map(b=>`<a href="#bragder" title="${b[0]}" aria-label="${b[0]}" class="${b[3]?'':'faded'}">${art(b[1])}</a>`).join('')}</div></section>
      </aside>
    </div></div>`;
}
function trail(){
  const focus=all.find(t=>!solved(t))?.ch;
  const list=chapters.filter(c=>filter==='all'||(filter==='done'?finished(c):filter==='new'?!c.tasks.some(t=>state.seen[t.id]):!finished(c)&&c.tasks.some(t=>state.seen[t.id])));
  return list.map(c=>{
    const n=tally(c.tasks,solved),done=n===4;
    return `<div class="stage ${c.i===focus?'current':done?'complete':''}">
      <div class="node">${done?icon('check'):c.i===focus?icon('play',17,'fill'):c.i+1}</div>
      <button class="chapter" data-act="chapter" data-i="${c.i}">
        ${art(c.art)}
        <span class="chdesc"><span class="eyebrow">Kapittel ${pad(c.i+1)}</span><strong>${c.title}</strong>
          <span class="meta"><span>${icon('book-open',15)}${tr('4 oppgåver','4 oppgaver')}</span><i></i><span>${icon('clock-3',15)}${c.minutes} min</span><i></i><span class="gold">${icon('zap',15,'fill')}100 XP</span></span>
        </span>
        <span class="ring" style="--p:${n*25}%"><b>${n}/4</b></span>${icon('chevron-right',20)}
      </button></div>`;
  }).join('')||`<div class="panel empty"><p>${tr('Ingen kapittel passar til filteret enno.','Ingen kapitler passer til filteret ennå.')}</p><button class="btn" data-act="all">${tr('Vis alle kapittel','Vis alle kapitler')}</button></div>`;
}
function chapter(c){
  modal(`<span class="eyebrow">Kapittel ${pad(c.i+1)}</span>${c.title}`,`<p>${c.desc}</p><div class="choices">${c.tasks.map(t=>`<a href="#oppgave/${t.id}" class="choice ${solved(t)?'ok':''}">${icon(solved(t)?'circle-check':t.tests?'square-terminal':'circle-help',22)}<div>${t.title}<small>${t.tests?'Kode':'Quiz'} · ${t.xp} XP</small></div>${icon('chevron-right',18)}</a>`).join('')}</div>`);
}
function bragder(){
 const items=badges();
 page.innerHTML=`<div class="wrap sub"><div class="intro"><span class="eyebrow">Nivå ${level()} · ${xp()} XP</span><h1>Bragder</h1><p>Du har låst opp ${tally(items,b=>b[3])} av ${items.length} bragder.</p></div>
 <div class="grid">${items.map(([title,n,desc,got])=>`<section class="panel badge ${got?'won':''}">${art(n,got?'':'faded')}<h2>${title}</h2><p>${desc}</p><span class="tag">${icon(got?'circle-check':'lock-keyhole',16)} ${got?'Låst opp':'Låst'}</span></section>`).join('')}</div></div>`;
}
function updateControl(){
  if(!window.kodefjell)return `<a class="btn" href="https://github.com/DenniHeimDev/Kodefjell/releases/latest" target="_blank" rel="noopener noreferrer">${icon('download',16)}${tr('Hent nyaste versjon','Hent nyeste versjon')}</a>`;
  if(!window.kodefjell.version)return '';
  return `<div class="tools"><button class="btn" data-act="updates">${icon('refresh-cw',16)}${tr('Sjå etter oppdateringar','Se etter oppdateringer')}</button><small>v${esc(window.kodefjell.version)}</small></div>`;
}
function profile(){
 modal('Min profil',`<div class="person">${art(state.avatar)}<div><h3>${esc(state.name==="Fjellvandrar"?tr("Fjellvandrar","Fjellvandrer"):state.name)}</h3><p>Nivå ${level()} · ${xp()} XP</p></div></div>
 ${meter((xp()%200)/2)}<p>${200-xp()%200} ${tr('XP att til nivå','XP igjen til nivå')} ${level()+1}.</p>
 <label class="field">${tr('Namn','Navn')}<input id="newname" maxlength="26" value="${esc(state.name==="Fjellvandrar"?tr("Fjellvandrar","Fjellvandrer"):state.name)}"></label>
 <div class="avatars">${[15,5,7,11,2].map(n=>`<button data-act="avatar" aria-label="${tr('Vel profilbilete','Velg profilbilde')} ${n}" aria-pressed="${n===state.avatar}" data-i="${n}">${art(n)}</button>`).join('')}</div>
 <label class="check"><input type="checkbox" id="sound" ${state.sound?'checked':''}> ${tr('Lyd når eg løyser ei oppgåve','Lyd når jeg løser en oppgave')}</label>
 <button class="btn primary" data-act="saveprofile">Lagre profil</button>
 <details style="margin-top:20px"><summary>${icon('save',18)}${tr('Flytt eller ta vare på framgangen','Flytt eller ta vare på fremgangen')} ${icon('chevron-down',16)}</summary>
 <p class="note">${window.kodefjell
   ?tr('Framgangen blir lagra på denne PC-en og blir med vidare når du oppdaterer. Vel «Les inn kopi» for å hente framgang frå HTML-fila eller ein annan PC.','Fremgangen lagres på denne PC-en og blir med videre når du oppdaterer. Velg «Les inn kopi» for å hente fremgang fra HTML-filen eller en annen PC.')
   :tr('Framgangen blir lagra i denne nettlesaren. Last ned ein kopi før du flyttar HTML-fila, byter nettlesar eller slettar nettlesardata. Kopien inneheld òg koden og prøvesvara dine.','Fremgangen lagres i denne nettleseren. Last ned en kopi før du flytter HTML-filen, bytter nettleser eller sletter nettleserdata. Kopien inneholder også koden og prøvesvarene dine.')}</p>
 <div class="tools"><button class="btn" data-act="backup">${icon('download',16)}Last ned kopi</button>
 <button class="btn" data-act="restore">${icon('upload',16)}Les inn kopi</button></div>
 <input type="file" accept=".json,application/json" id="restoreFile" hidden>
 <span class="note" role="status" id="restoreStatus"></span></details>
 ${updateControl()}`);
 $('#restoreFile').onchange=async e=>{
   const input=e.target,file=input.files[0];
   if(!file)return;
   try{
     const copy=await readProgress(file);
     if(!input.isConnected||!dialog.open)return;
     if(!confirm(tr('Kopien inneheld ','Kopien inneholder ')+Object.keys(copy.done).length+tr(' løyste oppgåver. Vil du erstatte framgangen og koden som er lagra her?',' løste oppgaver. Vil du erstatte fremgangen og koden som er lagret her?')))return;
     localStorage.setItem(key,JSON.stringify(copy));
     location.reload();
   }catch{
     if(input.isConnected)$('#restoreStatus').textContent=tr('Klarte ikkje å lese inn kopien. Bruk ei gyldig JSON-fil frå Kodefjell og sjekk at nettlesaren tillèt lagring.','Kunne ikke lese inn kopien. Bruk en gyldig JSON-fil fra Kodefjell og sjekk at nettleseren tillater lagring.');
   }finally{ input.value=''; }
 };
}
function goal(){
 modal('Dagens mål',`<p>${tr('Kor mange nye oppgåver vil du løyse kvar dag? Når du når målet, får du 50 ekstra XP.','Hvor mange nye oppgaver vil du løse hver dag? Når du når målet, får du 50 ekstra XP.')}</p>
 <div class="goalset">${[1,3,5,8].map(n=>`<button class="btn ${n===state.goal?'primary':''}" data-act="setgoal" data-i="${n}">${n}</button>`).join('')}</div>
 <p class="note">${state.rewards.includes(dateKey())?tr('Du har fått bonusen i dag. Det nye målet gjeld frå i morgon.','Du har fått bonusen i dag. Det nye målet gjelder fra i morgen.'):tr('Du kan få bonusen éin gong om dagen.','Du kan få bonusen én gang om dagen.')}</p>`);
}


// Keep the editor (including its undo history), current answer and test
// results when changing language. Never grade or award points a second time.
let lastResult=null;
function changeLanguage(language){
  if(grading||busy||language===state.language)return;
  const y=scrollY, answer=chosen, result=lastResult;
  const inputs=['#input','#file','#withfile','[name=duration]:checked'].map(selector=>$(selector)).filter(Boolean);
  const expanded=Array.from(page.querySelectorAll('details'),d=>d.open);
  const solutionShown=!!$('.spec details:last-child pre');
  selectLanguage(language);
  save();
  render({keepEditor:true});
  for(const input of inputs){
    if(input.type==='radio') {
      const radio=$(`[name=duration][value="${input.value}"]`);
      if(radio)radio.checked=true;
    }else if(input.type==='checkbox'){
      $('#withfile').checked=input.checked;
      $('#file').hidden=!input.checked;
    }else $('#'+input.id).value=input.value;
  }
  if(answer!==null && active?.answers && !active.exam)pick(answer);
  if(result && $('#feedback')){
    lastResult=result;
    if(result.quiz)showQuizResult(result);
    else showCodeResult(result);
  }
  if(solutionShown)$('[data-act="solution"]')?.click();
  page.querySelectorAll('details').forEach((d,i)=>{if(i<expanded.length)d.open=expanded[i]});
  $('#language').focus({preventScroll:true});
  scrollTo(0,y);
}
function render({keepEditor=false}={}){
  if(grading){if(view==="eksamen")history.replaceState(null,"","#eksamen");return}
  if(dialog.open)dialog.close();
  routeId++;revision++;if(busy)stop();clearInterval(timer);
  if(!keepEditor){editor?.destroy();editor=null}
  busy=false;active=null;chosen=null;lastResult=null;
  const [to,id]=location.hash.slice(1).split('/');
  view=to||'sti';
  header();page.replaceChildren();
  if(view==='oppgave' && all.some(t=>t.id===id))task(all.find(t=>t.id===id));
  else if(view==='lab')task(null);
  else if(view==='bragder')bragder();
  else if(view==='eksamen')examPage(id);
  else{view='sti';header();home()}
  scrollTo(0,0);
  page.focus({preventScroll:true});
}
function go(hash){
  if(location.hash===hash)render();else location.hash=hash;
}
function setGoal(n){
  if(state.rewards.includes(dateKey()))state.nextGoal={date:dateKey(),n};
  else{
    state.goal=n;
    if(today()>=n){state.rewards.push(dateKey());chime();toast('Dagsmål nådd! +50 XP')}
  }
  save();render();
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-act]');
  if(!btn){if(dialog.open&&e.target.closest("dialog a"))dialog.close();return;}
  const n=Number(btn.dataset.i);
  switch(btn.dataset.act){
    case 'chapter':chapter(chapters[n]);break;
    case 'close':dialog.close();break;
    case 'all':filter='all';render();break;
    case 'activity':modal('Aktiviteten din',activity()+tr('<p>Løys minst éi ny oppgåve kvar dag for å halde rekka i gang.</p>','<p>Løs minst én ny oppgave hver dag for å holde rekken i gang.</p>'));break;
    case 'profile':profile();break;
    case 'updates':
      btn.disabled=true;
      window.kodefjell.checkForUpdates(true,state.language)
        .catch(()=>toast(tr('Klarte ikkje å sjekke etter oppdateringar.','Kunne ikke se etter oppdateringer.')))
        .finally(()=>{btn.disabled=false});
      break;
    case 'backup':downloadProgress(state,dateKey());break;
    case 'restore':$('#restoreFile').click();break;
    case 'avatar':
      dialog.querySelectorAll('.avatars button').forEach(a=>a.setAttribute('aria-pressed',a===btn));
      $('.person img').src=spriteURL(n);break;
    case 'saveprofile':
      const name=$('#newname').value.trim();
      state.name=name===tr('Fjellvandrar','Fjellvandrer')||!name?'Fjellvandrar':name;
      state.avatar=Number($('.avatars [aria-pressed=true]').dataset.i);
      state.sound=$('#sound').checked;
      dialog.close();save();header();break;
    case 'goal':goal();break;
    case 'setgoal':setGoal(n);break;
    default:actions(btn.dataset.act,n,btn);
  }
});
dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX!==0){
  let r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
}});
document.addEventListener('change',e=>{
  if(e.target.id==='language')changeLanguage(e.target.value);
  if(e.target.id==='filter'){filter=e.target.value;$('#chapters').innerHTML=trail()}
});
window.addEventListener('hashchange',render);
if(state.nextGoal&&state.nextGoal.date!==dateKey()){state.goal=state.nextGoal.n;delete state.nextGoal;save()}

const labStart=()=>main(tr('printf("Hei frå Kodefjell!\\n");','printf("Hei fra Kodefjell!\\n");'));
const example=(test,files)=>files
  ? test.file===undefined?tr('tur.txt manglar','tur.txt mangler'):test.file===''?'Tom tur.txt':'tur.txt · '+test.file
  : test.input||'Ingen inndata';
const outText=text=>text===''?tr('(inga utskrift)','(ingen utskrift)'):text;

const box=(title,s)=>`<div class="example"><small>${title}</small><pre>${esc(s)}</pre></div>`;
const collapsible=(label,text,ic,open=false)=>`<details ${open?'open':''}><summary>${icon(ic,18)}${label}${icon('chevron-down',17)}</summary>${text}</details>`;
const labelFor=t=>t?.exam?`${tr('Oppgåve','Oppgave')} ${t.index+1} av ${exam.length} · ${t.points.toLocaleString(state.language+'-NO')} poeng`:t?`${tr('Oppgåve','Oppgave')} ${t.index+1} av 4 · ${t.xp} XP`:'Fri koding';
function stepBar(t,c) {
 if(!t)return `<div class="row taskbar"><h1>Kodelab</h1><span class="note">C17 · WebAssembly</span></div>`;
 if(t.exam){
   const a=state.attempt;
   return `<div class="row taskbar"><a href="#eksamen" class="crumb">${icon('list')}Prøveeksamen</a>
    <b id="time">${remaining()}</b>
    <button class="btn" data-act="finish">Lever prøve</button></div>
    <div class="examsteps">${exam.map((e,i)=>`<a href="#eksamen/${e.id}" class="${e===t?'here':''} ${answered(e)?'answered':''}" aria-label="${tr('Oppgåve','Oppgave')} ${i+1}">${i+1}</a>`).join('')}</div>`;
 }
 return `<div class="row taskbar"><button class="crumb" data-act="chapter" data-i="${c.i}">${icon('list')}${c.title}${icon('chevron-down',16)}</button>
    <div class="steps">${c.tasks.map((s,i)=>`<a href="#oppgave/${s.id}" aria-label="${tr('Oppgåve','Oppgave')} ${i+1}" class="${s===t?'here':''} ${solved(s)?'answered':''}">${solved(s)?icon('check',16):i+1}</a>`).join('')}</div></div>`;
}
function task(t){
  active=t;
  const c=t&&chapters[t.ch];
  if(t&&!t.exam){state.seen[t.id]=true;save()}
  const top=stepBar(t,c);
  if(t?.answers) {
    chosen=t.exam?state.attempt.answers[t.id]??null:null;
    page.innerHTML=`<div class="wrap quizpage">${top}
    <section class="panel quiz">
      <div class="eyebrow">${labelFor(t)}</div><h1>${t.title}</h1>
      <p class="question">${esc(t.question)}</p>
      ${t.sample?'<pre class="sample">'+esc(t.sample)+'</pre>':''}
      <div class="choices">${t.answers.map((s,i)=>`<button class="choice" data-act="pick" data-i="${i}" aria-pressed="${chosen===i}"><span>${'ABCD'[i]}</span>${esc(s)}</button>`).join('')}</div>
      <div id="feedback" role="status"></div>
      <div class="tools">${t.exam?examMove(t):'<button id="answer" data-act="answer" class="btn primary" disabled>Sjekk svar</button>'}</div>
    </section></div>`;
    return;
  }
  const demo=t?.tests[0],id=t?.id||'lab';
  const source=t?.exam?state.attempt.answers[id]??t.starter:state.draft[id]??t?.starter??labStart();
  const info=t?`<div class="eyebrow">${labelFor(t)}</div><h1>${esc(t.title)}</h1><p class="question">${esc(t.question)}</p>
    ${!t.exam?collapsible('Kort forklart','<p>'+esc(t.lesson)+'</p>','book-open',true):''}
    ${t.tail?collapsible(tr('Slik testar vi funksjonen','Slik tester vi funksjonen'),'<pre>'+esc(t.tail.trim())+'</pre>','code-xml'):''}
    <div class="examplebox"><h3>${tr('Døme','Eksempel')}</h3>
     ${t.files||demo.input!==''?box(t.files?'Fil':'Inndata',t.files?example(demo,true):demo.input):''}
     ${box(demo.copy!==undefined?tr('Forventa kopi.txt','Forventet kopi.txt'):tr('Forventa utskrift','Forventet utskrift'),demo.copy??demo.out)}
    </div>
    ${!t.exam?collapsible('Hint','<p>'+esc(t.hint)+'</p>','lightbulb')+collapsible(tr('Løysingsforslag','Løsningsforslag'),`<p>${tr('Prøv sjølv før du samanliknar med forslaget.','Prøv selv før du sammenligner med forslaget.')}</p><button class="btn" data-act="solution">${tr('Vis løysinga','Vis løsningen')}</button>`,'eye'):''}`:
   `<div class="eyebrow">C-programmering</div><h2>${tr('Prøv din eigen kode','Prøv din egen kode')}</h2>
    <p>${tr('Skriv eit heilt C-program i main.c. Du kan gi programmet inndata og lese utskrifta under redigeraren.','Skriv et helt C-program i main.c. Du kan gi programmet inndata og lese utskriften under editoren.')}</p>
    <p class="note">${tr('Køyr med Ctrl + Enter eller ⌘ + Enter. Trykk Esc og deretter Tab for å forlate redigeraren.','Kjør med Ctrl + Enter eller ⌘ + Enter. Trykk Esc og deretter Tab for å forlate editoren.')}</p>
    <h3>${tr('Prøv eit døme','Prøv et eksempel')}</h3>
    <div class="labexamples">${[tr('Hei frå Kodefjell','Hei fra Kodefjell'),'Les og summer',tr('Følg ei løkke','Følg en løkke'),tr('Les frå tur.txt','Les fra tur.txt')].map((x,i)=>`<button class="choice" data-act="example" data-i="${i}">${icon('file-code-2')}${x}</button>`).join('')}</div>
    <p class="note">${tr('Koden køyrer i nettlesaren. Filer finst berre under éi køyring. Standardbiblioteket er tilpassa WebAssembly.','Koden kjører i nettleseren. Filer finnes bare under én kjøring. Standardbiblioteket er tilpasset WebAssembly.')}</p>`;
  page.innerHTML=`<div class="wrap work">${top}
  <div class="workspace">
    <section class="panel spec">${info}</section>
    <div class="coding">
      <section class="panel codepanel">
        <div class="row editorbar"><b>${icon('file-code-2',18,'mint')} main.c</b><button class="crumb reset" data-act="reset">${icon('rotate-ccw',16)}Nullstill</button></div>
        <div id="editor"></div>
        ${t?.files||!t?`<div class="filecontrol"><label class="check"><input type="checkbox" id="withfile" ${t?.files?'checked':''}>Legg ved tur.txt</label><textarea id="file" aria-label="${tr('Innhald i tur.txt','Innhold i tur.txt')}" rows="2" ${t?.files?'':'hidden'}>${esc(demo?.file||'Dalen\nToppen')}</textarea></div>`:''}
        ${!t?.files?`<label class="stdin"><span>Inndata</span><textarea rows="1" id="input" placeholder="${tr('Skriv her om programmet les data','Skriv her hvis programmet leser data')}">${esc(demo?.input??state.labInput??'')}</textarea></label>`:''}
        <div class="tools editoractions"><button class="btn ${t?'':'primary'}" data-act="run" id="run" disabled>${icon('play',16)}${tr('Køyr kode','Kjør kode')}</button>
        ${t?`<button class="btn primary" data-act="test" id="test" disabled>${icon('circle-check',18)}Test svar</button>`:''}
        <button id="halt" class="btn" data-act="stop" hidden>${icon('circle-stop',17)}Stopp</button></div>
      </section>
      <section class="panel output" id="feedback" role="status">${initialOutput(t)}</section>
      ${t?.exam?examMove(t):''}
    </div>
  </div></div>`;
  if(editor){
    $('#editor').append(editor.dom);
    editor.requestMeasure();
    buttons(false);
    return;
  }
  const here=routeId;
  import('./lib/editor.js').then(({mount})=>{
    if(routeId!==here)return;
    editor=mount($('#editor'),source,s=>{
      if(t?.exam){state.attempt.answers[id]=s;delete state.attempt.grades[id]}
      else state.draft[id]=s;
      revision++;lastResult=null;save();
      $('#feedback').innerHTML=initialOutput(t);
    },()=>runCode(false));
    buttons(false);
  }).catch(()=>{$('#feedback').textContent=tr('Kunne ikkje opne redigeraren. Last inn sida på nytt.','Kunne ikke åpne editoren. Last inn siden på nytt.')});
}
function initialOutput(t){
 return `<h3>${icon('terminal',18)} Konsoll</h3><p class="note">${t?tr('Køyr koden med eigne inndata, eller vel «Test svar» for å sjekke løysinga.','Kjør koden med egne inndata, eller velg «Test svar» for å sjekke løsningen.'):tr('Utskrifta frå programmet kjem her.','Utskriften fra programmet kommer her.')}</p>`;
}
function buttons(run){
  busy=run;
  $('#language').disabled=run;
  $('#run').disabled=run;
  if($('#test'))$('#test').disabled=run;
  $('#halt').hidden=!run;
}
function nextLink(t){
  const c=chapters[t.ch];
  const next=c.tasks[t.index+1]||c.tasks.find(s=>!solved(s))||all.find(s=>s.ch>c.i&&!solved(s))||all.find(s=>!solved(s));
  return `<a class="btn primary" href="${next?'#oppgave/'+next.id:'#eksamen'}">${!next?'Prøv eksamen':next.ch===t.ch?tr('Neste oppgåve','Neste oppgave'):'Neste kapittel'}</a>`;
}
function pick(n){
  chosen=n;lastResult=null;
  document.querySelectorAll('.quiz .choice').forEach((el,i)=>{el.setAttribute('aria-pressed',i===n);el.classList.remove('wrong')});
  $('#feedback').innerHTML='';
  if(active.exam){state.attempt.answers[active.id]=n;save()}
  else $('#answer').disabled=false;
}
function markQuiz(){
  if(chosen===null||active.exam)return;
  const right=chosen===active.correct;
  lastResult={quiz:true,right,gain:right?reward(active):''};
  showQuizResult(lastResult);
  $('#feedback').scrollIntoView({block:'nearest'});
}
const gainText=gain=>gain??tr('Oppgåva er allereie fullført.','Oppgaven er allerede fullført.');
function showQuizResult({right,gain}){
  const t=active;
  if(right){
    document.querySelectorAll('.quiz .choice').forEach(el=>el.disabled=true);
    $('.quiz .tools').innerHTML=nextLink(t);
    $('#feedback').innerHTML=`<div class="success">${icon('circle-check')}${tr('Rett svar!','Riktig svar!')} ${gainText(gain)}</div><p>${esc(t.why)}</p>`;
  }else{
    $('.quiz .choice[aria-pressed=true]').classList.add('wrong');
    $('#answer').disabled=true;
    $('#feedback').innerHTML=`<div class="fail">${icon('circle-x')}${tr('Ikkje heilt. Prøv ein gong til.','Ikke helt. Prøv en gang til.')}</div><p>${esc(t.why)}</p>`;
  }
}
function testRows(t,res){
 return res.results.map((r,i)=>{
   const test=t.tests[i],files=test.copy!==undefined;
   const body=box(t.files?'Fil':'Inndata',example(test,t.files))+box(tr('Forventa utskrift','Forventet utskrift'),outText(test.out))+box(tr('Di utskrift','Din utskrift'),outText(r.out))+
    (files?box(tr('Forventa kopi.txt','Forventet kopi.txt'),test.copy)+box(tr('Di kopi.txt','Din kopi.txt'),r.copy??tr('(manglar)','(mangler)')):'')+
    (r.status!==0?box(tr('Køyrefeil','Kjørefeil'),r.error?errorMessage(r.error):tr('Programmet avslutta med kode ','Programmet avsluttet med kode ')+r.status):'');
   return collapsible('Test '+(i+1)+' · '+(r.pass?tr('Godkjend','Godkjent'):tr('Feila','Feilet')),body,r.pass?'circle-check':'circle-x',!r.pass&&res.results.findIndex(x=>!x.pass)===i)
 }).join('');
}
// Translate only messages from the Kodefjell runner, never the student's
// stdout, input, compiler diagnostics or source code.
const errors = new Map([
  ['Køyringa vart stoppa.', 'Kjøringen ble stoppet.'],
  ['Kompilatoren starta ikkje. Last inn sida på nytt og prøv igjen.', 'Kompilatoren startet ikke. Last inn siden på nytt og prøv igjen.'],
  ['Kompileringa tok for lang tid.', 'Kompileringen tok for lang tid.'],
  ['Tidsgrensa er nådd. Sjekk om løkka di stoppar.', 'Tidsgrensen er nådd. Sjekk om løkken din stopper.'],
  ['For mykje utskrift. Har du ei løkke som aldri stoppar?', 'For mye utskrift. Har du en løkke som aldri stopper?'],
  ['Kompileringa stoppa. Sjekk main og #include.', 'Kompileringen stoppet. Sjekk main og #include.']
]);
function errorMessage(error){
  if(state.language==='nn')return error;
  if(errors.has(error))return errors.get(error);
  return error.replace(/^Klarte ikkje å køyre koden\./,'Kunne ikke kjøre koden.')
    .replace(/^Bruk (\S+) i løysinga di, slik oppgåva ber om\.$/,'Bruk $1 i løsningen din, slik oppgaven ber om.')
    .replace(/^Prøv å løyse denne oppgåva utan (\S+)\.$/,'Prøv å løse denne oppgaven uten $1.');
}
function showError(error){
 let tip=error.includes('expected \';\'')?tr('Sjekk om det manglar eit semikolon på linja over feilen.','Sjekk om det mangler et semikolon på linjen over feilen.'):error.includes('undeclared identifier')?tr('Er variabelen deklarert, og har du skrive namnet likt begge stader?','Er variabelen deklarert, og har du skrevet navnet likt begge steder?'):error.includes('return a value')?tr('Funksjonen må returnere ein verdi av rett type.','Funksjonen må returnere en verdi av riktig type.'):'';
 return `<h3 class="fail">${icon('triangle-alert')}${tr('Koden vart ikkje godkjend','Koden ble ikke godkjent')}</h3>${tip?'<p>'+tip+'</p>':''}<pre>${esc(errorMessage(error))}</pre>`;
}
async function runCode(testing){
  if(busy||!editor||grading)return;
  const t=active,code=editor.state.doc.toString(),here=routeId,rev=revision,panel=$('#feedback');
  const data={input:$('#input')?.value||'',file:$('#withfile')?.checked?$('#file').value:undefined};
  buttons(true);
  const progress=phase=>{if(here===routeId)panel.innerHTML=`<div class="wait"><i></i>${phase==='compile'?'Kompilerer …':phase==='run'?tr('Køyrer …','Kjører …'):window.kodefjell?tr('Gjer klar C-kompilatoren …','Klargjør C-kompilatoren …'):tr('Gjer klar C-kompilatoren … Første nedlasting er om lag 25 MB.','Klargjør C-kompilatoren … Første nedlasting er på omtrent 25 MB.')}</div>`};
  progress('load');
  let r;
  try {r=testing?await check(t,code,progress):await execute(code+(t?.tail||''),[data],progress)}
  catch(e){r={error:e.message}}
  if(here!==routeId)return;
  buttons(false);
  if(rev!==revision){panel.innerHTML=tr('<p>Koden er endra. Køyr på nytt.</p>','<p>Koden er endret. Kjør på nytt.</p>');return}
  let gain='';
  if(testing && !r.error){
    if(t.exam){
      state.attempt.answers[t.id]=code;
      state.attempt.grades[t.id]=!!r.pass;save();
    }else if(r.pass)gain=reward(t);
  }
  lastResult={r,testing,gain};
  showCodeResult(lastResult);
  if(panel.getBoundingClientRect().bottom>innerHeight)panel.scrollIntoView({block:panel.offsetHeight>innerHeight*.5?'start':'nearest',behavior:'smooth'});
}
function showCodeResult({r,testing,gain}){
  const panel=$('#feedback'),t=active;
  const warn=r.warnings?collapsible(tr('Åtvaringar','Advarsler'),'<pre>'+esc(r.warnings)+'</pre>','triangle-alert'):'';
  if(r.error) panel.innerHTML=showError(r.error);
  else if(!testing){
    const result=r.results[0];
    panel.innerHTML=`<h3>${icon('terminal',18)} Konsoll</h3>${box('Utskrift',outText(result.out))}
    ${result.copy!==undefined?box('kopi.txt',result.copy):''}
    ${result.status?showError(result.error||'Returkode '+result.status):''}
    ${warn}${t&&!result.status?tr('<p class="note">Vel «Test svar» for å sjekke oppgåva.</p>','<p class="note">Velg «Test svar» for å sjekke oppgaven.</p>'):''}`;
  }else{
    const cnt=tally(r.results,x=>x.pass);
    panel.innerHTML=`<div class="${r.pass?'success':'fail'}">${icon(r.pass?'circle-check':'circle-x')}${cnt} av ${t.tests.length} ${tr('testar godkjende','tester godkjent')} ${gainText(gain)?'· '+gainText(gain):''}</div>
      ${r.pass&&!t.exam?nextLink(t):''}
      ${warn}${testRows(t,r)}`;
  }
}
function replaceCode(source) {
  editor.dispatch({changes:{from:0,to:editor.state.doc.length,insert:source}});
  editor.focus();
}
const examples=()=>[
  [labStart(),''],
  [main('int a, b;\nif (scanf("%d %d", &a, &b) == 2) {\n    printf("%d\\n", a + b);\n}'),'5 8'],
  [main('for (int i = 0; i <= 6; i += 2) {\n    printf("%d\\n", i);\n}'),''],
  [main('FILE *f = fopen("tur.txt", "r");\nif (!f) { puts("'+tr('Fila manglar','Filen mangler')+'"); return 1; }\nint c;\nwhile ((c = fgetc(f)) != EOF) putchar(c);\nfclose(f);'),'']
];
function actions(action,n,el) {
 switch(action){
   case 'pick':pick(n);break;
   case 'answer':markQuiz();break;
   case 'run':runCode(false);break;
   case 'test':runCode(true);break;
   case 'stop':stop();break;
   case 'reset':case 'example':
     if(!editor)return;
     modal(action==='example'?tr('Opne døme?','Åpne eksempel?'):'Nullstille koden?',`<p>${tr('Koden som står i redigeraren, blir bytt ut. Du kan angre med Ctrl + Z.','Koden i editoren blir byttet ut. Du kan angre med Ctrl + Z.')}</p><div class="tools"><button class="btn" data-act="close">Avbryt</button><button class="btn primary" data-act="replace" data-i="${action==='example'?n:-1}">${action==='example'?tr('Opne døme','Åpne eksempel'):'Nullstill'}</button></div>`);break;
   case 'replace':
     dialog.close();replaceCode(n<0?(active?.starter??labStart()):examples()[n][0]);
     if(!active){
       $('#input').value=state.labInput=examples()[Math.max(n,0)][1];
       $('#withfile').checked=n===3;$('#file').hidden=n!==3;save()
     }
     break;
   case 'solution':el.outerHTML='<pre>'+esc(active.solution)+'</pre>';break;
   default:examActions(action,n);
 }
}
document.addEventListener('input',e=>{
 if(e.target.id==='withfile')$('#file').hidden=!e.target.checked;
 if(e.target.id==='input'&&!active){state.labInput=e.target.value;save()}
});


let grading=false;
function answered(t){
  const s=state.attempt?.answers[t.id];
  return t.tests?s!==undefined&&s!==t.starter&&s.trim().length>0:s!==undefined;
}
function remaining(){
  const d=state.attempt?.deadline;
  if(!d)return tr('Utan tidsgrense','Uten tidsgrense');
  const left=Math.max(0,Math.ceil((d-Date.now())/1000));
  return pad(Math.floor(left/60))+':'+pad(left%60);
}
function examMove(t){
 return `<div class="tools examnav">${t.index?`<a class="btn" href="#eksamen/e${t.index-1}">${tr('Førre','Forrige')}</a>`:''}
   ${t.index+1<exam.length?`<a class="btn ${t.tests?'':'primary'}" href="#eksamen/e${t.index+1}">${tr('Neste oppgåve','Neste oppgave')}</a>`:'<button class="btn primary" data-act="finish">Lever prøve</button>'}</div>`;
}
function examPage(id){
  const a=state.attempt,latest=state.results.at(-1);
  if(grading){marking();return}
  if(id==='resultat'&&latest&&!a)return report(latest);
  if(a?.deadline&&Date.now()>=a.deadline){submit();return}
  if(a){
    timer=setInterval(()=>{
      if(a.deadline&&Date.now()>=a.deadline)submit();
      else if($('#time'))$('#time').textContent=remaining();
    },500);
    const t=exam.find(t=>t.id===id);
    if(t)return task(t);
  }
  const title=a?'Prøve i gang':'Prøveeksamen';
  page.innerHTML=`<div class="wrap sub">
   <div class="intro"><span class="eyebrow">ING1503 · C-programmering</span><h1>${title}</h1>
   <p>${tr('14 oppgåver · 100 poeng · 4 delar','14 oppgaver · 100 poeng · 4 deler')}</p></div>
   <div class="workspace examstart">
    <section class="panel">
    <h2>${a?tr('Vel oppgåve','Velg oppgave'):tr('Dette blir du testa i','Dette blir du testet i')}</h2>
    ${groups.map((g,i)=>`<div class="group"><div class="row"><b>${i+1}. ${g}</b><span class="mint">25 p</span></div>
      ${exam.filter(t=>chapters[t.ch].group===i).map(t=>`<${a?'a href="#eksamen/'+t.id+'"':'div'} class="row subject"><span>${icon(a&&answered(t)?'circle-check':t.tests?'square-terminal':'circle-help',17)}${t.title}</span><span>${t.points.toLocaleString(state.language+'-NO')} p</span></${a?'a':'div'}>`).join('')}</div>`).join('')}
    </section>
    <aside><section class="panel">
      ${art(11,'summit')}<h2>${a?tr('Hald fram med prøva','Fortsett med prøven'):'Klar for toppen?'}</h2>
      ${a?`<p>${tally(exam,answered)} ${tr('av 14 svar lagra','av 14 svar lagret')} · <b id="time">${remaining()}</b></p>
        <p>${tr('Du kan endre svara fram til du leverer.','Du kan endre svarene frem til du leverer.')} ${a.deadline?tr('Klokka går også når du forlèt prøva.','Klokken går også når du forlater prøven.'):''}</p>
        <div class="tools"><a class="btn primary" href="#eksamen/${(exam.find(t=>!answered(t))||exam[0]).id}">${tr('Hald fram','Fortsett')}</a><button class="btn" data-act="finish">Lever prøve</button></div>`:
        `<p>${tr('Prøv utan hint. Du får poeng for rette svar og for kode som består alle testane i ei oppgåve. Utkast blir lagra automatisk.','Prøv uten hint. Du får poeng for riktige svar og for kode som består alle testene i en oppgave. Utkast lagres automatisk.')}</p>
        <label class="check"><input type="radio" name="duration" value="0" checked>${tr('Utan tidsgrense','Uten tidsgrense')}</label>
        <label class="check"><input type="radio" name="duration" value="90">${tr('90 minutt · automatisk levering','90 minutter · automatisk levering')}</label>
        <button class="btn primary" data-act="begin">${icon('play',17,'fill')}Start prøveeksamen</button>
        <p class="note">${latest?tr('Du får dei same oppgåvene ved nytt forsøk.','Du får de samme oppgavene ved nytt forsøk.'):tr('Du får 100 XP første gong du fullfører alle oppgåvene.','Du får 100 XP første gang du fullfører alle oppgavene.')} ${tr('Dette er ei øvingsprøve med eigne oppgåver og eiga tidsgrense.','Dette er en øvingsprøve med egne oppgaver og egen tidsgrense.')}</p>`}
    </section>
    ${latest&&!a?`<section class="panel"><h2>Siste forsøk</h2><p>${latest.score.toLocaleString(state.language+'-NO')} / 100 poeng · ${latest.date}</p><a class="btn" href="#eksamen/resultat">${tr('Sjå gjennom svara','Se gjennom svarene')}</a></section>`:''}
    </aside>
   </div></div>`;
}
function marking(text=tr('Sjekkar svara dine …','Sjekker svarene dine …')){
 page.innerHTML=`<div class="wrap sub"><section class="panel wait"><i></i>${text}</section></div>`;
}
async function submit(){
 if(grading||!state.attempt)return;
 grading=true;$('#language').disabled=true;clearInterval(timer);dialog.close();stop();routeId++;
 const a=state.attempt;
 editor?.destroy();editor=null;
 marking();
 let score=0;
 const details=[];
 for(const t of exam){
   let right=false;
   if(answered(t)){
     if(t.tests){
       if(a.grades[t.id]===undefined){
         if(view==='eksamen')marking(tr('Testar koden i oppgåve ','Tester koden i oppgave ')+(t.index+1)+' av 14 …');
         const result=await check(t,a.answers[t.id]);
         if(result.error&&/starta ikkje|Klarte ikkje å køyre|tok for lang tid å laste/.test(result.error)){
           grading=false;$('#language').disabled=false;
           page.innerHTML=`<section class="wrap sub"><h2>${tr('Klarte ikkje å rette prøva','Kunne ikke rette prøven')}</h2><p>${tr('Svara dine er lagra. Prøv igjen når kompilatoren er tilgjengeleg.','Svarene dine er lagret. Prøv igjen når kompilatoren er tilgjengelig.')}</p><button class="btn" data-act="retry">Prøv igjen</button></section>`;
           return;
         }
         a.grades[t.id]=!!result.pass;
       }
       right=a.grades[t.id];
     } else right=a.answers[t.id]===t.correct;
   }
   if(right)score+=t.points;
   details.push(right);
 }
 if(tally(exam,answered)===exam.length&&!state.examXP){state.examXP=true;toast('Prøveeksamen fullført! +100 XP');chime()}
 state.latestAnswers=a.answers;
 state.results.push({score,details,date:dateKey()});delete state.attempt;save();grading=false;
 go('#eksamen/resultat');
}
function report(result){
 const score=result.score;
 page.innerHTML=`<div class="wrap sub report"><div class="intro">
   <span class="eyebrow">Prøveeksamen · ${result.date}</span>
   <h1>${score.toLocaleString(state.language+'-NO')} av 100 poeng</h1>
   <p>${score>=90?'Du har nådd øvingsmålet på 90 poeng!':tr('Opne ei oppgåve for å samanlikne svaret ditt med løysingsforslaget.','Åpne en oppgave for å sammenligne svaret ditt med løsningsforslaget.')} ${tr('Poengsummen er til eiga øving og gir ingen offisiell karakter.','Poengsummen er til egen øving og gir ingen offisiell karakter.')}</p>
   <div class="tools"><a href="#sti" class="btn primary">Til læringsstien</a><a href="#eksamen" class="btn">Ny prøve</a></div></div>
   <div class="review">${groups.map((g,i)=>{
     const list=exam.filter(t=>chapters[t.ch].group===i);
     const earned=list.reduce((n,t)=>n+(result.details[t.index]?t.points:0),0);
     return `<section class="panel"><div class="row"><h2>${g}</h2><b class="mint">${earned.toLocaleString(state.language+'-NO')} / 25</b></div>
       ${list.map(t=>{
         const ans=state.latestAnswers[t.id],right=result.details[t.index];
         return collapsible(t.title+' · '+(right?t.points.toLocaleString(state.language+'-NO'):0)+' p',
          `<p>${esc(t.question)}</p>${t.sample?'<pre>'+esc(t.sample)+'</pre>':''}
          ${box('Ditt svar',ans===undefined?tr('Ikkje svart','Ikke svart'):t.answers?t.answers[ans]:ans)}
          ${box(tr('Løysingsforslag','Løsningsforslag'),t.tests?t.solution:t.answers[t.correct])}<p>${esc(t.why||t.hint)}</p>
          <button class="btn" data-act="chapter" data-i="${t.ch}">Øv på ${chapters[t.ch].title.toLowerCase()}</button>`,right?'circle-check':'circle-x');
       }).join('')}</section>`;
   }).join('')}</div></div>`;
}
function examActions(action){
  if(action==='begin'){
    const minutes=Number($('[name=duration]:checked').value);
    state.attempt={answers:{},grades:{},deadline:minutes?Date.now()+minutes*60000:null};
    save();go('#eksamen/e0');
  }else if(action==='finish'){
    const left=tally(exam,t=>!answered(t));
    modal(tr('Levere prøva?','Levere prøven?'),`<p>${left?'Du har '+left+tr(' oppgåver utan svar. Dei gir null poeng.',' oppgaver uten svar. De gir null poeng.'):tr('Du har svart på alle oppgåvene.','Du har svart på alle oppgavene.')} ${tr('Vi sjekkar koden og viser løysingsforslaga når du leverer.','Vi sjekker koden og viser løsningsforslagene når du leverer.')}</p><div class="tools"><button class="btn" data-act="close">Gå tilbake</button><button class="btn primary" data-act="submit">${tr('Lever no','Lever nå')}</button></div>`);
  }else if(action==='submit'||action==='retry')submit();
}
render();
window.kodefjell?.checkForUpdates?.(false,state.language).catch(()=>{});
