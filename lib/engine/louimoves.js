// @ts-nocheck
// LouiMoves-weergave: overgenomen uit prototype/louimoves-prototype.html.
// Rendert met template strings in opts.root en handelt klikken af via data-a attributen.
// Opslag loopt via opts.onSave (zie lib/sync.ts).
export function mountLoui(opts){
/* kleuren */
const ACCENTS=[['#8CC8EE','Lichtblauw'],['#7FD6C2','Mint'],['#A3D67F','Groen'],['#F2C66D','Zand'],['#FF8A4C','Oranje'],['#F08AA8','Roze'],['#B49CF0','Lavendel'],['#E6E1D8','Wit']];
const DEF_ACCENT='#8CC8EE';
const app=opts.root;
const CLEAN=[];
const on=(t,ev,fn)=>{t.addEventListener(ev,fn);CLEAN.push(()=>t.removeEventListener(ev,fn))};
const every=(fn,ms)=>{const id=setInterval(fn,ms);CLEAN.push(()=>clearInterval(id))};
const DAYS=['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag'];
const DSHORT=['Ma','Di','Wo','Do','Vr','Za','Zo'];
const MONTHS=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const MSHORT=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
const pad=n=>String(n).padStart(2,'0');
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const wd=d=>(d.getDay()+6)%7;
const weekStart=d=>{const x=addDays(d,-wd(d));x.setHours(0,0,0,0);return x};
const NOW=new Date(); NOW.setHours(0,0,0,0);
const TODAY=key(NOW);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kg=w=>(Math.round(w*100)/100).toString().replace('.',',');
const fmtTime=s=>{const m=Math.floor(s/60),r=s%60;return m?`${m}:${pad(r)}`:`${r}s`};
const fmtClock=s=>`${Math.floor(s/60)}:${pad(s%60)}`;
const longDate=k=>{const d=parse(k);return `${DAYS[wd(d)]} ${d.getDate()} ${MONTHS[d.getMonth()]}`};
const shortDate=k=>{const d=parse(k);return `${d.getDate()} ${MSHORT[d.getMonth()]}`};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const hm=(h,m)=>{h+=Math.floor(m/60);m=((m%60)+60)%60;return `${pad(((h%24)+24)%24)}:${pad(m)}`};
const nowHM=()=>{const d=new Date();return hm(d.getHours(),d.getMinutes())};
const mins=(a,b)=>{const[ah,am]=a.split(':').map(Number),[bh,bm]=b.split(':').map(Number);let d=bh*60+bm-(ah*60+am);if(d<0)d+=1440;return d};
let UID=1; const uid=p=>p+(Date.now().toString(36))+(UID++);

const GROUPS={borst:'Borst',rug:'Rug',schouders:'Schouders',biceps:'Biceps',triceps:'Triceps',buik:'Buik',onderrug:'Onderrug',billen:'Billen',quads:'Bovenbenen voor',hams:'Bovenbenen achter',adductoren:'Binnenkant bovenbeen',kuiten:'Kuiten'};
const KIND={apparaat:'Apparaat',dumbbell:'Dumbbell',oefening:'Oefening',cardio:'Cardio'};
const BASE_LIB=[
 ['borstpers','Chest press','apparaat',['borst','triceps','schouders'],'reps','Stoel op stand 4'],
 ['pecdeck','Pec deck','apparaat',['borst']],
 ['schouderpers','Shoulder press','apparaat',['schouders','triceps']],
 ['latpulldown','Lat pulldown','apparaat',['rug','biceps']],
 ['roeien','Seated row','apparaat',['rug','biceps']],
 ['rugext','Back extension','apparaat',['onderrug','billen']],
 ['lowerback','Lower back machine','apparaat',['onderrug']],
 ['beenpers','Leg press','apparaat',['quads','hams','billen'],'reps','Rugleuning stand 3'],
 ['beenstrekker','Leg extension','apparaat',['quads']],
 ['beenbuiger','Leg curl','apparaat',['hams']],
 ['kuit','Calf raise','apparaat',['kuiten']],
 ['abductor','Abductor','apparaat',['billen']],
 ['adductor','Adductor','apparaat',['adductoren']],
 ['buikmachine','Ab crunch machine','apparaat',['buik']],
 ['curlmachine','Biceps curl machine','apparaat',['biceps']],
 ['tricepsmachine','Triceps extension machine','apparaat',['triceps']],
 ['kabel','Cable station','apparaat',['rug','borst','biceps','triceps']],
 ['dbbank','Dumbbell bench press','dumbbell',['borst','triceps','schouders']],
 ['dbschouder','Dumbbell shoulder press','dumbbell',['schouders','triceps']],
 ['dbcurl','Dumbbell curl','dumbbell',['biceps']],
 ['dbzij','Lateral raise','dumbbell',['schouders']],
 ['dbroei','Dumbbell row','dumbbell',['rug','biceps']],
 ['dblunge','Dumbbell lunge','dumbbell',['quads','billen']],
 ['goblet','Goblet squat','dumbbell',['quads','billen']],
 ['pushups','Push-ups','oefening',['borst','triceps','schouders']],
 ['plank','Plank','oefening',['buik'],'tijd'],
 ['crunch','Crunches','oefening',['buik']],
 ['optrek','Pull-ups','oefening',['rug','biceps']],
 ['loopband','Treadmill','cardio',['quads','kuiten']],
 ['crosstrainer','Cross trainer','cardio',['quads','billen']],
 ['hometrainer','Exercise bike','cardio',['quads']],
 ['roeitrainer','Rowing machine','cardio',['rug','quads']],
 ['trapmachine','Stair climber','cardio',['billen','quads','kuiten']],
].map(([id,name,kind,groups,mode,note])=>({id,name,kind,groups,mode:mode||'reps',note:note||'',hidden:false,rest:null,top:10}));

/* ---------- state ---------- */
let S={};
const UI={fold:{},tab:innerWidth>=900?'kalender':'dag',date:TODAY,month:TODAY.slice(0,7),ed:null,sheet:null,addQ:'',addKind:'alle',progLib:'borstpers',metric:'e1rm',period:30,freq:'week',libQ:'',libKind:'alle',showHidden:false,renaming:null,nl:null,sync:'ok',copyDate:TODAY,rest:null,bodyMetric:'kg',bodyEd:null,gtoken:'',wakeOn:false};

const L=id=>S.lib.find(l=>l.id===id)||{id,name:'Onbekend',kind:'oefening',groups:[],mode:'reps',note:'',top:10};
const getW=d=>S.workouts.find(w=>w.date===d);
const ensureW=d=>{let w=getW(d);if(!w){w={id:uid('w'),date:d,note:'',start:null,end:null,garmin:null,items:[]};S.workouts.push(w)}return w};
const sortedW=()=>[...S.workouts].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
const hasSets=w=>w&&w.items.some(i=>i.sets.length);
const findItem=id=>{for(const w of S.workouts){const it=w.items.find(i=>i.id===id);if(it)return{w,item:it}}return null};
const isCardio=lib=>lib.kind==='cardio';
/* stand van het cardio-apparaat: [veld, label, stap, min, opmaak, standaard] */
const NOKM={trapmachine:true};
const NOKCAL={trapmachine:true,loopband:true};
const noKcal=lib=>!!NOKCAL[lib.id];
const cleanCardio=(lib,v)=>{if(noKm(lib))delete v.km;if(noKcal(lib))delete v.kcal;return v};
const noKm=lib=>!!NOKM[lib.id];
const DIALS={loopband:[['spd','km/u',.5,1,x=>kg(x),10],['inc','hoogte %',.5,0,x=>kg(x),1]],trapmachine:[['lvl','niveau',1,1,x=>x,8]]};
const dialsOf=lib=>isCardio(lib)?(DIALS[lib.id]||[]):[];
const dialDefaults=lib=>Object.fromEntries(dialsOf(lib).map(d=>[d[0],d[5]]));
const fmtDials=(lib,s)=>dialsOf(lib).filter(d=>s[d[0]]!=null).map(([f])=>f==='spd'?`${kg(s.spd)} km/u`:f==='inc'?`hoogte ${kg(s.inc)}%`:`niveau ${s.lvl}`).join(' · ');
const work=sets=>sets.filter(s=>!s.warm);
const stepW=lib=>lib.kind==='dumbbell'?2:2.5;
const restFor=lib=>isCardio(lib)?0:(lib.rest??S.settings.rest);
const metricOf=(lib,s)=>isCardio(lib)?(noKm(lib)?(s.lvl||1)*s.min:s.km):lib.mode==='tijd'?s.r:(s.w>0?s.w*(1+s.r/30):s.r);
function prevItem(libId,date){
  let best=null;
  for(const w of S.workouts){if(w.date>=date)continue;const it=w.items.find(i=>i.lib===libId&&work(i.sets).length);if(it&&(!best||w.date>best.date))best={date:w.date,item:it}}
  return best;
}
function bestBefore(libId,date){
  const lib=L(libId);let b=-Infinity;
  for(const w of S.workouts){if(w.date>=date)continue;for(const it of w.items)if(it.lib===libId)for(const s of work(it.sets))b=Math.max(b,metricOf(lib,s))}
  return b;
}
function prIndex(item,date){
  const lib=L(item.lib);const before=bestBefore(item.lib,date);if(before===-Infinity)return -1;
  let bi=-1;item.sets.forEach((s,i)=>{if(s.warm)return;if(bi<0||metricOf(lib,s)>metricOf(lib,item.sets[bi]))bi=i});
  return bi>=0&&metricOf(lib,item.sets[bi])>before+1e-9?bi:-1;
}
const T=id=>(S.tpl||[]).find(t=>t.id===id);
const tplDays=t=>t.days.length?[...t.days].sort().map(i=>DSHORT[i]).join(' · '):'';
function dayType(w){
  if(w&&w.tpl&&T(w.tpl))return T(w.tpl).name;
  if(!w)return '';const c={Push:0,Pull:0,Benen:0};
  const map={borst:'Push',schouders:'Push',triceps:'Push',rug:'Pull',biceps:'Pull',onderrug:'Pull',quads:'Benen',hams:'Benen',billen:'Benen',kuiten:'Benen',adductoren:'Benen'};
  for(const it of w.items){const lib=L(it.lib);if(isCardio(lib))continue;for(const g of lib.groups)if(map[g])c[map[g]]+=work(it.sets).length}
  const tot=c.Push+c.Pull+c.Benen;if(!tot)return w.items.length?'Cardio':'';
  const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
  return top[1]/tot>=.5?top[0]:'Mix';
}
function prevStart(lib,prev){
  const ws=work(prev.item.sets);if(!ws.length)return defaultsFor(lib);
  if(isCardio(lib)){const{warm,...last}=ws[ws.length-1];return cleanCardio(lib,{...dialDefaults(lib),...last})}
  return{w:ws[0].w,r:ws[0].r};
}
const sameV=(a,b)=>Object.keys(b).every(k=>k==='warm'||a[k]===b[k]);
function suggestion(lib,prev){
  const ws=work(prev.item.sets);const last=ws[ws.length-1],first=ws[0];
  if(isCardio(lib)&&noKm(lib)){const{km,...rest}=last;const lv=last.lvl||dialDefaults(lib).lvl;return{v:cleanCardio(lib,{...dialDefaults(lib),...rest,lvl:lv+1}),text:`vorige keer ${last.min} min op niveau ${lv}. Probeer niveau ${lv+1} in dezelfde tijd.`}}
  if(isCardio(lib)){const v=cleanCardio(lib,{...dialDefaults(lib),...last,km:Math.round((last.km+.25)*100)/100});const st=fmtDials(lib,last);return{v,text:`vorige keer ${last.min} min en ${kg(last.km)} km${st?` (${st})`:''}. Probeer ${kg(last.km+.25)} km in dezelfde tijd.`}}
  if(lib.mode==='tijd')return{v:{w:first.w,r:first.r+5},text:`vorige keer ${fmtTime(first.r)}. Probeer ${fmtTime(first.r+5)}.`};
  if(first.w===0&&lib.kind==='oefening')return{v:{w:0,r:first.r+1},text:`vorige keer ${first.r} reps. Probeer er één meer.`};
  const top=lib.top||10;
  if(ws.every(s=>s.r>=top)){const nw=Math.round((first.w+stepW(lib))*100)/100;return{v:{w:nw,r:top-2},text:`vorige keer haalde je bij elke set ${top} reps. Ga naar ${kg(nw)} kg en begin weer bij ${top-2}.`}}
  return{v:{w:first.w,r:Math.min(top,first.r+1)},text:`blijf op ${kg(first.w)} kg. Haal je bij elke set ${top} reps, dan gaat het gewicht omhoog.`};
}

/* ---------- voorbeelddata ---------- */
const PLAN={
 push:[['borstpers',40,1.1],['schouderpers',25,.6],['dbzij',6,.16],['tricepsmachine',25,.55],['pushups',0,0]],
 pull:[['latpulldown',45,.9],['roeien',40,.8],['dbcurl',10,.2],['rugext',20,.5],['plank',0,0]],
 benen:[['beenpers',80,2.2],['beenstrekker',35,.7],['beenbuiger',30,.6],['kuit',40,.8],['buikmachine',25,.5]],
};
const roundTo=(v,s)=>Math.round(v/s)*s;
function obPlan(){
  const days=[...S.settings.remind.days].sort((a,b)=>a-b);const ts=S.tpl.filter(t=>['t-push','t-pull','t-benen'].includes(t.id));
  if(!days.length||!ts.length)return[];return days.map((d,i)=>[ts[i%ts.length],d]);
}
function starterSettings(){return{accent:DEF_ACCENT,wake:true,rest:90,remind:{on:false,days:[0,2,4],time:'18:00',weekly:true},garmin:{connected:false,hr:true,cardio:true,last:''}}}
function starter(){
  S={lib:BASE_LIB.map(l=>({...l,groups:[...l.groups]})),workouts:[],goal:3,body:[],paused:[],settings:starterSettings(),
     tpl:[{id:'t-push',name:'Push day',days:[],items:PLAN.push.map(x=>x[0])},{id:'t-pull',name:'Pull day',days:[],items:PLAN.pull.map(x=>x[0])},{id:'t-benen',name:'Leg day',days:[],items:PLAN.benen.map(x=>x[0])}]};
  S.lib.find(l=>l.id==='kabel').hidden=true;
}
const hexRgb=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(h||'');if(!m)return null;const n=parseInt(m[1],16);return[n>>16&255,n>>8&255,n&255]};
const lum=([r,g,b])=>{const f=c=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
function applyTheme(){
  const hex=(S.settings&&S.settings.accent)||DEF_ACCENT;const rgb=hexRgb(hex)||hexRgb(DEF_ACCENT);const st=document.documentElement.style;if(!st||!st.setProperty)return;
  const [r,g,b]=rgb;const light=lum(rgb)>.18;
  st.setProperty('--accent',hex);st.setProperty('--accent-soft',`rgba(${r},${g},${b},.13)`);st.setProperty('--accent-line',`rgba(${r},${g},${b},.42)`);
  st.setProperty('--accent-ink',light?`rgb(${Math.round(r*.1)},${Math.round(g*.1)},${Math.round(b*.1)})`:'#FFFFFF');
}
let ADDED=false;
function load(){
  const d=opts.initial;
  if(d&&Array.isArray(d.lib)&&d.lib.length&&d.settings){
    S=d;if(!Array.isArray(S.tpl))S.tpl=[];if(!Array.isArray(S.body))S.body=[];if(!Array.isArray(S.paused))S.paused=[];if(!Array.isArray(S.workouts))S.workouts=[];
    for(const b of BASE_LIB)if(!S.lib.some(l=>l.id===b.id)){const i=S.lib.findIndex(l=>l.id==='rugext');const n={...b,groups:[...b.groups]};if(i>=0)S.lib.splice(i+1,0,n);else S.lib.push(n);ADDED=true}
    S.settings={...starterSettings(),...S.settings};S.settings.remind={...starterSettings().remind,...(S.settings.remind||{})};S.settings.garmin={...starterSettings().garmin,...(S.settings.garmin||{})};
    const t=getW(TODAY);if(t&&t.items.length)selectItem(t.items[t.items.length-1].id);return false;
  }
  starter();return true;
}
function save(){try{opts.onSave&&opts.onSave(S)}catch(e){console.error(e)}}
function mutate(){
  const fresh=achCheck();save();
  if(fresh.length&&UI.sheet!=='summary')setTimeout(()=>toast(fresh.length===1?`Prestatie behaald: ${fresh[0].name}`:`${fresh.length} prestaties behaald`,()=>{UI.sheet='ach';render()},'Bekijk'),0);
}
function setSync(s){UI.sync=s;paintSync()}
const SYNC_L=({ok:'Opgeslagen',saving:'Opslaan…',pending:'Opslaan…',offline:'Offline, lokaal bewaard'});
function paintSync(){document.querySelectorAll('.sync').forEach(el=>{el.classList.toggle('pending',UI.sync==='saving'||UI.sync==='pending');el.classList.toggle('offline',UI.sync==='offline');el.lastChild.textContent=SYNC_L[UI.sync]||''})}

/* toast met ongedaan maken */
const toastEl=document.getElementById('toast');let toastT,UNDO=null;
function toast(msg,undo,label){
  UNDO=undo||null;toastEl.innerHTML=`<span>${esc(msg)}</span>${undo?`<button data-a="undo">${label||'Ongedaan maken'}</button>`:''}`;
  toastEl.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{toastEl.hidden=true;UNDO=null},undo?5000:2800);
}


