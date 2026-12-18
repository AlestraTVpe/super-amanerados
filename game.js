'use strict';
const $=id=>document.getElementById(id),canvas=$('arena'),ctx=canvas.getContext('2d'),W=1280,H=720,FLOOR=584,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const roster=[
 {id:'alestra',name:'Alestra',color:'#da394e',dark:'#652139',skin:'#d99463',style:'Equilibrado',speed:4.8,power:10,hp:105,special:'Bomba de carnaval',super:'Carnaval explosivo',arena:'Australia · Sydney',desc:'Lanza bombas de confeti; su súper abre una ráfaga festiva de proyectiles.'},
 {id:'peluca',name:'Peluca',color:'#e8a732',dark:'#6d3427',skin:'#c68553',style:'Agresivo',speed:5.7,power:9,hp:100,special:'Pipa voladora',super:'Pipazo del caos',arena:'New Jersey · Atlantic City',desc:'Enciende una pipa caricaturesca y la lanza; su súper desata una lluvia de pipas.'},
 {id:'olivares',name:'Olivares',color:'#4f83db',dark:'#203a72',skin:'#d98d62',style:'Alcance',speed:5,power:10,hp:100,special:'Billetazo',super:'Lluvia de dinero',arena:'España · Madrid',desc:'Ataca con billetes; su súper desata una tormenta de dinero.'},
 {id:'julio',name:'Julio G',color:'#e6ad60',dark:'#78512d',skin:'#cf925e',style:'Proyectiles',speed:4.5,power:11,hp:105,special:'Lluvia de Tamales',super:'Embestida del toro',arena:'Perú · Machu Picchu',desc:'Lanza tamales. Su súper lo transforma con cuernos y aura y carga contra el rival.'},
 {id:'arturito',name:'Arturito',color:'#9b88e9',dark:'#392b60',skin:'#dca482',style:'Resistencia',speed:4.1,power:13,hp:115,special:'Escupitajo',super:'Carcajada explosiva',arena:'Alaska · Aurora boreal',desc:'Se ríe y escupe; su súper lanza una ráfaga de saliva caricaturesca.'},
 {id:'cricri',name:'Cri-Cri',color:'#d5dae2',dark:'#3f475b',skin:'#c79a75',style:'Técnico',speed:5.4,power:10,hp:100,special:'Guiño explosivo',super:'Lluvia de balones de gas',arena:'China · Gran Muralla',desc:'Guiña el ojo y lanza pequeños balones de gas de fantasía.'},
 {id:'giani',name:'Gianni',color:'#34bdcb',dark:'#204956',skin:'#d9a47b',style:'Velocidad',speed:5.9,power:9,hp:100,special:'Beso volador',super:'Tormenta de corazones',arena:'Italia · Roma',desc:'Envía besos y corazones; su súper lanza una lluvia de amor.'},
 {id:'diego',name:'Diego D',color:'#a68de8',dark:'#312c48',skin:'#c49375',style:'Táctico',speed:4.6,power:12,hp:110,special:'Ataque de lechuzas',super:'La noche de las sombras',arena:'Rusia · Moscú',desc:'Convoca lechuzas y una bandada espectral con su súper.'},
 {id:'gufy',name:'GUFY',color:'#875c46',dark:'#31282e',skin:'#55443e',style:'Jefe',desc:'Se pone gafas de sol y lanza bananas; su súper desata una ráfaga tropical.',speed:3.9,power:15,hp:145,special:'Banana voladora',super:'Gorila con flow',arena:'China · Desafío de GUFY',boss:true},
 {id:'mariscal',name:'EL MARISCAL',color:'#df4537',dark:'#8a231f',skin:'#d6a07a',style:'Jefe final',desc:'Lanza la palabra SALSEO; su súper arroja varias ondas gigantes de texto.',speed:5,power:16,hp:165,special:'Salseo',super:'¡SALSEO TOTAL!',arena:'New Jersey · Puerto del Mariscal',boss:true}
];
const images={};for(const c of roster){const img=new Image();img.src=''+c.id+'.webp';images[c.id]=img;}
const championImages={};for(const {id} of roster.slice(0,8)){const im=new Image();im.src='champion-'+id+'.webp';championImages[id]=im}
const superImages={};for(const {id} of roster){const im=new Image();im.src='super-'+id+'.webp';superImages[id]=im}
const poses={};for(const {id} of roster){const img=new Image();img.src='poses-'+id+'.webp';poses[id]=img}
const spriteImages={},stageImages={};for(const c of roster){const im=new Image();im.src='sprite-'+c.id+'.webp';spriteImages[c.id]=im}
for(const id of ['alestra','peluca','olivares','julio','arturito','cricri','giani','diego']){const im=new Image();im.src='stage-'+id+'.webp';stageImages[id]=im}
const laughVoice=new Audio('laugh.ogg');laughVoice.volume=.65;const fightVoice=new Audio('fight.ogg');fightVoice.volume=.95;const music=new Audio('theme.ogg');music.loop=true;music.volume=.26;
let round=1,roundWins=[0,0],bracket=[],bracketRound=0,pickups=[],pickupTimer=9;
const POWERUPS=[{name:'VIDA',glyph:'+',color:'#44df86',effect:f=>f.hp=Math.min(f.max,f.hp+f.max*.2)},{name:'FURIA',glyph:'!',color:'#ff9a32',effect:f=>f.fury=8},{name:'ESCUDO',glyph:'◆',color:'#5ac5ff',effect:f=>f.shield=5},{name:'SÚPER',glyph:'★',color:'#ffda50',effect:f=>f.energy=Math.min(100,f.energy+50)},{name:'VELOCIDAD',glyph:'»',color:'#bd8cff',effect:f=>f.haste=8}];
function setMusic(){if(!muted&&phase!=='menu'&&phase!=='pause'&&phase!=='result')music.play().catch(()=>{});else music.pause()}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function currentStage(){return mode==='quick'&&$('stage').value&&$('stage').value!=='auto'?$('stage').value:enemy.c.id}function stageLabel(){return roster.find(c=>c.id===currentStage())?.arena||enemy.c.arena}function roundName(){return mode==='quick'?'COMBATE RÁPIDO':['CUARTOS DE FINAL','SEMIFINAL','FINAL DEL TORNEO','JEFE SECRETO','JEFE FINAL'][match]||''}
function drawBracket(){
 const el=$('bracket');el.hidden=mode!=='arcade';if(el.hidden)return;
 el.replaceChildren();for(let i=0;i<bracket.length;i++){const group=document.createElement('div');group.className='bracket-col';const label=document.createElement('h3');label.textContent=['CUARTOS','SEMIFINAL','FINAL','CAMPEÓN'][i];group.append(label);for(const pair of bracket[i]){const row=document.createElement('div');row.className='bracket-pair';for(const c of pair){const entry=document.createElement('span');entry.textContent=c?.name||'—';if(c===roster[chosen])entry.className='you';row.append(entry)}group.append(row)}el.append(group)}
}
function initBracket(){const rivals=shuffle(roster.slice(0,8).filter((_,i)=>i!==chosen));bracket=[[[roster[chosen],rivals[0]],[rivals[1],rivals[2]],[rivals[3],rivals[4]],[rivals[5],rivals[6]]]];order=[rivals[0]];drawBracket()}
function advanceBracket(){if(match<3){const pairs=bracket[match];const winners=pairs.map((pair,i)=>i===0?roster[chosen]:pair[Math.random()<.5?0:1]);if(winners.length===1){bracket.push([[winners[0]]]);order.push(roster[8],roster[9]);}else{const next=[];for(let i=0;i<winners.length;i+=2)next.push(winners.slice(i,i+2));bracket.push(next);order.push(next[0][1]);}drawBracket()}}
let cinematic=null,voicePlayed=false;let demo=false;let chosen=0,phase='menu',difficulty='normal',mode='arcade',order=[],match=0,player,enemy,clock=120,ready=0,elapsed=0,aiThink=0,aiIntent={},effects=[],shots=[],shake=0,last=0,acc=0,muted=false,audio=null,pausedFrom='fight',nextAction=null,score=0;
const keys=new Set(),pressed=new Set(),padHeld=new Set(),padPressed=new Set();
const PAD_DEFAULT={j:2,k:0,l:3,u:1,w:5,s:4,pause:9,back:8};
let padMap={...PAD_DEFAULT},padIndex=null,padPrevious=new Set(),padConfigured=null,padStatus='',padMenuPrevious=new Set(),championStart=0;
function setPadStatus(t){if(t!==padStatus){padStatus=t;$('padStatus').textContent=t}}
function pollPad(){
 let list=[];try{list=Array.from(typeof navigator!=='undefined'&&navigator.getGamepads?navigator.getGamepads():[]).filter(p=>p&&p.connected)}catch{}
 let gp=list.find(p=>p.index===padIndex)||list[0];
 if(!gp){if(padIndex!==null){padIndex=null;padHeld.clear();padPressed.clear();padPrevious.clear();padMenuPrevious.clear();if(phase==='fight'||phase==='intro')togglePause()}setPadStatus('Mando: conecta y pulsa un botón');return}
 const changed=gp.index!==padIndex;padIndex=gp.index;
 setPadStatus('Mando conectado · '+(gp.mapping==='standard'?'Estándar':'Genérico')+' · '+gp.id);
 const down=i=>!!(gp.buttons[i]?.pressed||gp.buttons[i]?.value>.5);
 const mappingNow=!!padConfigured;if(padConfigured){const fresh=gp.buttons.findIndex((b,i)=>(b.pressed||b.value>.5)&&!padMenuPrevious.has('b'+i));if(fresh>=0){padMap[padConfigured]=fresh;padConfigured=null;updatePadMapping()}}
 const current=new Set();const x=gp.axes[0]||0,y=gp.axes[1]||0;
 if(x<-.35||down(14))current.add('a');if(x>.35||down(15))current.add('d');
 if(y<-.55||down(12)||down(padMap.w))current.add('w');if(y>.55||down(13)||down(padMap.s))current.add('s');
 for(const k of ['j','k','l','u','pause','back'])if(down(padMap[k]))current.add(k);
 const menu=new Set([...gp.buttons.map((b,i)=>down(i)?'b'+i:null).filter(Boolean)]);
 const edge=k=>current.has(k)&&!padPrevious.has(k),confirm=down(0)&&!padMenuPrevious.has('b0'),cancel=down(1)&&!padMenuPrevious.has('b1');
 if(changed){padPrevious=new Set(current);padMenuPrevious=menu}
 else if(!mappingNow&&!padConfigured){
  if(phase==='menu'){if(edge('a'))select((chosen+roster.length-1)%roster.length);if(edge('d'))select((chosen+1)%roster.length);if(edge('w')||edge('s'))select((chosen+5)%roster.length);if(confirm||edge('pause')){demo=false;start()}}
  else if(phase==='result'){if(confirm||edge('pause'))nextAction?.();else if(cancel||edge('back'))showMenu()}
  else if(phase==='champion'){if(confirm||edge('pause'))start();else if(cancel||edge('back'))showMenu()}
  else if(phase==='pause'){if(confirm||edge('pause'))togglePause();else if(cancel||edge('back'))showMenu()}
  else if(edge('pause'))togglePause();
  else if(phase==='fight'&&!cinematic){for(const k of ['w','j','k','l','u'])if(edge(k))padPressed.add(k)}
 }
 padHeld.clear();if(phase==='fight')for(const k of current)padHeld.add(k);padPrevious=current;padMenuPrevious=menu;
}
function updatePadMapping(){for(const [key,index] of Object.entries(padMap))$('map-'+key).textContent=padConfigured===key?'Pulsa un botón…':'Botón '+(index+1)}
for(const key of Object.keys(PAD_DEFAULT))$('map-'+key).onclick=()=>{padConfigured=key;updatePadMapping()};
$('padReset').onclick=()=>{padMap={...PAD_DEFAULT};padConfigured=null;updatePadMapping()};updatePadMapping();

