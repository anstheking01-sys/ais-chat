/* الإضافات الجديدة */
const info=(title,...nodes)=>{$('infoTitle').textContent=title;$('infoBody').textContent='';$('infoBody').append(...nodes);if(!$('infoDlg').open)$('infoDlg').showModal()};
const button=(t,f,c='')=>el('button',{textContent:t,onclick:f,className:c});

/* ===== 1-4: المفاتيح ===== */
C.keyring=C.keyring.filter(x=>x.p!=='pollinations');saveC();
const PROVIDER_NAME=p=>P[p].label;
const detect=k=>/^(AIza|AQ\.)/.test(k)?'gemini':/^gsk_/.test(k)?'groq':/^sk-or-/.test(k)?'openrouter':/^sk-ant-/.test(k)?'anthropic':'';
const saveKeys=()=>{for(const p in keyIdx)keyIdx[p]=0;saveC()};
function renderKeys(){
 const box=$('keys');box.textContent='';
 for(const x of C.keyring){
  let shown=false;
  const code=el('code',{dir:'ltr',textContent:'••••'+x.key.slice(-4)}),state=el('span',{textContent:x.st||''});
  const name=el('input',{value:x.name,placeholder:'اسم من عندك',onchange:()=>{x.name=name.value;saveC()}});
  box.append(el('div',{className:'card'},el('b',{textContent:PROVIDER_NAME(x.p)}),el('div',{className:'row'},name,
   button('👁️',()=>{shown=!shown;code.textContent=shown?x.key:'••••'+x.key.slice(-4)}),
   button('🔄',()=>testKey(x,state)),
   button('🗑️',()=>{if(confirm('تمسح المفتاح؟')){C.keyring=C.keyring.filter(y=>y!==x);delete models[x.p];saveKeys();renderKeys()}})),code,' ',state));
 }
 if(!C.keyring.length)box.append(el('p',{textContent:'لسه مفيش مفاتيح. دوس ➕'}));
}
async function testKey(x,state){
 state.textContent='بيختبر...';const list=keyList(x.p);keyIdx[x.p]=list.indexOf(x.key);
 try{await loadProvider(x.p);x.st='✅ شغال'}catch(e){x.st=/429/.test(e.message)?'😴 الحصة خلصت':'❌ '+e.message.slice(0,90)}
 state.textContent=x.st;saveC();renderContacts();render();
}
function addKey(){
 const input=el('input',{type:'password',placeholder:'الزق المفتاح هنا',dir:'ltr',autocomplete:'off'});
 const name=el('input',{placeholder:'اسم (اختياري)'}),found=el('p');
 const sel=el('select',{},new Option('اختار الخدمة',''),...[...Object.keys(P)].map(p=>new Option(PROVIDER_NAME(p),p)));
 input.oninput=()=>{const k=input.value.trim(),p=detect(k);sel.value=p;found.textContent=/^(sk|pk)_/.test(k)?'⛔ ده مفتاح Pollinations. الصور دلوقتي مش محتاجة مفتاح':p?'✅ عرفته: '+PROVIDER_NAME(p):k?'مش عارفه، اختار الخدمة':''};
 info('➕ مفتاح جديد',input,found,sel,name,el('div',{className:'row'},button('ضيفه',()=>{
  const k=input.value.replace(/[\s"'\u200e\u200f]/g,''),p=sel.value;
  if(!k||!p){found.textContent='الزق المفتاح واختار الخدمة';return}
  if(/^(sk|pk)_/.test(k)){found.textContent='⛔ مش محتاج المفتاح ده، الصور بقت من غير مفتاح';return}
  if(C.keyring.some(x=>x.key===k)){found.textContent='المفتاح ده متضاف قبل كده';return}
  const x={p,key:k,name:name.value};C.keyring.push(x);saveKeys();$('infoDlg').close();renderKeys();testKey(x,el('span')).then(renderKeys);
 },'primary')));
}
$('addKey').onclick=addKey;

/* ===== 5: النقط ===== */
function score(name){S.scores??={};S.scores[name]=(S.scores[name]||0)+1;save()}

/* ===== 6 و13: رد تاني + رد على رسالة ===== */
let replyTo=null;
function setReply(m){
 replyTo=m?{id:m.id,who:m.me?'انت':m.who,text:(m.text||m.file?.name||'صورة').slice(0,120)}:null;
 $('replyBar').hidden=!replyTo;if(replyTo){$('replyText').textContent=`↩️ رد على ${replyTo.who}: ${replyTo.text}`;$('text').focus()}
}
$('noReply').onclick=()=>setReply(null);
const takeInput0=takeInput;
takeInput=async function(c){const r=replyTo,m=await takeInput0(c);if(m&&r){m.reply=r;setReply(null);save();renderChat()}return m};
const bubble0=bubble;
bubble=function(m){
 const box=bubble0(m);
 if(m.reply)box.prepend(el('div',{className:'quote',textContent:`${m.reply.who}: ${m.reply.text}`,onclick:()=>$('msgs').querySelector(`[data-id="${m.reply.id}"]`)?.scrollIntoView({block:'center'})}));
 if(m.art)box.querySelector('.meta').before(el('small',{className:'art',textContent:drawing.has(m.id)?m.art:m.art.startsWith('⏳')?'الرسم وقف':m.art}));
 if(m.prompt&&!m.img&&!m.pic&&!drawing.has(m.id))box.querySelector('.meta').before(button('🔄 جرب ترسمها تاني',e=>{e.stopPropagation();drawImage(m,m.prompt)},'file'));
 let x=null,y;
 box.addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY});
 box.addEventListener('pointerup',e=>{if(x!==null&&Math.abs(e.clientX-x)>60&&Math.abs(e.clientY-y)<40){setReply(m);sfx('open')}x=null});
 return box;
};
async function regenerate(m){
 const c=chat(current),who=c?.members.find(x=>x.name===m.who);if(!who||abort)return;
 S.gone.push(m.id);S.msgs[c.id]=S.msgs[c.id].filter(x=>x.id!==m.id);save();
 session(ctl=>speak(who,c,ctl));
}
const openActions0=openActions;
openActions=function(m){
 openActions0(m);const d=$('actDlg');
 $('actList').prepend(button('↩️ رد عليها',()=>{d.close();setReply(m)}),...(!m.me&&chat(current)?.members.some(x=>x.name===m.who)?[button('🔄 رد تاني',()=>{d.close();regenerate(m)})]:[]));
};

