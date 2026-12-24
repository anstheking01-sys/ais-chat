/* ---------- تطبيق الألعاب ---------- */
let gid=0,timers=[],waiting=null;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const stage=()=>$('gStage'),panel=()=>$('gPanel');
let spotDone=null;
// كارت في نص الشاشة، مبيتقفلش غير بزرار "التالي"
function spot({a,b,title,text,sound='turn'}){
 return new Promise(done=>{
  spotDone?.();const box=$('spot'),person=n=>el('div',{},face(n),el('span',{textContent:n}));
  box.textContent='';
  if(a)box.append(el('div',{className:'duo'},person(a),...(b?[el('div',{className:'arrow',textContent:'⬅'}),person(b)]:[])));
  if(title)box.append(el('h2',{textContent:title}));
  if(text)box.append(el('div',{className:'say',textContent:text,dir:'auto'}));
  const end=()=>{if(spotDone!==end)return;spotDone=null;box.hidden=true;done()};
  box.append(btn('التالي ⬅',end,'primary next'));
  spotDone=end;box.hidden=false;sfx(sound);
 });
}
let playing='';
function gameOver(how='خلصت'){if(playing){S.lastGame=playing+' '+how;playing='';save()}}
function screen(title){
 delete $('gStage').dataset.top;
 gameOver('اتقفلت قبل ما تخلص');spotDone?.();gid++;timers.forEach(clearTimeout);timers=[];waiting=null;
 $('gTitle').textContent=title;stage().textContent='';panel().textContent='';$('gStatus').textContent='';$('gPlayers').textContent='';$('arcade').hidden=false;return gid;
}
const status=t=>{
 $('gStatus').textContent=t;
 for(const d of $('gPlayers').children)d.classList.toggle('now',new RegExp('(^|دور )'+d.dataset.name.replace(/[^\p{L}\p{N} ]/gu,'')+'( |:|$)','u').test(t));
};
const face=name=>name==='انت'?el('div',{className:'av me-av',textContent:'😎'}):paint(el('div',{className:'av'}),{name});
function say(who,text,cls=''){
 let d;
 if(who&&!cls.includes('sys')){
  const first=who.split(' ← ')[0];
  d=el('div',{className:'gline '+cls},face(first),el('div',{className:'gmsg '+cls,dir:'auto'},el('b',{textContent:who}),el('span',{textContent:text})));
 }else d=el('div',{className:'gmsg '+cls,dir:'auto',textContent:text});
 stage().append(d);return d;
}
function players(ps){
 $('gPlayers').textContent='';
 // انت تحت، وأول لاعب على شمالك وآخر واحد على يمينك
 $('gPlayers').append(...ps.map((p,i)=>{const d=el('div',{className:'pl'},face(p.name),el('small',{textContent:p.name})),a=Math.PI/2+i*2*Math.PI/ps.length;d.dataset.name=p.name;d.style.left=50+37*Math.cos(a)+'%';d.style.top=50+34*Math.sin(a)+'%';return d}));
}
function party(){
 for(let i=0;i<36;i++){const d=el('i',{className:'conf',textContent:rnd(['🎉','✨','⭐','🎊','💜'])});d.style.left=Math.random()*100+'vw';d.style.animationDelay=Math.random()*.8+'s';$('arcade').append(d);setTimeout(()=>d.remove(),3500)}
}
const btn=(text,fn,cls='')=>el('button',{textContent:text,onclick:fn,className:cls});
function choose(title,options){return new Promise(ok=>{panel().textContent='';panel().append(el('p',{textContent:title,className:'ask'}),el('div',{className:'options'},...options.map(o=>btn(o,()=>{panel().textContent='';ok(o)}))));bottomGame()})}
function typeIn(title,head){return new Promise(ok=>{
 panel().textContent='';const i=el('input',{placeholder:title,autocomplete:'off'});
 const go=()=>{const v=i.value.trim();if(!v)return;waiting=null;panel().textContent='';ok(v)};
 i.onkeydown=e=>{if(e.key==='Enter')go()};waiting={ok,clear:()=>panel().textContent=''};
 if(head)panel().append(el('p',{className:'ask',textContent:head,dir:'auto'}));
 panel().append(el('div',{className:'row'},i,btn('ابعت',go,'primary')));i.focus();
})}
async function gameAI(m,task,ms=25000){
 const x=persona(m),system=`انت ${m.name} وبتلعب لعبة مع المستخدم وأصحابه. ${x?'شخصيتك: '+x.text.slice(0,500):''}\nرد بالمصري، وباللي مطلوب بس من غير مقدمات.`;
 const tries=[[m.provider,m.model],...Object.keys(P).filter(p=>key(p)&&pick(p)).map(p=>[p,pick(p)])];
 const signal=AbortSignal.timeout(ms);let first;
 for(const [p,model] of tries){
  if(!key(p)||!model||signal.aborted)continue;
  try{return (await call(p,model,system,task,signal,null,false,Math.max(ms,30000))).trim()}catch(e){first??=e}
 }
 note('p-'+m.id,`لعبة، ${m.name}: ${first?.message||'مفيش مفتاح'}`,true);return null;
}
function home(){
 screen('🎮 الألعاب');
 const grid=el('div',{className:'cards gcards'});
 let hueN=0;
 for(const [icon,name,info,fn] of [
  ['🕵️','بكاسة','واحد بره الكلمة',()=>setup('بكاسة',2,9,bakkasa)],
  ['🔤','آخر حرف','والوقت بيقل',()=>setup('آخر حرف',1,9,ps=>words(ps,false))],
  ['💣','قنبلة','متخليهاش تفرقع فيك',()=>setup('قنبلة',1,9,ps=>words(ps,true))],
  ['❌','إكس أو','ضد واحد منهم',()=>setup('إكس أو',1,1,xo)],
  ['🔴','أربعة في صف','صف أربعة قبله',()=>setup('أربعة في صف',1,1,four)],
  ['✊','حجر ورقة مقص','أول واحد يكسب 3',()=>setup('حجر ورقة مقص',1,1,rps)],
  ['🔢','خمن الرقم','من 1 لـ 100 بالدور',()=>setup('خمن الرقم',1,9,guess)],
  ['🧩','فوازير','انت ضد واحد منهم',()=>setup('فوازير',1,1,riddles)]
 ]){const b=el('button',{onclick:fn},el('div',{textContent:icon,className:'gicon'}),el('b',{textContent:name}),el('small',{textContent:info}));b.style.setProperty('--h',(hueN++*47+255)%360);b.style.animationDelay=hueN*.06+'s';grid.append(b)}
 stage().append(grid);
}
function openGames(){if(!S.contacts.length){alert('ضيف أعضاء من الإعدادات الأول');return}home()}
function setup(name,min,max,start){
 screen(name);stage().append(el('h3',{textContent:'مين هيلعب معاك؟'}));
  const boxes=S.contacts.map(m=>el('input',{type:max===1?'radio':'checkbox',name:'pl',value:m.id}));
 stage().append(el('div',{className:'picks'},...S.contacts.map((m,i)=>{const l=el('label',{className:'pick'},boxes[i],face(m.name),el('b',{textContent:m.name}));l.style.animationDelay=i*.06+'s';return l})));
 boxes.slice(0,Math.min(max,Math.max(min,3))).forEach((b,i)=>b.checked=max>1||i===0);
 panel().append(btn('يلا بينا 🚀',()=>{
  const ps=boxes.filter(b=>b.checked).map(b=>contact(b.value));
  if(ps.length<min){alert(`اختار ${min} على الأقل`);return}
  screen(name);playing=name;players([{name:'انت'},...ps]);start(ps);
 },'primary'));
}
const again=()=>{gameOver();panel().textContent='';panel().append(el('div',{className:'row'},btn('🎮 لعبة تانية',home,'primary')))};

