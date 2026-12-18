'use strict';

const $ = id => document.getElementById(id);
const canvas = $('arena');
const ctx = canvas.getContext('2d');

const W = 1280;
const H = 720;
const FLOOR = 584;

const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

const roster = [
    {
        id:'alestra',
        name:'Alestra',
        color:'#da394e',
        dark:'#652139',
        skin:'#d99463',
        style:'Equilibrado',
        speed:4.8,
        power:10,
        hp:105,
        special:'Ataque del bufón',
        super:'Carnaval explosivo',
        arena:'Estudio Alestra TV',
        desc:'Ágil y equilibrado. Domina el ritmo con ataques de energía.'
    },
    {
        id:'peluca',
        name:'Peluca',
        color:'#e8a732',
        dark:'#6d3427',
        skin:'#c68553',
        style:'Agresivo',
        speed:5.7,
        power:9,
        hp:100,
        special:'Tornado de pelos',
        super:'Tormenta del rock',
        arena:'Festival de rock',
        desc:'Rápido, impredecible y con ataques que cubren gran distancia.'
    },
    {
        id:'olivares',
        name:'Olivares',
        color:'#4f83db',
        dark:'#203a72',
        skin:'#d98d62',
        style:'Alcance',
        speed:5,
        power:10,
        hp:100,
        special:'Nariz supersónica',
        super:'Embestida nasal',
        arena:'Estadio nocturno',
        desc:'Sus golpes a distancia y su gran nariz mantienen al rival a raya.'
    },
    {
        id:'julio',
        name:'Julio G',
        color:'#e6ad60',
        dark:'#78512d',
        skin:'#cf925e',
        style:'Proyectiles',
        speed:4.5,
        power:11,
        hp:105,
        special:'Lluvia de Tamales',
        super:'Cuernos de toro',
        arena:'Mercado nocturno de Lima',
        desc:'Lanza tamales. Con la barra completa transforma su cabeza y embiste con cuernos de toro.'
    },
    {
        id:'arturito',
        name:'Arturito',
        color:'#9b88e9',
        dark:'#392b60',
        skin:'#dca482',
        style:'Resistencia',
        speed:4.1,
        power:13,
        hp:115,
        special:'Ráfaga gamer',
        super:'Furia galáctica',
        arena:'Sala arcade',
        desc:'Potente y resistente. Su energía puede derrotar a rivales muy rápidos.'
    },
    {
        id:'cricri',
        name:'Cri-Cri',
        color:'#d5dae2',
        dark:'#3f475b',
        skin:'#c79a75',
        style:'Técnico',
        speed:5.4,
        power:10,
        hp:100,
        special:'Golpe del árbitro',
        super:'Tarjeta definitiva',
        arena:'Arena de lucha',
        desc:'Contraataca con precisión y castiga a los rivales que se acercan.'
    },
    {
        id:'gufy',
        name:'GUFY',
        color:'#875c46',
        dark:'#31282e',
        skin:'#55443e',
        style:'Jefe',
        speed:3.9,
        power:15,
        hp:145,
        special:'Puños sísmicos',
        super:'Terremoto de la jungla',
        arena:'Templo de la jungla',
        boss:true
    },
    {
        id:'mariscal',
        name:'EL MARISCAL',
        color:'#df4537',
        dark:'#8a231f',
        skin:'#d6a07a',
        style:'Jefe final',
        speed:5,
        power:16,
        hp:165,
        special:'Pinzas de marea',
        super:'Marea del Mariscal',
        arena:'Muelle del Mariscal',
        boss:true
    }
];

// CHARACTER IMAGES
// Images are located directly in the repository root.

const images = {};

for (const c of roster.filter(c => !c.boss)) {
    const img = new Image();
    img.src = c.id + '.webp';
    images[c.id] = img;
}

let chosen=0,
    phase='menu',
    difficulty='normal',
    mode='arcade',
    order=[],
    match=0,
    player,
    enemy,
    clock=60,
    ready=0,
    elapsed=0,
    aiThink=0,
    aiIntent={},
    effects=[],
    shots=[],
    shake=0,
    last=0,
    acc=0,
    muted=false,
    audio=null,
    pausedFrom='fight',
    nextAction=null,
    score=0;

const keys=new Set();
const pressed=new Set();

const controls={
    arrowleft:'a',
    arrowright:'d',
    arrowup:'w',
    arrowdown:'s',
    ' ':'w',
    a:'a',
    d:'d',
    w:'w',
    s:'s',
    j:'j',
    k:'k',
    l:'l',
    u:'u'
};

// CHARACTER SELECTION

function select(i) {
    chosen=i;

    for(const b of $('roster').children) {
        b.setAttribute(
            'aria-pressed',
            String(+b.dataset.index===i)
        );
    }

    const c=roster[i];

    $('profile').innerHTML=
        '<div class="profile-top">'+
        '<img src="'+c.id+'.webp" alt="">'+
        '<div><h3>'+c.name+'</h3>'+
        '<span class="class">'+c.style+'</span>'+
        '</div></div>'+
        '<p>'+c.desc+'</p>'+
        '<dl><dt>Especial · L</dt>'+
        '<dd>'+c.special+'</dd>'+
        '<dt>Súper · U</dt>'+
        '<dd>'+c.super+'</dd></dl>'+
        '<div class="stats">'+
        [
            ['Velocidad',c.speed/6],
            ['Fuerza',c.power/15],
            ['Resistencia',c.hp/130]
        ].map(([n,v]) =>
            '<div class="stat"><span>'+n+'</span>'+
            '<div class="stat-track">'+
            '<i style="width:'+Math.round(v*100)+'%"></i>'+
            '</div></div>'
        ).join('')+
        '</div>';
}

