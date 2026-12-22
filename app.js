const {useState:S,useEffect:E,useRef:R}=React, html=htm.bind(React.createElement);
const {Radio,Moon,Sun,Flag,Send,SkipForward,X}=LucideReact;
const UNIS=['University of Chittagong (CU)','Chittagong University of Engineering & Technology (CUET)','International Islamic University Chittagong (IIUC)','Chittagong Independent University (CIU)','Premier University, Chittagong','Port City International University (PCIU)','Southern University Bangladesh','East Delta University (EDU)','BGC Trust University Bangladesh','University of Science & Technology Chittagong (USTC)','Chittagong Medical University (CMU)','Chittagong Veterinary and Animal Sciences University (CVASU)','Asian University for Women (AUW)','University of Creative Technology Chittagong (UCTC)','Bandarban University (Regional)',"Cox's Bazar International University (Regional)"];
const COLLEGES=['Chittagong College','Government Hazi Mohammad Mohsin College','Government City College, Chattogram','Government Commerce College, Chattogram','Bakalia Government College','Chittagong Collegiate School & College','Ispahani Public School & College','Faujdarhat Cadet College','Bangladesh Navy School & College, Chattogram','BAF Shaheen College, Chattogram','Cantonment English School & College (CESC)','Chittagong Cantonment Public College (CCPC)','Hazera-Taju Degree College','Omargani M.E.S. College','Pahartali University College','Sir Ashutosh Government College','Patiya Government College','Satkania Government College','Hathazari Government College','Agrabad Mohila College',"Chittagong Government Women's College",'Halishahar Cantonment Public School & College','Agrabad Government Colony High School & College','Kazem Ali School & College',"Saint Placid's School & College","Dr. Khastagir Government Girls' High School & College"];
const T={ctg:{hi:'নতুন মানুষের লগে হতা হন',go:'হতা শুরু গরন',find:'চাটগাঁইয়া মানুষ তোয়াইর...',ph:'কিছু লেখন...'},
 bn:{hi:'নতুন মানুষের সাথে কথা বলুন',go:'চ্যাট শুরু করুন',find:'অপরিচিত কাউকে খোঁজা হচ্ছে...',ph:'মেসেজ লিখুন...'},
 en:{hi:'Talk to someone new from Chattogram',go:'Start Chatting',find:'Looking for a Chatgaiya stranger...',ph:'Type a message...'}};
const tag=b=>!b?'👤 Stranger from Chattogram':(UNIS.includes(b)?'🎓':'🏫')+' Stranger from '+(b.match(/\((?!Regional)([A-Z]+)\)/)?.[1]||b);
const valid=b=>UNIS.includes(b)||COLLEGES.includes(b)?b:'';
const store={get:()=>{try{return +localStorage.getItem('cooldown')||0}catch{return 0}},set:v=>{try{localStorage.setItem('cooldown',v)}catch{}}};
const configured=!CONFIG.SUPABASE_URL.includes('YOUR-')&&!CONFIG.SUPABASE_ANON_KEY.includes('YOUR-')&&!!window.supabase;
const sb=configured?supabase.createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_ANON_KEY):null;
const REACTS=['❤️','😂','👍','😮','😢','🙏'], isCode=c=>typeof c==='string'&&/^[0-9a-f-]{36}$/.test(c);
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const ME=uid();
const btn='rounded-xl px-4 py-3 font-medium transition active:scale-95 disabled:opacity-40 ';
const green=btn+'bg-[#059669] hover:bg-[#047857] dark:hover:bg-[#047857] text-white ', plain=btn+'border border-[#E1E9E4] dark:border-[#1E2B24] ';