/* بكاسة: واحد بره الكلمة */
const norm2=t=>t.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\u0621-\u064A ]/g,'').replace(/\s+/g,' ').trim();
const WORDS={
 '🍔 أكلات':['كشري','ملوخية','بيتزا','شاورما','محشي','فول','كنافة','بامية'],
 '🦁 حيوانات':['جمل','زرافة','قطة','تمساح','بطريق','قرد','حصان','دولفين'],
 '🎮 ألعاب':['ماينكرافت','ببجي','فيفا','روبلوكس','فورتنايت','ماريو','جاتا','سابواي سيرفرز'],
 '📺 مسلسلات':['الكبير أوي','راجل وست ستات','تامر وشوقية','رأفت الهجان','ليالي الحلمية','يتربى في عزو','لن أعيش في جلباب أبي','نيللي وشريهان'],
 '📍 أماكن':['مطار','مستشفى','مدرسة','سينما','بحر','مكتبة','ملعب','سوبر ماركت'],
 '🧰 حاجات':['موبايل','تلاجة','مروحة','نضارة','مفتاح','شمسية','مخدة','ساعة'],
 '👷 وظايف':['دكتور','طيار','طباخ','مدرس','سباك','حلاق','ظابط','مزارع'],
 '⚽ رياضة':['كورة قدم','سباحة','تنس','ملاكمة','كرة سلة','جري','كاراتيه','شطرنج']
};
// كل واحد يصوت على الفئة، والأغلبية تكسب
async function pickCategory(g,ai){
 const cats=Object.keys(WORDS),votes=new Map(),add=(c,who)=>{votes.set(c,[...(votes.get(c)||[]),who]);say(who,'أنا مع '+c);sfx('vote')};
 say('','🗂️ نتفق الأول: الكلمة هتكون عن إيه؟','sys');
 const mine=await choose('صوتك',cats);if(g!==gid)return;add(mine,'انت');
 for(const m of ai){
  status(m.name+' بيختار الفئة');
  const t=await gameAI(m,`بنختار فئة للعبة. المستخدم اختار "${mine}". الاختيارات: ${cats.join('، ')}. اكتب اسم فئة واحدة تعجبك بس.`,12000)||'';
  if(g!==gid)return;const c=cats.find(c=>t.includes(c.slice(c.indexOf(' ')+1)))||mine;await spot({a:m.name,title:`${m.name}: أنا مع ${c}`,ms:3000,sound:'vote'});if(g!==gid)return;add(c,m.name);
 }
 const top=Math.max(...[...votes.values()].map(v=>v.length)),win=rnd([...votes.keys()].filter(c=>votes.get(c).length===top));
 say('',`✅ اتفقنا: ${win}`,'secret');await spot({title:'✅ اتفقنا على',text:win,sound:'win'});return win;
}
async function bakkasa(ai){
 const g=gid,me={id:'me',name:'انت'},ps=[me,...ai];players(ps);
 const cat=await pickCategory(g,ai);if(g!==gid)return;
 const word=rnd(WORDS[cat]),out=rnd(ps),log=[];
 const rounds=+await choose('الأسئلة كام لفة؟',['1','2','3','4','5']);if(g!==gid)return;
 const yesNo=(await choose('نوع الإجابات؟',['إجابة حرة','صح أو غلط بس']))!=='إجابة حرة';if(g!==gid)return;
 const asked=[];
 const know=p=>p===out?`انت اللي بره: متعرفش الكلمة، بس تعرف إن الفئة "${cat}". حاول متتكشفش.`:`الكلمة السرية "${word}" (الفئة ${cat}). في واحد بس ميعرفهاش. ممنوع تقول الكلمة نفسها أو حاجة تفضحها أوي.`;
 const names=ps.map(p=>p===me?'المستخدم':p.name).join('، ');
 const nm=p=>p===me?'المستخدم':p.name;
 const prompt=(p,t)=>`${know(p)}\nاللاعيبة: ${names}.\nاللي اتقال:\n${log.join('\n')||'لسه مفيش'}\n\n${t}`;
 const hide=t=>t.split(word).join('***');
 say('',out===me?'🤫 انت اللي بره! متعرفش الكلمة. اتصرف':`🔑 كلمتك: ${word} (متقولهاش)`,'secret');
 await spot({title:out===me?'🤫 انت اللي بره!':'🔑 كلمتك السرية',text:out===me?'متعرفش الكلمة. اتصرف ومتتكشفش':word,ms:6000,sound:'reveal'});if(g!==gid)return;
 await choose('جاهز؟',['ابدأ']);if(g!==gid)return;
 const bag=q=>new Set(norm2(q).split(' ').filter(w=>w.length>1));
 const repeated=q=>asked.some(old=>{const x=bag(q),y=bag(old),same=[...x].filter(w=>y.has(w)).length;return norm2(q)===norm2(old)||same/(x.size+y.size-same||1)>.6});
 const SPARE=['بتشوفها في البيت؟','الناس كلها تعرفها؟','ممكن تمسكها بإيدك؟','بتحبها؟','ليها علاقة بالأكل؟','تلاقيها برا مصر؟','العيال الصغيرين يعرفوها؟','ممكن تشوفها كل يوم؟','غالية؟','قديمة ولا من زمن قريب؟','ليها صوت؟','لونها واحد؟','بتضحكك؟','ينفع تبقى هدية؟','محتاجة كهربا؟','أكبر من العربية؟','فيها ناس كتير؟','بتحتاجها وانت مسافر؟','ليها ريحة؟','ممكن تلاقيها في المدرسة؟','بتتحرك؟','مشهورة أكتر في رمضان؟','تتعمل في المطبخ؟','ليها أكتر من نوع؟'];
 async function newQuestion(a,b){
  for(let n=0;n<2;n++){
   const t=await gameAI(a,prompt(a,`دورك تسأل ${nm(b)} سؤال واحد قصير${yesNo?' إجابته صح أو غلط':''} عن الكلمة.\nممنوع تعيد أي سؤال من دول أو معناه: ${asked.join(' | ')||'مفيش'}\nاكتب السؤال بس.`));
   if(t&&!repeated(t))return hide(t);
  }
  return rnd(SPARE.filter(x=>!repeated(x)))||`إيه أول حاجة تيجي في بالك؟ (${asked.length})`;
 }
 async function turn(a,b,q){
  status(`${a.name} بيسأل ${b.name}`);
  const thinking=q||a===me?null:newQuestion(a,b);
  await spot({a:a.name,b:b.name,title:`${a.name} بيسأل ${b.name}`});if(g!==gid)return;
  if(!q&&a!==me)q=await thinking;
  if(a===me){let head=`اسأل ${b.name}`;do{q=await typeIn('اكتب سؤالك...',head);head='السؤال ده اتسأل قبل كده، اسأل حاجة تانية'}while(g===gid&&repeated(q))}
  else if(repeated(q))q=await newQuestion(a,b);
  if(g!==gid)return;
  if(a!==me){await spot({a:a.name,b:b.name,title:'السؤال',text:q,sound:'recv'});if(g!==gid)return}
  asked.push(q);say(`${a.name} ← ${b.name}`,q);
  const replying=b===me?null:gameAI(b,prompt(b,`${nm(a)} بيسألك: "${q}". ${yesNo?'رد بكلمة واحدة بس: صح أو غلط.':'جاوب في سطر واحد.'}`));
  let ans=b===me?(yesNo?await choose(`${a.name}: ${q}`,['صح ✅','غلط ❌']):await typeIn('إجابتك...',`${a.name}: ${q}`)):hide(await replying||'ممكن');
  if(yesNo&&b!==me)ans=/غلط|(^|\s)(لا|لأ|مش)(\s|$|[،.!])/.test(ans)?'غلط ❌':'صح ✅';
  if(g!==gid)return;
  if(b!==me){status(b.name+' بيرد');await sleep(600);await spot({a:b.name,title:`${b.name} بيرد`,text:ans,sound:'recv'});if(g!==gid)return}
  say(b.name,ans,b===me?'mine':'');log.push(`${nm(a)} سأل ${nm(b)}: ${q} | الإجابة: ${ans}`);
 }
 for(let r=1;r<=rounds;r++){
  say('',`🔁 اللفة ${r} من ${rounds}`,'sys');await spot({title:`🔁 اللفة ${r} من ${rounds}`});if(g!==gid)return;
  for(const a of mix(ps)){await turn(a,rnd(ps.filter(p=>p!==a)));if(g!==gid)return}
 }
 say('','🎯 دلوقتي كل واحد يختار مين يسأله','sys');
 for(const a of mix(ps)){
  let b,q;const others=ps.filter(p=>p!==a);
  if(a===me){const n=await choose('عاوز تسأل مين؟',others.map(p=>p.name));b=others.find(p=>p.name===n)}
  else{
   const t=await gameAI(a,prompt(a,`اختار لاعب واحد من (${others.map(nm).join('، ')}) شاكك فيه، واكتب في سطر: الاسم | السؤال`))||'';
   const [who='',ask2]=t.split('|');b=others.find(p=>who.includes(nm(p)))||rnd(others);q=ask2&&hide(ask2.trim());
  }
  if(g!==gid)return;await turn(a,b,q);if(g!==gid)return;
 }
 say('','🗳️ التصويت','sys');await spot({title:'🗳️ وقت التصويت!',text:'مين فينا بره؟',sound:'vote'});if(g!==gid)return;
 const votes=new Map(ps.map(p=>[p,0]));
 for(const a of ps){
  const others=ps.filter(p=>p!==a);let v;
  if(a===me){const n=await choose('شاكك في مين؟',others.map(p=>p.name));v=others.find(p=>p.name===n)}
  else{status(a.name+' بيصوت');const t=await gameAI(a,prompt(a,`صوت لواحد شاكك إنه بره من (${others.map(nm).join('، ')}). اكتب اسمه بس.`))||'';v=others.find(p=>t.includes(nm(p)))||rnd(others)}
  if(g!==gid)return;votes.set(v,votes.get(v)+1);await spot({a:a.name,b:v.name,title:`${a.name} صوت على ${v.name}`,ms:3000,sound:'vote'});if(g!==gid)return;say(a.name,'صوتي على '+v.name);
 }
 for(const [p,n] of votes){const bar=el('div',{className:'vbar'},el('span',{textContent:`${p.name}: ${n}`}));bar.style.setProperty('--w',n/ps.length*100+'%');stage().append(bar)}
 await sleep(1200);if(g!==gid)return;
 const top=Math.max(...votes.values()),leaders=ps.filter(p=>votes.get(p)===top),caught=leaders.length===1&&leaders[0]===out;
 say('',leaders.length>1?`تعادل بين ${leaders.map(p=>p.name).join(' و ')}، فمحدش اتمسك`:`الأغلبية شكت في ${leaders[0].name}`,'sys');
 await spot({title:'🥁 واللي كان بره هو...',ms:3000,sound:'reveal'});if(g!==gid)return;
 await spot({a:out.name,title:`${out.name} 👀`,ms:3500,sound:caught?'win':'lose'});if(g!==gid)return;
 say('',`اللي كان بره: ${out.name} 👀`,'secret');
 const options=mix([word,...mix(WORDS[cat].filter(w=>w!==word)).slice(0,5)]);
 let pickd;
 if(out===me)pickd=await choose('خمن: الكلمة كانت إيه؟',options);
 else{status(out.name+' بيخمن');const t=await gameAI(out,`انت كنت بره الكلمة. دي الأسئلة اللي اتقالت:\n${log.join('\n')}\nخمن الكلمة من دول: ${options.join('، ')}. اكتب الكلمة بس.`)||'';pickd=options.find(w=>t.includes(w))||rnd(options)}
 if(g!==gid)return;
 await spot({a:out.name,title:'تخميني...',text:pickd,sound:'turn'});if(g!==gid)return;
 say(out.name,'تخميني: '+pickd);
 (!caught?[out]:pickd===word?[]:ps.filter(x=>x!==out)).forEach(x=>score(x.name));
 say('',`الكلمة كانت "${word}". ${pickd===word?out.name+' خمن صح! 🎉':'تخمين غلط ❌'}`,'secret');
 say('',!caught?`🏆 ${out.name} كسب لأنه متمسكش`:pickd===word?`🤝 اتمسك بس خمن الكلمة`:'🏆 الباقيين كسبوا','sys');
 status('خلصت');if(!caught||pickd!==word){party();sfx('win')}else sfx('lose');again();
}