roster.slice(0,6).forEach((c,i)=>{
    const b=document.createElement('button');

    b.className='fighter';
    b.dataset.index=i;

    b.innerHTML=
        '<img src="'+c.id+'.webp" alt="">'+
        '<span>'+c.name+'</span>';

    b.onclick=()=>select(i);

    $('roster').appendChild(b);
});

select(0);

// SOUND

function unlock() {
    if(muted) return;

    try {
        audio??=new(
            window.AudioContext ||
            window.webkitAudioContext
        )();

        audio.resume();
    } catch {}
}

function tone(f=180,t=.1,v=.08,kind='triangle') {
    if(muted||!audio) return;

    try {
        const o=audio.createOscillator();
        const g=audio.createGain();
        const now=audio.currentTime;

        o.type=kind;

        o.frequency.setValueAtTime(f,now);

        o.frequency.exponentialRampToValueAtTime(
            Math.max(30,f*.55),
            now+t
        );

        g.gain.setValueAtTime(v,now);

        g.gain.exponentialRampToValueAtTime(
            .001,
            now+t
        );

        o.connect(g);
        g.connect(audio.destination);

        o.start();
        o.stop(now+t);
    } catch {}
}

function fanfare() {
    [261,330,392,523].forEach((n,i)=>
        setTimeout(()=>tone(n,.24,.065),i*100)
    );
}

// GAME INITIALIZATION

function make(c,x,side) {
    const scale=
        c.id==='gufy'?1.27:
        c.id==='mariscal'?1.13:1;

    return {
        c,x,
        y:0,
        vy:0,
        vx:0,
        side,
        hp:c.hp,
        max:c.hp,
        energy:0,
        block:false,
        stun:0,
        atk:null,
        cool:0,
        walk:0,
        scale,
        flash:0
    };
}

function start() {
    unlock();

    difficulty=$('difficulty').value;
    mode=$('mode').value;

    score=0;
    match=0;

    order=roster.slice(0,6).filter(
        (_,i)=>i!==chosen
    );

    if(mode==='quick') {
        order=[
            order[Math.floor(Math.random()*order.length)]
        ];
    } else {
        order.push(roster[6],roster[7]);
    }

    $('menu').hidden=true;
    $('game').hidden=false;

    startFight();
}

function startFight() {
    player=make(roster[chosen],320,1);
    enemy=make(order[match],960,-1);

    clock=60;
    ready=2.3;
    elapsed=0;
    aiThink=0;
    aiIntent={};
    effects=[];
    shots=[];
    shake=0;

    phase='intro';

    keys.clear();
    pressed.clear();

    $('overlay').hidden=true;

    $('progress').textContent=
        (
            mode==='arcade'?
            'COMBATE '+(match+1)+' / '+order.length:
            'COMBATE RÁPIDO'
        )+' · '+enemy.c.arena;

    canvas.focus?.();
}

function showMenu() {
    phase='menu';

    keys.clear();
    pressed.clear();

    $('overlay').hidden=true;
    $('game').hidden=true;
    $('menu').hidden=false;
}

function overlay(title,sub,detail,label,action) {
    $('overline').textContent=sub;
    $('result').textContent=title;
    $('detail').textContent=detail;
    $('continue').textContent=label;

    nextAction=action;

    $('overlay').hidden=false;
}

function togglePause() {
    if(phase==='pause') {
        phase=pausedFrom;

        $('overlay').hidden=true;

        keys.clear();
        pressed.clear();

        return;
    }

    if(phase!=='fight'&&phase!=='intro') return;

    pausedFrom=phase;
    phase='pause';

    keys.clear();
    pressed.clear();

    overlay(
        'PAUSA',
        '',
        'El combate está detenido.',
        'Continuar',
        togglePause
    );
}

// BUTTONS

$('play').onclick=start;
$('back').onclick=showMenu;
$('menuBtn').onclick=showMenu;
$('continue').onclick=()=>nextAction?.();
$('pause').onclick=togglePause;

$('mute').onclick=()=>{
    muted=!muted;

    if(muted&&audio) {
        audio.suspend?.();
    } else {
        unlock();
    }

    $('mute').textContent=
        muted?'🔇 Silencio':'🔊 Sonido';

    $('mute').setAttribute(
        'aria-pressed',
        String(muted)
    );
};

$('full').onclick=()=>{
    if(document.fullscreenElement) {
        document.exitFullscreen?.();
    } else {
        $('app').requestFullscreen?.().catch?.(()=>{});
    }
};

// KEYBOARD CONTROLS

window.addEventListener('keydown',e=>{
    if(phase==='menu') return;

    const key=e.key.toLowerCase();

    if(key==='escape') {
        e.preventDefault();

        if(!e.repeat) togglePause();

        return;
    }

    if(!controls[key]) return;

    e.preventDefault();

    if(!keys.has(controls[key])) {
        pressed.add(controls[key]);
    }

    keys.add(controls[key]);
});

window.addEventListener('keyup',e=>{
    if(controls[e.key.toLowerCase()]) {
        keys.delete(controls[e.key.toLowerCase()]);
    }
});

window.addEventListener('blur',()=>{
    keys.clear();
    pressed.clear();

    if(phase==='fight'||phase==='intro') {
        togglePause();
    }
});

// TOUCHSCREEN CONTROLS

document.querySelectorAll('[data-key]').forEach(b=>{
    const k=b.dataset.key;

    b.addEventListener('pointerdown',e=>{
        e.preventDefault();

        unlock();

        b.setPointerCapture?.(e.pointerId);

        if(!keys.has(k)) pressed.add(k);

        keys.add(k);
        b.classList.add('active');
    });

    const release=()=>{
        keys.delete(k);
        b.classList.remove('active');
    };

    b.addEventListener('pointerup',release);
    b.addEventListener('pointercancel',release);
    b.addEventListener('lostpointercapture',release);
});

// COMBAT SYSTEM

