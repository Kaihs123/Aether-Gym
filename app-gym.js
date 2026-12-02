/* AETHER Gym, as an app in the hub. Data paths are unchanged from the original page. */
AETHER.mount("<!-- ================= GYM (west of home) ================= -->\n<section class=\"hub-page app app-gym\" data-page=\"gym\" data-tint=\"hub\" id=\"app-gym\" aria-label=\"Gym\" data-off>\n  <div class=\"hub-scroll\" id=\"g-scroll\">\n    <header class=\"hub-appbar\">\n      <div class=\"hub-appid\"><i class=\"gicon\" data-tint=\"gym\" data-glyph=\"gym\" style=\"--s:40px\"><svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><g transform=\"rotate(-36 24 24)\"><rect x=\"3.5\" y=\"19\" width=\"5\" height=\"10\" rx=\"2.5\" fill=\"#fff\" fill-opacity=\".72\"/><rect x=\"9\" y=\"14\" width=\"6.6\" height=\"20\" rx=\"3.3\" fill=\"#fff\"/><rect x=\"15\" y=\"21.8\" width=\"18\" height=\"4.4\" rx=\"2.2\" fill=\"#fff\" fill-opacity=\".86\"/><rect x=\"32.4\" y=\"14\" width=\"6.6\" height=\"20\" rx=\"3.3\" fill=\"#fff\"/><rect x=\"39.5\" y=\"19\" width=\"5\" height=\"10\" rx=\"2.5\" fill=\"#fff\" fill-opacity=\".72\"/></g></svg></i><div><b>Gym</b><span class=\"chip\" id=\"g-chip\" role=\"status\">Connecting…</span></div></div>\n      <button type=\"button\" class=\"hub-search\" data-hub=\"search\" aria-label=\"Search the hub\"><i data-glyph=\"search\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"10.8\" cy=\"10.8\" r=\"6.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"m15.6 15.6 4.6 4.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg></i><span>Search</span><kbd>⌘K</kbd></button>\n    </header>\n    <nav class=\"tabs\" id=\"g-tabs\" aria-label=\"Gym sections\"></nav>\n    <div class=\"wrap\">\n      <div class=\"layout\">\n        <div class=\"left\">\n          <section class=\"hero-card\">\n            <div class=\"balance\"><div class=\"bl\"><span class=\"eyebrow\" id=\"g-eyebrow\">This week</span><strong class=\"num\" id=\"g-topTotal\">0 sessions</strong><span class=\"sub\" id=\"g-topSub\"></span></div><div class=\"wk\" id=\"g-wk\" role=\"img\" aria-label=\"Sessions this week\"></div></div>\n            <div class=\"stage-head\"><h2>Body parts</h2><p>Sets this week against your goal</p></div>\n            <section class=\"stage\" id=\"g-stage\" tabindex=\"0\" aria-label=\"Body parts. Use left and right arrow keys to switch body part.\">\n              <div class=\"ring\" id=\"g-ring\"></div>\n              <div class=\"arrows\"><button type=\"button\" id=\"g-prev\" aria-label=\"Previous body part\">‹</button><button type=\"button\" id=\"g-next\" aria-label=\"Next body part\">›</button></div>\n              <button type=\"button\" class=\"hub\" id=\"g-hub\" aria-label=\"Training overview\"><small id=\"g-hubLab\">Chest</small><strong id=\"g-hubPct\">0</strong><small id=\"g-hubSub\">of recent sets</small></button>\n            </section>\n          </section>\n          <div class=\"strip\">\n            <div><span>Streak</span><strong id=\"g-sStreak\">0 days</strong></div>\n            <div><span>Week volume</span><strong id=\"g-sVol\">0 kg</strong></div>\n            <div class=\"pos\"><span>PBs in 30 days</span><strong id=\"g-sPB\">0</strong></div>\n          </div>\n        </div>\n        <section class=\"sheet\" id=\"g-sheet\"></section>\n      </div>\n    </div>\n  </div>\n  <div class=\"rest\" id=\"g-rest\" role=\"group\" aria-label=\"Rest timer\" hidden><span class=\"rg\" aria-hidden=\"true\"></span><span class=\"rt\"><small id=\"g-restLab\">Rest</small><b id=\"g-restTime\">0:00</b></span><button type=\"button\" id=\"g-restAdd\">+30s</button><button type=\"button\" class=\"sk\" id=\"g-restSkip\">Skip</button></div>\n  <div class=\"lb\" id=\"g-lb\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Progress photo\" hidden></div>\n</section>\n");
(function(){
"use strict";
const ROOT=document.getElementById("app-gym");
/* static ids on the hub page carry a g- prefix so they never collide with other apps */
const GIDS=new Set(["chip","tabs","eyebrow","topTotal","topSub","wk","stage","ring","prev","next","hub","hubLab","hubPct","hubSub","sStreak","sVol","sPB","sheet","rest","restLab","restTime","restAdd","restSkip","lb"]);
const $=id=>document.getElementById(GIDS.has(id)?"g-"+id:id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const r1=n=>Math.round(n*10)/10;
const nf=(n,d)=>Number(n).toLocaleString("en-GB",{maximumFractionDigits:d==null?0:d});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const LS={
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(k)}catch(e){}}
};
const KEY={plan:"aethergym-plan",sess:"aethergym-sessions",photos:"aethergym-photos",theme:"aethergym-theme",cardio:"aethergym-cardio",steps:"aethergym-steps"};

/* ---------- dates (local, YYYY-MM-DD) ---------- */
const WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MOL=["January","February","March","April","May","June","July","August","September","October","November","December"];
const pad=n=>(n<10?"0":"")+n;
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parse=s=>{const p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])};
const todayS=()=>ymd(new Date());
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const diff=(a,b)=>Math.round((parse(a)-parse(b))/864e5);
const dShort=s=>{const d=parse(s);return WD[d.getDay()]+" "+d.getDate()+" "+MO[d.getMonth()]};
const dFull=s=>{const d=parse(s);return d.getDate()+" "+MO[d.getMonth()]+" "+d.getFullYear()};
const wkStart=s=>{const d=parse(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)};
const isDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(parse(s));
const agoShort=s=>{if(!s)return "—";const n=diff(todayS(),s);if(n<=0)return "Today";if(n<14)return n+"d ago";if(n<60)return Math.round(n/7)+"w ago";return Math.round(n/30)+"mo ago"};
const agoLong=s=>{if(!s)return "never";const n=diff(todayS(),s);if(n<=0)return "today";if(n===1)return "yesterday";if(n<14)return n+" days ago";if(n<60)return Math.round(n/7)+" weeks ago";return Math.round(n/30)+" months ago"};

/* ---------- catalogue ---------- */
const PARTS=[
  {key:"chest",label:"Chest",ex:[["bench","Barbell bench press"],["incdb","Incline dumbbell press"],["mpress","Machine chest press"],["wpchest","Plate-loaded chest press"],["wtachest","Total Access chest press"],["wdschest","Dual stack chest press (Animal)"],["wpec","Pec fly (multi pec/delt)"],["cfly","Cable fly"],["dips","Dips",1],["wasdip","Assisted dip",2],["push","Push-ups",1]]},
  {key:"back",label:"Back",ex:[["dead","Deadlift"],["pull","Pull-ups",1],["wassist","Assisted chin-up",2],["row","Barbell row"],["lat","Lat pulldown"],["wdspull","Dual stack front pulldown (Animal)"],["wsrow","Seated row (selectorised)"],["crow","Low pulley row"],["dbrow","One-arm dumbbell row"],["wbackext","Hyper extension"],["wcr1","Single-arm cable row"]]},
  {key:"shoulders",label:"Shoulders",ex:[["ohp","Overhead press"],["dbp","Dumbbell shoulder press"],["wpsp","Plate-loaded shoulder press"],["lat","Lateral raise"],["rear","Rear delt fly"],["wrdelt","Rear delt machine (multi pec/delt)"],["wcrd","Cable rear delt fly"],["wcl","Cable lateral raise"],["face","Face pull"],["shrug","Shrugs"]]},
  {key:"arms",label:"Arms",ex:[["bcurl","Barbell curl"],["hcurl","Hammer curl"],["icurl","Incline dumbbell curl"],["wbc","Biceps curl machine"],["pushdn","Triceps pushdown"],["skull","Skull crushers"],["ohext","Overhead triceps extension"],["wtx","Triceps extension machine"],["wcc","Cable curl"]]},
  {key:"legs",label:"Legs",ex:[["squat","Back squat"],["wlev","Leverage squat (plate)"],["whack","Hack squat (Animal plate)"],["rdl","Romanian deadlift"],["lpress","Leg press"],["lunge","Walking lunges"],["lext","Leg extension"],["lcurl","Lying leg curl"],["wadd","Hip adductor"],["wabd","Hip abductor"],["calf","Calf raise"],["wcgk","Cable glute kickback"]]},
  {key:"core",label:"Core",ex:[["cable","Cable crunch"],["hang","Hanging leg raise",1],["wheel","Ab wheel rollout",1],["decl","Decline sit-up",1],["twist","Russian twist"],["wcw","Cable woodchop"],["crunch","Crunches",1]]}
];
const partOf=k=>PARTS.find(p=>p.key===k)||PARTS[0];
const validPart=k=>PARTS.some(p=>p.key===k);
const validId=s=>typeof s==="string"&&/^[\w-]{1,60}$/.test(s);

/* ---------- state ---------- */
let unit="kg";
const DEFAULT_GROUPS=[["chest","back"],["shoulders","arms"],["core","legs"]];
const DEFAULT_HIDE={"chest-mpress":1,"r-chest-pec-deck":1,"r-shoulders-reverse-pec-deck":1,"r-back-reverse-hyperextension":1,"r-back-back-extension":1,"r-legs-hack-squat":1,"r-legs-seated-leg-curl":1,"r-legs-seated-calf-raise":1};
let PLAN={unit:"kg",custom:[],goal:10,rest:90,sched:{},uni:{},pick:{},goals:{},groups:DEFAULT_GROUPS.map(g=>g.slice()),day:{},hide:{}};
let SESS={};
let PHOTOS=[];
let CARDIO={};
let STEPS={};let STEPGOAL=10000;
let ver=1,IDX=null;
const S={chosen:false,page:"home",part:"chest",tab:"log",pickKey:null,dayAdd:false,manage:false,date:todayS(),dateAuto:true,open:null,entry:{},ed:null,coachOpen:true,covOpen:false,msg:"",msgErr:false,msgFor:null,
  addEx:false,newName:"",newBw:false,histN:12,sel:null,
  calMonth:todayS().slice(0,8)+"01",calSel:todayS(),
  pDate:todayS(),pNote:"",pMsg:"",pErr:false,upBusy:false,lb:null,lbConfirm:false,exportText:null,copied:false};

/* weights are stored in kg and shown in the chosen unit */
const KG2LB=2.2046226218;
const dw=kg=>unit==="lb"?kg*KG2LB:kg;
const fw=kg=>{const v=r1(dw(kg));return Number.isInteger(v)?String(v):v.toFixed(1)};
const toKg=v=>Math.round((unit==="lb"?v/KG2LB:v)*1000)/1000;
const vol=kg=>{const v=dw(kg);return (v>=100000?nf(v/1000)+"k":nf(v))+" "+unit};
const e1=(w,r)=>w*(1+r/30);
const sideW=s=>s.L.w===s.R.w?fw(s.L.w):fw(s.L.w)+"/"+fw(s.R.w);
const fset=(s,bw)=>s.L?((s.L.w||s.R.w)?sideW(s)+" "+unit+" × ":"")+"L"+s.L.r+" R"+s.R.r:(bw===2?(s.w?"assist "+fw(s.w)+" "+unit+" × "+s.r:s.r+" reps"):((bw&&!s.w)?s.r+" reps":fw(s.w)+" "+unit+" × "+s.r));
const csx=(s,bw)=>s.L?((s.L.w||s.R.w)?sideW(s)+"×":"")+"L"+s.L.r+" R"+s.R.r:(bw===2?(s.w?"assist "+fw(s.w)+"×"+s.r:s.r+" reps"):((bw&&!s.w)?s.r+" reps":fw(s.w)+"×"+s.r));
const setVol=s=>s.L?s.L.w*s.L.r+s.R.w*s.R.r:s.w*s.r;
const sideOf=x=>{if(!x||typeof x!=="object")return null;const w=+x.w,r=Math.round(+x.r);return(isFinite(w)&&w>=0&&w<=2000&&isFinite(r)&&r>=1&&r<=1000)?{w:w,r:r}:null};
const weakSide=(bw,L,R)=>better(bw,L,R)?R:L;
const okW=(w,bw)=>isFinite(w)&&w>=0&&w<=2000&&(bw||w>0);
const okR=r=>isFinite(r)&&r>=1&&r<=1000;
const better=(bw,a,b)=>bw===2?(a.w<b.w||(a.w===b.w&&a.r>b.r)):bw?(a.w>b.w||(a.w===b.w&&a.r>b.r)):e1(a.w,a.r)>e1(b.w,b.r)+1e-9;

/* ---------- cleaning data that comes back from storage ---------- */
function cleanSession(date,raw){
  if(!isDate(date)||!raw||typeof raw!=="object"||!raw.ex||typeof raw.ex!=="object")return null;
  const out={date:date,ex:{}};
  Object.keys(raw.ex).forEach(id=>{
    const e=raw.ex[id];
    if(!validId(id)||!e||!Array.isArray(e.sets))return;
    const sets=e.sets.map(s=>{
      const o={w:+(s&&s.w),r:Math.round(+(s&&s.r)),t:+(s&&s.t)||0};
      const L=sideOf(s&&s.L),R=sideOf(s&&s.R);
      if(L&&R){const wk=weakSide(+e.bw===2?2:(e.bw?1:0),L,R);o.L=L;o.R=R;o.w=wk.w;o.r=wk.r}
      return o;
    }).filter(s=>isFinite(s.w)&&s.w>=0&&s.w<=2000&&isFinite(s.r)&&s.r>=1&&s.r<=1000);
    if(!sets.length)return;
    out.ex[id]={n:String(e.n||id).slice(0,60),p:validPart(e.p)?e.p:"chest",bw:+e.bw===2?2:(e.bw?1:0),sets:sets};
  });
  return Object.keys(out.ex).length?out:null;
}
function cleanPlan(raw){
  const o={unit:"kg",custom:[],goal:10,rest:90,sched:{},uni:{},pick:{},goals:{},groups:DEFAULT_GROUPS.map(g=>g.slice()),day:{},hide:{}};
  if(!raw||typeof raw!=="object")return o;
  if(raw.unit==="lb")o.unit="lb";
  const g=Math.round(+raw.goal);if(g>=1&&g<=40)o.goal=g;
  if(raw.rest!=null&&[0,60,90,120,180].indexOf(+raw.rest)>=0)o.rest=+raw.rest;
  if(Array.isArray(raw.sched)){
    const cut=addDays(todayS(),-60),all=PARTS.map(x=>x.key);
    raw.sched.forEach(e=>{
      if(!e||!isDate(e.d)||e.d<cut||!Array.isArray(e.p))return;
      const ks=all.filter(k=>e.p.indexOf(k)>=0);
      if(ks.length)o.sched[e.d]=ks;
    });
  }
  if(Array.isArray(raw.uni))raw.uni.forEach(e=>{if(e&&validId(e.id))o.uni[e.id]=e.v?1:0});
  if(Array.isArray(raw.hide))raw.hide.forEach(e=>{if(e&&validId(e.id))o.hide[e.id]=e.v?1:0});
  if(Array.isArray(raw.goals))raw.goals.forEach(e=>{const n=Math.round(+(e&&e.n));if(e&&validPart(e.k)&&n>=1&&n<=40)o.goals[e.k]=n});
  if(Array.isArray(raw.groups)){
    const used={},gs=[];
    raw.groups.slice(0,6).forEach(e=>{
      if(!e||!Array.isArray(e.p))return;
      const ks=PARTS.map(x=>x.key).filter(k=>e.p.indexOf(k)>=0&&!used[k]);
      ks.forEach(k=>{used[k]=1});
      if(ks.length)gs.push(ks);
    });
    o.groups=gs;
  }
  if(Array.isArray(raw.day)){
    const cut=addDays(todayS(),-60);
    raw.day.forEach(e=>{
      if(!e||!isDate(e.d)||e.d<cut||!Array.isArray(e.p))return;
      const ks=PARTS.map(x=>x.key).filter(k=>e.p.indexOf(k)>=0);
      if(ks.length)o.day[e.d]=ks;
    });
  }
  if(Array.isArray(raw.pick)){
    const cut=addDays(todayS(),-60);
    raw.pick.forEach(e=>{
      if(!e||!isDate(e.d)||e.d<cut||!Array.isArray(e.x))return;
      const xs=[];e.x.forEach(id=>{if(validId(id)&&xs.indexOf(id)<0&&xs.length<120)xs.push(id)});
      if(xs.length)o.pick[e.d]=xs;
    });
  }
  if(Array.isArray(raw.custom))raw.custom.forEach(c=>{
    if(c&&validId(c.id)&&validPart(c.p)&&typeof c.n==="string"&&c.n.trim())o.custom.push({id:c.id,p:c.p,n:c.n.trim().slice(0,40),bw:+c.bw===2?2:(c.bw?1:0)});
  });
  return o;
}
function cleanPhoto(id,raw){
  if(!validId(id)||!raw||typeof raw!=="object"||!isDate(raw.date))return null;
  const p={id:id,date:raw.date,note:String(raw.note||"").slice(0,120),at:+raw.at||0};
  if(typeof raw.asset==="string"&&/^[\w-]{8,64}$/.test(raw.asset))p.asset=raw.asset;
  else if(typeof raw.data==="string"&&raw.data.indexOf("data:image/")===0)p.data=raw.data;
  else return null;
  return p;
}
const sortPhotos=()=>PHOTOS.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(b.at-a.at));
const photoUrl=p=>p.data||(window.AETHER_ASSET_URL?window.AETHER_ASSET_URL(p.asset):("/_blob/"+p.asset));
const planOut=()=>({unit:PLAN.unit,goal:PLAN.goal,rest:PLAN.rest,sched:Object.keys(PLAN.sched).sort().map(d=>({d:d,p:PLAN.sched[d].slice()})),uni:Object.keys(PLAN.uni).map(id=>({id:id,v:PLAN.uni[id]?1:0})),pick:Object.keys(PLAN.pick).sort().map(d=>({d:d,x:PLAN.pick[d].slice()})),goals:Object.keys(PLAN.goals).map(k=>({k:k,n:PLAN.goals[k]})),hide:Object.keys(PLAN.hide).map(id=>({id:id,v:PLAN.hide[id]?1:0})),groups:PLAN.groups.map(g=>({p:g.slice()})),day:Object.keys(PLAN.day).sort().map(d=>({d:d,p:PLAN.day[d].slice()})),custom:PLAN.custom.map(c=>({id:c.id,p:c.p,n:c.n,bw:c.bw===2?2:(c.bw?1:0)}))});
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- storage: private database when available, this browser otherwise ---------- */
const B={mode:"pending",root:null,assets:null,err:null,slow:false,gotPlan:false,gotSess:false};
const hubPing=()=>{if(window.AETHER)AETHER.changed("gym")};
const pend=new Map();
let running=false,busyKey=null;
const isDirty=k=>pend.has(k)||busyKey===k;

function queue(kind,key){pend.set(kind+":"+key,{kind:kind,key:key});setStatus();run()}
function localWrite(kind){
  let ok=true;
  if(kind==="plan")ok=LS.set(KEY.plan,JSON.stringify(planOut()));
  else if(kind==="sess")ok=LS.set(KEY.sess,JSON.stringify(SESS));
  else if(kind==="photo")ok=LS.set(KEY.photos,JSON.stringify(PHOTOS));
  else if(kind==="steps")ok=LS.set(KEY.steps,JSON.stringify({goal:STEPGOAL,days:STEPS}));
  else if(kind==="cardio")ok=LS.set(KEY.cardio,JSON.stringify(CARDIO));
  if(!ok){const e=new Error("This browser's storage is full or blocked.");e.code="local_full";throw e}
}
async function persist(j){
  if(B.mode==="local")return localWrite(j.kind);
  const root=B.root;
  if(j.kind==="plan")return root.set(planOut());
  if(j.kind==="sess"){
    const s=SESS[j.key],ref=root.collection("sessions").doc(j.key);
    return s?ref.set(clone(s)):ref.delete();
  }
  if(j.kind==="steps"){
    const ref=root.collection("steps").doc(j.key);
    if(j.key==="goal")return ref.set({n:STEPGOAL});
    return STEPS[j.key]>0?ref.set({n:STEPS[j.key]}):ref.delete();
  }
  if(j.kind==="cardio"){
    const c=CARDIO[j.key],ref=root.collection("cardio").doc(j.key);
    return c&&c.length?ref.set({b:clone(c)}):ref.delete();
  }
  if(j.kind==="photo"){
    const p=PHOTOS.find(x=>x.id===j.key),ref=root.collection("photos").doc(j.key);
    return p?ref.set({date:p.date,note:p.note,asset:p.asset,at:p.at}):ref.delete();
  }
}
async function run(){
  if(running||B.mode==="pending")return;
  running=true;
  while(pend.size){
    const ent=pend.entries().next().value,k=ent[0],job=ent[1];
    pend.delete(k);busyKey=k;
    try{await persist(job);B.err=null}
    catch(e){
      const code=e&&e.code;
      job.tries=(job.tries||0)+1;
      if((code==="unavailable"||code==="resource_exhausted")&&job.tries<4){
        if(!pend.has(k))pend.set(k,job);
        busyKey=null;setStatus();
        await sleep(1500+Math.random()*1500);
        continue;
      }
      B.err=code==="quota_exceeded"?"Storage is full.":((e&&e.message)||"Couldn't save.");
    }
    busyKey=null;setStatus();
  }
  running=false;setStatus();
}
function setStatus(){
  const c=$("chip");if(!c)return;
  let t,bad=false,tip="";
  if(B.mode==="pending")t="Connecting…";
  else if(B.err){t="Not saved";bad=true;tip=B.err}
  else if(B.mode==="local"){t="This device only";tip="Saved in this browser only."}
  else if(pend.size||running||busyKey)t="Saving…";
  else if(B.slow){t="Offline?";tip="Can't reach your saved data yet. What you see may be out of date."}
  else{t="Saved";tip="Saved to your private data for this page."}
  c.textContent=t;c.title=tip;c.className="chip"+(bad?" err":"");
}
const touch=(kind,key)=>{ver++;queue(kind,key)};

let pendingRender=false;
const typing=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest("#g-sheet")&&/^(INPUT|TEXTAREA)$/.test(a.tagName))};
function softRender(){
  if(typing()){pendingRender=true;updateChrome();return}
  renderAll(true);
}

function loadLocal(){
  try{
    PLAN=cleanPlan(JSON.parse(LS.get(KEY.plan)||"null"));
    const raw=JSON.parse(LS.get(KEY.sess)||"{}")||{};
    SESS={};Object.keys(raw).forEach(d=>{const c=cleanSession(d,raw[d]);if(c)SESS[d]=c});
    const ph=JSON.parse(LS.get(KEY.photos)||"[]");
    const sp=JSON.parse(LS.get(KEY.steps)||"{}")||{};
    STEPS={};Object.keys(sp.days||{}).forEach(d=>{const n=Math.round(+sp.days[d]);if(n>0&&n<1000000)STEPS[d]=n});
    if(sp.goal>0)STEPGOAL=Math.min(200000,Math.round(sp.goal));
    const cr=JSON.parse(LS.get(KEY.cardio)||"{}")||{};
    CARDIO={};Object.keys(cr).forEach(d=>{const c=cleanCardio(cr[d]);if(c.length)CARDIO[d]=c});
    PHOTOS=(Array.isArray(ph)?ph:[]).map(p=>p&&cleanPhoto(p.id,p)).filter(Boolean);sortPhotos();
  }catch(e){}
  unit=PLAN.unit;
}
function subscribe(db,uid){
  const root=db.doc("data/users/"+uid+"/gym");B.root=root;
  const timer=setTimeout(()=>{B.slow=true;setStatus()},10000);
  const live=snap=>{if(snap.metadata&&!snap.metadata.fromCache){clearTimeout(timer);if(B.slow){B.slow=false;setStatus()}}};
  const fail=e=>{clearTimeout(timer);B.gotPlan=B.gotSess=true;hubPing();B.err=(e&&e.code==="revoked")?"Access to your data was withdrawn.":"Couldn't load your saved data.";setStatus()};
  root.onSnapshot(snap=>{
    live(snap);
    if(!B.gotPlan){B.gotPlan=true;hubPing()}
    if(isDirty("plan:plan"))return;
    if(snap.exists){PLAN=cleanPlan(snap.data());unit=PLAN.unit;ver++;softRender()}
  },fail);
  root.collection("sessions").onSnapshot(snap=>{
    live(snap);
    if(!B.gotSess){B.gotSess=true;hubPing()}
    const next={};
    snap.docs.forEach(d=>{const c=cleanSession(d.id,d.data());if(c)next[d.id]=clone(c)});
    const keep=k=>{if(SESS[k])next[k]=SESS[k];else delete next[k]};
    Object.keys(SESS).forEach(k=>{if(isDirty("sess:"+k))keep(k)});
    pend.forEach(j=>{if(j.kind==="sess")keep(j.key)});
    if(busyKey&&busyKey.indexOf("sess:")===0)keep(busyKey.slice(5));
    SESS=next;ver++;softRender();
  },fail);
  root.collection("steps").onSnapshot(snap=>{
    live(snap);
    const next={};let goal=STEPGOAL;
    snap.docs.forEach(d=>{const n=Math.round(+(d.data()&&d.data().n));if(!(n>0&&n<1000000))return;if(d.id==="goal")goal=Math.min(200000,n);else next[d.id]=n});
    Object.keys(STEPS).forEach(k=>{if(isDirty("steps:"+k)||pend.has("steps:"+k)){if(STEPS[k]>0)next[k]=STEPS[k];else delete next[k]}});
    if(!(isDirty("steps:goal")||pend.has("steps:goal")))STEPGOAL=goal;
    STEPS=next;ver++;softRender();
  },fail);
  root.collection("cardio").onSnapshot(snap=>{
    live(snap);
    const next={};
    snap.docs.forEach(d=>{const c=cleanCardio(d.data()&&d.data().b);if(c.length)next[d.id]=c});
    Object.keys(CARDIO).forEach(k=>{if(isDirty("cardio:"+k)||pend.has("cardio:"+k)){if(CARDIO[k]&&CARDIO[k].length)next[k]=CARDIO[k];else delete next[k]}});
    CARDIO=next;ver++;softRender();
  },fail);
  root.collection("photos").onSnapshot(snap=>{
    live(snap);
    const next=[];
    snap.docs.forEach(d=>{const c=cleanPhoto(d.id,d.data());if(c)next.push(c)});
    PHOTOS.forEach(p=>{if(isDirty("photo:"+p.id)&&!next.some(x=>x.id===p.id))next.push(p)});
    PHOTOS=next.filter(p=>!(pend.has("photo:"+p.id)&&!PHOTOS.some(x=>x.id===p.id)));sortPhotos();
    ver++;softRender();
  },fail);
}
/* one-time: sessions copied over from the original Gym page arrive as text and are unpacked here unchanged */
async function importStaged(db,uid){
  try{
    const ref=db.doc("data/users/"+uid+"/gym-import"),snap=await ref.get();
    const ex=typeof snap.exists==="function"?snap.exists():snap.exists;
    if(!ex)return;
    const d=snap.data()||{};let raw={};try{raw=JSON.parse(d.sessions||"{}")||{}}catch(e){raw={}}
    for(const date of Object.keys(raw)){
      const c=cleanSession(date,raw[date]);if(!c)continue;
      const sref=db.doc("data/users/"+uid+"/gym/sessions/"+date),cur=await sref.get();
      const has=typeof cur.exists==="function"?cur.exists():cur.exists;
      if(!has)await sref.set(clone(c));
    }
    await ref.delete();
  }catch(e){}
}
async function connect(){
  let db=null,uid=null,assets=null;
  try{
    if(window.claude&&typeof window.claude.use==="function"){
      const r=await Promise.all([window.claude.use("db"),window.claude.use("user"),window.claude.use("assets")]);
      db=r[0];assets=r[2];
      uid=r[1]?await r[1].id():null;
    }
  }catch(e){db=null}
  if(db&&uid){
    B.mode="cloud";B.assets=assets;
    try{subscribe(db,uid)}catch(e){B.mode="local";loadLocal()}
    importStaged(db,uid);
  }else{
    B.mode="local";B.assets=null;loadLocal();
  }
  ver++;setStatus();renderAll();run();scheduleTour();loadAssign();
}

