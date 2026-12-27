const {useState:S,useEffect:E,useRef:R}=React, html=htm.bind(React.createElement);
const {Radio,Moon,Sun,Flag,Send,SkipForward,X}=LucideReact;
const UNIS=['University of Chittagong (CU)','Chittagong University of Engineering & Technology (CUET)','International Islamic University Chittagong (IIUC)','Chittagong Independent University (CIU)','Premier University, Chittagong','Port City International University (PCIU)','Southern University Bangladesh','East Delta University (EDU)','BGC Trust University Bangladesh','University of Science & Technology Chittagong (USTC)','Chittagong Medical University (CMU)','Chittagong Veterinary and Animal Sciences University (CVASU)','Asian University for Women (AUW)','University of Creative Technology Chittagong (UCTC)','Bandarban University (Regional)',"Cox's Bazar International University (Regional)",'Chattogram BGMEA University of Fashion & Technology (CBUFT)','National University (NU)','Other university (not listed)'];
const COLLEGES=['Chittagong College','Government Hazi Mohammad Mohsin College','Government City College, Chattogram','Government Commerce College, Chattogram','Bakalia Government College','Chittagong Collegiate School & College','Ispahani Public School & College','Faujdarhat Cadet College','Bangladesh Navy School & College, Chattogram','BAF Shaheen College, Chattogram','Cantonment English School & College (CESC)','Chittagong Cantonment Public College (CCPC)','Hazera-Taju Degree College','Omargani M.E.S. College','Pahartali University College','Sir Ashutosh Government College','Patiya Government College','Satkania Government College','Hathazari Government College','Agrabad Mohila College',"Chittagong Government Women's College",'Halishahar Cantonment Public School & College','Agrabad Government Colony High School & College','Kazem Ali School & College',"Saint Placid's School & College","Dr. Khastagir Government Girls' High School & College",'Chittagong Government Model School & College (CMSC)','Chattogram Biggan College','Sunshine Grammar School & College','Government Art College, Chattogram','Chittagong City Corporation Municipal Model School & College','CDA Public School & College','Holy Child School & College',"Leaders' School & College, Chattogram",'Chittagong Urea Fertilizer School & College','Hatey Khari School & College','Textile Engineering College, Chattogram','Chittagong Polytechnic Institute (CPI)','Marine Academy, Chattogram','Chittagong Medical College (CMC)','Army Medical College, Chattogram','BGC Trust Medical College','Southern Medical College','Marine City Medical College','Chattagram International Medical College','Chattogram Maa-O-Shishu Hospital Medical College','Raozan Government College','Noapara Degree College','Sitakunda Government College','Mirsarai Government College','Fatikchhari Government College','Rangunia Government College','Boalkhali Government College','Chandanaish Government College','Other NU-affiliated college (not listed)','Other college (not listed)'];
// ---------- texts: [Chatgaiya, Bangla, English] ----------
const LI={ctg:0,bn:1,en:2};
const D={
 hi:['নতুন মানুষের লগে হতা হন','নতুন মানুষের সাথে কথা বলুন','Talk to someone new from Chattogram'],
 go:['হতা শুরু গরন','চ্যাট শুরু করুন','Start Chatting'],
 search:['চাটগাঁত একজন আসল মানুষ খুঁজি আছি...','চট্টগ্রামে একজন আসল মানুষ খোঁজা হচ্ছে...','Searching for a real stranger in Chattogram...'],
 ph:['কিছু লেখন...','মেসেজ লিখুন...','Type a message...'],
 users:['জন মানুষ এই পর্যন্ত এই জিনিসটা ইউজ গইজ্জে','জন মানুষ এ পর্যন্ত এটি ব্যবহার করেছেন','people have used this so far'],
 online:n=>[`${n} জন চাটগাঁইয়া অনলাইনে`,`${n} জন চাটগাঁইয়া অনলাইনে`,`${n} Chatgaiyas online`],
 notconn:['সংযোগ নাই','সংযোগ নেই','Not connected'],
 reconn:['আবার জুড়ি...','আবার সংযুক্ত হচ্ছে...','Reconnecting...'],
 offBanner:['📶 তোর ইন্টারনেট নাই। আবার জুড়ির চেষ্টা গরের...','📶 আপনার ইন্টারনেট নেই। আবার সংযোগের চেষ্টা চলছে...','📶 You are offline. Reconnecting...'],
 statTalked:['জনের লগে হতা কইসো','জনের সাথে কথা বলেছেন','people talked to'],
 statBest:['সবচে লম্বা chat','সবচেয়ে লম্বা চ্যাট','Longest chat'],
 friends:['আঁর বন্ধুরা','আমার বন্ধুরা','My friends'],
 live:['লাইভ','লাইভ','Live'],
 campus:['ক্যাম্পাস badge (ইচ্ছা): লুকানো','ক্যাম্পাস ব্যাজ (ঐচ্ছিক): লুকানো','Campus badge (optional): hidden'],
 srch:['বিশ্ববিদ্যালয় বা কলেজ খুঁজন','বিশ্ববিদ্যালয় বা কলেজ খুঁজুন','Search university or college'],
 hide:['লুকাই রাখি / কইতাম না','লুকিয়ে রাখুন','Hide / Prefer not to say'],
 grpU:['বিশ্ববিদ্যালয়','বিশ্ববিদ্যালয়','Universities'],
 grpC:['কলেজ','কলেজ','Colleges'],
 custom:q=>[`✏️ “${q}” — এইডাই আঁর প্রতিষ্ঠান`,`✏️ “${q}” — এটাই আমার প্রতিষ্ঠান`,`✏️ “${q}” — this is my institution`],
 badName:['এই নাম ব্যবহার গরা যাইত নো।','এই নাম ব্যবহার করা যাবে না।',"This name can't be used."],
 age18:['আঁই ১৮ বছর বা তার বেশি।','আমার বয়স ১৮ বছর বা তার বেশি।','I confirm I am 18 years or older.'],
 fromCtg:['আঁই চট্টগ্রামের / চট্টগ্রামে থাকি আর community নিয়ম মানি।','আমি চট্টগ্রামের বাসিন্দা / চট্টগ্রামে থাকি এবং কমিউনিটি নিয়ম মানি।','I am from / living in Chattogram and agree to follow the community guidelines.'],
 rules:['নিয়ম: ভদ্র থাকন। নাম, নাম্বার, সোশ্যাল আইডি বা ছেলে/মেয়ে জিগাইয়েন না। গালি-অশ্লীল কথা নিষেধ।','নিয়ম: ভদ্র থাকুন। নাম, নাম্বার, সোশ্যাল আইডি বা লিঙ্গ জিজ্ঞাসা করবেন না। অশ্লীল কথা ও গালি নিষিদ্ধ।',"Rules: be respectful. Don't ask for or share names, numbers, social IDs or gender. No sexual or abusive talk."],
 cooldown:['বিরতি','বিরতি','Cooldown'],
 ban:['🚫 নিষিদ্ধ','🚫 নিষিদ্ধ','🚫 Ban'],
 banNote:['বেশি report পাইলে ১ ঘণ্টার লাই ban।','অনেক রিপোর্ট পাওয়ায় ১ ঘণ্টার জন্য নিষিদ্ধ।','Banned for 1 hour after too many reports.'],
 noServer:['Server ঠিক গরা নাই। config.js-এ Supabase key দেন।','সার্ভার সেট করা হয়নি। config.js-এ Supabase key দিন।','Server not set up. Add your Supabase keys in config.js.'],
 madeBy:['এই ওয়েবসাইট বানাইসে','এই ওয়েবসাইট তৈরি করেছেন','This website made by'],
 cancel:['বাদ','বাতিল','Cancel'],
 slow:['কেউ ফ্রি নাই। আরেকটু বসন বা পরে চেষ্টা গরন।','এখনো কেউ ফ্রি নেই। অপেক্ষা করুন বা পরে চেষ্টা করুন।','No one is free yet. Keep waiting or try again later.'],
 back:['← ফিরি','← ফিরে যান','← Back'],
 dmOff:['বন্ধু এখন offline। Online থাকলে তবেই message যাইব।','বন্ধু এখন অফলাইন। অনলাইনে থাকলেই মেসেজ যাবে।','Friend is offline. Messages go only while they are online.'],
 dmOffPh:['বন্ধু offline','বন্ধু অফলাইন','Friend offline'],
 delHist:['এই বন্ধুর সব message মুছিবা নি?','এই বন্ধুর সব মেসেজ মুছে ফেলবেন?','Delete all messages with this friend?'],
 rmFriend:n=>[`${n}-রে সরাইবা নি? (সব message-ও মুছি যাইব)`,`${n}-কে সরাবেন? (সব মেসেজও মুছে যাবে)`,`Remove ${n}? (All messages will be deleted too)`],
 reconnecting:['⏳ অচিন মানুষ আবার জুড়ির চেষ্টা গরের...','⏳ অপরিচিত ব্যক্তি আবার সংযুক্ত হচ্ছে...','⏳ Stranger reconnecting...'],
 freqIn:['অচিন মানুষ তোরে বন্ধু বানাইতে চায়।','অপরিচিত ব্যক্তি আপনাকে বন্ধু বানাতে চায়।','Stranger wants to add you as a friend.'],
 accept:['হ, নিলাম','গ্রহণ','Accept'],
 no:['না','না','No'],
 addFriend:['+ বন্ধু বানাই','+ বন্ধু যোগ করুন','+ Add friend'],
 freqSent:['✓ বন্ধু request পাডাইসি','✓ ফ্রেন্ড রিকোয়েস্ট পাঠানো হয়েছে','✓ Friend request sent'],
 games:['🎮 খেলা','🎮 গেমস','🎮 Games'],
 yourTurn:[' • তোর চাল',' • আপনার চাল',' • your turn'],
 report:['Report','রিপোর্ট','Report'],
 sureReport:['নিশ্চিত? Report','নিশ্চিত? রিপোর্ট','Sure? Report'],
 sure:['নিশ্চিত?','নিশ্চিত?','Sure?'],
 ended:['চ্যাট শেষ।','চ্যাট শেষ।','Chat ended.'],
 newChat:['নতুন chat','নতুন চ্যাট','New Chat'],
 homeBtn:['হোম','হোম','Home'],
 sent:['✓ গেছে','✓ পাঠানো হয়েছে','✓ Sent'],
 seen:['✓✓ দেখসে','✓✓ দেখা হয়েছে','✓✓ Seen'],
 reply:['↩ জবাব','↩ উত্তর','↩ Reply'],
 replyTo:['জবাব দেন','উত্তর দিন','Reply'],
 reported:['Report গরা অইসে। এই সেশনে আর এই মানুষের লগে match অইত নো।','রিপোর্ট করা হয়েছে। এই সেশনে আর এই ব্যক্তির সাথে মিলবে না।','Reported. You will not be matched with this person again in this session.'],
 maxChars:['সর্বোচ্চ ৫০০ অক্ষর।','সর্বোচ্চ ৫০০ অক্ষর।','Maximum 500 characters.'],
 slowDown:['এট্টু আস্তে / ১ সেকেন্ড থামেন।','একটু ধীরে / ১ সেকেন্ড অপেক্ষা করুন।','Slow down: wait 1 second between messages.'],
 noNet:['ইন্টারনেট নাই, এট্টু পরে চেষ্টা গরন।','ইন্টারনেট নেই, একটু পরে চেষ্টা করুন।','No internet connection. Try again in a moment.'],
 noPaste:['ফাইল আর লম্বা paste চলত নো (সর্বোচ্চ ৫০০ অক্ষর)।','ফাইল ও লম্বা পেস্ট চলবে না (সর্বোচ্চ ৫০০ অক্ষর)।','Files and long pastes are not allowed (500 characters max).'],
 friendLimit:['সর্বোচ্চ ২০ জন বন্ধু রাখন যাইব।','সর্বোচ্চ ২০ জন বন্ধু রাখা যাবে।','You can keep up to 20 friends.'],
 freqNo:['অচিন মানুষ বন্ধু request নিল নো।','অপরিচিত ব্যক্তি রিকোয়েস্ট গ্রহণ করেনি।','Stranger did not accept your friend request.'],
 reqSentTo:n=>[`${n}-রে chat request পাডাইসি...`,`${n}-কে চ্যাট রিকোয়েস্ট পাঠানো হয়েছে...`,`Chat request sent to ${n}...`],
 cantChat:n=>[`${n} এখন chat গরি পারের নো।`,`${n} এখন চ্যাট করতে পারছে না।`,`${n} can't chat right now.`],
 wantsChat:n=>[`⭐ ${n} chat গরতে চায়`,`⭐ ${n} চ্যাট করতে চায়`,`⭐ ${n} wants to chat`],
 nameFriend:['বন্ধুর একটা নাম দেন (খালি তুইই দেখবি)','বন্ধুর একটা নাম দিন (শুধু আপনি দেখবেন)','Give your friend a name (only you can see it)'],
 save:['সেভ','সেভ','Save'],
 leaveQ:['চ্যাট বন্ধ গরিবা নি?','চ্যাট বন্ধ করবেন?','Close this chat?'],
 leaveSub:['বন্ধ গরিলে এই মানুষটার লগে হতা শেষ অই যাইবো।','বন্ধ করলে এই ব্যক্তির সাথে কথা শেষ হয়ে যাবে।','Closing will end your conversation with this person.'],
 leaveYes:['হ, বন্ধ গরি','হ্যাঁ, বন্ধ করুন','Yes, close'],
 leaveNo:['না, হতা চলুক','না, কথা চলুক','No, keep chatting'],
 record:['অভিনন্দন! 🎉','অভিনন্দন! 🎉','Congratulations! 🎉'],
 newRec:d=>[`নতুন record: ${d}`,`নতুন রেকর্ড: ${d}`,`New record: ${d}`],
 recSub:['এই পর্যন্ত তোর সবচে লম্বা chat','এ পর্যন্ত আপনার সবচেয়ে দীর্ঘ চ্যাট','Your longest chat so far'],
 banned:['বেশি report পাইসো, ১ ঘণ্টার লাই ban।','অনেক রিপোর্ট পাওয়ায় ১ ঘণ্টার জন্য নিষিদ্ধ করা হয়েছে।','Too many reports: banned for 1 hour.'],
 share:['📣 বন্ধুরে invite গরন','📣 বন্ধুদের ইনভাইট করুন','📣 Invite friends'],
 shareText:['চাটগাঁইয়া Strangers-এ আইও! চট্টগ্রামের নতুন মানুষের লগে হতা কই, game খেলি, বন্ধু বানাই 🔥','চাটগাঁইয়া স্ট্রেঞ্জার্সে আসুন! চট্টগ্রামের নতুন মানুষের সাথে কথা বলুন, গেম খেলুন, বন্ধু বানান 🔥','Join Chatgaiya Strangers! Chat with new people from Chattogram, play games, make friends 🔥'],
 shareRec:d=>[`আঁই চাটগাঁইয়া Strangers-এ একটানা ${d} হতা কইসি! তুইও আই দেখ 🏆`,`আমি চাটগাঁইয়া স্ট্রেঞ্জার্সে একটানা ${d} কথা বলেছি! আপনিও আসুন 🏆`,`I chatted for ${d} straight on Chatgaiya Strangers! Try it 🏆`],
 copied:['লিংক কপি অইসে ✓','লিংক কপি হয়েছে ✓','Link copied ✓'],
 streak:n=>[`🔥 ${n} দিনের streak`,`🔥 ${n} দিনের স্ট্রিক`,`🔥 ${n}-day streak`],
 myBadges:['আঁর badge','আমার ব্যাজ','My badges'],
 bnew:b=>[`🎉 নতুন badge পাইলা: ${b}`,`🎉 নতুন ব্যাজ পেয়েছেন: ${b}`,`🎉 New badge unlocked: ${b}`],
 ice:['🎲 হতা শুরুর আইডিয়া','🎲 কথা শুরুর আইডিয়া','🎲 Icebreakers'],
 iceMore:['🔀 আরো দেখি','🔀 আরও দেখুন','🔀 Shuffle'],
 strangerCtg:['👤 চট্টগ্রামের একজন অচিন মানুষ','👤 চট্টগ্রামের একজন অপরিচিত','👤 Stranger from Chattogram'],
 strangerFrom:x=>[`${x}-ত্তুন একজন অচিন মানুষ`,`${x} থেকে একজন অপরিচিত`,`Stranger from ${x}`]
};
const ICE=[
 ['মেজবানের মাংস না ভর্তা ভাত — কোনডা বেশি ভালা?','পতেঙ্গা, ফয়েজ লেক না কক্সবাজার — কোনডা পছন্দ?','চাটগাঁইয়া কোন খাবার তোর সবচে প্রিয়?','শেষ কোন সিনেমা বা সিরিজ দেখসো?','এখন কী গান শুনের?','ঘুরার জন্য স্বপ্নের জাগা কোনডা?','সকালে চা না কফি?','তোর জীবনের সবচে মজার ঘটনা কও।','বৃষ্টিত কী গরতে ভালা লাগে?','আইজ দিনটা কেমন গেল?'],
 ['মেজবানের মাংস নাকি শুঁটকি ভর্তা — কোনটা বেশি ভালো?','পতেঙ্গা, ফয়েজ লেক নাকি কক্সবাজার — কোনটা পছন্দ?','চট্টগ্রামের কোন খাবারটা আপনার সবচেয়ে প্রিয়?','শেষ কোন সিনেমা বা সিরিজ দেখেছেন?','এখন কোন গান শুনছেন?','ঘুরতে যাওয়ার স্বপ্নের জায়গা কোনটা?','সকালে চা নাকি কফি?','আপনার জীবনের সবচেয়ে মজার ঘটনা কী?','বর্ষার দিনে কী করতে ভালো লাগে?','আজকের দিনটা কেমন গেল?'],
 ['Mezban beef or shutki bhorta: which one wins?',"Patenga, Foy's Lake or Cox's Bazar?","What's your favorite food from Chattogram?",'Last movie or series you watched?','What song are you listening to right now?','Dream travel destination?','Tea or coffee in the morning?','Funniest thing that ever happened to you?','What do you love doing on a rainy day?','How was your day?']];