/* آخر حرف + قنبلة */
const norm=w=>w.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/[^\u0621-\u064A]/g,'');
function endings(w,n){const x=norm(w).replace(/ء$/,''),head=x.slice(0,-1).slice(-(n-1)||x.length);
 return (x.endsWith('ة')?['ه','ت']:[x.slice(-1)]).map(c=>n===1?c:head+c)}
async function words(ai,bomb){
 const g=gid;players([{name:'انت'},...ai]);
 let alive=[{id:'me',name:'انت'},...ai],used=[],prev='',i=0,count=0,need=1,seconds=20,dead=false;
 const cat=bomb?rnd(['حيوانات','أكلات','بلاد','حاجات في البيت','أسامي']):'';
 say('',bomb?`💣 الفئة: ${cat}. كل واحد يقول حاجة منها ويرمي القنبلة`:'🔤 كل كلمة تبدأ بآخر حرف من اللي قبلها. أي كلمة غلط أو متكررة أو الوقت يخلص = تطلع','sys');
 await choose('جاهز؟',['ابدأ']);if(g!==gid)return;
 let fuse=null;
 if(bomb){fuse=new Promise(ok=>timers.push(setTimeout(()=>{dead=true;ok(null);if(waiting){waiting.clear();waiting.ok(null);waiting=null}},45000+Math.random()*45000)))}
 while(alive.length>1&&!dead){
  const p=alive[i%alive.length],starts=prev&&!bomb?endings(prev,need):[];
  const rule=bomb?`قول حاجة من "${cat}"`:starts.length?`كلمة تبدأ بـ "${starts.join('" أو "')}"`:'قول أي كلمة';
  let left=seconds;status(`دور ${p.name}: ${rule}${bomb?' 💣':' ⏱️ '+left}`);
  let tick;const clock=bomb?fuse:new Promise(ok=>{const step=()=>{if(g!==gid)return;status(`دور ${p.name}: ${rule} ⏱️ ${--left}`);if(left<=5&&left>0)sfx('tick');if(left<=0){if(p.id==='me'&&waiting){waiting.clear();waiting=null}ok(null)}else timers.push(tick=setTimeout(step,1000))};timers.push(tick=setTimeout(step,1000))});
  const answer=p.id==='me'?typeIn('كلمتك...'):(async()=>{await sleep(3000);return gameAI(p,`لعبة كلمات. ${rule}. ممنوع الكلمات دي: ${used.join('، ')||'مفيش'}. رد بكلمة عربية واحدة حقيقية بس.`,bomb?15000:seconds*1000)})();
  const raw=await Promise.race([answer,clock]);clearTimeout(tick);
  if(g!==gid)return;if(dead)break;
  const w=(raw||'').trim().replace(/[.!؟،"«»*]+/g,'').trim(),n=norm(w);
  let bad=!raw?(p.id==='me'?'الوقت خلص':'مردش (لو مشكلة مفتاح هتلاقيها في الأخطاء)'):n.length<2||(!bomb&&w.split(/\s+/).length>1)?'مش كلمة واحدة':used.map(norm).includes(n)?'الكلمة اتقالت قبل كده':starts.length&&!starts.some(s=>n.startsWith(s))?'حرف غلط':'';
  if(w){say(p.name,w,p.id==='me'?'mine':'');sfx(p.id==='me'?'send':'recv')}
  if(bad&&bomb){say('',`${bad}، جرب تاني`,'sys');continue}
  if(bad){
   say('',`❌ ${p.name} طلع: ${bad}`,'secret');[...$('gPlayers').children].find(d=>d.dataset.name===p.name)?.classList.add('out');beep(false);stage().classList.remove('shake');void stage().offsetWidth;stage().classList.add('shake');sfx('lose');alive.splice(i%alive.length,1);i%=alive.length||1;
   if(p.id==='me'&&alive.length>1)say('','انت طلعت، اتفرج على الباقيين','sys');
   need=1;count=0;seconds=20;continue;
  }
  used.push(w);prev=w;i=(i+1)%alive.length;count++;
  if(!bomb){
   seconds=Math.max(7,seconds-1);
   if(need===1&&count>=15){need=2;say('','🔥 اللعبة طولت: دلوقتي بآخر حرفين','sys')}
  }
 }
 if(g!==gid)return;panel().textContent='';
 if(bomb){sfx('boom');$('arcade').classList.add('shake');setTimeout(()=>$('arcade').classList.remove('shake'),700);say('',`💥 بوم! فرقعت في ${alive[i%alive.length].name}`,'secret');status('خلصت')}
 else{score(alive[0].name);say('',`🏆 ${alive[0].name} كسب`,'secret');status('خلصت')}
 beep(true);again();
}

/* إكس أو */
const winner=b=>[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].map(([x,y,z])=>b[x]&&b[x]===b[y]&&b[x]===b[z]?b[x]:'').find(Boolean)||'';
function xo([m]){
 const g=gid,board=Array(9).fill('');let over=false,thinking=false;
 const grid=el('div',{id:'board'});stage().append(grid);
 const draw=t=>{status(t);grid.textContent='';board.forEach((v,i)=>grid.append(el('button',{textContent:v==='X'?'❌':v==='O'?'⭕':'',ariaLabel:'خانة '+(i+1),onclick:()=>move(i)})))};
 const finish=()=>{const w=winner(board);if(!w&&board.includes(''))return false;over=true;gameOver();if(w)score(w==='X'?'انت':m.name);draw(w==='X'?'🎉 كسبت!':w==='O'?`${m.name} كسب 😎`:'تعادل 🤝');beep(true);panel().textContent='';panel().append(el('div',{className:'row'},btn('العب تاني',()=>{screen('إكس أو');xo([m])},'primary'),btn('🎮 لعبة تانية',home)));return true};
 async function move(i){
  if(over||thinking||board[i])return;board[i]='X';if(finish())return;
  sfx('send');thinking=true;draw(m.name+' بيفكر...');await sleep(1500);if(g!==gid)return;
  const free=board.map((v,i)=>v?0:i+1).filter(Boolean);
  const t=await gameAI(m,`إكس أو، انت O. اللوحة (الأرقام خانات فاضية): ${board.map((v,i)=>v||i+1).join(' ')}، كل 3 أرقام صف. رد برقم خانة من (${free.join(', ')}) وبعده تعليق قصير.`)||'';
  if(g!==gid)return;
  board[(free.find(x=>x===+t.match(/\d/)?.[0])??rnd(free))-1]='O';thinking=false;
  if(!finish())draw(`${m.name}: ${t.replace(/^[\s\S]*?\d[\s.\-:،]*/,'').slice(0,100)||'دورك'}`);
 }
 draw('انت ❌، ابدأ');
}

/* أربعة في صف (من غير طلبات API) */
function fourWin(b,p){for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]])if([0,1,2,3].every(k=>b[r+dr*k]?.[c+dc*k]===p))return true;return false}
function four([m]){
 const g=gid,b=Array.from({length:6},()=>Array(7).fill(0));let over=false,busyAI=false;
 const grid=el('div',{id:'four'});stage().append(grid);
 const row=c=>{for(let r=5;r>=0;r--)if(!b[r][c])return r;return -1};
 const draw=t=>{status(t);grid.textContent='';b.forEach(line=>line.forEach((v,c)=>grid.append(el('button',{textContent:v===1?'🔴':v===2?'🟡':'',ariaLabel:'عمود '+(c+1),onclick:()=>move(c)}))))};
 const wins=(c,p)=>{const r=row(c);if(r<0)return false;b[r][c]=p;const w=fourWin(b,p);b[r][c]=0;return w};
 const end=p=>{if(!fourWin(b,p)&&b[0].includes(0))return false;over=true;if(fourWin(b,p))score(p===1?'انت':m.name);draw(fourWin(b,p)?(p===1?'🎉 كسبت!':m.name+' كسب 😎'):'تعادل 🤝');beep(true);again();return true};
 async function move(c){
  if(over||busyAI||row(c)<0)return;b[row(c)][c]=1;if(end(1))return;
  sfx('send');busyAI=true;draw(m.name+' بيفكر...');await sleep(1800);if(g!==gid)return;
  const free=[0,1,2,3,4,5,6].filter(c=>row(c)>=0);
  const safe=free.filter(c=>{const r=row(c);b[r][c]=2;const bad=wins(c,1);b[r][c]=0;return !bad});
  const x=free.find(c=>wins(c,2))??free.find(c=>wins(c,1))??rnd([...(safe.length?safe:free)].sort((a,z)=>Math.abs(a-3)-Math.abs(z-3)).slice(0,3));
  b[row(x)][x]=2;busyAI=false;if(!end(2))draw('دورك 🔴');
 }
 draw('انت 🔴، دوس على أي عمود');
}