const BODY={kg:{tab:'Gewicht',name:'Gewicht',unit:'kg',short:'',step:.1,def:80},waist:{tab:'Buik',name:'Buikomtrek',unit:'cm',short:'buik',step:.5,def:90},thigh:{tab:'Bovenbeen',name:'Bovenbeenomtrek',unit:'cm',short:'bovenbeen',step:.5,def:58}};
/* ---------- prestaties ---------- */
const TIERC=['#C98B5A','#C9D1D9','#F2C66D','#8CC8EE','#B49CF0','#FF8A4C'];
const TIERN=['Brons','Zilver','Goud','Platina','Diamant','Legende'];
const fmtBig=n=>n>=1000000?`${kg(Math.round(n/100000)/10)} miljoen kg`:n>=10000?`${Math.round(n/1000)} ton`:n>=1000?`${kg(Math.round(n/100)/10)} ton`:`${Math.round(n)} kg`;
const ACH_FAM=[
  {id:'trainingen',name:'Trainingen',ic:'D',unit:n=>`${n} ${n===1?'training':'trainingen'}`,tiers:[1,10,25,50,100,250],names:['Eerste stap','Op gang','Vaste klant','Halve eeuw','Honderdklapper','Sportschoolmeubel']},
  {id:'reeks',name:'Weekdoel op rij',ic:'R',unit:n=>`${n} weken op rij`,tiers:[2,4,8,12,26,52],names:['Ritme','Een maand lang','Twee maanden','Een kwartaal','Half jaar','Heel jaar']},
  {id:'records',name:'Records',ic:'PR',unit:n=>`${n} ${n===1?'record':'records'}`,tiers:[1,10,25,50,100],names:['Eerste record','Recordjager','Sterker en sterker','Recordmachine','Onstuitbaar']},
  {id:'volume',name:'Totaal getild',ic:'KG',unit:n=>`${fmtBig(n)} getild`,tiers:[1000,10000,50000,100000,250000,1000000],names:['Eerste ton','Tien ton','Vijftig ton','Honderd ton','Kwart miljoen','Miljoenentiller']},
  {id:'sets',name:'Sets gelogd',ic:'S',unit:n=>`${n} sets`,tiers:[50,250,500,1000,2500],names:['Opwarmer','Doorzetter','Vijfhonderd','Duizendpoot','Setkoning']},
  {id:'cardio',name:'Cardio',ic:'C',unit:n=>`${n} min cardio`,tiers:[60,300,600,1500,3000],names:['Eerste uur','Vijf uur','Tien uur','Vijfentwintig uur','Vijftig uur']},
  {id:'schema',name:'Schema gevolgd',ic:'SC',unit:n=>`${n}× met schema`,tiers:[1,10,25,50],names:['Met plan','Planmatig','Trouw aan het plan','Schemakampioen']},
];
const ACH_ONE=[
  {id:'vroeg',name:'Vroege vogel',desc:'Een training gestart voor 8:00',ic:'7'},
  {id:'laat',name:'Avondmens',desc:'Een training gestart na 21:00',ic:'21'},
  {id:'allround',name:'Allrounder',desc:'Borst, rug, schouders, armen, benen en buik in één week',ic:'A'},
  {id:'comeback',name:'Comeback',desc:'Weer getraind na meer dan twee weken pauze',ic:'↻'},
  {id:'volleweek',name:'Boven verwachting',desc:'In één week meer getraind dan je weekdoel',ic:'+'},
  {id:'meten',name:'Meetlint',desc:'Vijf keer je gewicht of buikomtrek bijgehouden',ic:'M'},
];
function achStats(){
  const ws=sortedW().filter(hasSets);const st={trainingen:ws.length,records:0,volume:0,sets:0,cardio:0,schema:0,one:{}};
  const wk={};let prev=null;
  for(const w of ws){
    if(w.tpl)st.schema++;
    const h=w.start?Number(w.start.split(':')[0]):null;if(h!=null&&h<8)st.one.vroeg=true;if(h!=null&&h>=21)st.one.laat=true;
    if(prev&&(parse(w.date)-parse(prev))/864e5>14)st.one.comeback=true;prev=w.date;
    const k=key(weekStart(parse(w.date)));const g=(wk[k]??=new Set());
    for(const it of w.items){const lib=L(it.lib);const ss=work(it.sets);if(!ss.length)continue;
      if(prIndex(it,w.date)>=0)st.records++;
      if(isCardio(lib)){st.cardio+=ss.reduce((a,x)=>a+(x.min||0),0);continue}
      st.sets+=ss.length;for(const x of ss)if(x.w>0&&lib.mode!=='tijd')st.volume+=x.w*x.r;
      for(const gr of lib.groups)g.add(gr);}
  }
  const wc=weekCounts();
  for(const k in wk){const g=wk[k];const has=a=>a.some(x=>g.has(x));if(has(['borst'])&&has(['rug','onderrug'])&&has(['schouders'])&&has(['biceps','triceps'])&&has(['quads','hams','billen'])&&has(['buik']))st.one.allround=true;if((wc[k]||0)>S.goal)st.one.volleweek=true}
  if(S.body.length>=5)st.one.meten=true;
  st.reeks=bestStreak(wc);
  return st;
}
function bestStreak(wc){
  const ks=Object.keys(wc).sort();if(!ks.length)return 0;let ws=parse(ks[0]);const end=weekStart(NOW);let best=0,cur=0;
  for(let g=0;g<1100&&ws<=end;g++){const k=key(ws);if(!S.paused.includes(k)){if((wc[k]||0)>=S.goal){cur++;best=Math.max(best,cur)}else if(k!==key(end))cur=0}ws=addDays(ws,7)}
  return best;
}
function achList(){
  const st=achStats();const out=[];
  for(const f of ACH_FAM){const v=Math.round(st[f.id]);f.tiers.forEach((t,i)=>out.push({id:`${f.id}-${t}`,fam:f,tier:i,name:f.names[i],desc:f.unit(t),ic:f.ic,goal:t,val:v,done:v>=t}))}
  for(const a of ACH_ONE)out.push({id:a.id,one:true,name:a.name,desc:a.desc,ic:a.ic,goal:1,val:st.one[a.id]?1:0,done:!!st.one[a.id]});
  return out;
}
function medal(a,size=52){
  const c=a.done?(a.one?'var(--accent)':TIERC[a.tier]):'var(--line)';const ink=a.done?'#0B1218':'var(--faint)';
  return `<svg class="medal${a.done?'':' locked'}" viewBox="0 0 52 52" width="${size}" height="${size}" aria-hidden="true"><path d="M17 2h7l3 12h-8zM35 2h-7l-3 12h8z" fill="${a.done?c:'var(--raised)'}" opacity=".7"/><circle cx="26" cy="31" r="18" fill="${c}"/><circle cx="26" cy="31" r="14" fill="none" stroke="${ink}" stroke-opacity=".25" stroke-width="1.5"/><text x="26" y="31" text-anchor="middle" dominant-baseline="central" font-family="var(--display)" font-weight="700" font-size="${String(a.ic).length>1?13:17}" fill="${ink}">${esc(a.ic)}</text></svg>`;
}
function achNext(list){
  const next=[];for(const f of ACH_FAM){const n=list.find(a=>a.fam===f&&!a.done);if(n){const prevT=n.tier?f.tiers[n.tier-1]:0;next.push({...n,pct:Math.max(0,Math.min(1,(n.val-prevT)/(n.goal-prevT)))})}}
  return next.sort((a,b)=>b.pct-a.pct);
}
function achCheck(){
  const list=achList();const got=list.filter(a=>a.done).map(a=>a.id);const seen=S.settings.ach;
  if(!Array.isArray(seen)){S.settings.ach=got;return[]}
  const fresh=list.filter(a=>a.done&&!seen.includes(a.id));
  if(fresh.length){S.settings.ach=[...seen,...fresh.map(a=>a.id)];UI.achNew=[...(UI.achNew||[]),...fresh.map(a=>a.id)]}
  return fresh;
}
/* rustklok */
const restEl=document.getElementById('restbar');let restT=null;
function startRest(sec,label){
  return; // rustklok uitgezet: de app is alleen om te loggen wat je deed
  if(!sec)return;UI.rest={end:Date.now()+sec*1000,total:sec,label,done:false};
  clearInterval(restT);restT=setInterval(paintRest,250);paintRest();
}
function paintRest(){
  const r=UI.rest;if(!r){restEl.hidden=true;clearInterval(restT);return}
  const left=Math.max(0,Math.ceil((r.end-Date.now())/1000));
  if(left===0&&!r.done){r.done=true;try{navigator.vibrate&&navigator.vibrate([250,120,250])}catch(e){}setTimeout(()=>{if(UI.rest===r){UI.rest=null;paintRest()}},6000)}
  restEl.hidden=false;restEl.classList.toggle('done',left===0);
  document.getElementById('restT').textContent=fmtClock(left);
  document.getElementById('restK').textContent=left?'Rust':'Klaar voor de volgende set';
  document.getElementById('restL').textContent=r.label;
  document.getElementById('restStop').textContent=left?'Overslaan':'Sluiten';
  document.getElementById('restBar').style.width=`${(left/r.total)*100}%`;
}

/* scherm aan houden */
let wakeLock=null,wakePending=false;
function wantWake(){const w=getW(TODAY);return S.settings.wake&&(UI.tab==='dag'||UI.tab==='kalender')&&UI.date===TODAY&&w&&w.items.length&&!w.end&&document.visibilityState==='visible'}
function syncWake(){
  const want=wantWake();
  if(want&&!wakeLock&&!wakePending&&navigator.wakeLock){
    wakePending=true;
    navigator.wakeLock.request('screen').then(l=>{wakePending=false;wakeLock=l;UI.wakeOn=true;paintWake();l.addEventListener('release',()=>{wakeLock=null;UI.wakeOn=false;paintWake()})}).catch(()=>{wakePending=false;UI.wakeOn=false;paintWake()});
  }else if(!want&&wakeLock){wakeLock.release().catch(()=>{});wakeLock=null;UI.wakeOn=false}
  paintWake();
}
function paintWake(){const el=document.getElementById('wakechip');if(el)el.hidden=!(UI.wakeOn&&wantWake())}
on(document,'visibilitychange',()=>{if(document.visibilityState==='visible')syncWake()});