/* ===== 14: يرد اللي عنده حاجة ===== */
async function route(c,text){
 const m=c.members.find(x=>key(x.provider));if(!m)return c.members;
 const t=await gameAI(m,`دي رسالة في جروب: "${text.slice(0,500)}"\nالأعضاء: ${c.members.map(x=>`${x.name} (${persona(x)?.role||'عضو'})`).join('، ')}\nمين المفروض يرد؟ اختار من 1 لـ 3 بس حسب اللي هيضيف حاجة، ولو الرسالة موجهة للكل اختار الكل. رد بالأسماء بس.`,12000)||'';
 const picked=c.members.filter(x=>t.includes(x.name));return picked.length?picked:/الكل/.test(t)?c.members:c.members.slice(0,2);
}
send=async function(){
 const c=chat(current);if(!c||abort)return;
 const asked=$('text').value.trim();
 if(!pending&&!pendingFile&&!replyTo&&wantsArt(asked))return makeArt(/رسم[ةه]\s+بسيط/.test(asked));
 if(/منبه|فكرني|صحيني|كلمني|الساعة/.test($('text').value)&&window.Notification?.permission==='default')Notification.requestPermission();
 const reply=replyTo,m=await takeInput(c);if(!m)return;
 let who=c.members.filter(x=>m.text.toLowerCase().includes('@'+x.name.toLowerCase()));
 if(!who.length&&reply)who=c.members.filter(x=>x.name===reply.who);
 if(!who.length&&c.group&&target==='smart'){busy('🧠 بنشوف مين يرد',c.id);who=await route(c,m.text);busy(null)}
 if(!who.length)who=target==='all'||target==='smart'?c.members:c.members.filter(x=>x.id===target);
 const many=c.group&&who.length>1;
 run(c,who,many?Math.min(5,Math.max(1,+S.rounds||1)):1,many&&S.chatter);
};
$('send').onclick=send;