async function rps([m]){
 const g=gid,o=['✊ حجر','✋ ورقة','✌️ مقص'];let a=0,b=0;
 while(a<3&&b<3){
  status(`انت ${a} : ${b} ${m.name}`);
  const x=o.indexOf(await choose('اختار',o));if(g!==gid)return;
  const y=Math.floor(Math.random()*3),d=(x-y+3)%3;if(d===1)a++;if(d===2)b++;
  say('',`انت ${o[x]} | ${m.name} ${o[y]} ← ${d===0?'تعادل':d===1?'نقطة ليك':'نقطة ليه'}`);
 }
 status(`انت ${a} : ${b} ${m.name}`);say('',a>b?'🏆 كسبت':`🏆 ${m.name} كسب`,'secret');score(a>b?'انت':m.name);beep(true);if(a>b)party();again();
}

async function guess(ai){
 const g=gid,ps=[{id:'me',name:'انت'},...ai],n=1+Math.floor(Math.random()*100);let lo=1,hi=100;
 say('','🔢 أنا مخبي رقم من 1 لـ 100. كل واحد يخمن بالدور','sys');
 for(let i=0;;i++){
  const p=ps[i%ps.length];status(`دور ${p.name} (بين ${lo} و ${hi})`);let x;
  if(p.id==='me'){x=Math.round(+(await typeIn('رقمك...')));if(g!==gid)return;if(!(x>=1&&x<=100)){i--;continue}}
  else{await sleep(3000);if(g!==gid)return;const mid=Math.floor((lo+hi)/2),sp=Math.floor((hi-lo)/4);x=Math.min(hi,Math.max(lo,mid+Math.floor(Math.random()*(2*sp+1))-sp))}
  if(x===n){score(p.name);say(p.name,x+' ✅','secret');say('',`🏆 ${p.name} كسب`,'sys');break}
  say(p.name,`${x} (${x<n?'أكبر ⬆️':'أصغر ⬇️'})`,p.id==='me'?'mine':'');if(x<n)lo=Math.max(lo,x+1);else hi=Math.min(hi,x-1);
 }
 status('خلصت');beep(true);again();
}