const BADGES=[
 {id:'b1',e:'🌱',l:['প্রথম chat','প্রথম চ্যাট','First chat'],ok:s=>s.talked>=1},
 {id:'b2',e:'💬',l:['১০ জন','১০ জন','10 people'],ok:s=>s.talked>=10},
 {id:'b3',e:'🏅',l:['৫০ জন','৫০ জন','50 people'],ok:s=>s.talked>=50},
 {id:'b4',e:'⏱',l:['১ মিনিট','১ মিনিট','1 min'],ok:s=>s.best>=60},
 {id:'b5',e:'🏆',l:['৫ মিনিট','৫ মিনিট','5 min'],ok:s=>s.best>=300},
 {id:'b6',e:'🤝',l:['প্রথম বন্ধু','প্রথম বন্ধু','First friend'],ok:s=>s.friends>=1},
 {id:'b7',e:'🔥',l:['৩ দিন streak','৩ দিনের স্ট্রিক','3-day streak'],ok:s=>s.streak>=3}];
const BASE=typeof CONFIG.BASE_USERS==='number'?CONFIG.BASE_USERS:10067;
const short=b=>b.match(/\((?!Regional)([A-Z]+)\)/)?.[1]||b;
const ORIG=document.title;
const clean=b=>String(b||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,60);
// listed institutions, or a short custom name that passes the word filter
const valid=b=>{b=clean(b);if(UNIS.includes(b)||COLLEGES.includes(b))return b;const r=b.length>=3?moderate(b):'x';return !r||SOFT_WARNING[r]?b:''};
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@800&display=swap'}));
document.head.append(Object.assign(document.createElement('style'),{textContent:'@keyframes fall{to{transform:translateY(110vh) rotate(720deg)}}@keyframes zoom{from{transform:scale(.6);opacity:0}}'}));
const store={get:()=>{try{return +localStorage.getItem('cooldown')||0}catch{return 0}},set:(v,k='s')=>{try{localStorage.setItem('cooldown',v);localStorage.setItem('banKind',k)}catch{}},kind:()=>{try{return localStorage.getItem('banKind')||'s'}catch{return's'}}};
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const fmt=s=>s<60?s+'s':Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s';
const day=t=>new Date(t).toLocaleDateString('en-CA');
const bumpStreak=()=>{const s=ls.get('streak',{n:0,d:''}),t=day(Date.now());if(s.d===t)return s.n;const n=s.d===day(Date.now()-864e5)?s.n+1:1;ls.set('streak',{n,d:t});return n};
const configured=!CONFIG.SUPABASE_URL.includes('YOUR-')&&!CONFIG.SUPABASE_ANON_KEY.includes('YOUR-')&&!!window.supabase;
const sb=configured?supabase.createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_ANON_KEY,{realtime:{heartbeatIntervalMs:15000}}):null;
const REACTS=['❤️','😂','👍','😮','😢','🙏'], isCode=c=>typeof c==='string'&&/^[0-9a-f-]{36}$/.test(c);
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
const ME=uid();
const btn='rounded-xl px-4 py-3 font-medium transition active:scale-95 disabled:opacity-40 ';
const green=btn+'bg-[#059669] hover:bg-[#047857] dark:hover:bg-[#047857] text-white ', plain=btn+'border border-[#E1E9E4] dark:border-[#1E2B24] ';