const attackDef={
    punch:{
        dur:.32,hit:.11,range:118,damage:1
    },
    kick:{
        dur:.49,hit:.19,range:166,damage:1.4
    },
    special:{
        dur:.68,hit:.26,range:220,damage:1.65
    },
    super:{
        dur:1.12,hit:.42,range:270,damage:3.1
    }
};

function begin(f,type) {
    if(
        f.stun>0||
        f.atk||
        f.cool>0||
        f.hp<=0
    ) return false;

    if(type==='super'&&f.energy<100) {
        return false;
    }

    if(type==='super') f.energy=0;

    const d=attackDef[type];

    f.atk={type,t:0,hit:false,...d};

    f.block=false;

    tone(
        type==='super'?90:
        type==='special'?280:145,
        .12,.055,'sawtooth'
    );

    return true;
}

function damage(target,amount,from,kind) {
    if(target.hp<=0) return;

    const blocked=target.block&&target.y<=4;
    const actual=blocked?amount*.22:amount;

    target.hp=clamp(target.hp-actual,0,target.max);

    target.energy=clamp(
        target.energy+actual*.75,
        0,100
    );

    target.stun=
        blocked?.09:
        kind==='super'?.42:.19;

    target.flash=.13;

    target.x=clamp(
        target.x+
        from.side*(
            blocked?12:
            kind==='super'?62:25
        ),
        70,W-70
    );

    from.energy=clamp(
        from.energy+(
            kind==='super'?0:
            blocked?5:12
        ),
        0,100
    );

    shake=blocked?2:kind==='super'?12:5;

    tone(
        blocked?330:65,
        blocked?.08:.14,
        .10,
        'square'
    );

    for(let i=0;i<(kind==='super'?24:10);i++) {
        effects.push({
            x:target.x,
            y:FLOOR-target.y-110,
            vx:(Math.random()-.5)*650,
            vy:(Math.random()-.5)*500,
            t:.35+Math.random()*.25,
            color:blocked?'#77dbff':'#ffcf5e',
            r:2+Math.random()*6
        });
    }

    effects.push({
        text:blocked?'BLOQUEO':Math.round(actual).toString(),
        x:target.x,
        y:FLOOR-target.y-205,
        vx:0,
        vy:-55,
        t:.65,
        color:blocked?'#8be5ff':'#fff3b3'
    });
}

// SPECIAL PROJECTILES

function spawn(f,type) {
    let kind=
        f.c.id==='julio'?'tamale':
        f.c.id==='peluca'?'tornado':
        f.c.id==='olivares'?'nose':
        f.c.id==='cricri'?'card':
        f.c.id==='mariscal'?'claw':
        f.c.id==='gufy'?'rock':'orb';

    const count=
        f.c.id==='julio'&&type==='special'?3:1;

    for(let i=0;i<count;i++) {
        shots.push({
            owner:f,
            x:f.x+f.side*(56+i*35),
            y:FLOOR-f.y-110-i*24,
            vx:f.side*(type==='super'?900:670),
            ttl:1.8,
            kind,
            damage:f.c.power*(
                type==='super'?2.7:
                count===3?.72:1.7
            ),
            type
        });
    }
}

// COMPUTER OPPONENT

function ai(dt) {
    aiThink-=dt;

    if(aiThink>0) return;

    const diff={
        easy:.40,
        normal:.23,
        hard:.13
    }[difficulty];

    aiThink=diff+Math.random()*diff;

    const d=Math.abs(player.x-enemy.x);
    const r=Math.random();

    aiIntent={
        move:d>150?
            Math.sign(player.x-enemy.x):
            d<95&&r<.27?
            -Math.sign(player.x-enemy.x):0,

        block:!!player.atk&&r<(
            difficulty==='hard'?.65:
            difficulty==='easy'?.20:.42
        ),

        jump:player.y>45&&r<.2,

        attack:null
    };

    if(enemy.energy>=100&&r<.75&&d<330) {
        aiIntent.attack='super';
    } else if(d<115&&r<.78) {
        aiIntent.attack='punch';
    } else if(d<190&&r<.75) {
        aiIntent.attack='kick';
    } else if(d<620&&r<.38) {
        aiIntent.attack='special';
    }
}

function updateFighter(f,other,dt,intent) {
    if(f.hp<=0) return;

    f.stun=Math.max(0,f.stun-dt);
    f.cool=Math.max(0,f.cool-dt);
    f.flash=Math.max(0,f.flash-dt);

    f.energy=clamp(
        f.energy+dt*1.6,
        0,100
    );

    if(!f.atk) {
        f.side=other.x>=f.x?1:-1;
    }

    let move=0;

    f.block=false;

    if(!f.atk&&f.stun===0) {
        f.block=Boolean(intent.block)&&f.y<=0;

        move=f.block?0:intent.move||0;

        if(intent.jump&&f.y<=0&&!f.block) {
            f.vy=720;

            tone(260,.08,.035);
        }

        if(intent.attack&&!f.block) {
            begin(f,intent.attack);
        }
    }

    f.x=clamp(
        f.x+move*f.c.speed*60*dt,
        65,W-65
    );

    if(move) {
        f.walk+=dt*11;
    } else {
        f.walk*=.9;
    }

    if(f.y>0||f.vy>0) {
        f.y+=f.vy*dt;
        f.vy-=1700*dt;

        if(f.y<=0) {
            f.y=0;
            f.vy=0;
        }
    }

    if(f.atk) {
        const a=f.atk;

        a.t+=dt;

        const rush=
            a.type==='super'&&
            ['julio','olivares','gufy','mariscal']
                .includes(f.c.id);

        if(rush&&a.t>.17&&a.t<.64) {
            f.x=clamp(
                f.x+f.side*500*dt,
                65,W-65
            );
        }

        if(a.t>=a.hit&&!a.hitDone) {
            a.hitDone=true;

            if(
                a.type==='special'||
                (a.type==='super'&&!rush)
            ) {
                spawn(f,a.type);
            } else if(
                Math.abs(f.x-other.x)<=a.range*f.scale&&
                Math.abs(f.y-other.y)<125
            ) {
                damage(
                    other,
                    f.c.power*a.damage,
                    f,
                    a.type
                );
            }
        }

        if(a.t>=a.dur) {
            f.atk=null;

            f.cool=.10+(
                f===enemy&&difficulty==='easy'?.15:0
            );
        }
    }
}