const controls={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s',' ':'w',a:'a',d:'d',w:'w',s:'s',j:'j',k:'k',l:'l',u:'u'};
function select(i){chosen=i;if(i>=8){$('mode').value='quick';$('rivalWrap').hidden=false;$('stageWrap').hidden=false;}updateRivals();for(const b of $('roster').children)b.setAttribute('aria-pressed',String(+b.dataset.index===i));const c=roster[i];$('profile').innerHTML='<div class="profile-top"><img src="sprite-'+c.id+'.webp" alt=""><div><h3>'+c.name+'</h3><span class="class">'+c.style+'</span></div></div><p>'+c.desc+'</p><dl><dt>Especial · L</dt><dd>'+c.special+'</dd><dt>Súper · U</dt><dd>'+c.super+'</dd></dl><div class="stats">'+[['Velocidad',c.speed/6],['Fuerza',c.power/15],['Resistencia',c.hp/130]].map(([n,v])=>'<div class="stat"><span>'+n+'</span><div class="stat-track"><i style="width:'+Math.round(v*100)+'%"></i></div></div>').join('')+'</div>';}
function updateRivals(){const el=$('rival');el.replaceChildren();const r=document.createElement('option');r.value='random';r.textContent='Aleatorio';el.append(r);for(const [i,c] of roster.entries())if(i!==chosen){const o=document.createElement('option');o.value=String(i);o.textContent=c.name+' · '+c.arena;el.append(o)}el.value='random'}
$('mode').onchange=()=>{if($('mode').value==='arcade'&&chosen>=8)select(0);$('rivalWrap').hidden=$('mode').value!=='quick';$('stageWrap').hidden=$('mode').value!=='quick'};
roster.forEach((c,i)=>{const b=document.createElement('button');b.className='fighter'+(c.boss?' boss-card':'');b.title=c.boss?'Jefe · disponible en combate rápido':c.name;b.dataset.index=i;b.innerHTML='<img src="sprite-'+c.id+'.webp" alt=""><span>'+c.name+(c.boss?'<small>JEFE · RÁPIDO</small>':'')+'</span>';b.onclick=()=>select(i);$('roster').appendChild(b);});select(0);
function unlock(){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}}
function tone(f=180,t=.1,v=.08,kind='triangle'){if(muted||!audio)return;try{const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime;o.type=kind;o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*.55),now+t);g.gain.setValueAtTime(v,now);g.gain.exponentialRampToValueAtTime(.001,now+t);o.connect(g);g.connect(audio.destination);o.start();o.stop(now+t)}catch{}}
function fanfare(){[261,330,392,523].forEach((n,i)=>setTimeout(()=>tone(n,.24,.065),i*100))}
function make(c,x,side){const scale=c.id==='gufy'?1.27:c.id==='mariscal'?1.13:1;return {c,x,y:0,fury:0,shield:0,haste:0,vy:0,vx:0,side,moving:0,animTime:0,hp:c.hp*3,max:c.hp*3,energy:0,block:false,stun:0,atk:null,cool:0,walk:0,scale,flash:0,specialCool:0,powerAura:0}}
function start(){unlock();difficulty=$('difficulty').value;mode=$('mode').value;score=0;match=0;round=1;roundWins=[0,0];if(mode==='quick'){order=[$('rival').value==='random'?shuffle(roster.filter((_,i)=>i!==chosen))[0]:roster[Number($('rival').value)]];drawBracket()}else initBracket();$('menu').hidden=true;$('game').hidden=false;startFight()}
function startFight(){laughVoice.pause();laughVoice.currentTime=0;$('championActions').hidden=true;padHeld.clear();padPressed.clear();cinematic=null;voicePlayed=false;fightVoice.pause();fightVoice.currentTime=0;player=make(roster[chosen],320,1);enemy=make(order[match],960,-1);clock=120;ready=3.95;elapsed=0;aiThink=0;aiIntent={};effects=[];shots=[];pickups=[];pickupTimer=8;shake=0;phase='intro';keys.clear();pressed.clear();$('overlay').hidden=true;$('progress').textContent=roundName()+' · ROUND '+round+' · '+stageLabel();canvas.focus?.();setMusic()}
function showMenu(){laughVoice.pause();$('championActions').hidden=true;padHeld.clear();padPressed.clear();demo=false;cinematic=null;fightVoice.pause();phase='menu';setMusic();keys.clear();pressed.clear();$('overlay').hidden=true;$('game').hidden=true;$('menu').hidden=false;}
function overlay(title,sub,detail,label,action){$('overline').textContent=sub;$('result').textContent=title;$('detail').textContent=detail;$('continue').textContent=label;nextAction=action;$('overlay').hidden=false;}
function togglePause(){if(phase==='pause'){phase=pausedFrom;setMusic();$('overlay').hidden=true;keys.clear();pressed.clear();return}if(phase!=='fight'&&phase!=='intro')return;pausedFrom=phase;phase='pause';padHeld.clear();padPressed.clear();setMusic();keys.clear();pressed.clear();overlay('PAUSA','', 'El combate está detenido.','Continuar',togglePause)}
$('play').onclick=()=>{demo=false;start()};$('demo').onclick=()=>{demo=true; $('mode').value='quick';$('mode').onchange();start()};$('back').onclick=showMenu;$('menuBtn').onclick=showMenu;$('continue').onclick=()=>nextAction?.();$('pause').onclick=togglePause;
$('mute').onclick=()=>{muted=!muted;if(muted){fightVoice.pause();laughVoice.pause();audio?.suspend?.()}else unlock();$('mute').textContent=muted?'🔇 Silencio':'🔊 Sonido';$('mute').setAttribute('aria-pressed',String(muted));setMusic();};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else $('app').requestFullscreen?.().catch?.(()=>{})};
window.addEventListener('keydown',e=>{if(phase==='menu')return;const key=e.key.toLowerCase();if(key==='escape'){e.preventDefault();if(!e.repeat)togglePause();return}if(!controls[key])return;e.preventDefault();if(!keys.has(controls[key]))pressed.add(controls[key]);keys.add(controls[key]);});
window.addEventListener('keyup',e=>{if(controls[e.key.toLowerCase()])keys.delete(controls[e.key.toLowerCase()])});window.addEventListener('blur',()=>{keys.clear();pressed.clear();if(phase==='fight'||phase==='intro')togglePause()});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();unlock();b.setPointerCapture?.(e.pointerId);if(!keys.has(k))pressed.add(k);keys.add(k);b.classList.add('active')});const release=()=>{keys.delete(k);b.classList.remove('active')};b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release)});
const attackDef={punch:{dur:.32,hit:.11,range:136,damage:1,level:172},kick:{dur:.49,hit:.19,range:204,damage:1.4,level:110},special:{dur:.88,hit:.36,damage:2.6},super:{dur:1.55,hit:.48,damage:7.8}};
const MOVE={
 alestra:{kind:'confetti',color:'#ff5369',glyph:'✦',n:1,sn:5,spread:18,speed:720,prep:'¡CARNAVAL!'},
 peluca:{kind:'pipe',color:'#f5aa4b',glyph:'♪',n:1,sn:4,spread:25,speed:670,prep:'¡PIPAZO!'},
 olivares:{kind:'money',color:'#90e28c',glyph:'$',n:3,sn:9,spread:19,speed:660,prep:'¡DINERO!'},
 julio:{kind:'tamale',color:'#ffc45a',glyph:'✦',n:3,sn:0,spread:25,speed:670,prep:'¡TAMALES!',rush:true},
 arturito:{kind:'spit',color:'#9bebf2',glyph:'💧',n:3,sn:8,spread:15,speed:870,prep:'¡JA JA JA!'},
 cricri:{kind:'tank',color:'#ffb460',glyph:'✴',n:1,sn:4,spread:23,speed:600,prep:'¡GUIÑO!'},
 giani:{kind:'kiss',superKind:'heart',color:'#ff72b6',glyph:'♥',n:2,sn:7,spread:22,speed:625,prep:'¡MUAC!'},
 diego:{kind:'owl',color:'#b09bf9',glyph:'☾',n:1,sn:5,spread:23,speed:680,prep:'¡LECHUZAS!'},
 gufy:{kind:'banana',color:'#f7d947',glyph:'✦',n:2,sn:6,spread:20,speed:645,prep:'¡FLOW!'},
 mariscal:{kind:'salseo',color:'#ff634b',glyph:'S',n:1,sn:3,spread:35,speed:560,prep:'¡SALSEO!'}
};
function moveSound(f,type){const k=f.c.id;if(type==='punch'||type==='kick'){tone(type==='punch'?145:110,.12,.055,'sawtooth');return}if(k==='arturito'&&!muted){laughVoice.currentTime=0;laughVoice.play().catch(()=>{})}const notes={alestra:[430,650,860],peluca:[160,220,380],olivares:[900,1150,1420],julio:[115,80,55],arturito:[205,160,220,165,400],cricri:[680,940,140],giani:[520,660,890],diego:[290,190,100],gufy:[310,410,520],mariscal:[180,270,370]}[k];notes.forEach((n,i)=>setTimeout(()=>{if(phase==='fight')tone(n,.12,.065,k==='arturito'?'sawtooth':'triangle')},i*90));}
function begin(f,type){
 if(f.stun>0||f.atk||f.cool>0||f.hp<=0)return false;
 if(type==='special'&&f.specialCool>0)return false;
 if(type==='super'&&(f.energy<100||cinematic))return false;
 if(type==='super'){f.energy=0;cinematic={f,t:0,duration:1.25};}
 const def=attackDef[type];f.atk={...def,type,t:0,dir:f.side,hitDone:false,launched:0};f.block=false;
 if(type==='special'){f.specialCool=1.2;moveSound(f,type)}
 else if(type==='super'){moveSound(f,type);f.powerAura=2.7;}
 else moveSound(f,type);
 return true
}
function damage(target,amount,from,kind){if(target.hp<=0)return;const blocked=target.block&&target.y<=4;const actual=(blocked?amount*.22:amount)*(from.fury>0?1.35:1)*(target.shield>0?.45:1);target.hp=clamp(target.hp-actual,0,target.max);target.energy=clamp(target.energy+actual*.75,0,100);target.stun=blocked?.09:kind==='super'?.42:.24;if(!blocked&&target.atk&&target.atk.t<target.atk.hit)target.atk=null;target.flash=.13;target.x=clamp(target.x+(Math.sign(target.x-from.x)||from.side)*(blocked?12:kind==='super'?62:25),70,W-70);from.energy=clamp(from.energy+(kind==='super'?0:blocked?5:12),0,100);shake=blocked?3:kind==='super'?17:8;tone(blocked?330:65,blocked?.08:.14,.10,'square');for(let i=0;i<(kind==='super'?24:10);i++)effects.push({x:target.x,y:FLOOR-target.y-110,vx:(Math.random()-.5)*650,vy:(Math.random()-.5)*500,t:.35+Math.random()*.25,color:blocked?'#77dbff':'#ffcf5e',r:2+Math.random()*6});effects.push({text:blocked?'BLOQUEO':Math.round(actual).toString(),x:target.x,y:FLOOR-target.y-205,vx:0,vy:-55,t:.65,color:blocked?'#8be5ff':'#fff3b3'});}
function bodyHeight(f){return (f.block?170:f.y>8?205:275)*f.scale}
function hurtbox(f){return {left:f.x-47*f.scale,right:f.x+47*f.scale,top:FLOOR-f.y-bodyHeight(f),bottom:FLOOR-f.y-12}}
function intersects(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}
function meleeHit(f,other,a){const level=FLOOR-f.y-a.level,x1=f.x+a.dir*32,x2=f.x+a.dir*a.range*f.scale;return intersects({left:Math.min(x1,x2),right:Math.max(x1,x2),top:level-38,bottom:level+38},hurtbox(other))}
function spawn(f,type,index,total){
 const m=MOVE[f.c.id],big=type==='super',kind=big?(m.superKind||m.kind):m.kind;
 const d=f.atk?.dir||f.side,spread=(index-(total-1)/2)*m.spread;
 const radius=kind==='salseo'?(big?35:27):kind==='tank'||kind==='pipe'?22:kind==='spit'?12:19;
 const damage=f.c.power*(big?7.8:2.7)/total;
 // Each projectile is launched in sequence; distinct height/speed, not unavoidable target locking.
 const mouth=['spit','kiss','heart'].includes(kind);const vx=d*(m.speed+(big?110:0)+index*13),vy=mouth?105+spread*.35:['banana','tank','tamale'].includes(kind)?-58+spread*.35:spread*.35;
 shots.push({owner:f,x:f.x+d*72,y:FLOOR-f.y-(mouth?263:152)-spread*.35,vx,vy,gravity:['banana','tank','tamale'].includes(kind)?150:0,ttl:2,kind,damage,type,radius,big,dir:d,age:0});
}
function ai(dt){
 aiThink-=dt;if(aiThink>0)return;const diff={easy:.45,normal:.25,hard:.14}[difficulty];aiThink=diff+Math.random()*diff;
 const d=Math.abs(player.x-enemy.x),r=Math.random(),dir=Math.sign(player.x-enemy.x);
 const incoming=shots.some(s=>s.owner===player&&Math.sign(s.vx)===Math.sign(enemy.x-s.x)&&Math.abs(s.x-enemy.x)<300&&Math.abs(s.y-(FLOOR-enemy.y-140))<145);
 const jump=enemy.y===0&&(incoming&&r<(difficulty==='hard'?.85:difficulty==='easy'?.2:.53)||d<155&&r<.15);
 aiIntent={move:jump?dir:d>150?dir:d<95&&r<.27?-dir:0,block:!jump&&!!player.atk&&r<(difficulty==='hard'?.65:difficulty==='easy'?.20:.42),jump,attack:null};
 if(!jump){if(enemy.energy>=100&&r<.75&&d<600)aiIntent.attack='super';else if(d<148&&r<.78)aiIntent.attack='punch';else if(d<215&&r<.75)aiIntent.attack='kick';else if(d<760&&r<.54)aiIntent.attack='special'}
}
function updateFighter(f,other,dt,intent){
 if(f.hp<=0)return;
 for(const k of ['fury','shield','haste','stun','cool','flash','specialCool','powerAura'])f[k]=Math.max(0,f[k]-dt);
 f.energy=clamp(f.energy+dt*1.6,0,100);
 if(!f.atk)f.side=other.x>=f.x?1:-1;
 let move=0;f.block=false;
 if(!f.atk&&f.stun===0){
  f.block=Boolean(intent.block)&&f.y<=0;move=f.block?0:intent.move||0;
  if(intent.jump&&f.y<=0&&!f.block){f.vy=1000;tone(260,.08,.035)}
  if(intent.attack&&!f.block)begin(f,intent.attack);
 }else if(f.y>0&&f.stun===0)move=intent.move||0;
 f.moving=move;f.animTime+=dt;
 if(move&&f.y<2&&Math.random()<dt*14)effects.push({x:f.x-f.side*30,y:FLOOR-4,vx:-move*45,vy:-30,t:.35,color:'#d5c1a7',r:5+Math.random()*8});
 f.x=clamp(f.x+move*f.c.speed*(f.y>0||f.vy>0?1.65:1)*(f.haste>0?1.5:1)*60*dt,65,W-65);
 if(move)f.walk+=dt*11;else f.walk*=.9;
 if(f.y>0||f.vy>0){f.y+=f.vy*dt;f.vy-=1300*dt;if(f.y<=0){f.y=0;f.vy=0}}
 if(!f.atk)return;
 const a=f.atk;a.t+=dt;
 if(a.type==='super'&&MOVE[f.c.id].rush){
  // Fully committed bull charge: rush along arena, only hit if horns intersect the rival.
  if(a.t>.24&&a.t<1.20&&!a.hitDone){
   const prev=f.x;f.x=clamp(f.x+a.dir*1050*dt,65,W-65);
   const h=FLOOR-f.y-232,front=f.x+a.dir*112;
   if(intersects({left:Math.min(prev,front),right:Math.max(prev,front),top:h-55,bottom:h+55},hurtbox(other))){
    a.hitDone=true;damage(other,f.c.power*7.8,f,'super');shake=23;
   }
  }
 }else if(a.type==='special'||a.type==='super'){
  const m=MOVE[f.c.id],total=a.type==='super'?m.sn:m.n,spacing=a.type==='super'?.105:.095;
  while(a.launched<total&&a.t>=a.hit+a.launched*spacing){spawn(f,a.type,a.launched,total);a.launched++}
 }else if(a.t>=a.hit&&!a.hitDone){a.hitDone=true;if(meleeHit(f,other,a))damage(other,f.c.power*a.damage,f,a.type)}
 if(a.t>=a.dur){f.atk=null;f.cool=.12+(f===enemy&&difficulty==='easy'?.15:0)}
}
function separateBodies(oldP,oldE){
 const a=player,b=enemy,min=104*(a.scale+b.scale)/2;
 // Collision only when the bodies overlap vertically. Upper fighter can pass over lower one.
 if(a.y+16>=b.y+bodyHeight(b)||b.y+16>=a.y+bodyHeight(a))return;
 const oldDir=Math.sign(oldE-oldP)||Math.sign(b.x-a.x)||1;
 const dir=Math.sign(b.x-a.x)||oldDir;
 // Prevent a grounded rush or walk from tunnelling through the other fighter.
 if(dir!==oldDir&&Math.abs(oldE-oldP)>0){if(a.y<16&&b.y<16){a.x=clamp(b.x-oldDir*min,65,W-65);b.x=clamp(a.x+oldDir*min,65,W-65);return}}
 if(Math.abs(b.x-a.x)<min){const mid=clamp((a.x+b.x)/2,65+min/2,W-65-min/2);a.x=mid-dir*min/2;b.x=mid+dir*min/2}
}
function advanceShots(dt){
 for(const s of shots){const prev=s.x;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=s.gravity*dt;s.age+=dt;s.ttl-=dt;
  const target=s.owner===player?enemy:player;const rx=s.kind==='salseo'?s.radius*2.4:s.radius;
  if(s.ttl>0&&intersects({left:Math.min(prev,s.x)-rx,right:Math.max(prev,s.x)+rx,top:s.y-s.radius,bottom:s.y+s.radius},hurtbox(target))){
   damage(target,s.damage,s.owner,s.type);s.ttl=0;for(let k=0;k<7;k++)effects.push({x:s.x,y:s.y,vx:(Math.random()-.5)*350,vy:(Math.random()-.5)*350,t:.42,color:MOVE[s.owner.c.id].color,r:3+Math.random()*4,prop:s.kind==='salseo'?null:s.kind});
  }
 }
 shots=shots.filter(s=>s.ttl>0&&s.x>-150&&s.x<W+150&&s.y<FLOOR+35&&s.y>-120)
}
function finish(win,draw=false){if(phase!=='fight')return;phase='result';setMusic();keys.clear();pressed.clear();if(draw){overlay('EMPATE','ROUND '+round,'El round se repite.','Repetir round',startFight);return}
 roundWins[win?0:1]++;if(win)fanfare();else tone(95,.5,.1);
 if(roundWins[win?0:1]<2){overlay(win?'ROUND GANADO':'ROUND PERDIDO',roundName(),roundWins.join(' — '),'Siguiente round',()=>{round++;startFight()});return}
 if(!win){overlay('DERROTA',enemy.c.name,'Puedes reintentar este enfrentamiento.','Reintentar combate',()=>{round=1;roundWins=[0,0];startFight()});return}
 score++;if(mode==='arcade')advanceBracket();const last=mode==='quick'||match===4;if(last&&mode==='arcade'){showChampion();return}
 overlay(last&&mode==='arcade'?'¡CAMPEÓN MUNDIAL!':'¡VICTORIA!',enemy.c.name+' DERROTADO',last?'Has ganado '+score+' enfrentamiento(s).':'Siguiente rival: '+order[match+1].name,last?'Volver a jugar':'Siguiente combate',last?start:()=>{match++;round=1;roundWins=[0,0];startFight()});
}
function tick(dt){elapsed+=dt;if(phase==='intro'){ready-=dt;if(ready<=.95&&!voicePlayed){voicePlayed=true;if(!muted){fightVoice.currentTime=0;fightVoice.play().catch(()=>{});}}if(ready<=0){phase='fight';setMusic();keys.clear();pressed.clear();}return}if(phase!=='fight')return;if(cinematic){pressed.clear();padPressed.clear();cinematic.t+=dt;if(cinematic.t<cinematic.duration)return;cinematic=null;}clock-=dt;pickupTimer-=dt;if(pickupTimer<=0){pickups.push({x:300+Math.random()*680,kind:POWERUPS[Math.floor(Math.random()*POWERUPS.length)],ttl:13});pickupTimer=10+Math.random()*5}
for(const p of pickups){p.ttl-=dt;for(const f of [player,enemy])if(p.ttl>0&&Math.abs(f.x-p.x)<60&&f.y<55){p.kind.effect(f);p.ttl=0;tone(700,.2,.08);effects.push({text:p.kind.name,x:f.x,y:FLOOR-f.y-245,vx:0,vy:-55,t:1.2,color:p.kind.color})}}pickups=pickups.filter(p=>p.ttl>0);const held=k=>keys.has(k)||padHeld.has(k),tap=k=>pressed.has(k)||padPressed.has(k);let intent={move:(held('d')?1:0)-(held('a')?1:0),block:held('s'),jump:tap('w'),attack:tap('u')?'super':tap('l')?'special':tap('k')?'kick':tap('j')?'punch':null};if(demo){const d=enemy.x-player.x,step=Math.floor(elapsed*2.6)%10;intent={move:Math.abs(d)>145?Math.sign(d):step===6?-Math.sign(d):0,block:step===8,jump:step===6,attack:player.energy>=100?'super':Math.abs(d)>190?'special':step===0||step===1||step===2?'punch':step===3||step===4?'kick':step===5?'special':null}}ai(dt);const oldP=player.x,oldE=enemy.x;updateFighter(player,enemy,dt,intent);if(!cinematic)updateFighter(enemy,player,dt,aiIntent);pressed.clear();padPressed.clear();separateBodies(oldP,oldE);advanceShots(dt);for(const e of effects){e.x+=e.vx*dt;e.y+=e.vy*dt;if(!e.text)e.vy+=700*dt;e.t-=dt}effects=effects.filter(e=>e.t>0);shake=Math.max(0,shake-dt*40);if(player.hp<=0||enemy.hp<=0||clock<=0){const a=player.hp/player.max,b=enemy.hp/enemy.max;finish(a>b,Math.abs(a-b)<.0001)}}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function poly(points,color,stroke=null,line=3){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
function ellipse(x,y,rx,ry,color,stroke=null,line=3){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
function line(points,color,width){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
function words(str,x,y,size,color='#fff',align='center',italic=false){ctx.font=(italic?'italic ':'')+'900 '+size+'px system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineWidth=5;ctx.strokeStyle='#0a0913';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y)}
let stageCache={};
function arenaBackground(id){const stage=stageImages[id==='gufy'?'cricri':id==='mariscal'?'peluca':id];if(stage?.complete&&stage.naturalWidth){ctx.drawImage(stage,0,0,W,H);const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0006');g.addColorStop(.23,'#0000');g.addColorStop(.8,'#0000');g.addColorStop(1,'#0008');rect(0,0,W,H,g);return}if(id==='giani'||id==='diego')id='julio';
 if(stageCache[id]){ctx.drawImage(stageCache[id],0,0);return}
 const palette={alestra:['#101b35','#54203b','#e85c63'],peluca:['#17112b','#4b1759','#f58a31'],olivares:['#111b3b','#15445e','#619df4'],julio:['#151328','#50342c','#ffd471'],arturito:['#14152d','#2e2053','#b68eff'],cricri:['#231b35','#372833','#ff7080'],gufy:['#091d1e','#264f35','#c9bc6b'],mariscal:['#142b46','#e76c59','#ffd4a1']}[id];
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,palette[0]);sky.addColorStop(.72,palette[1]);sky.addColorStop(1,'#131521');rect(0,0,W,H,sky);
 for(let i=0;i<55;i++){let x=(i*197+39)%1280,y=105+(i*73)%310;ellipse(x,y,1.8+(i%3),1.8+(i%3),palette[2]+'55')}
 if(id==='gufy'){
  ellipse(950,180,80,80,'#d8d0a165');for(let i=0;i<13;i++){const x=i*114-60;poly([[x,550],[x+40,130+(i*57)%130],[x+68,130+(i*57)%130],[x+90,550]],i%2?'#112d27':'#183c2e');for(let j=0;j<4;j++)ellipse(x+45+(j-1)*35,155+j*27,80,30,'#183a2d')}
  for(let i=0;i<6;i++){rect(355-i*29,285+i*36,570+i*58,36,i%2?'#4b5640':'#647055');line([[355-i*29,285+i*36],[925+i*29,285+i*36]],'#969879',3)}rect(567,320,146,180,'#162e25');poly([[535,320],[640,220],[745,320]],'#6a7255','#333524');
 }else if(id==='mariscal'){
  ellipse(870,235,115,115,'#ffcf88');rect(0,350,W,220,'#2d6576');for(let i=0;i<18;i++){const y=365+i*10;line([[0,y],[350+(i%5)*50,y+2],[W,y]],i%2?'#71a8af88':'#bad7bf55',2)}
  for(let i=0;i<9;i++){let x=35+i*150;rect(x,365,16,180,'#4b2b39');ellipse(x+8,365,14,6,'#b17a64')}rect(0,470,W,114,'#895649');for(let i=0;i<12;i++)line([[0,480+i*9],[W,480+i*9]],'#4d3440',2);rect(0,480,W,8,'#b88566');
 }else if(id==='julio'){
  for(let i=0;i<11;i++){let x=i*128-30,h=100+(i*39)%180;rect(x,480-h,115,h,i%2?'#453444':'#342b3c');for(let j=0;j<3;j++)rect(x+15+j*31,485-h,14,23,'#dca65d66')}
  for(let i=0;i<4;i++){let x=35+i*315;poly([[x,310],[x+280,310],[x+300,356],[x-10,356]],i%2?'#b43945':'#b96c37');rect(x,356,280,148,'#302632');rect(x+12,376,256,90,'#72523a');for(let j=0;j<5;j++)ellipse(x+30+j*48,450,17,8,'#e9ce88');rect(x,488,280,18,'#c69e66');words(i===2?'TAMALES':'MERCADO',x+140,335,22,'#ffd58a')}
 }else if(id==='olivares'||id==='cricri'){
  for(let row=0;row<5;row++){rect(0,225+row*49,W,45,row%2?'#27344e':'#21263b');for(let j=0;j<45;j++){let x=j*30+(row%2)*14,y=233+row*49;ellipse(x,y,6,7,['#b99981','#5d88ae','#ce6072','#d6c4a5'][((j+row*3)%4)]);rect(x-7,y+7,14,12,'#4d5270')}}for(let i=0;i<4;i++){let x=60+i*370;line([[x,80],[x,210]],'#547095',7);for(let k=0;k<5;k++)ellipse(x-30+k*15,90,8,8,'#e5f0ff')}
  if(id==='cricri'){for(let i=0;i<3;i++)line([[40,390+i*30],[1240,390+i*30]],['#e34f5a','#e0e0e3','#5979d0'][i],6);rect(42,345,18,220,'#b72942');rect(1220,345,18,220,'#b72942')}
  else{rect(0,492,W,85,'#23644e');line([[0,535],[1280,535]],'#79ba94',3)}
 }else if(id==='arturito'){
   for(let i=0;i<7;i++){let x=38+i*180;poly([[x,235],[x+120,210],[x+145,515],[x,515]],'#26203e','#675492',4);rect(x+13,257,100,92,'#120e26');rect(x+20,266,86,74,['#523cc0','#ad385d','#276e91'][i%3]);for(let j=0;j<5;j++)rect(x+27+j*14,290+(j%2)*14,8,8,'#f2ce66');rect(x+10,375,115,19,'#9d70c8');ellipse(x+38,384,6,6,'#ffcb65');ellipse(x+86,384,5,5,'#ed5f7d')}
 }else{
  for(let i=0;i<8;i++){const x=70+i*165;poly([[x,75],[x+30,75],[x+180,500],[x-130,500]],palette[2]+'18');ellipse(x+15,83,18,10,palette[2]);line([[x,65],[x,510]],'#bfc2ed18',4)}
  rect(270,175,740,234,'#111321');ctx.strokeStyle=palette[2];ctx.lineWidth=4;ctx.strokeRect(270,175,740,234);for(let i=0;i<12;i++)rect(290+i*60,192,34,200,palette[2]+'13');words(id==='alestra'?'ALESTRA TV':'ROCK EN VIVO',640,275,59,'#f8d57a','center',true);words('SUPER AMANERADOS',640,349,24,'#e9e4ef');for(let x of [55,1100]){rect(x,310,125,220,'#111423');ellipse(x+62,365,42,42,'#3d354e','#6d5879');ellipse(x+62,463,44,44,'#2e293d','#6d5879')}
 }
 // Ground plane, perspective tiles and reflective stage edge.
 const ground=ctx.createLinearGradient(0,530,0,H);ground.addColorStop(0,'#343041');ground.addColorStop(.4,'#211f2e');ground.addColorStop(1,'#111522');rect(0,540,W,H-540,ground);line([[0,540],[W,540]],palette[2],4);for(let i=-8;i<=8;i++)line([[640+i*70,540],[640+i*180,720]],'#a29eb82a',2);for(let i=1;i<6;i++)line([[0,540+i*i*6],[W,540+i*i*6]],'#b8a9bc21',2);
 const bg=document.createElement('canvas');bg.width=W;bg.height=H;bg.getContext('2d').drawImage(canvas,0,0);stageCache[id]=bg;
}
function limb(points,color,w=24){line(points,'#100e1b',w+9);line(points,color,w);line(points.map(([x,y])=>[x-2,y-3]),'#ffffff20',w*.24)}
function horns(){poly([[-36,-186],[-65,-199],[-79,-230],[-75,-257],[-60,-237],[-40,-225],[-19,-219]],'#f1d5a0','#42271d',4);poly([[29,-193],[60,-208],[73,-235],[69,-262],[57,-239],[34,-226],[16,-219]],'#f7dfae','#42271d',4)}
function bossHead(f){if(f.c.id==='gufy'){ellipse(0,-193,61,59,'#453b39','#17141a',6);ellipse(-44,-190,19,25,'#5b4b46','#1e181c');ellipse(44,-190,19,25,'#5b4b46','#1e181c');ellipse(0,-184,43,43,'#826c57','#30241f');poly([[-39,-206],[-10,-216],[0,-207],[16,-217],[39,-204],[30,-192],[-29,-192]],'#40332c');ellipse(-15,-199,6,5,'#f4cb51');ellipse(15,-199,6,5,'#f4cb51');ellipse(0,-175,15,10,'#4e3936');ellipse(0,-160,25,11,'#281a1d');line([[-18,-160],[18,-160]],'#e5c5a5',5)}else{
 // EL MARISCAL: a chubby man in his fifties inside a red crab hood.
 ellipse(0,-190,65,61,'#d9513d','#471c25',6);
 ellipse(0,-183,49,47,'#a26250','#733a35',3);
 ellipse(0,-187,47,43,'#e4ad82','#733a35',3);
 // Gray, receding hair, full cheeks, double chin and expressive age lines.
 poly([[-43,-202],[-43,-217],[-29,-223],[-24,-211],[-35,-195]],'#8c8580');
 poly([[43,-202],[43,-217],[29,-223],[24,-211],[35,-195]],'#8c8580');
 line([[-22,-214],[-7,-217],[13,-215],[24,-212]],'#9c6b58',2);
 line([[-17,-209],[0,-211],[16,-209]],'#ad7863',2);
 ellipse(-30,-184,13,12,'#d99775');ellipse(30,-184,13,12,'#d99775');
 line([[-27,-201],[-17,-205],[-9,-202]],'#54433d',4);
 line([[9,-202],[17,-205],[27,-201]],'#54433d',4);
 ellipse(-15,-195,5,4,'#241e22');ellipse(15,-195,5,4,'#241e22');
 line([[-25,-190],[-20,-188],[-12,-188]],'#a16858',2);
 line([[12,-188],[20,-188],[25,-190]],'#a16858',2);
 ellipse(0,-184,10,7,'#ca8866','#a56b54',2);
 line([[-19,-171],[-7,-174],[8,-174],[19,-170]],'#74342c',4);
 line([[-22,-162],[-9,-157],[9,-157],[22,-162]],'#a56b54',2);
 line([[-17,-151],[0,-146],[16,-151]],'#955644',2);
 line([[-46,-230],[-57,-250]],'#c83b31',10);line([[46,-230],[57,-250]],'#c83b31',10);
 ellipse(-57,-251,13,13,'#fff1d7','#7e2b2c');ellipse(57,-251,13,13,'#fff1d7','#7e2b2c');
 ellipse(-57,-251,5,6,'#351d2a');ellipse(57,-251,5,6,'#351d2a')
 }}
function fallbackFighter(f){
 const a=f.atk,type=a?.type,progress=a?Math.min(1,a.t/a.dur):0,action=a?Math.sin(Math.PI*progress):0;
 ctx.save();ctx.globalAlpha=.38;ellipse(f.x,FLOOR+5,65*f.scale*(1-f.y/800),12,'#000');ctx.restore();
 ctx.save();ctx.translate(f.x,FLOOR-f.y);ctx.scale(f.side*f.scale,f.scale);let walk=Math.sin(f.walk)*12,bob=f.stun?5:Math.sin(elapsed*6+f.x)*2;
 if(f.hp<=0){ctx.rotate(-1.35);ctx.translate(0,-20)}else if(f.stun)ctx.rotate(-.10);
 if(f.flash>0)ctx.globalAlpha=.72;
 const c=f.c,col=c.color,dark=c.dark,skin=c.skin,heavy=c.id==='mariscal',leg=type==='kick'?action:0,reach=type==='punch'||type==='super'?action:type==='special'?action*.7:0;
 const crouch=f.block?24:0;ctx.translate(0,bob+crouch);
 // back leg, front leg and shoes
 limb([[-15,-95],[-30-walk,-48],[-40-walk, -9-crouch]],dark,heavy?34:27);limb([[-40-walk,-9-crouch],[-25-walk,-5-crouch]],'#25232c',24);
 limb([[17,-95],[27+walk+leg*55,-49-leg*31],[40+walk+leg*94,-10-crouch-leg*59]],c.id==='gufy'?dark:'#34394c',heavy?35:29);limb([[40+walk+leg*94,-10-crouch-leg*59],[58+walk+leg*94,-5-crouch-leg*59]],'#222334',23);
 // back arm and torso
 limb([[-29,-148],[-56,-114],[-28,-109]],dark,25);
 poly([[-39,-158],[32,-158],[47,-137],[28,-94],[-29,-94],[-45,-131]],col,'#151321',6);poly([[-30,-152],[-4,-147],[-16,-100],[-29,-100]],'#ffffff26');rect(-25,-103,52,12,dark);
 if(c.id==='cricri'){for(let i=0;i<3;i++)rect(-25+i*20,-150,9,47,'#282936')}
 if(c.id==='julio'){poly([[-23,-146],[24,-146],[28,-100],[-27,-100]],'#e1c18d','#715636',2)}
 if(c.id==='arturito'){words('AG',0,-127,19,'#d9c8ff')}
 if(heavy){for(let i=0;i<3;i++){limb([[-45,-137+i*15],[-80,-115+i*15],[-95,-123+i*15]],'#b73331',14)}ellipse(0,-122,66,47,'#db483d','#4b2630',5);ellipse(0,-117,49,34,'#f15b49','#9e3029',3);line([[-39,-124],[-19,-120],[19,-120],[39,-124]],'#a7352f',3);line([[-33,-105],[0,-99],[33,-105]],'#a7352f',3)}
 // attacking front arm
 const elbow=[43+reach*24,-132-(f.block?18:0)],hand=[62+reach*79,-154+(type==='punch'?12:0)-(f.block?35:0)];
 limb([[30,-146],elbow,hand],col,27);ellipse(hand[0],hand[1],16,18,skin,'#211827',4);
 if(c.id==='mariscal'){ellipse(hand[0]+10,hand[1],29,25,'#ed513e','#4c242a',4);poly([[hand[0]+17,hand[1]-10],[hand[0]+50,hand[1]-32],[hand[0]+47,hand[1]-4],[hand[0]+23,hand[1]+5]],'#f76b4d','#4b242b',3);poly([[hand[0]+20,hand[1]+5],[hand[0]+48,hand[1]+9],[hand[0]+44,hand[1]+29],[hand[0]+17,hand[1]+19]],'#d63e37','#4b242b',3)}
 // recognizable portrait cutouts, stationary relative to the animated body.
 if(c.boss)bossHead(f);else{const img=images[c.id];if(img?.complete&&img.naturalWidth){const h=c.id==='arturito'?128:c.id==='alestra'?119:110,w=h*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,-w/2,-157-h+13,w,h)}else ellipse(0,-194,43,47,skin,'#181421')}
 // Horns grow from Julio's head during the charged super.
 if(c.id==='julio'&&type==='super'){ctx.save();ctx.translate(0,-15);ctx.scale(1+action*.16,1+action*.1);horns();ctx.restore();line([[-80,-100],[-110,-65],[-75,-40]],'#ffdc7b',5)}
 if(f.block){ctx.strokeStyle='#83d9ff88';ctx.lineWidth=5;ctx.beginPath();ctx.arc(12,-135,90,-Math.PI/2,Math.PI/2);ctx.stroke()}
 if(type==='super'){ctx.strokeStyle='#ffca5b88';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,-112,90+action*22,135+action*10,0,0,Math.PI*2);ctx.stroke()}
 ctx.restore();
}
function realisticHorns(h,impact){ctx.save();ctx.translate(4,-h+22);ctx.scale(.65+impact*.14,.65+impact*.14);ctx.shadowColor='#ffc55a';ctx.shadowBlur=9;for(const side of [-1,1]){ctx.save();ctx.scale(side,1);let gr=ctx.createLinearGradient(8,0,62,-47);gr.addColorStop(0,'#5e3923');gr.addColorStop(.28,'#b28b53');gr.addColorStop(.6,'#f3d29a');gr.addColorStop(1,'#fff0cb');ctx.beginPath();ctx.moveTo(11,7);ctx.bezierCurveTo(29,18,69,3,69,-30);ctx.bezierCurveTo(68,-45,57,-57,49,-60);ctx.bezierCurveTo(61,-39,45,-20,27,-16);ctx.quadraticCurveTo(17,-13,11,7);ctx.closePath();ctx.fillStyle=gr;ctx.fill();ctx.strokeStyle='#69432a';ctx.lineWidth=1.7;ctx.stroke();ctx.shadowBlur=0;for(let i=0;i<5;i++){ctx.strokeStyle='rgba(88,53,25,.33)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(24+i*7,2-i*2);ctx.quadraticCurveTo(24+i*7+12,-7-i*5,22+i*7,-14-i*2);ctx.stroke()}ctx.restore()}ctx.restore()}
function poseIndex(f){if(f.hp<=0)return 11;if(f.stun>0&&!f.block)return 9;if(f.block)return 3;const a=f.atk;if(a){const p=a.t/a.dur;if(a.type==='punch')return p<.22?4:p<.75?5:0;if(a.type==='kick')return p<.30?6:p<.78?7:0;if(a.type==='special')return p<.24?4:p<.80?10:0;if(a.type==='super')return f.c.id==='julio'?(p<.2?4:[1,2][Math.floor(a.t*14)%2]):p<.24?4:p<.85?10:0}if(f.y>8)return 8;if(f.moving)return [1,0,2,0][Math.floor(f.animTime*12)%4];return 0}
const drawY=y=>FLOOR+18+(y-FLOOR)*.83;
function fighter(f){const frame=poses[f.c.id],index=poseIndex(f);if(!frame?.complete||!frame.naturalWidth){baseFighter(f);return}const a=f.atk,p=a?Math.min(1,a.t/a.dur):0,imp=Math.sin(p*Math.PI),h=(f.c.id==='olivares'?385:f.c.id==='gufy'?452:f.c.id==='mariscal'?445:420)*.72;const sw=frame.naturalWidth/4,sh=frame.naturalHeight/3,sx=(index%4)*sw,sy=Math.floor(index/4)*sh;const size=h/sh;const ww=sw*size,hh=sh*size;ctx.save();ctx.globalAlpha=.34;ctx.filter='blur(4px)';ellipse(f.x,drawY(FLOOR+3),48,9,'#000');ctx.restore();ctx.save();ctx.translate(f.x,drawY(FLOOR-f.y));const airZoom=1-clamp((f.y-185)/180,0,1)*.17;ctx.scale(f.side*airZoom,airZoom);if(f.hp<=0){ctx.rotate(-1.15);ctx.translate(-10,-15)}else if(a&&a.type==='super')ctx.translate(imp*40,0);else if(a&&f.c.id==='arturito'&&a.t<a.hit)ctx.translate(0,Math.sin(a.t*35)*8);else if(!a&&!f.moving&&!f.block&&f.y===0)ctx.scale(1+Math.sin(elapsed*5)*.006,1+Math.sin(elapsed*5)*.013);if(f.flash>0)ctx.filter='brightness(1.6)';if(f.fury>0||a?.type==='super'||f.powerAura>0){ctx.shadowColor=MOVE[f.c.id].color;ctx.shadowBlur=24}if(a?.type==='super'||f.powerAura>0)drawPowerAura(f,h);if(a&&(a.type==='punch'||a.type==='kick'||a.type==='super')&&p>.25&&p<.66){ctx.save();ctx.globalAlpha=.16;ctx.drawImage(frame,sx,sy,sw,sh,-ww/2-26,-hh,ww,hh);ctx.restore()}ctx.drawImage(frame,sx,sy,sw,sh,-ww/2,-hh,ww,hh);ctx.filter='none';ctx.shadowBlur=0;if(a?.type==='special'||a?.type==='super')drawSignature(f,h,imp,false);if(f.shield>0){ctx.strokeStyle='#72cfffaa';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,-h*.48,85,h*.53,0,0,Math.PI*2);ctx.stroke()}ctx.restore()}
function baseFighter(f){
 const im=spriteImages[f.c.id];if(!im?.complete||!im.naturalWidth){fallbackFighter(f);return}
 const a=f.atk, p=a?Math.min(1,a.t/a.dur):0, impact=Math.sin(Math.PI*p), type=a?.type;
 const h= (f.c.id==='olivares'?385:f.c.id==='gufy'?452:f.c.id==='mariscal'?445:420)*.72,w=h*im.naturalWidth/im.naturalHeight;
 ctx.save();ctx.globalAlpha=.38;ctx.filter='blur(4px)';ellipse(f.x,drawY(FLOOR+3),48*f.scale,9,'#000');ctx.filter='none';ctx.restore();
 ctx.save();ctx.translate(f.x,drawY(FLOOR-f.y));const airZoom=1-clamp((f.y-185)/180,0,1)*.17;ctx.scale(f.side*airZoom,airZoom);
 if(f.hp<=0){ctx.rotate(-1.35);ctx.translate(0,-26)}
 else if(f.stun>0)ctx.rotate(-.14);
 else if(a){ctx.translate(impact*(type==='super'?38:25),0);ctx.rotate(impact*(type==='kick'?.23:.12))}
 else if(f.block){ctx.translate(-8,12);ctx.rotate(-.12)}
 else {ctx.translate(0,-Math.abs(Math.sin(f.walk))*8+Math.sin(elapsed*4)*2);ctx.rotate(Math.sin(f.walk)*.035)}
 if(f.flash>0)ctx.filter='brightness(1.7)';
 if(f.fury>0||type==='super'){ctx.shadowColor='#ffc448';ctx.shadowBlur=23+impact*20}
 if(f.shield>0){ctx.strokeStyle='#72cfffaa';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,-h*.48,w*.6,h*.52,0,0,Math.PI*2);ctx.stroke()}
 if(a&&(type==='punch'||type==='kick'||type==='special')){const slices=36;for(let i=0;i<slices;i++){const q=i/slices;const power=type==='kick'?Math.exp(-Math.pow((q-.72)/.12,2))*impact:Math.exp(-Math.pow((q-.34)/.14,2))*impact;const stretch=1+power*(type==='kick'?.38:.34);ctx.drawImage(im,0,i*im.naturalHeight/slices,im.naturalWidth,im.naturalHeight/slices+1,-w/2+power*19,-h+i*h/slices,w*stretch,h/slices+.7)}}else ctx.drawImage(im,-w/2,-h,w,h);ctx.filter='none';ctx.shadowBlur=0;
 if(type==='special'||type==='super')drawSignature(f,h,impact,false)
 if(a&&p>.13&&p<.76){ctx.globalAlpha=Math.sin(p*Math.PI)*.65;ctx.strokeStyle=type==='super'?'#ffce5b':'#fff0c0';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.lineWidth=type==='super'?5:3;ctx.beginPath();ctx.ellipse(w*.4,-h*(type==='kick'?.35:.58),75+impact*45,42+impact*26,-.35,-1.7,1.5);ctx.stroke()}
 ctx.restore();
}
function drawPickup(p){const k=p.kind,y=drawY(FLOOR-35+Math.sin(elapsed*4)*6);ctx.save();ctx.shadowColor=k.color;ctx.shadowBlur=14;ellipse(p.x,y,23,23,'#15151b',k.color,4);words(k.glyph,p.x,y,30,k.color);ctx.shadowBlur=0;words(k.name,p.x,y-35,15,k.color);ctx.restore()}
function heartShape(size,fill){ctx.save();ctx.scale(size/30,size/30);ctx.beginPath();ctx.moveTo(0,26);ctx.bezierCurveTo(-12,15,-40,-7,-23,-23);ctx.bezierCurveTo(-10,-35,0,-15,0,-15);ctx.bezierCurveTo(0,-15,10,-35,23,-23);ctx.bezierCurveTo(40,-7,12,15,0,26);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#ffe1f0';ctx.lineWidth=1.7;ctx.stroke();ctx.restore()}
function drawPipe(){ctx.save();line([[18,-20],[0,-4],[-12,9]],'#38210f',12);line([[18,-20],[0,-4],[-12,9]],'#9a6233',5);const g=ctx.createLinearGradient(-28,0,-3,22);g.addColorStop(0,'#af6e39');g.addColorStop(.5,'#613318');g.addColorStop(1,'#2c180e');ellipse(-20,8,13,16,g,'#d29a55',2);ellipse(-20,-5,14,5,'#1d1110','#e1a360',2);ctx.restore()}
function drawBanana(){ctx.beginPath();ctx.moveTo(-28,-15);ctx.bezierCurveTo(-5,11,13,12,30,-8);ctx.bezierCurveTo(15,36,-18,34,-30,-10);ctx.closePath();ctx.fillStyle='#f6ce36';ctx.fill();ctx.strokeStyle='#a87919';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.moveTo(-22,-7);ctx.quadraticCurveTo(0,23,23,2);ctx.strokeStyle='#ffed86';ctx.lineWidth=3;ctx.stroke();line([[-29,-13],[-32,-18]],'#544622',5);line([[28,-8],[31,-10]],'#65502a',5)}
function drawCash(){ctx.save();rect(-27,-15,54,30,'#a1d9a0');ctx.strokeStyle='#286441';ctx.lineWidth=2;ctx.strokeRect(-25,-13,50,26);ellipse(0,0,11,10,'#549f6c','#30683f',1);words('$',0,0,14,'#f1ffe5');line([[-21,-9],[-12,-9]],'#347648',2);line([[12,9],[21,9]],'#347648',2);ctx.restore()}
function drawTank(){const g=ctx.createLinearGradient(-16,0,16,0);g.addColorStop(0,'#7c301e');g.addColorStop(.45,'#ed9c55');g.addColorStop(.75,'#c64c24');g.addColorStop(1,'#68291e');rect(-15,-19,30,36,g);ellipse(0,-19,15,7,'#d67537','#f8ba80',1.5);ellipse(0,17,15,6,'#ae4726','#ef8d4c',1.5);rect(-7,-29,14,8,'#b7b8b9');rect(-12,-31,24,4,'#66696f');rect(-15,-2,30,4,'#fff1cd');}
function drawOwl(){poly([[-15,-5],[-37,-25],[-31,10],[-11,17]],'#a67755','#674737',2);poly([[15,-5],[37,-25],[31,10],[11,17]],'#a67755','#674737',2);ellipse(0,0,22,19,'#bd8a62','#573d2d',2);ellipse(-8,-5,7,7,'#fbe99a');ellipse(8,-5,7,7,'#fbe99a');ellipse(-8,-5,3,3,'#16151b');ellipse(8,-5,3,3,'#16151b');poly([[-3,4],[3,4],[0,10]],'#edc148')}
function drawTamale(){const g=ctx.createLinearGradient(0,-15,0,15);g.addColorStop(0,'#c9b56b');g.addColorStop(.32,'#8d8b47');g.addColorStop(.5,'#e4c783');g.addColorStop(1,'#574729');ellipse(0,0,25,13,g,'#423817',1.5);for(let j=-8;j<=8;j+=4)line([[-19,j],[0,j-3],[21,j]],'#76633888',1);line([[-9,-12],[-9,12]],'#e0c89a',2);line([[9,-12],[9,12]],'#e0c89a',2)}
function drawKiss(){ctx.fillStyle='#ff387d';ctx.beginPath();ctx.moveTo(-28,0);ctx.quadraticCurveTo(-10,-22,0,-9);ctx.quadraticCurveTo(10,-22,28,0);ctx.quadraticCurveTo(0,26,-28,0);ctx.fill();ctx.strokeStyle='#ffbad6';ctx.lineWidth=2;ctx.stroke();line([[-21,1],[0,5],[21,1]],'#901b4e',3)}
function drawSpit(){ellipse(0,0,15,9,'#bdf8ffbd','#e8ffff',1.5);ellipse(-5,-3,5,2,'#fff');ellipse(-21,2,5,3,'#92eaf0a0');ellipse(-34,-3,3,2,'#caffff90')}
function drawConfetti(){ellipse(0,0,19,19,'#a5324d','#ffd29c',2);for(let i=0;i<8;i++){let a=i*Math.PI/4;line([[Math.cos(a)*17,Math.sin(a)*17],[Math.cos(a)*28,Math.sin(a)*28]],['#ffd84f','#f763d0','#78dcff'][i%3],4)}words('✦',0,0,20,'#fff1a3')}
function drawProp(kind){switch(kind){case 'pipe':drawPipe();break;case 'banana':drawBanana();break;case 'money':drawCash();break;case 'tank':drawTank();break;case 'owl':drawOwl();break;case 'tamale':drawTamale();break;case 'kiss':drawKiss();break;case 'heart':heartShape(28,'#ff417e');break;case 'spit':drawSpit();break;case 'confetti':drawConfetti();break;case 'salseo':words('SALSEO',0,0,35,'#ffce68','center',true);break}}
function projectile(s){
 ctx.save();ctx.translate(s.x,drawY(s.y));const color=MOVE[s.owner.c.id].color;ctx.shadowColor=color;ctx.shadowBlur=s.big?26:10;
 // Directional motion trail. Giant word stays readable; all other props spin or flutter.
 if(s.kind==='salseo'){const size=s.big?47:32;ctx.globalAlpha=.3;words('SALSEO',-s.dir*38,0,size,'#fc5938','center',true);ctx.globalAlpha=1;words('SALSEO',0,0,size,'#ffdc70','center',true)}
 else{ctx.globalAlpha=.2;ellipse(-s.dir*24,0,s.big?40:25,8,color);ctx.globalAlpha=1;if(['pipe','money','banana','tank','tamale'].includes(s.kind))ctx.rotate(s.age*6*s.dir);else if(s.kind==='owl')ctx.rotate(Math.sin(s.age*13)*.16);else if(s.kind==='spit')ctx.scale(s.dir,1);ctx.scale(s.big?1.3:1,s.big?1.3:1);drawProp(s.kind)}
 ctx.restore()
}
function drawPowerAura(f,h){
 const m=MOVE[f.c.id];ctx.save();ctx.filter='none';ctx.shadowColor=m.color;ctx.shadowBlur=18;
 const g=ctx.createRadialGradient(0,-h*.45,30,0,-h*.45,h*.6);g.addColorStop(0,m.color+'33');g.addColorStop(.65,m.color+'22');g.addColorStop(1,m.color+'00');ellipse(0,-h*.47,125,h*.57,g);
 for(let i=0;i<13;i++){const t=elapsed*5+i*2.4,r=65+20*Math.sin(i);const x=Math.cos(t)*r,y=-h*.15-(i*37+elapsed*130)%Math.max(100,h*.8);ctx.globalAlpha=.55+.35*Math.sin(t);if(f.c.id==='giani'){ctx.save();ctx.translate(x,y);heartShape(8,m.color);ctx.restore()}else if(f.c.id==='olivares'){words('$',x,y,16,m.color)}else if(f.c.id==='mariscal'){words('S',x,y,18,m.color)}else{ellipse(x,y,3+(i%3),3+(i%3),m.color)}}
 ctx.restore()
}
function drawSignature(f,h,impact,cinematicMode){
 const m=MOVE[f.c.id],a=f.atk,superNow=a?.type==='super',q=cinematicMode?impact:a?Math.min(1,a.t/a.hit):0,pre=cinematicMode||a?.t<a?.hit;
 const scale=h/420;
 ctx.save();ctx.scale(scale,scale);ctx.shadowColor=m.color;ctx.shadowBlur=superNow?16:4;
 // Unique wind-ups and props, performed before the projectile is released.
 if(f.c.id==='julio'&&superNow){realisticHorns(420,impact);for(let i=0;i<5;i++){line([[-40-i*13,-210+i*17],[-112-i*17,-210+i*17]],'#ffcf60aa',3)}}
 else if(f.c.id==='peluca'&&pre){ctx.save();ctx.translate(57,-325);ctx.rotate(Math.PI-.25);drawPipe();ctx.restore();for(let i=0;i<4;i++){ctx.globalAlpha=.22;ellipse(28+10*Math.sin(elapsed*6+i),-307-i*15,8+i*4,5+i*3,'#dfd5ca')}ctx.globalAlpha=1}
 else if(f.c.id==='gufy'){// shades over the gorilla's face, and banana lifted before throw
  ctx.save();ctx.translate(53,-343);ctx.rotate(-.06);rect(-25,-2,45,4,'#0b0c11');ellipse(-5,0,16,9,'#10131b','#eacc74',2);ellipse(16,0,9,7,'#10131b','#eacc74',2);line([[-12,-3],[-4,-3]],'#e8f6fe',2);ctx.restore();
  if(pre){ctx.save();ctx.translate(62,-220);ctx.rotate(-.45);drawBanana();ctx.restore()}
 }
 else if(f.c.id==='arturito'&&pre){ctx.save();ctx.translate(50,-316);ctx.save();ctx.scale(f.side,1);words('JA JA JA!',20,-70,23,'#c7f6ff','center',true);ctx.restore();ctx.rotate(-.12);for(let i=0;i<3;i++){ellipse(8+i*10,10+i*3,3,2,'#e2ffff')}ctx.restore()}
 else if(f.c.id==='cricri'&&pre){ctx.save();ctx.translate(23,-377);line([[-13,-2],[0,3],[10,-2]],'#271b1e',3);words('✦',26,-10,28,'#fff4c0');ctx.restore();ctx.save();ctx.translate(61,-190);ctx.rotate(.15);drawTank();ctx.restore()}
 else if(f.c.id==='giani'&&pre){ctx.save();ctx.translate(52,-305);drawKiss();for(let i=0;i<3;i++){ctx.save();ctx.translate(10+i*22,-33-i*11);heartShape(10+i*2,'#ff75ba');ctx.restore()}ctx.restore()}
 else if(f.c.id==='olivares'&&pre){for(let i=0;i<3;i++){ctx.save();ctx.translate(50+i*7,-221-i*13);ctx.rotate(-.4+i*.32);drawCash();ctx.restore()}}
 else if(f.c.id==='mariscal'&&pre){ctx.save();ctx.translate(74,-278);ctx.scale(f.side,1);words('SALSEO',0,0,32,'#ffdc70','center',true);ctx.restore()}
 else if(pre){ctx.save();ctx.translate(60,-200);drawProp(m.kind);ctx.restore()}
 ctx.restore()
}
function meter(x,y,w,h,value,color,reverse=false){rect(x,y,w,h,'#141624');rect(x+2,y+2,w-4,h-4,'#434050');const size=(w-4)*clamp(value,0,1);rect(reverse?x+w-2-size:x+2,y+2,size,h-4,color);rect(reverse?x+w-2-size:x+2,y+2,size,5,'#ffffff44');ctx.strokeStyle='#b4a388';ctx.lineWidth=1.5;ctx.strokeRect(x,y,w,h)}
function legacyHud(){rect(0,0,W,105,'#090b17dd');let w=467;words(player.c.name.toUpperCase(),43,23,25,'#fff','left',true);words(enemy.c.name.toUpperCase(),1237,23,25,'#fff','right',true);meter(40,43,w,26,player.hp/player.max,'#8ce04c');meter(773,43,w,26,enemy.hp/enemy.max,'#8ce04c',true);meter(40,76,w,11,player.energy/100,player.energy>=100?'#ffd45d':'#77bce9');meter(773,76,w,11,enemy.energy/100,enemy.energy>=100?'#ffd45d':'#77bce9',true);words(player.energy>=100?'¡SÚPER LISTO!':'SÚPER '+Math.floor(player.energy)+'%',40,99,13,'#e6d8b6','left');words('SÚPER '+Math.floor(enemy.energy)+'%',1240,99,13,'#e6d8b6','right');poly([[559,5],[721,5],[707,94],[573,94]],'#252432','#e9b94e',3);words(String(Math.max(0,Math.ceil(clock))).padStart(2,'0'),640,43,54,clock<10?'#ff625e':'#fff3bb');words('TIEMPO',640,80,13,'#f5d9a0');words(enemy.c.arena.toUpperCase(),640,125,16,'#d5c9b3');if(enemy.c.boss)words(enemy.c.id==='mariscal'?'JEFE FINAL':'JEFE',640,151,17,'#ffac51')}
function hud(){
 const bg=ctx.createLinearGradient(0,0,0,140);bg.addColorStop(0,'#05050de8');bg.addColorStop(1,'#08050a00');rect(0,0,W,140,bg);
 for(const [f,x,right,i] of [[player,30,false,0],[enemy,1250,true,1]]){const im=images[f.c.id];if(im?.complete&&im.naturalWidth){ctx.save();ctx.beginPath();ctx.rect(right?x-72:x,13,72,79);ctx.clip();ctx.drawImage(im,right?x-72:x,13,72,79);ctx.restore()}const bx=right?747:110;words(f.c.name.toUpperCase(),right?1170:110,27,25,'#fff2d2',right?'right':'left',true);meter(bx,45,423,25,f.hp/f.max,'#ffc53c',right);for(let r=0;r<2;r++)ellipse(right?1170-r*23:110+r*23,84,6,6,r<roundWins[i]?'#ffcc48':'#41414a','#d4ad6b',1.5);
 const sx=right?760:30;if(f.energy>=100){ctx.save();ctx.globalAlpha=.32+.18*Math.sin(elapsed*5);ctx.shadowColor='#ffd15a';ctx.shadowBlur=18;ctx.fillStyle='#ffee79';ctx.fillRect(sx,669,490,24);ctx.restore()}words(f.energy>=100?(right?'¡SÚPER LISTO!':'¡SÚPER LISTO! · U'):(f.specialCool>0?'ESPECIAL · '+f.specialCool.toFixed(1)+'s':f.c.special.toUpperCase()),right?1250:30,652,20,'#ffde86',right?'right':'left',true);meter(sx,670,490,22,f.energy/100,f.energy>=100?'#fff176':'#eeba45',right)}
 poly([[554,12],[726,12],[704,111],[576,111]],'#1b1b22','#dcae51',3);words(String(Math.max(0,Math.ceil(clock))).padStart(2,'0'),640,49,57,clock<10?'#ff625e':'#fff3bb');words('ROUND '+round,640,84,16,'#ffe0a4');if(Math.max(player.y,enemy.y)<180){words(roundName(),640,121,18,'#fff3c7');words(stageLabel().toUpperCase(),640,143,12,'#ddd8c8');}words('AlestraTV',640,695,18,'#fff','center',true);
}
const SUPER_FX=Object.fromEntries(Object.entries(MOVE).map(([id,m])=>[id,[m.color,m.glyph]]));
function renderCinematic(){
 if(!cinematic)return;const {f,t,duration}=cinematic,q=Math.min(1,t/duration),[color,glyph]=SUPER_FX[f.c.id]||['#ffd36a','✦'];const side=f===player?1:-1,anchor=side===1?350:930;
 ctx.save();rect(0,0,W,H,'#040510d9');const aura=ctx.createRadialGradient(anchor,360,10,anchor,360,580);aura.addColorStop(0,color+'be');aura.addColorStop(.35,color+'55');aura.addColorStop(1,'#00000000');rect(0,0,W,H,aura);
 ctx.save();ctx.translate(anchor,360);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.globalAlpha=.6;for(let i=0;i<27;i++){const a=i*Math.PI*2/27+q*.6,r=85+q*165+(i%5)*22;ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+240),Math.sin(a)*(r+240));ctx.stroke()}ctx.restore();
 for(let i=0;i<18;i++){const a=i*2.4+q*5,r=95+(i%6)*27+q*100;const x=anchor+Math.cos(a)*r,y=360+Math.sin(a)*r;ctx.globalAlpha=.3+.7*Math.abs(Math.sin(i+q*7));words(glyph,x,y,18+(i%3)*9,color);}ctx.globalAlpha=1;
 const portrait=superImages[f.c.id],atlas=poses[f.c.id];
 if(!['arturito','giani','cricri'].includes(f.c.id)&&portrait?.complete&&portrait.naturalWidth){
  const h=630+q*45,w=portrait.naturalWidth*h/portrait.naturalHeight,x=anchor-w/2+(side===1?-28:28);
  ctx.save();ctx.beginPath();ctx.rect(side===1?0:650,0,630,H);ctx.clip();ctx.shadowColor=color;ctx.shadowBlur=24;ctx.drawImage(portrait,x,682-h,w,h);ctx.shadowBlur=0;
  const fade=ctx.createLinearGradient(0,595,0,690);fade.addColorStop(0,'#05051200');fade.addColorStop(1,'#050512');rect(side===1?0:650,595,630,95,fade);ctx.restore()
 }else if(atlas?.complete&&atlas.naturalWidth){
  const sw=atlas.naturalWidth/4,sh=atlas.naturalHeight/3,index=f.c.id==='arturito'?4:q<.3?4:q<.75?10:5,h=520+q*60,w=sw*h/sh;
  ctx.save();ctx.translate(anchor,650+(f.c.id==='arturito'?Math.sin(q*35)*7:0));ctx.scale(side,1);ctx.shadowColor=color;ctx.shadowBlur=32;ctx.drawImage(atlas,(index%4)*sw,Math.floor(index/4)*sh,sw,sh,-w/2,-h,w,h);ctx.shadowBlur=0;drawSignature(f,h,Math.min(1,q*4),true);ctx.restore();
 }
 const tx=side===1?865:415;ctx.fillStyle='#090a13bc';ctx.fillRect(tx-290,230,580,230);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.strokeRect(tx-290,230,580,230);words('SÚPER ACTIVADO',tx,270,22,color,'center',true);words(f.c.name.toUpperCase(),tx,324,43,'#fff','center',true);
 const label=f.c.super.toUpperCase();words(label,tx,395,label.length>22?29:37,'#fff0c1','center',true);rect(tx-260,435,520*q,5,color);
 ctx.restore();
}
function showChampion(){phase='champion';championStart=Date.now();cinematic=null;padPressed.clear();padHeld.clear();$('overlay').hidden=true;$('championActions').hidden=false;$('progress').textContent='CAMPEÓN MUNDIAL · '+player.c.name.toUpperCase();music.pause();}
$('championReplay').onclick=start;$('championMenu').onclick=showMenu;
function renderChampion(){
 const t=(Date.now()-championStart)/1000;const c=player.c;
 const bg=ctx.createRadialGradient(430,290,20,430,330,900);bg.addColorStop(0,'#6b391b');bg.addColorStop(.4,'#241222');bg.addColorStop(1,'#080a12');rect(0,0,W,H,bg);
 for(let i=0;i<8;i++){const a=(i-3.5)*.20+Math.sin(t*.6+i)*.04;ctx.save();ctx.translate(430,700);ctx.rotate(a);const beam=ctx.createLinearGradient(0,-900,0,0);beam.addColorStop(0,'#ffcf6420');beam.addColorStop(1,'#ffcf6400');poly([[0,0],[-55,-900],[55,-900]],beam);ctx.restore()}
 for(let b=0;b<6;b++){const q=(t*.45+b*.18)%1,ox=90+(b*211)%1150,oy=60+(b*71)%240;ctx.globalAlpha=(1-q)*.7;for(let i=0;i<22;i++){const a=i*Math.PI*2/22,rad=q*105;line([[ox+Math.cos(a)*rad*.75,oy+Math.sin(a)*rad*.75],[ox+Math.cos(a)*rad,oy+Math.sin(a)*rad]],b%2?'#ffd85b':'#ff8362',2)}}ctx.globalAlpha=1;
 ellipse(388,665,345,30,'#e8ad3955');ellipse(388,660,325,19,'#ba792c','#ffce64',3);
 const im=championImages[c.id];if(im?.complete&&im.naturalWidth){const h=628,w=im.naturalWidth*h/im.naturalHeight;ctx.save();ctx.shadowColor='#ffcc6055';ctx.shadowBlur=25;ctx.drawImage(im,388-w/2,660-h,w,h);ctx.restore();const fade=ctx.createLinearGradient(0,610,0,665);fade.addColorStop(0,'#100b1500');fade.addColorStop(1,'#100b15');rect(0,610,685,55,fade)}else{const sprite=spriteImages[c.id];if(sprite?.complete&&sprite.naturalWidth){const h=603,w=sprite.naturalWidth*h/sprite.naturalHeight;ctx.drawImage(sprite,388-w/2,650-h,w,h)}}
 for(let i=0;i<95;i++){const x=(i*239.73+t*(i%3-1)*26+W*10)%W,y=(i*73.7+t*(30+i%8*9))%H;ctx.save();ctx.translate(x,y);ctx.rotate(i+t*(i%3+.5));ctx.globalAlpha=.7;rect(-3,-5,6,10,['#ffce54','#ffdca1','#e25e57','#f6f3e8'][i%4]);ctx.restore()}
 const side=ctx.createLinearGradient(690,0,1280,0);side.addColorStop(0,'#090b1400');side.addColorStop(.25,'#090b14dc');side.addColorStop(1,'#090b14ff');rect(685,0,595,H,side);
 words('CAMPEÓN MUNDIAL',960,122,30,'#ffcf68','center',true);words(c.name.toUpperCase(),960,193,c.name.length>12?45:57,'#fff3d4','center',true);
 line([[752,240],[1168,240]],'#d5a653',2);words('SUPER',960,309,66,'#ffde8d','center',true);words('AMANERADO',960,385,54,'#ffcf57','center',true);line([[752,431],[1168,431]],'#d5a653',2);
 words('TORNEO COMPLETADO',960,479,23,'#f2ddad','center',true);words('EL MARISCAL DERROTADO',960,514,18,'#f1c36c');words('ALESTRA TV',960,572,24,'#fff','center',true);
}
function specialCutin(f,right){
 if(['julio','arturito','giani','cricri'].includes(f.c.id)||f.atk?.type!=='special'||f.atk.t>.52)return;
 const im=superImages[f.c.id];if(!im?.complete||!im.naturalWidth)return;
 const t=f.atk.t,alpha=Math.min(1,t*16,Math.max(0,(.52-t)*9)),x=right?W-194:24,y=146;
 ctx.save();ctx.globalAlpha=alpha*.94;ctx.beginPath();ctx.rect(x,y,170,142);ctx.clip();rect(x,y,170,142,'#111721dd');
 const h=168+t*12,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,x+85-w/2,y+142-h,w,h);
 ctx.strokeStyle=MOVE[f.c.id].color;ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,168,140);ctx.restore()
}
function render(){if(phase==='menu'||!player)return;if(phase==='champion'){renderChampion();return;}ctx.clearRect(0,0,W,H);arenaBackground(currentStage());ctx.save();if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake*.5);pickups.forEach(drawPickup);[player,enemy].sort((a,b)=>a.y-b.y).forEach(fighter);shots.forEach(projectile);for(const e of effects){ctx.save();ctx.globalAlpha=Math.min(1,e.t*4);if(e.text)words(e.text,e.x,drawY(e.y),25,e.color,'center',true);else if(e.prop){ctx.save();ctx.translate(e.x,drawY(e.y));ctx.rotate(e.t*6);ctx.scale(.18,.18);drawProp(e.prop);ctx.restore()}else ellipse(e.x,drawY(e.y),e.r,e.r,e.color);ctx.restore()}ctx.restore();hud();if(!cinematic&&phase==='fight'){specialCutin(player,false);specialCutin(enemy,true)}if(cinematic)renderCinematic();if(phase==='intro'){words(ready>.95?String(Math.min(3,Math.ceil(ready-.95))):'FIGHT!',640,330,82,'#ffce60','center',true);words(player.c.name+' VS '+enemy.c.name,640,395,29,'#fff')}}
function frame(ms){if(!last)last=ms;let dt=Math.min(.08,(ms-last)/1000);last=ms;pollPad();if(phase==='fight'||phase==='intro'){acc+=dt;while(acc>=1/60){tick(1/60);acc-=1/60}}else acc=0;render();requestAnimationFrame(frame)}requestAnimationFrame(frame);