/* ===== الصور: AI Horde مجاني ومن غير مفتاح (أجهزة متطوعين، فممكن ياخد وقت) ===== */
const drawing=new Set(),HORDE='https://aihorde.net/api/v2/generate/';
async function drawImage(msg,prompt){
 const cid=Object.keys(S.msgs).find(k=>S.msgs[k].some(x=>x.id===msg.id)),id=msg.id;
 if(!cid||drawing.has(id))return;drawing.add(id);
 const update=fn=>{const x=S.msgs[cid]?.find(x=>x.id===id);if(x){fn(x);save();if(current===cid)renderChat()}return x};
 const api=async(path,body)=>{
  const r=await fetch(HORDE+path,{method:body?'POST':'GET',headers:{apikey:'0000000000',...(body&&{'Content-Type':'application/json'})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(30000)});
  const d=await r.json();if(!r.ok)throw new Error(`خدمة الصور خطأ ${r.status}: ${d.message||''}`);return d;
 };
 try{
  update(x=>{x.prompt=prompt;x.art='⏳ بيتبعت لخدمة الرسم...'});
  const job=await api('async',{prompt,params:{width:512,height:512,steps:20,cfg_scale:7,n:1},nsfw:false,censor_nsfw:true,r2:true});
  for(const start=Date.now();;){
   await sleep(5000);
   const c=await api('check/'+job.id);
   if(c.done)break;
   if(c.faulted||c.is_possible===false)throw new Error('مفيش جهاز فاضي يرسمها دلوقتي، جرب كمان شوية');
   if(Date.now()-start>300000)throw new Error('الدور طويل أوي دلوقتي، جرب كمان شوية');
   update(x=>x.art=`⏳ بيرسم... ${c.queue_position?'دورك '+c.queue_position+'، ':''}فاضل حوالي ${c.wait_time||5} ثانية`);
  }
  const g=(await api('status/'+job.id)).generations?.[0];
  if(!g?.img||g.censored)throw new Error('الخدمة رفضت الصورة دي، غير الوصف');
  // نحفظها على الجهاز لأن اللينك بيتمسح بعد شوية
  let data;
  try{const b=await (await fetch(g.img)).blob();data=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)})}catch{}
  if(data){const img=uid();mem.set(img,data);await idb('readwrite',s=>s.put(data,img));update(x=>{x.img=img;delete x.art});upload(img)}
  else update(x=>{x.pic=g.img;delete x.art});
 }catch(e){const why=e.message==='Failed to fetch'?'مش قادر أوصل لخدمة الصور':e.message;update(x=>x.art='❌ '+why);note(cid,why,true)}
 finally{drawing.delete(id);if(current===cid)renderChat()}
}