// FIGHT RESULTS

function finish(win,draw=false) {
    if(phase!=='fight') return;

    phase='result';

    keys.clear();
    pressed.clear();

    if(win) {
        score++;
        fanfare();

        const lastMatch=match===order.length-1;

        overlay(
            lastMatch&&mode==='arcade'?
                '¡CAMPEÓN!':'¡VICTORIA!',

            enemy.c.name+' DERROTADO',

            lastMatch?
                'Has ganado '+score+' combate(s).':
                'Siguiente rival: '+order[match+1].name,

            lastMatch?
                'Volver a jugar':'Siguiente combate',

            lastMatch?
                start:
                ()=>{
                    match++;
                    startFight();
                }
        );

    } else {
        tone(95,.5,.1);

        overlay(
            draw?'EMPATE':'DERROTA',

            enemy.c.name,

            draw?
                'El tiempo terminó con la misma proporción de vida.':
                'Puedes volver a intentar este combate.',

            'Reintentar',

            startFight
        );
    }
}

function tick(dt) {
    elapsed+=dt;

    if(phase==='intro') {
        ready-=dt;

        if(ready<=0) {
            phase='fight';
            tone(520,.22,.06);
        }

        return;
    }

    if(phase!=='fight') return;

    clock-=dt;

    const intent={
        move:
            (keys.has('d')?1:0)-
            (keys.has('a')?1:0),

        block:keys.has('s'),

        jump:pressed.has('w'),

        attack:
            pressed.has('u')?'super':
            pressed.has('l')?'special':
            pressed.has('k')?'kick':
            pressed.has('j')?'punch':null
    };

    ai(dt);

    updateFighter(player,enemy,dt,intent);
    updateFighter(enemy,player,dt,aiIntent);

    pressed.clear();

    const separation=enemy.x-player.x;
    const min=72*(player.scale+enemy.scale)/2;

    if(
        Math.abs(separation)<min&&
        Math.abs(player.y-enemy.y)<100
    ) {
        const dir=Math.sign(separation)||1;
        const mid=(player.x+enemy.x)/2;

        player.x=clamp(mid-dir*min/2,65,W-65);
        enemy.x=clamp(mid+dir*min/2,65,W-65);
    }

    for(const s of shots) {
        s.x+=s.vx*dt;
        s.ttl-=dt;

        const target=
            s.owner===player?enemy:player;

        if(
            s.ttl>0&&
            Math.abs(s.x-target.x)<54*target.scale&&
            Math.abs(
                s.y-(FLOOR-target.y-110)
            )<74*target.scale
        ) {
            damage(
                target,
                s.damage,
                s.owner,
                s.type
            );

            s.ttl=0;
        }
    }

    shots=shots.filter(
        s=>s.ttl>0&&s.x>-60&&s.x<W+60
    );

    for(const e of effects) {
        e.x+=e.vx*dt;
        e.y+=e.vy*dt;

        if(!e.text) e.vy+=700*dt;

        e.t-=dt;
    }

    effects=effects.filter(e=>e.t>0);

    shake=Math.max(0,shake-dt*40);

    if(player.hp<=0||enemy.hp<=0||clock<=0) {
        const a=player.hp/player.max;
        const b=enemy.hp/enemy.max;

        finish(
            a>b,
            Math.abs(a-b)<.0001
        );
    }
}

// GRAPHICS FUNCTIONS

function rect(x,y,w,h,c) {
    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
}

function poly(points,color,stroke=null,line=3) {
    ctx.beginPath();

    points.forEach(([x,y],i)=>
        i?ctx.lineTo(x,y):ctx.moveTo(x,y)
    );

    ctx.closePath();

    ctx.fillStyle=color;
    ctx.fill();

    if(stroke) {
        ctx.strokeStyle=stroke;
        ctx.lineWidth=line;
        ctx.stroke();
    }
}

function ellipse(x,y,rx,ry,color,stroke=null,line=3) {
    ctx.beginPath();

    ctx.ellipse(
        x,y,rx,ry,
        0,0,Math.PI*2
    );

    ctx.fillStyle=color;
    ctx.fill();

    if(stroke) {
        ctx.strokeStyle=stroke;
        ctx.lineWidth=line;
        ctx.stroke();
    }
}

function line(points,color,width) {
    ctx.beginPath();

    points.forEach(([x,y],i)=>
        i?ctx.lineTo(x,y):ctx.moveTo(x,y)
    );

    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.lineCap='round';
    ctx.lineJoin='round';

    ctx.stroke();
}

function words(
    str,x,y,size,color='#fff',
    align='center',italic=false
) {
    ctx.font=
        (italic?'italic ':'')+
        '900 '+size+'px system-ui, sans-serif';

    ctx.textAlign=align;
    ctx.textBaseline='middle';
    ctx.lineWidth=5;
    ctx.strokeStyle='#0a0913';

    ctx.strokeText(str,x,y);

    ctx.fillStyle=color;
    ctx.fillText(str,x,y);
}

// ARENAS

let stageCache={};

