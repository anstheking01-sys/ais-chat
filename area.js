/* ===== صياد الأرض: قص مساحات من الملعب واهرب من الكور ===== */
// أرقام الشلة: كل واحد ليه رقم تحاول تكسره
function areaRivals(){
 S.areaRivals??={};
 S.contacts.forEach((m,i)=>S.areaRivals[m.id]??=300+i*450+Math.floor(Math.random()*150));
 return S.contacts.map(m=>({m,p:S.areaRivals[m.id]})).sort((a,b)=>a.p-b.p);
}
const AREA_MAPS=[
 ['الملعب المفتوح',()=>false],
 ['الجزيرة',(x,y,W,H)=>Math.abs(x-W/2)<W/8&&Math.abs(y-H/2)<H/10],
 ['السنان',(x,y,W,H)=>(Math.abs(y-H/3)<1.5&&x<W*.35)||(Math.abs(y-H*2/3)<1.5&&x>W*.65)],
 ['الأربع قلاع',(x,y,W,H)=>[.28,.72].some(a=>Math.abs(x-W*a)<2.5)&&[.3,.7].some(b=>Math.abs(y-H*b)<2.5)]
];
function areaGame(){
 const g=screen('صياد الأرض');stage().dataset.top=1;
 const cv=el('canvas',{className:'area'}),hud=el('div',{className:'ahud'});stage().append(hud,cv);
 const W=Math.max(26,Math.min(60,Math.floor((stage().clientWidth-24)/10)));
 let H,grid,me,balls,crawlers,item=null,itemIn=90,frozen=0,fast=0,level=1,lives=3,points=0,free,done=0,wait=12,paused=false,over=false,last=0,acc=0;
 const ctx=cv.getContext('2d'),C=10,PAD=14,rivals=areaRivals(),beaten=new Set();
 const emptyCell=()=>{for(let n=0;n<300;n++){const x=3+Math.floor(Math.random()*(W-6)),y=3+Math.floor(Math.random()*(H-6));if(grid[y][x]===0&&y>H/4)return [x,y]}return [W>>1,H>>1]};
 const inside=(x,y)=>x>=0&&y>=0&&x<W&&y<H,at=(x,y)=>inside(x,y)?grid[y][x]:-1;
 function place(){me={x:W>>1,y:0,dx:0,dy:0,drawing:false};crawlers=Array.from({length:1+((level-1)>>1)},(_,i)=>({x:Math.floor(W*(i+1)/(2+((level-1)>>1))),y:H-1,vx:i%2?-1:1,vy:-1,t:0}))}
 function start(){
  const [mapName,wall]=AREA_MAPS[(level-1)%AREA_MAPS.length];
  grid=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x<2||y<2||x>=W-2||y>=H-2||wall(x,y,W,H)?1:0));
  free=grid.flat().filter(v=>!v).length;done=0;item=null;itemIn=90;frozen=fast=0;place();
  balls=Array.from({length:Math.min(9,level+1)},(_,i)=>{const [x,y]=emptyCell();return {x,y,vx:rnd([1,-1]),vy:rnd([1,-1]),t:0,hunter:level>=3&&i===0,n:0}});
  wait=14;info();status(`مرحلة ${level}: ${mapName}`);
 }
 function info(){
  const next=rivals.find(r=>r.p>=points);
  hud.textContent=`مرحلة ${level} · ${'❤️'.repeat(lives)} · ${Math.floor(done*100/free)}٪ من 75٪ · ${points} نقطة`+(next?` · 🎯 ${next.m.name} ${next.p}`:' · 👑 كسرت أرقامهم كلهم');
 }
 async function challenge(){
  for(const r of rivals)if(points>r.p&&!beaten.has(r.m.id)){
   beaten.add(r.m.id);party();status(`🏁 كسرت رقم ${r.m.name}!`);
   const t=await gameAI(r.m,`المستخدم كسر رقمك (${r.p}) في لعبة "صياد الأرض". رد بسطر واحد: استفزه بهزار وقوله إنك هترجعها.`,9000);
   if(g===gid&&!over)status(`${r.m.name}: ${t||'ماشي، المرة دي بس 😤'}`);
  }
 }
 function take(){
  if(!item)return;const t=item.type;item=null;itemIn=110;sfx('reveal');
  if(t==='❄️'){frozen=66;status('❄️ الأعداء اتجمدوا')}else if(t==='⚡'){fast=80;status('⚡ بقيت أسرع')}else{lives=Math.min(5,lives+1);status('❤️ قلب زيادة')}
  info();
 }
 function die(){
  lives--;fast=frozen=0;sfx('vote');for(const r of grid)for(let x=0;x<W;x++)if(r[x]===2)r[x]=0;
  place();wait=15;info();cv.classList.remove('shake');void cv.offsetWidth;cv.classList.add('shake');
  if(lives<=0)finish();
 }
 function capture(){
  const seen=new Set(),stack=balls.map(b=>[b.x,b.y]);
  while(stack.length){const [x,y]=stack.pop(),k=y*W+x;if(seen.has(k)||at(x,y)!==0)continue;seen.add(k);stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
  let got=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x]===2||grid[y][x]===0&&!seen.has(y*W+x)){grid[y][x]=1;got++}
  done+=got;points+=got;sfx('open');if(item&&grid[item.y][item.x]===1)take();info();challenge();
  if(done/free>=.75){level++;lives=Math.min(5,lives+1);points+=200;score('انت');party();start();challenge()}
 }
 function move(){
  if(!me.dx&&!me.dy)return;
  const x=me.x+me.dx,y=me.y+me.dy,v=at(x,y);
  if(v<0){me.dx=me.dy=0;return}
  if(v===2)return die();
  me.x=x;me.y=y;
  if(item&&item.x===x&&item.y===y)take();
  if(v===0){grid[y][x]=2;me.drawing=true}
  else if(me.drawing){me.drawing=false;me.dx=me.dy=0;capture()}
 }
 // الحركة بالورب: اللي بيتحرك بيرتد من أي خانة مش بتاعته
 function bounce(o,solid){
  const hx=solid(o.x+o.vx,o.y),hy=solid(o.x,o.y+o.vy);
  if(hx)o.vx=-o.vx;if(hy)o.vy=-o.vy;
  if(!hx&&!hy&&solid(o.x+o.vx,o.y+o.vy)){o.vx=-o.vx;o.vy=-o.vy}
  if(!solid(o.x+o.vx,o.y+o.vy)){o.x+=o.vx;o.y+=o.vy}
 }
 function tick(){
  if(wait>0){wait--;return}
  const lost=lives;
  for(let n=fast>0?2:1;n>0;n--){move();if(lives!==lost||over||wait>0)return}
  if(fast>0)fast--;
  if(item){if(--item.ttl<=0){item=null;itemIn=80}}
  else if(--itemIn<=0){const [x,y]=emptyCell();item={x,y,type:rnd(['❄️','❄️','⚡','⚡','❤️']),ttl:110}}
  if(frozen>0){frozen--;return}
  for(const b of balls){b.t+=Math.min(.95,.5+level*.06)*(b.hunter?.8:1);if(b.t<1)continue;b.t--;
   if(b.hunter&&++b.n%10===0){b.vx=Math.sign(me.x-b.x)||b.vx;b.vy=Math.sign(me.y-b.y)||b.vy}
   if(at(b.x+b.vx,b.y+b.vy)===2||at(b.x+b.vx,b.y)===2||at(b.x,b.y+b.vy)===2)return die();
   bounce(b,(x,y)=>at(x,y)!==0)}
  for(const c of crawlers){c.t+=Math.min(.8,.3+level*.05);if(c.t>=1){c.t--;bounce(c,(x,y)=>at(x,y)!==1)}
   if(Math.abs(c.x-me.x)<=1&&Math.abs(c.y-me.y)<=1&&!me.drawing)return die()}
 }
 // منظر مجسم: الصفوف البعيدة أصغر، والأرض ليها سُمك
 function pt(x,y){const t=y/H,s=.76+.24*t;return [W*C/2+(x-W/2)*C*s,PAD+H*C*(.76*t+.12*t*t),s]}
 function quad(a,b,c,d,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill()}
 function ball(x,y,color,icon){
  const [px,py,s]=pt(x+.5,y+.5),r=6*s,lift=9*s;
  ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(px+2,py,r,r*.5,0,0,7);ctx.fill();
  const gr=ctx.createRadialGradient(px-r/3,py-lift-r/3,1,px,py-lift,r);gr.addColorStop(0,'#fff');gr.addColorStop(.35,color);gr.addColorStop(1,'#000');
  ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fillStyle=gr;ctx.beginPath();ctx.arc(px,py-lift,r,0,7);ctx.fill();ctx.shadowBlur=0;
  if(icon){ctx.font=`${13*s}px sans-serif`;ctx.textAlign='center';ctx.fillText(icon,px,py-lift-r-2)}
 }
 function draw(){
  ctx.clearRect(0,0,cv.width,cv.height);
  quad(pt(0,0),pt(W,0),pt(W,H),pt(0,H),'#080c22');
  const hue=170+level*47;
  for(let y=0;y<H;y++){
   for(let x=0;x<W;x++){const v=grid[y][x];if(!v){if((x+y)%6===0)quad(pt(x+.4,y+.4),pt(x+.6,y+.4),pt(x+.6,y+.6),pt(x+.4,y+.6),'#ffffff14');continue}
    const h=v===2?3:6,up=p=>[p[0],p[1]-h],a=pt(x,y),b=pt(x+1,y),c=pt(x+1,y+1),d=pt(x,y+1);
    quad(up(d),up(c),c,d,v===2?'#b07d18':`hsl(${hue+y},55%,20%)`);
    quad(up(a),up(b),up(c),up(d),v===2?'#ffd166':`hsl(${hue+y},60%,${(x+y)%2?38:42}%)`);
   }
   for(const b of balls)if(b.y===y)ball(b.x,b.y,frozen?'#9fdcff':b.hunter?'#ff9f1c':'#ff4d6d');
   for(const c of crawlers)if(c.y===y)ball(c.x,c.y,frozen?'#9fdcff':'#b266ff');
   if(item&&item.y===y){const [px,py,s]=pt(item.x+.5,item.y+.5);ctx.font=`${20*s}px sans-serif`;ctx.textAlign='center';ctx.fillText(item.type,px,py-4+Math.sin(last/200)*3)}
   if(me.y===y)ball(me.x,me.y,fast?'#ffe066':'#4cc9f0','🛸');
  }
  if(paused){ctx.fillStyle='#000a';ctx.fillRect(0,0,cv.width,cv.height);ctx.fillStyle='#fff';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('⏸️ متوقفة',cv.width/2,cv.height/2)}
 }
 function steer(dx,dy){
  if(over)return;paused=false;
  if(me.drawing&&dx===-me.dx&&dy===-me.dy)return;
  me.dx=dx;me.dy=dy;
 }
 const DIRS={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
 const onKey=e=>{const d=DIRS[e.code];if(d&&!$('arcade').hidden){e.preventDefault();steer(...d)}};
 addEventListener('keydown',onKey);
 let from=null;
 cv.onpointerdown=e=>{from=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!from)return;const x=e.clientX-from[0],y=e.clientY-from[1];if(Math.max(Math.abs(x),Math.abs(y))<14)return;
  steer(...(Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]));from=[e.clientX,e.clientY]};
 cv.onpointerup=cv.onpointercancel=()=>from=null;
 const arrow=(t,d,c)=>el('button',{textContent:t,className:c,onpointerdown:e=>{e.preventDefault();steer(...d)}});
 panel().append(el('div',{className:'dpad'},arrow('▲',[0,-1],'u'),arrow('◀',[-1,0],'l'),el('button',{textContent:'⏸️',className:'p',onclick:()=>paused=!paused}),arrow('▶',[1,0],'r'),arrow('▼',[0,1],'d')));
 H=Math.max(26,Math.min(64,Math.floor((stage().clientHeight-90)/8.8)));
 cv.width=W*C;cv.height=Math.ceil(H*C*.88)+PAD+4;
 async function finish(){
  over=true;removeEventListener('keydown',onKey);
  S.areaBest=Math.max(S.areaBest||0,points);gameOver(`وصلت مرحلة ${level} بـ${points} نقطة`);save();draw();
  stage().dataset.top='';delete stage().dataset.top;
  say('',`خلصت! ${points} نقطة · أعلى رقم ليك: ${S.areaBest}`,'sys');
  const table=[...rivals.map(r=>[r.m.name,r.p]),['انت ⭐',S.areaBest]].sort((a,b)=>b[1]-a[1]);
  stage().append(el('div',{className:'card'},el('b',{textContent:'🏁 أرقام الشلة'}),...table.map(([n,v],i)=>el('div',{textContent:`${['🥇','🥈','🥉'][i]||i+1} ${n}: ${v}`}))));
  panel().textContent='';panel().append(el('div',{className:'row'},btn('🔁 تاني',areaGame,'primary'),btn('🎮 لعبة تانية',home)));
  const m=S.contacts.length&&rnd(S.contacts);if(!m)return;
  const t=await gameAI(m,`المستخدم لسه خسران في لعبة "صياد الأرض" (بيقص مساحات ويهرب من كور). وصل مرحلة ${level} وجاب ${points} نقطة. علق بسطر واحد هزار خفيف.`,12000);
  if(t&&g===gid)say(m.name,t);
 }
 function loop(now){
  if(g!==gid||over){removeEventListener('keydown',onKey);return}
  acc+=Math.min(200,now-(last||now));last=now;
  if($('arcade').hidden||document.hidden)paused=true;
  while(acc>=75){acc-=75;if(!paused&&!over)tick()}
  if(!over)draw();requestAnimationFrame(loop);
 }
 playing='صياد الأرض';
 start();requestAnimationFrame(loop);
}