/* ---------- derived numbers ---------- */
const setCount=s=>Object.keys(s.ex).reduce((n,id)=>n+s.ex[id].sets.length,0);
function idx(){if(!IDX||IDX.ver!==ver)IDX=buildIndex();return IDX}
function buildIndex(){
  const dates=Object.keys(SESS).filter(d=>setCount(SESS[d])>0).sort();
  const by={},pb={},best={},heavy={},byDate={},pbs=[],part={};
  PARTS.forEach(p=>{part[p.key]={last:null,sets30:0,sets:0,wk:0}});
  const cut=addDays(todayS(),-29),ws=wkStart(todayS());let tot30=0;
  dates.forEach(d=>{
    const s=SESS[d],bd=byDate[d]={sets:0,vol:0,parts:{}};
    Object.keys(s.ex).forEach(id=>{
      const e=s.ex[id];if(!e.sets.length)return;
      (by[id]=by[id]||[]).push({date:d,e:e});
      const bw=e.bw===2?2:(e.bw?1:0),pp=part[e.p]||(part[e.p]={last:null,sets30:0,sets:0,wk:0});
      const bp=bd.parts[e.p]||(bd.parts[e.p]={sets:0,vol:0,ex:[]});
      bp.ex.push(e);
      let ti=0;
      e.sets.forEach((st,i)=>{
        if(better(bw,st,e.sets[ti]))ti=i;
        const h=heavy[id];
        if(!h||st.w>h.set.w||(st.w===h.set.w&&st.r>h.set.r))heavy[id]={set:st,date:d};
        const sv=bw===2?0:setVol(st);bd.sets++;bd.vol+=sv;bp.sets++;bp.vol+=sv;pp.sets++;if(d>=ws)pp.wk++;
        if(d>=cut){pp.sets30++;tot30++}
      });
      const top=e.sets[ti],b=best[id];
      if(b&&better(bw,top,b.set)){pb[d+"|"+id+"|"+ti]=1;pbs.push({date:d,id:id,n:e.n,bw:bw,set:top})}
      if(!b||better(bw,top,b.set))best[id]={set:top,date:d};
      if(!pp.last||d>pp.last)pp.last=d;
    });
  });
  pbs.reverse();
  return {ver:ver,dates:dates,by:by,pb:pb,best:best,heavy:heavy,byDate:byDate,pbs:pbs,part:part,tot30:tot30};
}
const isHidden=id=>Object.prototype.hasOwnProperty.call(PLAN.hide,id)?!!PLAN.hide[id]:!!DEFAULT_HIDE[id];
function exList(partKey){
  return exListAll(partKey).filter(x=>!isHidden(x.id)||hasSetsOn(S.date,x.id));
}
function exListAll(partKey){
  const out=[],seen={};
  partOf(partKey).ex.forEach(x=>{const id=partKey+"-"+x[0];out.push({id:id,p:partKey,n:x[1],bw:x[2]?+x[2]:0,custom:false});seen[id]=1});
  PLAN.custom.forEach(c=>{if(c.p===partKey&&!seen[c.id]){out.push({id:c.id,p:partKey,n:c.n,bw:c.bw?+c.bw:0,custom:true});seen[c.id]=1}});
  const I=idx();
  Object.keys(I.by).forEach(id=>{
    if(seen[id])return;
    const e=I.by[id][I.by[id].length-1].e;
    if(e.p===partKey){out.push({id:id,p:partKey,n:e.n,bw:e.bw?+e.bw:0,custom:false});seen[id]=1}
  });
  return out;
}
/* ---------- PB + progressive overload target ---------- */
const REP_LO=8,REP_HI=12;
function topSet(bw,sets){let t=null;sets.forEach(s=>{if(!s||s.L)return;if(!t||better(bw,s,t))t=s});return t}
function aimFrom(bw,s){
  const inc=unit==="lb"?5/KG2LB:2.5,rd=n=>Math.round(n*1000)/1000;
  if(bw===1&&!s.w)return {w:0,r:s.r+1};
  if(s.r>=REP_HI)return {w:bw===2?Math.max(0,rd(s.w-inc)):rd(s.w+inc),r:REP_LO};
  return {w:s.w,r:s.r+1};
}
function aimHit(bw,s,a){
  if(!s||s.L)return false;
  const eq=Math.abs(s.w-a.w)<0.01;
  if(bw===2)return s.w<a.w-0.01||(eq&&s.r>=a.r);
  return s.w>a.w+0.01||(eq&&s.r>=a.r);
}
const fs=(bw,s)=>(bw&&!s.w)?s.r+" reps":fw(s.w)+unit+" × "+s.r;
function overloadStrip(ex,d,I,prev,sets){
  const bw=ex.bw===2?2:(ex.bw?1:0),b=I.best[ex.id];
  if(!b||b.set.L)return "";
  let h='<div class="ov">';
  h+='<span class="ovc pbc"><small>PB</small><b>'+esc(fs(bw,b.set))+'</b><i>'+(b.date===todayS()?"today":dShort(b.date))+'</i></span>';
  const ref=prev&&topSet(bw,prev.e.sets);
  if(ref){
    const a=aimFrom(bw,ref),hit=!!topSet(bw,sets.filter(x=>aimHit(bw,x,a)));
    h+='<button type="button" class="ovc aimc'+(hit?" hit":"")+'" data-aim="'+ex.id+'|'+r1(dw(a.w))+'|'+a.r+'" aria-label="Aim for '+esc(fs(bw,a))+'. Tap to fill in."><small>'+(hit?"AIM HIT ✓":"AIM TODAY")+'</small><b>'+esc(fs(bw,a))+'</b></button>';
  }
  const np={w:b.set.w,r:b.set.r+1};
  h+='<span class="ovc newc"><small>NEW PB</small><b>'+esc(fs(bw,np))+'</b></span>';
  return h+'</div>';
}
function suggest(ex,date){
  const list=idx().by[ex.id]||[];
  const sv=s=>({w:s.w,r:s.r,L:s.L||null,R:s.R||null});
  const here=list.find(x=>x.date===date);
  if(here)return sv(here.e.sets[here.e.sets.length-1]);
  for(let i=list.length-1;i>=0;i--)if(list[i].date<date)return sv(list[i].e.sets[list[i].e.sets.length-1]);
  return {w:ex.bw===2?30:(ex.bw?0:20),r:10,L:null,R:null};
}
const DEFAULT_UNI={"back-dbrow":1};
const isUni=id=>Object.prototype.hasOwnProperty.call(PLAN.uni,id)?!!PLAN.uni[id]:!!DEFAULT_UNI[id];
/* ---------- coach: which regions of a muscle have been worked, and what to do next ---------- */
const RG=(k,l,m,t,d)=>({k:k,l:l,m:m,t:t,d:d});
const EX=(n,p,s,c,bw)=>({n:n,p:p,s:s,c:c||"",bw:bw?+bw:0});
const COACH={
  chest:{reg:[
    RG("mid","Mid chest","Chest",4,"The bulk of the pec, loaded hardest by flat pressing."),
    RG("up","Upper chest","Chest",3,"Upper fibres respond best to an incline angle or a low-to-high path."),
    RG("low","Lower chest","Chest",2,"Lower fibres, hit by a decline angle or a high-to-low path."),
    RG("inner","Inner chest","Chest",2,"Worked through the squeeze and cross-body path of flies and crossovers.")],
   ex:[EX("Barbell bench press",["mid"],["low"],"bench"),EX("Machine chest press",["mid"],[],"mpress"),EX("Push-ups",["mid"],["low"],"push",1),EX("Dumbbell bench press",["mid"],[]),
     EX("Incline dumbbell press",["up"],["mid"],"incdb"),EX("Incline barbell press",["up"],["mid"]),EX("Low-to-high cable fly",["up"],["inner"]),EX("Landmine press",["up"],[]),
     EX("Dips",["low"],["mid"],"dips",1),EX("Decline press",["low"],["mid"]),EX("High-to-low cable fly",["low"],["inner"]),
     EX("Cable fly",["inner"],["mid"],"cfly"),EX("Pec deck",["inner"],[]),EX("Cable crossover",["inner"],["low"]),
     EX("Plate-loaded chest press",["mid"],[],"wpchest"),EX("Total Access chest press",["mid"],[],"wtachest"),EX("Dual stack chest press (Animal)",["mid"],["up"],"wdschest"),EX("Dual stack incline press (Animal)",["up"],["mid"]),EX("Dual stack decline press (Animal)",["low"],["mid"]),
     EX("Pec fly (multi pec/delt)",["inner"],[],"wpec"),EX("Smith machine bench press",["mid"],["low"]),EX("Smith machine incline press",["up"],["mid"]),EX("Assisted dip",["low"],["mid"],"wasdip",2)]},
  back:{reg:[
    RG("lats","Lats (width)","Back",4,"Width comes from driving the elbows down and back, as in pulldowns and pull-ups."),
    RG("thick","Mid back (thickness)","Back",4,"Rhomboids and mid traps, trained by horizontal rows."),
    RG("low","Lower back","Back",2,"Spinal erectors, trained by hinging and back extensions.")],
   ex:[EX("Pull-ups",["lats"],[],"pull",1),EX("Lat pulldown",["lats"],[],"lat"),EX("Close-grip pulldown",["lats"],["thick"]),EX("Straight-arm pulldown",["lats"],[]),EX("Meadows row",["lats"],["thick"]),
     EX("One-arm dumbbell row",["thick"],["lats"],"dbrow"),EX("Barbell row",["thick"],["lats"],"row"),EX("Low pulley row",["thick"],["lats"],"crow"),EX("Chest-supported row",["thick"],[]),EX("Wide-grip cable row",["thick"],[]),
     EX("Deadlift",["low"],["thick"],"dead"),EX("Back extension",["low"],[]),EX("Reverse hyperextension",["low"],[]),
     EX("Dual stack front pulldown (Animal)",["lats"],[],"wdspull"),EX("Assisted chin-up",["lats"],[],"wassist",2),EX("Seated row (selectorised)",["thick"],["lats"],"wsrow"),EX("Single-arm cable row",["thick"],["lats"],"wcr1"),EX("Hyper extension",["low"],[],"wbackext")]},
  shoulders:{reg:[
    RG("side","Side delts","Shoulders",3,"Builds shoulder width and responds best to lateral raises."),
    RG("rear","Rear delts","Shoulders",3,"Rear delts and upper back, usually the most under-trained part of the shoulder."),
    RG("front","Front delts","Shoulders",2,"Already working hard in every press, so a little goes a long way."),
    RG("traps","Traps","Shoulders",2,"Upper traps, loaded by shrugs and heavy carries.")],
   ex:[EX("Lateral raise",["side"],[],"lat"),EX("Cable lateral raise",["side"],[],"wcl"),EX("Upright row",["side"],["traps"]),
     EX("Rear delt fly",["rear"],[],"rear"),EX("Face pull",["rear"],["traps"],"face"),EX("Reverse pec deck",["rear"],[]),
     EX("Overhead press",["front"],["side"],"ohp"),EX("Dumbbell shoulder press",["front"],["side"],"dbp"),EX("Arnold press",["front"],["side"]),
     EX("Shrugs",["traps"],[],"shrug"),
     EX("Plate-loaded shoulder press",["front"],["side"],"wpsp"),EX("Rear delt machine (multi pec/delt)",["rear"],[],"wrdelt"),EX("Cable rear delt fly",["rear"],[],"wcrd"),EX("Smith machine shoulder press",["front"],["side"])]},
  arms:{reg:[
    RG("bi_short","Biceps · short head","Biceps",3,"The inner head, favoured by arms in front of the body and wider grips."),
    RG("bi_long","Biceps · long head","Biceps",3,"The outer head that adds peak, best loaded with the arm behind the body (incline, drag, bayesian)."),
    RG("brach","Brachialis","Biceps",2,"Sits under the biceps and adds arm thickness. Hammer and reverse grips."),
    RG("tri_long","Triceps · long head","Triceps",3,"The largest head, on the inner and back of the arm, loaded best with the arm overhead."),
    RG("tri_lat","Triceps · lateral head","Triceps",3,"The outer head, taking most of the work in pushdowns and pressing."),
    RG("tri_med","Triceps · medial head","Triceps",2,"The deep head, stressed by close-grip and reverse-grip work.")],
   ex:[EX("Barbell curl",["bi_short"],["bi_long"],"bcurl"),EX("Preacher curl",["bi_short"],[]),EX("Spider curl",["bi_short"],[]),
     EX("Incline dumbbell curl",["bi_long"],[],"icurl"),EX("Bayesian cable curl",["bi_long"],[]),EX("Drag curl",["bi_long"],[]),
     EX("Hammer curl",["brach"],["bi_long"],"hcurl"),EX("Cross-body hammer curl",["brach"],[]),EX("Reverse curl",["brach"],[]),
     EX("Overhead triceps extension",["tri_long"],[],"ohext"),EX("Cable overhead triceps extension",["tri_long"],[]),EX("Skull crushers",["tri_long"],["tri_med"],"skull"),
     EX("Triceps pushdown",["tri_lat"],["tri_med"],"pushdn"),EX("Triceps kickback",["tri_lat"],[]),EX("Close-grip bench press",["tri_lat"],["tri_med"]),
     EX("Reverse-grip pushdown",["tri_med"],[]),EX("Diamond push-ups",["tri_med"],["tri_lat"],"",1),
     EX("Biceps curl machine",["bi_short"],[],"wbc"),EX("Triceps extension machine",["tri_lat"],["tri_med"],"wtx"),EX("Cable curl",["bi_short"],[],"wcc")]},
  legs:{reg:[
    RG("quads","Quads","Quads",4,"The front of the thigh: squats, presses and extensions."),
    RG("hams","Hamstrings","Hamstrings",3,"The back of the thigh: hip hinges and leg curls."),
    RG("glutes","Glutes","Glutes",3,"Deep hip-extension work like thrusts, split squats and hinges."),
    RG("calves","Calves","Calves",3,"Respond to full range and a pause at the stretch.")],
   ex:[EX("Back squat",["quads","glutes"],["hams"],"squat"),EX("Leg press",["quads"],["glutes"],"lpress"),EX("Hack squat",["quads"],["glutes"]),EX("Leg extension",["quads"],[],"lext"),EX("Walking lunges",["quads"],["glutes"],"lunge"),
     EX("Lying leg curl",["hams"],[],"lcurl"),EX("Seated leg curl",["hams"],[]),EX("Romanian deadlift",["hams","glutes"],[],"rdl"),EX("Nordic curl",["hams"],[],"",1),
     EX("Hip thrust",["glutes"],["hams"]),EX("Bulgarian split squat",["glutes"],["quads"]),EX("Cable pull-through",["glutes"],["hams"]),
     EX("Calf raise",["calves"],[],"calf"),EX("Seated calf raise",["calves"],[]),
     EX("Hack squat (Animal plate)",["quads"],["glutes"],"whack"),EX("Leverage squat (plate)",["quads","glutes"],["hams"],"wlev"),EX("Hip abductor",["glutes"],[],"wabd"),EX("Hip adductor",[],[],"wadd"),EX("Smith machine squat",["quads","glutes"],["hams"]),EX("Cable glute kickback",["glutes"],[],"wcgk")]},
  core:{reg:[
    RG("abs_up","Upper abs","Abs",3,"Spinal flexion work such as crunches and cable crunches."),
    RG("abs_low","Lower abs","Abs",3,"Posterior pelvic tilt work: leg raises and reverse crunches."),
    RG("obl","Obliques","Obliques",2,"Rotation and anti-rotation: twists, woodchops and Pallof presses.")],
   ex:[EX("Cable crunch",["abs_up"],[],"cable"),EX("Crunches",["abs_up"],[],"crunch",1),EX("Decline sit-up",["abs_up"],[],"decl",1),EX("Ab wheel rollout",["abs_up"],["abs_low"],"wheel",1),
     EX("Hanging leg raise",["abs_low"],[],"hang",1),EX("Reverse crunch",["abs_low"],[],"",1),EX("Toes-to-bar",["abs_low"],[],"",1),
     EX("Russian twist",["obl"],[],"twist"),EX("Cable woodchop",["obl"],[],"wcw"),EX("Pallof press",["obl"],[])]}
};
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40);
const POOL={};
Object.keys(COACH).forEach(pk=>{COACH[pk].ex.forEach((e,i)=>{const id=e.c?pk+"-"+e.c:"r-"+pk+"-"+slug(e.n);e.id=id;POOL[id]={id:id,part:pk,e:e,i:i}})});
const fmtN=n=>Number.isInteger(n)?String(n):n.toFixed(1);

function coachPlan(pk,d){
  const co=COACH[pk],sd=SESS[d];
  let today=0;
  if(sd)Object.keys(sd.ex).forEach(id=>{if(sd.ex[id].p===pk)today+=sd.ex[id].sets.length});
  const session=today>0,mult=session?1:2,days=[];
  if(session)days.push(d);else for(let i=0;i<14;i++)days.push(addDays(d,-i));
  const cov={};co.reg.forEach(r=>{cov[r.k]=0});
  let any=0;
  days.forEach(day=>{
    const ss=SESS[day];if(!ss)return;
    Object.keys(ss.ex).forEach(id=>{
      const e=ss.ex[id];if(e.p!==pk)return;
      const n=e.sets.length;any+=n;
      const pi=POOL[id];if(!pi||pi.part!==pk)return;
      pi.e.p.forEach(k=>{if(k in cov)cov[k]+=n});
      pi.e.s.forEach(k=>{if(k in cov)cov[k]+=n*0.5});
    });
  });
  const regs=co.reg.map((r,i)=>{
    const T=r.t*mult,need=Math.max(1.5,T*0.66),c=cov[r.k];
    return {r:r,i:i,T:T,need:need,cov:c,done:c>=need,rel:Math.max(0.01,(T-c)/T)};
  });
  const touched={};regs.forEach(x=>{if(x.cov>0)touched[x.r.m]=1});
  const cmp=(a,b)=>b.rel-a.rel||b.T-a.T||a.i-b.i;
  const cand=regs.filter(x=>!x.done).sort(cmp);
  const doneToday={};if(sd)Object.keys(sd.ex).forEach(id=>{doneToday[id]=1});
  const used={};
  const best=x=>{
    let pick=null,bs=1e9;
    co.ex.forEach((e,i)=>{
      if(e.p.indexOf(x.r.k)<0||used[e.id]||isHidden(e.id))return;
      let sc=i*0.001+(e.c?0:0.4)+(doneToday[e.id]?3:0);
      e.p.forEach(k=>{if(k===x.r.k)return;const o=regs.find(y=>y.r.k===k);if(o)sc+=Math.min(1,o.cov/o.need)});
      if(sc<bs){bs=sc;pick={id:e.id,e:e,x:x,alt:false}}
    });
    if(pick)used[pick.id]=1;
    return pick;
  };
  const picks=[];
  if(cand.length){
    let A=[],B=cand;
    if(session){A=cand.filter(x=>touched[x.r.m]);B=cand.filter(x=>!touched[x.r.m])}
    const first=A.length?A[0]:B[0];
    const p1=best(first);if(p1)picks.push(p1);
    const other=()=>{const rest=B.filter(x=>x!==first);const o=rest.find(x=>x.r.m!==first.r.m)||rest[0];return o?best(o):null};
    let p2=null;
    if(A.length>=2)p2=best(A[1]);
    else if(A.length===1){p2=best(A[0]);if(p2)p2.alt=true;else p2=other()}
    else p2=other();
    if(p2)picks.push(p2);
  }
  const part=partOf(pk).label.toLowerCase();
  const hit=regs.filter(x=>x.done).map(x=>x.r.l),todo=cand.map(x=>x.r.l);
  let summary;
  if(!cand.length)summary="Every region of "+part+" is covered "+(session?"today":"over the last two weeks")+". Nicely rounded.";
  else if(session)summary=(hit.length?"Hit so far: "+hit.join(", ")+". ":"")+"Still to hit: "+todo.slice(0,4).join(", ")+(todo.length>4?" and "+(todo.length-4)+" more":"")+".";
  else summary=any?"Nothing logged for "+part+" yet today. These regions have had the least work over the last two weeks.":"No "+part+" logged in the last two weeks. Here's a balanced way to start.";
  return {session:session,regs:regs,picks:picks,summary:summary};
}
const pickIds=d=>PLAN.pick[d]||[];
const hasSetsOn=(d,id)=>{const s=SESS[d],e=s&&s.ex[id];return !!(e&&e.sets.length)};
const pickKeyOf=(pk,d)=>d+"|"+pk;
function exAny(id){for(const p of PARTS){const x=exList(p.key).find(e=>e.id===id);if(x)return x}return null}
function sessionEx(P,d){
  const sel=pickIds(d);
  return exList(P.key).filter(x=>sel.indexOf(x.id)>=0||hasSetsOn(d,x.id));
}
const isPicking=(P,d)=>S.pickKey===pickKeyOf(P.key,d)||sessionEx(P,d).length===0;
function setPicks(d,ids,on){
  const cur=(PLAN.pick[d]||[]).slice();
  ids.forEach(id=>{const i=cur.indexOf(id);if(on&&i<0)cur.push(id);if(!on&&i>=0)cur.splice(i,1)});
  if(cur.length)PLAN.pick[d]=cur.slice(0,120);else delete PLAN.pick[d];
  touch("plan","plan");
}
function prevDayFor(pk,d,I){
  for(let i=I.dates.length-1;i>=0;i--){const x=I.dates[i];if(x<d&&I.byDate[x].parts[pk])return x}
  return null;
}
function regionOf(id){
  const pi=POOL[id];if(!pi)return "";
  const reg=COACH[pi.part].reg;
  return pi.e.p.map(k=>{const r=reg.find(x=>x.k===k);return r?r.l:""}).filter(Boolean).join(" / ");
}
function coachCard(P,d,I){
  const R=coachPlan(P.key,d),open=S.coachOpen,picking=isPicking(P,d);
  let h='<div class="coach'+(picking?" cmp":"")+'"><div class="ch"><span class="eyebrow">Coach</span><span>'+(open?'<button type="button" class="lnk" data-cov aria-expanded="'+S.covOpen+'">Coverage</button>':'')+
    '<button type="button" class="lnk" data-coachtoggle aria-expanded="'+open+'">'+(open?"Hide":"Show")+'</button></span></div>'+
    '<p class="cs">'+esc(R.summary)+'</p>';
  if(!open)return h+'</div>';
  const picked=id=>pickIds(d).indexOf(id)>=0||hasSetsOn(d,id);
  R.picks.forEach(pk=>{
    const x=pk.x,list=(I.by[pk.id]||[]).filter(z=>z.date!==d),le=list.length?list[list.length-1]:null;
    const last=le?"Last: "+fset(le.e.sets[le.e.sets.length-1],!!pk.e.bw)+" · "+dShort(le.date):"Not logged before";
    const aim=Math.max(2,Math.min(3,Math.round(x.need-x.cov)));
    h+='<div class="rec"><div class="rt"><b>'+esc(pk.e.n)+'</b>'+(pk.alt?'<span class="alt">Alternative</span>':"")+'</div>'+
      '<div class="tg">'+esc(x.r.l)+' · '+fmtN(x.cov)+' of '+x.T+' sets '+(R.session?"today":"in 2 weeks")+'</div>'+
      (pk.alt?'':'<p class="rs">'+esc(x.r.d)+'</p>')+
      '<div class="rf"><span class="rl">Aim for '+aim+' sets<br>'+esc(last)+'</span>'+(picking&&picked(pk.id)?'<button type="button" class="btn" disabled>Added</button>':'<button type="button" class="btn primary" data-rec="'+pk.id+'" aria-label="'+(picking?"Add to session: ":(picked(pk.id)?"Log ":"Add and log "))+esc(pk.e.n)+'">'+(picking?"+ Add":(picked(pk.id)?"Log it":"Add &amp; log"))+'</button>')+'</div></div>';
  });
  if(S.covOpen){
    h+='<div class="covg">'+R.regs.map(x=>'<div><span><span>'+esc(x.r.l)+'</span><b>'+fmtN(x.cov)+'/'+x.T+'</b></span><i><u style="width:'+Math.min(100,Math.round(x.cov/x.T*100))+'%"></u></i></div>').join("")+'</div>';
  }
  return h+'</div>';
}
const goalOf=k=>PLAN.goals[k]||PLAN.goal;
function groupOf(k){const g=PLAN.groups.find(x=>x.indexOf(k)>=0);return g?g.slice():[k]}
/* A session holds just the part you picked, plus any you add for that day (removable again). Pairings are only used for planning ahead. */
function dayParts(d,k){
  const ex=(PLAN.day[d]||[]).concat(d>=todayS()?(PLAN.sched[d]||[]):[]),out=ex.indexOf(k)>=0?ex.slice():[k];
  if(out.indexOf(k)<0)out.push(k);
  return PARTS.map(p=>p.key).filter(x=>out.indexOf(x)>=0);
}
const namesOf=ks=>ks.map(k=>partOf(k).label).join(" + ");
function nextUp(){
  const I=idx();let pick=PARTS[0].key,bestAge=-1;
  PARTS.forEach(p=>{
    const l=I.part[p.key].last,age=l?diff(todayS(),l):100000;
    if(age>bestAge){bestAge=age;pick=p.key}
  });
  return {key:pick,last:I.part[pick].last};
}

/* ---------- edits ---------- */
function addSet(ex,date,w,r,L,R){
  const s=SESS[date]||(SESS[date]={date:date,ex:{}});
  const e=s.ex[ex.id]||(s.ex[ex.id]={n:ex.n,p:ex.p,bw:ex.bw===2?2:(ex.bw?1:0),sets:[]});
  const st={w:w,r:r,t:Date.now()};
  if(L&&R){st.L=L;st.R=R}
  e.sets.push(st);
  touch("sess",date);
}
function delSet(date,id,i){
  const s=SESS[date];if(!s||!s.ex[id])return;
  s.ex[id].sets.splice(i,1);
  if(!s.ex[id].sets.length)delete s.ex[id];
  if(!Object.keys(s.ex).length)delete SESS[date];
  touch("sess",date);
}