function arenaBackground(id) {

    if(stageCache[id]) {
        ctx.drawImage(stageCache[id],0,0);
        return;
    }

    const palette={
        alestra:['#101b35','#54203b','#e85c63'],
        peluca:['#17112b','#4b1759','#f58a31'],
        olivares:['#111b3b','#15445e','#619df4'],
        julio:['#151328','#50342c','#ffd471'],
        arturito:['#14152d','#2e2053','#b68eff'],
        cricri:['#231b35','#372833','#ff7080'],
        gufy:['#091d1e','#264f35','#c9bc6b'],
        mariscal:['#142b46','#e76c59','#ffd4a1']
    }[id];

    const sky=ctx.createLinearGradient(0,0,0,H);

    sky.addColorStop(0,palette[0]);
    sky.addColorStop(.72,palette[1]);
    sky.addColorStop(1,'#131521');

    rect(0,0,W,H,sky);

    for(let i=0;i<55;i++) {
        let x=(i*197+39)%1280;
        let y=105+(i*73)%310;

        ellipse(
            x,y,
            1.8+(i%3),
            1.8+(i%3),
            palette[2]+'55'
        );
    }

    if(id==='gufy') {

        // GUFY: JUNGLE TEMPLE

        ellipse(950,180,80,80,'#d8d0a165');

        for(let i=0;i<13;i++) {
            const x=i*114-60;

            poly([
                [x,550],
                [x+40,130+(i*57)%130],
                [x+68,130+(i*57)%130],
                [x+90,550]
            ],i%2?'#112d27':'#183c2e');

            for(let j=0;j<4;j++) {
                ellipse(
                    x+45+(j-1)*35,
                    155+j*27,
                    80,30,
                    '#183a2d'
                );
            }
        }

        for(let i=0;i<6;i++) {
            rect(
                355-i*29,
                285+i*36,
                570+i*58,
                36,
                i%2?'#4b5640':'#647055'
            );

            line([
                [355-i*29,285+i*36],
                [925+i*29,285+i*36]
            ],'#969879',3);
        }

        rect(567,320,146,180,'#162e25');

        poly([
            [535,320],
            [640,220],
            [745,320]
        ],'#6a7255','#333524');

    } else if(id==='mariscal') {

        // EL MARISCAL: COASTAL PIER

        ellipse(870,235,115,115,'#ffcf88');
        rect(0,350,W,220,'#2d6576');

        for(let i=0;i<18;i++) {
            const y=365+i*10;

            line([
                [0,y],
                [350+(i%5)*50,y+2],
                [W,y]
            ],i%2?'#71a8af88':'#bad7bf55',2);
        }

        for(let i=0;i<9;i++) {
            let x=35+i*150;

            rect(x,365,16,180,'#4b2b39');
            ellipse(x+8,365,14,6,'#b17a64');
        }

        rect(0,470,W,114,'#895649');

        for(let i=0;i<12;i++) {
            line([
                [0,480+i*9],
                [W,480+i*9]
            ],'#4d3440',2);
        }

        rect(0,480,W,8,'#b88566');

    } else if(id==='julio') {

        // JULIO G: LIMA MARKET

        for(let i=0;i<11;i++) {
            let x=i*128-30;
            let h=100+(i*39)%180;

            rect(
                x,480-h,115,h,
                i%2?'#453444':'#342b3c'
            );

            for(let j=0;j<3;j++) {
                rect(
                    x+15+j*31,
                    485-h,
                    14,23,
                    '#dca65d66'
                );
            }
        }

        for(let i=0;i<4;i++) {
            let x=35+i*315;

            poly([
                [x,310],
                [x+280,310],
                [x+300,356],
                [x-10,356]
            ],i%2?'#b43945':'#b96c37');

            rect(x,356,280,148,'#302632');
            rect(x+12,376,256,90,'#72523a');

            for(let j=0;j<5;j++) {
                ellipse(
                    x+30+j*48,
                    450,17,8,
                    '#e9ce88'
                );
            }

            rect(x,488,280,18,'#c69e66');

            words(
                i===2?'TAMALES':'MERCADO',
                x+140,335,22,'#ffd58a'
            );
        }

    } else if(id==='olivares'||id==='cricri') {

        // FOOTBALL STADIUM / WRESTLING ARENA

        for(let row=0;row<5;row++) {

            rect(
                0,225+row*49,W,45,
                row%2?'#27344e':'#21263b'
            );

            for(let j=0;j<45;j++) {
                let x=j*30+(row%2)*14;
                let y=233+row*49;

                ellipse(
                    x,y,6,7,
                    [
                        '#b99981',
                        '#5d88ae',
                        '#ce6072',
                        '#d6c4a5'
                    ][(j+row*3)%4]
                );

                rect(x-7,y+7,14,12,'#4d5270');
            }
        }

        for(let i=0;i<4;i++) {

            let x=60+i*370;

            line([
                [x,80],[x,210]
            ],'#547095',7);

            for(let k=0;k<5;k++) {
                ellipse(
                    x-30+k*15,
                    90,8,8,
                    '#e5f0ff'
                );
            }
        }

        if(id==='cricri') {

            for(let i=0;i<3;i++) {
                line([
                    [40,390+i*30],
                    [1240,390+i*30]
                ],[
                    '#e34f5a',
                    '#e0e0e3',
                    '#5979d0'
                ][i],6);
            }

            rect(42,345,18,220,'#b72942');
            rect(1220,345,18,220,'#b72942');

        } else {
            rect(0,492,W,85,'#23644e');

            line([
                [0,535],[1280,535]
            ],'#79ba94',3);
        }

    } else if(id==='arturito') {

        // ARTURITO: ARCADE

        for(let i=0;i<7;i++) {

            let x=38+i*180;

            poly([
                [x,235],
                [x+120,210],
                [x+145,515],
                [x,515]
            ],'#26203e','#675492',4);

            rect(x+13,257,100,92,'#120e26');

            rect(
                x+20,266,86,74,
                [
                    '#523cc0',
                    '#ad385d',
                    '#276e91'
                ][i%3]
            );

            for(let j=0;j<5;j++) {
                rect(
                    x+27+j*14,
                    290+(j%2)*14,
                    8,8,
                    '#f2ce66'
                );
            }

            rect(x+10,375,115,19,'#9d70c8');

            ellipse(x+38,384,6,6,'#ffcb65');
            ellipse(x+86,384,5,5,'#ed5f7d');
        }

    } else {

        // ALESTRA TV STUDIO / PELUCA ROCK FESTIVAL

        for(let i=0;i<8;i++) {
            const x=70+i*165;

            poly([
                [x,75],
                [x+30,75],
                [x+180,500],
                [x-130,500]
            ],palette[2]+'18');

            ellipse(x+15,83,18,10,palette[2]);

            line([
                [x,65],[x,510]
            ],'#bfc2ed18',4);
        }

        rect(270,175,740,234,'#111321');

        ctx.strokeStyle=palette[2];
        ctx.lineWidth=4;

        ctx.strokeRect(270,175,740,234);

        for(let i=0;i<12;i++) {
            rect(
                290+i*60,192,34,200,
                palette[2]+'13'
            );
        }

        words(
            id==='alestra'?'ALESTRA TV':'ROCK EN VIVO',
            640,275,59,
            '#f8d57a',
            'center',
            true
        );

        words(
            'SUPER AMANERADOS',
            640,349,24,'#e9e4ef'
        );

        for(let x of [55,1100]) {
            rect(x,310,125,220,'#111423');

            ellipse(
                x+62,365,42,42,
                '#3d354e','#6d5879'
            );

            ellipse(
                x+62,463,44,44,
                '#2e293d','#6d5879'
            );
        }
    }

    const ground=ctx.createLinearGradient(0,530,0,H);

    ground.addColorStop(0,'#343041');
    ground.addColorStop(.4,'#211f2e');
    ground.addColorStop(1,'#111522');

    rect(0,540,W,H-540,ground);

    line([
        [0,540],[W,540]
    ],palette[2],4);

    for(let i=-8;i<=8;i++) {
        line([
            [640+i*70,540],
            [640+i*180,720]
        ],'#a29eb82a',2);
    }

    for(let i=1;i<6;i++) {
        line([
            [0,540+i*i*6],
            [W,540+i*i*6]
        ],'#b8a9bc21',2);
    }

    const bg=document.createElement('canvas');

    bg.width=W;
    bg.height=H;

    bg.getContext('2d').drawImage(canvas,0,0);

    stageCache[id]=bg;
}