function useCount(n){const [v,setV]=S(n),ref=R(n);
 E(()=>{const from=ref.current,t0=performance.now();let id;const step=t=>{const p=Math.min(1,(t-t0)/900),x=Math.round(from+(n-from)*p);setV(x);ref.current=x;if(p<1)id=requestAnimationFrame(step)};id=requestAnimationFrame(step);return()=>cancelAnimationFrame(id)},[n]);return v}

function Record({d,close,tr,fmt,share}){
 E(()=>{const x=setTimeout(close,8000);return()=>clearTimeout(x)},[]);
 const bits=React.useMemo(()=>Array.from({length:46},(_,i)=>({l:Math.random()*100,dl:Math.random()*1.5,du:2.5+Math.random()*2,c:['#10B981','#059669','#FBBF24','#F59E0B','#34D399','#FFFFFF'][i%6],w:6+Math.random()*8})),[]);
 return html`<div class="fixed inset-0 z-30" onClick=${close}>${bits.map((b,i)=>html`<span key=${i} style=${{position:'absolute',top:'-20px',left:b.l+'%',width:b.w+'px',height:b.w*1.6+'px',background:b.c,borderRadius:'2px',animation:`fall ${b.du}s ${b.dl}s ease-in forwards`}}></span>`)}
  <div class="absolute inset-0 grid place-items-center pointer-events-none"><div class="bg-white dark:bg-[#111815] border border-[#E1E9E4] dark:border-[#1E2B24] rounded-2xl p-6 text-center shadow-2xl space-y-1" style=${{animation:'zoom .5s ease-out'}}>
   <p class="text-5xl">🏆</p><p class="text-2xl font-bold text-[#047857] dark:text-[#10B981]">${tr('record')}</p>
   <p class="font-bold">${tr('newRec',fmt(d))}</p><p class="text-xs text-[#5B6B62] dark:text-[#93A69B]">${tr('recSub')}</p>
   <button class="pointer-events-auto mt-2 rounded-xl px-4 py-2 text-sm font-bold bg-[#059669] text-white" onClick=${e=>{e.stopPropagation();share(tr('shareRec',fmt(d)))}}>${tr('share')}</button></div></div></div>`}