/* ---------- cardio: machines, what each one records, and the log ---------- */
const CF={lap:["Lengths","",1,0,0],swm:["Distance","m",25,0,0],min:["Minutes","min",1,1,0],spd:["Speed","",.5,0,0],inc:["Incline","%",.5,0,0],res:["Resistance","",1,0,0],lvl:["Level","",1,0,0],rpm:["RPM","rpm",5,0,0],spm:["Strokes/min","spm",1,0,0],dist:["Distance","",.1,0,0],flr:["Floors","",5,0,0],cal:["Calories","kcal",5,0,0]};
const MACH=[
  ["tread","Treadmill",["min","spd","inc","dist","cal"],"Speed and incline are the two big ones. Tap + and − or type the number."],
  ["cross","Cross trainer",["min","res","inc","dist","cal"],"Elliptical. Incline is the ramp if your machine has one."],
  ["bike","Exercise bike",["min","res","rpm","dist","cal"],"Upright or recumbent bike."],
  ["spin","Spin bike",["min","res","rpm","dist","cal"],"Resistance is the knob or the level on the screen."],
  ["air","Air bike",["min","rpm","dist","cal"],"Assault or Echo bike. Resistance comes from how hard you push."],
  ["row","Rowing machine",["min","dist","spm","res","cal"],"Resistance is the damper setting, usually 1 to 10."],
  ["ski","Ski erg",["min","dist","spm","res","cal"],"Resistance is the damper setting."],
  ["stair","Stair climber",["min","lvl","flr","cal"],"Stairmaster style machine."],
  ["step","Stepper",["min","lvl","cal"],"Mini stepper or step mill."],
  ["arc","Arc trainer",["min","res","inc","cal"],"Resistance and incline or ramp."],
  ["climb","Vertical climber",["min","lvl","cal"],"Climbing machine."],
  ["ube","Arm bike (UBE)",["min","res","rpm","cal"],"Upper body ergometer."],
  ["swim","Swimming",["min","lap","swm","cal"],"A length is one way down the pool. Distance in metres (a 25 m pool: 1 length = 25 m)."],
  ["walk","Outdoor walk or run",["min","dist","cal"],"Out and about, no machine."],
  ["other","Other",["min","dist","cal"],"Anything else. Add what you did."]
];
const machOf=id=>MACH.find(m=>m[0]===id)||MACH[MACH.length-1];
function cleanCardio(raw){
  if(!Array.isArray(raw))return [];
  const out=[];
  raw.slice(0,40).forEach(b=>{
    if(!b||typeof b!=="object"||!MACH.some(m=>m[0]===b.m))return;
    const o={id:String(b.id||("c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5))).slice(0,24),m:b.m,t:+b.t||0};
    Object.keys(CF).forEach(k=>{const v=parseFloat(b[k]);if(isFinite(v)&&v>=0&&v<100000)o[k]=Math.round(v*100)/100});
    if(o.min>0)out.push(o);
  });
  return out;
}
const spdU=()=>unit==="lb"?"mph":"km/h",distU=()=>unit==="lb"?"mi":"km";
const cUnit=k=>k==="spd"?spdU():k==="dist"?distU():CF[k][1];
function fmtCardio(b){
  const m=machOf(b.m),bits=[b.min+" min"];
  m[2].forEach(k=>{if(k!=="min"&&b[k]>0)bits.push((k==="inc"?b[k]+"% incline":k==="spd"?b[k]+" "+spdU():k==="dist"?b[k]+" "+distU():k==="res"?"resistance "+b[k]:k==="lvl"?"level "+b[k]:k==="rpm"?b[k]+" rpm":k==="spm"?b[k]+" spm":k==="flr"?b[k]+" floors":k==="lap"?b[k]+(b[k]===1?" length":" lengths"):k==="swm"?b[k]+" m":b[k]+" kcal"))});
  return bits.join(" · ");
}
function cardioLast(mid){
  const ds=Object.keys(CARDIO).sort().reverse();
  for(const d of ds){const l=CARDIO[d].filter(b=>b.m===mid).pop();if(l)return l}
  return null;
}
function cardioPrefill(mid){
  const l=cardioLast(mid),o={};
  machOf(mid)[2].forEach(k=>{o[k]=l&&l[k]>0?String(l[k]):""});
  if(!o.min)o.min=mid==="tread"?"20":"15";
  if(mid==="tread"&&!l){o.spd=unit==="lb"?"4":"6.5";o.inc="1"}
  return o;
}
function cardioWeek(){
  const t=todayS(),ws=wkStart(t);let mins=0,n=0,dist=0,days=0;
  Object.keys(CARDIO).forEach(d=>{if(d>=ws&&d<=t){days++;CARDIO[d].forEach(b=>{n++;mins+=b.min;if(b.dist&&(b.m==="tread"||b.m==="walk"||b.m==="bike"||b.m==="spin"||b.m==="cross"))dist+=b.dist})}});
  return {mins:mins,n:n,days:days,dist:Math.round(dist*10)/10};
}
const stepsOf=d=>STEPS[d]>0?STEPS[d]:0;
const nfmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,",");
function daySummary(d){
  const I=idx(),bd=I.byDate[d],cd=CARDIO[d]||[],st=stepsOf(d);
  if(!bd&&!cd.length&&!st)return "";
  const cm=cd.reduce((a,b)=>a+b.min,0),chips=[];
  if(bd)chips.push(bd.sets+(bd.sets===1?" set":" sets")+" · "+vol(bd.vol));
  if(cd.length)chips.push(cm+" min cardio");
  if(st)chips.push(nfmt(st)+" steps");
  let h='<div class="dsum"><div class="dchips">'+chips.map(c=>'<span>'+c+'</span>').join("")+'</div>';
  if(bd)h+='<div class="dsec"><h4>Weights</h4>'+PARTS.filter(p=>bd.parts[p.key]).map(p=>{const bp=bd.parts[p.key];return '<div class="line"><div class="h"><span>'+p.label+'</span><b>'+bp.sets+(bp.sets===1?" set":" sets")+'</b></div><div class="s">'+bp.ex.map(e=>esc(e.n)).join(", ")+'</div></div>'}).join("")+'</div>';
  if(cd.length)h+='<div class="dsec"><h4>Cardio</h4>'+cd.map(b=>'<div class="line"><div class="h"><span>'+machOf(b.m)[1]+'</span><b>'+b.min+' min</b></div><div class="s">'+fmtCardio(b).split(" · ").slice(1).join(" · ")+'</div></div>').join("")+'</div>';
  if(st)h+='<div class="dsec"><h4>Steps</h4><div class="line"><div class="h"><span>'+nfmt(st)+' steps</span><b>'+Math.min(999,Math.round(st/STEPGOAL*100))+'% of goal</b></div></div></div>';
  return h+'</div>';
}
const cardDate=()=>{const t=todayS();return S.cd&&S.cd<=t?S.cd:t};
function stepsCard(){
  const t=todayS(),d=cardDate(),n=stepsOf(d),pct=Math.min(100,Math.round(n/STEPGOAL*100));
  return '<div class="addcard stepcard"><b>Steps · '+(d===t?"Today":dShort(d))+'</b><small class="note" style="display:block">Goal '+nfmt(STEPGOAL)+'</small>'+
    '<div class="stbar" aria-hidden="true"><i style="width:'+pct+'%"></i></div><p class="note" style="margin:6px 0 10px"><b>'+nfmt(n)+'</b> of '+nfmt(STEPGOAL)+' steps'+(n>=STEPGOAL?" · goal met":"")+'</p>'+
    '<div class="erow"><label for="stin">Total steps for the day</label><div class="step"><button type="button" data-stadd="-1000" aria-label="1000 fewer steps">−</button><input type="number" id="stin" data-stin inputmode="numeric" min="0" step="1" value="'+(n||"")+'" placeholder="Type or copy from your phone"><button type="button" data-stadd="1000" aria-label="1000 more steps">+</button></div></div>'+
    '<div class="btns"><button type="button" class="btn primary" data-stsave="'+d+'">Save steps</button><button type="button" class="btn" data-stgoal>Change goal</button></div>'+
    '<p class="note" style="margin:8px 0 0">Look at the step count in your phone health app, then type it in here.</p></div>';
}
/* ---------- coach plan: a weekly plan an admin assigns to this account ---------- */
const ASSIGN={plan:null,admin:false,loaded:false};
const AWD=[["mon","Monday"],["tue","Tuesday"],["wed","Wednesday"],["thu","Thursday"],["fri","Friday"],["sat","Saturday"],["sun","Sunday"]];
const awdKey=d=>["sun","mon","tue","wed","thu","fri","sat"][parse(d).getDay()];
function cleanAssign(raw){
  if(!raw||typeof raw!=="object")return null;
  const o={note:String(raw.note||"").slice(0,400),steps:Math.max(0,Math.min(200000,Math.round(+raw.steps)||0)),days:{},lib:[]};
  (Array.isArray(raw.lib)?raw.lib:[]).slice(0,30).forEach(m=>{
    if(m&&/^[a-z0-9-]{2,30}$/.test(String(m.id))&&/^machines\/[a-z0-9-]{2,30}\.jpg$/.test(String(m.img||"")))o.lib.push({id:m.id,n:String(m.n||"").slice(0,40),img:m.img,how:String(m.how||"").slice(0,300),url:/^https:\/\/watsongym\.co\.uk\/[\w\-\/.%\u2044\u29f8]{3,200}$/.test(String(m.url||""))?String(m.url):"",part:validPart(m.part)?m.part:"",ex:String(m.ex||"").slice(0,60)});
  });
  AWD.forEach(w=>{
    const d=raw.days&&raw.days[w[0]];if(!d)return;
    const parts=(Array.isArray(d.parts)?d.parts:[]).filter(validPart);
    const c={parts:PARTS.map(x=>x.key).filter(k=>parts.indexOf(k)>=0),cardio:String(d.cardio||"").slice(0,200),note:String(d.note||"").slice(0,300),ex:[]};
    (Array.isArray(d.ex)?d.ex:[]).slice(0,14).forEach(e=>{if(e&&o.lib.some(m=>m.id===e.id))c.ex.push({id:e.id,s:Math.max(0,Math.min(20,Math.round(+e.s)||0)),r:String(e.r||"").slice(0,12)})});
    if(c.parts.length||c.cardio||c.note||c.ex.length)o.days[w[0]]=c;
  });
  o.sessions=[];
  (Array.isArray(raw.sessions)?raw.sessions:[]).slice(0,12).forEach((x,i)=>{
    if(!x)return;
    const parts=(Array.isArray(x.parts)?x.parts:[]).filter(validPart);
    const c={id:"s"+i,name:String(x.name||("Session "+(i+1))).slice(0,40),parts:PARTS.map(q=>q.key).filter(k=>parts.indexOf(k)>=0),cardio:String(x.cardio||"").slice(0,200),note:String(x.note||"").slice(0,300),ex:[]};
    (Array.isArray(x.ex)?x.ex:[]).slice(0,14).forEach(e=>{if(e&&o.lib.some(m=>m.id===e.id))c.ex.push({id:e.id,s:Math.max(0,Math.min(20,Math.round(+e.s)||0)),r:String(e.r||"").slice(0,12)})});
    if(c.ex.length||c.cardio||c.note||c.parts.length)o.sessions.push(c);
  });
  const fl=raw.flags||{};o.flags={hideProgress:!!fl.hideProgress,plan:!!fl.plan,split:String(fl.split||"").slice(0,40)};
  return Object.keys(o.days).length||o.sessions.length||o.note||o.steps||o.lib.length||o.flags.hideProgress||o.flags.plan?o:null;
}
async function loadAssign(){
  const sb=window.AETHER_SB;if(!sb||B.mode!=="cloud")return;
  try{
    const u=await sb.auth.getUser(),em=u&&u.data&&u.data.user&&u.data.user.email;if(!em)return;
    S.email=em.toLowerCase();
    const adm=await sb.from("gym_admins").select("email").limit(1);
    ASSIGN.admin=!!(adm.data&&adm.data.length);
    const r=await sb.from("gym_coach_plans").select("plan").eq("email",em.toLowerCase()).maybeSingle();
    ASSIGN.plan=r.data?cleanAssign(r.data.plan):null;
    ASSIGN.loaded=true;ver++;softRender();
  }catch(e){}
}
const AF=()=>(ASSIGN.plan&&ASSIGN.plan.flags)||{};
function assignCard(){
  const c=ASSIGN.plan;if(!c)return "";
  const mOf=id=>c.lib.find(m=>m.id===id);
  const bigOf=(m,key)=>'<div class="mbig"><img src="'+m.img+'" alt="'+esc(m.n)+' machine"><b>'+esc(m.n)+'</b>'+(m.how?'<p class="note" style="margin:4px 0 8px">'+esc(m.how)+'</p>':"")+(m.url?'<a class="mlink" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">'+(/\.mp4$/.test(m.url)?"Watch how this machine works":"Machine details")+'</a>':"")+'<button type="button" class="btn sm" data-mach="'+key+'">Close</button></div>';
  const mrow=(e,dk)=>{const m=mOf(e.id);if(!m)return "";const key=dk+"|"+m.id,on=S.mb===key;
    return '<div class="mwrap"><button type="button" class="mrow'+(on?" on":"")+'" data-mach="'+key+'" aria-expanded="'+on+'"><img src="'+m.img+'" alt="" loading="lazy"><span><b>'+esc(m.n)+'</b><small>'+(e.s?e.s+" sets":"")+(e.r?" × "+esc(e.r):"")+'</small></span><em>'+(on?"Close":"Tap to enlarge")+'</em></button>'+(m.url&&!on?'<a class="mlink sm" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">'+(/\.mp4$/.test(m.url)?"Watch how it works":"Machine details")+'</a>':"")+(on?bigOf(m,key):"")+'</div>'};
  let h='<div class="coachcard"><span class="tp-k">Your plan</span>';
  if(c.note)h+='<p class="note" style="margin:4px 0 8px">'+esc(c.note)+'</p>';
  if(c.steps)h+='<small class="note">Step goal: '+nfmt(c.steps)+' a day</small>';
  if(c.sessions&&c.sessions.length){
    const open=S.wo===undefined?"s0":S.wo;
    h+='<div class="cweek">'+c.sessions.map((x,i)=>{
      const isO=open===x.id,has=x.ex.length;
      return '<div class="cwd'+(isO?" on":"")+'"><button type="button" class="cwh" data-wday="'+x.id+'" aria-expanded="'+isO+'"><b>'+(i+1)+'</b><span>'+esc(x.name)+(has?' · '+has+' machines':(x.parts.length?' · '+namesOf(x.parts):""))+'</span><i>'+(isO?"−":"+")+'</i></button>'+
        (isO?'<div class="mlist">'+(!has&&x.parts.length?'<p class="note" style="margin:0 0 6px"><b>Trains:</b> '+namesOf(x.parts)+'</p>':'')+(x.note?'<p class="note" style="margin:0 0 6px">'+esc(x.note)+'</p>':"")+(x.cardio?'<p class="note" style="margin:0 0 6px"><b>'+(has?"Cardio":"Today")+':</b> '+esc(x.cardio)+'</p>':"")+
          (has?'<small class="tp-k">Machines · tap one for a bigger photo</small>'+x.ex.map(e=>mrow(e,x.id)).join("")+'<div class="btns"><button type="button" class="btn primary" data-asstart="'+i+'">Start this workout</button></div><p class="note" style="margin:6px 0 0">Adds all '+has+' exercises to Train for today so you can log each set.</p>':(x.parts.length?'<div class="btns"><button type="button" class="btn" data-planday="'+todayS()+'">Plan it in the calendar</button></div>':""))+'</div>':"")+'</div>';
    }).join("")+'</div>';
  }
  if(c.lib.length){
    const gm=S.mb&&S.mb.indexOf("g|")===0?mOf(S.mb.slice(2)):null;
    h+='<details class="mall"><summary>All your machines ('+c.lib.length+')</summary><div class="mgrid">'+c.lib.map(m=>'<button type="button" class="mtile" data-mach="g|'+m.id+'"><img src="'+m.img+'" alt="" loading="lazy"><span>'+esc(m.n)+'</span></button>').join("")+'</div>'+(gm?bigOf(gm,"g|"+gm.id):"")+'</details>';
  }
  return h+'</div>';
}

function adminCard(){
  if(!ASSIGN.admin)return "";
  const A=S.ad||(S.ad={email:"",plan:{note:"",steps:0,days:{}},msg:""});
  let h='<div class="control"><div class="h"><label>Coach: assign a plan</label></div><p class="note" style="margin:0 0 10px">Only you can see this. Type the account email, load it, set the week, then save. They see it on their Overview.</p>'+
    '<input type="email" class="adin" id="ad-email" data-adf="email" placeholder="their@email.com" autocomplete="off" value="'+esc(A.email)+'"><div class="btns" style="margin:8px 0"><button type="button" class="btn" data-adload>Load their plan</button></div>'+
    '<label class="l" for="ad-note">Message for them</label><input type="text" class="adin" id="ad-note" data-adf="note" maxlength="400" placeholder="e.g. 8 week strength block" value="'+esc(A.plan.note)+'">'+
    '<label class="l" for="ad-steps">Daily step goal</label><input type="number" class="adin" id="ad-steps" data-adf="steps" inputmode="numeric" placeholder="e.g. 10000" value="'+(A.plan.steps||"")+'">';
  AWD.forEach(w=>{
    const d=A.plan.days[w[0]]||{parts:[],cardio:"",note:""};
    h+='<div class="adday"><b>'+w[1]+'</b><div class="chips">'+PARTS.map(p=>'<button type="button" data-adpart="'+w[0]+'|'+p.key+'" aria-pressed="'+(d.parts.indexOf(p.key)>=0)+'">'+p.label+'</button>').join("")+'</div>'+
      '<input type="text" class="adin" data-adf="cardio|'+w[0]+'" maxlength="200" placeholder="Cardio, e.g. 30 min treadmill, 8 km/h, 3% incline" value="'+esc(d.cardio)+'">'+
      '<input type="text" class="adin" data-adf="dnote|'+w[0]+'" maxlength="300" placeholder="Note for the day (optional)" value="'+esc(d.note)+'"></div>';
  });
  h+='<div class="btns"><button type="button" class="btn primary" data-adsave>Save plan</button><button type="button" class="btn" data-addel>Delete plan</button></div><p class="msg" role="status">'+esc(A.msg||"")+'</p></div>';
  return h;
}
const adEmail=()=>((S.ad&&S.ad.email)||"").trim().toLowerCase();

const softKeep=()=>renderAll();
function cardioForm(isT,cdt){
  if(!S.cm||!MACH.some(m=>m[0]===S.cm))S.cm="tread";
  if(!S.cf||S.cfm!==S.cm){S.cf=cardioPrefill(S.cm);S.cfm=S.cm}
  const m=machOf(S.cm);let h="";
  h+='<h3>Machine</h3><div class="cmach" role="group" aria-label="Cardio machine">'+MACH.map(x=>'<button type="button" data-cmach="'+x[0]+'" aria-pressed="'+(x[0]===S.cm)+'">'+x[1]+'</button>').join("")+'</div>';
  h+='<div class="addcard cform"><b class="ctitle">'+m[1]+'</b><small class="note">'+m[3]+'</small>';
  m[2].forEach(k=>{
    const f=CF[k],u=cUnit(k);
    h+='<div class="erow"><label for="cf-'+k+'">'+f[0]+(u?' <span class="cu">'+u+'</span>':"")+'</label><div class="step"><button type="button" data-cstep="'+k+'|-1" aria-label="Less '+f[0].toLowerCase()+'">−</button>'+
      '<input type="number" id="cf-'+k+'" data-cf="'+k+'" inputmode="decimal" step="any" min="0" value="'+esc(S.cf[k]||"")+'" placeholder="'+(k==="min"?"":"optional")+'"><button type="button" data-cstep="'+k+'|1" aria-label="More '+f[0].toLowerCase()+'">+</button></div></div>';
  });
  const l=cardioLast(S.cm);
  h+='<div class="btns"><button type="button" class="btn primary" data-cadd>Add cardio'+(isT?"":" to "+dShort(cdt))+'</button></div>'+(l?'<small class="note">Numbers start from your last '+m[1].toLowerCase()+' session. Change what is different.</small>':"")+
    '<p class="msg'+(S.msgErr?" err":"")+'" role="status">'+(S.msgFor==="__cardio"?esc(S.msg):"")+'</p></div>';
  return h;
}
function viewCardio(){
  const t=todayS();
  if(!S.cm||!MACH.some(m=>m[0]===S.cm))S.cm="tread";
  if(!S.cf||S.cfm!==S.cm){S.cf=cardioPrefill(S.cm);S.cfm=S.cm}
  const cdt=cardDate(),isT=cdt===t,m=machOf(S.cm),wk=cardioWeek(),today=CARDIO[cdt]||[];
  let h='<div class="ptitle"><h1>Cardio</h1></div>';
  h+='<div class="sgrid three"><div class="scard"><small>This week</small><b>'+wk.mins+' min</b></div><div class="scard"><small>Days</small><b>'+wk.days+'</b></div><div class="scard"><small>Distance</small><b>'+wk.dist+' '+distU()+'</b></div></div>';
  h+='<div class="datebar"><button type="button" data-sdate="-1" aria-label="Previous day">‹</button><div><b>'+(isT?"Today":dShort(cdt))+'</b><small>'+(isT?dShort(cdt):agoLong(cdt)+" · adding to this day")+'</small></div><button type="button" data-sdate="1" aria-label="Next day"'+(isT?" disabled":"")+'>›</button></div>';
  h+=stepsCard();
  h+=cardioForm(isT,cdt);
  const ds=daySummary(cdt);if(ds)h+='<h3>'+(isT?"Today so far":dShort(cdt))+'</h3>'+ds;
  h+='<h3>'+(isT?"Cardio today":"Cardio on "+dShort(cdt))+'</h3>';
  h+=today.length?'<div class="clist">'+today.map(b=>'<div class="crow"><span><b>'+machOf(b.m)[1]+'</b><small>'+fmtCardio(b)+'</small></span><button type="button" class="btn sm" data-cdel="'+cdt+'|'+b.id+'" aria-label="Delete this cardio entry">Delete</button></div>').join("")+'</div>':'<p class="note">Nothing logged '+(isT?"today":"on this day")+' yet.</p>';
  const past=Object.keys(CARDIO).filter(d=>d<t&&d!==cdt).sort().reverse().slice(0,10);
  if(past.length)h+='<h3>Recent</h3><div class="clist">'+past.map(d=>'<div class="cday"><small class="cdate">'+dShort(d)+'</small>'+CARDIO[d].map(b=>'<div class="crow"><span><b>'+machOf(b.m)[1]+'</b><small>'+fmtCardio(b)+'</small></span><button type="button" class="btn sm" data-cdel="'+d+'|'+b.id+'" aria-label="Delete this cardio entry">Delete</button></div>').join("")+'</div>').join("")+'</div>';
  return h;
}

const planOf=d=>PLAN.sched[d]||[];
function setPlan(d,keys,quiet){
  if(keys.length)PLAN.sched[d]=keys.slice();else delete PLAN.sched[d];
  if(!quiet)touch("plan","plan");
}
function editSetSides(date,id,i,L,R){
  const s=SESS[date],e=s&&s.ex[id];if(!e||!e.sets[i])return false;
  const wk=weakSide(e.bw===2?2:(e.bw?1:0),L,R);
  e.sets[i]={w:wk.w,r:wk.r,L:L,R:R,t:e.sets[i].t||Date.now()};
  touch("sess",date);return true;
}
function editSet(date,id,i,w,r){
  const s=SESS[date],e=s&&s.ex[id];if(!e||!e.sets[i])return false;
  e.sets[i]={w:w,r:r,t:e.sets[i].t||Date.now()};
  touch("sess",date);return true;
}

/* ---------- rest timer ---------- */
const REST={end:0,total:0,over:0,iv:null};
const mmss=n=>Math.floor(n/60)+":"+pad(n%60);
function hideRest(){REST.end=0;REST.over=0;if(REST.iv){clearInterval(REST.iv);REST.iv=null}$("rest").hidden=true;ROOT.classList.remove("resting")}
function tickRest(){
  if(!REST.end)return;
  const left=Math.ceil((REST.end-Date.now())/1000),el=$("rest");
  if(left<=0){
    if(!REST.over){REST.over=Date.now();try{if(navigator.vibrate)navigator.vibrate(200)}catch(e){}}
    $("restLab").textContent="Rest over";$("restTime").textContent="Go";el.style.setProperty("--rp","100");
    if(Date.now()-REST.over>6000)hideRest();
    return;
  }
  $("restLab").textContent="Rest";$("restTime").textContent=mmss(left);
  el.style.setProperty("--rp",Math.max(0,Math.min(100,(1-left/REST.total)*100)).toFixed(1));
}
function startRest(sec){
  if(!sec)return;
  REST.total=sec;REST.end=Date.now()+sec*1000;REST.over=0;
  $("rest").hidden=false;ROOT.classList.add("resting");
  if(!REST.iv)REST.iv=setInterval(tickRest,250);
  tickRest();
}
$("restAdd").addEventListener("click",()=>{if(!REST.end)return;if(REST.over){startRest(30)}else{REST.end+=30000;REST.total+=30;tickRest()}});
$("restSkip").addEventListener("click",hideRest);

/* ---------- wheel ---------- */
const ORBS=PARTS.map(p=>({key:p.key,label:p.label,val:()=>idx().part[p.key].wk+"/"+goalOf(p.key)}));
const stage=$("stage"),orbEls=[];
ORBS.forEach(o=>{
  const b=document.createElement("button");b.type="button";b.className="orb";b.setAttribute("data-key",o.key);
  b.innerHTML='<span class="floor"></span><span class="sphere"><span class="txt"><span class="lab">'+o.label+'</span><span class="val"></span></span></span>';
  stage.appendChild(b);orbEls.push(b);o.el=b;o.valEl=b.querySelector(".val");
});

const NAVS=[
  ["home","Home",'<path d="M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5M9 21v-7h6v7"/>'],
  ["workout","Workout",'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'],
  ["cardio","Cardio",'<path d="M3 12h4l2.500-6 4 12 2.500-6h5"/>'],
  ["cal","Calendar",'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'],
  ["profile","Profile",'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.700 2 7.500 6"/>']
];
$("tabs").innerHTML=NAVS.map(d=>'<button type="button" class="tab" data-nav="'+d[0]+'"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+d[2]+'</svg>'+d[1]+'</button>').join("");

const N=ORBS.length,STEP=360/N;
let angle=0,dims={rx:120,ry:130,orb:92},anim=null,drag=null,suppress=false,front=null,booting=true;
const wrap360=a=>((a%360)+360)%360;
const shortest=(from,to)=>((to-from+540)%360)-180;
const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const angleFor=i=>wrap360(180-i*STEP);

function layout(){
  const w=stage.clientWidth||330;
  const orb=Math.max(86,Math.min(112,Math.round(w*0.25)));
  const ry=Math.round(orb*1.38),rx=Math.round(Math.min(w*0.36,200));
  dims={rx:rx,ry:ry,orb:orb};
  stage.style.height=(2*ry+orb+60)+"px";
  stage.style.setProperty("--orb",orb+"px");
  stage.style.setProperty("--hub",Math.round(orb*1.3)+"px");
  const ring=$("ring");ring.style.width=(rx*2)+"px";ring.style.height=(ry*2)+"px";
  position();
}
function position(){
  const rx=dims.rx,ry=dims.ry;
  for(let i=0;i<N;i++){
    const a=(i*STEP+angle)*Math.PI/180;
    const x=Math.sin(a)*rx,y=-Math.cos(a)*ry,d=(1-Math.cos(a))/2;
    const s=0.72+0.28*d,el=orbEls[i];
    el.style.transform="translate(-50%,-50%) translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) scale("+s.toFixed(3)+")";
    el.style.opacity=(0.7+0.3*d).toFixed(2);
    el.style.zIndex=String(2+Math.round(d*10));
  }
}
function frontIndex(){
  let best=0,bd=999;
  for(let i=0;i<N;i++){const d=Math.abs(shortest(wrap360(i*STEP+angle),180));if(d<bd){bd=d;best=i}}
  return best;
}
function checkFront(){
  const i=frontIndex();
  if(i===front)return;
  front=i;
  for(let k=0;k<N;k++)orbEls[k].setAttribute("aria-current",k===i?"true":"false");
  S.part=ORBS[i].key;
  if(!booting){S.chosen=true;S.page="train";S.open=null;S.ed=null;S.addEx=false;S.sel=null;S.histN=12;S.msg="";S.exportText=null}
  renderAll();
}
function cancelAnim(){if(anim){cancelAnimationFrame(anim);anim=null}}
function animateTo(target){
  cancelAnim();
  const from=angle,to=from+shortest(wrap360(from),wrap360(target));
  {angle=wrap360(to);position();checkFront();return}
  const dur=Math.max(260,Math.min(620,Math.abs(to-from)*4.6)),t0=performance.now();
  (function step(now){
    const t=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-t,3);
    angle=wrap360(from+(to-from)*e);position();checkFront();
    if(t<1)anim=requestAnimationFrame(step);else{anim=null;angle=wrap360(to);position()}
  })(t0);
}
function lock(i){animateTo(angleFor(i))}
function syncWheel(key){
  const i=ORBS.findIndex(o=>o.key===key);if(i<0)return;
  cancelAnim();angle=angleFor(i);position();front=i;
  for(let k=0;k<N;k++)orbEls[k].setAttribute("aria-current",k===i?"true":"false");
  S.part=key;
}
function snap(){lock(frontIndex())}
function focusSheet(){
  const sh=$("sheet"),r=sh.getBoundingClientRect();
  if(r.top>window.innerHeight*0.55||r.top<-20)sh.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
}
function pick(i){S.chosen=true;if(i===front){S.page="train";S.msg="";renderAll();focusSheet()}else lock(i)}
function pickPart(key){
  S.chosen=true;S.dateAuto=true;S.date=todayS();S.tab="log";S.pickKey=null;S.lib=false;S.addEx=false;S.dayAdd=false;S.ed=null;S.open=null;S.msg="";wBegin();
  if(validPart(key))syncWheel(key);S.page="train";renderAll();focusSheet();
}

stage.addEventListener("pointerdown",e=>{
  return;
  cancelAnim();drag={x:e.clientX,y:e.clientY,a:angle,active:false,id:e.pointerId};
});
stage.addEventListener("pointermove",e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)*1.1){
    drag.active=true;try{stage.setPointerCapture(drag.id)}catch(_){}
  }
  if(drag.active){angle=wrap360(drag.a+dx*0.45);position();checkFront()}
});
function endDrag(){
  if(!drag)return;
  const was=drag.active;drag=null;
  if(was){suppress=true;setTimeout(()=>{suppress=false},0);snap()}
}
stage.addEventListener("pointerup",endDrag);
stage.addEventListener("pointercancel",endDrag);
stage.addEventListener("wheel",e=>{
  return;
  e.preventDefault();cancelAnim();
  angle=wrap360(angle+Math.max(-80,Math.min(80,e.deltaX))*0.2);position();checkFront();
  clearTimeout(stage._t);stage._t=setTimeout(snap,160);
},{passive:false});
stage.addEventListener("keydown",e=>{
  if(e.key==="ArrowRight"){e.preventDefault();lock((frontIndex()+1)%N)}
  if(e.key==="ArrowLeft"){e.preventDefault();lock((frontIndex()+N-1)%N)}
});
orbEls.forEach((el,i)=>{el.addEventListener("click",()=>{if(suppress)return;pick(i)})});
$("prev").addEventListener("click",()=>lock((frontIndex()+N-1)%N));
$("next").addEventListener("click",()=>lock((frontIndex()+1)%N));
$("hub").addEventListener("click",()=>{S.page="home";renderAll();focusSheet()});
window.addEventListener("resize",layout);

function onNav(e){
  const b=e.target.closest("[data-nav]");if(!b)return;
  S.page=b.getAttribute("data-nav");S.msg="";S.ed=null;S.exportText=null;S.copied=false;S.lib=false;
  renderAll();focusSheet();
}
$("tabs").addEventListener("click",onNav);

/* ---------- charts ---------- */
function niceStep(raw){
  const mag=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)),m=[1,2,2.5,5,10];
  for(let i=0;i<m.length;i++)if(m[i]*mag>=raw)return m[i]*mag;
  return 10*mag;
}
function trendChart(points,label){
  const W=320,H=190,L=40,R=18,T=24,Bt=28,n=points.length;
  const vals=points.map(p=>p.v),mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);
  const span=Math.max(mx-mn,mx*0.12,1),step=niceStep(span*1.3/4);
  const lo=Math.max(0,Math.floor((mn-span*0.15)/step)*step);
  let hi=Math.ceil((mx+span*0.15)/step)*step;if(hi<=lo)hi=lo+step*4;
  const x=i=>n===1?L+(W-L-R)/2:L+(W-L-R)*i/(n-1),y=v=>T+(H-T-Bt)*(1-(v-lo)/(hi-lo));
  let g="";
  for(let v=lo;v<=hi+step/1000;v+=step){
    g+='<path class="g" d="M'+L+' '+y(v).toFixed(1)+'H'+(W-R)+'"/><text class="t" x="'+(L-6)+'" y="'+(y(v)+3).toFixed(1)+'" text-anchor="end">'+nf(v,step<1?1:0)+'</text>';
  }
  let line="",i;
  for(i=0;i<n;i++)line+=(i?"L":"M")+x(i).toFixed(1)+" "+y(vals[i]).toFixed(1);
  const area=n>1?line+"L"+x(n-1).toFixed(1)+" "+y(lo).toFixed(1)+"L"+x(0).toFixed(1)+" "+y(lo).toFixed(1)+"Z":"";
  let dots="";
  if(n<=30)for(i=0;i<n-1;i++)dots+='<circle class="p" cx="'+x(i).toFixed(1)+'" cy="'+y(vals[i]).toFixed(1)+'" r="3.5"/>';
  const ex=x(n-1),ey=y(vals[n-1]);
  const xl='<text class="t" x="'+x(0).toFixed(1)+'" y="'+(H-8)+'" text-anchor="'+(n===1?"middle":"start")+'">'+dShort(points[0].date)+'</text>'+
    (n>1?'<text class="t" x="'+x(n-1).toFixed(1)+'" y="'+(H-8)+'" text-anchor="end">'+dShort(points[n-1].date)+'</text>':"");
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(label)+'">'+g+(area?'<path class="a" d="'+area+'"/>':"")+(n>1?'<path class="l" d="'+line+'"/>':"")+dots+xl+
    '<circle class="d" cx="'+ex.toFixed(1)+'" cy="'+ey.toFixed(1)+'" r="5"/><text class="e" x="'+Math.min(ex+4,W-4).toFixed(1)+'" y="'+(ey-10).toFixed(1)+'" text-anchor="end">'+nf(vals[n-1],1)+'</text></svg>';
}