// CHARACTER RENDERING

function limb(points,color,w=24) {

    line(points,'#100e1b',w+9);
    line(points,color,w);

    line(
        points.map(([x,y])=>[x-2,y-3]),
        '#ffffff20',
        w*.24
    );
}

function horns() {

    poly([
        [-36,-186],
        [-65,-199],
        [-79,-230],
        [-75,-257],
        [-60,-237],
        [-40,-225],
        [-19,-219]
    ],'#f1d5a0','#42271d',4);

    poly([
        [29,-193],
        [60,-208],
        [73,-235],
        [69,-262],
        [57,-239],
        [34,-226],
        [16,-219]
    ],'#f7dfae','#42271d',4);
}

// BOSSES

function bossHead(f) {

    if(f.c.id==='gufy') {

        ellipse(0,-193,61,59,'#453b39','#17141a',6);
        ellipse(-44,-190,19,25,'#5b4b46','#1e181c');
        ellipse(44,-190,19,25,'#5b4b46','#1e181c');
        ellipse(0,-184,43,43,'#826c57','#30241f');

        poly([
            [-39,-206],
            [-10,-216],
            [0,-207],
            [16,-217],
            [39,-204],
            [30,-192],
            [-29,-192]
        ],'#40332c');

        ellipse(-15,-199,6,5,'#f4cb51');
        ellipse(15,-199,6,5,'#f4cb51');
        ellipse(0,-175,15,10,'#4e3936');
        ellipse(0,-160,25,11,'#281a1d');

        line([
            [-18,-160],[18,-160]
        ],'#e5c5a5',5);

    } else {

        // EL MARISCAL
        // Chubby man in his 50s in a red crab costume.

        ellipse(0,-190,65,61,'#d9513d','#471c25',6);
        ellipse(0,-183,49,47,'#a26250','#733a35',3);
        ellipse(0,-187,47,43,'#e4ad82','#733a35',3);

        poly([
            [-43,-202],
            [-43,-217],
            [-29,-223],
            [-24,-211],
            [-35,-195]
        ],'#8c8580');

        poly([
            [43,-202],
            [43,-217],
            [29,-223],
            [24,-211],
            [35,-195]
        ],'#8c8580');

        line([
            [-22,-214],[-7,-217],
            [13,-215],[24,-212]
        ],'#9c6b58',2);

        line([
            [-17,-209],[0,-211],[16,-209]
        ],'#ad7863',2);

        ellipse(-30,-184,13,12,'#d99775');
        ellipse(30,-184,13,12,'#d99775');

        line([
            [-27,-201],[-17,-205],[-9,-202]
        ],'#54433d',4);

        line([
            [9,-202],[17,-205],[27,-201]
        ],'#54433d',4);

        ellipse(-15,-195,5,4,'#241e22');
        ellipse(15,-195,5,4,'#241e22');

        line([
            [-25,-190],[-20,-188],[-12,-188]
        ],'#a16858',2);

        line([
            [12,-188],[20,-188],[25,-190]
        ],'#a16858',2);

        ellipse(0,-184,10,7,'#ca8866','#a56b54',2);

        line([
            [-19,-171],[-7,-174],
            [8,-174],[19,-170]
        ],'#74342c',4);

        line([
            [-22,-162],[-9,-157],
            [9,-157],[22,-162]
        ],'#a56b54',2);

        line([
            [-17,-151],[0,-146],[16,-151]
        ],'#955644',2);

        line([
            [-46,-230],[-57,-250]
        ],'#c83b31',10);

        line([
            [46,-230],[57,-250]
        ],'#c83b31',10);

        ellipse(-57,-251,13,13,'#fff1d7','#7e2b2c');
        ellipse(57,-251,13,13,'#fff1d7','#7e2b2c');

        ellipse(-57,-251,5,6,'#351d2a');
        ellipse(57,-251,5,6,'#351d2a');
    }
}