/* ===== زرارين الرسم: صورة معقدة (مولد صور) أو رسمة بسيطة (الـ AI يرسمها بنفسه) ===== */
// طلب صورة مكتوب عادي في الشات
const wantsArt=t=>!/صورتك|صورتكم|بروفايل/.test(t)&&/(^|\s)(ارسم\S*|(اعمل|إعمل|ولد|ولّد|صمم|هات|ابعت|عاوز|عايز)\S*\s+(\S+\s+){0,2}(صور[ةه]?|رسم[ةه]))(\s|$)/.test(t);
async function makeArt(simple){
 const c=chat(current);if(!c||abort)return;
 const want=$('text').value.trim();
 if(!want){$('text').placeholder=simple?'اكتب عاوز رسمة إيه، وبعدين دوس ✏️':'اكتب عاوز صورة إيه، وبعدين دوس 🖼️';$('text').focus();return}
 let m=c.members.find(x=>want.toLowerCase().includes('@'+x.name.toLowerCase())&&key(x.provider))||c.members.find(x=>x.id===target&&key(x.provider))||c.members.find(x=>key(x.provider));
 if(!m){note(c.id,'محتاج مفتاح علشان يرسموا. افتح ⚙️');return}
 const tagged=want.includes('@')||target===m.id;
 if(simple&&!tagged)m=c.members.find(x=>x.provider==='groq'&&key('groq'))||m;
 $('text').value='';add(c.id,'انت',(simple?'✏️ رسمة: ':'🖼️ صورة: ')+want,true);
 await session(async ctl=>{
  busy(m.name,c.id);
  if(simple){
   const t=await gameAI(m,`ارسم بكود SVG رسمة بسيطة ولطيفة (أشكال واضحة وألوان مبهجة، viewBox 0 0 400 400، بحد أقصى 40 شكل) لـ: "${want}". رد بكود <svg> بس من غير أي كلام.`,60000);
   if(ctl.signal.aborted)return;
   const svg=t?.match(/<svg[\s\S]*<\/svg>/i)?.[0];
   if(svg&&svgUrl(svg)&&!new DOMParser().parseFromString(decodeURIComponent(svgUrl(svg).split(',')[1]),'image/svg+xml').querySelector('parsererror'))add(c.id,m.name,'اتفضل الرسمة ✏️',false,undefined,{name:'رسمة.svg',text:svg});
   else note(c.id,m.name+': معرفش يرسمها، جرب تاني');
  }else{
   const t=await gameAI(m,`حول الطلب ده لوصف صورة بالإنجليزي، مفصل (المكان والإضاءة والستايل والتفاصيل)، أقل من 600 حرف: "${want}". اكتب الوصف بس.`,20000);
   if(ctl.signal.aborted)return;
   const prompt=(t||want).replace(/^\s*\[image:\s*|\]\s*$/g,'').slice(0,900);
   const msg=add(c.id,m.name,'طلبك: '+want,false);drawImage(msg,prompt);
  }
 });
}
$('picBtn').onclick=()=>makeArt(false);
$('sketchBtn').onclick=()=>makeArt(true);

/* ===== 7 و8: بحث وملخص ===== */
function searchAll(){
 const q=el('input',{placeholder:'دور على كلمة في كل الشاتات'}),list=el('div');
 q.oninput=()=>{
  list.textContent='';const s=q.value.trim().toLowerCase();if(s.length<2)return;
  for(const c of chats())for(const m of (S.msgs[c.id]||[]).filter(m=>!m.hidden&&m.text?.toLowerCase().includes(s)).slice(-15).reverse())
   list.append(el('div',{className:'card',onclick:()=>{$('infoDlg').close();open(c.id);setTimeout(()=>{const n=$('msgs').querySelector(`[data-id="${m.id}"]`);n?.scrollIntoView({block:'center'});n?.classList.add('shake')},300)}},el('small',{textContent:c.name+' · '+(m.me?'انت':m.who)}),el('p',{textContent:m.text.slice(0,160),dir:'auto'})));
  if(!list.children.length)list.textContent='مفيش نتايج';
 };
 info('🔎 بحث',q,list);q.focus();
}
async function summary(){
 const c=chat(current);if(!c)return;
 const list=(S.msgs[c.id]||[]).filter(m=>!m.hidden).slice(-40),m=c.members.find(x=>key(x.provider));
 if(!list.length||!m){info('📋 الملخص',el('p',{textContent:!list.length?'مفيش رسايل لسه':'محتاج مفتاح'}));return}
 const out=el('p',{textContent:'بيلخص...'});info('📋 إيه اللي فاتني',out);
 out.textContent=await gameAI(m,`لخص المحادثة دي في 4 سطور بالكتير، من غير ما تضيف حاجة من عندك:\n${list.map(x=>(x.me?'المستخدم':x.who)+': '+x.text).join('\n').slice(-6000)}`,30000)||'معرفتش ألخص، شوف الأخطاء';
}
$('searchBtn').onclick=searchAll;$('searchChat').onclick=searchAll;$('sumBtn').onclick=summary;