async function riddles([m]){
 const g=gid;let a=0,b=0,asked=[];
 for(let r=1;r<=5;r++){
  status(`سؤال ${r}/5 | انت ${a} : ${b} ${m.name}`);panel().textContent='';
  let q;try{q=JSON.parse((await gameAI(m,`اعمل فزورة أو سؤال معلومات عامة سهل وأكيد، غير دول: ${asked.join(' / ')||'مفيش'}. رد JSON بس: {"q":"السؤال","o":["اختيار","اختيار","اختيار","اختيار"],"a":رقم الإجابة الصح من 0}`)||'').match(/\{[\s\S]*\}/)[0])}catch{}
  if(g!==gid)return;
  if(!q?.o?.[q.a]){say('','معرفتش أجيب سؤال (شوف الأخطاء)','sys');break}
  asked.push(q.q);say('','🧩 '+q.q,'sys');
  const mine=await choose('إجابتك',q.o);if(g!==gid)return;
  const t=await gameAI(m,`${q.q}\nالاختيارات: ${q.o.join('، ')}\nاكتب الإجابة بس.`)||'';if(g!==gid)return;
  const his=q.o.find(o=>t.includes(o));
  if(mine===q.o[q.a])a++;if(his===q.o[q.a])b++;
  say('',`الصح: ${q.o[q.a]} | انت: ${mine} | ${m.name}: ${his||'معرفش'}`);await sleep(1200);if(g!==gid)return;
 }
 status(`النتيجة: انت ${a} : ${b} ${m.name}`);if(a!==b)score(a>b?'انت':m.name);say('',a>b?'🏆 كسبت':a<b?`🏆 ${m.name} كسب`:'🤝 تعادل','secret');again();
}
$('gHome').onclick=home;
$('gClose').onclick=()=>{screen('');$('arcade').hidden=true};
$('gamesBtn').onclick=$('gamesTop').onclick=openGames;

$('helpBtn').onclick=()=>$('helpDlg').showModal();
$('errBtn').onclick=$('headErr').onclick=openErrors;
$('errClear').onclick=()=>{errlog=[];ls.set('errors',errlog);errBadge();$('errDlg').close()};
$('headMem').onclick=()=>$('memBtn').click();
errBadge();