function fighter(f) {

    const a=f.atk;
    const type=a?.type;

    const progress=
        a?Math.min(1,a.t/a.dur):0;

    const action=
        a?Math.sin(Math.PI*progress):0;

    ctx.save();

    ctx.globalAlpha=.38;

    ellipse(
        f.x,FLOOR+5,
        65*f.scale*(1-f.y/800),
        12,'#000'
    );

    ctx.restore();

    ctx.save();

    ctx.translate(f.x,FLOOR-f.y);
    ctx.scale(f.side*f.scale,f.scale);

    let walk=Math.sin(f.walk)*12;

    let bob=
        f.stun?5:
        Math.sin(elapsed*6+f.x)*2;

    if(f.hp<=0) {
        ctx.rotate(-1.35);
        ctx.translate(0,-20);
    } else if(f.stun) {
        ctx.rotate(-.10);
    }

    if(f.flash>0) ctx.globalAlpha=.72;

    const c=f.c;
    const col=c.color;
    const dark=c.dark;
    const skin=c.skin;
    const heavy=c.id==='mariscal';

    const leg=
        type==='kick'?action:0;

    const reach=
        type==='punch'||type==='super'?
        action:
        type==='special'?action*.7:0;

    const crouch=f.block?24:0;

    ctx.translate(0,bob+crouch);

    // Legs

    limb([
        [-15,-95],
        [-30-walk,-48],
        [-40-walk,-9-crouch]
    ],dark,heavy?34:27);

    limb([
        [-40-walk,-9-crouch],
        [-25-walk,-5-crouch]
    ],'#25232c',24);

    limb([
        [17,-95],
        [27+walk+leg*55,-49-leg*31],
        [40+walk+leg*94,-10-crouch-leg*59]
    ],c.id==='gufy'?dark:'#34394c',heavy?35:29);

    limb([
        [40+walk+leg*94,-10-crouch-leg*59],
        [58+walk+leg*94,-5-crouch-leg*59]
    ],'#222334',23);

    // Back arm

    limb([
        [-29,-148],
        [-56,-114],
        [-28,-109]
    ],dark,25);

    // Body

    poly([
        [-39,-158],
        [32,-158],
        [47,-137],
        [28,-94],
        [-29,-94],
        [-45,-131]
    ],col,'#151321',6);

    poly([
        [-30,-152],
        [-4,-147],
        [-16,-100],
        [-29,-100]
    ],'#ffffff26');

    rect(-25,-103,52,12,dark);

    if(c.id==='cricri') {
        for(let i=0;i<3;i++) {
            rect(-25+i*20,-150,9,47,'#282936');
        }
    }

    if(c.id==='julio') {
        poly([
            [-23,-146],
            [24,-146],
            [28,-100],
            [-27,-100]
        ],'#e1c18d','#715636',2);
    }

    if(c.id==='arturito') {
        words('AG',0,-127,19,'#d9c8ff');
    }

    if(heavy) {

        for(let i=0;i<3;i++) {
            limb([
                [-45,-137+i*15],
                [-80,-115+i*15],
                [-95,-123+i*15]
            ],'#b73331',14);
        }

        ellipse(
            0,-122,66,47,
            '#db483d','#4b2630',5
        );

        ellipse(
            0,-117,49,34,
            '#f15b49','#9e3029',3
        );

        line([
            [-39,-124],
            [-19,-120],
            [19,-120],
            [39,-124]
        ],'#a7352f',3);

        line([
            [-33,-105],
            [0,-99],
            [33,-105]
        ],'#a7352f',3);
    }

    // Attacking arm

    const elbow=[
        43+reach*24,
        -132-(f.block?18:0)
    ];

    const hand=[
        62+reach*79,
        -154+
        (type==='punch'?12:0)-
        (f.block?35:0)
    ];

    limb([
        [30,-146],
        elbow,
        hand
    ],col,27);

    ellipse(
        hand[0],hand[1],
        16,18,
        skin,'#211827',4
    );

    // Crab claws

    if(c.id==='mariscal') {

        ellipse(
            hand[0]+10,hand[1],
            29,25,
            '#ed513e','#4c242a',4
        );

        poly([
            [hand[0]+17,hand[1]-10],
            [hand[0]+50,hand[1]-32],
            [hand[0]+47,hand[1]-4],
            [hand[0]+23,hand[1]+5]
        ],'#f76b4d','#4b242b',3);

        poly([
            [hand[0]+20,hand[1]+5],
            [hand[0]+48,hand[1]+9],
            [hand[0]+44,hand[1]+29],
            [hand[0]+17,hand[1]+19]
        ],'#d63e37','#4b242b',3);
    }

    // Character faces

    if(c.boss) {

        bossHead(f);

    } else {

        const img=images[c.id];

        if(img?.complete&&img.naturalWidth) {

            const h=
                c.id==='arturito'?128:
                c.id==='alestra'?119:110;

            const w=
                h*img.naturalWidth/img.naturalHeight;

            ctx.drawImage(
                img,
                -w/2,
                -157-h+13,
                w,h
            );

        } else {
            ellipse(
                0,-194,43,47,
                skin,'#181421'
            );
        }
    }

    // JULIO G SUPERPOWER: BULL HORNS

    if(c.id==='julio'&&type==='super') {

        ctx.save();

        ctx.translate(0,-15);
        ctx.scale(
            1+action*.16,
            1+action*.1
        );

        horns();

        ctx.restore();

        line([
            [-80,-100],
            [-110,-65],
            [-75,-40]
        ],'#ffdc7b',5);
    }

    if(f.block) {

        ctx.strokeStyle='#83d9ff88';
        ctx.lineWidth=5;

        ctx.beginPath();

        ctx.arc(
            12,-135,90,
            -Math.PI/2,
            Math.PI/2
        );

        ctx.stroke();
    }

    if(type==='super') {

        ctx.strokeStyle='#ffca5b88';
        ctx.lineWidth=5;

        ctx.beginPath();

        ctx.ellipse(
            0,-112,
            90+action*22,
            135+action*10,
            0,0,Math.PI*2
        );

        ctx.stroke();
    }

    ctx.restore();
}

