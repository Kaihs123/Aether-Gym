/* AETHER Gym coach: a chat with Claude about your own training.
   Talks to the "coach" Supabase Edge Function, which holds the Anthropic key. No key is ever in this file. */
(function(){
"use strict";
var KEY="aether-gym-coach-chat",msgs=[],busy=false,ov=null;
try{msgs=JSON.parse(sessionStorage.getItem(KEY)||"[]")||[]}catch(e){}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(msgs.slice(-20)))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmt(t){return esc(t).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")}
var STARTERS=["What should I train today?","How do I add sets and reps?","Am I making progress?","Suggest a push/pull/legs plan"];

function open(){
  if(ov)return;
  ov=document.createElement("div");ov.className="coach-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Coach");
  ov.innerHTML='<div class="coach-sheet"><div class="coach-head"><div><b>Coach</b><small>Powered by Claude. Knows your recent sessions.</small></div><button type="button" class="coach-x" aria-label="Close">&times;</button></div>'+
    '<div class="coach-log" aria-live="polite"></div>'+
    '<form class="coach-form"><textarea rows="1" maxlength="1000" placeholder="Ask your coach…" aria-label="Message"></textarea><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form></div>';
  document.body.appendChild(ov);
  var log=ov.querySelector(".coach-log"),form=ov.querySelector("form"),ta=form.querySelector("textarea");
  function draw(){
    var h="";
    if(!msgs.length){h+='<div class="coach-b a">Hi! I can plan your week, explain how to log workouts, or look at how your lifts are going. What do you want to work on?</div><div class="coach-st">'+STARTERS.map(function(s){return '<button type="button">'+esc(s)+'</button>'}).join("")+'</div>'}
    msgs.forEach(function(m){h+='<div class="coach-b '+(m.role==="user"?"u":"a")+(m.err?" err":"")+'">'+fmt(m.content)+'</div>'});
    if(busy)h+='<div class="coach-b a typing"><i></i><i></i><i></i></div>';
    log.innerHTML=h;log.scrollTop=log.scrollHeight;
    log.querySelectorAll(".coach-st button").forEach(function(b){b.addEventListener("click",function(){send(b.textContent)})});
  }
  function close(){if(ov){ov.remove();ov=null}document.removeEventListener("keydown",esc_)}
  function esc_(e){if(e.key==="Escape")close()}
  ov.addEventListener("click",function(e){if(e.target===ov)close()});
  ov.querySelector(".coach-x").addEventListener("click",close);
  document.addEventListener("keydown",esc_);
  function send(text){
    text=(text||"").trim();if(!text||busy)return;
    var sb=window.AETHER_SB;if(!sb){msgs.push({role:"assistant",content:"Sign in to use the coach.",err:1});draw();return}
    msgs.push({role:"user",content:text});busy=true;ta.value="";draw();save();
    var payload=msgs.filter(function(m){return !m.err}).slice(-12).map(function(m){return {role:m.role,content:m.content}});
    sb.functions.invoke("coach",{body:{messages:payload}}).then(function(r){
      busy=false;
      if(r.error){
        var ctx=r.error.context,p=ctx&&ctx.json?ctx.json().catch(function(){return null}):Promise.resolve(null);
        return p.then(function(j){msgs.push({role:"assistant",content:(j&&j.error)||"The coach couldn't answer. Try again in a moment.",err:1})});
      }
      msgs.push({role:"assistant",content:(r.data&&r.data.reply)||"No reply. Try again."});
    }).catch(function(){busy=false;msgs.push({role:"assistant",content:"Couldn't reach the coach. Check your connection.",err:1})}).then(function(){save();if(ov)draw()});
  }
  form.addEventListener("submit",function(e){e.preventDefault();send(ta.value)});
  ta.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&matchMedia("(pointer:fine)").matches){e.preventDefault();send(ta.value)}});
  ta.addEventListener("input",function(){ta.style.height="auto";ta.style.height=Math.min(120,ta.scrollHeight)+"px"});
  draw();
}

function mount(){
  var n=0,t=setInterval(function(){
    var bar=document.querySelector(".hub-top-r");
    if(!bar&&++n<80)return;
    clearInterval(t);if(!bar||bar.querySelector(".coach-btn"))return;
    var b=document.createElement("button");b.type="button";b.className="hub-ibtn coach-btn";b.title="Coach";b.setAttribute("aria-label","Ask the coach");
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/></svg>';
    bar.insertBefore(b,bar.firstChild);b.addEventListener("click",open);
    /* the top-bar buttons are hidden on wide screens, so also offer a floating button there */
    var f=document.createElement("button");f.type="button";f.className="coach-fab";f.setAttribute("aria-label","Ask the coach");f.innerHTML=b.innerHTML+"<span>Coach</span>";f.addEventListener("click",open);document.body.appendChild(f);
  },100);
}
window.AETHER_COACH={mount:function(){(window.AETHER_SB&&window.claude?window.claude.use("user"):Promise.resolve()).then(mount)},open:open};
})();