/* ===== 18: الثيمات ===== */
const THEMES={default:['🌌 الأصلي'],ocean:['🌊 بحر'],sunset:['🌇 غروب'],forest:['🌲 غابة'],candy:['🍬 حلويات']};
const BGS=['','linear-gradient(160deg,#0f2027,#2c5364)','linear-gradient(160deg,#42275a,#734b6d)','linear-gradient(160deg,#141e30,#243b55)','linear-gradient(160deg,#16222a,#3a6073)','linear-gradient(160deg,#3a1c71,#8a3b4a)','#000'];
const applyTheme=()=>document.documentElement.dataset.theme=C.theme||'default';
$('themes').append(...Object.entries(THEMES).map(([id,[t]])=>button(t,()=>{C.theme=id;saveC();applyTheme()})));
$('bgBtn').onclick=()=>info('🎨 خلفية الشات ده',el('div',{className:'row'},...BGS.map((b,i)=>{const x=button(i?' ':'الأصلية',()=>{C.bg??={};C.bg[current]=b;saveC();renderChat(true);$('infoDlg').close()},'swatch');x.style.background=b;return x})));
const renderChat0=renderChat;
renderChat=function(keep){
 renderChat0(keep);document.querySelector('main').style.background=C.bg?.[current]||'';
 const c=chat(current);
 if(c?.group)$('chips').prepend(button('🧠 الأنسب يرد',()=>{target='smart';renderChat(true)},target==='smart'?'on':''));
};
const open0=open;
open=function(id){setReply(null);open0(id);if(chat(id)?.group){target='smart';renderChat(true);bottomChat()}};
applyTheme();

/* ===== 19: الحالة ===== */
async function story(c){
 S.story??={};const day=new Date().toDateString();let st=S.story[c.id];
 if(st?.day!==day){
  info(c.name,el('p',{textContent:'بيكتب حالته...'}));
  const text=await gameAI(c,'اكتب حالة (ستوري) قصيرة لليوم بأسلوبك: سطرين بالكتير، خفيفة، ومن غير ما تألف تجارب شخصية.',25000);
  if(!text){info(c.name,el('p',{textContent:'مردش، شوف الأخطاء'}));return}
  st=S.story[c.id]={day,text};save();
 }
 const a=paint(el('div',{className:'av'}),{name:c.name});a.style.margin='auto';
 info(c.name,a,el('p',{className:'storytext',textContent:st.text,dir:'auto'}));renderList();
}
const renderList0=renderList;
renderList=function(){
 renderList0();if(!S.contacts.length)return;
 const day=new Date().toDateString();
 $('list').prepend(el('div',{id:'stories'},...S.contacts.map(c=>{const a=paint(el('div',{className:'av'}),{name:c.name});return el('button',{className:'story'+(S.story?.[c.id]?.day===day?' seen':''),onclick:()=>story(c)},a,el('small',{textContent:c.name}))})));
};