// PROJECTILE GRAPHICS

function projectile(s) {

    ctx.save();

    ctx.translate(s.x,s.y);

    ctx.rotate(
        s.ttl*5*(s.vx>0?1:-1)
    );

    if(s.kind==='tamale') {

        ellipse(
            0,0,23,12,
            '#eac76e','#65452f',3
        );

        poly([
            [-23,0],
            [-32,-11],
            [-21,-13],
            [-17,0],
            [-32,13]
        ],'#91a345','#465b35',2);

        line([
            [-4,-11],[-4,11]
        ],'#9a753d',3);

    } else if(s.kind==='card') {

        rect(-13,-20,26,40,'#fe524d');
        rect(-8,-15,16,30,'#ffd16a');

    } else if(s.kind==='rock') {

        poly([
            [-21,-15],
            [8,-24],
            [25,-5],
            [18,18],
            [-11,22],
            [-28,2]
        ],'#a49a7d','#4e493c',4);

    } else if(s.kind==='claw') {

        poly([
            [-25,0],
            [-12,-23],
            [22,-18],
            [4,0],
            [22,18],
            [-12,23]
        ],'#f55e42','#7e2927',4);

    } else {

        ellipse(
            0,0,21,21,
            s.owner.c.color,
            '#ffda7c',4
        );

        ellipse(0,0,9,9,'#fff5c7');
    }

    ctx.restore();
}

// HEALTH AND SUPERPOWER BARS

function meter(x,y,w,h,value,color,reverse=false) {

    rect(x,y,w,h,'#141624');

    rect(
        x+2,y+2,
        w-4,h-4,
        '#434050'
    );

    const size=
        (w-4)*clamp(value,0,1);

    rect(
        reverse?x+w-2-size:x+2,
        y+2,
        size,h-4,color
    );

    rect(
        reverse?x+w-2-size:x+2,
        y+2,
        size,5,'#ffffff44'
    );

    ctx.strokeStyle='#b4a388';
    ctx.lineWidth=1.5;

    ctx.strokeRect(x,y,w,h);
}

function hud() {

    rect(0,0,W,105,'#090b17dd');

    let w=467;

    words(
        player.c.name.toUpperCase(),
        43,23,25,'#fff','left',true
    );

    words(
        enemy.c.name.toUpperCase(),
        1237,23,25,'#fff','right',true
    );

    meter(
        40,43,w,26,
        player.hp/player.max,
        '#8ce04c'
    );

    meter(
        773,43,w,26,
        enemy.hp/enemy.max,
        '#8ce04c',true
    );

    meter(
        40,76,w,11,
        player.energy/100,
        player.energy>=100?'#ffd45d':'#77bce9'
    );

    meter(
        773,76,w,11,
        enemy.energy/100,
        enemy.energy>=100?'#ffd45d':'#77bce9',
        true
    );

    words(
        player.energy>=100?
            '¡SÚPER LISTO!':
            'SÚPER '+Math.floor(player.energy)+'%',
        40,99,13,
        '#e6d8b6','left'
    );

    words(
        'SÚPER '+Math.floor(enemy.energy)+'%',
        1240,99,13,
        '#e6d8b6','right'
    );

    poly([
        [559,5],
        [721,5],
        [707,94],
        [573,94]
    ],'#252432','#e9b94e',3);

    words(
        String(
            Math.max(0,Math.ceil(clock))
        ).padStart(2,'0'),

        640,43,54,

        clock<10?'#ff625e':'#fff3bb'
    );

    words(
        'TIEMPO',
        640,80,13,'#f5d9a0'
    );

    words(
        enemy.c.arena.toUpperCase(),
        640,125,16,'#d5c9b3'
    );

    if(enemy.c.boss) {
        words(
            enemy.c.id==='mariscal'?
                'JEFE FINAL':'JEFE',

            640,151,17,
            '#ffac51'
        );
    }
}

// MAIN RENDERING

function render() {

    if(phase==='menu'||!player) return;

    ctx.clearRect(0,0,W,H);

    arenaBackground(enemy.c.id);

    ctx.save();

    if(shake>0) {
        ctx.translate(
            (Math.random()-.5)*shake,
            (Math.random()-.5)*shake*.5
        );
    }

    [player,enemy]
        .sort((a,b)=>a.y-b.y)
        .forEach(fighter);

    shots.forEach(projectile);

    for(const e of effects) {

        ctx.save();

        ctx.globalAlpha=Math.min(1,e.t*4);

        if(e.text) {

            words(
                e.text,
                e.x,e.y,
                25,e.color,
                'center',true
            );

        } else {

            ellipse(
                e.x,e.y,
                e.r,e.r,e.color
            );
        }

        ctx.restore();
    }

    ctx.restore();

    hud();

    if(phase==='intro') {

        words(
            ready>1.05?
                'COMBATE '+(match+1):
                '¡A LUCHAR!',

            640,330,70,
            '#ffce60',
            'center',
            true
        );

        words(
            player.c.name+' VS '+enemy.c.name,
            640,395,29,'#fff'
        );
    }
}

// MAIN GAME LOOP

function frame(ms) {

    if(!last) last=ms;

    let dt=Math.min(
        .08,
        (ms-last)/1000
    );

    last=ms;

    if(phase==='fight'||phase==='intro') {

        acc+=dt;

        while(acc>=1/60) {

            tick(1/60);

            acc-=1/60;
        }

    } else {
        acc=0;
    }

    render();

    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