/* ---------- views ---------- */
const stat=(l,v,c,sm)=>'<div class="stat'+(c?" "+c:"")+'"><span>'+l+'</span><strong>'+v+'</strong>'+(sm?'<small>'+sm+'</small>':"")+'</div>';
const head=(eyebrow,title,cls)=>{const nv=NAVS.find(n=>n[0]===S.page)||NAVS[1];return '<div class="sheet-head"><i class="tile"><svg viewBox="0 0 24 24" aria-hidden="true">'+nv[2]+'</svg></i><div><div class="eyebrow">'+eyebrow+'</div><h2'+(cls?' class="'+cls+'"':'')+'>'+title+'</h2></div>'+IBTN("here")+'</div>'};
const seg=(group,tabs,cur)=>'<div class="seg" role="tablist">'+tabs.map(t=>'<button type="button" role="tab" data-group="'+group+'" data-tab="'+t[0]+'" aria-selected="'+(cur===t[0])+'">'+t[1]+'</button>').join("")+'</div>';
const CHEV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

function homeTop(I,nx,np){
  const t=todayS(),tp=planOf(t),done=k=>!!(I.byDate[t]&&I.byDate[t].parts[k]),todo=tp.filter(k=>!done(k));
  let h;
  if(tp.length){
    const names=tp.map(k=>partOf(k).label).join(" + ");
    if(todo.length){
      const f=partOf(todo[0]);
      h='<div class="hero"><span>Planned today</span><strong>'+names+'</strong><small>'+(todo.length===tp.length?"Not started yet.":"Still to do: "+todo.map(k=>partOf(k).label).join(", ")+".")+'</small></div>'+
        '<button type="button" class="btn primary" data-go="'+f.key+'" style="width:100%;margin:-4px 0 18px">Start today\'s workout</button>';
    }else h='<div class="hero"><span>Planned today</span><strong>'+names+'</strong><small>All done. Nice work.</small></div>';
  }else if(Object.keys(PLAN.sched).some(d=>d>t&&PLAN.sched[d].length)){
    const nd=Object.keys(PLAN.sched).filter(d=>d>t&&PLAN.sched[d].length).sort()[0],ks=PLAN.sched[nd],exn=[].concat.apply([],ks.map(k=>sessionEx(partOf(k),nd))).map(e=>e.n);
    h='<div class="hero"><span>Next up · '+dShort(nd)+'</span><strong>'+namesOf(ks)+'</strong><small>'+(exn.length?esc(exn.slice(0,6).join(", "))+(exn.length>6?" +"+(exn.length-6)+" more":""):"No exercises chosen yet.")+'</small></div>'+
      '<button type="button" class="btn primary" data-planday="'+nd+'" style="width:100%;margin:-4px 0 18px">'+(exn.length?"View plan":"Choose exercises")+'</button>';
  }else if(AF().plan){
    h='';
  }else{
    const gp=groupOf(nx.key);
    h='<div class="hero"><span>Next up</span><strong>'+namesOf(gp)+'</strong><small>'+(nx.last?(gp.length>1?np.label+" last trained ":"Last trained ")+agoLong(nx.last)+".":"You haven't trained "+(gp.length>1?np.label.toLowerCase()+" ":"this ")+"yet.")+'</small></div>'+
      '<button type="button" class="btn primary" data-go="'+nx.key+'" style="width:100%;margin:-4px 0 18px">Train '+np.label.toLowerCase()+'</button>';
  }
  const ahead=Object.keys(PLAN.sched).filter(d=>d>t).sort().slice(0,5);
  h+='<div class="eyebrow" style="margin:0 0 10px">Coming up</div>';
  if(ahead.length){
    h+='<div class="rows" style="margin-bottom:18px">'+ahead.map(d=>{
      const ks=PLAN.sched[d];
      return '<button type="button" class="line" data-planday="'+d+'"><div class="h"><span>'+dShort(d)+'</span><b>'+ks.length+(ks.length===1?" body part":" body parts")+'</b></div><div class="s">'+ks.map(k=>partOf(k).label).join(", ")+'</div></button>';
    }).join("")+'</div>';
  }else{
    h+='<p class="note" style="margin:0 0 12px">Nothing planned yet.</p><button type="button" class="btn" data-planday="'+t+'" style="width:100%;margin-bottom:18px">Plan the days ahead</button>';
  }
  return h;
}
function goalsBlock(I){
  const all=PARTS.every(x=>goalOf(x.key)===goalOf(PARTS[0].key)),cur=goalOf(PARTS[0].key);
  return '<div class="goals">'+PARTS.map(p=>{
    const g=goalOf(p.key),w=I.part[p.key].wk,lc=p.label.toLowerCase();
    return '<div class="grow"><span class="gl"><b>'+p.label+'</b><small>'+w+' of '+g+' sets this week</small></span><div class="step"><button type="button" data-goalp="'+p.key+'|-1" aria-label="Lower '+lc+' goal">−</button>'+
      '<input type="number" data-goalin="'+p.key+'" inputmode="numeric" step="1" min="1" max="40" value="'+g+'" aria-label="Weekly sets goal for '+lc+'"><button type="button" data-goalp="'+p.key+'|1" aria-label="Raise '+lc+' goal">+</button></div></div>';
  }).join("")+'<div class="chips gall" role="group" aria-label="Set every body part to"><span>Set all to</span>'+[8,10,12,15,20].map(n=>'<button type="button" data-goalall="'+n+'" aria-pressed="'+(all&&cur===n)+'">'+n+'</button>').join("")+'</div></div>';
}
function groupsBlock(){
  const gs=PLAN.groups.filter(g=>g.length),rows=gs.concat(gs.length<6?[[]]:[]);
  return '<div class="control"><div class="h"><label>Training days</label></div><p class="note" style="margin:-6px 0 12px">Body parts you train in the same session. They share one day in Train and stay separate rows in the Body parts list.</p>'+
    rows.map((g,i)=>'<div class="tday"><div class="th">'+(g.length?"Day "+(i+1):"Another day")+'</div><div class="chips" role="group" aria-label="'+(g.length?"Body parts in day "+(i+1):"Start another training day")+'">'+
      PARTS.map(p=>'<button type="button" data-grp="'+i+'|'+p.key+'" aria-pressed="'+(g.indexOf(p.key)>=0)+'">'+p.label+'</button>').join("")+'</div></div>').join("")+'</div>';
}
function welcome(){
  if(Object.keys(SESS).length||LS.get("aether-gym-welcome")==="1")return "";
  const st=[["Open Workout and start","Tap Start Empty Workout, or start one of your routines."],
    ["Choose your exercises","Tap each exercise you plan to do, then press Start session."],
    ["Add weight, reps and sets","Open an exercise, set the weight and reps, then tap Log set. Tap it once for every set."],
    ["Plan ahead","Use Calendar to set which body parts you train on which days."]];
  return '<section class="welcome"><div class="wh"><b>Getting started</b><button type="button" class="wx" data-welcome="hide" aria-label="Hide the getting started guide">Got it</button></div><ol>'+
    st.map((x,i)=>'<li><span class="n">'+(i+1)+'</span><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span></li>').join("")+'</ol>'+
    '<div class="wtour"><button type="button" class="btn" data-tourstart>Take the quick tour</button><span>Tap <b>i</b> anywhere for help</span></div></section>';
}