/* ---------- icons ---------- */
const I={
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 day:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
 lib:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
 gear:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 plus:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 trash:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
 copy:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h10"/></svg>',
 eye:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 eyeoff:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>',
 close:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 left:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
 right:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
 clock:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 link:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 info:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
 pin:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M8 3h8l-1 6 3 4H6l3-4z"/></svg>',
 check:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="c" cx="12" cy="12" r="10"/><path class="k" d="M7.5 12.5l3 3 6-6.5" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/* ---------- lichaam ---------- */
const ARMS=[['r',22,43,7.5,17,3.75],['r',70.5,43,7.5,17,3.75]];
const REG={
 front:[['schouders','e',31,36,7,6],['schouders','e',69,36,7,6],['borst','r',37,30,12.5,14,5],['borst','r',50.5,30,12.5,14,5],
  ['biceps',...ARMS[0]],['biceps',...ARMS[1]],['buik','r',40,46.5,20,28,5],['quads','r',35,86,12,40,6],['quads','r',53,86,12,40,6],
  ['adductoren','r',47.5,88,5,24,2.5],['kuiten','r',37,131,9,33,4.5],['kuiten','r',54,131,9,33,4.5]],
 back:[['schouders','e',31,36,7,6],['schouders','e',69,36,7,6],['rug','r',39,27,22,10.5,4],['rug','r',36,39,13,23,5],['rug','r',51,39,13,23,5],
  ['triceps',...ARMS[0]],['triceps',...ARMS[1]],['onderrug','r',41,63,18,12,4],['billen','r',36,76,13.5,16,6],['billen','r',50.5,76,13.5,16,6],
  ['hams','r',35,93.5,12,33,6],['hams','r',53,93.5,12,33,6],['kuiten','r',36,131,10,32,5],['kuiten','r',54,131,10,32,5]],
};
function shape(t,a,cls,title){return t==='e'?`<ellipse class="${cls}" cx="${a[0]}" cy="${a[1]}" rx="${a[2]}" ry="${a[3]}"><title>${title}</title></ellipse>`:`<rect class="${cls}" x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" rx="${a[4]}"><title>${title}</title></rect>`}
function bodySvg(view,levels){
  let s=`<svg viewBox="0 0 100 176" role="img" aria-label="Lichaam ${view==='front'?'voorkant':'achterkant'}">`;
  s+=`<circle class="base" cx="50" cy="13" r="9"/><rect class="base" x="46" y="21" width="8" height="7" rx="2"/>`;
  s+=`<rect class="base" x="19" y="62" width="7.5" height="20" rx="3.75"/><rect class="base" x="73.5" y="62" width="7.5" height="20" rx="3.75"/>`;
  s+=`<circle class="base" cx="22.5" cy="86" r="3.6"/><circle class="base" cx="77.5" cy="86" r="3.6"/>`;
  s+=`<ellipse class="base" cx="41.5" cy="169" rx="5" ry="2.8"/><ellipse class="base" cx="58.5" cy="169" rx="5" ry="2.8"/>`;
  if(view==='front')s+=`<rect class="base" x="37" y="76" width="26" height="9" rx="4"/>`;
  for(const [g,t,...a] of REG[view]){const l=levels[g]||0;s+=shape(t,a,`rg${l?' l'+l:''}`,GROUPS[g])}
  return s+'</svg>';
}
/* ---------- uitleg: animaties (zijaanzicht, kijkrichting rechts) en aanwijzingen ---------- */
const SEAT=[['l',40,30,44,84],['l',40,84,68,84]];
const SEATED={h:[52,22],s:[52,36],p:[50,80],k:[72,80],f:[74,108]};
const STAND={h:[60,16],s:[60,30],p:[60,62],k:[61,86],f:[60,110]};
const FRONT='n-s n-s2 s-e e-w s2-e2 e2-w2 n-c c-p c-p2 p-k k-f p2-k2 k2-f2';
const TWO='s-p s-e e-w s-e2 e2-w2 p-k k-f p-k2 k2-f2';
const ANIM={
 chestPress:{props:[...SEAT,['d','w']],A:{...SEATED,e:[38,46],w:[56,42]},B:{e:[68,40],w:[86,40]}},
 shoulderPress:{props:[...SEAT,['d','w']],A:{...SEATED,e:[66,42],w:[62,26]},B:{e:[58,18],w:[56,3]}},
 pulldown:{props:[['c',58,0,'w'],['l',66,76,80,76],['d','w']],A:{h:[54,26],s:[54,40],p:[52,82],k:[74,82],f:[76,108],e:[58,22],w:[58,6]},B:{e:[46,58],w:[58,42]}},
 row:{props:[['c',116,60,'w'],['l',84,76,86,98],['l',30,88,60,88],['d','w']],A:{h:[42,34],s:[42,48],p:[40,84],k:[60,72],f:[82,86],e:[60,56],w:[78,58]},B:{e:[28,62],w:[48,62]}},
 backExt:{props:[['l',52,74,68,64],['l',92,104,100,96]],A:{p:[60,66],k:[78,84],f:[96,100],s:[38,90],h:[32,99],e:[46,80],w:[40,84]},B:{s:[34,48],h:[27,41],e:[42,60],w:[36,56]}},
 legPress:{props:[['l',20,48,44,88],['r','f',4,-14,4,14],['d','w']],A:{h:[25,43],s:[31,56],p:[46,82],k:[58,56],f:[74,66],e:[40,72],w:[50,80]},B:{k:[74,66],f:[98,62]}},
 legExt:{props:[...SEAT,['d','f']],A:{...SEATED,f:[74,106],e:[56,58],w:[64,78]},B:{f:[96,80]}},
 legCurl:{props:[...SEAT,['d','f']],A:{...SEATED,f:[96,80],e:[56,58],w:[64,78]},B:{f:[66,104]}},
 calf:{segs:'s-p s-e e-w p-k k-hl hl-t',props:[['l',50,112,80,112]],A:{h:[60,16],s:[60,30],p:[60,62],k:[61,86],hl:[57,110],t:[69,110],e:[60,46],w:[61,62]},B:{h:[60,10],s:[60,24],p:[60,56],k:[61,80],hl:[60,103],e:[60,40],w:[61,56]}},
 abduct:{front:true,segs:FRONT,props:[['l',42,70,78,70],['d','k'],['d','k2']],A:{h:[60,16],n:[60,28],s:[50,30],s2:[70,30],e:[46,46],w:[46,62],e2:[74,46],w2:[74,62],c:[60,62],p:[55,66],p2:[65,66],k:[55,80],k2:[65,80],f:[55,104],f2:[65,104]},B:{k:[42,78],k2:[78,78],f:[44,104],f2:[76,104]}},
 adduct:{front:true,segs:FRONT,props:[['l',42,70,78,70],['d','k'],['d','k2']],A:{...{h:[60,16],n:[60,28],s:[50,30],s2:[70,30],e:[46,46],w:[46,62],e2:[74,46],w2:[74,62],c:[60,62],p:[55,66],p2:[65,66],k:[55,80],k2:[65,80],f:[55,104],f2:[65,104]},...{k:[42,78],k2:[78,78],f:[44,104],f2:[76,104]}},B:{k:[55,80],k2:[65,80],f:[55,104],f2:[65,104]}},
 abCrunch:{props:[...SEAT,['l',64,110,84,110]],A:{...SEATED,e:[62,34],w:[58,24]},B:{h:[72,46],s:[64,52],e:[74,52],w:[72,42]}},
 lowerBack:{props:[...SEAT,['l',64,110,84,110],['l',36,40,40,62]],A:{...SEATED,h:[70,40],s:[63,48],e:[70,58],w:[74,50]},B:{h:[46,22],s:[47,36],e:[54,46],w:[60,40]}},
 curl:{props:[['l',40,112,80,112],['d','w']],A:{...STAND,e:[61,47],w:[63,63]},B:{w:[70,34]}},
 pushdown:{props:[['c',78,0,'w'],['l',40,112,80,112]],A:{h:[62,16],s:[61,30],p:[59,62],k:[60,86],f:[59,110],e:[63,47],w:[76,38]},B:{w:[66,63]}},
 bench:{props:[['l',16,80,78,80],['l',70,80,70,110],['l',24,80,24,110],['d','w']],A:{h:[22,73],s:[32,75],p:[62,75],k:[80,70],f:[84,108],e:[24,86],w:[30,70]},B:{e:[32,59],w:[32,43]}},
 lateral:{front:true,segs:FRONT,props:[['l',40,112,80,112],['d','w'],['d','w2']],A:{h:[60,14],n:[60,26],s:[50,28],s2:[70,28],e:[47,44],w:[46,60],e2:[73,44],w2:[74,60],c:[60,60],p:[55,62],p2:[65,62],k:[54,86],k2:[66,86],f:[53,110],f2:[67,110]},B:{e:[35,31],w:[20,33],e2:[85,31],w2:[100,33]}},
 dbRow:{segs:'s-p s-e e-w s-e2 e2-w2 p-k k-f',props:[['l',14,86,44,86],['l',18,86,18,110],['l',40,86,40,110],['d','w']],A:{h:[31,52],s:[42,56],p:[72,60],k:[74,84],f:[74,110],e2:[40,71],w2:[38,85],e:[46,72],w:[48,88]},B:{e:[58,46],w:[54,62]}},
 lunge:{segs:'s-p s-e e-w p-k k-f p-k2 k2-f2',props:[['l',20,112,100,112],['d','w']],A:{...STAND,k:[62,86],f:[62,110],k2:[58,86],f2:[57,110],e:[60,46],w:[60,62]},B:{h:[58,34],s:[58,48],p:[58,80],k:[76,88],f:[80,110],k2:[48,102],f2:[30,108],e:[58,64],w:[58,80]}},
 squat:{props:[['l',30,112,90,112],['d','w']],A:{...STAND,k:[62,86],f:[62,110],e:[64,45],w:[68,36]},B:{h:[66,45],s:[62,57],p:[46,84],k:[70,84],f:[64,110],e:[68,68],w:[72,58]}},
 pushup:{props:[['l',10,108,112,108]],A:{h:[24,66],s:[32,70],p:[68,87],k:[86,95],f:[104,104],e:[32,88],w:[32,106]},B:{h:[26,92],s:[34,95],p:[70,99],k:[88,101],e:[48,98]}},
 plank:{dur:3,props:[['l',10,108,112,108]],A:{h:[24,86],s:[32,90],p:[68,95],k:[86,99],f:[104,104],e:[32,106],w:[46,106]},B:{p:[68,92],k:[86,98]}},
 crunch:{props:[['l',10,108,112,108]],A:{h:[26,102],s:[36,104],p:[64,104],k:[78,86],f:[94,106],e:[36,94],w:[28,97]},B:{h:[34,86],s:[42,93],e:[46,82],w:[37,84]}},
 pullup:{props:[['l',34,8,86,8]],A:{h:[63,28],s:[60,38],p:[60,70],k:[62,94],f:[60,116],e:[60,23],w:[60,8]},B:{h:[63,10],s:[60,22],p:[60,54],k:[62,78],f:[60,100],e:[69,17]}},
 run:{dur:.8,segs:TWO,props:[['l',16,112,104,112]],A:{h:[63,16],s:[61,30],p:[58,62],k:[72,80],f:[70,104],k2:[54,86],f2:[40,100],e:[52,44],w:[60,54],e2:[68,44],w2:[76,36]},B:{k:[54,86],f:[40,100],k2:[72,80],f2:[70,104],e:[68,44],w:[76,36],e2:[52,44],w2:[60,54]}},
 cross:{dur:1.4,segs:TWO,props:[['l',20,112,100,112],['l',80,26,72,110]],A:{h:[60,14],s:[60,28],p:[58,60],k:[66,84],f:[70,106],k2:[54,86],f2:[46,108],e:[68,40],w:[78,30],e2:[54,44],w2:[66,40]},B:{k:[54,86],f:[46,108],k2:[66,84],f2:[70,106],e:[54,44],w:[66,40],e2:[68,40],w2:[78,30]}},
 bike:{dur:1,segs:'s-p s-e e-w p-k k-f p-k2 k2-f2',props:[['l',44,64,58,64],['l',52,64,64,98],['l',64,98,82,46],['l',78,44,90,44],['o',64,98,11]],A:{h:[72,28],s:[64,38],p:[50,62],e:[74,46],w:[86,45],k:[70,66],f:[66,88],k2:[62,82],f2:[62,108]},B:{k:[62,82],f:[62,108],k2:[70,66],f2:[66,88]}},
 rower:{dur:2.2,props:[['l',16,100,104,100],['l',86,86,88,100],['c',112,74,'w']],A:{h:[72,52],s:[66,64],p:[56,94],k:[70,74],f:[86,94],e:[80,72],w:[94,74]},B:{h:[24,54],s:[32,66],p:[38,94],k:[62,90],e:[34,82],w:[46,74]}},
 stairs:{dur:1.2,segs:'s-p s-e e-w p-k k-f p-k2 k2-f2',props:[['l',40,112,96,112],['l',56,96,96,96],['l',82,40,86,112]],A:{h:[60,16],s:[60,30],p:[60,62],k:[70,78],f:[66,96],k2:[58,88],f2:[56,112],e:[70,44],w:[80,52]},B:{k:[58,88],f:[56,112],k2:[70,78],f2:[66,96]}},
};
const POSE_OF={borstpers:'chestPress',pecdeck:'chestPress',schouderpers:'shoulderPress',latpulldown:'pulldown',roeien:'row',rugext:'backExt',beenpers:'legPress',beenstrekker:'legExt',beenbuiger:'legCurl',kuit:'calf',abductor:'abduct',adductor:'adduct',buikmachine:'abCrunch',lowerback:'lowerBack',curlmachine:'curl',tricepsmachine:'pushdown',kabel:'row',dbbank:'bench',dbschouder:'shoulderPress',dbcurl:'curl',dbzij:'lateral',dbroei:'dbRow',dblunge:'lunge',goblet:'squat',pushups:'pushup',plank:'plank',crunch:'crunch',optrek:'pullup',loopband:'run',crosstrainer:'cross',hometrainer:'bike',roeitrainer:'rower',trapmachine:'stairs'};
const HOW={
 borstpers:{s:['Stel de stoel zo in dat de handgrepen op borsthoogte zitten.','Duw uit tot je armen bijna gestrekt zijn, niet op slot.','Laat in 2 tot 3 tellen rustig terugkomen.'],l:'Houd je schouders laag en tegen de rugleuning.'},
 pecdeck:{s:['Ellebogen licht gebogen, op schouderhoogte.','Breng je armen voor je borst samen en knijp kort.','Open rustig tot je een lichte rek voelt.'],l:'Ga niet verder terug dan je schouders, dat belast het gewricht.'},
 schouderpers:{s:['Grepen op schouderhoogte, rug tegen de leuning.','Duw recht omhoog tot je armen bijna gestrekt zijn.','Zak gecontroleerd terug tot kinhoogte.'],l:'Span je buik aan, geen holle rug.'},
 latpulldown:{s:['Dijen goed onder het kussen, brede greep.','Trek de stang naar je bovenborst, ellebogen naar beneden.','Laat langzaam terug tot je armen gestrekt zijn.'],l:'Niet ver achterover hangen en niet achter je nek trekken.'},
 roeien:{s:['Zit rechtop, borst vooruit.','Trek de handgrepen naar je buik, schouderbladen naar elkaar.','Strek je armen weer zonder voorover te vallen.'],l:'De beweging komt uit je rug, niet uit zwaaien.'},
 rugext:{s:['Heupen net over de rand van het kussen.','Zak met een rechte rug naar beneden.','Kom omhoog tot je lichaam één rechte lijn is.'],l:'Niet verder doorstrekken dan een rechte lijn.'},
 beenpers:{s:['Voeten op heupbreedte, midden op het plateau.','Duw weg tot je benen bijna gestrekt zijn.','Zak tot je knieën ongeveer 90 graden zijn.'],l:'Zet je knieën niet op slot en laat ze niet naar binnen vallen.'},
 beenstrekker:{s:['Knie op één lijn met het draaipunt van de machine.','Strek je benen helemaal en houd even vast.','Laat rustig zakken.'],l:'Niet met vaart omhoog zwaaien.'},
 beenbuiger:{s:['Kussen net boven je enkels, knie bij het draaipunt.','Buig je benen zo ver als je kunt.','Kom langzaam terug.'],l:'Je heupen blijven op de stoel.'},
 kuit:{s:['Voorvoeten op de rand, hielen vrij.','Kom zo hoog mogelijk op je tenen.','Zak tot je een rek in je kuiten voelt.'],l:'Rustig tempo, niet veren.'},
 abductor:{s:['Rug tegen de leuning, kussens tegen de buitenkant van je knieën.','Duw je benen zo ver mogelijk open.','Laat rustig terugkomen, zonder dat de gewichten tikken.'],l:'Beweeg niet mee met je bovenlichaam.'},
 adductor:{s:['Rug tegen de leuning, kussens tegen de binnenkant van je knieën.','Knijp je benen samen tot de kussens elkaar bijna raken.','Laat rustig open gaan, zo ver als prettig is.'],l:'Begin niet wijder dan je makkelijk kunt, de binnenkant van je been is gevoelig.'},
 lowerback:{s:['Ga rechtop zitten, kussen tegen je bovenrug, voeten plat.','Begin licht voorovergebogen en duw het kussen naar achteren met je rug.','Ga terug tot rechtop en laat rustig weer voorover komen.'],l:'Duw vanuit je onderrug, niet met je benen, en ga niet verder achterover dan rechtop.'},
 buikmachine:{s:['Handgrepen bij je hoofd, voeten onder de rol.','Krul je bovenlichaam naar voren vanuit je buik.','Kom langzaam terug omhoog.'],l:'Trek niet met je armen.'},
 curlmachine:{s:['Bovenarmen plat op het kussen.','Buig je armen tot je handen bij je schouders zijn.','Strek rustig, bijna helemaal.'],l:'Trek je schouders niet op.'},
 tricepsmachine:{s:['Ellebogen dicht langs je lichaam.','Strek je armen helemaal uit.','Laat terugkomen tot ongeveer 90 graden.'],l:'Alleen je onderarmen bewegen.'},
 kabel:{s:['Kies de hoogte van de kabel bij je oefening.','Sta stevig, buik aangespannen.','Beweeg rustig en gecontroleerd.'],l:'Zet de stand van de kabel in je vaste notitie.'},
 dbbank:{s:['Lig plat, voeten op de grond, dumbbells boven je borst.','Zak tot je ellebogen net onder de bank zijn.','Duw omhoog tot je armen bijna gestrekt zijn.'],l:'Ellebogen ongeveer 45 graden van je lichaam, niet wijd uit.'},
 dbschouder:{s:['Dumbbells op schouderhoogte, handpalmen naar voren.','Duw omhoog tot ze boven je hoofd bijna tegen elkaar komen.','Zak gecontroleerd terug.'],l:'Span je buik aan, geen holle rug.'},
 dbcurl:{s:['Ellebogen tegen je zij.','Krul de dumbbells naar je schouders.','Laat langzaam zakken.'],l:'Niet zwaaien met je rug.'},
 dbzij:{s:['Ellebogen licht gebogen, dumbbells langs je lichaam.','Hef zijwaarts tot schouderhoogte.','Laat langzaam zakken.'],l:'Niet hoger dan je schouders. Kies een licht gewicht.'},
 dbroei:{s:['Hand op de bank, rug recht en vlak.','Trek de dumbbell naar je heup, elleboog langs je lichaam.','Laat rustig zakken tot je arm gestrekt is.'],l:'Draai niet met je romp.'},
 dblunge:{s:['Stap naar voren, bovenlichaam rechtop.','Zak tot je achterste knie bijna de grond raakt.','Duw je terug via je voorste hiel.'],l:'Voorste knie boven je voet, niet naar binnen.'},
 goblet:{s:['Houd de dumbbell tegen je borst.','Zak met je billen naar achter en beneden, rug recht.','Duw omhoog via je hielen.'],l:'Knieën wijzen dezelfde kant op als je tenen.'},
 pushups:{s:['Handen iets breder dan je schouders.','Lichaam in één rechte lijn, buik aan.','Zak tot je borst bijna de grond raakt en duw terug.'],l:'Laat je heupen niet hangen. Te zwaar? Doe ze op je knieën.'},
 plank:{s:['Ellebogen onder je schouders.','Lichaam in een rechte lijn van hoofd tot hielen.','Blijf rustig doorademen.'],l:'Billen niet omhoog en niet laten zakken.'},
 crunch:{s:['Lig met gebogen knieën, handen bij je hoofd.','Krul je schouders van de grond.','Zak rustig terug.'],l:'Trek niet aan je nek.'},
 optrek:{s:['Hang aan de stang, handen op schouderbreedte.','Trek je op tot je kin boven de stang is.','Laat jezelf gecontroleerd zakken.'],l:'Lukt het nog niet? Gebruik de assisted pull-up machine of een elastiek.'},
 loopband:{s:['Begin met 3 tot 5 minuten wandelen.','Loop rechtop en kijk vooruit.','Bouw tempo of helling langzaam op.'],l:'Hang niet aan de leuningen.'},
 crosstrainer:{s:['Sta rechtop, handen op de bewegende grepen.','Duw en trek met armen en benen tegelijk.','Houd een tempo waarbij je nog kunt praten.'],l:'Houd je hielen op de pedalen.'},
 hometrainer:{s:['Zadel op heuphoogte als je ernaast staat.','Knie licht gebogen in het laagste punt.','Kies een weerstand die je 10 minuten volhoudt.'],l:'Knieën recht boven je voeten.'},
 roeitrainer:{s:['Heen: benen, dan rug, dan armen. Terug andersom.','Duw af met je benen en leun iets achterover.','Trek de handgreep naar je onderste ribben.'],l:'Begin niet met trekken van je armen.'},
 trapmachine:{s:['Sta rechtop, handen licht op de leuning.','Zet je hele voet op de trede.','Kies een rustig, gelijkmatig tempo.'],l:'Leun niet voorover op de leuning.'},
};
const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();
function animSvg(libId){
  const a=ANIM[POSE_OF[libId]];if(!a)return '';
  const A=a.A,B={...a.A,...a.B};const dur=a.dur||2.6;
  const an=(attr,x,y)=>RM||x===y?'':`<animate attributeName="${attr}" values="${x};${y};${x}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
  const ln=(p,q,pb,qb,c)=>`<line class="${c}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}">${an('x1',p[0],pb[0])}${an('y1',p[1],pb[1])}${an('x2',q[0],qb[0])}${an('y2',q[1],qb[1])}</line>`;
  let back='',fore='';
  for(const pr of a.props||[]){
    if(pr[0]==='l')back+=`<line class="prop" x1="${pr[1]}" y1="${pr[2]}" x2="${pr[3]}" y2="${pr[4]}"/>`;
    else if(pr[0]==='o')back+=`<circle class="prop-o" cx="${pr[1]}" cy="${pr[2]}" r="${pr[3]}"/>`;
    else if(pr[0]==='c'){const f=[pr[1],pr[2]];back+=ln(f,A[pr[3]],f,B[pr[3]],'cab')}
    else if(pr[0]==='r'){const P=A[pr[1]],Q=B[pr[1]];back+=ln([P[0]+pr[2],P[1]+pr[3]],[P[0]+pr[4],P[1]+pr[5]],[Q[0]+pr[2],Q[1]+pr[3]],[Q[0]+pr[4],Q[1]+pr[5]],'prop')}
    else if(pr[0]==='d'){const P=A[pr[1]],Q=B[pr[1]];fore+=`<circle class="db" cx="${P[0]}" cy="${P[1]}" r="4">${an('cx',P[0],Q[0])}${an('cy',P[1],Q[1])}</circle>`}
  }
  const segs=(a.segs||'s-p s-e e-w p-k k-f').split(' ').map(x=>x.split('-'));
  const isFar=([x,y])=>!a.front&&(x.endsWith('2')||y.endsWith('2'));
  const body=segs.filter(isFar).map(([x,y])=>ln(A[x],A[y],B[x],B[y],'bd far')).join('')+segs.filter(s=>!isFar(s)).map(([x,y])=>ln(A[x],A[y],B[x],B[y],'bd')).join('');
  const h=A.h,hb=B.h;
  return `<svg class="anim" viewBox="0 0 120 120" role="img" aria-label="Uitvoering ${esc(L(libId).name)}">${back}${body}<circle class="hd" cx="${h[0]}" cy="${h[1]}" r="6.5">${an('cx',h[0],hb[0])}${an('cy',h[1],hb[1])}</circle>${fore}</svg>`;
}

const bodyPair=lv=>`<div class="figs"><div class="fig">${bodySvg('front',lv)}<span>Voor</span></div><div class="fig">${bodySvg('back',lv)}<span>Achter</span></div></div>`;

/* ---------- formatting ---------- */
function fmtSet(lib,s){
  if(isCardio(lib)){const st=fmtDials(lib,s);return `${s.min} min${noKm(lib)||s.km==null?'':` · ${kg(s.km)} km`}${s.kcal&&!noKcal(lib)?` · ${s.kcal} kcal`:''}${st?` · ${st}`:''}`}
  if(lib.mode==='tijd')return (s.w>0?`${kg(s.w)} kg · `:'')+fmtTime(s.r);
  return s.w>0||lib.kind!=='oefening'?`${kg(s.w)} kg × ${s.r}`:`${s.r} reps`;
}
function fmtShort(lib,s){
  if(isCardio(lib))return noKm(lib)?`${s.min}′${s.lvl?` niv ${s.lvl}`:''}`:`${s.min}′ ${kg(s.km)} km`;
  if(lib.mode==='tijd')return fmtTime(s.r);
  return s.w>0?`${kg(s.w)}×${s.r}`:`${s.r}`;
}
function fieldsFor(lib,v){
  if(isCardio(lib))return[['min','minuten',1,1,x=>x],...(noKm(lib)?[]:[['km','km',.25,0,kg]]),...(noKcal(lib)?[]:[['kcal','kcal',10,0,x=>x]]),...dialsOf(lib)];
  const wl=v.w===0&&lib.kind==='oefening'?'eigen gewicht':lib.kind==='dumbbell'?'kg per stuk':'kg';
  return[['w',wl,stepW(lib),0,kg],lib.mode==='tijd'?['r','tijd',5,5,fmtTime]:['r','reps',1,1,x=>x]];
}

/* ---------- render ---------- */
function render(){
  applyTheme();
  const act=document.activeElement;const fid=act&&act.id;let sel=null;
  try{if(act&&'selectionStart' in act)sel=[act.selectionStart,act.selectionEnd]}catch(e){}
  app.innerHTML=shell();
  if(fid){const el=document.getElementById(fid);if(el&&el!==document.body&&el.tagName!=='SELECT'&&el.type!=='date'){el.focus({preventScroll:true});try{if(sel&&sel[0]!=null)el.setSelectionRange(sel[0],sel[1])}catch(e){}}}
  syncWake();
}
const syncChip=()=>`<span class="sync${UI.sync==='saving'||UI.sync==='pending'?' pending':''}${UI.sync==='offline'?' offline':''}"><i></i>${SYNC_L[UI.sync]||''}</span>`;
function shell(){
  const t=UI.tab;const train=t==='dag'||t==='kalender';
  const nav=(v,label,ic,on)=>`<button class="nav${on?' on':''}" data-a="tab" data-v="${v}">${ic}${label}</button>`;
  const tb=(v,label,ic)=>`<button class="${t===v?'on':''}" data-a="tab" data-v="${v}">${ic}${label}</button>`;
  const view=train?trainView():t==='overzicht'?overView():t==='bibliotheek'?libView():settingsView();
  return `<div class="shell">
  <aside class="sidebar">
    <div class="logo">Loui<b>Moves</b></div>
    ${nav('kalender','Training',I.cal,train)}${nav('overzicht','Overzicht',I.chart,t==='overzicht')}${nav('bibliotheek','Bibliotheek',I.lib,t==='bibliotheek')}${nav('instellingen','Instellingen',I.gear,t==='instellingen')}
    <div class="side-foot">${syncChip()}</div>
  </aside>
  <header class="topbar"><div class="logo">Loui<b>Moves</b></div><div class="spacer"></div>${syncChip()}<button class="avatar${t==='instellingen'?' on':''}" data-a="tab" data-v="instellingen" aria-label="Instellingen">${I.gear}</button></header>
  <main class="view">${view}</main>
  <nav class="tabbar">${tb('dag','Vandaag',I.day)}${tb('kalender','Kalender',I.cal)}${tb('overzicht','Overzicht',I.chart)}${tb('bibliotheek','Bibliotheek',I.lib)}</nav>
  ${sheet()}
  </div>`;
}

/* kalender */
function trainView(){return `<div class="train" data-show="${UI.tab}"><section class="cal-panel">${calendar()}</section><section class="day-panel">${dayView()}</section></div>`}
function calendar(){
  const [y,m]=UI.month.split('-').map(Number);const first=new Date(y,m-1,1);const off=wd(first);const n=new Date(y,m,0).getDate();
  let cells=DSHORT.map(d=>`<div class="wd">${d}</div>`).join('');
  for(let i=0;i<off;i++)cells+='<div></div>';
  let count=0;
  for(let d=1;d<=n;d++){
    const k=`${y}-${pad(m)}-${pad(d)}`;const w=getW(k);const has=hasSets(w);if(has)count++;
    const paused=!has&&S.paused.includes(key(weekStart(parse(k))));
    const cls=['day',has?'has':'',paused?'paused':'',k===TODAY?'today':'',k===UI.date?'sel':'',k>TODAY?'future':''].join(' ');
    cells+=`<button class="${cls}" data-a="date" data-d="${k}" aria-label="${longDate(k)}${has?', training':paused?', pauzeweek':''}">${d}<i></i></button>`;
  }
  const recent=sortedW().filter(hasSets).reverse().slice(0,4);
  return `<div class="cal-head"><h2>${cap(MONTHS[m-1])} <span>${y}</span></h2><div class="cal-nav"><button class="icon-btn" data-a="month" data-d="-1" aria-label="Vorige maand">${I.left}</button><button class="icon-btn" data-a="month" data-d="1" aria-label="Volgende maand">${I.right}</button></div></div>
  <div class="cal-grid">${cells}</div>
  <div class="cal-foot"><p><b class="num">${count}</b> trainingen in ${MONTHS[m-1]}</p><button class="outline" data-a="today">Vandaag</button></div>
  <div class="recent-list"><p class="eyebrow" style="color:var(--faint)">Laatste trainingen</p>${recent.map(w=>{const d=parse(w.date);return `<button class="recent" data-a="date" data-d="${w.date}"><span class="d">${d.getDate()}<small>${MSHORT[d.getMonth()]}</small></span><span class="t"><b>${dayType(w)||'Training'}</b>${w.start&&w.end?` <span style="display:inline;color:var(--faint)">· ${mins(w.start,w.end)} min</span>`:''}<span>${w.items.map(i=>esc(L(i.lib).name)).join(', ')}</span></span></button>`}).join('')}</div>`;
}

/* dag */
function dayView(){
  const w=getW(UI.date);const isToday=UI.date===TODAY;const items=w?w.items:[];
  const type=dayType(w);
  const lv={};for(const it of items)if(work(it.sets).length)for(const g of L(it.lib).groups)lv[g]=4;
  const trained=Object.keys(GROUPS).filter(g=>lv[g]);
  let actions='';
  if(!isToday)actions+=`<button class="linkbtn" data-a="today">Naar vandaag</button>`;
  if(w&&!isToday&&items.length)actions+=`<button class="outline" data-a="copyToday">${I.copy}Kopieer naar vandaag</button><button class="linkbtn" data-a="copyOther">Andere dag</button>`;
  else if(w&&items.length)actions+=`<button class="linkbtn" data-a="copyOther">Kopieer naar andere dag</button>`;
  // status: tijd + afronden
  let status='';
  if(w&&w.start&&items.length){
    if(w.end)status=`<span class="t">${I.clock.replace('<svg','<svg style="display:inline;vertical-align:-2px"')} <b>${w.start}–${w.end}</b> · ${mins(w.start,w.end)} min</span>${isToday?`<button class="linkbtn" data-a="showSummary">Samenvatting</button><button class="linkbtn" data-a="resume">Hervatten</button>`:''}`;
    else if(isToday)status=`<span class="t">Bezig sinds <b>${w.start}</b> · <b id="elapsed">${mins(w.start,nowHM())} min</b> · <b>${items.filter(i=>i.done).length}/${items.length}</b> afgevinkt</span><span class="wake" id="wakechip" hidden>Scherm blijft aan</span><span class="spacer"></span><button class="primary sm" data-a="finish">Training afronden</button>`;
  }
  const g=S.settings.garmin;let garmin='';
  if(g.connected&&g.hr&&w&&items.length){
    garmin=w.garmin?`<div class="garmin"><span class="hr">Gem. hartslag <b>${w.garmin.hr}</b></span><span>Max <b>${w.garmin.max}</b></span><span>Verbruik <b>${w.garmin.kcal}</b> kcal</span><span class="src">Garmin</span></div>`
      :`<div class="garmin"><span>Hartslag en calorieën van je Garmin komen binnen zodra je de training afrondt.</span><span class="src">Garmin</span></div>`;
  }
  let suggest='';
  if(!items.length&&S.tpl.length){
    const dw=wd(parse(UI.date));const rec=S.tpl.filter(t=>t.days.includes(dw));const ord=[...rec,...S.tpl.filter(t=>!rec.includes(t))];
    suggest+=`<div class="suggest"><p>${rec.length?`Volgens je schema staat ${isToday?'vandaag':'deze dag'} <b>${rec.map(t=>esc(t.name)).join(' of ')}</b> gepland.`:'Kies een schema, dan staan de oefeningen meteen klaar.'}</p>
     <div class="tpl-pick">${ord.map(t=>`<button class="${rec.includes(t)?'primary':'secondary'} tpl-btn" data-a="applyTpl" data-id="${t.id}"><b>${esc(t.name)}</b><span>${t.items.length} oefeningen</span></button>`).join('')}</div></div>`;
  }
  if(!items.length){
    const last=sortedW().filter(x=>x.date<UI.date&&hasSets(x)).pop();
    if(last)suggest+=`<div class="suggest"><p>Je laatste training was <b>${dayType(last)||'een training'} op ${longDate(last.date)}</b>: ${last.items.map(i=>esc(L(i.lib).name)).join(', ')}.</p><button class="primary" data-a="copyFrom" data-d="${last.date}">Kopieer naar ${isToday?'vandaag':'deze dag'}</button></div>`;
  }
  return `<div class="day-head"><div><p class="eyebrow">${isToday?'Vandaag':UI.date<TODAY?'Eerdere training':'Vooruit plannen'}${type?` · ${type}`:''}</p><h1>${cap(longDate(UI.date))}</h1></div><div class="day-actions">${actions}</div></div>
  ${status?`<div class="status">${status}</div>`:''}
  ${garmin}
  <div class="body-card">${bodyPair(lv)}<div class="info"><p>${trained.length?'Getraind op deze dag':'Nog geen spiergroepen op deze dag'}</p><div class="chips">${trained.map(g=>`<span class="chip hot">${GROUPS[g]}</span>`).join('')||'<span class="chip">Voeg een apparaat of oefening toe</span>'}</div></div></div>
  ${suggest}
  <div class="items">${itemsHtml(w)}</div>
  <button class="add-item" data-a="openAdd">${I.plus}Apparaat of oefening</button>
  ${items.length?`<div class="day-foot">${S.tpl.length?'<button class="linkbtn" data-a="openTplPick">Schema toevoegen</button>':''}<button class="linkbtn" data-a="saveAsTpl">Opslaan als schema</button></div>`:''}
  <label class="field daynote">Notitie bij deze dag<textarea id="dayNote" data-in="dayNote" placeholder="Bijvoorbeeld: slecht geslapen, druk in de sportschool">${esc(w?w.note:'')}</textarea></label>`;
}
function itemsHtml(w){
  if(!w)return '';let out='',i=0;const its=w.items;
  while(i<its.length){
    const it=its[i];
    if(it.ss){let j=i;const grp=[];while(j<its.length&&its[j].ss===it.ss){grp.push(its[j]);j++}
      if(grp.length>1){out+=`<div class="superset"><p class="ss-label">Superset · om en om</p>${grp.map(x=>itemCard(x,w)).join('')}</div>`;i=j;continue}}
    out+=itemCard(it,w);i++;
  }
  return out;
}
function itemCard(it,w){
  const lib=L(it.lib);const active=UI.ed&&UI.ed.item===it.id;const prev=prevItem(it.lib,w.date);const pri=prIndex(it,w.date);
  const prevWork=prev?work(prev.item.sets):[];let wi=0;
  const rows=it.sets.map((s,i)=>{
    let cmp='',p=null;
    if(!s.warm){p=prevWork[wi++];if(p){const a=metricOf(lib,s),b=metricOf(lib,p);cmp=a>b+1e-9?' up':a<b-1e-9?' down':''}}
    const editing=active&&UI.ed.idx===i;
    return `<li><button class="set${s.warm?' warm':''}${editing?' editing':''}" data-a="editSet" data-id="${it.id}" data-i="${i}" aria-label="${s.warm?'Opwarmset':'Set '+wi} wijzigen"><span class="n">${s.warm?'W':wi}</span><span class="v">${fmtSet(lib,s)}</span><span class="prev${cmp}">${p?fmtShort(lib,p):''}</span>${i===pri?'<span class="pr">PR</span>':'<span></span>'}</button></li>`;
  }).join('');
  const idx=w.items.indexOf(it);const next=w.items[idx+1];
  let tip='';
  if(prev&&!work(it.sets).length&&w.date>=TODAY){const sg=suggestion(lib,prev);const can=active&&!sameV(UI.ed.v,sg.v);tip=`<div class="tip"><span>Voorstel: ${sg.text}</span>${can?`<button data-a="useSugg" data-id="${it.id}">Neem over</button>`:''}</div>`}
  const foot=[];
  if(it.ss)foot.push(`<button class="linkbtn" data-a="unlink" data-id="${it.id}">Superset ontkoppelen</button>`);
  else if(next&&!isCardio(lib)&&!isCardio(L(next.lib)))foot.push(`<button class="linkbtn" data-a="link" data-id="${it.id}">Superset met ${esc(L(next.lib).name)}</button>`);
  const done=!!it.done;const folded=UI.fold[it.id]??(done&&!active);
  const foldBtn=`<button class="icon-btn fold${folded?'':' open'}" data-a="fold" data-id="${it.id}" aria-expanded="${!folded}" aria-label="${esc(lib.name)} ${folded?'uitklappen':'inklappen'}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>`;
  const head=`<header class="item-head"><button class="check${done?' on':''}" data-a="toggleDone" data-id="${it.id}" aria-pressed="${done}" aria-label="${esc(lib.name)} ${done?'niet meer afgevinkt':'afvinken'}">${I.check}</button><button class="item-title" data-a="selItem" data-id="${it.id}">`;
  if(folded){const ws=work(it.sets);return `<article class="item folded${done?' done':''}" id="it-${it.id}">${head}<span class="name">${esc(lib.name)}</span><span class="meta">${ws.length?`${ws.length} ${isCardio(lib)?'sessie':ws.length===1?'set':'sets'} · ${ws.map(s=>fmtShort(lib,s)).join(' · ')}`:(done?'Geen sets gelogd':'Nog geen sets')}</span></button>${pri>=0?'<span class="pr">PR</span>':''}${foldBtn}</header></article>`}
  return `<article class="item${active?' active':''}" id="it-${it.id}">
   ${head}<span class="name">${esc(lib.name)}</span><span class="meta">${KIND[lib.kind]} · ${lib.groups.map(g=>GROUPS[g]).join(', ')}</span></button>
   <button class="icon-btn" data-a="howto" data-id="${lib.id}" aria-label="Uitleg ${esc(lib.name)}">${I.info}</button><button class="icon-btn" data-a="delItem" data-id="${it.id}" aria-label="${esc(lib.name)} verwijderen">${I.trash}</button>${foldBtn}</header>
   ${lib.note?`<p class="libnote">${I.pin}${esc(lib.note)}</p>`:''}
   ${prev?`<p class="prevline">Vorige keer, ${shortDate(prev.date)}: ${prevWork.map(s=>fmtShort(lib,s)).join(' · ')}</p>`:''}
   ${tip}
   ${it.sets.length?`<ol class="sets">${rows}</ol>`:`<p class="noset">${prev&&prevWork.length&&!active?`Nog geen sets. Staat klaar op ${fmtSet(lib,prevStart(lib,prev))}.`:active&&prev&&prevWork.length?'Ingevuld met je eerste set van vorige keer. Pas aan als dat nodig is.':'Nog geen sets.'}</p>`}
   ${active?editor(lib,it):`<button class="ghost-btn" data-a="selItem" data-id="${it.id}">+ ${isCardio(lib)?'Sessie':'Set'}</button>`}
   ${active?`<div class="notes"><label class="field">Vaste notitie, blijft elke keer staan<input type="text" id="lnote-${it.id}" data-in="libNote" data-lib="${lib.id}" placeholder="Bijvoorbeeld: stoel stand 4, rugleuning 2" value="${esc(lib.note)}"></label><label class="field">Notitie bij deze training<input type="text" id="note-${it.id}" data-in="itemNote" data-id="${it.id}" placeholder="Bijvoorbeeld: laatste set zwaar" value="${esc(it.note)}"></label></div>`:it.note?`<p class="itemnote">${esc(it.note)}</p>`:''}
   ${foot.length?`<div class="item-foot">${foot.join('')}</div>`:''}
  </article>`;
}
function editor(lib,it){
  const e=UI.ed;const v=e.v;const fs=fieldsFor(lib,v);const cardio=isCardio(lib);
  const workN=work(it.sets).length;
  const label=e.idx!=null?(it.sets[e.idx].warm?'Opwarmset':`Set`):'';
  const opts=cardio?'':`<div class="ed-opts"><button class="chip${v.warm?' on':''}" data-a="warmToggle" aria-pressed="${!!v.warm}">Opwarmset</button></div>`;
  const addLabel=cardio?'Sessie opslaan':v.warm?'Opwarmset toevoegen':`Set ${workN+1} toevoegen`;
  return `<div class="editor${cardio?' three':''}">
   ${fs.map(([f,lab,step,min,fmt],i)=>`${cardio&&dialsOf(lib).length&&f===dialsOf(lib)[0][0]?'<div class="ed-sub">Stand van het apparaat</div>':''}<div class="stepper"><button data-a="step" data-f="${f}" data-d="-1" aria-label="${lab} omlaag">−</button><label class="val"><input class="val-in" id="ed-${f}" type="text" inputmode="${f==='r'&&lib.mode==='tijd'?'numeric':'decimal'}" autocomplete="off" enterkeyhint="done" data-in="edVal" data-f="${f}" value="${esc(fmt(v[f]??0))}" aria-label="${lab}"><span>${lab}</span></label><button data-a="step" data-f="${f}" data-d="1" aria-label="${lab} omhoog">+</button></div>`).join('')}
   ${opts}
   <div class="ed-actions">${e.idx==null?`<button class="primary" data-a="addSet">${addLabel}</button>`:`<button class="primary" data-a="saveSet">${label} opslaan</button><button class="secondary" data-a="delSet">Verwijderen</button><button class="secondary" data-a="cancelEdit">Annuleren</button>`}</div>
  </div>`;
}

/* overzicht */
function weekCounts(){const m={};for(const w of S.workouts)if(hasSets(w)){const k=key(weekStart(parse(w.date)));m[k]=(m[k]||0)+1}return m}
function streak(wc){
  let ws=weekStart(NOW);let n=0;const P=S.paused;
  if(!P.includes(key(ws))&&(wc[key(ws)]||0)>=S.goal)n=1;
  for(let guard=0;guard<520;guard++){ws=addDays(ws,-7);const k=key(ws);if(P.includes(k))continue;if((wc[k]||0)>=S.goal)n++;else break}
  return n;
}
function niceTicks(min,max,n=4){
  if(max-min<1e-9){max+=1;min=Math.max(0,min-1)}
  const raw=(max-min)/n;const p=Math.pow(10,Math.floor(Math.log10(raw)));
  const st=[1,2,2.5,5,10].map(x=>x*p).find(v=>v>=raw);
  const lo=Math.floor(min/st)*st,hi=Math.ceil(max/st)*st;const out=[];
  for(let v=lo;v<=hi+1e-9;v+=st)out.push(Math.round(v*100)/100);
  return out;
}
function barChart(data,goal){
  const W=360,H=190,pl=26,pr=8,pt=14,pb=24;const iw=W-pl-pr,ih=H-pt-pb;
  const ymax=Math.max(goal+1,...data.map(d=>d.v));const ticks=niceTicks(0,ymax,4).filter(t=>Number.isInteger(t));
  const top=ticks[ticks.length-1]||ymax;const y=v=>pt+ih-(v/top)*ih;
  const bw=iw/data.length;let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trainingen per periode">`;
  for(const t of ticks)s+=`<line class="grid-l" x1="${pl}" x2="${W-pr}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pl-6}" y="${y(t)+3}" text-anchor="end">${t}</text>`;
  data.forEach((d,i)=>{
    const x=pl+i*bw+bw*.19,w=bw*.62;
    if(d.paused){s+=`<rect class="bar-pause" x="${x}" y="${y(goal)}" width="${w}" height="${y(0)-y(goal)}" rx="3"><title>${d.title}: pauze</title></rect><text class="ax" x="${x+w/2}" y="${y(goal)-4}" text-anchor="middle">pauze</text>`}
    else{
      s+=`<rect class="${d.v>=goal?'bar-hit':'bar-miss'}${d.cur?' bar-cur':''}" x="${x}" y="${y(d.v)}" width="${w}" height="${Math.max(0,y(0)-y(d.v))}" rx="3"><title>${d.title}: ${d.v}</title></rect>`;
      if(d.v)s+=`<text class="ax-strong" x="${x+w/2}" y="${y(d.v)-4}" text-anchor="middle">${d.v}</text>`;
    }
    if(d.showLabel)s+=`<text class="ax" x="${x+w/2}" y="${H-7}" text-anchor="middle">${d.label}</text>`;
  });
  s+=`<line class="goal-l" x1="${pl}" x2="${W-pr}" y1="${y(goal)}" y2="${y(goal)}"/><text class="ax-strong" x="${W-pr}" y="${y(goal)-5}" text-anchor="end" style="fill:var(--accent)">doel ${kg(Math.round(goal*10)/10)}</text>`;
  return s+'</svg>';
}
function progressPoints(libId,metric){
  const lib=L(libId);const pts=[];
  for(const w of sortedW()){
    const it=w.items.find(i=>i.lib===libId&&work(i.sets).length);if(!it)continue;const ws=work(it.sets);
    let v;
    if(isCardio(lib)&&noKm(lib))v=metric==='heavy'?Math.max(...ws.map(s=>s.lvl||0)):metric==='e1rm'?Math.max(...ws.map(s=>metricOf(lib,s))):ws.reduce((a,s)=>a+s.min,0);
    else if(isCardio(lib))v=metric==='heavy'?Math.max(...ws.map(s=>s.km)):metric==='e1rm'?Math.max(...ws.map(s=>s.km/(s.min/60))):ws.reduce((a,s)=>a+s.min,0);
    else if(metric==='heavy')v=lib.mode==='tijd'?Math.max(...ws.map(s=>s.r)):(ws.some(s=>s.w>0)?Math.max(...ws.map(s=>s.w)):Math.max(...ws.map(s=>s.r)));
    else if(metric==='e1rm')v=Math.max(...ws.map(s=>metricOf(lib,s)));
    else v=ws.reduce((a,s)=>a+(lib.mode==='tijd'?s.r:(s.w>0?s.w*s.r:s.r)),0);
    pts.push({date:w.date,v:Math.round(v*10)/10});
  }
  let best=-Infinity;pts.forEach((p,i)=>{p.pr=i>0&&p.v>best;best=Math.max(best,p.v)});
  return pts;
}
function unitFor(lib,metric){
  if(isCardio(lib)&&noKm(lib))return metric==='heavy'?'niveau':metric==='e1rm'?'niveau × min':'min';
  if(isCardio(lib))return metric==='heavy'?'km':metric==='e1rm'?'km/u':'min';
  if(lib.mode==='tijd')return 's';
  const bw=lib.kind==='oefening'&&!S.workouts.some(w=>w.items.some(i=>i.lib===lib.id&&i.sets.some(s=>s.w>0)));
  return bw?'reps':'kg';
}
function lineChart(pts,unit,label){
  if(pts.length<2)return `<p class="muted" style="padding:30px 0;text-align:center">Nog te weinig metingen voor een lijn. Na twee keer verschijnt hier je verloop.</p>`;
  const W=360,H=200,pl=38,pr=14,pt=18,pb=26;const iw=W-pl-pr,ih=H-pt-pb;
  const t0=parse(pts[0].date).getTime(),t1=parse(pts[pts.length-1].date).getTime();
  const vs=pts.map(p=>p.v);const mn=Math.min(...vs),mx=Math.max(...vs);const padv=(mx-mn)*.08||1;
  const ticks=niceTicks(mn-padv,mx+padv,4);const lo=ticks[0],hi=ticks[ticks.length-1];
  const x=d=>pl+((parse(d).getTime()-t0)/Math.max(1,t1-t0))*iw;const y=v=>pt+ih-((v-lo)/(hi-lo||1))*ih;
  let s=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label||'Verloop')}">`;
  for(const t of ticks)s+=`<line class="grid-l" x1="${pl}" x2="${W-pr}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pl-6}" y="${y(t)+3}" text-anchor="end">${kg(t)}</text>`;
  const line=pts.map((p,i)=>`${i?'L':'M'}${x(p.date).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
  s+=`<path class="area-p" d="${line}L${x(pts[pts.length-1].date).toFixed(1)},${y(lo)}L${x(pts[0].date).toFixed(1)},${y(lo)}Z"/><path class="line-p" d="${line}"/>`;
  pts.forEach((p,i)=>{const last=i===pts.length-1;s+=`<circle class="${p.pr?'dot-pr':'dot'}" cx="${x(p.date).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${p.pr?4.2:last?4:2.6}"><title>${shortDate(p.date)}: ${kg(p.v)} ${unit}${p.pr?' (record)':''}</title></circle>`});
  const lp=pts[pts.length-1];s+=`<text class="lbl-v" x="${x(lp.date)-6}" y="${y(lp.v)-9}" text-anchor="end">${kg(lp.v)}</text>`;
  const mid=pts[Math.floor(pts.length/2)];
  for(const p of [pts[0],mid,lp])s+=`<text class="ax" x="${x(p.date)}" y="${H-7}" text-anchor="${p===pts[0]?'start':p===lp?'end':'middle'}">${shortDate(p.date)}</text>`;
  return s+'</svg>';
}
function muscleSets(fromKey){
  const cnt={};Object.keys(GROUPS).forEach(g=>cnt[g]=0);
  for(const w of S.workouts)if(w.date>=fromKey&&w.date<=TODAY)for(const it of w.items){const lib=L(it.lib);const n=isCardio(lib)?Math.min(1,it.sets.length):work(it.sets).length;for(const g of lib.groups)cnt[g]+=n}
  return cnt;
}
function daysSince(){
  const last={};
  for(const w of S.workouts)if(w.date<=TODAY)for(const it of w.items)if(work(it.sets).length)for(const g of L(it.lib).groups)if(!last[g]||w.date>last[g])last[g]=w.date;
  const out={};for(const g in GROUPS)out[g]=last[g]?Math.round((NOW-parse(last[g]))/864e5):null;
  return out;
}
const agoTxt=d=>d==null?'nog nooit':d===0?'vandaag':d===1?'gisteren':`${d} dagen geleden`;
function achCard(){
  const list=achList();const got=list.filter(a=>a.done);const nx=achNext(list).slice(0,3);
  const recent=(S.settings.ach||[]).slice(-4).reverse().map(id=>list.find(a=>a.id===id)).filter(Boolean);
  return `<section class="card ach-card"><div class="card-head"><h2>Prestaties</h2><button class="linkbtn" data-a="achOpen">Alles bekijken</button></div>
   <div class="ach-top"><div class="ach-count"><b class="num">${got.length}</b><span>van ${list.length} behaald</span></div>
    <div class="ach-recent">${recent.length?recent.map(a=>`<span title="${esc(a.name)}">${medal(a,44)}</span>`).join(''):'<span class="muted" style="font-size:14px">Log je eerste training om je eerste prestatie te halen.</span>'}</div></div>
   ${nx.length?`<div class="ach-next"><p class="ach-sub">Bijna</p>${nx.map(a=>`<div class="ach-row">${medal(a,40)}<div class="ach-txt"><b>${esc(a.name)}</b><span>${esc(a.desc)} · nog ${a.fam.id==='volume'?fmtBig(a.goal-a.val):(a.goal-a.val)}</span><i class="ach-bar"><i style="width:${Math.round(a.pct*100)}%"></i></i></div></div>`).join('')}</div>`:''}
  </section>`;
}
function overView(){
  const wc=weekCounts();const ws=weekStart(NOW);const wsk=key(ws);const thisWeek=wc[wsk]||0;const st=streak(wc);const pausedNow=S.paused.includes(wsk);
  const mk=TODAY.slice(0,7);const monthN=S.workouts.filter(w=>w.date.startsWith(mk)&&hasSets(w)).length;
  let data;
  if(UI.freq==='week'){
    data=[];for(let i=11;i>=0;i--){const d=addDays(ws,-7*i);const k=key(d);data.push({v:wc[k]||0,paused:S.paused.includes(k)&&!(wc[k]),label:`${d.getDate()}/${d.getMonth()+1}`,title:`Week van ${shortDate(k)}`,cur:i===0,showLabel:i%2===0})}
  }else{
    data=[];for(let i=5;i>=0;i--){const d=new Date(NOW.getFullYear(),NOW.getMonth()-i,1);const p=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;data.push({v:S.workouts.filter(w=>w.date.startsWith(p)&&hasSets(w)).length,label:MSHORT[d.getMonth()],title:cap(MONTHS[d.getMonth()]),cur:i===0,showLabel:true})}
  }
  const goalLine=UI.freq==='week'?S.goal:Math.round(S.goal*4.33*10)/10;
  // progressie
  const used=S.lib.filter(l=>S.workouts.some(w=>w.items.some(i=>i.lib===l.id&&work(i.sets).length))).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  if(!used.find(l=>l.id===UI.progLib)&&used.length)UI.progLib=used[0].id;
  const plib=L(UI.progLib);const pts=progressPoints(UI.progLib,UI.metric);const unit=unitFor(plib,UI.metric);
  let sum='';
  if(pts.length){
    const best=pts.reduce((a,p)=>p.v>a.v?p:a,pts[0]);const last=pts[pts.length-1];
    const ago=pts.filter(p=>p.date<=key(addDays(NOW,-28))).pop();
    const delta=ago?Math.round((last.v-ago.v)*10)/10:null;
    sum=`<div class="prog-sum"><span>Laatste<b class="num">${kg(last.v)} ${unit}</b></span><span>Record<b class="num">${kg(best.v)} ${unit}</b>${shortDate(best.date)}</span>${delta!=null?`<span>t.o.v. 4 weken terug<b class="num ${delta>0?'up':''}">${delta>0?'+':''}${kg(delta)} ${unit}</b></span>`:''}</div>`;
  }
  const metricLabels=isCardio(plib)?{heavy:'Afstand',e1rm:'Snelheid',volume:'Tijd'}:plib.mode==='tijd'?{heavy:'Langste',e1rm:'Beste set',volume:'Totaal'}:{heavy:'Zwaarste',e1rm:'Geschat 1RM',volume:'Volume'};
  // spiergroepen
  const cnt=muscleSets(key(addDays(NOW,-(UI.period-1))));
  const f=UI.period/30;const lv={};for(const g in cnt){const c=cnt[g];lv[g]=c===0?0:c<=4*f?1:c<=10*f?2:c<=18*f?3:4}
  const maxC=Math.max(1,...Object.values(cnt));
  const ranked=Object.keys(GROUPS).sort((a,b)=>cnt[b]-cnt[a]);const half=Math.ceil(ranked.length/2);
  const li=g=>`<li class="${cnt[g]?'':'zero'}"><span>${GROUPS[g]}${cnt[g]?'':' · niet getraind'}</span><span class="c">${cnt[g]}</span><span class="bar"><i style="width:${cnt[g]/maxC*100}%"></i></span></li>`;
  // herstel
  const ds=daysSince();const rl={};for(const g in ds){const d=ds[g];rl[g]=d==null?0:d<=1?4:d<=3?3:d<=7?2:d<=14?1:0}
  const longest=Object.keys(GROUPS).sort((a,b)=>(ds[b]??999)-(ds[a]??999)).slice(0,5);
  // lichaam
  const bm=BODY[UI.bodyMetric]?UI.bodyMetric:'kg';const bd=BODY[bm];
  const bwk={};for(const b of S.body){const v=b[bm];if(v==null||v==='')continue;const k=key(weekStart(parse(b.date)));(bwk[k]??=[]).push(Number(v))}
  const bpts=Object.keys(bwk).sort().map(k=>({date:k,v:Math.round(bwk[k].reduce((a,x)=>a+x,0)/bwk[k].length*10)/10}));
  if(!UI.bodyEd)UI.bodyEd={};
  if(UI.bodyEd[bm]==null){const last=S.body.filter(b=>b[bm]!=null).sort((a,b)=>a.date<b.date?-1:1).pop();UI.bodyEd[bm]=last?Number(last[bm]):bd.def}
  const bDate=UI.bodyDate&&UI.bodyDate<=TODAY?UI.bodyDate:TODAY;const todayB=S.body.find(b=>b.date===bDate);const dLbl=bDate===TODAY?'vandaag':shortDate(bDate);
  const hist=S.body.filter(b=>b[bm]!=null&&b[bm]!=='').sort((a,b)=>a.date<b.date?1:-1);const histN=UI.bodyAll?hist.length:6;
  const firstB=bpts[0],lastP=bpts[bpts.length-1];const nWeek=bpts.length&&lastP.date===key(weekStart(NOW))?bwk[lastP.date].length:0;const bdelta=firstB&&lastP?Math.round((lastP.v-firstB.v)*10)/10:0;
  return `<div class="page-head"><div><p class="eyebrow">Overzicht</p><h1>Hoe vaak ga ik, en word ik sterker?</h1></div></div>
  <div class="tiles">
   <div class="tile"><span class="k">Deze week</span><span class="big">${thisWeek}<small>/${S.goal}</small></span><span class="s">${pausedNow?'Pauzeweek, telt niet mee':thisWeek>=S.goal?'Weekdoel gehaald':`Nog ${S.goal-thisWeek} te gaan`}</span><button class="linkbtn" data-a="pause">${pausedNow?'Pauze opheffen':'Week pauzeren (ziek, vakantie)'}</button></div>
   <div class="tile"><span class="k">Streak</span><span class="big">${st}<small> wk</small></span><span class="s">weken op rij doel gehaald, pauzeweken tellen niet mee</span></div>
   <div class="tile"><span class="k">${cap(MONTHS[NOW.getMonth()])}</span><span class="big">${monthN}</span><span class="s">trainingen deze maand</span></div>
   <div class="tile"><span class="k">Weekdoel</span><div class="goal-step"><button data-a="goal" data-d="-1" aria-label="Weekdoel lager">−</button><b class="num">${S.goal}</b><button data-a="goal" data-d="1" aria-label="Weekdoel hoger">+</button></div><span class="s">trainingen per week</span></div>
  </div>
  ${achCard()}
  <div class="ov-grid">
   <section class="card"><div class="card-head"><h2>Frequentie</h2><div class="seg"><button class="${UI.freq==='week'?'on':''}" data-a="freq" data-v="week">Per week</button><button class="${UI.freq==='maand'?'on':''}" data-a="freq" data-v="maand">Per maand</button></div></div>${barChart(data,goalLine)}</section>
   <section class="card"><div class="card-head"><h2>Progressie</h2><select id="progSel" aria-label="Kies apparaat of oefening" style="width:auto;min-width:0;max-width:100%;flex:1 1 180px">${used.map(l=>`<option value="${l.id}"${l.id===UI.progLib?' selected':''}>${esc(l.name)}</option>`).join('')}</select></div>
    <div class="seg">${['heavy','e1rm','volume'].map(m=>`<button class="${UI.metric===m?'on':''}" data-a="metric" data-v="${m}">${metricLabels[m]}</button>`).join('')}</div>
    ${lineChart(pts,unit,'Progressie '+plib.name)}${sum}
    <p class="legend"><i style="border-radius:50%;width:10px"></i>Persoonlijk record${UI.metric==='e1rm'&&!isCardio(plib)&&plib.mode!=='tijd'?' · 1RM = gewicht × (1 + reps / 30)':''} · opwarmsets tellen niet mee</p></section>
   <section class="card wide"><div class="card-head"><h2>Spiergroepen</h2><div class="seg">${[7,30,90].map(p=>`<button class="${UI.period===p?'on':''}" data-a="period" data-v="${p}">${p} dagen</button>`).join('')}</div></div>
    <div class="muscle-wrap big">${bodyPair(lv)}<ul class="mlist">${ranked.slice(0,half).map(li).join('')}</ul><ul class="mlist">${ranked.slice(half).map(li).join('')}</ul></div>
    <p class="legend">Kleur naar aantal werksets: <i style="opacity:.32"></i>weinig <i style="opacity:.76"></i><i></i>veel</p></section>
   <section class="card"><div class="card-head"><h2>Herstel</h2><span class="fine">Dagen sinds laatst getraind</span></div>
    <div class="muscle-wrap">${bodyPair(rl)}<ul class="mlist">${longest.map(g=>`<li class="${ds[g]==null||ds[g]>10?'zero':''}"><span>${GROUPS[g]}</span><span class="c">${agoTxt(ds[g])}</span></li>`).join('')}</ul></div>
    <p class="legend"><i></i>net getraind <i style="opacity:.52"></i>paar dagen <i style="background:var(--body)"></i>lang niet</p></section>
   <section class="card"><div class="card-head"><h2>Lichaam</h2><div class="seg">${Object.entries(BODY).map(([k,d])=>`<button class="${bm===k?'on':''}" data-a="bodyMetric" data-v="${k}">${d.tab}</button>`).join('')}</div></div>
    ${bpts.length?lineChart(bpts,bd.unit,bd.name+', weekgemiddelde'):`<p class="muted" style="font-size:14px">Nog geen ${bd.name.toLowerCase()} ingevuld.</p>`}
    <p class="fine">${bpts.length>1?`${bdelta>0?'+':''}${kg(bdelta)} ${bd.unit} sinds de week van ${shortDate(firstB.date)}. `:''}Meerdere metingen in een week tellen als één gemiddelde.${nWeek>1?` Deze week: ${nWeek} metingen.`:''}</p>
    <div class="body-ed">
     <div class="stepper"><button data-a="bodyStep" data-d="-1" aria-label="${bd.name} omlaag">−</button><label class="val"><input class="val-in" id="body-in" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" data-in="bodyVal" value="${esc(kg(UI.bodyEd[bm]))}" aria-label="${bd.name}"><span>${bd.unit} ${bd.short}</span></label><button data-a="bodyStep" data-d="1" aria-label="${bd.name} omhoog">+</button></div>
    </div>
    <label class="field">Datum<input type="date" id="bodyDate" value="${bDate}" max="${TODAY}"></label>
    <button class="secondary" data-a="bodySave">${todayB&&todayB[bm]!=null?`${bd.name} van ${dLbl} bijwerken (nu ${kg(todayB[bm])} ${bd.unit})`:`${bd.name} opslaan voor ${dLbl}`}</button>
    ${hist.length?`<div><p class="ach-sub">Metingen</p><ul class="b-hist">${hist.slice(0,histN).map(b=>`<li><span>${cap(longDate(b.date))}${b.date.slice(0,4)!==TODAY.slice(0,4)?' '+b.date.slice(0,4):''}</span><b>${kg(b[bm])} ${bd.unit}</b><button class="icon-btn" data-a="bodyDel" data-d="${b.date}" aria-label="Meting van ${shortDate(b.date)} verwijderen">${I.trash}</button></li>`).join('')}</ul>${hist.length>6?`<button class="linkbtn" data-a="bodyAll">${UI.bodyAll?'Minder tonen':`Alle ${hist.length} metingen`}</button>`:''}</div>`:''}
    <p class="fine">Progressiefoto's komen hier ook, alleen zichtbaar voor jou.</p></section>
  </div>`;
}

/* bibliotheek */
function libView(){
  const q=UI.libQ.trim().toLowerCase();
  const hiddenN=S.lib.filter(l=>l.hidden).length;
  const list=S.lib.filter(l=>(UI.showHidden||!l.hidden)&&(UI.libKind==='alle'||l.kind===UI.libKind)&&(!q||l.name.toLowerCase().includes(q)||l.groups.some(g=>GROUPS[g].toLowerCase().includes(q))));
  return `<div class="page-head"><div><p class="eyebrow">Bibliotheek</p><h1>Schema's en oefeningen</h1></div><button class="primary" data-a="newLib" style="display:inline-flex;align-items:center;gap:8px">${I.plus}Nieuw</button></div>
  <section class="tpl-sec"><div class="sec-head"><h2>Schema's</h2><button class="outline" data-a="newTpl">${I.plus}Nieuw schema</button></div>
   ${S.tpl.length?`<div class="tpl-grid">${S.tpl.map(t=>`<button class="tpl-card" data-a="editTpl" data-id="${t.id}"><span class="n">${esc(t.name)}</span>${t.days.length?`<span class="d">${tplDays(t)}</span>`:''}<span class="x">${t.items.map(id=>esc(L(id).name)).join(' · ')||'Nog geen oefeningen'}</span></button>`).join('')}</div>`:'<p class="muted">Nog geen schema\'s. Maak er een, of sla een training op als schema vanuit de dag.</p>'}
  </section>
  <div class="sec-head"><h2>Apparaten en oefeningen</h2></div>
  <div class="lib-tools"><input type="search" id="libQ" data-in="libQ" placeholder="Zoek op naam of spiergroep" value="${esc(UI.libQ)}">
   <div class="seg">${['alle','apparaat','dumbbell','oefening','cardio'].map(k=>`<button class="${UI.libKind===k?'on':''}" data-a="libKind" data-v="${k}">${k==='alle'?'Alles':KIND[k]}</button>`).join('')}</div></div>
  <div class="lib-row-tools" style="margin-bottom:10px"><button class="toggle${UI.showHidden?' on':''}" data-a="toggleHidden"><i></i>Verborgen tonen (${hiddenN})</button><span class="muted" style="font-size:13px">${list.length} items · tik op een naam om te hernoemen</span></div>
  <div class="lib-thead"><span>Naam</span><span>Soort</span><span>Spiergroepen</span><span></span></div>
  <div class="lib-list">${list.map(l=>`<div class="lib-row${l.hidden?' hidden-item':''}">
    <div class="lib-cell">${UI.renaming===l.id?`<input type="text" id="ren" data-id="${l.id}" value="${esc(l.name)}" aria-label="Nieuwe naam">`:`<button class="lib-name" data-a="rename" data-id="${l.id}">${esc(l.name)}${I.pen}</button>`}
    ${UI.noteEdit===l.id?`<input type="text" id="lnoteEdit" data-lib="${l.id}" value="${esc(l.note)}" placeholder="Vaste notitie, bijvoorbeeld: stoel stand 4" aria-label="Vaste notitie">`:`<button class="lib-note" data-a="editNote" data-id="${l.id}">${l.note?I.pin+esc(l.note):'+ Vaste notitie'}</button>`}</div>
    <span class="kind">${KIND[l.kind]}${l.mode==='tijd'?' · tijd':''}</span>
    <div class="chips">${l.groups.map(g=>`<span class="chip">${GROUPS[g]}</span>`).join('')}</div>
    <div class="acts"><button class="icon-btn" data-a="howto" data-id="${l.id}" aria-label="Uitleg ${esc(l.name)}">${I.info}</button><button class="icon-btn" data-a="hide" data-id="${l.id}" aria-label="${l.hidden?'Tonen':'Verbergen'}" title="${l.hidden?'Tonen':'Verbergen, mijn sportschool heeft dit niet'}">${l.hidden?I.eyeoff:I.eye}</button></div>
  </div>`).join('')||'<p class="muted">Niets gevonden.</p>'}</div>
`;
}

/* instellingen */
function settingsView(){
  const st=S.settings;const r=st.remind;const g=st.garmin;
  const tog=(a,on,label,sub)=>`<button class="toggle${on?' on':''}" data-a="${a}" aria-pressed="${on}"><i></i><span>${label}${sub?`<small style="display:block;font-size:12.5px;color:var(--muted)">${sub}</small>`:''}</span></button>`;
  const gCount=S.workouts.filter(w=>w.garmin).length;
  return `<div class="page-head"><div><p class="eyebrow">Instellingen</p><h1>Jouw LouiMoves</h1></div></div>
  <div class="set-grid">
   <section class="card set-sec"><h2>Kleur</h2>
    <p class="muted" style="font-size:14px">De accentkleur van knoppen, grafieken en de spierkaart.</p>
    <div class="swatches" role="radiogroup" aria-label="Accentkleur">${ACCENTS.map(([c,n])=>`<button style="--c:${c}" class="${st.accent.toLowerCase()===c.toLowerCase()?'on':''}" data-a="accent" data-v="${c}" role="radio" aria-checked="${st.accent.toLowerCase()===c.toLowerCase()}" aria-label="${n}" title="${n}"></button>`).join('')}</div>
    <label class="pick-own"><input type="color" id="accentPick" data-in="accent" value="${st.accent}" aria-label="Eigen kleur kiezen">Eigen kleur${ACCENTS.some(([c])=>c.toLowerCase()===st.accent.toLowerCase())?'':` · <span class="muted">${st.accent.toUpperCase()}</span>`}</label>
    <div class="theme-prev" aria-hidden="true"><span class="primary" style="display:inline-flex;align-items:center">Set toevoegen</span><span class="chip hot">Borst</span><span class="pr">PR</span><span class="outline" style="min-height:36px">Kopieer</span></div>
    ${lum(hexRgb(st.accent)||[0,0,0])<.12?'<p class="warn">Deze kleur is erg donker en slecht leesbaar op de donkere achtergrond. Kies liever een lichtere tint.</p>':''}
    ${st.accent.toLowerCase()!==DEF_ACCENT.toLowerCase()?'<button class="linkbtn" data-a="accent" data-v="'+DEF_ACCENT+'" style="justify-self:start">Terug naar standaard</button>':''}
   </section>
   <section class="card set-sec"><h2>Training</h2>
    <div class="set-row"><span>Weekdoel<small>trainingen per week</small></span><div class="mini-step"><button data-a="goal" data-d="-1" aria-label="Lager">−</button><b>${S.goal}</b><button data-a="goal" data-d="1" aria-label="Hoger">+</button></div></div>
    ${tog('wakeToggle',st.wake,'Scherm aan houden tijdens een training','Je hoeft niet te ontgrendelen tussen sets')}
   </section>
   <section class="card set-sec"><h2>Herinneringen</h2>
    ${tog('remToggle',r.on,'Melding op trainingsdagen')}
    <div class="daychips" aria-label="Trainingsdagen">${DSHORT.map((d,i)=>`<button class="${r.days.includes(i)?'on':''}" data-a="remDay" data-v="${i}" aria-pressed="${r.days.includes(i)}">${d}</button>`).join('')}</div>
    <label class="field">Tijdstip<input type="time" id="remTime" data-in="remTime" value="${r.time}" style="max-width:160px"></label>
    ${tog('remWeekly',r.weekly,'Zondag: hoe sta je ervoor met je weekdoel')}
    <p class="fine">Meldingen op je telefoon komen in een volgende versie. Je keuzes worden alvast bewaard.</p>
   </section>
   <section class="card set-sec"><h2>Garmin</h2>
    <p class="muted" style="font-size:14px">Hartslag, calorieën en cardio uit Garmin Connect ophalen komt in een volgende versie.</p>
    <div class="note-box"><b>Trainingen naar je horloge sturen</b><span>Dat kan nog niet. Garmin geeft die toegang alleen aan goedgekeurde bedrijven, en nieuwe aanvragen liggen nu stil.</span></div>
   </section>
   <section class="card set-sec"><h2>Gegevens</h2>
    <div class="set-row"><span>Exporteren<small>al je trainingen als CSV</small></span><button class="secondary" data-a="csv">Exporteer CSV</button></div>
    <div class="set-row"><span>Importeren<small>CSV uit Strong of Hevy</small></span><span class="secondary filebtn">Kies bestand<input type="file" id="importFile" accept=".csv,text/csv" aria-label="CSV importeren"></span></div>
   </section>
   <section class="card set-sec"><h2>Account</h2>
    <div class="set-row"><span>Ingelogd als<small>${esc(opts.user&&opts.user.email||'')}</small></span><button class="secondary" data-a="logout">Uitloggen</button></div>
    <div class="set-row"><span>Rondleiding<small>de introductie opnieuw doorlopen</small></span><button class="secondary" data-a="obStart">Bekijken</button></div>
    <p class="fine">Je gegevens staan in je eigen account en zijn alleen voor jou zichtbaar.</p>
   </section>
  </div>`;
}

/* sheets */
function sheet(){
  if(!UI.sheet)return '';
  const head=t=>`<div class="sheet-head"><h2>${t}</h2><button class="icon-btn" data-a="closeSheet" aria-label="Sluiten">${I.close}</button></div>`;
  let body='';
  if(UI.sheet==='add'){
    const q=UI.addQ.trim().toLowerCase();
    const lastUsed={};for(const w of S.workouts)for(const i of w.items)if(!lastUsed[i.lib]||w.date>lastUsed[i.lib])lastUsed[i.lib]=w.date;
    const list=S.lib.filter(l=>!l.hidden&&(UI.addKind==='alle'||l.kind===UI.addKind)&&(!q||l.name.toLowerCase().includes(q)||l.groups.some(g=>GROUPS[g].toLowerCase().includes(q))));
    const rec=list.filter(l=>lastUsed[l.id]).sort((a,b)=>lastUsed[b.id]<lastUsed[a.id]?-1:1);
    const rest=list.filter(l=>!lastUsed[l.id]).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
    const row=l=>`<li><button data-a="pickLib" data-id="${l.id}"><span class="name">${esc(l.name)}</span><span class="meta">${KIND[l.kind]} · ${l.groups.map(g=>GROUPS[g]).join(', ')}</span><span class="last">${lastUsed[l.id]?shortDate(lastUsed[l.id]):''}</span></button></li>`;
    body=`${head(UI.addFor==='tpl'?`Toevoegen aan ${esc(UI.te.name||'schema')}`:`Toevoegen aan ${UI.date===TODAY?'vandaag':shortDate(UI.date)}`)}
     <input type="search" id="addQ" data-in="addQ" placeholder="Zoek apparaat, oefening of spiergroep" value="${esc(UI.addQ)}">
     <div class="seg">${['alle','apparaat','dumbbell','oefening','cardio'].map(k=>`<button class="${UI.addKind===k?'on':''}" data-a="addKind" data-v="${k}">${k==='alle'?'Alles':KIND[k]}</button>`).join('')}</div>
     <ul class="pick">${rec.length?'<li class="group-l">Recent gebruikt</li>'+rec.map(row).join(''):''}${rest.length?'<li class="group-l">Overige</li>'+rest.map(row).join(''):''}${!list.length?'<li class="muted" style="padding:10px">Niets gevonden. Voeg het toe in de bibliotheek.</li>':''}</ul>`;
  }else if(UI.sheet==='tplPick'){
    const w=getW(UI.date);const have=new Set(w?w.items.map(i=>i.lib):[]);
    body=`${head('Schema toevoegen')}
     <p class="muted">Oefeningen die al op deze dag staan, worden overgeslagen.</p>
     <ul class="pick">${S.tpl.map(t=>{const n=t.items.filter(id=>!have.has(id)).length;return `<li><button data-a="applyTpl" data-id="${t.id}"><span class="name">${esc(t.name)}</span><span class="meta">${t.items.map(id=>esc(L(id).name)).join(', ')}</span><span class="last">${n?'+'+n:'staat er al'}</span></button></li>`}).join('')}</ul>
     <button class="linkbtn" data-a="manageTpl">Schema's beheren</button>`;
  }else if(UI.sheet==='tplEdit'){
    const t=UI.te;const n=t.items.length;
    body=`${head(t.id?'Schema bewerken':'Nieuw schema')}
     <label class="field">Naam<input type="text" id="tplName" data-in="tplName" placeholder="Bijvoorbeeld: Push day" value="${esc(t.name)}"></label>
     <div class="field">Vaste dagen (optioneel)<div class="daychips" aria-label="Vaste dagen">${DSHORT.map((d,i)=>`<button class="${t.days.includes(i)?'on':''}" data-a="teDay" data-v="${i}" aria-pressed="${t.days.includes(i)}">${d}</button>`).join('')}</div><span class="fine">Op deze dagen stelt de app dit schema als eerste voor.</span></div>
     <div class="field">Oefeningen, in deze volgorde
      ${n?`<ol class="te-list">${t.items.map((id,i)=>{const l=L(id);return `<li><span class="i">${i+1}</span><span class="nm">${esc(l.name)}${l.note?`<small>${esc(l.note)}</small>`:''}</span><span class="ac"><button class="icon-btn" data-a="teMove" data-i="${i}" data-d="-1" aria-label="${esc(l.name)} omhoog" ${i?'':'disabled'}>↑</button><button class="icon-btn" data-a="teMove" data-i="${i}" data-d="1" aria-label="${esc(l.name)} omlaag" ${i<n-1?'':'disabled'}>↓</button><button class="icon-btn" data-a="teDel" data-i="${i}" aria-label="${esc(l.name)} uit schema halen">${I.trash}</button></span></li>`}).join('')}</ol>`:'<p class="muted" style="font-size:14px">Nog geen oefeningen.</p>'}
      <button class="outline" data-a="teAdd" style="justify-self:start">${I.plus}Oefening toevoegen</button></div>
     <button class="primary" data-a="saveTpl">Schema opslaan</button>
     ${t.id?'<button class="secondary" data-a="delTpl">Schema verwijderen</button>':''}`;
  }else if(UI.sheet==='copy'){
    const dst=getW(UI.copyDate);
    body=`${head('Kopieer naar andere dag')}
     <p class="muted">Alle items en sets van ${longDate(UI.date)} komen over, met dezelfde gewichten.</p>
     <label class="field">Naar datum<input type="date" id="copyDate" data-in="copyDate" value="${UI.copyDate}"></label>
     ${dst&&dst.items.length?'<p class="muted" style="font-size:13px">Op die dag staat al een training. De items worden toegevoegd.</p>':''}
     <button class="primary" data-a="doCopy">Kopiëren</button>`;
  }else if(UI.sheet==='csv'){
    body=`${head('Exporteer naar CSV')}
     <p class="muted">In de echte app download je dit als bestand. In het ontwerp kun je de inhoud kopiëren.</p>
     <textarea id="csvOut" readonly style="min-height:200px;font-family:ui-monospace,Consolas,monospace;font-size:12px">${esc(toCsv())}</textarea>
     <button class="primary" data-a="copyCsv">Kopieer CSV</button>`;
  }else if(UI.sheet==='newlib'){
    const n=UI.nl;
    body=`${head('Nieuw apparaat of oefening')}
     <label class="field">Naam<input type="text" id="nlName" data-in="nlName" placeholder="Bijvoorbeeld: Hip thrust machine" value="${esc(n.name)}"></label>
     <label class="field">Vaste notitie (optioneel)<input type="text" id="nlNote" data-in="nlNote" placeholder="Bijvoorbeeld: stoel stand 4" value="${esc(n.note||'')}"></label>
     <div class="field">Soort<div class="seg">${['apparaat','dumbbell','oefening','cardio'].map(k=>`<button class="${n.kind===k?'on':''}" data-a="nlKind" data-v="${k}">${KIND[k]}</button>`).join('')}</div></div>
     ${n.kind==='oefening'?`<div class="field">Bijhouden in<div class="seg"><button class="${n.mode==='reps'?'on':''}" data-a="nlMode" data-v="reps">Reps</button><button class="${n.mode==='tijd'?'on':''}" data-a="nlMode" data-v="tijd">Tijd</button></div></div>`:''}
     ${n.kind==='cardio'?'<p class="fine">Cardio log je in minuten, kilometers en calorieën. Loopband en stair climber hebben ook een stand (snelheid en hoogte, niveau).</p>':''}
     <div class="field">Spiergroepen<div class="gpick">${Object.keys(GROUPS).map(g=>`<button class="${n.groups.includes(g)?'on':''}" data-a="nlGroup" data-v="${g}">${GROUPS[g]}</button>`).join('')}</div></div>
     <button class="primary" data-a="saveLib">Toevoegen aan bibliotheek</button>`;
  }else if(UI.sheet==='ach'){
    const list=achList();const nw=new Set(UI.achNew||[]);
    const card=a=>`<li class="${a.done?'done':''}${nw.has(a.id)?' new':''}">${medal(a,56)}<b>${esc(a.name)}</b><span>${esc(a.desc)}</span>${a.done?(a.one?'':`<em style="color:${TIERC[a.tier]}">${TIERN[a.tier]}</em>`):`<i class="ach-bar"><i style="width:${Math.round(Math.min(1,a.val/a.goal)*100)}%"></i></i>`}</li>`;
    body=`${head('Prestaties')}
     <p class="muted">${list.filter(a=>a.done).length} van ${list.length} behaald. Elke training, set en record telt mee.</p>
     ${ACH_FAM.map(f=>`<div><p class="ach-sub">${f.name}</p><ul class="ach-grid">${list.filter(a=>a.fam===f).map(card).join('')}</ul></div>`).join('')}
     <div><p class="ach-sub">Bijzonder</p><ul class="ach-grid">${list.filter(a=>a.one).map(card).join('')}</ul></div>
     <button class="primary" data-a="closeSheet">Sluiten</button>`;
    UI.achNew=[];
  }else if(UI.sheet==='summary'){
    const w=getW(TODAY);const s=summary(w);
    const wc=weekCounts();const n=wc[key(weekStart(NOW))]||0;
    const g=S.settings.garmin;
    body=`${head('Training afgerond')}
     <div class="sum-tiles"><div><span>Duur</span><b>${s.dur}<small style="font-size:18px;color:var(--faint)"> min</small></b></div><div><span>Werksets</span><b>${s.sets}</b></div><div><span>Volume</span><b>${s.volume.toLocaleString('nl-NL')}<small style="font-size:18px;color:var(--faint)"> kg</small></b></div><div><span>Records</span><b>${s.prs.length}</b></div></div>
     ${s.prs.length?`<div><h3 style="margin-bottom:4px">Nieuwe records</h3><ul class="sum-list">${s.prs.map(p=>`<li><span>${esc(p.name)}</span><b>${p.txt}</b></li>`).join('')}</ul></div>`:''}
     ${s.cardio?`<p class="muted">Cardio: ${s.cardio}</p>`:''}
     ${g.connected&&g.hr&&w.garmin?`<div class="garmin" style="margin:0"><span class="hr">Gem. hartslag <b>${w.garmin.hr}</b></span><span>Verbruik <b>${w.garmin.kcal}</b> kcal</span><span class="src">Garmin</span></div>`:''}
     ${(UI.achNew||[]).length?(()=>{const list=achList();const nw=UI.achNew.map(id=>list.find(a=>a.id===id)).filter(Boolean);return `<div><h3 style="margin-bottom:8px">Nieuwe prestaties</h3><div class="ach-won">${nw.map(a=>`<div>${medal(a,48)}<span><b>${esc(a.name)}</b>${esc(a.desc)}</span></div>`).join('')}</div></div>`})():''}
     <p style="font-size:15px">Dit was training <b>${n}</b> van je weekdoel van ${S.goal}.${n>=S.goal?' Weekdoel gehaald.':''}</p>
     <button class="primary" data-a="closeSheet">Klaar</button>`;
  }else if(UI.sheet==='onboard'){
    const st=UI.ob||0;const r=S.settings.remind;
    const dots=`<div class="ob-dots" aria-label="Stap ${st+1} van 5">${Array.from({length:5},(_,i)=>`<i class="${i===st?'on':''}"></i>`).join('')}</div>`;
    let c='';
    if(st===0)c=`<h2>Welkom bij LouiMoves</h2><p class="lead">Je logboek voor de sportschool. In vier korte stappen zetten we de app op jouw manier klaar. Alles kun je later wijzigen.</p>
      <ul class="ob-steps"><li><span class="ic">1</span><div><b>Hoe vaak je traint</b><span>Voor je weekdoel en je vaste dagen.</span></div></li><li><span class="ic">2</span><div><b>Wat je sportschool heeft</b><span>Zo zie je alleen apparaten die er echt staan.</span></div></li><li><span class="ic">3</span><div><b>Je kleur</b><span>Kies de kleur die je prettig vindt.</span></div></li></ul>`;
    else if(st===1)c=`<h2>Hoe vaak train je?</h2><p class="lead">Je weekdoel telt mee voor je reeks. Kies ook je vaste dagen, dan zetten we je schema's daar alvast op.</p>
      <div class="ob-goal"><span><b>Weekdoel</b><small style="display:block;color:var(--muted);font-size:13px">trainingen per week</small></span><div class="mini-step"><button data-a="goal" data-d="-1" aria-label="Lager">−</button><b>${S.goal}</b><button data-a="goal" data-d="1" aria-label="Hoger">+</button></div></div>
      <div class="field">Vaste trainingsdagen (optioneel)<div class="daychips" aria-label="Vaste trainingsdagen">${DSHORT.map((d,i)=>`<button class="${r.days.includes(i)?'on':''}" data-a="obDay" data-v="${i}" aria-pressed="${r.days.includes(i)}">${d}</button>`).join('')}</div>
      <span class="fine">${obPlan().length?'Schema\'s: '+obPlan().map(([t,d])=>`${esc(t.name)} op ${DAYS[d]}`).join(', ')+'.':'Geen vaste dagen: je kiest elke keer zelf een schema.'}</span></div>`;
    else if(st===2){const kinds=['apparaat','dumbbell','cardio'];
      c=`<h2>Wat heeft je sportschool?</h2><p class="lead">Tik weg wat er niet staat. Losse oefeningen zoals push-ups blijven altijd beschikbaar.</p>
      ${kinds.map(k=>`<div><p class="ob-kind">${KIND[k]}</p><div class="gpick">${S.lib.filter(l=>l.kind===k).map(l=>`<button class="${l.hidden?'':'on'}" data-a="obLib" data-id="${l.id}" aria-pressed="${!l.hidden}">${esc(l.name)}</button>`).join('')}</div></div>`).join('')}
      <p class="fine">Mist er iets? Voeg het later toe in de bibliotheek.</p>`;}
    else if(st===3)c=`<h2>Kies je kleur</h2><p class="lead">Voor knoppen, grafieken en de spierkaart.</p>
      <div class="swatches" role="radiogroup" aria-label="Accentkleur">${ACCENTS.map(([cl,n])=>`<button style="--c:${cl}" class="${S.settings.accent.toLowerCase()===cl.toLowerCase()?'on':''}" data-a="accent" data-v="${cl}" role="radio" aria-checked="${S.settings.accent.toLowerCase()===cl.toLowerCase()}" aria-label="${n}" title="${n}"></button>`).join('')}</div>
      <div class="theme-prev" aria-hidden="true"><span class="primary" style="display:inline-flex;align-items:center">Set toevoegen</span><span class="chip hot">Borst</span><span class="pr">PR</span></div>`;
    else c=`<h2>Zo log je een training</h2>
      <ul class="ob-steps"><li><span class="ic">1</span><div><b>Kies een schema of oefening</b><span>Op een lege dag staan je schema's klaar. Een oefening komt met je gewicht van vorige keer.</span></div></li>
      <li><span class="ic">2</span><div><b>Plus en min, dan opslaan</b><span>Elke volgende set begint met de waarden van je vorige set.</span></div></li>
      <li><span class="ic">3</span><div><b>Vink af en rond af</b><span>Je ziet je duur, volume en nieuwe records. Met de i-knop zie je hoe een oefening moet.</span></div></li></ul>`;
    body=`${dots}<div class="ob">${c}</div>
     <div class="ob-nav">${st?'<button class="secondary" data-a="obBack">Terug</button>':'<button class="linkbtn" data-a="obDone">Overslaan</button>'}<button class="primary" data-a="${st<4?'obNext':'obDone'}">${st===0?'Beginnen':st<4?'Volgende':'Aan de slag'}</button></div>`;
  }else if(UI.sheet==='howto'){
    const l=L(UI.howto);const h=HOW[l.id];const svg=animSvg(l.id);
    body=`${head(esc(l.name))}
     <div class="howto-anim">${svg||'<p class="muted" style="text-align:center;padding:20px 0">Voor eigen items is er geen animatie. Zet je aanwijzingen in de vaste notitie.</p>'}</div>
     <div class="chips">${l.groups.map(g=>`<span class="chip hot">${GROUPS[g]}</span>`).join('')}</div>
     ${h?`<ol class="steps">${h.s.map(x=>`<li>${x}</li>`).join('')}</ol><div class="note-box"><b>Let op</b><span>${h.l}</span></div>`:''}
     <label class="field">Vaste notitie, blijft elke keer staan<input type="text" id="howNote" data-in="libNote" data-lib="${l.id}" placeholder="Bijvoorbeeld: stoel stand 4" value="${esc(l.note)}"></label>
     <button class="primary" data-a="closeSheet">Sluiten</button>`;
  }else if(UI.sheet==='garmin'){
    body=`${head('Koppel met Garmin')}
     <ol class="steps"><li>Log in op <b>Garmin Connect</b> op internet en open je accountinstellingen.</li><li>Maak bij de <b>persoonlijke API</b> een token aan.</li><li>Plak de token hieronder.</li></ol>
     <label class="field">Garmin-token<input type="text" id="gtoken" data-in="gtoken" placeholder="Plak je token" value="${esc(UI.gtoken)}" autocomplete="off"></label>
     <button class="primary" data-a="garminConnect">Koppelen</button>
     <p class="fine">LouiMoves leest alleen: activiteiten, hartslag en calorieën. Er wordt niets naar Garmin geschreven. In het ontwerp werkt elke tekst als token.</p>`;
  }
  return `<div class="scrim" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true">${body}</div>`;
}
function summary(w){
  let sets=0,volume=0;const prs=[];const cardio=[];
  for(const it of w.items){const lib=L(it.lib);const ws=work(it.sets);
    if(isCardio(lib)){ws.forEach(s=>{const st=fmtDials(lib,s);cardio.push(`${lib.name} ${s.min} min${noKm(lib)?'':`, ${kg(s.km)} km`}${st?` (${st})`:''}`)});continue}
    sets+=ws.length;for(const s of ws)if(s.w>0&&lib.mode!=='tijd')volume+=s.w*s.r;
    const pi=prIndex(it,w.date);if(pi>=0)prs.push({name:lib.name,txt:fmtSet(lib,it.sets[pi])});}
  return{dur:w.start?mins(w.start,w.end||nowHM()):0,sets,volume:Math.round(volume),prs,cardio:cardio.join(' · ')};
}
function toCsv(){
  const rows=[['datum','start','eind','oefening','soort','set','opwarm','gewicht_kg','reps','tijd_s','minuten','afstand_km','kcal','snelheid_kmu','hoogte_pct','niveau','notitie']];
  for(const w of sortedW())for(const it of w.items){const lib=L(it.lib);it.sets.forEach((s,i)=>rows.push([w.date,w.start||'',w.end||'',lib.name,KIND[lib.kind],i+1,s.warm?'ja':'',s.w??'',lib.mode==='reps'&&!isCardio(lib)?s.r:'',lib.mode==='tijd'?s.r:'',s.min??'',s.km??'',s.kcal??'',s.spd??'',s.inc??'',s.lvl??'',i===0?it.note:'']))}
  return rows.map(r=>r.map(c=>{c=String(c??'');return /[",;\n]/.test(c)?`"${c.replace(/"/g,'""')}"`:c}).join(',')).join('\n');
}

/* login */

/* ---------- acties ---------- */
function defaultsFor(lib){return isCardio(lib)?cleanCardio(lib,{min:10,km:1.5,kcal:90,...dialDefaults(lib)}):lib.mode==='tijd'?{w:0,r:30}:lib.kind==='oefening'?{w:0,r:10}:{w:lib.kind==='dumbbell'?8:20,r:10}}
function selectItem(id){
  const f=findItem(id);if(!f)return;const{w,item}=f;const lib=L(item.lib);
  let v;
  if(item.sets.length){const ws=work(item.sets);const last=ws.length?ws[ws.length-1]:item.sets[item.sets.length-1];v={...last,warm:false};if(!ws.length&&last.warm){const p=prevItem(item.lib,w.date);v=p?prevStart(lib,p):{...defaultsFor(lib)}}}
  else{const p=prevItem(item.lib,w.date);v=p?prevStart(lib,p):{...defaultsFor(lib)}}
  delete v.warm;UI.ed={item:id,idx:null,v};
}
function copyTo(from,to){
  const src=getW(from);if(!src)return;const dst=ensureW(to);const had=dst.items.length;
  const map={};
  dst.items.push(...src.items.map(i=>{if(i.ss&&!map[i.ss])map[i.ss]=uid('s');return{id:uid('i'),lib:i.lib,note:'',ss:i.ss?map[i.ss]:null,sets:i.sets.map(s=>({...s}))}}));
  if(to===TODAY&&!dst.start)dst.start=nowHM();
  UI.date=to;UI.month=to.slice(0,7);UI.tab='dag';UI.sheet=null;
  const firstNew=dst.items[had];if(firstNew)selectItem(firstNew.id);
  mutate();render();scrollTo({top:0,behavior:'smooth'});
  toast(had?`Toegevoegd aan ${to===TODAY?'je training van vandaag':shortDate(to)}`:`Gekopieerd naar ${to===TODAY?'vandaag':shortDate(to)}. Pas aan wat anders is.`);
}
function afterSet(f){
  const lib=L(f.item.lib);if(isCardio(lib))return;
  const its=f.w.items;const i=its.indexOf(f.item);
  if(f.item.ss&&its[i+1]&&its[i+1].ss===f.item.ss){selectItem(its[i+1].id);render();toast(`Door naar ${L(its[i+1].lib).name}`);const el=document.getElementById('it-'+its[i+1].id);if(el)el.scrollIntoView({block:'center',behavior:'smooth'});return}
  if(f.item.ss&&i>0&&its[i-1].ss===f.item.ss){let s=i;while(s>0&&its[s-1].ss===f.item.ss)s--;startRest(restFor(lib),`Daarna: ${L(its[s].lib).name}`);selectItem(its[s].id);render();return}
  startRest(restFor(lib),`Na ${lib.name}`);
}
const A={
  tab:d=>{UI.tab=d.v;UI.sheet=null;if(d.v==='dag'&&UI.date===TODAY){const t=getW(TODAY);if(t&&t.items.length&&!UI.ed)selectItem(t.items[t.items.length-1].id)}render();scrollTo({top:0})},
  date:d=>{UI.date=d.d;UI.month=d.d.slice(0,7);UI.ed=null;const w=getW(d.d);if(d.d===TODAY&&w&&w.items.length)selectItem(w.items[w.items.length-1].id);if(innerWidth<900)UI.tab='dag';render();if(innerWidth<900)scrollTo({top:0})},
  today:()=>A.date({d:TODAY}),
  month:d=>{const[y,m]=UI.month.split('-').map(Number);const x=new Date(y,m-1+Number(d.d),1);UI.month=`${x.getFullYear()}-${pad(x.getMonth()+1)}`;render()},
  fold:d=>{const f=findItem(d.id);if(!f)return;const active=UI.ed&&UI.ed.item===d.id;const cur=UI.fold[d.id]??(!!f.item.done&&!active);UI.fold[d.id]=!cur;if(!cur&&active)UI.ed=null;render()},
  selItem:d=>{UI.fold[d.id]=false;if(!(UI.ed&&UI.ed.item===d.id&&UI.ed.idx==null))selectItem(d.id);render()},
  step:d=>{
    const f=findItem(UI.ed.item);const lib=L(f.item.lib);const spec=fieldsFor(lib,UI.ed.v).find(x=>x[0]===d.f);if(!spec)return;
    const[,,step,min]=spec;UI.ed.v[d.f]=Math.max(min,Math.round(((UI.ed.v[d.f]||0)+Number(d.d)*step)*100)/100);render();
  },
  warmToggle:()=>{UI.ed.v.warm=!UI.ed.v.warm;if(UI.ed.v.warm&&UI.ed.idx==null){const f=findItem(UI.ed.item);const lib=L(f.item.lib);if(UI.ed.v.w>0)UI.ed.v.w=Math.max(stepW(lib),roundTo(UI.ed.v.w*.5,stepW(lib)));if(lib.mode==='reps')UI.ed.v.r=12}render()},
  restCycle:d=>{const lib=L(d.id);const opts=[45,60,90,120,180];const cur=restFor(lib);lib.rest=opts[(opts.indexOf(cur)+1)%opts.length]||90;mutate();render()},
  addSet:()=>{
    const f=findItem(UI.ed.item);const before=prIndex(f.item,f.w.date);const v={...UI.ed.v};if(!v.warm)delete v.warm;
    f.item.sets.push(v);if(f.w.date===TODAY&&!f.w.start)f.w.start=nowHM();if(f.w.end&&f.w.date===TODAY)f.w.end=null;
    if(v.warm){const lib=L(f.item.lib);UI.ed.v={...UI.ed.v,warm:false};const p=prevItem(f.item.lib,f.w.date);if(p)UI.ed.v=prevStart(lib,p);else UI.ed.v.w=UI.ed.v.w*2}
    mutate();const after=prIndex(f.item,f.w.date);render();
    if(!v.warm&&after===f.item.sets.length-1&&after!==before)toast(`Nieuw record op ${L(f.item.lib).name}`);
    if(!v.warm)afterSet(f);
  },
  editSet:d=>{const f=findItem(d.id);const s=f.item.sets[Number(d.i)];UI.ed={item:d.id,idx:Number(d.i),v:{...s}};render()},
  saveSet:()=>{const f=findItem(UI.ed.item);const v={...UI.ed.v};if(!v.warm)delete v.warm;f.item.sets[UI.ed.idx]=v;selectItem(UI.ed.item);mutate();render()},
  delSet:()=>{
    const f=findItem(UI.ed.item);const i=UI.ed.idx;const [s]=f.item.sets.splice(i,1);selectItem(f.item.id);mutate();render();
    toast('Set verwijderd',()=>{f.item.sets.splice(i,0,s);mutate();render()});
  },
  cancelEdit:()=>{selectItem(UI.ed.item);render()},
  delItem:d=>{
    const f=findItem(d.id);const w=f.w;const i=w.items.indexOf(f.item);w.items.splice(i,1);
    let removedW=false;if(!w.items.length&&!w.note){S.workouts=S.workouts.filter(x=>x!==w);removedW=true}
    if(UI.ed&&UI.ed.item===d.id)UI.ed=null;mutate();render();
    toast(`${L(f.item.lib).name} verwijderd`,()=>{if(removedW)S.workouts.push(w);w.items.splice(i,0,f.item);mutate();render()});
  },
  undo:()=>{if(UNDO){const u=UNDO;UNDO=null;toastEl.hidden=true;u()}},
  link:d=>{const f=findItem(d.id);const its=f.w.items;const i=its.indexOf(f.item);const nx=its[i+1];if(!nx)return;const g=f.item.ss||nx.ss||uid('s');
    const old=nx.ss;if(old&&old!==g)its.forEach(x=>{if(x.ss===old)x.ss=g});f.item.ss=g;nx.ss=g;mutate();render()},
  toggleDone:d=>{
    const f=findItem(d.id);const it=f.item;it.done=!it.done;delete UI.fold[it.id];
    if(it.done&&UI.ed&&UI.ed.item===it.id){const nx=f.w.items.find(x=>!x.done);if(nx)selectItem(nx.id);else UI.ed=null}
    mutate();render();
    if(it.done){const nx=f.w.items.find(x=>!x.done);
      if(nx&&UI.ed&&UI.ed.item===nx.id){const el=document.getElementById('it-'+nx.id);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})}
      if(!nx&&f.w.date===TODAY&&!f.w.end)toast('Alles afgevinkt. Training afronden?',A.finish,'Afronden');}
  },
  unlink:d=>{const f=findItem(d.id);const g=f.item.ss;f.item.ss=null;const rest=f.w.items.filter(x=>x.ss===g);if(rest.length<2)rest.forEach(x=>x.ss=null);mutate();render()},
  finish:()=>{const w=getW(TODAY);w.end=nowHM();if(!w.start)w.start=w.end;
    if(S.settings.garmin.connected)w.garmin={hr:124+Math.floor(Math.random()*14),max:155+Math.floor(Math.random()*15),kcal:Math.max(120,mins(w.start,w.end)*6+Math.floor(Math.random()*40))};
    UI.ed=null;UI.rest=null;paintRest();UI.sheet='summary';mutate();render()},
  showSummary:()=>{UI.sheet='summary';render()},
  resume:()=>{const w=getW(TODAY);w.end=null;mutate();render()},
  openAdd:()=>{UI.sheet='add';UI.addQ='';render();if(innerWidth>=900)setTimeout(()=>{const q=document.getElementById('addQ');if(q)q.focus()},30)},
  useSugg:d=>{const f=findItem(d.id);if(!f)return;const p=prevItem(f.item.lib,f.w.date);if(!p)return;if(!UI.ed||UI.ed.item!==d.id)selectItem(d.id);UI.ed.v={...suggestion(L(f.item.lib),p).v};render()},
  accent:d=>{S.settings.accent=d.v;mutate();render()},
  obNext:()=>{UI.ob=(UI.ob||0)+1;render();const sh=document.querySelector('.sheet');if(sh)sh.scrollTop=0},
  obBack:()=>{UI.ob=Math.max(0,(UI.ob||0)-1);render()},
  obDay:d=>{const a=S.settings.remind.days;const v=Number(d.v);const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);mutate();render()},
  obLib:d=>{const l=S.lib.find(x=>x.id===d.id);if(l){l.hidden=!l.hidden;mutate();render()}},
  obDone:()=>{
    const plan=obPlan();if(plan.length){for(const t of S.tpl)if(['t-push','t-pull','t-benen'].includes(t.id))t.days=[];for(const[t,d]of plan)if(!t.days.includes(d))t.days.push(d)}
    S.settings.onboarded=true;UI.sheet=null;UI.ob=0;mutate();render();toast('Klaar. Kies hieronder een schema of voeg een oefening toe.');
  },
  obStart:()=>{UI.ob=0;UI.sheet='onboard';render()},
  achOpen:()=>{UI.sheet='ach';render()},
  closeSheet:()=>{if(UI.sheet==='summary')UI.achNew=[];if(UI.sheet==='onboard'){A.obDone();return}if(UI.addFor==='tpl'){UI.addFor=null;UI.sheet='tplEdit'}else UI.sheet=null;render()},
  applyTpl:d=>{
    const t=T(d.id);if(!t)return;const existed=!!getW(UI.date);const w=ensureW(UI.date);const have=new Set(w.items.map(i=>i.lib));
    const add=t.items.filter(id=>!have.has(id)&&S.lib.some(l=>l.id===id)).map(id=>({id:uid('i'),lib:id,note:'',ss:null,sets:[]}));
    if(!add.length){UI.sheet=null;render();toast('Alle oefeningen uit dit schema staan er al');return}
    const prevTpl=w.tpl;if(!w.items.length)w.tpl=t.id;w.items.push(...add);UI.sheet=null;selectItem(add[0].id);mutate();render();scrollTo({top:0,behavior:'smooth'});
    toast(`${t.name}: ${add.length} oefeningen klaargezet`,()=>{w.items=w.items.filter(i=>!add.includes(i));w.tpl=prevTpl;if(!existed&&!w.items.length&&!w.note)S.workouts=S.workouts.filter(x=>x!==w);UI.ed=null;mutate();render()});
  },
  openTplPick:()=>{UI.sheet='tplPick';render()},
  manageTpl:()=>{UI.sheet=null;UI.tab='bibliotheek';render();scrollTo({top:0})},
  newTpl:()=>{UI.te={id:null,name:'',days:[],items:[]};UI.sheet='tplEdit';render()},
  editTpl:d=>{const t=T(d.id);if(!t)return;UI.te={id:t.id,name:t.name,days:[...t.days],items:[...t.items]};UI.sheet='tplEdit';render()},
  saveAsTpl:()=>{const w=getW(UI.date);if(!w)return;const ty=dayType(w);UI.te={id:null,name:ty&&!['Mix','Cardio'].includes(ty)&&!w.tpl?ty+' day':'',days:[],items:[...new Set(w.items.map(i=>i.lib))]};UI.sheet='tplEdit';render()},
  teDay:d=>{const a=UI.te.days;const v=Number(d.v);const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);render()},
  teMove:d=>{const a=UI.te.items;const i=Number(d.i),j=i+Number(d.d);if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];render()},
  teDel:d=>{UI.te.items.splice(Number(d.i),1);render()},
  teAdd:()=>{UI.addFor='tpl';UI.addQ='';UI.sheet='add';render()},
  saveTpl:()=>{
    const t=UI.te;const name=t.name.trim();if(!name){toast('Geef het schema een naam');return}if(!t.items.length){toast('Voeg minstens één oefening toe');return}
    if(t.id&&T(t.id))Object.assign(T(t.id),{name,days:[...t.days],items:[...t.items]});else S.tpl.push({id:uid('t'),name,days:[...t.days],items:[...t.items]});
    UI.sheet=null;mutate();render();toast(`${name} opgeslagen`);
  },
  delTpl:()=>{const t=T(UI.te.id);if(!t)return;const i=S.tpl.indexOf(t);S.tpl.splice(i,1);UI.sheet=null;mutate();render();toast(`${t.name} verwijderd`,()=>{S.tpl.splice(i,0,t);mutate();render()})},
  addKind:d=>{UI.addKind=d.v;render()},
  pickLib:d=>{
    if(UI.addFor==='tpl'){UI.addFor=null;if(UI.te.items.includes(d.id))toast(`${L(d.id).name} staat al in dit schema`);else UI.te.items.push(d.id);UI.sheet='tplEdit';render();return}
    const w=ensureW(UI.date);const it={id:uid('i'),lib:d.id,note:'',ss:null,sets:[]};w.items.push(it);selectItem(it.id);UI.sheet=null;mutate();render();
    const el=document.getElementById('it-'+it.id);if(el)el.scrollIntoView({block:'center',behavior:'smooth'});
  },
  copyToday:()=>copyTo(UI.date,TODAY),
  copyFrom:d=>copyTo(d.d,UI.date),
  copyOther:()=>{UI.copyDate=TODAY;UI.sheet='copy';render()},
  doCopy:()=>{if(UI.copyDate)copyTo(UI.date,UI.copyDate)},
  metric:d=>{UI.metric=d.v;render()},
  period:d=>{UI.period=Number(d.v);render()},
  freq:d=>{UI.freq=d.v;render()},
  goal:d=>{S.goal=Math.min(7,Math.max(1,S.goal+Number(d.d)));mutate();render()},
  pause:()=>{const k=key(weekStart(NOW));const i=S.paused.indexOf(k);if(i<0){S.paused.push(k);toast('Deze week gepauzeerd. Je streak blijft staan.')}else{S.paused.splice(i,1);toast('Pauze opgeheven')}mutate();render()},
  bodyMetric:d=>{UI.bodyMetric=d.v;render()},
  bodyStep:d=>{const bm=BODY[UI.bodyMetric]?UI.bodyMetric:'kg';UI.bodyEd[bm]=Math.max(0,Math.round(((UI.bodyEd[bm]||0)+Number(d.d)*BODY[bm].step)*10)/10);render()},
  bodyAll:()=>{UI.bodyAll=!UI.bodyAll;render()},
  bodyDel:d=>{const bm=BODY[UI.bodyMetric]?UI.bodyMetric:'kg';const e=S.body.find(b=>b.date===d.d);if(!e)return;const old=e[bm];delete e[bm];
    const empty=!Object.keys(BODY).some(k=>e[k]!=null&&e[k]!=='');const i=S.body.indexOf(e);if(empty)S.body.splice(i,1);mutate();render();
    toast(`Meting van ${shortDate(d.d)} verwijderd`,()=>{e[bm]=old;if(empty)S.body.splice(i,0,e);mutate();render()})},
  bodySave:()=>{const bm=BODY[UI.bodyMetric]?UI.bodyMetric:'kg';const v=UI.bodyEd[bm];if(!(v>0)){toast('Vul eerst een waarde in');return}const d=UI.bodyDate&&UI.bodyDate<=TODAY?UI.bodyDate:TODAY;const e=S.body.find(b=>b.date===d);if(e)e[bm]=v;else{S.body.push({date:d,[bm]:v});S.body.sort((a,b)=>a.date<b.date?-1:1)}mutate();render();toast(`${BODY[bm].name} opgeslagen voor ${d===TODAY?'vandaag':shortDate(d)}: ${kg(v)} ${BODY[bm].unit}`)},
  libKind:d=>{UI.libKind=d.v;render()},
  toggleHidden:()=>{UI.showHidden=!UI.showHidden;render()},
  hide:d=>{const l=L(d.id);l.hidden=!l.hidden;mutate();render();toast(l.hidden?`${l.name} verborgen`:`${l.name} weer zichtbaar`)},
  rename:d=>{UI.renaming=d.id;render();const r=document.getElementById('ren');if(r){r.focus();r.select()}},
  howto:d=>{UI.howto=d.id;UI.sheet='howto';render()},
  editNote:d=>{UI.noteEdit=d.id;render();const r=document.getElementById('lnoteEdit');if(r)r.focus()},
  newLib:()=>{UI.nl={name:'',kind:'apparaat',mode:'reps',groups:[],note:''};UI.sheet='newlib';render()},
  nlKind:d=>{UI.nl.kind=d.v;if(d.v!=='oefening')UI.nl.mode='reps';render()},
  nlMode:d=>{UI.nl.mode=d.v;render()},
  nlGroup:d=>{const g=UI.nl.groups;const i=g.indexOf(d.v);i<0?g.push(d.v):g.splice(i,1);render()},
  saveLib:()=>{
    const n=UI.nl;if(!n.name.trim()){toast('Geef het een naam');return}if(!n.groups.length){toast('Kies minstens één spiergroep');return}
    S.lib.push({id:uid('l'),name:n.name.trim(),kind:n.kind,groups:[...n.groups],mode:n.mode,note:(n.note||'').trim(),hidden:false,rest:null,top:10});UI.sheet=null;mutate();render();toast(`${n.name.trim()} toegevoegd`);
  },
  restDef:d=>{const opts=[45,60,90,120,150,180];const i=Math.max(0,opts.indexOf(S.settings.rest));S.settings.rest=opts[Math.min(opts.length-1,Math.max(0,i+Number(d.d)))];mutate();render()},
  wakeToggle:()=>{S.settings.wake=!S.settings.wake;mutate();render()},
  remToggle:()=>{S.settings.remind.on=!S.settings.remind.on;mutate();render()},
  remWeekly:()=>{S.settings.remind.weekly=!S.settings.remind.weekly;mutate();render()},
  remDay:d=>{const a=S.settings.remind.days;const v=Number(d.v);const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);mutate();render()},
  garminSheet:()=>{UI.gtoken='';UI.sheet='garmin';render()},
  garminConnect:()=>{if(!UI.gtoken.trim()){toast('Plak eerst je token');return}const g=S.settings.garmin;g.connected=true;g.last=nowHM();UI.sheet=null;mutate();render();toast(`Garmin gekoppeld. ${S.workouts.filter(w=>w.garmin).length} trainingen aangevuld met hartslag.`)},
  garminOff:()=>{S.settings.garmin.connected=false;mutate();render();toast('Garmin ontkoppeld')},
  gHr:()=>{S.settings.garmin.hr=!S.settings.garmin.hr;mutate();render()},
  gCardio:()=>{S.settings.garmin.cardio=!S.settings.garmin.cardio;mutate();render()},
  csv:()=>{UI.sheet='csv';render()},
  copyCsv:()=>{const t=document.getElementById('csvOut');const v=t.value;
    const fb=()=>{t.focus();t.select();toast('Tekst geselecteerd, kopieer met Ctrl+C')};
    try{navigator.clipboard.writeText(v).then(()=>toast('CSV gekopieerd'),fb)}catch(e){fb()}},
  restAdd:()=>{if(UI.rest){UI.rest.end=Math.max(UI.rest.end,Date.now())+15000;UI.rest.total+=15;UI.rest.done=false;paintRest()}},
  restStop:()=>{UI.rest=null;paintRest()},
  logout:()=>{UI.sheet=null;opts.onSignOut&&opts.onSignOut()},
};
on(document,'click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const fn=A[el.dataset.a];if(fn){e.preventDefault();fn(el.dataset,el)}});
on(document,'input',e=>{
  const t=e.target;const k=t.dataset&&t.dataset.in;if(!k)return;
  if(k==='dayNote'){ensureW(UI.date).note=t.value;mutate()}
  else if(k==='itemNote'){const f=findItem(t.dataset.id);if(f){f.item.note=t.value;mutate()}}
  else if(k==='addQ'){UI.addQ=t.value;render()}
  else if(k==='libQ'){UI.libQ=t.value;render()}
  else if(k==='copyDate'){UI.copyDate=t.value;render()}
  else if(k==='nlName'){UI.nl.name=t.value}
  else if(k==='nlNote'){UI.nl.note=t.value}
  else if(k==='tplName'){UI.te.name=t.value}
  else if(k==='bodyVal'){const n=Number(t.value.trim().replace(',','.'));const bm=BODY[UI.bodyMetric]?UI.bodyMetric:'kg';if(t.value.trim()!==''&&Number.isFinite(n)&&n>=0){UI.bodyEd??={};UI.bodyEd[bm]=Math.round(n*10)/10}}
  else if(k==='edVal'&&UI.ed){const raw=t.value.trim();let n;
    if(/^\d+:\d{1,2}$/.test(raw)){const[m,sec]=raw.split(':').map(Number);n=m*60+sec}
    else n=Number(raw.replace(/\s|kg|s$/gi,'').replace(',','.'));
    if(raw!==''&&Number.isFinite(n)&&n>=0)UI.ed.v[t.dataset.f]=Math.round(n*100)/100}
  else if(k==='accent'){S.settings.accent=t.value;applyTheme();save()}
  else if(k==='libNote'){const l=S.lib.find(x=>x.id===t.dataset.lib);if(l){l.note=t.value;mutate()}}
  else if(k==='gtoken'){UI.gtoken=t.value}
  else if(k==='remTime'){S.settings.remind.time=t.value;mutate()}
});
on(document,'change',e=>{
  const t=e.target;
  if(t.id==='progSel'){UI.progLib=t.value;t.blur();render()}
  if(t.id==='bodyDate'){const v=t.value&&t.value<=TODAY?t.value:TODAY;UI.bodyDate=v;const bm=BODY[UI.bodyMetric]?UI.bodyMetric:'kg';const e=S.body.find(b=>b.date===v);if(e&&e[bm]!=null){UI.bodyEd??={};UI.bodyEd[bm]=Number(e[bm])}t.blur();render()}
  if(t.id==='accentPick'){S.settings.accent=t.value;mutate();render()}
  if(t.id==='importFile'&&t.files[0]){const r=new FileReader();r.onload=()=>{const n=String(r.result).split(/\r?\n/).filter(x=>x.trim()).length-1;toast(n>0?`${n} regels gevonden. Importeren komt in een volgende versie.`:'Geen regels gevonden in dit bestand.')};r.readAsText(t.files[0]);t.value=''}
  if(t.id==='fitFile'&&t.files[0]){toast(`${t.files[0].name} ontvangen. In de echte app lezen we hier hartslag en duur uit.`);t.value=''}
});
on(document,'focusin',e=>{if(e.target.classList&&e.target.classList.contains('val-in'))setTimeout(()=>{try{e.target.select()}catch(x){}},0)});
on(document,'keydown',e=>{
  if(e.target.classList&&e.target.classList.contains('val-in')&&e.key==='Enter'){e.preventDefault();e.target.blur()}
  if(e.target.id==='ren'){if(e.key==='Enter')e.target.blur();if(e.key==='Escape'){UI.renaming=null;render()}}
  if(e.target.id==='lnoteEdit'){if(e.key==='Enter')e.target.blur();if(e.key==='Escape'){UI.noteEdit=null;render()}}
  if(e.key==='Escape'&&UI.sheet&&UI.sheet!=='onboard')A.closeSheet()
});
on(document,'focusout',e=>{
  if(e.target.id==='lnoteEdit'&&UI.noteEdit){const l=S.lib.find(x=>x.id===e.target.dataset.lib);if(l){const v=e.target.value.trim();if(v!==l.note){l.note=v;mutate()}}UI.noteEdit=null;setTimeout(render,0)}
  if(e.target.id==='ren'&&UI.renaming){const l=L(e.target.dataset.id);const v=e.target.value.trim();if(v&&v!==l.name){l.name=v;mutate()}UI.renaming=null;setTimeout(render,0)}
});
every(()=>{const el=document.getElementById('elapsed');const w=getW(TODAY);if(el&&w&&w.start&&!w.end)el.textContent=`${mins(w.start,nowHM())} min`},15000);

const isNew=load();if(ADDED&&!isNew)save();if(!Array.isArray(S.settings.ach)){achCheck();if(!isNew)save()}if(isNew)save();if(!S.settings.onboarded){UI.sheet='onboard';UI.ob=0;UI.tab='dag'}render();
return{
  setSync,
  replaceState(d){opts.initial=d;load();render()},
  unmount(){CLEAN.forEach(f=>{try{f()}catch(e){}});clearInterval(restT);clearTimeout(toastT);try{wakeLock&&wakeLock.release()}catch(e){}app.innerHTML=''}
};
}