/* ===== ألعاب جديدة ===== */
async function json(m,task){const t=await gameAI(m,task+'\nرد بـ JSON بس.',40000);try{return JSON.parse(t.match(/[\[{][\s\S]*[\]}]/)[0])}catch{return null}}
const winners=list=>{const top=Math.max(...list.map(x=>x[1]));return list.filter(x=>x[1]===top)};
function finishGame(totals,g){
 if(g!==gid)return;const w=winners(totals);
 for(const [n,v] of totals){const bar=el('div',{className:'vbar'},el('span',{textContent:`${n}: ${v}`}));bar.style.setProperty('--w',(v/Math.max(1,...totals.map(x=>x[1]))*100)+'%');stage().append(bar)}
 say('',w.length===1?`🏆 ${w[0][0]} كسب`:'🤝 تعادل','secret');if(w.length===1)score(w[0][0]);party();sfx('win');status('خلصت');again();
}
function form(labels,seconds){return new Promise(done=>{
 const inputs=labels.map(l=>el('input',{placeholder:l}));let left=seconds,t;
 const end=()=>{clearTimeout(t);waiting=null;panel().textContent='';done(inputs.map(i=>i.value.trim()))};
 const tick=()=>{status(`⏱️ ${left}`);if(left<=5)sfx('tick');if(left--<=0)end();else timers.push(t=setTimeout(tick,1000))};
 panel().textContent='';panel().append(el('div',{className:'formgrid'},...inputs),button('✋ كومبليت!',end,'primary'));tick();bottomGame();
})}
async function complete(ai){
 const g=gid,cats=['اسم','حيوان','نبات','بلد'],ps=['انت',...ai.map(x=>x.name)],total=Object.fromEntries(ps.map(n=>[n,0]));
 for(let r=1;r<=3;r++){
  const letter=rnd([...'ابتجحدرزسشصعفقكلمنهو']);
  await spot({title:`أتوبيس كومبليت ${r}/3`,text:'الحرف: '+letter,sound:'reveal'});if(g!==gid)return;
  say('',`🔤 الحرف: ${letter}`,'secret');
  const bots=ai.map(m=>json(m,`لعبة أتوبيس كومبليت، الحرف "${letter}". اكتب {"اسم":"","حيوان":"","نبات":"","بلد":""} بكلمات حقيقية تبدأ بالحرف.`));
  const mine=await form(cats,60);if(g!==gid)return;status('بنصحح...');
  const answers=[mine,...(await Promise.all(bots)).map(o=>cats.map(k=>String(o?.[k]??'').trim()))];if(g!==gid)return;
  const ok=w=>w&&norm(w).replace(/^ال/,'').length>1&&[norm(w),norm(w).replace(/^ال/,'')].some(x=>x.startsWith(letter));
  cats.forEach((k,i)=>{
   const col=answers.map(a=>a[i]);
   say('',`${k}: `+ps.map((n,j)=>{const w=col[j],pts=ok(w)?(col.filter(x=>ok(x)&&norm(x)===norm(w)).length>1?5:10):0;total[n]+=pts;return `${n}: ${w||'—'} (${pts})`}).join(' | '),'sys');
  });
 }
 finishGame(Object.entries(total),g);
}
const CHARS=['محمد صلاح','سبونج بوب','عادل إمام','سبايدر مان','أم كلثوم','توم وجيري','شيرلوك هولمز','ماريو','كليوباترا','باتمان','بكار','ميسي','علاء الدين','أينشتاين'];
async function whoami(ai){
 const g=gid,ps=[{name:'انت',me:true},...ai],cards=mix(CHARS).slice(0,ps.length),hist=ps.map(()=>[]);
 say('','كل واحد عليه شخصية مش شايفها. اسأل أسئلة صح/غلط لحد ما تعرف','sys');
 say('',ps.slice(1).map((p,i)=>`${p.name}: ${cards[i+1]}`).join(' | '),'secret');
 for(let turn=0;turn<ps.length*10;turn++){
  const i=turn%ps.length,p=ps[i],j=(i+1)%ps.length,other=ps[j];status(`دور ${p.name} يسأل`);
  let q,guessed;
  if(p.me){
   const kind=await choose('دورك',['اسأل','خمن']);if(g!==gid)return;
   if(kind==='خمن'){guessed=await typeIn('أنا مين؟');}else q=await typeIn('سؤال إجابته صح أو غلط');
  }else{
   const t=await gameAI(p,`لعبة "أنا مين": عليك شخصية مشهورة مش عارفها. أسئلتك السابقة وإجاباتها: ${hist[i].join(' | ')||'مفيش'}\nاسأل سؤال جديد إجابته صح/غلط، ولو متأكد اكتب "تخمين: الاسم". سطر واحد.`)||'أنا شخص حقيقي؟';
   if(/تخمين\s*:/.test(t))guessed=t.split(':')[1].trim();else q=t;
  }
  if(g!==gid)return;
  if(guessed){
   await spot({a:p.name,title:'تخمين',text:guessed});if(g!==gid)return;
   const hit=norm2(cards[i]).split(' ').some(w=>w.length>2&&norm2(guessed).includes(w));
   say(p.name,`أنا ${guessed}؟ ${hit?'✅':'❌'}`,p.me?'mine':'');hist[i].push(`تخمين ${guessed}: غلط`);
   if(hit){say('',`انت كنت: ${cards[0]}`,'sys');finishGame(ps.map((x,k)=>[x.name,k===i?1:0]),g);return}
   continue;
  }
  await spot({a:p.name,b:other.name,title:'السؤال',text:q});if(g!==gid)return;
  let ans=other.me?await choose(`${p.name} (${cards[i]}) بيسأل: ${q}`,['صح ✅','غلط ❌']):await gameAI(other,`الشخصية هي "${cards[i]}". السؤال: "${q}". رد بكلمة واحدة: صح أو غلط.`)||'غلط';
  if(!other.me)ans=/غلط|(^|\s)(لا|لأ|مش)/.test(ans)?'غلط ❌':'صح ✅';
  if(g!==gid)return;say(`${p.name} ← ${other.name}`,`${q} — ${ans}`,p.me?'mine':'');hist[i].push(`${q} = ${ans}`);
 }
 say('',`محدش عرف. انت كنت: ${cards[0]}`,'sys');status('خلصت');again();
}
async function mafia(ai){
 const g=gid,me={name:'انت',me:true};let alive=[me,...ai];const boss=rnd(alive),log=[];
 await spot({title:boss===me?'🔪 انت المافيا':'😇 انت مواطن',text:boss===me?'خلص عليهم من غير ما يشكوا فيك':'اكتشف مين المافيا',sound:'reveal'});if(g!==gid)return;
 const pickOne=async(p,task,options)=>{
  if(p.me){const n=await choose(task,options.map(x=>x.name));return options.find(x=>x.name===n)}
  const t=await gameAI(p,`لعبة مافيا. انت ${p===boss?'المافيا':'مواطن'}. اللي حصل: ${log.join(' | ')||'لسه'}\n${task} من: ${options.map(x=>x.me?'المستخدم':x.name).join('، ')}. رد بالاسم بس.`)||'';
  return options.find(x=>t.includes(x.me?'المستخدم':x.name))||rnd(options);
 };
 const out=p=>{alive=alive.filter(x=>x!==p);[...$('gPlayers').children].find(d=>d.dataset.name===p.name)?.classList.add('out');sfx('lose')};
 for(let night=1;alive.includes(boss)&&alive.length>2;night++){
  await spot({title:`🌙 الليلة ${night}`,text:'المافيا بتختار...'});if(g!==gid)return;
  const victim=await pickOne(boss,'تخلص على مين؟',alive.filter(x=>x!==boss));if(g!==gid)return;
  out(victim);log.push(`الليلة ${night}: ${victim.name} خرج`);say('',`☠️ ${victim.name} خرج بالليل`,'secret');
  if(alive.length<=2)break;
  for(const p of alive){
   status(p.name+' بيتكلم');
   const line=p.me?await typeIn('شاكك في مين وليه؟'):await gameAI(p,`لعبة مافيا. انت ${p===boss?'المافيا، دافع عن نفسك واتهم غيرك':'مواطن'}. الأحياء: ${alive.map(x=>x.name).join('، ')}. اللي اتقال: ${log.join(' | ')}\nقول شكك في سطر واحد.`)||'مش عارف';
   if(g!==gid)return;await spot({a:p.name,title:p.name,text:line,sound:'recv'});if(g!==gid)return;say(p.name,line,p.me?'mine':'');log.push(`${p.name}: ${line}`);
  }
  const votes=new Map();
  for(const p of alive){const v=await pickOne(p,'تصوت تطلع مين؟',alive.filter(x=>x!==p));if(g!==gid)return;votes.set(v,(votes.get(v)||0)+1);say(p.name,'صوتي على '+v.name)}
  const top=winners([...votes]);
  if(top.length>1){say('','تعادل، محدش طلع','sys');continue}
  out(top[0][0]);say('',`🗳️ ${top[0][0].name} طلع`,'secret');log.push(`${top[0][0].name} طلع بالتصويت`);
 }
 const citizens=!alive.includes(boss);
 say('',`المافيا كان: ${boss.name}. ${citizens?'المواطنين كسبوا 🎉':'المافيا كسب 🔪'}`,'secret');
 (citizens?[me,...ai].filter(x=>x!==boss):[boss]).forEach(p=>score(p.name));party();status('خلصت');again();
}