/* ---------- simplified shell: Home / Workout / Profile ---------- */
const WS_KEY="aether-gym-ws";
function wStart(){try{const j=JSON.parse(LS.get(WS_KEY)||"null");return j&&j.d===todayS()?j.t:null}catch(e){return null}}
function wBegin(){if(!wStart())LS.set(WS_KEY,JSON.stringify({d:todayS(),t:Date.now()}))}
function wEnd(){LS.set(WS_KEY,"")}
function durText(){const s=wStart();if(!s)return "0:00";const x=Math.max(0,Math.floor((Date.now()-s)/1000)),h=Math.floor(x/3600),m=Math.floor(x%3600/60),q=x%60;return h?h+":"+pad(m)+":"+pad(q):m+":"+pad(q)}
setInterval(()=>{const el=sheet.querySelector("[data-wdur]");if(el)el.textContent=durText();const m=sheet.querySelector("[data-mdur]");if(m)m.textContent=durText()},1000);
const navOf=p=>p==="home"?"home":(p==="workout"||p==="train")?"workout":p==="cardio"?"cardio":p==="cal"?"cal":"profile";
const CHEVD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEVL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function miniBar(){
  if(!wStart()||S.page==="train"||!S.chosen)return "";
  const d=todayS(),P=partOf(S.part),f=dayParts(d,P.key).map(k=>sessionEx(partOf(k),d)).reduce((a,b)=>a.concat(b),[])[0];
  return '<div class="minibar"><button type="button" class="mb-up" data-wresume aria-label="Resume workout">'+CHEVD.replace("M6 9 6 6 6-6","m6 15 6-6 6 6")+'</button><span class="mb-t"><b><i></i>Workout <em data-mdur>'+durText()+'</em></b><small>'+esc(f?f.n:P.label)+'</small></span><button type="button" class="mb-x" data-trainexit="discard" aria-label="Discard workout"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
}
function recentFeed(n){
  const I=idx(),ds=I.dates.concat(Object.keys(CARDIO)).filter((d,i,a)=>a.indexOf(d)===i).sort().reverse().slice(0,n);
  if(!ds.length)return '<p class="note">No workouts yet. Tap Workout to start one.</p>';
  return ds.map(d=>{const b=I.byDate[d],ps=b?PARTS.filter(p=>b.parts[p.key]).map(p=>p.label).join(" + "):"Cardio";
    return '<div class="wcard"><div class="wch"><b>'+(ps||"Workout")+'</b><small>'+dShort(d)+'</small></div>'+daySummary(d)+'</div>'}).join("");
}
function weekStrip(I){
  const t=todayS(),ws=wkStart(t),L=["M","T","W","T","F","S","S"];let h='<div class="wkrow">';
  for(let i=0;i<7;i++){const d=addDays(ws,i),on=!!I.byDate[d]||!!CARDIO[d],pl=!on&&d>=t&&planOf(d).length>0;
    h+='<span class="'+(on?"on ":"")+(pl?"plan ":"")+(d===t?"today":"")+'"><i></i><b>'+L[i]+'</b></span>'}
  return h+'</div>';
}
function viewHome(){
  const I=idx(),nx=nextUp(),np=partOf(nx.key),hp=!!AF().hideProgress,wk=I.dates.filter(d=>d>=wkStart(todayS())&&d<=todayS()).length;
  return '<div class="ptitle"><h1>Home</h1></div>'+welcome()+
    '<div class="wkcard"><div><small>This week</small><b>'+wk+(wk===1?" workout":" workouts")+'</b></div>'+weekStrip(I)+'</div>'+
    assignCard()+homeTop(I,nx,np)+
    '<div class="eyebrow" style="margin:6px 0 10px">Recent workouts</div>'+recentFeed(6);
}
const STP=[["7","Last 7 days"],["30","Last 30 days"],["90","Last 3 months"],["365","Last year"]];
function aggR(from,to){
  const I=idx(),r={w:0,sets:0,vol:0,cm:0,parts:{}};PARTS.forEach(p=>r.parts[p.key]=0);
  I.dates.forEach(d=>{if(d<from||d>to)return;const b=I.byDate[d];r.w++;r.sets+=b.sets;r.vol+=b.vol;PARTS.forEach(p=>{if(b.parts[p.key])r.parts[p.key]+=b.parts[p.key].sets})});
  Object.keys(CARDIO).forEach(d=>{if(d>=from&&d<=to)r.cm+=CARDIO[d].reduce((a,b)=>a+b.min,0)});
  return r;
}
function periodAgg(){const n=parseInt(S.stp||"30",10),t=todayS();return {cur:aggR(addDays(t,-(n-1)),t),prev:aggR(addDays(t,-(2*n-1)),addDays(t,-n)),n:n}}
const periodChips=()=>'<div class="chips libchips">'+STP.map(x=>'<button type="button" data-stp="'+x[0]+'" aria-pressed="'+((S.stp||"30")===x[0])+'">'+x[1]+'</button>').join("")+'</div>';
function cmpCards(A){
  const c=(l,a,b)=>'<div class="scard"><small>'+l+'</small><b>'+a+'</b><em>→ '+b+'</em></div>';
  return '<div class="sgrid">'+c("Workouts",A.cur.w,A.prev.w)+c("Cardio",A.cur.cm+" min",A.prev.cm+" min")+c("Volume",vol(A.cur.vol),vol(A.prev.vol))+c("Sets",A.cur.sets,A.prev.sets)+'</div>';
}
function radarSvg(A){
  const n=PARTS.length,R=105,cx=160,cy=150;let mx=1;PARTS.forEach(p=>{mx=Math.max(mx,A.cur.parts[p.key],A.prev.parts[p.key])});
  const pt=(i,f)=>{const a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*R*f,cy+Math.sin(a)*R*f]};
  let g="";for(let k=1;k<=5;k++)g+='<polygon points="'+PARTS.map((p,i)=>pt(i,k/5).join(",")).join(" ")+'" fill="none" stroke="var(--line-2)" stroke-width="1"/>';
  PARTS.forEach((p,i)=>{const q=pt(i,1);g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="var(--line)"/>'});
  const poly=(o,st,fi)=>'<polygon points="'+PARTS.map((p,i)=>pt(i,Math.max(.03,o.parts[p.key]/mx)).join(",")).join(" ")+'" fill="'+fi+'" stroke="'+st+'" stroke-width="2" stroke-linejoin="round"/>';
  g+=poly(A.prev,"var(--faint)","none")+poly(A.cur,"var(--tint)","var(--tint-soft)");
  PARTS.forEach((p,i)=>{const q=pt(i,1.22);g+='<text x="'+q[0]+'" y="'+q[1]+'" text-anchor="middle" dominant-baseline="middle" fill="var(--muted)" font-size="13">'+p.label+'</text>'});
  return '<svg class="radar" viewBox="0 0 320 300" role="img" aria-label="Muscle distribution chart">'+g+'</svg><div class="rleg"><span><i style="background:var(--tint)"></i>Current</span><span><i style="background:var(--faint)"></i>Previous</span></div>';
}
function bodySvg(sets){
  let mx=1;PARTS.forEach(p=>{mx=Math.max(mx,sets[p.key]||0)});
  const f=k=>{const v=(sets[k]||0)/mx;return v?'var(--tint)" fill-opacity="'+(.25+.7*v).toFixed(2):'var(--line-2)" fill-opacity="1'};
  const sh=(k,d)=>'<path d="'+d+'" fill="'+f(k)+'"/>';
  const front='<g transform="translate(0,0)"><circle cx="80" cy="26" r="16" fill="var(--line-2)"/>'+
    sh("shoulders","M52 56c-12 2-18 10-18 22l14-2 6-18zM108 56c12 2 18 10 18 22l-14-2-6-18z")+
    sh("chest","M56 58h22v34H58c-6-8-6-24-2-34zM82 58h22c4 10 4 26-2 34H82z")+
    sh("core","M60 96h40v50c-10 8-30 8-40 0z")+
    sh("arms","M32 82l14-4 4 56-12 4zM128 82l-14-4-4 56 12 4z")+
    sh("legs","M58 150h20l-2 100-14 2zM82 150h20l-4 104-14-2z")+'</g>';
  const back='<g transform="translate(180,0)"><circle cx="80" cy="26" r="16" fill="var(--line-2)"/>'+
    sh("shoulders","M52 56c-12 2-18 10-18 22l14-2 6-18zM108 56c12 2 18 10 18 22l-14-2-6-18z")+
    sh("back","M54 58h52c4 24 0 56-8 82H62c-8-26-12-58-8-82z")+
    sh("arms","M32 82l14-4 4 56-12 4zM128 82l-14-4-4 56 12 4z")+
    sh("core","M62 142h36v12H62z")+
    sh("legs","M58 156h20l-2 96-14 2zM82 156h20l-4 98-14-2z")+'</g>';
  return '<svg class="bodymap" viewBox="0 0 340 270" role="img" aria-label="Muscles worked this week">'+front+back+'<text x="80" y="266" text-anchor="middle" fill="var(--faint)" font-size="11">Front</text><text x="260" y="266" text-anchor="middle" fill="var(--faint)" font-size="11">Back</text></svg>';
}
function statsMenu(){
  const it=(k,t,d)=>'<button type="button" class="smi" data-stview="'+k+'"><span><b>'+t+'</b><small>'+d+'</small></span><i>›</i></button>';
  return '<div class="ptitle"><h1>Statistics</h1></div><div class="eyebrow" style="margin:0 0 6px">Advanced statistics</div><div class="smenu">'+
    it("sets","Set count per muscle group","Number of sets logged for each muscle group.")+
    it("radar","Muscle distribution (Chart)","Compare your current and previous muscle distributions.")+
    it("body","Muscle distribution (Body)","Weekly heat map of muscles worked.")+
    it("main","Main exercises","List of exercises you do most often.")+
    it("month","Monthly report","Recap of your monthly workouts and statistics.")+
    it("pbs","Personal bests and goals","Records, last trained and weekly set goals.")+'</div>';
}
function viewStats(){
  const v=S.st;if(!v)return statsMenu();
  const t=todayS(),I=idx();let h="";
  if(v==="sets"||v==="radar"){
    const A=periodAgg();
    h='<div class="ptitle"><h1>'+(v==="sets"?"Set count":"Muscle distribution")+'</h1></div>'+periodChips();
    if(v==="radar")h+=radarSvg(A)+cmpCards(A);
    else{let mx=1;PARTS.forEach(p=>{mx=Math.max(mx,A.cur.parts[p.key],A.prev.parts[p.key])});
      h+='<div class="rows">'+PARTS.map(p=>{const c=A.cur.parts[p.key],q=A.prev.parts[p.key];
        return '<div class="line"><div class="h"><span>'+p.label+'</span><b>'+c+(c===1?" set":" sets")+'<em>prev '+q+'</em></b></div><div class="bar2"><i style="width:'+(c/mx*100).toFixed(1)+'%"></i></div></div>'}).join("")+'</div>'+cmpCards(A);}
  }else if(v==="body"){
    const a=aggR(addDays(t,-6),t);
    h='<div class="ptitle"><h1>Muscles this week</h1></div>'+bodySvg(a.parts)+'<div class="rows">'+PARTS.map(p=>'<div class="line"><div class="h"><span>'+p.label+'</span><b>'+a.parts[p.key]+' sets</b></div></div>').join("")+'</div><p class="foot">Last 7 days. Darker means more sets.</p>';
  }else if(v==="main"){
    const L=Object.keys(I.by).map(id=>{const l=I.by[id];return {n:l[l.length-1].e.n,id:id,s:l.length,sets:l.reduce((a,x)=>a+x.e.sets.length,0),b:I.best[id]}}).sort((a,b)=>b.s-a.s||b.sets-a.sets).slice(0,20);
    h='<div class="ptitle"><h1>Main exercises</h1></div>'+(L.length?'<div class="rows">'+L.map((x,i)=>'<div class="line"><div class="h"><span>'+(i+1)+'. '+esc(x.n)+'<div class="s">'+x.s+(x.s===1?" session":" sessions")+' · '+x.sets+' sets'+(x.b?' · best '+fset(x.b.set,0):'')+'</div></span></div></div>').join("")+'</div>':'<p class="note">Log a workout and your most used exercises appear here.</p>');
  }else if(v==="month"){
    const ym=S.stm||t.slice(0,7),y=+ym.slice(0,4),mo=+ym.slice(5,7),first=ym+"-01",days=[];
    for(let d=first;d.slice(0,7)===ym;d=addDays(d,1))days.push(d);
    const last=days[days.length-1],a=aggR(first,last),pm=mo===1?(y-1)+"-12":y+"-"+pad(mo-1),nm=mo===12?(y+1)+"-01":y+"-"+pad(mo+1);
    let st=0;days.forEach(d=>{st+=stepsOf(d)||0});
    const act=days.filter(d=>I.byDate[d]||CARDIO[d]).length;
    const ex={};days.forEach(d=>{const b=I.byDate[d];if(b)Object.keys(b.parts).forEach(k=>b.parts[k].ex.forEach(e=>{ex[e.n]=(ex[e.n]||0)+e.sets.length}))});
    const top=Object.keys(ex).sort((p,q)=>ex[q]-ex[p]).slice(0,5),pbs=I.pbs.filter(p=>p.date>=first&&p.date<=last);
    const lbl=new Date(y,mo-1,1).toLocaleDateString("en-GB",{month:"long",year:"numeric"});
    h='<div class="ptitle"><h1>Monthly report</h1></div><div class="datebar"><button type="button" data-stm="'+pm+'" aria-label="Previous month">‹</button><div><b>'+lbl+'</b></div><button type="button" data-stm="'+nm+'" aria-label="Next month"'+(nm>t.slice(0,7)?" disabled":"")+'>›</button></div>'+
      '<div class="sgrid"><div class="scard"><small>Workouts</small><b>'+a.w+'</b></div><div class="scard"><small>Active days</small><b>'+act+'</b></div><div class="scard"><small>Volume</small><b>'+vol(a.vol)+'</b></div><div class="scard"><small>Sets</small><b>'+a.sets+'</b></div><div class="scard"><small>Cardio</small><b>'+a.cm+' min</b></div><div class="scard"><small>Steps</small><b>'+nfmt(st)+'</b></div></div>'+
      '<div class="mgrid">'+days.map(d=>'<span class="'+(I.byDate[d]?"on":(CARDIO[d]?"cd":""))+'" title="'+d+'">'+(+d.slice(8))+'</span>').join("")+'</div>'+
      '<div class="eyebrow" style="margin:18px 0 8px">Top exercises</div>'+(top.length?'<div class="rows">'+top.map(n=>'<div class="line"><div class="h"><span>'+esc(n)+'</span><b>'+ex[n]+' sets</b></div></div>').join("")+'</div>':'<p class="note" style="margin-top:0">No weight workouts this month.</p>')+
      (pbs.length?'<div class="eyebrow" style="margin:18px 0 8px">Personal bests</div><div class="rows">'+pbs.slice(0,8).map(e=>'<div class="line"><div class="h"><span>'+esc(e.n)+'<div class="s">'+dShort(e.date)+'</div></span><b>'+fset(e.set,e.bw)+'</b></div></div>').join("")+'</div>':'');
  }else{h=statsPB()}
  return h;
}

function statsPB(){
  const I=idx(),nx=nextUp(),hp=!!AF().hideProgress;
  const rows=PARTS.map(p=>{
    const st=I.part[p.key],share=I.tot30?st.sets30/I.tot30*100:0;
    return '<div class="line"><div class="h"><span>'+p.label+'</span><b>'+st.sets30+' sets<em>'+share.toFixed(0)+'%</em></b></div>'+
      '<div class="bar2"><i style="width:'+share.toFixed(1)+'%"></i></div><div class="s">Last trained '+agoLong(st.last)+'</div></div>';
  }).join("");
  const recent=I.pbs.slice(0,8).map(e=>'<div class="line"><div class="h"><span>'+esc(e.n)+'<div class="s">'+dShort(e.date)+'</div></span><b>'+fset(e.set,e.bw)+'</b></div></div>').join("");
  return '<div class="ptitle"><h1>Personal bests</h1></div>'+
    (hp?'':'<div class="eyebrow" style="margin:0 0 10px">Last 30 days</div><div class="rows">'+rows+'</div>')+
    '<div class="eyebrow" style="margin:20px 0 10px">Personal bests</div>'+(recent?'<div class="rows">'+recent+'</div>':'<p class="note" style="margin-top:0">No personal bests yet. Beat the top set of an earlier session and it shows up here.</p>')+
    (hp?'':'<p class="foot">Share is each body part\'s portion of your sets over the last 30 days. Volume is weight × reps.</p>');
}
function viewWorkout(){
  const I=idx(),t=todayS(),c=ASSIGN.plan,act=wStart()&&S.chosen;
  let h='<div class="ptitle"><h1>Workout</h1></div>';
  if(act)h+='<button type="button" class="startbtn resume" data-wresume><b>Resume workout</b><small data-mdur>'+durText()+'</small></button>';
  else h+='<button type="button" class="startbtn" data-wstart><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Start Empty Workout</button>';
  const tp=planOf(t).filter(k=>!(I.byDate[t]&&I.byDate[t].parts[k]));
  if(tp.length){
    const ex=[].concat.apply([],tp.map(k=>sessionEx(partOf(k),t))).map(e=>e.n);
    h+='<div class="eyebrow" style="margin:22px 0 10px">Planned today</div><div class="rcard"><div class="rh"><b>'+namesOf(tp)+'</b></div><p class="rs">'+(ex.length?esc(ex.join(", ")):"Choose your exercises when you start.")+'</p><button type="button" class="btn primary" data-go="'+tp[0]+'">Start planned workout</button></div>';
  }
  h+='<div class="eyebrow" style="margin:22px 0 10px">Routines</div>';
  if(c&&c.sessions&&c.sessions.length){
    h+=c.sessions.map((x,i)=>{
      const imgs=x.ex.map(e=>c.lib.find(m=>m.id===e.id)).filter(Boolean).slice(0,6);
      return '<div class="rcard"><div class="rh"><b>'+esc(x.name)+'</b></div><p class="rs">'+(x.ex.length?esc(imgs.map(m=>m.n).join(", ")):namesOf(x.parts))+'</p>'+
        (imgs.length?'<div class="rimgs">'+imgs.map(m=>'<img src="'+m.img+'" alt="" loading="lazy">').join("")+'</div>':"")+
        '<button type="button" class="btn primary" '+(x.ex.length?'data-asstart="'+i+'"':'data-rstart="'+i+'"')+'>Start Routine</button></div>';
    }).join("");
  }else h+='<p class="note">No routines yet. Tap Start Empty Workout, or plan days in Calendar.</p>';
  h+='<div class="eyebrow" style="margin:22px 0 10px">More</div><div class="rows"><button type="button" class="line" data-navgo="train"><div class="h"><span>Train by body part</span><b>›</b></div></button><button type="button" class="line" data-navgo="cal"><div class="h"><span>Plan ahead in Calendar</span><b>›</b></div></button></div>';
  return h;
}
function viewProfile(){
  const I=idx(),t=todayS(),nm=(S.email||"").split("@")[0]||"You",ws=wkStart(t);
  const wk=I.dates.filter(d=>d>=ws&&d<=t).length;
  let sk=0,dd=I.byDate[t]?t:addDays(t,-1);while(I.byDate[dd]){sk++;dd=addDays(dd,-1)}
  let bars="",mx=1;const W=[];
  for(let i=7;i>=0;i--){const a=addDays(ws,-7*i),b=addDays(a,6),n=I.dates.filter(d=>d>=a&&d<=b).length;W.push(n);if(n>mx)mx=n}
  bars='<div class="wbars">'+W.map((n,i)=>'<span><i style="height:'+Math.round(6+n/mx*54)+'px"></i><b>'+n+'</b></span>').join("")+'</div>';
  const tile=(k,l)=>'<button type="button" class="dtile" data-navgo="'+k+'">'+l+'</button>';
  return '<div class="prow"><div class="avatar">'+esc(nm.charAt(0).toUpperCase())+'</div><div class="pnm"><b>'+esc(nm)+'</b><div class="pst"><span><small>Workouts</small>'+I.dates.length+'</span><span><small>This week</small>'+wk+'</span><span><small>Streak</small>'+sk+'</span></div></div></div>'+
    '<div class="pchart"><small>Workouts per week · last 8 weeks</small>'+bars+'</div>'+
    '<div class="eyebrow" style="margin:6px 0 10px">Dashboard</div><div class="dgrid">'+tile("stats","Statistics")+tile("cal","Calendar")+tile("cardio","Cardio and steps")+tile("photos","Progress photos")+'</div>'+
    '<button type="button" class="dtile wide" data-navgo="settings">Settings and account</button>';
}
function backBar(){
  if(S.page==="stats"&&S.st)return '<button type="button" class="backbar" data-navgo="stats">'+CHEVL+'Statistics</button>';
  const to={stats:"profile",photos:"profile",settings:"profile"}[S.page];
  if(!to)return "";
  return '<button type="button" class="backbar" data-navgo="'+to+'">'+CHEVL+(to==="profile"?"Profile":"Workout")+'</button>';
}
function libList(){
  const q=(S.libQ||"").toLowerCase().trim(),sel=S.libSel||[],pf=S.libPart=="cardio"?"":(S.libPart||"");let h="";
  PARTS.forEach(p=>{if(pf&&pf!==p.key)return;
    const L=exList(p.key).filter(x=>!q||x.n.toLowerCase().indexOf(q)>=0);if(!L.length)return;
    h+='<div class="eyebrow libp">'+p.label+'</div>'+L.map(ex=>{const on=sel.indexOf(ex.id)>=0;
      return '<button type="button" class="libx'+(on?" on":"")+'" data-libsel="'+ex.id+'" aria-pressed="'+on+'"><span class="lbar"></span><b>'+esc(ex.n)+'</b>'+(on?'<i>✓</i>':'')+'</button>'}).join("")});
  const pz=[];PARTS.forEach(p=>exListAll(p.key).forEach(x=>{if(isHidden(x.id)&&(!q||x.n.toLowerCase().indexOf(q)>=0)&&(!pf||pf===p.key))pz.push(x)}));
  if(pz.length)h+='<div class="eyebrow libp">Paused</div>'+pz.map(x=>'<div class="libx paused"><span class="lbar"></span><b>'+esc(x.n)+'</b><button type="button" class="btn sm" data-hide="'+x.id+'">Resume</button></div>').join("");
  return h||'<p class="note">No exercises match.</p>';
}
function libView(){
  const sel=S.libSel||[];
  return '<div class="logbar"><button type="button" class="lb-min" data-libclose aria-label="Back">'+CHEVL+'</button><b>Add Exercise</b></div>'+
    '<input type="search" class="libq" data-libq placeholder="Search exercises" autocomplete="off" value="'+esc(S.libQ||"")+'">'+
    '<div class="chips libchips"><button type="button" data-libpart="" aria-pressed="'+!S.libPart+'">All</button>'+PARTS.map(p=>'<button type="button" data-libpart="'+p.key+'" aria-pressed="'+(S.libPart===p.key)+'">'+p.label+'</button>').join("")+'<button type="button" data-libpart="cardio" aria-pressed="'+(S.libPart==="cardio")+'">Cardio</button></div>'+
    (S.libPart==="cardio"?'<p class="note">Cardio is saved on the same day as your exercises.</p>'+cardioForm(true,cardDate()):'<div id="liblist">'+libList()+'</div>')+
    (S.libPart==="cardio"?'':'<div class="pickbar"><button type="button" class="btn primary" data-libadd'+(sel.length?"":" disabled")+'>'+(sel.length?"Add "+sel.length+(sel.length===1?" exercise":" exercises"):"Select exercises")+'</button></div>');
}
function logScreen(P,d,I){
  const isToday=d===todayS(),bd=I.byDate[d],dps=dayParts(d,P.key),anySets=!!(SESS[d]&&Object.keys(SESS[d].ex).length);
  let h='<div class="logbar"><button type="button" class="lb-min" data-trainexit="min" aria-label="Minimise workout">'+CHEVD+'</button><b>Log Workout</b><button type="button" class="lb-fin" data-trainexit="finish">Finish</button></div>'+
    '<div class="lstats"><div><span>Duration</span><b data-wdur>'+(isToday?durText():"—")+'</b></div><div><span>Volume</span><b>'+vol(bd?bd.vol:0)+'</b></div><div><span>Sets</span><b>'+(bd?bd.sets:0)+'</b></div></div>';
  if(!isToday)h+='<div class="datebar"><button type="button" data-date="-1" aria-label="Previous day">‹</button><div><b>'+dShort(d)+'</b><small>'+agoLong(d)+'</small></div><button type="button" data-date="1" aria-label="Next day">›</button></div>';
  if(S.undo&&S.undo.d===d)h+='<div class="unpicked" role="status"><span>Removed <b>'+esc(S.undo.n)+'</b> from this session</span><button type="button" data-undopick>Undo</button></div>';
  const list=[].concat.apply([],dps.map(k=>sessionEx(partOf(k),d)));
  h+=list.map(ex=>exCard(ex,d,I)).join("");
  (CARDIO[d]||[]).forEach(b=>{h+='<div class="xc cx"><div class="xh"><span class="xi">♥</span><b>'+machOf(b.m)[1]+'</b><button type="button" class="xm" data-cdel="'+d+'|'+b.id+'" aria-label="Delete this cardio entry"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div><p class="rs">'+fmtCardio(b)+'</p></div>'});
  dps.filter(k=>!sessionEx(partOf(k),d).length&&list.length).forEach(k=>{h+='<button type="button" class="addset big" data-pickopen="'+k+'">+ Choose '+partOf(k).label.toLowerCase()+' exercises</button>'});
  if(S.addEx)h+=newExForm();
  h+='<button type="button" class="addset big" data-libopen>+ Add Exercise</button>'+(S.addEx?'':'<button type="button" class="addset" data-addex="open">+ New custom exercise</button>');
  if(!anySets)h+='<button type="button" class="cancelw" data-trainexit="discard">Cancel Workout</button>';
  return h;
}

function dayBar(P,d){
  const parts=dayParts(d,P.key),I=idx(),rest=PARTS.filter(x=>parts.indexOf(x.key)<0),combo=parts.length>1&&!S.pickKey&&parts.every(k=>sessionEx(partOf(k),d).length>0);
  let locked=false;
  let h='<div class="daybar" role="group" aria-label="Body parts in this session">'+parts.map(k=>{
    const bp=I.byDate[d]&&I.byDate[d].parts[k],n=bp?bp.sets:0,can=parts.length>1&&!n;
    if(parts.length>1&&n)locked=true;
    return '<div class="dpw'+(can?' hasx':'')+'"><button type="button" class="dp" data-dpart="'+k+'" aria-pressed="'+(!combo&&k===P.key)+'"'+(combo?' title="Jump to '+partOf(k).label+'"':'')+'><b>'+partOf(k).label+'</b><small>'+(n?n+(n===1?" set":" sets"):"no sets yet")+'</small></button>'+
      (can?'<button type="button" class="dpx" data-dprem="'+k+'" aria-label="Remove '+partOf(k).label+' from today\'s session"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>':'')+'</div>';
  }).join("")+'</div>';
  if(rest.length)h+='<div class="dpmore" role="group" aria-label="Add a body part to today\'s session"><span>Also train today</span>'+rest.map(x=>'<button type="button" class="dpa" data-dpadd="'+x.key+'">+ '+x.label+'</button>').join("")+'</div>';
  if(locked)h+='<p class="note dpnote">A part with sets logged today stays in the session.</p>';
  return h;
}
/* Train starts with nothing chosen: every body part with how far behind it is this week, and a recommendation. */
function trainNeeds(){
  const I=idx(),t=todayS(),dow=(diff(t,wkStart(t))+1)/7,pl=planOf(t);
  return PARTS.map(p=>{
    const st=I.part[p.key],g=goalOf(p.key),wk=st.wk,ago=st.last?diff(t,st.last):999;
    const pct=g?wk/g:1,exp=Math.min(1,dow),behind=Math.max(0,Math.round(g*exp-wk));
    const today=!!(I.byDate[t]&&I.byDate[t].parts[p.key]);
    return {p:p,wk:wk,g:g,pct:pct,ago:ago,last:st.last,behind:behind,planned:pl.indexOf(p.key)>=0,today:today,score:(1-Math.min(1,pct))*10+Math.min(ago,14)/2+(pl.indexOf(p.key)>=0?3:0)};
  });
}
function trainPicker(){
  const t=todayS(),I=idx(),tp=planOf(t),done=PARTS.filter(p=>I.byDate[t]&&I.byDate[t].parts[p.key]);
  let h='<div class="ptitle"><h1>Train</h1></div>';
  if(tp.length){
    const ex=[].concat.apply([],tp.map(k=>sessionEx(partOf(k),t))).map(e=>e.n);
    h+='<div class="eyebrow" style="margin:0 0 10px">Planned for today</div><div class="rcard"><div class="rh"><b>'+namesOf(tp)+'</b></div><p class="rs">'+(ex.length?esc(ex.join(", ")):"Your exercises are not chosen yet. You will pick them next.")+'</p><button type="button" class="btn primary" data-trainpick="'+tp[0]+'">Start today\'s workout</button></div>';
  }
  if(done.length)h+='<div class="rcard"><div class="rh"><b>Today so far: '+done.map(p=>p.label).join(" + ")+'</b></div><p class="rs">Pick up where you left off.</p><button type="button" class="btn" data-trainpick="'+done[0].key+'">Continue</button></div>';
  h+='<div class="eyebrow" style="margin:18px 0 10px">'+(tp.length?"Or train something else":"Pick a body part")+'</div><div class="tp-grid">'+PARTS.map(p=>{
    const st=tp.indexOf(p.key)>=0?'<span class="tp-tag on">Planned</span>':done.indexOf(p)>=0?'<span class="tp-tag ok">Today</span>':"";
    return '<button type="button" class="tp-part" data-trainpick="'+p.key+'"><span class="tp-h"><b>'+p.label+'</b>'+st+'</span></button>'}).join("")+'</div>';
  return h;
}
function viewTrain(){
  if(!S.chosen)return trainPicker();
  if(S.lib)return libView();
  {const P0=partOf(S.part),t0=todayS();if(S.dateAuto)S.date=t0;const d0=S.date,I0=idx(),dp=dayParts(d0,P0.key);
   const withEx=dp.filter(k=>sessionEx(partOf(k),d0).length);if(withEx.length&&withEx.indexOf(P0.key)<0&&!S.pickKey){syncWheel(withEx[0]);S.part=withEx[0]}
   const P1=partOf(S.part),need=!!S.pickKey||(!withEx.length&&!(CARDIO[d0]||[]).length);
   if(!need){if(S.dateAuto)wBegin();return logScreen(P1,d0,I0)}}
  return viewTrainOld();
}
function viewTrainOld(){
  const P=partOf(S.part),dd=S.dateAuto?todayS():S.date,dps=dayParts(dd,P.key);
  const tabs=seg("train",[["log","Log"],["history","History"],["records","Records"]],S.tab);
  let body="";
  if(S.tab==="log")body=trainLog(P);else if(S.tab==="history")body=trainHistory(P);else body=trainRecords(P);
  const anySets=!!(SESS[dd]&&Object.keys(SESS[dd].ex).length);
  const exit='<div class="exitbar"><button type="button" class="btn sm" data-trainexit="back">‹ Body parts</button><button type="button" class="btn sm '+(anySets?"primary":"")+'" data-trainexit="'+(anySets?"finish":"cancel")+'">'+(anySets?"Finish workout":"Cancel workout")+'</button></div>';
  return exit+(dps.length>1?head("Training day",namesOf(dps),dps.length>2?"long":""):head("Body part",P.label))+dayBar(P,dd)+tabs+body;
}
function newExForm(){
  return '<div class="addcard addex"><label class="l" for="newEx">Exercise name</label><input type="text" id="newEx" maxlength="40" placeholder="e.g. Smith machine press" value="'+esc(S.newName)+'" autocomplete="off">'+
    '<div class="chips" style="margin:12px 0"><button type="button" data-bwtoggle aria-pressed="'+S.newBw+'">Bodyweight exercise</button></div>'+
    '<div class="btns"><button type="button" class="btn primary" data-addex="save">Add exercise</button><button type="button" class="btn" data-addex="cancel">Cancel</button></div>'+
    '<p class="msg err" role="status">'+(S.msgFor==="__new"?esc(S.msg):"")+'</p></div>';
}
function pickView(P,d,I,isToday){
  const all=exList(P.key),sel=pickIds(d),R=coachPlan(P.key,d),rec={};
  R.picks.forEach(pk=>{rec[pk.id]=1});
  const n=all.filter(x=>sel.indexOf(x.id)>=0||hasSetsOn(d,x.id)).length;
  const started=all.some(x=>hasSetsOn(d,x.id)),pd=prevDayFor(P.key,d,I);
  let h='<div class="pickhead"><b>'+(S.manage?"Edit your exercise list":(isToday?"Choose today's exercises":"Choose exercises for "+dShort(d)))+'</b><small>'+(S.manage?"Hide anything your gym does not have. Show brings it back. Your history is never deleted.":"Tap each exercise you plan to do so it gets a tick, then press Start session at the bottom. You can still add more later.")+'</small></div>';
  if(!S.manage)h+=coachCard(P,d,I);
  h+='<div class="chips pkchips">'+(S.manage?"":(pd?'<button type="button" data-pickset="prev">Same as '+(diff(d,pd)===1?"yesterday":dShort(pd))+'</button>':"")+'<button type="button" data-pickset="all">Select all</button><button type="button" data-pickset="clear">Clear</button>')+'<button type="button" data-pickset="manage" aria-pressed="'+S.manage+'">Edit list</button></div>';
  h+='<div class="pklist" role="group" aria-label="Exercises">';
  if(S.manage){
    exListAll(P.key).forEach(ex=>{
      const hid=isHidden(ex.id),dn=hasSetsOn(d,ex.id);
      h+='<div class="pk mg'+(hid?" off":"")+'"><span class="pt"><b>'+esc(ex.n)+'</b><small>'+(dn?"Logged on this day":(hid?"Hidden from your list":(regionOf(ex.id)||"Shown in your list")))+'</small></span><button type="button" class="btn sm" data-hide="'+ex.id+'"'+(dn?" disabled":"")+'>'+(hid?"Show":"Hide")+'</button></div>';
    });
  }else all.forEach(ex=>{
    const done=SESS[d]&&SESS[d].ex[ex.id]&&SESS[d].ex[ex.id].sets.length,on=done||sel.indexOf(ex.id)>=0;
    const list=(I.by[ex.id]||[]).filter(z=>z.date!==d),le=list.length?list[list.length-1]:null;
    const last=done?done+(done===1?" set":" sets")+" logged on this day":(le?"Last: "+fset(le.e.sets[le.e.sets.length-1],ex.bw)+" · "+dShort(le.date):"Not logged yet"),rg=regionOf(ex.id);
    h+='<label class="pk'+(on?" on":"")+'"><input type="checkbox" data-pick="'+ex.id+'"'+(on?" checked":"")+(done?" disabled":"")+'><span class="pt"><b>'+esc(ex.n)+'</b>'+(rg?'<small class="rg">'+esc(rg)+'</small>':"")+'<small>'+esc(last)+'</small></span>'+
      (isUni(ex.id)?'<span class="lr">L/R</span>':"")+(rec[ex.id]?'<span class="cp">Coach pick</span>':"")+'</label>';
  });
  h+='</div>';
  h+=S.addEx?newExForm():'<button type="button" class="btn addex" data-addex="open" style="width:100%">+ New exercise</button>';
  if(S.manage)return h+'<div class="pickbar"><button type="button" class="btn primary" data-pickset="manage">Done editing</button></div>';
  h+='<div class="pickbar"><button type="button" class="btn primary" data-pickgo'+(n?"":" disabled")+'>'+(n?(started?"Done":(isToday?"Start session":"Show these exercises"))+" · "+n+(n===1?" exercise":" exercises"):"Pick at least one exercise")+'</button></div>';
  return h;
}
function trainLog(P){
  const I=idx(),t=todayS();
  if(S.dateAuto)S.date=t;
  const d=S.date,isToday=d===t,bd=I.byDate[d],bp=bd&&bd.parts[P.key];
  let h='<div class="datebar"><button type="button" data-date="-1" aria-label="Previous day">‹</button><div><b>'+dShort(d)+'</b><small>'+(isToday?"Today":agoLong(d))+'</small></div><button type="button" data-date="1" aria-label="Next day"'+(isToday?" disabled":"")+'>›</button></div>';
  if(planOf(d).indexOf(P.key)>=0)h+='<div class="plantag"><span class="pb">Planned</span><span>'+P.label+' is on the plan for this day</span></div>';
  /* more than one part today: choose exercises for each part in turn, then train them all from one queue */
  const dps0=dayParts(d,P.key);
  if(dps0.length>1&&!S.pickKey){
    const miss=dps0.filter(k=>sessionEx(partOf(k),d).length===0);
    if(miss.length){
      if(S.part!==miss[0]){syncWheel(miss[0]);P=partOf(miss[0])}
      return h+'<p class="qstep"><span>Step '+(dps0.length-miss.length+1)+' of '+dps0.length+'</span>Choose your <b>'+P.label.toLowerCase()+'</b> exercises'+(miss.length>1?', then '+miss.slice(1).map(k=>partOf(k).label.toLowerCase()).join(" and "):', then train everything in one list')+'.</p>'+pickView(P,d,I,isToday);
    }
  }
  if(isPicking(P,d))return h+pickView(P,d,I,isToday);
  const dps=dayParts(d,P.key);let tv=0,ts=0,tx=0;
  dps.forEach(k=>{const b=bd&&bd.parts[k];if(b){tv+=b.vol;ts+=b.sets;tx+=b.ex.length}});
  if(ts)h+='<div class="hero"><span>'+(dps.length>1?"Session":P.label)+' volume · '+(isToday?"today":dShort(d))+'</span><strong>'+vol(tv)+'</strong><small>'+ts+(ts===1?" set":" sets")+' across '+tx+(tx===1?" exercise":" exercises")+(dps.length>1?" · "+dps.filter(k=>bd.parts[k]).map(k=>partOf(k).label+" "+bd.parts[k].sets).join(", "):"")+'</small></div>';
  else h+=(Object.keys(SESS).length<3?'<div class="howto"><b>Log your first set</b><ol><li>Tap an exercise below to open it.</li><li>Set the weight and reps.</li><li>Tap <b>Log set</b>. Repeat for each set.</li></ol>'+IBTN("logging")+'</div>':'<p class="note" style="margin:0 0 14px">Nothing logged for '+(dps.length>1?'this session':P.label.toLowerCase())+' on this day yet. Open an exercise to log your first set.</p>');
  if(S.undo&&S.undo.d===d)h+='<div class="unpicked" role="status"><span>Removed <b>'+esc(S.undo.n)+'</b> from this session</span><button type="button" data-undopick>Undo</button></div>';
  if(dps.length>1){
    h+=dps.map(k=>{const Q=partOf(k),list=sessionEx(Q,d),b=bd&&bd.parts[k],n=b?b.sets:0;
      return '<section class="qsec" id="gq-'+k+'" aria-label="'+Q.label+'"><div class="qhead"><b>'+Q.label+'</b><small>'+list.length+(list.length===1?' exercise':' exercises')+' · '+n+(n===1?' set':' sets')+'</small><button type="button" class="qadd" data-pickopen="'+k+'">+ Add</button></div>'+list.map(ex=>exCard(ex,d,I)).join("")+'</section>'}).join("");
  }else{
    h+=sessionEx(P,d).map(ex=>exCard(ex,d,I)).join("");
    h+=coachCard(P,d,I);
  }
  if(S.addEx)h+=newExForm();
  else h+='<div class="btnrow addrow">'+(dps.length>1?'':'<button type="button" class="btn" data-pickopen>+ Add from list</button>')+'<button type="button" class="btn addex" data-addex="open">+ New '+(dps.length>1?P.label.toLowerCase()+' ':'')+'exercise</button></div>';
  h+='<p class="foot">Estimated 1RM uses the Epley formula. A PB is a session\'s top set beating every earlier session\'s top set.</p>';
  return h;
}
const PENCIL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>';
const perf=(z,as)=>(!as&&z.w>0)?e1(z.w,z.r):z.r;
function balanceCard(ex,d,I){
  const list=(I.by[ex.id]||[]).filter(x=>x.date<=d&&x.e.sets.some(s=>s.L));
  if(!list.length)return "";
  const ss=list.slice(-4).map(x=>{
    const us=x.e.sets.filter(s=>s.L),n=us.length;
    const f=k=>{let best=0,rs=0,ws=0;us.forEach(s=>{best=Math.max(best,perf(s[k],ex.bw===2));rs+=s[k].r;ws+=s[k].w});return {best:best,reps:rs/n,w:ws/n}};
    const L=f("L"),R=f("R"),hi=Math.max(L.best,R.best);
    return {date:x.date,L:L,R:R,gap:hi?Math.abs(L.best-R.best)/hi*100:0};
  });
  const c=ss[ss.length-1],L=c.L,R=c.R;
  const sameW=Math.abs(L.w-R.w)<=0.02*Math.max(L.w,R.w,0.001);
  const repGap=Math.abs(L.reps-R.reps);
  const weakK=L.best===R.best?(L.reps<=R.reps?"L":"R"):(L.best<R.best?"L":"R"),strK=weakK==="L"?"R":"L";
  const nm=k=>k==="L"?"left":"right",NM=k=>k==="L"?"Left":"Right";
  const imb=c.gap>=5||(sameW&&repGap>=2),bwm=L.w+R.w===0||ex.bw===2;
  const rn=Math.round(repGap*2)/2;
  const row=(k,val,max,txt)=>'<div class="br'+(imb&&k===weakK?" weak":"")+'"><b>'+k+'</b><i><u style="width:'+Math.round(val/max*100)+'%"></u></i><span>'+txt+'</span></div>';
  const maxB=Math.max(L.best,R.best)||1,maxR=Math.max(L.reps,R.reps)||1,rp=v=>fmtN(Math.round(v*10)/10)+" reps";
  let h='<div class="bal"><div class="bh"><span class="eyebrow">Left vs right</span><span class="bt">'+(imb?NM(weakK)+" side behind"+(c.gap>=5?" · "+Math.round(c.gap)+"%":""):"Balanced")+'</span></div>';
  if(!bwm)h+='<div class="bm"><span>Strength · est. 1RM</span>'+row("L",L.best,maxB,fw(L.best)+" "+unit)+row("R",R.best,maxB,fw(R.best)+" "+unit)+'</div>';
  h+='<div class="bm"><span>Endurance · reps per set</span>'+row("L",L.reps,maxR,rp(L.reps))+row("R",R.reps,maxR,rp(R.reps))+'</div>';
  const bl=[];
  if(!imb){
    bl.push("Left and right are "+(c.gap<1?"level":"within "+Math.round(c.gap)+"%")+". Keep matching them.");
    bl.push("Alternate which side goes first each set.");
  }else{
    bl.push("Lead with the "+nm(weakK)+" side each set, while it's fresh.");
    if(sameW&&repGap>=1)bl.push("The "+nm(strK)+" side gets "+fmtN(rn)+" more rep"+(rn===1?"":"s")+" per set. Stop it at the "+nm(weakK)+" side's count so the gap stops growing.");
    else if(!sameW&&repGap>=1&&((L.reps>R.reps)===(weakK==="L")))bl.push("The "+nm(weakK)+" side does more reps with less weight, so its endurance is ahead of its strength. Try adding weight to it.");
    else bl.push("Raise the "+nm(weakK)+" side's weight only once it matches the "+nm(strK)+" side's reps.");
    if(c.gap>=10||repGap>=3)bl.push("Add one extra set for the "+nm(weakK)+" side only, such as a single-arm finisher, until the gap is under 5%.");
    else bl.push("Keep sets equal and re-check next session.");
  }
  h+='<ul>'+bl.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>';
  if(ss.length>=2){
    const a0=ss[0].gap,b0=c.gap;
    if(Math.abs(b0-a0)>=2&&(a0>=5||b0>=5))h+='<p class="bn">The gap has '+(b0<a0?"narrowed":"widened")+' from '+Math.round(a0)+'% to '+Math.round(b0)+'% over your last '+ss.length+' sessions.</p>';
  }
  return h+'</div>';
}
function sideWho(kind){return kind.length===2?(kind.charAt(0)==="l"?", left":", right"):""}
function stepRow(kind,id,label,val){
  const isW=kind.slice(-1)==="w",who=sideWho(kind);
  return '<div class="erow"><label for="e'+kind+'-'+id+'">'+label+'</label><div class="step"><button type="button" data-step="'+kind+'|'+id+'|-1" aria-label="'+(isW?"Less weight":"Fewer reps")+who+'">−</button>'+
    '<input type="number" id="e'+kind+'-'+id+'" data-e'+kind+'="'+id+'" inputmode="'+(isW?"decimal":"numeric")+'" step="'+(isW?"any":"1")+'" min="'+(isW?"0":"1")+'" value="'+esc(val)+'"><button type="button" data-step="'+kind+'|'+id+'|1" aria-label="'+(isW?"More weight":"More reps")+who+'">+</button></div></div>';
}
function edRow(kind,label,val){
  const isW=kind.slice(-1)==="w",who=sideWho(kind);
  return '<div class="erow"><label for="ed'+kind+'">'+label+'</label><div class="step"><button type="button" data-estep="'+kind+'|-1" aria-label="'+(isW?"Less weight":"Fewer reps")+who+'">−</button>'+
    '<input type="number" id="ed'+kind+'" data-ed="'+kind+'" inputmode="'+(isW?"decimal":"numeric")+'" step="'+(isW?"any":"1")+'" min="'+(isW?"0":"1")+'" value="'+esc(val)+'"><button type="button" data-estep="'+kind+'|1" aria-label="'+(isW?"More weight":"More reps")+who+'">+</button></div></div>';
}
function editPanel(ex,i,ek){
  const ed=S.ed,wl=ex.bw===2?"assistance":ex.bw?"added weight":"weight",WL=ex.bw===2?"Assistance":ex.bw?"Added weight":"Weight";
  const rows=ed.uni?
    edRow("lw","Left "+wl+" ("+unit+")",ed.lw)+edRow("lr","Left reps",ed.lr)+edRow("rw","Right "+wl+" ("+unit+")",ed.rw)+edRow("rr","Right reps",ed.rr):
    edRow("w",WL+" ("+unit+")",ed.w)+edRow("r","Reps",ed.r);
  return '<div class="setedit"><div class="eh">Edit set '+(i+1)+'</div><div class="entry">'+rows+'</div>'+
    '<div class="btnrow"><button type="button" class="btn primary" data-esave="'+ek+'">Save</button><button type="button" class="btn" data-ecancel>Cancel</button><button type="button" class="btn danger" data-del="'+ek+'">Delete</button></div>'+
    '<p class="msg err" role="status">'+(S.msgFor==="e:"+ex.id?esc(S.msg):"")+'</p></div>';
}
function exCard(ex,d,I){
  if(isUni(ex.id))return exCardOld(ex,d,I);
  const sess=SESS[d],e=sess&&sess.ex[ex.id],sets=e?e.sets:[],open=S.open===ex.id,list=I.by[ex.id]||[];let prev=null;
  for(let i=list.length-1;i>=0;i--)if(list[i].date<d){prev=list[i];break}
  const ps=i=>{const s=prev&&prev.e.sets[i];if(!s)return "–";return s.L?csx(s,ex.bw):((ex.bw&&!s.w)?s.r+" reps":fw(s.w)+unit+" × "+s.r)};
  const c=ASSIGN.plan,m=c&&c.lib.find(q=>q.ex===ex.n),wl=ex.bw===2?"ASSIST":ex.bw?"+"+unit.toUpperCase():unit.toUpperCase();
  let h='<div class="xc"><div class="xh"><span class="xi">'+(m?'<img src="'+m.img+'" alt="">':esc(ex.n.charAt(0)))+'</span><b>'+esc(ex.n)+'</b><button type="button" class="xm ex-h" data-open="'+ex.id+'" aria-expanded="'+open+'" aria-label="Options for '+esc(ex.n)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></button></div>';
  h+=overloadStrip(ex,d,I,prev,sets);
  h+='<div class="sg sgh"><span>SET</span><span>PREVIOUS</span><span>'+wl+'</span><span>REPS</span><span>✓</span></div>';
  sets.forEach((s,i)=>{
    const ek=d+"|"+ex.id+"|"+i,pbk=!!I.pb[ek],bwz=ex.bw&&!s.w;
    if(S.ed&&S.ed.key===ek){h+=editPanel(ex,i,ek);return}
    h+='<div class="sg sgr done'+(pbk?" pbr":"")+'"><span class="n">'+(i+1)+'</span><span class="pv">'+esc(ps(i))+'</span><span class="v">'+(bwz?"BW":fw(s.w))+'</span><span class="v">'+s.r+(pbk?'<em class="pb">PB</em>':"")+'</span><button type="button" class="ck on" data-edit="'+ek+'" aria-label="Edit set '+(i+1)+'">✓</button></div>';
  });
  const sg=suggest(ex,d),en=S.entry[ex.id]||{},wv=en.w!=null?en.w:r1(dw(sg.w)),rv=en.r!=null?en.r:sg.r,k=sets.length;
  h+='<div class="sg sgr"><span class="n">'+(k+1)+'</span><span class="pv">'+esc(ps(k))+'</span>'+
    '<input class="in" type="number" inputmode="decimal" step="any" min="0" data-ew="'+ex.id+'" value="'+esc(wv)+'" aria-label="'+(ex.bw===2?"Assistance":ex.bw?"Added weight":"Weight")+' ('+unit+')">'+
    '<input class="in" type="number" inputmode="numeric" step="1" min="1" data-er="'+ex.id+'" value="'+esc(rv)+'" aria-label="Reps">'+
    '<button type="button" class="ck" data-log="'+ex.id+'" aria-label="Log set '+(k+1)+'">✓</button></div>';
  if(S.msgFor===ex.id&&S.msg)h+='<p class="msg'+(S.msgErr?" err":"")+'" role="status">'+esc(S.msg)+'</p>';
  if(open){
    h+='<div class="xo">';
    if(prev)h+='<p class="last">Last time · '+dShort(prev.date)+': '+prev.e.sets.map(s=>s.L?csx(s,ex.bw):((ex.bw&&!s.w)?s.r:fw(s.w)+"×"+s.r)).join(" · ")+'</p>';
    h+=balanceCard(ex,d,I)+'<label class="chk"><input type="checkbox" data-uni="'+ex.id+'"><span>Track left and right separately<small>For one-arm or one-leg exercises</small></span></label>';
    if(!sets.length)h+='<button type="button" class="rm" data-unpick="'+d+'|'+ex.id+'">Remove from this workout</button>';
    h+='<button type="button" class="rm" data-hide="'+ex.id+'">Pause this exercise<small>Hides it from your lists. Your history stays and you can resume it any time in Add Exercise.</small></button>';
    if(ex.custom)h+='<button type="button" class="rm" data-rmex="'+ex.id+'">Delete this exercise from the list</button>';
    h+='</div>';
  }
  return h+'</div>';
}

function exCardOld(ex,d,I){
  const sess=SESS[d],e=sess&&sess.ex[ex.id],sets=e?e.sets:[],open=S.open===ex.id;
  const list=I.by[ex.id]||[];let prev=null;
  for(let i=list.length-1;i>=0;i--)if(list[i].date<d){prev=list[i];break}
  let hasPb=false;
  sets.forEach((s,i)=>{if(I.pb[d+"|"+ex.id+"|"+i])hasPb=true});
  let sub;
  if(sets.length){
    let top=sets[0];sets.forEach(s=>{if(better(ex.bw,s,top))top=s});
    sub=sets.length+(sets.length===1?" set":" sets")+" · top "+fset(top,ex.bw);
  }else if(prev){
    const ls=prev.e.sets[prev.e.sets.length-1];sub="Last: "+fset(ls,ex.bw)+" · "+dShort(prev.date);
  }else sub="No sets yet";
  const uni=isUni(ex.id);
  let h='<div class="ex" data-open="'+open+'"><div class="ex-top"><button type="button" class="ex-h" data-open="'+ex.id+'" aria-expanded="'+open+'"><span class="nm"><b>'+esc(ex.n)+'</b><small>'+esc(sub)+'</small></span>'+(uni?'<span class="lr" title="Left and right tracked separately">L/R</span>':"")+(hasPb?'<span class="pb">PB</span>':"")+CHEV+'</button>'+
    (sets.length?"":'<button type="button" class="ex-rm" data-unpick="'+d+'|'+ex.id+'" aria-label="Remove '+esc(ex.n)+' from this session" title="Not doing it? Remove it"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button>')+'</div>';
  if(open){
    h+='<div class="ex-b">';
    if(prev)h+='<p class="last">Last time · '+dShort(prev.date)+': '+prev.e.sets.map(s=>s.L?csx(s,ex.bw):((ex.bw&&!s.w)?s.r:fw(s.w)+"×"+s.r)).join(" · ")+'</p>';
    if(sets.length)h+='<div class="sth"><span>Set</span><span>'+(ex.bw===2?"Assist":ex.bw?"Added":unit)+'</span><span>Reps</span><span>Est. 1RM</span><span></span></div>';
    sets.forEach((s,i)=>{
      const ek=d+"|"+ex.id+"|"+i,pbk=!!I.pb[ek],bwz=ex.bw&&!s.w;
      if(S.ed&&S.ed.key===ek){h+=editPanel(ex,i,ek);return}
      const btn='<button type="button" class="x" data-edit="'+ek+'" aria-label="Edit set '+(i+1)+(pbk?", personal best":"")+'">'+PENCIL+'</button>';
      if(s.L){
        const noW=!s.L.w&&!s.R.w,same=s.L.w===s.R.w;
        h+='<div class="setrow uni'+(pbk?" pbr":"")+'"><span class="n">'+(i+1)+'</span>'+
          '<span class="w">'+(noW?"BW":same?fw(s.L.w):'<span class="two"><span><i>L</i>'+fw(s.L.w)+'</span><span><i>R</i>'+fw(s.R.w)+'</span></span>')+'</span>'+
          '<span class="r two"><span><i>L</i>'+s.L.r+'</span><span><i>R</i>'+s.R.r+'</span></span>'+
          '<span class="e">'+((noW||ex.bw===2)?"—":'<span class="two"><span><i>L</i>'+fw(e1(s.L.w,s.L.r))+'</span><span><i>R</i>'+fw(e1(s.R.w,s.R.r))+'</span></span>')+(pbk?'<span class="pb">PB</span>':"")+'</span>'+btn+'</div>';
        return;
      }
      h+='<div class="setrow'+(pbk?" pbr":"")+'"><span class="n">'+(i+1)+'</span><span class="w">'+(bwz?"BW":fw(s.w))+'</span><span class="r">'+s.r+'</span>'+
        '<span class="e">'+((bwz||ex.bw===2)?"—":fw(e1(s.w,s.r)))+(pbk?'<span class="pb">PB</span>':"")+'</span>'+btn+'</div>';
    });
    h+=balanceCard(ex,d,I);
    h+=(sets.length<2?'<p class="exhint">'+(sets.length?'Rest, then tap <b>Log set '+(sets.length+1)+'</b> for your next set.':'Set the weight and reps for your first set, then tap <b>Log set 1</b>. Tap it again for each extra set.')+'</p>':'')+'<label class="chk"><input type="checkbox" data-uni="'+ex.id+'"'+(uni?" checked":"")+'><span>Track left and right separately<small>For one-arm or one-leg exercises</small></span></label>';
    const sg=suggest(ex,d),en=S.entry[ex.id]||{},wl=ex.bw===2?"Assistance":ex.bw?"Added weight":"Weight";
    let rows,extra="";
    if(uni){
      const split=en.split!=null?!!en.split:!!(sg.L&&sg.L.w!==sg.R.w);
      const bw0=sg.L?sg.L.w:sg.w,bw1=sg.R?sg.R.w:sg.w;
      const wv=en.w!=null?en.w:r1(dw(bw0)),lwv=en.lw!=null?en.lw:r1(dw(bw0)),rwv=en.rw!=null?en.rw:r1(dw(bw1));
      const lrv=en.lr!=null?en.lr:(sg.L?sg.L.r:sg.r),rrv=en.rr!=null?en.rr:(sg.R?sg.R.r:sg.r);
      rows=split?
        stepRow("lw",ex.id,"Left "+wl.toLowerCase()+" ("+unit+")",lwv)+stepRow("lr",ex.id,"Left reps",lrv)+stepRow("rw",ex.id,"Right "+wl.toLowerCase()+" ("+unit+")",rwv)+stepRow("rr",ex.id,"Right reps",rrv):
        stepRow("w",ex.id,wl+" ("+unit+")",wv)+stepRow("lr",ex.id,"Left reps",lrv)+stepRow("rr",ex.id,"Right reps",rrv);
      extra='<div class="chips" style="margin:10px 0 0"><button type="button" data-split="'+ex.id+'" aria-pressed="'+split+'">Different weight each side</button></div>';
    }else{
      const wv=en.w!=null?en.w:r1(dw(sg.w)),rv=en.r!=null?en.r:sg.r;
      rows=stepRow("w",ex.id,wl+" ("+unit+")",wv)+stepRow("r",ex.id,"Reps",rv);
    }
    h+='<div class="entry">'+rows+'</div>'+extra+
      '<button type="button" class="btn primary" data-log="'+ex.id+'" style="width:100%;margin-top:12px">Log set '+(sets.length+1)+'</button>'+
      '<p class="msg'+(S.msgErr?" err":"")+'" role="status">'+(S.msgFor===ex.id?esc(S.msg):"")+'</p>';
    if(ex.custom)h+='<button type="button" class="rm" data-rmex="'+ex.id+'">Remove this exercise from the list</button>';
    h+='</div>';
  }
  return h+'</div>';
}
function trainHistory(P){
  const I=idx();
  const days=I.dates.filter(d=>I.byDate[d].parts[P.key]).reverse();
  if(!days.length)return '<p class="note" style="margin-top:0">No '+P.label.toLowerCase()+' sessions yet. Log a set and your history builds up here.</p>';
  const shown=days.slice(0,S.histN);
  let h='<div class="rows">'+shown.map(d=>{
    const bp=I.byDate[d].parts[P.key];
    return '<div class="hs"><div class="hs-h"><b>'+dShort(d)+'</b><span>'+bp.sets+(bp.sets===1?" set":" sets")+' · '+vol(bp.vol)+'</span></div>'+
      bp.ex.map(e=>{
        const id=Object.keys(SESS[d].ex).find(k=>SESS[d].ex[k]===e);
        return '<div class="nm">'+esc(e.n)+'</div><div class="sets">'+e.sets.map((s,i)=>'<span'+(I.pb[d+"|"+id+"|"+i]?' class="pb"':"")+'>'+csx(s,e.bw)+(I.pb[d+"|"+id+"|"+i]?" · PB":"")+'</span>').join("")+'</div>';
      }).join("")+'</div>';
  }).join("")+'</div>';
  if(days.length>shown.length)h+='<button type="button" class="btn" data-more style="width:100%;margin-top:14px">Show older sessions ('+(days.length-shown.length)+' more)</button>';
  return h;
}
function trainRecords(P){
  const I=idx(),all=exList(P.key),withData=all.filter(x=>I.by[x.id]);
  if(!withData.length)return '<p class="note" style="margin-top:0">No records yet. Your heaviest sets and estimated one-rep maxes show up here once you log some.</p>'+
    '<div class="rows" style="margin-top:14px">'+all.map(x=>'<div class="line"><div class="h"><span>'+esc(x.n)+'</span><b style="color:var(--muted);font-weight:500">No sets yet</b></div></div>').join("")+'</div>';
  if(!S.sel||!withData.some(x=>x.id===S.sel)){
    // default to the most-trained exercise (it has the richest trend), newest first on ties
    S.sel=withData.slice().sort((a,b)=>{
      const la=I.by[a.id],lb=I.by[b.id];
      if(la.length!==lb.length)return lb.length-la.length;
      return la[la.length-1].date<lb[lb.length-1].date?1:la[la.length-1].date>lb[lb.length-1].date?-1:0;
    })[0].id;
  }
  const rows=all.map(x=>{
    const b=I.best[x.id],hv=I.heavy[x.id];
    if(!b)return '<div class="line"><div class="h"><span>'+esc(x.n)+'</span><b style="color:var(--muted);font-weight:500">No sets yet</b></div></div>';
    const main=x.bw?fset(b.set,x.bw):fset(hv.set,false);
    const side=x.bw?"":'1RM '+fw(e1(b.set.w,b.set.r));
    return '<button type="button" class="line" data-sel="'+x.id+'" aria-pressed="'+(S.sel===x.id)+'"><div class="h"><span>'+esc(x.n)+'<div class="s">'+dShort(x.bw?b.date:hv.date)+(side?" · est. "+side:"")+'</div></span><b>'+main+'</b></div></button>';
  }).join("");
  const ex=all.find(x=>x.id===S.sel),list=I.by[S.sel];
  const pts=list.map(s=>{
    let top=s.e.sets[0];s.e.sets.forEach(t=>{if(better(ex.bw,t,top))top=t});
    return {date:s.date,v:ex.bw?top.r:dw(e1(top.w,top.r))};
  });
  const b=I.best[S.sel],hv=I.heavy[S.sel];
  let total=0,tvol=0;list.forEach(s=>s.e.sets.forEach(t=>{total++;tvol+=(s.e.bw===2?0:setVol(t))}));
  const hero=ex.bw?
    '<div class="hero"><span>Best set · '+esc(ex.n)+'</span><strong>'+fset(b.set,true)+'</strong><small>Set on '+dShort(b.date)+'.</small></div>':
    '<div class="hero"><span>Estimated 1-rep max · '+esc(ex.n)+'</span><strong>'+fw(e1(b.set.w,b.set.r))+' '+unit+'</strong><small>From '+fset(b.set,false)+' on '+dShort(b.date)+'. Heaviest set: '+fset(hv.set,false)+'.</small></div>';
  return '<div class="rows">'+rows+'</div><div class="eyebrow" style="margin:22px 0 10px">Progress</div>'+hero+
    (pts.length>1?trendChart(pts,"Top set per session for "+ex.n):'<p class="note" style="margin-top:0">Log another session of this exercise to see a trend.</p>')+
    '<div class="stats" style="margin-top:14px">'+stat("Sessions",String(list.length))+stat("Total sets",String(total))+'</div>'+
    '<p class="foot">'+(ex.bw?"Chart shows reps in the top set of each session.":"Chart shows the estimated 1RM of the top set in each session, in "+unit+".")+' Total volume: '+vol(tvol)+'.</p>';
}

function viewCal(){
  const I=idx(),t=todayS(),m1=S.calMonth,md=parse(m1),y=md.getFullYear(),mo=md.getMonth();
  const dim=new Date(y,mo+1,0).getDate(),lead=(md.getDay()+6)%7;
  const prefix=m1.slice(0,8);
  const inMonth=I.dates.filter(d=>d.indexOf(prefix.slice(0,7))===0).length;
  // longest streak of consecutive days
  let best=0,run=0,prevD=null;
  I.dates.forEach(d=>{run=(prevD&&diff(d,prevD)===1)?run+1:1;if(run>best)best=run;prevD=d});
  const w4=I.dates.filter(d=>d>addDays(t,-28)&&d<=t).length;
  const nd=new Date(),lim=ymd(new Date(nd.getFullYear(),nd.getMonth()+12,1)).slice(0,7);
  let cells="";
  ["M","T","W","T","F","S","S"].forEach(w=>{cells+='<div class="wd">'+w+'</div>'});
  for(let i=0;i<lead;i++)cells+='<i></i>';
  for(let d=1;d<=dim;d++){
    const ds=prefix+pad(d),on=!!I.byDate[ds]||!!CARDIO[ds],pl=planOf(ds).length>0,past=ds<t;
    cells+='<button type="button" data-day="'+ds+'" class="'+(on?"on ":"")+(pl&&!on?(past?"miss ":"plan "):"")+(ds===t?"today ":"")+(ds===S.calSel?"sel":"")+'" aria-label="'+dShort(ds)+(on?", trained":"")+(pl&&!on?(past?", planned, not logged":", planned"):"")+'">'+d+'</button>';
  }
  const sel=S.calSel,bd=I.byDate[sel],pls=planOf(sel),dsm=daySummary(sel);
  let detail;
  if(dsm){
    detail='<div class="eyebrow" style="margin:0 0 8px">'+dShort(sel)+(sel===t?" · today":"")+'</div>'+dsm;
    if(pls.length)detail+='<p class="note">Planned: '+pls.map(k=>partOf(k).label+(bd&&bd.parts[k]?" (done)":" (not logged)")).join(", ")+'.</p>';
  }else if(sel<t){
    detail='<div class="eyebrow" style="margin:0 0 8px">'+dShort(sel)+'</div><p class="note" style="margin:0">'+(pls.length?"Planned: "+pls.map(k=>partOf(k).label).join(", ")+". Nothing was logged.":"Rest day. Nothing logged.")+'</p>';
  }else{
    detail='<div class="eyebrow" style="margin:0 0 8px">'+dShort(sel)+(sel===t?" · today":"")+'</div>'+(sel===t?'<p class="note" style="margin:0">Nothing logged yet today.</p>':"");
  }
  let panel="";
  if(sel>=t){
    panel='<div class="eyebrow" style="margin:18px 0 8px">Plan '+(sel===t?"today":dShort(sel))+'</div>'+
      (PLAN.groups.some(g=>g.length>1)?'<div class="chips" style="margin:0 0 8px" role="group" aria-label="Plan a whole training day">'+PLAN.groups.filter(g=>g.length>1).map(g=>'<button type="button" data-plangrp="'+g.join(",")+'" aria-pressed="'+(pls.length===g.length&&g.every(k=>pls.indexOf(k)>=0))+'">'+namesOf(g)+'</button>').join("")+'</div>':"")+
      '<div class="chips" style="margin:0 0 10px" role="group" aria-label="Body parts planned for '+dShort(sel)+'">'+PARTS.map(p=>'<button type="button" data-plan="'+p.key+'" aria-pressed="'+(pls.indexOf(p.key)>=0)+'">'+p.label+'</button>').join("")+'</div>'+
      (pls.length?'<div class="eyebrow" style="margin:12px 0 6px">Exercises</div><div class="rows" style="margin-bottom:10px">'+pls.map(k=>{const L=sessionEx(partOf(k),sel);return '<button type="button" class="line" data-planex="'+k+'"><div class="h"><span>'+partOf(k).label+'</span><b>'+(L.length?L.length+(L.length===1?" exercise":" exercises"):"Choose")+'</b></div>'+(L.length?'<div class="s">'+esc(L.map(e=>e.n).join(", "))+'</div>':'')+'</button>'}).join("")+'</div>':'')+
      (pls.length?'<div class="btns"><button type="button" class="btn" data-planrep>Repeat for 4 weeks</button><button type="button" class="btn" data-planclear>Clear plan</button></div>':'<p class="note" style="margin:0">Tap the body parts you plan to train.</p>')+
      '<p class="msg" role="status">'+(S.msgFor==="plan"?esc(S.msg):"")+'</p>';
  }
  return head("Training log","Calendar")+
    '<div class="stats">'+stat("This month",inMonth+(inMonth===1?" day":" days"))+stat("Last 4 weeks",(w4/4).toFixed(1)+" / week")+stat("Longest streak",best+(best===1?" day":" days"))+stat("All time",I.dates.length+(I.dates.length===1?" day":" days"))+'</div>'+
    '<div class="datebar"><button type="button" data-cal="-1" aria-label="Previous month">‹</button><div><b>'+MOL[mo]+' '+y+'</b></div><button type="button" data-cal="1" aria-label="Next month"'+(prefix.slice(0,7)>=lim?" disabled":"")+'>›</button></div>'+
    '<div class="cal">'+cells+'</div><div class="legend"><span>Trained</span><span class="p">Planned</span><span class="t">Today</span></div>'+detail+panel+
    (sel<=t?'<button type="button" class="btn" data-cardday="'+sel+'" style="width:100%;margin-top:14px">Add swimming, cardio or steps to this day</button>':"")+
    (sel<=t?'<button type="button" class="btn primary" data-logday style="width:100%;margin-top:14px">'+(bd?"Open this day in Train":"Log a session for this day")+'</button>':"");
}

function viewPhotos(){
  const t=todayS(),can=B.mode==="local"||!!B.assets;
  let span="—";
  if(PHOTOS.length>1){const f=PHOTOS[PHOTOS.length-1].date,l=PHOTOS[0].date,n=diff(l,f);span=n<=0?"Same day":n+" days"}
  let grid="",cur="";
  PHOTOS.forEach((p,i)=>{
    const mk=MOL[parse(p.date).getMonth()]+" "+parse(p.date).getFullYear();
    if(mk!==cur){if(cur)grid+='</div>';grid+='<div class="mh">'+mk+'</div><div class="pgrid">';cur=mk}
    grid+='<button type="button" class="ph" data-photo="'+esc(p.id)+'" aria-label="Photo from '+dShort(p.date)+(p.note?", "+esc(p.note):"")+'"><img src="'+esc(photoUrl(p))+'" alt="" loading="lazy"><span>'+dShort(p.date)+'</span></button>';
  });
  if(cur)grid+='</div>';
  return head("Progress","Photos")+
    '<div class="stats">'+stat("Photos",String(PHOTOS.length))+stat("Tracked over",span,"",PHOTOS.length?"since "+dFull(PHOTOS[PHOTOS.length-1].date):"")+'</div>'+
    '<div class="addcard"><div class="two"><div><label class="l" for="pDate">Date</label><input type="date" id="pDate" value="'+esc(S.pDate)+'" max="'+t+'"></div>'+
    '<div><label class="l" for="pNote">Note (optional)</label><input type="text" id="pNote" maxlength="120" placeholder="e.g. Front, morning" value="'+esc(S.pNote)+'" autocomplete="off"></div></div>'+
    '<label class="btn primary'+((can&&!S.upBusy)?"":" off")+'" for="pFile">'+(S.upBusy?"Adding…":"Add progress photos")+'</label>'+
    '<input class="vh" type="file" id="pFile" accept="image/*" multiple'+((can&&!S.upBusy)?"":" disabled")+'>'+
    '<p class="msg'+(S.pErr?" err":"")+'" role="status">'+esc(S.pMsg)+'</p></div>'+
    (can?"":'<p class="note">Photo storage isn\'t available in this view. Open the page from your own account to add photos.</p>')+
    (PHOTOS.length?grid:'<p class="note">No photos yet. Add one above and it\'s filed under its date.</p>')+
    '<p class="foot">'+(B.mode==="local"?"Photos are shrunk and kept in this browser only.":"Photos are stored with this page. They stay private to you unless you share the page.")+'</p>';
}

function viewSettings(){
  const sw=(attr,arr,sel)=>'<div class="seg" role="group">'+arr.map(t=>'<button type="button" data-'+attr+'="'+t[0]+'" aria-pressed="'+(sel===t[0])+'">'+t[1]+'</button>').join("")+'</div>';
  const where=B.mode==="cloud"?"Your workouts, custom exercises and photos are saved to your private data for this page, so they're here whenever you reopen it.":
    B.mode==="local"?"Saved in this browser only. If you clear site data or switch device, it won't follow you.":"Connecting to your saved data…";
  return head("Preferences","Settings")+
    '<div class="control" style="margin-top:0"><div class="h"><label>Weight unit</label></div>'+sw("unit",[["kg","Kilograms"],["lb","Pounds"]],unit)+'<p class="note" style="margin:-6px 0 0">Switching only changes how weights are shown. Nothing you logged is altered.</p></div>'+
    '<div class="control"><div class="h"><label>Rest timer</label></div>'+sw("rest",[["0","Off"],["60","60s"],["90","90s"],["120","2 min"],["180","3 min"]],String(PLAN.rest))+'<p class="note" style="margin:-6px 0 0">Starts after you log a set.</p></div>'+
    '<div class="control"><div class="h"><label>Weekly sets goal</label></div><p class="note" style="margin:-6px 0 12px">Fills the bar beside each body part. Set one for each.</p>'+goalsBlock(idx())+'</div>'+groupsBlock()+
    adminCard()+
    '<div class="control"><div class="h"><label>Where your data lives</label></div><p class="note" style="margin:0">'+where+'</p></div>'+
    '<div class="control"><div class="h"><label>Backup</label></div><p class="note" style="margin:0 0 10px">Copy your workouts and exercise list as text you can keep. Photos are not included.</p>'+
    '<button type="button" class="btn" data-copy style="width:100%">'+(S.copied?"Copied":"Copy data as JSON")+'</button>'+
    (S.exportText!=null?'<p class="note">Your browser blocked copying. Select and copy this instead:</p><textarea class="exp" id="exp" readonly>'+esc(S.exportText)+'</textarea>':"")+'</div>'+
    '<p class="foot">Aether Gym keeps what you log and nothing else. Estimated 1RM is a guide, not a promise.</p>';
}

function renderLb(){
  const el=$("lb");
  const p=S.lb&&PHOTOS.find(x=>x.id===S.lb);
  if(!p){el.hidden=true;el.innerHTML="";return}
  const i=PHOTOS.indexOf(p);
  const was=!el.hidden;
  el.hidden=false;
  el.innerHTML='<img src="'+esc(photoUrl(p))+'" alt="Progress photo from '+dShort(p.date)+'"><div class="meta"><b>'+dFull(p.date)+'</b>'+(p.note?'<span>'+esc(p.note)+'</span>':"")+'<span>'+(i+1)+' of '+PHOTOS.length+'</span></div>'+
    '<div class="row">'+(S.lbConfirm?
      '<button type="button" class="btn danger" data-lb="delyes">Delete photo</button><button type="button" class="btn" data-lb="delno">Keep it</button>':
      '<button type="button" class="btn" data-lb="prev"'+(i<=0?" disabled":"")+'>‹ Newer</button><button type="button" class="btn" data-lb="next"'+(i>=PHOTOS.length-1?" disabled":"")+'>Older ›</button>'+
      '<button type="button" class="btn danger" data-lb="del">Delete</button><button type="button" class="btn" data-lb="close" id="lbClose">Close</button>')+'</div>';
  if(!was){const c=$("lbClose");if(c)c.focus()}
}

/* ---------- render ---------- */
function updateChrome(){
  const I=idx(),t=todayS(),ws=wkStart(t);
  {const g=document.getElementById("app-gym");if(g)g.classList.toggle("hp",!!AF().hideProgress)}
  const wk=I.dates.filter(d=>d>=ws&&d<=t);
  let wsets=0,wvol=0;wk.forEach(d=>{wsets+=I.byDate[d].sets;wvol+=I.byDate[d].vol});
  $("eyebrow").textContent="This week";
  $("topTotal").textContent=wk.length+(wk.length===1?" session":" sessions");
  $("topSub").textContent=wk.length?nf(wsets)+(wsets===1?" set · ":" sets · ")+vol(wvol)+" lifted so far":"Nothing logged yet this week. Pick a body part to begin.";
  let sk=0,dd=I.byDate[t]?t:addDays(t,-1);while(I.byDate[dd]){sk++;dd=addDays(dd,-1)}
  $("sStreak").textContent=sk+(sk===1?" day":" days");
  const letters=["M","T","W","T","F","S","S"],on=[],pln=[];let wkh="";
  for(let i=0;i<7;i++){
    const d=addDays(ws,i),b=I.byDate[d],pl=!b&&d>=t&&planOf(d).length>0;
    if(b)on.push(WD[parse(d).getDay()]);
    if(pl)pln.push(WD[parse(d).getDay()]);
    wkh+='<span class="'+(b?"on ":"")+(pl?"plan ":"")+(d===t?"today":"")+'"><i style="height:'+(b?Math.round(8+Math.min(1,b.sets/20)*30):(pl?10:4))+'px"></i><b>'+letters[i]+'</b></span>';
  }
  $("wk").innerHTML=wkh;$("wk").setAttribute("aria-label","Trained this week: "+(on.length?on.join(", "):"no days yet")+(pln.length?". Planned: "+pln.join(", ")+".":""));
  $("sVol").textContent=vol(wvol);
  $("sPB").textContent=String(I.pbs.filter(e=>e.date>=addDays(t,-29)).length);
  ORBS.forEach(o=>{
    const l=I.part[o.key].last,w=I.part[o.key].wk;
    o.valEl.textContent=o.val();
    o.el.style.setProperty("--p",String(Math.min(100,Math.round(w/goalOf(o.key)*100))));
    o.el.classList.toggle("has",w>0);
    o.el.setAttribute("aria-label",o.label+", "+w+" of "+goalOf(o.key)+" sets this week, last trained "+agoLong(l));
  });
  ROOT.dataset.logging=(S.page==="train"&&S.chosen)?"1":"";
  if(ROOT.dataset.sheetPage!==S.page){ROOT.dataset.sheetPage=S.page;$("sheet").scrollTop=0}
  ROOT.querySelectorAll("[data-nav]").forEach(b=>{
    const p=b.getAttribute("data-nav");
    if(p===navOf(S.page)){b.setAttribute("aria-current","page");centerTab(b)}else b.removeAttribute("aria-current");
  });
  const o=ORBS[front==null?0:front],st=I.part[o.key];
  $("hubLab").textContent=o.label;$("hubPct").textContent=String(st.wk);$("hubSub").textContent="of "+goalOf(o.key)+" sets";
  $("hub").setAttribute("aria-label",o.label+": "+st.wk+" of "+goalOf(o.key)+" sets this week. Open training overview.");
  if(window.AETHER)AETHER.changed("gym");
}
function centerTab(b){
  const bar=$("tabs");if(!bar||bar.scrollWidth<=bar.clientWidth+1)return;
  const l=Math.max(0,b.offsetLeft-(bar.clientWidth-b.offsetWidth)/2);
  try{bar.scrollTo({left:l,behavior:reduce?"auto":"smooth"})}catch(e){bar.scrollLeft=l}
}
let lastHtml="";
function renderAll(soft){
  pendingRender=false;
  updateChrome();
  const v={home:viewHome,workout:viewWorkout,profile:viewProfile,stats:viewStats,train:viewTrain,cardio:viewCardio,cal:viewCal,photos:viewPhotos,settings:viewSettings}[S.page]||viewHome;
  const html=backBar()+v()+miniBar();
  /* a refresh that arrives from the server with nothing new to show leaves the screen alone, so nothing flickers or jumps */
  if(soft===true&&html===lastHtml){renderLb();setStatus();return}
  lastHtml=html;
  $("sheet").innerHTML=html;
  renderLb();
  setStatus();
}

/* ---------- help: first-time tour, "i" buttons and how-to sheets ---------- */
const TOUR_KEY="aether-gym-tour-v1";
const IBTN=t=>'<button type="button" class="ibtn" data-help="'+t+'" aria-label="How this works"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.25" fill="currentColor"/></svg></button>';
function helpTopic(){
  if(S.page==="train"){
    if(!S.chosen)return "start";
    if(S.tab==="history")return "history";
    if(S.tab==="records")return "records";
    const P=partOf(S.part),dd=S.dateAuto?todayS():S.date;
    return isPicking(P,dd)?"exercises":"logging";
  }
  return {home:"overview",workout:"start",profile:"menu",stats:"overview",cardio:"cardio",cal:"plan",photos:"photos",settings:"settings"}[S.page]||"menu";
}
const HELP={
  cardio:{t:"Log cardio",s:[
    ["Pick your machine","Treadmill, bikes, rower, cross trainer, stair climber and more. Each one shows the numbers that matter for it."],
    ["Set the numbers","Minutes is required. Treadmill has speed and incline. Use + and − or type. Everything else is optional."],
    ["Swimming and steps","Choose Swimming for lengths and metres. The Steps card at the top is for your daily step total."],
    ["Tap Add cardio","It is saved to today. You can add more than one, and delete a mistake with Delete."]],
    tip:"Next time the numbers start from your last session on that machine."},
  start:{t:"Start a workout",s:[
    ["Pick a body part","Tap the recommended one, or any body part card. Today's goal is just to choose what to train."],
    ["Choose your exercises","Tap each exercise you plan to do. A tick means it is in your session. Then press Start session."],
    ["Log each set","Open an exercise, set the weight and reps, then tap Log set. Do this once for every set."]],
    tip:"A rep is one lift. A set is a group of reps done back to back before you rest. 10 bench presses in a row is one set of 10 reps."},
  exercises:{t:"Choose your exercises",s:[
    ["Tap to select","Tap an exercise to tick it. Tap again to untick. The button at the bottom counts what you have picked."],
    ["Quick picks","Select all ticks everything and Clear unticks everything. If you have trained this body part before, a Same as button repeats that session."],
    ["Start session","Press it when you are ready. You can still add more exercises once you are in the session."],
    ["Machine not at your gym?","Tap Edit list to hide exercises you never use. Your history is never deleted."]],
    tip:"Coach picks are suggestions that balance the parts of the muscle you have trained least."},
  logging:{t:"Add weight, reps and sets",s:[
    ["Open an exercise","Tap its name. The weight and reps boxes appear, filled in from last time."],
    ["Set weight and reps","Use + and − to change them, or tap the number and type."],
    ["Tap Log set","That saves one set. Rest, then tap Log set again for your next set. The button counts for you: Log set 2, Log set 3."],
    ["Fix a mistake","Tap the pencil beside a logged set to change or delete it. Tap the × on an exercise you have not started to take it out of today."],
    ["Mixed sides","For one-arm or one-leg exercises, switch on Track left and right separately."]],
    tip:"A rest timer starts by itself after each set. Beat your best and you will see a PB badge."},
  parts:{t:"Train more than one body part",s:[
    ["Add a part","Under Also train today, tap + and a body part. You choose its exercises, then everything is in one list."],
    ["Switch between parts","Tap a body part at the top to jump to its exercises."],
    ["Take one off","Tap the × on a part you have not logged any sets for."]]},
  history:{t:"History",s:[["Look back","See your earlier sessions for this body part, newest first."]]},
  records:{t:"Records",s:[["Your bests","See your personal bests for each exercise in this body part."]]},
  overview:{t:"Overview",s:[
    ["This week","The top card counts sessions this week. The bars show sets for each body part against your weekly goal."],
    ["Streak and PBs","Streak is days in a row trained. PBs are personal bests set in the last 30 days."],
    ["Start training","Tap any body part, or open the Train tab."]]},
  plan:{t:"Calendar and planning",s:[
    ["See your history","Tap any day to see what you did, with sets and total weight lifted."],
    ["Plan ahead","Pick today or a future day, then tap the body parts you plan to train. They show as Planned in Train."],
    ["Change your mind","Tap a planned body part again to remove it."]]},
  photos:{t:"Progress photos",s:[
    ["Add a photo","Choose a date, add a note if you like, then tap Add progress photos."],
    ["View and compare","Tap a photo to open it full size. Use the arrows to move between photos."],
    ["Delete","Open a photo and choose delete. Photos are private to your account."]]},
  settings:{t:"Settings",s:[
    ["Weight unit","Switch between kg and lb for the weights you enter and see."],
    ["Rest timer","How long the rest timer counts after each set."],
    ["Weekly sets goal","How many sets you aim for per body part each week. This fills the bars on Overview."],
    ["Training days","Body parts you train together, used when you plan ahead."],
    ["Backup","Copy your workouts as text to keep a spare."]]},
  install:{t:"Put it on your home screen",s:[["Install the app","It opens full screen like an app and loads faster."]],install:true}
};
const TOPIC_LIST=[["cardio","Log cardio"],["start","Start a workout"],["logging","Add weight, reps and sets"],["exercises","Choose your exercises"],["parts","Train more than one body part"],["plan","Calendar and planning"],["photos","Progress photos"],["settings","Settings"],["install","Put it on your home screen"]];
const TOUR=[
  {t:"Welcome to AETHER Gym",b:"Log your workouts, watch your lifts go up and plan your week. Here is how it works in under a minute.",m:"welcome"},
  {t:"1. Pick a body part",b:"Open Train and tap what you want to work today. The recommended card shows the body part you are furthest behind on.",m:"pick"},
  {t:"2. Choose your exercises",b:"Tap each exercise you plan to do so it gets a tick, then press Start session. You can add more later.",m:"choose"},
  {t:"3. Add weight, reps and sets",b:"Open an exercise, set the weight and the reps, then tap Log set. A set is a group of reps. Tap Log set once per set.",m:"log"},
  {t:"Need a reminder?",b:"Tap the i button at the top, or beside any heading, to see how that screen works. Your workouts save to your account automatically.",m:"help"}
];
const MOCK={
  welcome:'<div class="gm gm-w"><span class="gm-b">Pick</span><span class="gm-a">›</span><span class="gm-b">Choose</span><span class="gm-a">›</span><span class="gm-b">Log</span></div>',
  pick:'<div class="gm"><div class="gm-rec"><small>RECOMMENDED</small><b>Chest</b><span class="gm-btn">Train chest</span></div><div class="gm-card"><b>Back</b><i><u style="width:30%"></u></i></div></div>',
  choose:'<div class="gm"><div class="gm-row on"><span class="gm-ck">✓</span><span><b>Barbell bench press</b><small>Mid chest</small></span></div><div class="gm-row on"><span class="gm-ck">✓</span><span><b>Incline dumbbell press</b><small>Upper chest</small></span></div><div class="gm-row"><span class="gm-ck"></span><span><b>Machine chest press</b><small>Mid chest</small></span></div><span class="gm-btn gm-full">Start session · 2 exercises</span></div>',
  log:'<div class="gm"><div class="gm-st"><span>Weight (kg)</span><i>−</i><b>20</b><i>+</i></div><div class="gm-st"><span>Reps</span><i>−</i><b>10</b><i>+</i></div><span class="gm-btn gm-full">Log set 1</span><p class="gm-eq">20 kg × 10 reps = 1 set</p></div>',
  help:'<div class="gm gm-h"><span class="gm-i">i</span><p>Tap <b>i</b> for help on any screen</p></div>'
};
let ov=null,ovKey=null,ovReturn=null;
function closeOv(){if(ov){ov.remove();ov=null}document.removeEventListener("keydown",ovKey);ovKey=null;if(ovReturn&&ovReturn.focus){try{ovReturn.focus()}catch(e){}}ovReturn=null}
function mkOv(label){
  closeOv();ovReturn=document.activeElement;
  ov=document.createElement("div");ov.className="gh-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label",label);
  document.body.appendChild(ov);
  ovKey=e=>{if(e.key==="Escape"){if(ov&&ov.classList.contains("gh-tour"))LS.set(TOUR_KEY,"1");closeOv()}};
  document.addEventListener("keydown",ovKey);
  return ov;
}
function openHelp(topic,fromMenu){
  const t=HELP[topic];
  const o=mkOv(t?t.t:"Help");
  if(!t||topic==="menu"){
    o.innerHTML='<div class="gh-card"><div class="gh-top"><b class="gh-h">Help</b><button type="button" class="gh-x" data-gh="close" aria-label="Close">×</button></div><p class="gh-p">What would you like to know?</p><div class="gh-list">'+
      TOPIC_LIST.map(x=>'<button type="button" data-ghopen="'+x[0]+'"><span>'+x[1]+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>').join("")+
      '<button type="button" data-gh="tour"><span>Replay the welcome tour</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div>';
  }else{
    o.innerHTML='<div class="gh-card"><div class="gh-top">'+(fromMenu?'<button type="button" class="gh-back" data-gh="menu">‹ All help</button>':'<b class="gh-h">'+t.t+'</b>')+'<button type="button" class="gh-x" data-gh="close" aria-label="Close">×</button></div>'+(fromMenu?'<b class="gh-h">'+t.t+'</b>':'')+
      '<ol class="gh-steps">'+t.s.map((x,i)=>'<li><span class="n">'+(i+1)+'</span><span><b>'+x[0]+'</b><small>'+x[1]+'</small></span></li>').join("")+'</ol>'+
      (t.tip?'<p class="gh-tip"><b>Good to know</b>'+t.tip+'</p>':"")+
      (t.install?'<button type="button" class="gh-go" data-gh="install">Show me how</button>':'')+
      '<div class="gh-foot"><button type="button" class="gh-more" data-gh="menu">More help topics</button><button type="button" class="gh-go" data-gh="close">Got it</button></div></div>';
  }
  const f=o.querySelector(".gh-go,.gh-list button");if(f&&matchMedia("(pointer:fine)").matches)f.focus();
}
function openTour(i){
  i=i||0;const st=TOUR[i],last=i===TOUR.length-1;
  const o=ov&&ov.classList.contains("gh-tour")?ov:mkOv("Welcome tour");
  o.className="gh-ov gh-tour";
  o.innerHTML='<div class="gh-card"><div class="gh-top"><span class="gh-dots" aria-label="Step '+(i+1)+' of '+TOUR.length+'">'+TOUR.map((x,k)=>'<i'+(k===i?' class="on"':'')+'></i>').join("")+'</span><button type="button" class="gh-skip" data-gh="skip">'+(last?'':'Skip')+'</button></div>'+
    '<div class="gh-mock">'+MOCK[st.m]+'</div><b class="gh-h">'+st.t+'</b><p class="gh-p">'+st.b+'</p>'+
    '<div class="gh-foot">'+(i?'<button type="button" class="gh-more" data-gh="prev" data-i="'+(i-1)+'">Back</button>':'<span></span>')+
    '<button type="button" class="gh-go" data-gh="'+(last?"done":"next")+'" data-i="'+(i+1)+'">'+(last?"Start training":"Next")+'</button></div></div>';
  const g=o.querySelector(".gh-go");if(g&&matchMedia("(pointer:fine)").matches)g.focus({preventScroll:true});
}
function endTour(){LS.set(TOUR_KEY,"1");closeOv()}
document.addEventListener("click",e=>{
  const h=e.target.closest("[data-help]");
  if(h){e.preventDefault();openHelp(h.getAttribute("data-help")==="here"?helpTopic():h.getAttribute("data-help"));return}
  if(e.target.closest("[data-tourstart]")){e.preventDefault();openTour(0);return}
  if(!ov)return;
  if(e.target===ov){if(ov.classList.contains("gh-tour"))endTour();else closeOv();return}
  const g=e.target.closest("[data-gh]"),op=e.target.closest("[data-ghopen]");
  if(op){openHelp(op.getAttribute("data-ghopen"),true);return}
  if(!g)return;
  const a=g.getAttribute("data-gh");
  if(a==="close")closeOv();
  else if(a==="skip"||a==="done")endTour();
  else if(a==="next"||a==="prev")openTour(+g.getAttribute("data-i"));
  else if(a==="menu")openHelp("menu");
  else if(a==="tour")openTour(0);
  else if(a==="install"){closeOv();if(window.AETHER_INSTALL)AETHER_INSTALL.open()}
});
/* a help button in the top bar, beside search */
(function(){
  if(!window.AETHER_SOLO)return;
  const bar=document.querySelector(".hub-top-r");if(!bar||bar.querySelector(".help-top"))return;
  const b=document.createElement("button");b.type="button";b.className="hub-ibtn help-top";b.setAttribute("data-help","menu");b.setAttribute("aria-label","Help and how-to");b.title="Help";
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5.4" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.25" fill="currentColor"/></svg>';
  const first=bar.querySelector(".hub-ibtn");bar.insertBefore(b,first||null);
})();
/* show the tour once, to people with no workouts yet, as soon as their data has loaded */
function scheduleTour(){
  if(LS.get(TOUR_KEY))return;
  let n=0;
  (function tick(){
    if(LS.get(TOUR_KEY))return;
    const ready=B.mode==="local"||(B.gotPlan&&B.gotSess);
    if(!ready&&++n<40){setTimeout(tick,400);return}
    if(Object.keys(SESS).length){LS.set(TOUR_KEY,"1");return}
    if(document.documentElement.classList.contains("auth-open")||ov||document.querySelector(".inst-sheet")){if(++n<80)setTimeout(tick,600);return}
    openTour(0);
  })();
}

/* ---------- events ---------- */
const sheet=$("sheet");
function say(id,msg,err){S.msg=msg;S.msgErr=!!err;S.msgFor=id}
function readNum(sel){const el=sheet.querySelector(sel);return el?parseFloat(el.value):NaN}

sheet.addEventListener("input",e=>{const el=e.target;
  if(el&&el.hasAttribute&&el.hasAttribute("data-adf")&&S.ad){
    const f=el.getAttribute("data-adf").split("|"),A=S.ad,v=el.value;
    if(f[0]==="email")A.email=v;else if(f[0]==="note")A.plan.note=v;else if(f[0]==="steps")A.plan.steps=Math.round(+v)||0;
    else{const d=A.plan.days[f[1]]||(A.plan.days[f[1]]={parts:[],cardio:"",note:""});if(f[0]==="cardio")d.cardio=v;else d.note=v}
    return;
  }
  if(el&&el.hasAttribute&&el.hasAttribute("data-cf")){S.cf=S.cf||{};S.cf[el.getAttribute("data-cf")]=el.value}});
sheet.addEventListener("click",e=>{if(e.target.closest('[data-welcome="hide"]')){LS.set("aether-gym-welcome","1");renderAll()}});
sheet.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  const a=n=>t.getAttribute(n);
  if(t.hasAttribute("data-tab")){S.tab=a("data-tab");S.msg="";S.addEx=false;S.ed=null;renderAll();return}
  if(t.hasAttribute("data-go")){pickPart(a("data-go"));S.tab="log";return}
  if(t.hasAttribute("data-open")&&t.classList.contains("ex-h")){const id=a("data-open");S.open=S.open===id?null:id;S.msg="";S.ed=null;renderAll();return}
  if(t.hasAttribute("data-step")){
    const p=a("data-step").split("|"),kind=p[0],isW=kind.slice(-1)==="w",dir=parseInt(p[2],10);
    const el=sheet.querySelector('[data-e'+kind+'="'+p[1]+'"]');if(!el)return;
    let v=parseFloat(el.value);if(!isFinite(v))v=0;
    v=isW?Math.max(0,r1(v+dir*(unit==="lb"?5:2.5))):Math.max(1,Math.round(v)+dir);
    el.value=v;(S.entry[p[1]]=S.entry[p[1]]||{})[kind]=String(v);return;
  }
  if(t.hasAttribute("data-split")){
    const id=a("data-split"),en=(S.entry[id]=S.entry[id]||{}),was=!!sheet.querySelector('[data-elw="'+id+'"]');
    const val=k=>{const el=sheet.querySelector('[data-e'+k+'="'+id+'"]');return el?el.value:null};
    if(was){const lw=val("lw");if(lw!=null)en.w=lw;en.split=false}
    else{const w=val("w");if(w!=null){en.lw=w;en.rw=w}en.split=true}
    renderAll();return;
  }
  if(t.hasAttribute("data-coachtoggle")){S.coachOpen=!S.coachOpen;renderAll();return}
  if(t.hasAttribute("data-cov")){S.covOpen=!S.covOpen;renderAll();return}
  if(t.hasAttribute("data-rec")){
    const id=a("data-rec"),info=POOL[id];if(!info)return;
    const pp=partOf(info.part),was=isPicking(pp,S.date);
    if(!exList(info.part).some(x=>x.id===id)){PLAN.custom.push({id:id,p:info.part,n:info.e.n,bw:info.e.bw?+info.e.bw:0});touch("plan","plan")}
    setPicks(S.date,[id],true);
    S.ed=null;S.msg="";
    if(was){S.pickKey=pickKeyOf(info.part,S.date);renderAll();return}
    S.open=id;renderAll();
    const el=$("ew-"+id);if(el)el.scrollIntoView({block:"center",behavior:reduce?"auto":"smooth"});
    return;
  }
  if(t.hasAttribute("data-edit")){
    const k=a("data-edit"),p=k.split("|"),se=SESS[p[0]]&&SESS[p[0]].ex[p[1]],st=se&&se.sets[+p[2]];
    if(!st)return;
    S.ed=st.L?{key:k,uni:1,lw:String(r1(dw(st.L.w))),lr:String(st.L.r),rw:String(r1(dw(st.R.w))),rr:String(st.R.r)}:{key:k,w:String(r1(dw(st.w))),r:String(st.r)};
    S.msg="";renderAll();
    const i=$(st.L?"edlw":"edw");if(i){i.focus();if(i.select)i.select()}return;
  }
  if(t.hasAttribute("data-ecancel")){S.ed=null;S.msg="";renderAll();return}
  if(t.hasAttribute("data-estep")){
    const p=a("data-estep").split("|"),kind=p[0],isW=kind.slice(-1)==="w",dir=parseInt(p[1],10),el=$("ed"+kind);
    if(!el||!S.ed)return;
    let v=parseFloat(el.value);if(!isFinite(v))v=0;
    v=isW?Math.max(0,r1(v+dir*(unit==="lb"?5:2.5))):Math.max(1,Math.round(v)+dir);
    el.value=v;S.ed[kind]=String(v);return;
  }
  if(t.hasAttribute("data-esave")){
    const p=a("data-esave").split("|"),e=SESS[p[0]]&&SESS[p[0]].ex[p[1]];
    if(!e||!e.sets[+p[2]]){S.ed=null;renderAll();return}
    if(e.sets[+p[2]].L){
      const g=k=>readNum("#ed"+k),gi=k=>parseInt(($("ed"+k)||{}).value,10),bwu=e.bw===2?2:(e.bw?1:0);
      const lw=g("lw"),rw=g("rw"),lr=gi("lr"),rr=gi("rr");
      if(!okW(lw,bwu)||!okW(rw,bwu)){say("e:"+p[1],bwu?"Enter an added weight of 0 or more.":"Enter a weight above 0.",true);renderAll();return}
      if(!okR(lr)||!okR(rr)){say("e:"+p[1],"Enter at least 1 rep for each side.",true);renderAll();return}
      editSetSides(p[0],p[1],+p[2],{w:toKg(lw),r:lr},{w:toKg(rw),r:rr});S.ed=null;say(p[1],"Set "+(+p[2]+1)+" updated.",false);renderAll();return;
    }
    const w=readNum("#edw"),r=parseInt(($("edr")||{}).value,10),bw=e.bw===2?2:(e.bw?1:0);
    if(!isFinite(w)||w<0||w>2000||(!bw&&w<=0)){say("e:"+p[1],bw?"Enter an added weight of 0 or more.":"Enter a weight above 0.",true);renderAll();return}
    if(!isFinite(r)||r<1||r>1000){say("e:"+p[1],"Enter at least 1 rep.",true);renderAll();return}
    editSet(p[0],p[1],+p[2],toKg(w),r);S.ed=null;say(p[1],"Set "+(+p[2]+1)+" updated.",false);renderAll();return;
  }
  if(t.hasAttribute("data-aim")){
    const p=a("data-aim").split("|");
    S.entry[p[0]]={w:p[1],r:p[2]};renderAll();return;
  }
  if(t.hasAttribute("data-log")){
    const id=a("data-log"),ex=exAny(id);if(!ex)return;
    const rd=k=>readNum('[data-e'+k+'="'+id+'"]'),rdi=k=>parseInt((sheet.querySelector('[data-e'+k+'="'+id+'"]')||{}).value,10);
    const wmsg=ex.bw===2?"Enter the assistance weight, 0 or more.":ex.bw?"Enter an added weight of 0 or more.":"Enter a weight above 0.";
    if(isUni(id)){
      const split=!!sheet.querySelector('[data-elw="'+id+'"]');
      const lw=split?rd("lw"):rd("w"),rw=split?rd("rw"):lw,lr=rdi("lr"),rr=rdi("rr");
      if(!okW(lw,ex.bw)||!okW(rw,ex.bw)){say(id,wmsg,true);renderAll();return}
      if(!okR(lr)||!okR(rr)){say(id,"Enter at least 1 rep for each side.",true);renderAll();return}
      const L={w:toKg(lw),r:lr},R={w:toKg(rw),r:rr},wk=weakSide(ex.bw===2?2:(ex.bw?1:0),L,R);
      addSet(ex,S.date,wk.w,wk.r,L,R);
      S.entry[id]={split:split};
    }else{
      const w=rd("w"),r=rdi("r");
      if(!okW(w,ex.bw)){say(id,wmsg,true);renderAll();return}
      if(!okR(r)){say(id,"Enter at least 1 rep.",true);renderAll();return}
      addSet(ex,S.date,toKg(w),r);
      delete S.entry[id];
    }
    if(S.date===todayS())startRest(PLAN.rest);
    const I=idx(),n=SESS[S.date].ex[id].sets.length;
    const isPb=!!I.pb[S.date+"|"+id+"|"+(n-1)];
    say(id,"Set "+n+" logged"+(isPb?". New personal best.":"."),false);
    renderAll();return;
  }
  if(t.hasAttribute("data-del")){const p=a("data-del").split("|");delSet(p[0],p[1],parseInt(p[2],10));S.ed=null;say(null,"");renderAll();return}
  if(t.hasAttribute("data-date")){
    const n=addDays(S.date,parseInt(a("data-date"),10));
    if(n>todayS())return;
    S.date=n;S.dateAuto=n===todayS();S.msg="";S.ed=null;renderAll();return;
  }
  if(t.hasAttribute("data-pickopen")){const pk=a("data-pickopen");if(validPart(pk)&&pk!==S.part)syncWheel(pk);S.pickKey=pickKeyOf(S.part,S.date);S.addEx=false;S.ed=null;S.msg="";renderAll();focusSheet();return}
  if(t.hasAttribute("data-hide")){
    const id=a("data-hide");PLAN.hide[id]=isHidden(id)?0:1;touch("plan","plan");renderAll();
    const el=sheet.querySelector('[data-hide="'+id+'"]');if(el)el.focus({preventScroll:true});return;
  }
  if(t.hasAttribute("data-pickset")){
    const m=a("data-pickset"),P=partOf(S.part),d=S.date,I=idx(),ids=exList(P.key).map(x=>x.id);
    if(m==="manage"){S.manage=!S.manage;S.pickKey=pickKeyOf(P.key,d);renderAll();return}
    const free=ids.filter(id=>!hasSetsOn(d,id));
    if(m==="all")setPicks(d,free,true);
    else if(m==="clear")setPicks(d,free,false);
    else if(m==="prev"){
      const pd=prevDayFor(P.key,d,I);if(!pd)return;
      const last=Object.keys(SESS[pd].ex).filter(id=>SESS[pd].ex[id].p===P.key&&ids.indexOf(id)>=0);
      setPicks(d,free,false);setPicks(d,last,true);
    }
    S.pickKey=pickKeyOf(P.key,d);renderAll();return;
  }
  if(t.hasAttribute("data-unpick")){
    const v=a("data-unpick"),i=v.indexOf("|"),d=v.slice(0,i),id=v.slice(i+1);
    if(hasSetsOn(d,id))return;
    const ex=exAny(id);
    setPicks(d,[id],false);if(S.open===id){S.open=null;S.ed=null}
    S.undo={d:d,id:id,n:ex?ex.n:"exercise"};clearTimeout(S.undoT);
    S.undoT=setTimeout(()=>{S.undo=null;softRender()},8000);
    renderAll();return;
  }
  if(t.hasAttribute("data-undopick")){
    if(S.undo){setPicks(S.undo.d,[S.undo.id],true);S.pickKey=null;S.undo=null;clearTimeout(S.undoT)}
    renderAll();return;
  }
  if(t.hasAttribute("data-pickgo")){
    const P=partOf(S.part),d=S.date;
    S.pickKey=null;S.manage=false;
    if(d>todayS()&&sessionEx(P,d).length){S.page="cal";S.calSel=d;S.calMonth=d.slice(0,8)+"01";S.chosen=false;renderAll();focusSheet();return}
    const list=sessionEx(P,d);
    if(!list.length){S.pickKey=pickKeyOf(P.key,d);renderAll();return}
    const all=[].concat.apply([],dayParts(d,P.key).map(k=>sessionEx(partOf(k),d)));
    const first=all.find(x=>!hasSetsOn(d,x.id))||list[0];
    S.open=first.id;S.ed=null;S.msg="";S.addEx=false;renderAll();focusSheet();return;
  }
  if(t.hasAttribute("data-addex")){
    const m=a("data-addex");
    if(m==="open"){S.addEx=true;S.newName="";S.newBw=false;S.msg="";renderAll();const i=$("newEx");if(i)i.focus();return}
    if(m==="cancel"){S.addEx=false;S.msg="";renderAll();return}
    const nm=(S.newName||"").trim();
    if(!nm){say("__new","Give the exercise a name.",true);renderAll();return}
    const id="c-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    const was=isPicking(partOf(S.part),S.date);
    PLAN.custom.push({id:id,p:S.part,n:nm.slice(0,40),bw:S.newBw?1:0});
    setPicks(S.date,[id],true);
    S.addEx=false;S.msg="";
    if(was)S.pickKey=pickKeyOf(S.part,S.date);else S.open=id;
    renderAll();return;
  }
  if(t.hasAttribute("data-bwtoggle")){S.newBw=!S.newBw;t.setAttribute("aria-pressed",String(S.newBw));return}
  if(t.hasAttribute("data-rmex")){
    const id=a("data-rmex");PLAN.custom=PLAN.custom.filter(c=>c.id!==id);touch("plan","plan");S.open=null;renderAll();return;
  }
  if(t.hasAttribute("data-more")){S.histN+=12;renderAll();return}
  if(t.hasAttribute("data-sel")){S.sel=a("data-sel");renderAll();return}
  if(t.hasAttribute("data-cal")){
    const d=parse(S.calMonth);d.setMonth(d.getMonth()+parseInt(a("data-cal"),10));
    const nm=ymd(new Date(d.getFullYear(),d.getMonth(),1)),now=new Date(),lim=ymd(new Date(now.getFullYear(),now.getMonth()+12,1)).slice(0,7);
    if(nm.slice(0,7)>lim)return;
    S.calMonth=nm;renderAll();return;
  }
  if(t.hasAttribute("data-day")){S.calSel=a("data-day");S.msg="";renderAll();return}
  if(t.hasAttribute("data-planex")){const k=a("data-planex"),d=S.calSel;if(!validPart(k))return;syncWheel(k);S.page="train";S.chosen=true;S.date=d;S.dateAuto=d===todayS();S.tab="log";S.pickKey=pickKeyOf(k,d);S.manage=false;S.addEx=false;S.open=null;S.ed=null;S.msg="";renderAll();focusSheet();return}
  if(t.hasAttribute("data-planday")){const d=a("data-planday");S.page="cal";S.calSel=d;S.calMonth=d.slice(0,8)+"01";S.ed=null;S.msg="";renderAll();focusSheet();return}
  if(t.hasAttribute("data-plan")){
    const k=a("data-plan"),d=S.calSel;if(d<todayS())return;
    const cur=planOf(d).slice(),i=cur.indexOf(k);
    if(i>=0)cur.splice(i,1);else cur.push(k);
    setPlan(d,PARTS.map(x=>x.key).filter(x=>cur.indexOf(x)>=0));S.msg="";renderAll();return;
  }
  if(t.hasAttribute("data-planclear")){setPlan(S.calSel,[]);say("plan","Plan cleared.",false);renderAll();return}
  if(t.hasAttribute("data-planrep")){
    const ks=planOf(S.calSel).slice();if(!ks.length)return;
    for(let i=1;i<=4;i++)setPlan(addDays(S.calSel,7*i),ks,true);
    touch("plan","plan");say("plan","Copied to the next 4 weeks.",false);renderAll();return;
  }
  if(t.hasAttribute("data-logday")){S.date=S.calSel;S.dateAuto=S.calSel===todayS();S.page="train";S.tab="log";renderAll();focusSheet();return}
  if(t.hasAttribute("data-photo")){S.lb=a("data-photo");S.lbConfirm=false;renderLb();return}
  if(t.hasAttribute("data-unit")){
    const u=a("data-unit");if(u===unit)return;
    unit=u;PLAN.unit=u;S.entry={};S.ed=null;touch("plan","plan");renderAll();return;
  }
  if(t.hasAttribute("data-rest")){PLAN.rest=parseInt(a("data-rest"),10);touch("plan","plan");renderAll();return}
  if(t.hasAttribute("data-goalp")){
    const q=a("data-goalp").split("|"),k=q[0];if(!validPart(k))return;
    const g=Math.max(1,Math.min(40,goalOf(k)+parseInt(q[1],10)));
    if(g!==goalOf(k)){PLAN.goals[k]=g;touch("plan","plan")}
    renderAll();const el=sheet.querySelector('[data-goalp="'+a("data-goalp")+'"]');if(el)el.focus({preventScroll:true});return;
  }
  if(t.hasAttribute("data-goalall")){
    const n=parseInt(a("data-goalall"),10);if(!(n>=1&&n<=40))return;
    PLAN.goal=n;PLAN.goals={};touch("plan","plan");renderAll();return;
  }
  if(t.hasAttribute("data-grp")){
    const q=a("data-grp").split("|"),gi=parseInt(q[0],10),k=q[1];if(!validPart(k))return;
    const gs=PLAN.groups.filter(g=>g.length).map(g=>g.slice());
    const tgt=gs[gi]||(gs.push([]),gs[gs.length-1]);
    const had=tgt.indexOf(k)>=0;
    gs.forEach(g=>{const i=g.indexOf(k);if(i>=0)g.splice(i,1)});
    if(!had)tgt.push(k);
    PLAN.groups=gs.map(g=>PARTS.map(x=>x.key).filter(x=>g.indexOf(x)>=0)).filter(g=>g.length);
    touch("plan","plan");renderAll();return;
  }
  if(t.hasAttribute("data-dpart")){
    const k=a("data-dpart");if(!validPart(k))return;
    {const dd=S.dateAuto?todayS():S.date,el=document.getElementById("gq-"+k);if(el&&dayParts(dd,S.part).length>1){syncWheel(k);try{el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"})}catch(_){el.scrollIntoView()}return}}
    if(k===S.part)return;
    S.chosen=true;syncWheel(k);S.open=null;S.ed=null;S.addEx=false;S.dayAdd=false;S.histN=12;S.msg="";renderAll();return;
  }
  if(t.hasAttribute("data-trainpick")){
    const k=a("data-trainpick");if(!validPart(k))return;
    S.chosen=true;S.dateAuto=true;S.date=todayS();S.lib=false;S.pickKey=null;S.tab="log";wBegin();syncWheel(k);S.open=null;S.ed=null;S.addEx=false;S.dayAdd=false;S.msg="";renderAll();focusSheet();return;
  }
  if(t.hasAttribute("data-stview")){S.st=a("data-stview");renderAll();focusSheet();return}
  if(t.hasAttribute("data-stp")){S.stp=a("data-stp");renderAll();return}
  if(t.hasAttribute("data-stm")){S.stm=a("data-stm");renderAll();return}
  if(t.hasAttribute("data-navgo")){const p=a("data-navgo");S.page=p;if(p==="stats")S.st=null;S.msg="";S.ed=null;if(p==="train"){S.chosen=false;S.dayAdd=false}renderAll();focusSheet();return}
  if(t.hasAttribute("data-wresume")){S.page="train";renderAll();focusSheet();return}
  if(t.hasAttribute("data-wstart")){const d=todayS();S.cd=null;S.page="train";S.chosen=true;S.dateAuto=true;S.date=d;S.tab="log";S.lib=true;S.libSel=[];S.libQ="";S.libPart="";S.pickKey=null;S.open=null;S.ed=null;S.msg="";wEnd();wBegin();renderAll();focusSheet();return}
  if(t.hasAttribute("data-rstart")){
    const x=ASSIGN.plan&&ASSIGN.plan.sessions[parseInt(a("data-rstart"),10)];if(!x||!x.parts.length)return;
    const d=todayS(),cur=PLAN.day[d]||[];PLAN.day[d]=PARTS.map(q=>q.key).filter(k=>x.parts.indexOf(k)>=0||cur.indexOf(k)>=0);touch("plan","plan");
    syncWheel(x.parts[0]);S.page="train";S.chosen=true;S.dateAuto=true;S.date=d;S.tab="log";S.lib=false;S.pickKey=null;S.open=null;S.ed=null;S.msg="";wBegin();renderAll();focusSheet();return}
  if(t.hasAttribute("data-libopen")){S.cd=S.dateAuto?null:S.date;S.lib=true;S.libSel=[];S.libQ="";S.libPart="";renderAll();focusSheet();return}
  if(t.hasAttribute("data-libclose")){const d=todayS(),has=dayParts(d,S.part).some(k=>sessionEx(partOf(k),d).length)||(CARDIO[d]||[]).length>0;S.lib=false;if(!has){S.chosen=false;S.page="workout";wEnd()}renderAll();focusSheet();return}
  if(t.hasAttribute("data-libpart")){S.libPart=a("data-libpart");renderAll();return}
  if(t.hasAttribute("data-libsel")){const id=a("data-libsel"),L=S.libSel||(S.libSel=[]),i=L.indexOf(id);if(i>=0)L.splice(i,1);else L.push(id);renderAll();return}
  if(t.hasAttribute("data-libadd")){
    const d=S.dateAuto?todayS():S.date,ids=(S.libSel||[]).slice();if(!ids.length)return;const parts=[];
    ids.forEach(id=>{for(const p of PARTS){if(exList(p.key).some(e=>e.id===id)){if(parts.indexOf(p.key)<0)parts.push(p.key);break}}});
    const cur=PLAN.day[d]||[];PLAN.day[d]=PARTS.map(x=>x.key).filter(k=>cur.indexOf(k)>=0||parts.indexOf(k)>=0);
    setPicks(d,ids,true);syncWheel(parts[0]);S.part=parts[0];S.lib=false;S.libSel=[];S.libQ="";S.pickKey=null;S.open=null;S.msg="";wBegin();renderAll();focusSheet();return}
  if(t.hasAttribute("data-trainexit")&&["min","finish","discard"].indexOf(a("data-trainexit"))>=0){
    const m=a("data-trainexit"),d=S.dateAuto?todayS():S.date;
    if(m==="min"){S.page="workout";renderAll();focusSheet();return}
    if(!(SESS[d]&&Object.keys(SESS[d].ex).length)&&!PLAN.sched[d]){delete PLAN.day[d];delete PLAN.pick[d];touch("plan","plan")}
    wEnd();S.chosen=false;S.pickKey=null;S.open=null;S.ed=null;S.addEx=false;S.manage=false;S.dayAdd=false;S.lib=false;S.msg="";
    S.page=m==="finish"?"home":"workout";renderAll();focusSheet();return}
  if(t.hasAttribute("data-trainexit")){
    const m=a("data-trainexit"),d=S.dateAuto?todayS():S.date;
    if(m==="cancel"&&!(SESS[d]&&Object.keys(SESS[d].ex).length)){delete PLAN.day[d];delete PLAN.pick[d];touch("plan","plan")}
    S.chosen=false;S.pickKey=null;S.open=null;S.ed=null;S.addEx=false;S.manage=false;S.dayAdd=false;S.msg="";
    renderAll();focusSheet();return;
  }
  if(t.hasAttribute("data-mach")){const id=a("data-mach");S.mb=S.mb===id?"":id;renderAll();return}
  if(t.hasAttribute("data-wday")){const w=a("data-wday"),cur=S.wo===undefined?"s0":S.wo;S.wo=cur===w?"-":w;S.mb="";renderAll();return}
  if(t.hasAttribute("data-asstart")){
    const c=ASSIGN.plan,x=c&&c.sessions&&c.sessions[parseInt(a("data-asstart"),10)];if(!x)return;
    const d=todayS(),ids=[],parts=[];
    x.ex.forEach(e=>{
      const m=c.lib.find(q=>q.id===e.id);if(!m||!m.part)return;
      const ex=exList(m.part).find(q=>q.n===m.ex);if(!ex)return;
      if(ids.indexOf(ex.id)<0)ids.push(ex.id);if(parts.indexOf(m.part)<0)parts.push(m.part);
    });
    if(!ids.length)return;
    const pk=PARTS.map(q=>q.key).filter(k=>parts.indexOf(k)>=0);
    PLAN.day[d]=pk;PLAN.pick[d]=ids.slice(0,120);touch("plan","plan");
    S.page="train";S.chosen=true;S.dateAuto=true;S.date=d;S.tab="log";S.pickKey=null;S.manage=false;S.addEx=false;S.dayAdd=false;S.msg="";S.ed=null;
    syncWheel(pk[0]);
    const first=ids.find(id=>!hasSetsOn(d,id))||ids[0];S.open=first;
    renderAll();focusSheet();return;
  }
  if(t.hasAttribute("data-adpart")){
    const p=a("data-adpart").split("|"),A=S.ad;if(!A||!validPart(p[1]))return;
    const d=A.plan.days[p[0]]||(A.plan.days[p[0]]={parts:[],cardio:"",note:""}),i=d.parts.indexOf(p[1]);
    if(i>=0)d.parts.splice(i,1);else d.parts.push(p[1]);
    softKeep();return;
  }
  if(t.hasAttribute("data-adload")||t.hasAttribute("data-adsave")||t.hasAttribute("data-addel")){
    const A=S.ad,em=adEmail(),sb=window.AETHER_SB;
    if(!A||!sb||!ASSIGN.admin)return;
    if(!/^\S+@\S+\.\S+$/.test(em)){A.msg="Enter a valid email.";renderAll();return}
    const kind=t.hasAttribute("data-adload")?"load":t.hasAttribute("data-adsave")?"save":"del";
    (async()=>{
      try{
        if(kind==="load"){
          const r=await sb.from("gym_coach_plans").select("plan").eq("email",em).maybeSingle();if(r.error)throw r.error;
          const c=r.data&&cleanAssign(r.data.plan);
          A.plan=c||{note:"",steps:0,days:{}};A.msg=c?"Loaded.":"No plan yet for this account. Fill one in below.";
        }else if(kind==="save"){
          const c=cleanAssign(A.plan);if(!c){A.msg="Add at least one day, a note or a step goal.";renderAll();return}
          const r=await sb.from("gym_coach_plans").upsert({email:em,plan:c,updated_at:new Date().toISOString()});if(r.error)throw r.error;
          A.plan=c;A.msg="Saved. "+em+" will see it next time they open the app.";
        }else{
          if(!confirm("Delete the plan for "+em+"?"))return;
          const r=await sb.from("gym_coach_plans").delete().eq("email",em);if(r.error)throw r.error;
          A.plan={note:"",steps:0,days:{}};A.msg="Deleted.";
        }
      }catch(e){A.msg="Couldn't do that: "+((e&&e.message)||"error")}
      renderAll();
    })();return;
  }
  if(t.hasAttribute("data-cardday")){S.cd=a("data-cardday");S.page="cardio";S.msg="";renderAll();focusSheet();return}
  if(t.hasAttribute("data-sdate")){const d=cardDate(),n=addDays(d,parseInt(a("data-sdate"),10));S.cd=n>todayS()?todayS():n;S.msg="";renderAll();return}
  if(t.hasAttribute("data-stadd")){const el=sheet.querySelector("[data-stin]");if(!el)return;el.value=Math.max(0,(parseInt(el.value,10)||0)+parseInt(a("data-stadd"),10));return}
  if(t.hasAttribute("data-stsave")){
    const d=a("data-stsave"),el=sheet.querySelector("[data-stin]"),n=Math.round(parseFloat(el&&el.value));
    if(d>todayS())return;
    if(isFinite(n)&&n>0&&n<1000000)STEPS[d]=n;else delete STEPS[d];
    touch("steps",d);renderAll();return;
  }
  if(t.hasAttribute("data-stgoal")){
    const v=prompt("Daily step goal",String(STEPGOAL)),n=Math.round(parseFloat(v));
    if(isFinite(n)&&n>=500&&n<=200000){STEPGOAL=n;touch("steps","goal");renderAll()}
    return;
  }
  if(t.hasAttribute("data-cmach")){S.cm=a("data-cmach");S.cf=null;S.msg="";renderAll();return}
  if(t.hasAttribute("data-cstep")){
    const p=a("data-cstep").split("|"),k=p[0],f=CF[k];if(!f)return;
    const el=sheet.querySelector('[data-cf="'+k+'"]');if(!el)return;
    let v=parseFloat(el.value);if(!isFinite(v))v=0;
    v=Math.max(f[3]?1:0,Math.round((v+parseInt(p[1],10)*f[2])*100)/100);
    el.value=v;S.cf=S.cf||{};S.cf[k]=String(v);return;
  }
  if(t.hasAttribute("data-cadd")){
    const m=machOf(S.cm),o={id:"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),m:m[0],t:Date.now()};
    m[2].forEach(k=>{const el=sheet.querySelector('[data-cf="'+k+'"]'),v=el?parseFloat(el.value):NaN;if(isFinite(v)&&v>=0)o[k]=v});
    if(!(o.min>0)){say("__cardio","Enter how many minutes you did.",true);renderAll();return}
    const d=cardDate();
    CARDIO[d]=(CARDIO[d]||[]).concat(cleanCardio([o]));
    touch("cardio",d);S.cf=null;say("__cardio","Added "+m[1].toLowerCase()+".",false);
    if(S.lib){S.lib=false;S.chosen=true;S.page="train";S.libPart="";S.dateAuto=d===todayS();S.date=d;wBegin()}
    renderAll();return;
  }
  if(t.hasAttribute("data-cdel")){
    const v=a("data-cdel").split("|"),d=v[0],id=v[1],arr=CARDIO[d];if(!arr)return;
    if(!confirm("Delete this cardio entry?"))return;
    CARDIO[d]=arr.filter(b=>b.id!==id);if(!CARDIO[d].length)delete CARDIO[d];
    touch("cardio",d);renderAll();return;
  }
  if(t.hasAttribute("data-dprem")){
    const m=a("data-dprem");if(!validPart(m))return;
    const d=S.dateAuto?todayS():S.date,cur=dayParts(d,S.part).filter(x=>x!==m);if(!cur.length)return;
    PLAN.day[d]=cur;
    touch("plan","plan");if(S.part===m)syncWheel(cur[0]);S.open=null;S.ed=null;S.addEx=false;S.msg="";renderAll();return;
  }
  if(t.hasAttribute("data-dpadd")){
    const m=a("data-dpadd");
    if(m==="open"||m==="cancel"){S.dayAdd=m==="open";renderAll();return}
    if(!validPart(m))return;
    const d=S.dateAuto?todayS():S.date,cur=dayParts(d,S.part).concat(dayParts(d,m),[m]);
    PLAN.day[d]=PARTS.map(x=>x.key).filter(x=>cur.indexOf(x)>=0);
    touch("plan","plan");syncWheel(m);S.open=null;S.ed=null;S.addEx=false;S.dayAdd=false;S.msg="";renderAll();return;
  }
  if(t.hasAttribute("data-plangrp")){
    const g=a("data-plangrp").split(",").filter(validPart),d=S.calSel;if(d<todayS()||!g.length)return;
    const cur=planOf(d),same=cur.length===g.length&&g.every(k=>cur.indexOf(k)>=0);
    setPlan(d,same?[]:PARTS.map(x=>x.key).filter(x=>g.indexOf(x)>=0));S.msg="";renderAll();return;
  }
  if(t.hasAttribute("data-copy")){
    const txt=JSON.stringify({app:"aether-gym",version:1,unitShown:unit,plan:planOut(),sessions:SESS,cardio:CARDIO,steps:{goal:STEPGOAL,days:STEPS},photos:PHOTOS.map(p=>({id:p.id,date:p.date,note:p.note}))},null,1);
    const fallback=()=>{S.exportText=txt;S.copied=false;renderAll();const x=$("exp");if(x){x.focus();x.select()}};
    try{
      if(!navigator.clipboard||!navigator.clipboard.writeText){fallback();return}
      navigator.clipboard.writeText(txt).then(()=>{S.exportText=null;S.copied=true;renderAll();setTimeout(()=>{S.copied=false;if(S.page==="settings")renderAll()},2500)},fallback);
    }catch(err){fallback()}
  }
});
sheet.addEventListener("input",e=>{
  const el=e.target;
  if(el.hasAttribute&&el.hasAttribute("data-libq")){S.libQ=el.value;const L=sheet.querySelector("#liblist");if(L)L.innerHTML=libList();return}
  const KINDS=["w","r","lw","rw","lr","rr"];
  for(let i=0;i<KINDS.length;i++){const at="data-e"+KINDS[i];if(el.hasAttribute(at)){const id=el.getAttribute(at);(S.entry[id]=S.entry[id]||{})[KINDS[i]]=el.value;return}}
  if(el.hasAttribute("data-ed")&&S.ed){S.ed[el.getAttribute("data-ed")]=el.value;return}
  if(el.id==="newEx"){S.newName=el.value;return}
  if(el.id==="pDate"){S.pDate=el.value;return}
  if(el.id==="pNote"){S.pNote=el.value;return}
});
sheet.addEventListener("keydown",e=>{
  if(e.key!=="Enter")return;
  const el=e.target;
  const entryAttr=el.attributes&&Array.prototype.find.call(el.attributes,at=>/^data-e(w|r|lw|rw|lr|rr)$/.test(at.name));
  if(el.hasAttribute&&el.hasAttribute("data-ed")){
    e.preventDefault();const b=sheet.querySelector("[data-esave]");if(b)b.click();
  }else if(entryAttr){
    e.preventDefault();
    const id=entryAttr.value,b=sheet.querySelector('[data-log="'+id+'"]');if(b)b.click();
  }else if(el.id==="newEx"){e.preventDefault();const b=sheet.querySelector('[data-addex="save"]');if(b)b.click()}
});
sheet.addEventListener("focusout",()=>{
  if(!pendingRender)return;
  setTimeout(()=>{if(pendingRender&&!typing())renderAll()},0);
});
sheet.addEventListener("change",e=>{
  if(e.target.id==="pFile")addPhotos(e.target);
  if(e.target.hasAttribute&&e.target.hasAttribute("data-pick")){
    const id=e.target.getAttribute("data-pick");
    setPicks(S.date,[id],e.target.checked);
    S.pickKey=pickKeyOf(S.part,S.date);renderAll();
    const el=sheet.querySelector('[data-pick="'+id+'"]');if(el)el.focus({preventScroll:true});
    return;
  }
  if(e.target.hasAttribute&&e.target.hasAttribute("data-uni")){
    const id=e.target.getAttribute("data-uni"),on=e.target.checked,en=S.entry[id]||{};
    PLAN.uni[id]=on?1:0;
    if(on){if(en.r!=null){en.lr=en.r;en.rr=en.r}}else if(en.lr!=null)en.r=en.lr;
    S.entry[id]=en;S.ed=null;touch("plan","plan");renderAll();
  }
  if(e.target.hasAttribute&&e.target.hasAttribute("data-goalin")){
    const k=e.target.getAttribute("data-goalin"),g=Math.round(+e.target.value);
    if(validPart(k)&&g>=1&&g<=40&&g!==goalOf(k)){PLAN.goals[k]=g;touch("plan","plan")}
    renderAll();
  }
});

/* ---------- photos ---------- */
function shrink(file,max,q){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{
      URL.revokeObjectURL(url);
      const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
      const w=Math.max(1,Math.round(img.naturalWidth*k)),h=Math.max(1,Math.round(img.naturalHeight*k));
      const c=document.createElement("canvas");c.width=w;c.height=h;
      c.getContext("2d").drawImage(img,0,0,w,h);
      c.toBlob(b=>b?res(b):rej(new Error("encode")),"image/jpeg",q);
    };
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("decode"))};
    img.src=url;
  });
}
const toDataUrl=blob=>new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=()=>rej(f.error);f.readAsDataURL(blob)});
async function addPhotos(input){
  const files=Array.from(input.files||[]);input.value="";
  if(!files.length||S.upBusy)return;
  const date=isDate(S.pDate)&&S.pDate<=todayS()?S.pDate:todayS(),note=(S.pNote||"").trim().slice(0,120);
  S.upBusy=true;S.pMsg="Adding "+files.length+(files.length===1?" photo…":" photos…");S.pErr=false;renderAll();
  let ok=0,fail="";
  for(const f of files){
    try{
      const id="p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
      if(B.mode==="cloud"){
        if(!B.assets)throw new Error("Photo storage isn't available here.");
        const blob=await shrink(f,1600,0.85),up=await B.assets.upload(blob,{type:"image/jpeg"});
        PHOTOS.push({id:id,date:date,note:note,asset:up.id,at:Date.now()});
      }else{
        const blob=await shrink(f,900,0.7);
        PHOTOS.push({id:id,date:date,note:note,data:await toDataUrl(blob),at:Date.now()});
      }
      sortPhotos();touch("photo",id);ok++;
      if(B.mode==="local"&&B.err){PHOTOS=PHOTOS.filter(p=>p.id!==id);B.err=null;throw new Error("This browser's storage is full.")}
    }catch(err){
      fail=err&&err.message==="decode"?"Couldn't read that image. Try a JPG or PNG.":(err&&err.message)||"Couldn't add that photo.";
      if(err&&err.code==="quota_or_state")fail="This page's photo storage is full.";
    }
  }
  S.upBusy=false;S.pNote=ok?"":S.pNote;
  S.pErr=!!fail;S.pMsg=fail?(ok?ok+" added. "+fail:fail):(ok+(ok===1?" photo":" photos")+" added to "+dShort(date)+".");
  renderAll();
}
async function deletePhoto(id){
  const p=PHOTOS.find(x=>x.id===id);if(!p)return;
  PHOTOS=PHOTOS.filter(x=>x.id!==id);touch("photo",id);
  if(B.mode==="cloud"&&B.assets&&p.asset){try{await B.assets.delete(p.asset)}catch(e){}}
}
$("lb").addEventListener("click",e=>{
  const b=e.target.closest("[data-lb]");
  if(!b){if(e.target===$("lb")){S.lb=null;S.lbConfirm=false;renderLb()}return}
  const act=b.getAttribute("data-lb"),i=PHOTOS.findIndex(p=>p.id===S.lb);
  if(act==="close"){S.lb=null;S.lbConfirm=false}
  else if(act==="prev"&&i>0){S.lb=PHOTOS[i-1].id}
  else if(act==="next"&&i<PHOTOS.length-1){S.lb=PHOTOS[i+1].id}
  else if(act==="del"){S.lbConfirm=true}
  else if(act==="delno"){S.lbConfirm=false}
  else if(act==="delyes"){
    const nxt=PHOTOS[i+1]||PHOTOS[i-1];
    deletePhoto(S.lb);S.lb=nxt&&nxt.id!==S.lb?nxt.id:null;S.lbConfirm=false;renderAll();return;
  }
  renderLb();
});
document.addEventListener("keydown",e=>{
  if($("lb").hidden)return;
  const i=PHOTOS.findIndex(p=>p.id===S.lb);
  if(e.key==="Escape"){S.lb=null;S.lbConfirm=false;renderLb()}
  else if(e.key==="ArrowLeft"&&i>0){S.lb=PHOTOS[i-1].id;S.lbConfirm=false;renderLb()}
  else if(e.key==="ArrowRight"&&i<PHOTOS.length-1){S.lb=PHOTOS[i+1].id;S.lbConfirm=false;renderLb()}
});