function App(){
 const [screen,setScreen]=S('home'),[lang,setLang]=S(()=>ls.get('lang','ctg')),[badge,setBadge]=S(''),[q,setQ]=S(''),[open,setOpen]=S(false);
 const lg=R(lang);lg.current=lang;
 const tr=(k,...a)=>{const v=D[k],arr=typeof v==='function'?v(...a):v;return arr[LI[lg.current]]};
 const [adult,setAdult]=S(false),[local,setLocal]=S(false),[down,setDown]=S(false),[dark,setDark]=S(false);
 const [msgs,setMsgs]=S([]),[text,setText]=S(''),[warn,setWarn]=S(''),[typing,setTyping]=S(false),[sure,setSure]=S(false);
 const [other,setOther]=S(''),[online,setOnline]=S(null),[slow,setSlow]=S(false),[until,setUntil]=S(store.get()),[now,setNow]=S(Date.now());
 const lobby=R(),room=R(),state=R('idle'),pending=R(0),peer=R(''),blocked=R(new Set()),strikes=R(0),last=R(0),timers=R([]),end=R(),me=R({}),esc=R(0),typed=R(0);
 const [friends,setFriends]=S(()=>{try{return JSON.parse(localStorage.getItem('friends'))||[]}catch{return[]}});
 const [onF,setOnF]=S({}),[ask,setAsk]=S(''),[naming,setNaming]=S(null),[nick,setNick]=S(''),[invite,setInvite]=S(null),[pal,setPal]=S(null),[sel,setSel]=S(''),[reply,setReply]=S(null);
 const chans=R({}),reqCode=R(''),out=R(null);
 const [talked,setTalked]=S(()=>ls.get('talked',0)),[best,setBest]=S(()=>ls.get('best',0)),[sec,setSec]=S(0),[fstat,setFstat]=S(''),[rec,setRec]=S(0),[away,setAway]=S(false),[offline,setOffline]=S(false),[gturn,setGturn]=S(false),[leaving,setLeaving]=S(false),[rsure,setRsure]=S(false);
 const startAt=R(0),recStart=R(0),counted=R(false),goneT=R(0),lastIn=R(''),dmCode=R(''),palRef=R(null);
 const [dms,setDms]=S(()=>ls.get('dms',{})),[unread,setUnread]=S({}),[toast,setToast]=S(null),[dmWith,setDmWith]=S(null);
 const [total,setTotal]=S(()=>ls.get('lastTotal',0)),[flash,setFlash]=S(''),[streak]=S(bumpStreak),[ice,setIce]=S(false),[iceIdx,setIceIdx]=S([]);
 const saveFriends=l=>{setFriends(l);try{localStorage.setItem('friends',JSON.stringify(l))}catch{}};
 const t=k=>tr(k), wait=Math.max(0,Math.ceil((until-now)/1000));
 const nf=n=>n.toLocaleString(lang==='en'?'en-US':'bn-BD');
 const usersN=BASE+total, shown=useCount(usersN);
 me.current={badge,screen};
 const later=(f,ms)=>timers.current.push(setTimeout(f,ms));
 const add=(from,body,id=uid(),re='')=>setMsgs(m=>[...m,{from,body,k:id,re,r:{}}]);
 const note=text=>setMsgs(m=>[...m,{from:'sys',body:text,k:uid(),warn:true,re:'',r:{}}]);
 const pushDm=(code,m)=>setDms(d=>{const n={...d,[code]:[...(d[code]||[]),m].slice(-200)};ls.set('dms',n);return n});
 const clearDm=code=>setDms(d=>{const n={...d};delete n[code];ls.set('dms',n);return n});
 const setReact=(id,who,e)=>setMsgs(m=>m.map(x=>x.k===id?{...x,r:{...x.r,[who]:x.r[who]===e?'':e}}:x));
 const tagf=b=>!b?tr('strangerCtg'):(UNIS.includes(b)?'🎓 ':'🏫 ')+tr('strangerFrom',short(b));
 E(()=>{const i=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(i)},[]);
 E(()=>{document.documentElement.classList.toggle('dark',dark)},[dark]);
 E(()=>{ls.set('lang',lang);document.documentElement.lang=lang==='en'?'en':'bn';window.LANG=lang;window.dispatchEvent(new Event('langchange'))},[lang]);
 E(()=>{end.current?.scrollIntoView({behavior:'smooth'})},[msgs,typing,dms,dmWith]);
 E(()=>{if(!toast)return;const x=setTimeout(()=>setToast(null),8000);return()=>clearTimeout(x)},[toast]);
 E(()=>{if(!flash)return;const x=setTimeout(()=>setFlash(''),5000);return()=>clearTimeout(x)},[flash]);
 E(()=>{if(!warn)return;const x=setTimeout(()=>setWarn(''),6000);return()=>clearTimeout(x)},[warn]);
 E(()=>{if(!sure)return;const x=setTimeout(()=>setSure(false),3000);return()=>clearTimeout(x)},[sure]);
 E(()=>{setSlow(false);if(screen!=='queue')return;const x=setTimeout(()=>setSlow(true),15000);return()=>clearTimeout(x)},[screen]);
 // real user counter: people who really chatted, counted once per device in Supabase; it only ever goes up
 async function syncUsers(bump){if(!sb)return;try{const {data,error}=await sb.rpc(bump?'bump_users':'get_users');if(error||data==null){console.warn('user counter:',error?.message||'no data (run the SQL in Supabase)');return}
  const v=Math.max(Number(data),ls.get('lastTotal',0));ls.set('lastTotal',v);setTotal(v);if(bump)ls.set('counted',true)}catch(e){console.warn('user counter:',e)}}
 E(()=>{syncUsers(false);const i=setInterval(()=>syncUsers(false),60000);return()=>clearInterval(i)},[]);
 // badges
 E(()=>{const st={talked,best,friends:friends.length,streak},have=new Set(ls.get('badges',[])),now=BADGES.filter(b=>b.ok(st)).map(b=>b.id),fresh=now.filter(id=>!have.has(id));
  if(fresh.length){ls.set('badges',[...have,...fresh]);if(ls.get('bInit',false))setFlash(tr('bnew',BADGES.find(b=>b.id===fresh[0]).l[LI[lg.current]]))}ls.set('bInit',true)},[talked,best,friends.length]);

 const lsend=(event,payload)=>lobby.current?.send({type:'broadcast',event,payload});
 const rsend=(event,payload={})=>room.current?.send({type:'broadcast',event,payload:{...payload,from:ME}});
 const setStatus=s=>{state.current=s;lobby.current?.track({s})};
 const leave=(bye=true)=>{timers.current.forEach(clearTimeout);timers.current=[];
  if(startAt.current){const d=Math.floor((Date.now()-startAt.current)/1000);if(d>=15&&d>recStart.current){ls.set('best',d);setBest(d);setRec(d)}}
  if(room.current){if(bye)rsend('bye');sb.removeChannel(room.current);room.current=null}
  setTyping(false);setSure(false);setAsk('');setReply(null);setSel('');setPal(null);palRef.current=null;reqCode.current='';setFstat('');setRsure(false);setIce(false);clearTimeout(goneT.current);goneT.current=0;setAway(false);setLeaving(false);lastIn.current='';startAt.current=0};
 const ended=()=>{leave(false);setStatus('idle');setScreen('ended')};
 function join(id,them,b,friend){
  leave();peer.current=them;setStatus('busy');setOther(valid(b));setMsgs([]);setScreen('chat');startAt.current=Date.now();recStart.current=ls.get('best',0);counted.current=false;setSec(0);
  const c=sb.channel('room-'+id,{config:{presence:{key:ME}}});room.current=c;let seen=false;
  c.on('broadcast',{event:'msg'},({payload:p})=>{if(p.from!==them||typeof p.body!=='string'||p.body.length>500)return;const r=moderate(p.body);if(r&&!SOFT_WARNING[r])return;
   setTyping(false);countTalk();add('them',p.body,String(p.id),String(p.re||''));if(r)note(SOFT_WARNING[r].them[lg.current]);if(palRef.current)pushDm(palRef.current.code,{id:String(p.id),from:'them',body:p.body,t:Date.now()});lastIn.current=String(p.id);flushSeen()})
   .on('broadcast',{event:'seen'},({payload:p})=>{if(p.from===them&&typeof p.id==='string')setMsgs(m=>{const i=m.findIndex(x=>x.k===p.id);return i<0?m:m.map((x,j)=>j<=i&&x.from==='me'?{...x,seen:true}:x)})})
   .on('broadcast',{event:'react'},({payload:p})=>{if(p.from===them&&REACTS.includes(p.e))setReact(p.id,'them',p.e)})
   .on('broadcast',{event:'freq'},({payload:p})=>{if(p.from===them&&isCode(p.code))setAsk(p.code)})
   .on('broadcast',{event:'fok'},({payload:p})=>{if(p.from===them&&p.code===reqCode.current){reqCode.current='';setNick('');setFstat('saved');setNaming({code:p.code,side:'a'})}})
   .on('broadcast',{event:'fno'},({payload:p})=>{if(p.from===them&&reqCode.current){reqCode.current='';setFstat('');setWarn(tr('freqNo'))}})
   .on('broadcast',{event:'report'},({payload:p})=>{if(p.from===them)gotReported()})
   .on('broadcast',{event:'typing'},()=>{setTyping(true);later(()=>setTyping(false),2000)})
   .on('broadcast',{event:'ping'},({payload:p})=>{if(p.from===them){seen=true;clearTimeout(goneT.current);goneT.current=0;setAway(false)}})
   .on('broadcast',{event:'bye'},({payload:p})=>{if(p.from===them)ended()})
   .on('presence',{event:'sync'},()=>{const here=!!c.presenceState()[them];if(here){seen=true;clearTimeout(goneT.current);goneT.current=0;setAway(false)}else if(seen&&!goneT.current){setAway(true);goneT.current=setTimeout(ended,90000)}})
   .subscribe(s=>{if(s==='SUBSCRIBED')c.track({})});
  later(()=>{if(!seen)friend?ended():start()},25000);
  timers.current.push(setInterval(()=>rsend('ping'),10000));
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
    .on('broadcast',{event:'yes'},({payload:p})=>{if(out.current!==p.room||state.current==='busy')return;out.current=null;join(p.room,p.from,'',true);palRef.current=f;setPal(f)})
    .on('broadcast',{event:'no'},()=>setWarn(tr('cantChat',f.name)))
    .on('broadcast',{event:'dm'},({payload:p})=>{if(typeof p.body!=='string'||typeof p.id!=='string'||p.body.length>500)return;const r=moderate(p.body);if(r&&!SOFT_WARNING[r])return;
     pushDm(f.code,{id:p.id,from:'them',body:p.body,t:Date.now()});
     if(dmCode.current!==f.code){setUnread(u=>({...u,[f.code]:(u[f.code]||0)+1}));setToast({f,body:p.body});try{navigator.vibrate?.(150)}catch{}if(document.hidden)document.title='🔔 '+ORIG}})
    .subscribe(x=>{if(x==='SUBSCRIBED')c.track({})})});
  return()=>{Object.values(chans.current).forEach(c=>sb.removeChannel(c));chans.current={}}},[friends.map(f=>f.code).join()]);
 const fsay=(f,event,payload)=>chans.current[f.code]?.send({type:'broadcast',event,payload});
 function callFriend(f){if(store.get()>Date.now())return;out.current=crypto.randomUUID();fsay(f,'invite',{room:out.current,from:ME});setWarn(tr('reqSentTo',f.name))}
 function accept(){const {f,room:r,from}=invite;setInvite(null);fsay(f,'yes',{room:r,from:ME});join(r,from,'',true);palRef.current=f;setPal(f)}
 function addFriend(){if(friends.length>=20)return setWarn(tr('friendLimit'));reqCode.current=crypto.randomUUID();rsend('freq',{code:reqCode.current});setFstat('sent')}
 function acceptFriend(){rsend('fok',{code:ask});setNick('');setFstat('saved');setNaming({code:ask,side:'b'});setAsk('')}
 function saveNick(e){e.preventDefault();if(!nick.trim())return;const f={...naming,name:nick.trim()};saveFriends([...friends,f]);setNaming(null);if(room.current){palRef.current=f;setPal(f)}}
 function openDm(f){leave();setStatus('idle');dmCode.current=f.code;setDmWith(f);setUnread(u=>({...u,[f.code]:0}));setToast(null);setText('');setScreen('dm')}
 function removeFriend(f){if(confirm(tr('rmFriend',f.name))){saveFriends(friends.filter(x=>x.code!==f.code));clearDm(f.code)}}
 function sendDm(e){e.preventDefault();const b=text.trim(),f=dmWith;if(!b||!f||!onF[f.code])return;
  if(Date.now()-last.current<1000)return setWarn(tr('slowDown'));
  const r=moderate(b);if(r&&!SOFT_WARNING[r]){strikes.current++;
   if(strikes.current>=3){strikes.current=0;const u=Date.now()+120000;store.set(u);setUntil(u);setNow(Date.now());setText('');home()}
   return setWarn(MOD_WARNING[lg.current]+(strikes.current?` (${strikes.current}/3)`:''))}
  last.current=Date.now();const m={id:uid(),from:'me',body:b,t:Date.now()};pushDm(f.code,m);fsay(f,'dm',{id:m.id,body:b});setText('')}
 function react(id,e){setReact(id,'me',e);rsend('react',{id,e});setSel('')}
 async function share(txt){const url=location.origin+location.pathname,body=typeof txt==='string'?txt:tr('shareText');
  try{if(navigator.share){await navigator.share({title:'Chatgaiya Strangers',text:body,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(body+' '+url);setFlash(tr('copied'))}catch{setFlash(url)}}
 function shuffleIce(){setIceIdx([...Array(ICE[0].length).keys()].sort(()=>Math.random()-.5).slice(0,4))}

 function flushSeen(){if(me.current.screen==='chat'&&document.visibilityState==='visible'&&lastIn.current){rsend('seen',{id:lastIn.current});lastIn.current=''}}
 E(()=>{const f=()=>{flushSeen();if(!document.hidden){document.title=ORIG;try{room.current?.track({});lobby.current?.track({s:state.current})}catch{}}},ph=e=>{if(!e.persisted)rsend('bye')},on=()=>setOffline(false),off=()=>setOffline(true),g=e=>setGturn(!!e.detail);setOffline(!navigator.onLine);
  document.addEventListener('visibilitychange',f);addEventListener('focus',f);addEventListener('online',on);addEventListener('offline',off);addEventListener('gamesturn',g);addEventListener('pagehide',ph);
  return()=>{document.removeEventListener('visibilitychange',f);removeEventListener('focus',f);removeEventListener('online',on);removeEventListener('offline',off);removeEventListener('gamesturn',g);removeEventListener('pagehide',ph)}},[]);
 function countTalk(){if(counted.current)return;counted.current=true;const n=ls.get('talked',0)+1;ls.set('talked',n);setTalked(n);if(!ls.get('counted',false))syncUsers(true)}
 // reports are counted on the reported person's own device (no server): 5 in 24h = 1 hour ban
 function gotReported(){const d=Date.now()-864e5,a=[...ls.get('reports',[]).filter(x=>x>d),Date.now()];
  if(a.length>=5){ls.set('reports',[]);const u=Date.now()+36e5;store.set(u,'r');setUntil(u);setNow(Date.now());home();setWarn(tr('banned'))}else ls.set('reports',a)}
 E(()=>{if(screen!=='chat')return;const i=setInterval(()=>{if(!startAt.current)return;const s=Math.floor((Date.now()-startAt.current)/1000);setSec(s);
  if(s>ls.get('best',0)){ls.set('best',s);setBest(s)}
},1000);return()=>clearInterval(i)},[screen]);
 E(()=>{if(!rsure)return;const x=setTimeout(()=>setRsure(false),3000);return()=>clearTimeout(x)},[rsure]);
 // keep the phone screen awake in a chat (a sleeping phone drops the connection)
 E(()=>{if(screen!=='chat'||!navigator.wakeLock)return;let lock;const get=()=>navigator.wakeLock.request('screen').then(l=>{lock=l}).catch(()=>{});get();
  const v=()=>{if(!document.hidden)get()};document.addEventListener('visibilitychange',v);return()=>{document.removeEventListener('visibilitychange',v);lock?.release().catch(()=>{})}},[screen]);
 function start(){
  if(!sb||Date.now()<store.get())return;
  leave();setMsgs([]);setText('');setScreen('queue');
  setStatus('waiting');
 }
 const home=()=>{leave();setStatus('idle');setMsgs([]);setDmWith(null);dmCode.current='';setScreen('home')};
 function skip(){if(!sure)return setSure(true);start()}
 E(()=>{const k=e=>{if(e.key!=='Escape'||me.current.screen!=='chat')return;
   if(Date.now()-esc.current<800){esc.current=0;start()}else{esc.current=Date.now();setSure(true)}};
  addEventListener('keydown',k);return()=>removeEventListener('keydown',k)});
 // phone back button: 1st back closes the keyboard, next back asks before closing the chat
 E(()=>{history.pushState({a:1},'');
  const pop=()=>{const sc=me.current.screen;if(sc==='home'){history.back();return}
   history.pushState({a:1},'');
   if(sc==='chat'){const a=document.activeElement,vv=window.visualViewport;if(a&&a.tagName==='INPUT'&&vv&&vv.height<innerHeight*.8)a.blur();else setLeaving(v=>!v)}
   else{setLeaving(false);home()}};
  addEventListener('popstate',pop);return()=>removeEventListener('popstate',pop)},[]);
 function report(){rsend('report');blocked.current.add(peer.current);if(pal)saveFriends(friends.filter(f=>f.code!==pal.code));ended();add('sys',tr('reported'))}
 function send(e,forced){e?.preventDefault();const body=(forced??text).trim();if(!body)return;
  if(body.length>500)return setWarn(tr('maxChars'));
  if(Date.now()-last.current<1000)return setWarn(tr('slowDown'));
  if(!navigator.onLine)return setWarn(tr('noNet'));
  const reason=moderate(body),sw=SOFT_WARNING[reason];
  if(reason&&!sw){strikes.current++;
   if(strikes.current>=3){strikes.current=0;const u=Date.now()+120000;store.set(u);setUntil(u);setNow(Date.now());setText('');home()}
   return setWarn(MOD_WARNING[lg.current]+(strikes.current?` (${strikes.current}/3)`:''))}
  last.current=Date.now();const id=uid(),re=reply?.k||'';countTalk();add('me',body,id,re);if(palRef.current)pushDm(palRef.current.code,{id,from:'me',body,t:Date.now()});setReply(null);if(forced==null)setText('');setWarn('');
  rsend('msg',{body,id,re});if(sw)note(sw.me[lg.current]);
 }
 const card='bg-white dark:bg-[#111815] border border-[#E1E9E4] dark:border-[#1E2B24] rounded-2xl ';
 const check=(v,set,label)=>html`<label class="flex gap-3 text-sm"><input type="checkbox" class="accent-emerald-600 w-5 h-5 shrink-0" checked=${v} onChange=${e=>set(e.target.checked)}/>${label}</label>`;
 const lastMine=[...msgs].reverse().find(x=>x.from==='me')?.k;
 const pick=b=>{setBadge(b);setOpen(false);setQ('')};
 const group=(name,list)=>{const f=list.filter(x=>x.toLowerCase().includes(q.toLowerCase()));return f.length>0&&html`<div><p class="px-3 pt-2 text-xs text-[#5B6B62] dark:text-[#93A69B]">${name}</p>${f.map(x=>html`<button key=${x} class="block w-full text-left px-3 py-2 text-sm hover:bg-emerald-500/10" onClick=${()=>pick(x)}>${x}</button>`)}</div>`};
 const stats={talked,best,friends:friends.length,streak};
 const sub='text-[#5B6B62] dark:text-[#93A69B]', accent='text-[#047857] dark:text-[#10B981]';

 return html`<main class="relative mx-auto max-w-md h-[100dvh] flex flex-col p-3 gap-3 overflow-hidden" style=${{paddingBottom:'max(.75rem,env(safe-area-inset-bottom))'}}>
  <header class="relative flex items-center justify-between gap-2">
  <span class="text-sm rounded-full px-3 py-1 bg-[#D1FAE5] text-[#065F46]">${!sb?tr('notconn'):down||offline?'🟡 '+tr('reconn'):'🟢 '+tr('online',online??'…')}</span>
  ${screen==='chat'?html`<button class=${'flex gap-1 items-center text-sm p-2 rounded-lg '+(rsure?'bg-[#EF4444] text-white font-bold':'text-[#EF4444]')} onClick=${rsure?report:()=>setRsure(true)}><${Flag} size=16/>${rsure?tr('sureReport'):tr('report')}</button>`
  :html`<button aria-label="Toggle dark mode" class="p-2" onClick=${()=>setDark(!dark)}><${dark?Sun:Moon} size=20/></button>`}
 </header>
 ${offline&&html`<div class="rounded-xl p-2 text-sm text-center bg-[#FEF3C7] text-[#92400E]">${tr('offBanner')}</div>`}

 ${screen==='home'&&html`<section class="relative flex-1 overflow-y-auto space-y-4 pop">
  <div class="flex items-center gap-3">
   <h2 class="font-extrabold shrink-0 text-[#059669] dark:text-[#5EEAB4]" style=${{fontFamily:"'Plus Jakarta Sans','Hind Siliguri',sans-serif",fontSize:'clamp(2.6rem,13vw,3.6rem)',lineHeight:1,letterSpacing:'-0.03em'}}>${nf(shown)}</h2>
   <p class="min-w-0 text-base font-semibold leading-snug">${tr('users')}</p></div>
  <h1 class="text-3xl font-bold leading-snug">${tr('hi')}</h1>
  <div class="grid grid-cols-2 gap-2 text-center">${[[nf(talked),tr('statTalked')],[fmt(best),tr('statBest')]].map(([v,l])=>html`<div key=${l} class=${card+'p-3'}><p class=${'text-2xl font-bold '+accent}>${v}</p><p class=${'text-xs '+sub}>${l}</p></div>`)}</div>
  <div class=${card+'p-4 text-center'}>
   <img src=${/* INSERT_CHATTOGRAM_MAP_HERE */'chattogram-map.png'} alt="Chattogram map" class="mx-auto h-44 object-contain dark:invert"/>
   <p class=${'text-sm font-bold '+accent}>চট্টগ্রাম · Chattogram</p></div>
  ${friends.length>0&&html`<div class=${card+'p-4 space-y-2'}><p class="font-bold">${tr('friends')}</p>${friends.map(f=>html`<div key=${f.code} class="flex items-center gap-2 text-sm">
   <span>${onF[f.code]?'🟢':'⚪'}</span><span class="flex-1 truncate">${f.name}</span>
   <button aria-label="Message" class=${plain+'!py-1 !px-3'} onClick=${()=>openDm(f)}>💬${unread[f.code]?' '+unread[f.code]:''}</button>
   <button class=${green+'!py-1 !px-3'} disabled=${!onF[f.code]||!adult||!local} onClick=${()=>callFriend(f)}>${tr('live')}</button>
   <button aria-label="Remove friend" class="p-1" onClick=${()=>removeFriend(f)}><${X} size=16/></button></div>`)}</div>`}
  <div class=${card+'p-4 space-y-4'}>
   <div class="grid grid-cols-3 gap-1">${[['ctg','চাঁটগাইয়া'],['bn','বাংলা'],['en','English']].map(([k,l])=>html`<button key=${k} aria-pressed=${lang===k} onClick=${()=>setLang(k)} class=${'rounded-full py-2 text-sm border '+(lang===k?'bg-[#059669] border-[#059669] text-white':'border-[#E1E9E4] dark:border-[#1E2B24]')}>${l}</button>`)}</div>
   <div><button class=${plain+'w-full text-left text-sm'} onClick=${()=>setOpen(!open)}>${badge||tr('campus')}</button>
    ${open&&html`<div class="mt-2 border border-[#E1E9E4] dark:border-[#1E2B24] rounded-xl"><input class="w-full bg-transparent p-3 outline-none" placeholder=${tr('srch')} value=${q} onChange=${e=>setQ(e.target.value)}/>
     <div class="max-h-52 overflow-y-auto"><button class="px-3 py-2 text-sm" onClick=${()=>pick('')}>${tr('hide')}</button>${group(tr('grpU'),UNIS)}${group(tr('grpC'),COLLEGES)}${q.trim().length>=3&&html`<button class=${'block w-full text-left px-3 py-2 text-sm font-bold '+accent} onClick=${()=>{const c=clean(q),r=moderate(c);if(r&&!SOFT_WARNING[r])return setWarn(tr('badName'));pick(c)}}>${tr('custom',q.trim())}</button>`}</div></div>`}</div>
   ${check(adult,setAdult,tr('age18'))}
   ${check(local,setLocal,tr('fromCtg'))}
   <p class=${'text-xs '+sub}>${tr('rules')}</p>
   <button class=${green+'w-full'} disabled=${!sb||!adult||!local||wait>0} onClick=${start}>${wait?`${store.kind()==='r'?tr('ban'):tr('cooldown')} ${fmt(wait)}`:tr('go')}</button>
   ${wait>0&&store.kind()==='r'&&html`<p class="text-sm text-[#B91C1C]">${tr('banNote')}</p>`}
   ${!sb&&html`<p class="text-sm text-[#B91C1C]">${tr('noServer')}</p>`}
   <button class=${plain+'w-full'} onClick=${()=>share()}>${tr('share')}</button>
  </div>
  <div class=${card+'p-4 space-y-3'}>
   <div class="flex items-center justify-between"><p class="font-bold">${tr('myBadges')}</p><p class=${'text-sm font-bold '+accent}>${tr('streak',nf(streak))}</p></div>
   <div class="flex flex-wrap gap-2">${BADGES.map(b=>html`<span key=${b.id} class=${'rounded-full px-3 py-1 text-xs font-bold '+(b.ok(stats)?'bg-[#D1FAE5] text-[#065F46]':'bg-[#F1F5F9] text-[#5B6B62] opacity-50 dark:bg-[#1A2420]')}>${b.e} ${b.l[LI[lang]]}</span>`)}</div>
  </div>
  <p class=${'text-center text-xs pb-2 '+sub}>${tr('madeBy')} <a href="https://www.facebook.com/share/1FL9fBccje/" target="_blank" rel="noopener noreferrer" class=${'font-bold underline '+accent}>Sakibul Islam Sakif</a></p>
  </section>`}

 ${screen==='queue'&&html`<section class="flex-1 grid place-content-center justify-items-center gap-6 text-center">
  <div class="relative w-28 h-28 grid place-items-center text-4xl"><span class="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping"></span><${Radio} size=40 class="text-[#059669]"/></div>
  <p>${tr('search')}</p>${slow&&html`<p class=${'text-sm '+sub}>${tr('slow')}</p>`}
  <button class=${plain} onClick=${home}>${tr('cancel')}</button></section>`}

 ${screen==='dm'&&dmWith&&html`<div class="flex-1 min-h-0 flex flex-col gap-3"><section class=${card+'flex-1 min-h-0 flex flex-col pop'}>
  <div class="m-2 flex items-center justify-between gap-2"><button class=${'font-bold '+accent} onClick=${home}>${tr('back')}</button><span class="min-w-0 truncate font-bold">⭐ ${dmWith.name} ${onF[dmWith.code]?'🟢':'⚪'}</span>
   <button aria-label="Delete history" class="p-1" onClick=${()=>confirm(tr('delHist'))&&clearDm(dmWith.code)}>🗑</button></div>
  <div class="flex-1 overflow-y-auto p-3 flex flex-col gap-2">${(dms[dmWith.code]||[]).map(m=>html`<div key=${m.id} class=${'max-w-[80%] rounded-2xl px-4 py-2 break-words whitespace-pre-wrap '+(m.from==='me'?'self-end bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#04130C]':'self-start bg-[#F1F5F9] text-[#0F1A14] dark:bg-[#1A2420] dark:text-[#E7F0EB]')}>${m.body}</div>`)}
   ${!onF[dmWith.code]&&html`<p class=${'self-center text-center text-xs '+sub}>${tr('dmOff')}</p>`}<div ref=${end}></div></div></section>
  <form onSubmit=${sendDm} class="flex gap-2"><input class=${card+'flex-1 min-w-0 px-3 outline-none focus:border-emerald-500'} value=${text} maxLength=500 disabled=${!onF[dmWith.code]} placeholder=${onF[dmWith.code]?tr('ph'):tr('dmOffPh')} onChange=${e=>setText(e.target.value)}/>
   <button class=${green} disabled=${!onF[dmWith.code]} aria-label="Send"><${Send} size=20/></button></form></div>`}
 ${(screen==='chat'||screen==='ended')&&html`<section class=${card+'flex-1 min-h-0 flex flex-col pop'}>
  <div class="m-2 flex items-center justify-between gap-2"><span class="min-w-0 truncate rounded-full px-3 py-1 text-sm bg-[#D1FAE5] text-[#065F46]">${pal?'⭐ '+pal.name:tagf(other)}</span>
   <span class="shrink-0 rounded-full px-3 py-1 text-sm font-bold bg-[#D1FAE5] text-[#065F46]">${sec>=15&&sec>recStart.current?'🏆':'⏱'} ${fmt(sec)}</span></div>
  ${away&&screen==='chat'&&html`<div class="pop mx-2 animate-pulse rounded-xl p-2 text-sm text-center font-bold bg-[#FEF3C7] text-[#92400E]">${tr('reconnecting')}</div>`}
  ${ask&&html`<div class="mx-2 flex items-center gap-2 text-sm"><span class="flex-1">${tr('freqIn')}</span><button class=${green+'!py-1'} onClick=${acceptFriend}>${tr('accept')}</button><button class=${plain+'!py-1'} onClick=${()=>{rsend('fno');setAsk('')}}>${tr('no')}</button></div>`}
  <div class="mx-2 flex items-center justify-between gap-2 text-sm"><div>${screen==='chat'&&!pal&&fstat!=='saved'&&(fstat==='sent'?html`<span class=${sub}>${tr('freqSent')}</span>`:html`<button class=${'font-bold '+accent} onClick=${addFriend}>${tr('addFriend')}</button>`)}</div>
   ${screen==='chat'&&html`<div class="flex gap-2"><button aria-label="Icebreakers" class="shrink-0 rounded-lg px-3 py-1 font-bold border border-[#059669] text-[#059669] dark:text-[#10B981]" onClick=${()=>{if(!ice)shuffleIce();setIce(!ice)}}>🎲</button><button class="shrink-0 rounded-lg px-3 py-1 font-bold bg-[#059669] text-white" onClick=${()=>window.GamesUI?.open()}>${tr('games')}${gturn?tr('yourTurn'):''}</button></div>`}</div>
  <div class="flex-1 overflow-y-auto p-3 flex flex-col gap-2" aria-live="polite">
   ${msgs.map(m=>{if(m.from==='sys')return html`<p key=${m.k} class=${'self-center text-xs '+(m.warn?'rounded-xl px-3 py-2 text-center text-sm bg-[#FEF3C7] text-[#92400E]':'')}>${m.body}</p>`;
    const mine=m.from==='me',q0=m.re&&msgs.find(x=>x.k===m.re),rs=Object.values(m.r).filter(Boolean).join('');
    return html`<div key=${m.k} class=${'pop flex flex-col max-w-[80%] '+(mine?'self-end items-end':'self-start items-start')}>
     <button class=${'text-left rounded-2xl px-4 py-2 break-words whitespace-pre-wrap max-w-full '+(mine?'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#04130C]':'bg-[#F1F5F9] text-[#0F1A14] dark:bg-[#1A2420] dark:text-[#E7F0EB]')} onClick=${()=>setSel(sel===m.k?'':m.k)}>
      ${q0&&html`<span class="block text-xs opacity-75 border-l-2 pl-2 mb-1 truncate max-w-[14rem]">${q0.body}</span>`}${m.body}</button>
     ${rs&&html`<span class="text-sm">${rs}</span>`}
     ${mine&&m.k===lastMine&&html`<span class=${'text-[11px] '+sub}>${m.seen?tr('seen'):tr('sent')}</span>`}
     ${sel===m.k&&screen==='chat'&&html`<div class=${card+'flex flex-wrap gap-1 p-1 mt-1'}>${REACTS.map(e=>html`<button key=${e} class="p-1 text-lg" onClick=${()=>react(m.k,e)}>${e}</button>`)}<button class="px-2 text-sm font-bold" onClick=${()=>{setReply(m);setSel('')}}>${tr('reply')}</button></div>`}</div>`})}
   ${typing&&html`<div class=${'self-start animate-pulse '+sub}>● ● ●</div>`}
   ${screen==='ended'&&html`<div class="self-center text-center space-y-2 pt-3"><p class="text-sm text-[#EF4444]">${tr('ended')}</p><button class=${green} onClick=${start}>${tr('newChat')}</button> <button class=${plain} onClick=${home}>${tr('homeBtn')}</button><div><button class=${'text-sm font-bold '+accent} onClick=${()=>share()}>${tr('share')}</button></div></div>`}
   <div ref=${end}></div></div></section>`}

 ${warn&&html`<div role="alert" class="pop relative flex gap-2 text-sm rounded-xl p-3 border border-[#EF4444] bg-red-50 text-red-800 whitespace-pre-line"><span>${warn}</span><button aria-label="Close" onClick=${()=>setWarn('')}><${X} size=16/></button></div>`}

 ${screen==='chat'&&ice&&html`<div class=${card+'p-2 space-y-1'}><p class=${'px-2 text-xs font-bold '+accent}>${tr('ice')}</p>${iceIdx.map(i=>html`<button key=${i} class="block w-full text-left text-sm px-2 py-2 rounded-lg hover:bg-emerald-500/10" onClick=${()=>{send(null,ICE[LI[lang]][i]);setIce(false)}}>${ICE[LI[lang]][i]}</button>`)}<button class=${'px-2 text-sm font-bold '+accent} onClick=${shuffleIce}>${tr('iceMore')}</button></div>`}
 ${screen==='chat'&&reply&&html`<div class=${card+'flex items-center gap-2 px-3 py-1 text-sm'}><span class="flex-1 truncate">↩ ${reply.body}</span><button aria-label="Cancel reply" onClick=${()=>setReply(null)}><${X} size=16/></button></div>`}
 ${flash&&html`<div class="pop absolute top-14 inset-x-3 z-10 rounded-xl p-3 text-sm text-center font-bold shadow-lg bg-[#D1FAE5] text-[#065F46]">${flash}</div>`}
 ${toast&&html`<div class=${card+'absolute top-14 inset-x-3 z-10 p-3 flex items-center gap-2 text-sm shadow-lg'}><span class="flex-1 truncate">💬 ⭐ ${toast.f.name}: ${toast.body}</span>${screen!=='chat'&&html`<button class=${green+'!py-1'} onClick=${()=>openDm(toast.f)}>${tr('replyTo')}</button>`}<button aria-label="Close" onClick=${()=>setToast(null)}><${X} size=16/></button></div>`}
 ${invite&&html`<div class=${card+'absolute top-14 inset-x-3 z-10 p-3 flex items-center gap-2 text-sm shadow-lg'}><span class="flex-1">${tr('wantsChat',invite.f.name)}</span><button class=${green+'!py-1'} onClick=${accept}>${tr('accept')}</button><button class=${plain+'!py-1'} onClick=${()=>{fsay(invite.f,'no',{});setInvite(null)}}>${tr('no')}</button></div>`}
 ${naming&&html`<div class="absolute inset-0 z-20 bg-black/50 grid place-items-center p-4"><form onSubmit=${saveNick} class=${card+'p-4 space-y-3 w-full'}><p class="font-bold">${tr('nameFriend')}</p>
  <input autoFocus maxLength=30 class="w-full bg-transparent border border-[#E1E9E4] dark:border-[#1E2B24] rounded-xl p-3" value=${nick} onChange=${e=>setNick(e.target.value)}/>
  <button class=${green+'w-full'}>${tr('save')}</button><button type="button" class=${plain+'w-full'} onClick=${()=>{setNaming(null);setFstat('')}}>${tr('cancel')}</button></form></div>`}
 ${screen==='chat'&&html`<form onSubmit=${send} class="flex gap-2" onDrop=${e=>e.preventDefault()}>
  <button type="button" class=${sure?btn+'bg-[#EF4444] text-white':plain} onClick=${skip}>${sure?tr('sure'):html`<${SkipForward} size=20 aria-label="Skip"/>`}</button>
  <input class=${card+'flex-1 min-w-0 px-3 outline-none focus:border-emerald-500'} value=${text} maxLength=500 placeholder=${tr('ph')}
   onChange=${e=>{setText(e.target.value);if(Date.now()-typed.current>1500){typed.current=Date.now();rsend('typing')}}}
   onPaste=${e=>{const p=e.clipboardData;if(p.files.length||text.length+p.getData('text').length>500){e.preventDefault();setWarn(tr('noPaste'))}}}/>
  <button class=${green} aria-label="Send"><${Send} size=20/></button></form>`}
 ${leaving&&screen==='chat'&&html`<div class="absolute inset-0 z-20 bg-black/50 grid place-items-center p-4" onClick=${()=>setLeaving(false)}><div class=${card+'p-5 space-y-3 w-full text-center'} onClick=${e=>e.stopPropagation()}><p class="text-lg font-bold">${tr('leaveQ')}</p><p class=${'text-sm '+sub}>${tr('leaveSub')}</p>
  <button class=${btn+'bg-[#EF4444] text-white w-full'} onClick=${()=>{setLeaving(false);home()}}>${tr('leaveYes')}</button><button class=${green+'w-full'} onClick=${()=>setLeaving(false)}>${tr('leaveNo')}</button></div></div>`}
 ${rec>0&&html`<${Record} d=${rec} close=${()=>setRec(0)} tr=${tr} fmt=${fmt} share=${share}/>`}
 </main>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);