function App(){
 const [screen,setScreen]=S('home'),[lang,setLang]=S('ctg'),[badge,setBadge]=S(''),[q,setQ]=S(''),[open,setOpen]=S(false);
 const [adult,setAdult]=S(false),[local,setLocal]=S(false),[down,setDown]=S(false),[dark,setDark]=S(false);
 const [msgs,setMsgs]=S([]),[text,setText]=S(''),[warn,setWarn]=S(''),[typing,setTyping]=S(false),[sure,setSure]=S(false);
 const [other,setOther]=S(''),[online,setOnline]=S(null),[slow,setSlow]=S(false),[until,setUntil]=S(store.get()),[now,setNow]=S(Date.now());
 const lobby=R(),room=R(),state=R('idle'),pending=R(0),peer=R(''),blocked=R(new Set()),strikes=R(0),last=R(0),timers=R([]),end=R(),me=R({}),esc=R(0),typed=R(0),warned=R('');
 const [friends,setFriends]=S(()=>{try{return JSON.parse(localStorage.getItem('friends'))||[]}catch{return[]}});
 const [onF,setOnF]=S({}),[ask,setAsk]=S(''),[naming,setNaming]=S(null),[nick,setNick]=S(''),[invite,setInvite]=S(null),[pal,setPal]=S(null),[sel,setSel]=S(''),[reply,setReply]=S(null);
 const chans=R({}),reqCode=R(''),out=R(null);
 const saveFriends=l=>{setFriends(l);try{localStorage.setItem('friends',JSON.stringify(l))}catch{}};
 const t=T[lang], wait=Math.max(0,Math.ceil((until-now)/1000));
 me.current={badge,screen};
 const later=(f,ms)=>timers.current.push(setTimeout(f,ms));
 const add=(from,body,id=uid(),re='')=>setMsgs(m=>[...m,{from,body,k:id,re,r:{}}]);
 const setReact=(id,who,e)=>setMsgs(m=>m.map(x=>x.k===id?{...x,r:{...x.r,[who]:x.r[who]===e?'':e}}:x));
 E(()=>{const i=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(i)},[]);
 E(()=>{document.documentElement.classList.toggle('dark',dark)},[dark]);
 E(()=>{end.current?.scrollIntoView({behavior:'smooth'})},[msgs,typing]);
 E(()=>{if(!warn)return;const x=setTimeout(()=>setWarn(''),6000);return()=>clearTimeout(x)},[warn]);
 E(()=>{if(!sure)return;const x=setTimeout(()=>setSure(false),3000);return()=>clearTimeout(x)},[sure]);
 E(()=>{setSlow(false);if(screen!=='queue')return;const x=setTimeout(()=>setSlow(true),15000);return()=>clearTimeout(x)},[screen]);

 const lsend=(event,payload)=>lobby.current?.send({type:'broadcast',event,payload});
 const rsend=(event,payload={})=>room.current?.send({type:'broadcast',event,payload:{...payload,from:ME}});
 const setStatus=s=>{state.current=s;lobby.current?.track({s})};
 const leave=(bye=true)=>{timers.current.forEach(clearTimeout);timers.current=[];
  if(room.current){if(bye)rsend('bye');sb.removeChannel(room.current);room.current=null}
  setTyping(false);setSure(false);setAsk('');setReply(null);setSel('');setPal(null);reqCode.current=''};
 const ended=()=>{leave(false);setStatus('idle');setScreen('ended')};
 function join(id,them,b,friend){
  leave();peer.current=them;setStatus('busy');setOther(valid(b));setMsgs([]);setScreen('chat');
  const c=sb.channel('room-'+id,{config:{presence:{key:ME}}});room.current=c;let seen=false;
  c.on('broadcast',{event:'msg'},({payload:p})=>{if(p.from===them&&typeof p.body==='string'&&p.body.length<=500&&(r=>!r||SOFT_WARNING[r])(moderate(p.body))){setTyping(false);add('them',p.body,String(p.id),String(p.re||''))}})
   .on('broadcast',{event:'react'},({payload:p})=>{if(p.from===them&&REACTS.includes(p.e))setReact(p.id,'them',p.e)})
   .on('broadcast',{event:'freq'},({payload:p})=>{if(p.from===them&&isCode(p.code))setAsk(p.code)})
   .on('broadcast',{event:'fok'},({payload:p})=>{if(p.from===them&&p.code===reqCode.current){reqCode.current='';setNick('');setNaming({code:p.code,side:'a'})}})
   .on('broadcast',{event:'typing'},()=>{setTyping(true);later(()=>setTyping(false),2000)})
   .on('broadcast',{event:'bye'},ended)
   .on('presence',{event:'sync'},()=>{const here=!!c.presenceState()[them];if(here)seen=true;else if(seen)ended()})
   .subscribe(s=>{if(s==='SUBSCRIBED')c.track({})});
  later(()=>{if(!seen)friend?ended():start()},10000);
 }
 // lobby: presence gives the counter and the queue; offer -> accept avoids double matches
 E(()=>{if(!sb)return;
  const c=sb.channel('ctg-lobby',{config:{presence:{key:ME}}});lobby.current=c;
  const match=()=>{if(state.current!=='waiting'||Date.now()<pending.current)return;
   const free=Object.entries(c.presenceState()).filter(([k,v])=>k!==ME&&v.at(-1).s==='waiting'&&!blocked.current.has(k));
   const pick=free.filter(([k])=>ME<k)[Math.floor(Math.random()*free.filter(([k])=>ME<k).length)];
   if(!pick)return;pending.current=Date.now()+4000;lsend('offer',{to:pick[0],from:ME,room:crypto.randomUUID(),badge:me.current.badge})};
  c.on('presence',{event:'sync'},()=>{setOnline(Object.keys(c.presenceState()).length);match()})
   .on('broadcast',{event:'offer'},({payload:p})=>{if(p.to!==ME||state.current!=='waiting'||Date.now()<pending.current||blocked.current.has(p.from))return;
    join(p.room,p.from,p.badge);lsend('accept',{to:p.from,from:ME,room:p.room,badge:me.current.badge})})
   .on('broadcast',{event:'accept'},({payload:p})=>{if(p.to===ME&&state.current==='waiting')join(p.room,p.from,p.badge)})
   .subscribe(s=>{setDown(s!=='SUBSCRIBED');if(s==='SUBSCRIBED')c.track({s:state.current});else setOnline(null)});
  const i=setInterval(match,2500);
  return()=>{clearInterval(i);leave();sb.removeChannel(c);lobby.current=null;setOnline(null)}},[]);

 E(()=>{if(!sb)return;
  friends.forEach(f=>{const c=sb.channel('fr-'+f.code,{config:{presence:{key:f.side}}});chans.current[f.code]=c;
   const say=(event,payload)=>c.send({type:'broadcast',event,payload});
   c.on('presence',{event:'sync'},()=>setOnF(o=>({...o,[f.code]:!!c.presenceState()[f.side==='a'?'b':'a']})))
    .on('broadcast',{event:'invite'},({payload:p})=>{if(state.current==='busy'||store.get()>Date.now())return say('no',{});setInvite({f,room:p.room,from:p.from});setTimeout(()=>setInvite(i=>i?.room===p.room?null:i),30000)})
    .on('broadcast',{event:'yes'},({payload:p})=>{if(out.current!==p.room||state.current==='busy')return;out.current=null;join(p.room,p.from,'',true);setPal(f)})
    .on('broadcast',{event:'no'},()=>setWarn(f.name+' এখন chat করতে পারছে না।'))
    .subscribe(x=>{if(x==='SUBSCRIBED')c.track({})})});
  return()=>{Object.values(chans.current).forEach(c=>sb.removeChannel(c));chans.current={}}},[friends.map(f=>f.code).join()]);
 const fsay=(f,event,payload)=>chans.current[f.code]?.send({type:'broadcast',event,payload});
 function callFriend(f){if(store.get()>Date.now())return;out.current=crypto.randomUUID();fsay(f,'invite',{room:out.current,from:ME});setWarn(f.name+' কে chat request পাঠানো হয়েছে...')}
 function accept(){const {f,room:r,from}=invite;setInvite(null);fsay(f,'yes',{room:r,from:ME});join(r,from,'',true);setPal(f)}
 function addFriend(){if(friends.length>=20)return setWarn('সর্বোচ্চ ২০ জন friend রাখা যাবে।');reqCode.current=crypto.randomUUID();rsend('freq',{code:reqCode.current});setWarn('Friend request পাঠানো হয়েছে।')}
 function acceptFriend(){rsend('fok',{code:ask});setNick('');setNaming({code:ask,side:'b'});setAsk('')}
 function saveNick(e){e.preventDefault();if(!nick.trim())return;saveFriends([...friends,{...naming,name:nick.trim()}]);setNaming(null)}
 function react(id,e){setReact(id,'me',e);rsend('react',{id,e});setSel('')}
 function start(){
  if(!sb||Date.now()<store.get())return;
  leave();setMsgs([]);setText('');setScreen('queue');
  setStatus('waiting');
 }
 const home=()=>{leave();setStatus('idle');setMsgs([]);setScreen('home')};
 function skip(){if(!sure)return setSure(true);start()}
 E(()=>{const k=e=>{if(e.key!=='Escape'||me.current.screen!=='chat')return;
   if(Date.now()-esc.current<800){esc.current=0;start()}else{esc.current=Date.now();setSure(true)}};
  addEventListener('keydown',k);return()=>removeEventListener('keydown',k)});
 function report(){blocked.current.add(peer.current);if(pal)saveFriends(friends.filter(f=>f.code!==pal.code));ended();add('sys','Reported. You will not be matched with this person again in this session.')}
 function send(e){e.preventDefault();const body=text.trim();if(!body)return;
  if(body.length>500)return setWarn('Maximum 500 characters.');
  if(Date.now()-last.current<1000)return setWarn('একটু ধীরে / Wait 1 second between messages.');
  const reason=moderate(body);
  if(SOFT_WARNING[reason]&&warned.current!==body){warned.current=body;return setWarn(SOFT_WARNING[reason])}
  if(reason&&!SOFT_WARNING[reason]){strikes.current++;
   if(strikes.current>=3){strikes.current=0;const u=Date.now()+120000;store.set(u);setUntil(u);setNow(Date.now());setText('');home()}
   return setWarn(MOD_WARNING+(strikes.current?` (${strikes.current}/3)`:''))}
  warned.current='';last.current=Date.now();const id=uid(),re=reply?.k||'';add('me',body,id,re);setReply(null);setText('');setWarn('');
  rsend('msg',{body,id,re});
 }
 const card='bg-white dark:bg-[#111815] border border-[#E1E9E4] dark:border-[#1E2B24] rounded-2xl ';
 const check=(v,set,label)=>html`<label class="flex gap-3 text-sm"><input type="checkbox" class="accent-emerald-600 w-5 h-5 shrink-0" checked=${v} onChange=${e=>set(e.target.checked)}/>${label}</label>`;
 const pick=b=>{setBadge(b);setOpen(false);setQ('')};
 const group=(name,list)=>{const f=list.filter(x=>x.toLowerCase().includes(q.toLowerCase()));return f.length>0&&html`<div><p class="px-3 pt-2 text-xs text-[#5B6B62] dark:text-[#93A69B]">${name}</p>${f.map(x=>html`<button key=${x} class="block w-full text-left px-3 py-2 text-sm hover:bg-emerald-500/10" onClick=${()=>pick(x)}>${x}</button>`)}</div>`};

 return html`<main class="relative mx-auto max-w-md h-[100dvh] flex flex-col p-3 gap-3 overflow-hidden" style=${{paddingBottom:'max(.75rem,env(safe-area-inset-bottom))'}}>
  <header class="relative flex items-center justify-between gap-2">
  <span class="text-sm rounded-full px-3 py-1 bg-[#D1FAE5] text-[#065F46]">${down||!sb?'Not connected':`🟢 ${online??'…'} Chatgaiyas online`}</span>
  ${screen==='chat'?html`<button class="flex gap-1 items-center text-[#EF4444] text-sm p-2" onClick=${report}><${Flag} size=16/>Report</button>`
  :html`<button aria-label="Toggle dark mode" class="p-2" onClick=${()=>setDark(!dark)}><${dark?Sun:Moon} size=20/></button>`}
 </header>

 ${screen==='home'&&html`<section class="relative flex-1 overflow-y-auto space-y-4 pop">
  <h1 class="text-3xl font-bold leading-snug pt-4">${t.hi}</h1>
  <div class=${card+'p-4 text-center'}>
   <img src=${/* INSERT_CHATTOGRAM_MAP_HERE */'chattogram-map.png'} alt="Chattogram map" class="mx-auto h-52 object-contain dark:invert"/>
   <p class="text-sm font-bold text-[#047857] dark:text-[#10B981]">চট্টগ্রাম · Chattogram</p></div>
  ${friends.length>0&&html`<div class=${card+'p-4 space-y-2'}><p class="font-bold">আমার Friends</p>${friends.map(f=>html`<div key=${f.code} class="flex items-center gap-2 text-sm">
   <span>${onF[f.code]?'🟢':'⚪'}</span><span class="flex-1 truncate">${f.name}</span>
   <button class=${green+'!py-1'} disabled=${!onF[f.code]||!adult||!local} onClick=${()=>callFriend(f)}>Chat</button>
   <button aria-label="Remove friend" class="p-1" onClick=${()=>confirm('Remove '+f.name+'?')&&saveFriends(friends.filter(x=>x.code!==f.code))}><${X} size=16/></button></div>`)}</div>`}
  <div class=${card+'p-4 space-y-4'}>
   <div class="grid grid-cols-3 gap-1">${[['ctg','চাঁটগাইয়া'],['bn','বাংলা'],['en','English']].map(([k,l])=>html`<button key=${k} aria-pressed=${lang===k} onClick=${()=>setLang(k)} class=${'rounded-full py-2 text-sm border '+(lang===k?'bg-[#059669] border-[#059669] text-white':'border-[#E1E9E4] dark:border-[#1E2B24]')}>${l}</button>`)}</div>
   <div><button class=${plain+'w-full text-left text-sm'} onClick=${()=>setOpen(!open)}>${badge||'Campus badge (optional): hidden'}</button>
    ${open&&html`<div class="mt-2 border border-[#E1E9E4] dark:border-[#1E2B24] rounded-xl"><input class="w-full bg-transparent p-3 outline-none" placeholder="Search university or college" value=${q} onChange=${e=>setQ(e.target.value)}/>
     <div class="max-h-52 overflow-y-auto"><button class="px-3 py-2 text-sm" onClick=${()=>pick('')}>Hide / Prefer not to say</button>${group('Universities',UNIS)}${group('Colleges',COLLEGES)}</div></div>`}</div>
   ${check(adult,setAdult,'I confirm I am 18 years or older.')}
   ${check(local,setLocal,'I am from Chattogram / currently residing in Chattogram and agree to follow community guidelines.')}
   <p class="text-xs text-[#5B6B62] dark:text-[#93A69B]">Guidelines: be respectful. Don't share or ask for names, numbers, social IDs or gender. No sexual or abusive talk.</p>
   <button class=${green+'w-full'} disabled=${!sb||!adult||!local||wait>0} onClick=${start}>${wait?`Cooldown ${wait}s`:t.go}</button>
   ${!sb&&html`<p class="text-sm text-[#B91C1C]">Server not set up. Add your Supabase keys in config.js.</p>`}
   <p class="text-center text-xs text-[#5B6B62] dark:text-[#93A69B] pt-2">This website made by <a href="https://www.facebook.com/share/1FL9fBccje/" target="_blank" rel="noopener noreferrer" class="font-bold text-[#047857] dark:text-[#10B981] underline">Sakibul Islam Sakif</a></p>
  </div></section>`}

 ${screen==='queue'&&html`<section class="flex-1 grid place-content-center justify-items-center gap-6 text-center">
  <div class="relative w-28 h-28 grid place-items-center text-4xl"><span class="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping"></span><${Radio} size=40 class="text-[#059669]"/></div>
  <p>Searching for a real stranger in Chattogram...</p>${lang!=='en'&&html`<p class="text-sm">${t.find}</p>`}${slow&&html`<p class="text-sm text-[#5B6B62] dark:text-[#93A69B]">No one is free yet. Keep waiting or try again later.</p>`}
  <button class=${plain} onClick=${home}>Cancel</button></section>`}

 ${(screen==='chat'||screen==='ended')&&html`<section class=${card+'flex-1 min-h-0 flex flex-col pop'}>
  <div class="m-2 flex items-center justify-between gap-2"><span class="rounded-full px-3 py-1 text-sm bg-[#D1FAE5] text-[#065F46]">${pal?'⭐ '+pal.name:tag(other)}</span>
   ${screen==='chat'&&!pal&&html`<button class="text-sm font-bold text-[#047857] dark:text-[#10B981]" onClick=${addFriend}>+ Add friend</button>`}</div>
  ${ask&&html`<div class="mx-2 flex items-center gap-2 text-sm"><span class="flex-1">Stranger তোমাকে friend add করতে চায়।</span><button class=${green+'!py-1'} onClick=${acceptFriend}>Accept</button><button class=${plain+'!py-1'} onClick=${()=>setAsk('')}>No</button></div>`}
  <div class="flex-1 overflow-y-auto p-3 flex flex-col gap-2" aria-live="polite">
   ${msgs.map(m=>{if(m.from==='sys')return html`<p key=${m.k} class="self-center text-xs">${m.body}</p>`;
    const mine=m.from==='me',q0=m.re&&msgs.find(x=>x.k===m.re),rs=Object.values(m.r).filter(Boolean).join('');
    return html`<div key=${m.k} class=${'pop flex flex-col max-w-[80%] '+(mine?'self-end items-end':'self-start items-start')}>
     <button class=${'text-left rounded-2xl px-4 py-2 break-words whitespace-pre-wrap max-w-full '+(mine?'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#04130C]':'bg-[#F1F5F9] text-[#0F1A14] dark:bg-[#1A2420] dark:text-[#E7F0EB]')} onClick=${()=>setSel(sel===m.k?'':m.k)}>
      ${q0&&html`<span class="block text-xs opacity-75 border-l-2 pl-2 mb-1 truncate max-w-[14rem]">${q0.body}</span>`}${m.body}</button>
     ${rs&&html`<span class="text-sm">${rs}</span>`}
     ${sel===m.k&&screen==='chat'&&html`<div class=${card+'flex flex-wrap gap-1 p-1 mt-1'}>${REACTS.map(e=>html`<button key=${e} class="p-1 text-lg" onClick=${()=>react(m.k,e)}>${e}</button>`)}<button class="px-2 text-sm font-bold" onClick=${()=>{setReply(m);setSel('')}}>↩ Reply</button></div>`}</div>`})}
   ${typing&&html`<div class="self-start animate-pulse text-[#5B6B62] dark:text-[#93A69B]">● ● ●</div>`}
   ${screen==='ended'&&html`<div class="self-center text-center space-y-2 pt-3"><p class="text-sm text-[#EF4444]">Chat ended.</p><button class=${green} onClick=${start}>New Chat</button> <button class=${plain} onClick=${home}>Home</button></div>`}
   <div ref=${end}></div></div></section>`}

 ${warn&&html`<div role="alert" class="pop relative flex gap-2 text-sm rounded-xl p-3 border border-[#EF4444] bg-red-50 text-red-800 whitespace-pre-line"><span>${warn}</span><button aria-label="Close" onClick=${()=>setWarn('')}><${X} size=16/></button></div>`}

 ${screen==='chat'&&reply&&html`<div class=${card+'flex items-center gap-2 px-3 py-1 text-sm'}><span class="flex-1 truncate">↩ ${reply.body}</span><button aria-label="Cancel reply" onClick=${()=>setReply(null)}><${X} size=16/></button></div>`}
 ${invite&&html`<div class=${card+'absolute top-14 inset-x-3 z-10 p-3 flex items-center gap-2 text-sm shadow-lg'}><span class="flex-1">⭐ ${invite.f.name} chat করতে চায়</span><button class=${green+'!py-1'} onClick=${accept}>Accept</button><button class=${plain+'!py-1'} onClick=${()=>{fsay(invite.f,'no',{});setInvite(null)}}>No</button></div>`}
 ${naming&&html`<div class="absolute inset-0 z-20 bg-black/50 grid place-items-center p-4"><form onSubmit=${saveNick} class=${card+'p-4 space-y-3 w-full'}><p class="font-bold">Friend-এর একটা নাম দাও (শুধু তুমি দেখবে)</p>
  <input autoFocus maxLength=30 class="w-full bg-transparent border border-[#E1E9E4] dark:border-[#1E2B24] rounded-xl p-3" value=${nick} onChange=${e=>setNick(e.target.value)}/>
  <button class=${green+'w-full'}>Save</button><button type="button" class=${plain+'w-full'} onClick=${()=>setNaming(null)}>Cancel</button></form></div>`}
 ${screen==='chat'&&html`<form onSubmit=${send} class="flex gap-2" onDrop=${e=>e.preventDefault()}>
  <button type="button" class=${sure?btn+'bg-[#EF4444] text-white':plain} onClick=${skip}>${sure?'Sure?':html`<${SkipForward} size=20 aria-label="Skip"/>`}</button>
  <input class=${card+'flex-1 min-w-0 px-3 outline-none focus:border-emerald-500'} value=${text} maxLength=500 placeholder=${t.ph}
   onChange=${e=>{setText(e.target.value);if(Date.now()-typed.current>1500){typed.current=Date.now();rsend('typing')}}}
   onPaste=${e=>{const p=e.clipboardData;if(p.files.length||text.length+p.getData('text').length>500){e.preventDefault();setWarn('Files and long pastes are not allowed (500 characters max).')}}}/>
  <button class=${green} aria-label="Send"><${Send} size=20/></button></form>`}
 </main>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);