/* ===== 16 و17: المذاكرة ===== */
function study(name,fn){
 const list=S.contacts.filter(m=>m.only&&m.sources?.length);
 screen(name);
 if(!list.length){say('','اعمل "📚 عضو من الصفر" من الإعدادات > الأعضاء، وضيفله الكتاب الأول','sys');return}
 panel().append(el('p',{textContent:'من كتاب مين؟'}),el('div',{className:'options'},...list.map(m=>button(m.name,()=>{screen(name);playing=name;fn(m)}))));
}
const bookPart=m=>mix((m.sources.map(x=>x.text).join('\n').match(/[\s\S]{1,1500}/g)||[])).slice(0,5).join('\n');
async function exam(m){
 const g=gid;status('بيجهز الامتحان...');
 const qs=(await json(m,`من النص ده بس، اعمل 5 أسئلة اختيار من متعدد: [{"q":"","o":["","","",""],"a":رقم الصح من 0}]\nالنص:\n${bookPart(m)}`))?.filter?.(x=>x.q&&x.o?.[x.a]);
 if(g!==gid)return;if(!qs?.length){say('','معرفتش أعمل امتحان، جرب تاني (شوف الأخطاء)','sys');return again()}
 let right=0;
 for(const [i,q] of qs.entries()){
  status(`سؤال ${i+1}/${qs.length}`);say('',q.q,'sys');const a=await choose(q.q,q.o);if(g!==gid)return;
  const ok=a===q.o[q.a];if(ok)right++;sfx(ok?'win':'lose');say('',ok?'✅ صح':`❌ الصح: ${q.o[q.a]}`,'sys');
 }
 say('',`درجتك: ${right} من ${qs.length}`,'secret');if(right===qs.length)party();status('خلصت');again();
}
async function flashcards(m){
 const g=gid;status('بيلخص...');
 const d=await json(m,`من النص ده بس: {"summary":"ملخص في 5 سطور","cards":[{"q":"سؤال","a":"إجابة قصيرة"}]} واعمل 8 كروت.\nالنص:\n${bookPart(m)}`);
 if(g!==gid)return;if(!d?.cards?.length){say('','معرفتش، جرب تاني','sys');return again()}
 status('دوس على الكارت يتقلب');say('',d.summary||'','sys');
 for(const c of d.cards){const b=button(c.q,()=>{const f=b.classList.toggle('flipped');b.textContent=f?c.a:c.q;sfx('open')},'flash');stage().append(b)}
 again();
}
const home0=home;
home=function(){
 home0();
 const grid=stage().querySelector('.gcards');
 [['🛸','صياد الأرض','قص المساحة واهرب',areaGame],
  ['🚌','أتوبيس كومبليت','اسم حيوان نبات بلد',()=>setup('أتوبيس كومبليت',1,6,complete)],
  ['🎭','مين أنا؟','اعرف شخصيتك',()=>setup('مين أنا؟',1,6,whoami)],
  ['🔪','مافيا','مين القاتل؟',()=>setup('مافيا',3,7,mafia)],
  ['📝','امتحان','من كتابك',()=>study('امتحان',exam)],
  ['🃏','كروت مذاكرة','ملخص وكروت',()=>study('كروت مذاكرة',flashcards)]
 ].forEach(([icon,name,text,fn],i)=>{const b=el('button',{onclick:fn},el('div',{textContent:icon,className:'gicon'}),el('b',{textContent:name}),el('small',{textContent:text}));b.style.setProperty('--h',(i*61+20)%360);grid.append(b)});
 const board=Object.entries(S.scores||{}).sort((a,b)=>b[1]-a[1]);
 if(board.length)stage().prepend(el('div',{className:'card'},el('b',{textContent:'🏆 الترتيب'}),...board.slice(0,8).map(([n,v],i)=>el('div',{textContent:`${['🥇','🥈','🥉'][i]||i+1} ${n}: ${v}`})),button('صفّر',()=>{S.scores={};save();home()})));
 stage().dataset.top=1;stage().scrollTop=0;
};
$('gHome').onclick=home;

/* ===== 9: يتسطب كتطبيق ===== */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});

flash('intro',1600);render();boot().then(()=>{flash('intro',1600);ring()});