/* ---------- start ---------- */
(function boot(){
  layout();
  angle=angleFor(0);position();checkFront();
  booting=false;
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  setStatus();
  connect();
})();

/* ---------- hub registration ---------- */
if(window.AETHER)AETHER.app({
  id:"gym",name:"Gym",tint:"hub",glyph:"gym",slot:3,kw:"workout training exercise lift sets reps",
  onShow(){layout();if(pendingRender&&!typing())renderAll()},
  sections(){
    return [
      {id:"home",label:"Training overview",kw:"last 30 days goals personal bests"},
      {id:"train",label:"Train",kw:"log session sets workout"},
      {id:"cardio",label:"Cardio",kw:"treadmill speed incline bike rower cross trainer stair climber elliptical run walk"},
      {id:"cal",label:"Training calendar",kw:"plan schedule days streak"},
      {id:"photos",label:"Progress photos",kw:"pictures"},
      {id:"settings",label:"Gym settings",kw:"unit kg lb rest timer backup goals training days"}
    ].concat(PARTS.map(p=>({id:"part:"+p.key,label:"Train "+p.label.toLowerCase(),sub:"Body part",kw:p.label+" "+p.ex.map(x=>x[1]).join(" ")})));
  },
  go(sec){
    if(sec.indexOf("part:")===0){const k=sec.slice(5);if(!validPart(k))return;S.tab="log";pickPart(k);return}
    if(["home","train","cardio","cal","photos","settings"].indexOf(sec)<0)return;
    S.page=sec;S.msg="";S.ed=null;S.exportText=null;S.copied=false;renderAll();focusSheet();
  },
  summary(){
    const I=idx(),t=todayS(),ws=wkStart(t),wk=I.dates.filter(d=>d>=ws&&d<=t);
    let sets=0,vv=0;wk.forEach(d=>{sets+=I.byDate[d].sets;vv+=I.byDate[d].vol});
    let sk=0,dd=I.byDate[t]?t:addDays(t,-1);while(I.byDate[dd]){sk++;dd=addDays(dd,-1)}
    const tp=planOf(t),done=k=>!!(I.byDate[t]&&I.byDate[t].parts[k]);
    let next;
    if(tp.length)next=tp.some(k=>!done(k))?"Planned today: "+namesOf(tp):"Today's plan is done: "+namesOf(tp);
    else{const nx=nextUp();next="Next up: "+namesOf(groupOf(nx.key))+(nx.last?", last trained "+agoLong(nx.last):"")}
    let bars='<span class="hub-wk">';
    for(let i=0;i<7;i++){
      const d=addDays(ws,i),b=I.byDate[d],pl=!b&&d>=t&&planOf(d).length>0;
      bars+='<span class="'+(b?"on ":"")+(pl?"pl ":"")+(d===t?"today":"")+'" style="--h:'+(b?Math.min(1,.3+b.sets/24):(pl?.3:0)).toFixed(2)+'"><i></i><b>'+"MTWTFSS"[i]+'</b></span>';
    }
    bars+='</span>';
    const n=wk.length,val=n+(n===1?" session":" sessions");
    return {short:val,eyebrow:"This week",value:val,
      sub:n?nf(sets)+(sets===1?" set · ":" sets · ")+vol(vv)+(sk>1?" · "+sk+"-day streak":""):"Nothing logged yet this week",
      viz:bars,next:next,aria:val+" this week. "+next};
  },
  brief(){
    if(B.mode==="pending"||(B.mode==="cloud"&&!(B.gotPlan&&B.gotSess)))return {loading:true,slots:1};
    const I=idx(),t=todayS(),tp=planOf(t).filter(validPart),bd=I.byDate[t],h=new Date().getHours();
    const done=k=>!!(bd&&bd.parts[k]),low=s=>s.toLowerCase();
    const setsTxt=n=>nf(n)+(n===1?" set":" sets");
    const lastOf=ks=>{let l=null;ks.forEach(k=>{const x=I.part[k]&&I.part[k].last;if(x&&(!l||x>l))l=x});return l};
    const ahead=Object.keys(PLAN.sched).filter(d=>d>t&&planOf(d).some(validPart)).sort();
    const whenOf=d=>{const n=diff(d,t);return n===1?"tomorrow":n<7?"on "+WD[parse(d).getDay()]:"on "+dShort(d)};
    const lines=[],stats=[];let st;
    if(tp.length){
      const dn=tp.filter(done),todo=tp.filter(k=>!done(k));
      if(!todo.length){
        st={label:"Training",value:"Done",sub:namesOf(tp)+" · "+setsTxt(bd.sets),ring:1,go:"home",rank:3};
        lines.push({text:"Today's "+low(namesOf(tp))+" session is done.",em:"done",rank:3});
      }else if(dn.length){
        st={label:"Training",value:dn.length+" of "+tp.length,sub:namesOf(todo)+" still to do",ring:dn.length/tp.length,go:"part:"+todo[0],rank:7};
        lines.push({text:namesOf(dn)+" done, "+low(namesOf(todo))+" still to go.",em:low(namesOf(todo))+" still to go",rank:7});
      }else{
        const r=h<21?8:6;
        st={label:"Training",value:namesOf(tp),sub:"Planned · not started",ring:0,go:"part:"+tp[0],rank:r};
        lines.push({text:namesOf(tp)+(tp.length>1?" are":" is")+" on the plan today.",em:namesOf(tp),rank:r});
      }
    }else if(bd){
      const ks=PARTS.map(p=>p.key).filter(k=>bd.parts[k]);
      st={label:"Training",value:"Done",sub:(ks.length?namesOf(ks)+" · ":"")+setsTxt(bd.sets),ring:1,go:"home",rank:3};
      lines.push({text:"You've trained "+(ks.length?low(namesOf(ks)):"")+" today.",em:"trained",rank:3});
    }else{
      const nx=ahead[0];
      st={label:"Training",value:"Rest day",sub:nx?namesOf(planOf(nx).filter(validPart))+" "+whenOf(nx):"Nothing planned",go:nx?"cal":"train",rank:2};
      lines.push({text:"Rest day today"+(nx?", with "+low(namesOf(planOf(nx).filter(validPart)))+" "+whenOf(nx)+".":"."),em:"Rest day",rank:2});
    }
    stats.push(st);
    const pbT=I.pbs.filter(e=>e.date===t);
    if(pbT.length)lines.push({text:"New personal best on "+pbT[0].n+(pbT.length>1?" and "+(pbT.length-1)+" more":"")+".",em:"personal best",rank:5});
    let sk=0,dd=bd?t:addDays(t,-1);while(I.byDate[dd]){sk++;dd=addDays(dd,-1)}
    if(sk>=3)lines.push({text:sk+"-day training streak.",em:sk+"-day",rank:2});
    const agenda=ahead.filter(d=>d<=addDays(t,7)).map(d=>{
      const ks=planOf(d).filter(validPart),l=lastOf(ks);
      return {d:d,title:namesOf(ks),sub:l?"Last trained "+dShort(l):"Not logged yet",go:"cal"};
    });
    const todo=tp.find(k=>!done(k));
    return {lines:lines,stats:stats,agenda:agenda,plan:{label:"Plan your training",go:"cal"},
      actions:[{label:"Log a set",icon:"log",go:todo?"part:"+todo:"train"},{label:"Add photo",icon:"camera",go:"photos"}]};
  }
});
})();
