"use strict";
// ======================= MOTOR DE PARTIDO + GRÁFICOS 2D =======================
(function(){
const U=BM.U, E=BM.E;
const M = BM.M = {};
const MENT_ATK=[0.72,1,1.3], MENT_CONC=[0.85,1,1.18];
const GROUP_W={att:{DEL:1,MED:.5,DEF:.12,POR:0},def:{DEF:1,MED:.5,DEL:.1,POR:.35},mid:{MED:1,DEL:.35,DEF:.35,POR:0}};

function hexToRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return [(n>>16)&255,(n>>8)&255,n&255];}
function cdist(a,b){const x=hexToRgb(a),y=hexToRgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]);}
M.cdist=cdist;

class Match{
  constructor(hId,aId,opts={}){
    const S=E.get(); this.S=S; this.opts=opts;
    this.minute=0; this.added=U.ri(2,5); this.events=[]; this.ended=false; this.half=1;
    this.score=[0,0]; this.st={poss:[0,0],shots:[0,0],ont:[0,0],cards:[0,0],corners:[0,0]};
    this.derby=E.isDerby(hId,aId);
    this.sides=[this.makeSide(hId,0),this.makeSide(aId,1)];
    const H=this.sides[0].club, A=this.sides[1].club;
    // altura
    this.altPen=[0,0];
    const dAlt=H.alt-A.alt; if(dAlt>1500) this.altPen[1]=U.clamp(dAlt/2600,0,1.4);
    // kits
    this.kit=[{c:H.c1,b:H.c2,n:H.c3},{c:A.c1,b:A.c2,n:A.c3}];
    if(cdist(H.c1,A.c1)<120){ this.kit[1]={c:A.c2,b:A.c1,n:A.c1}; if(cdist(H.c1,A.c2)<120) this.kit[1]={c:'#222222',b:A.c1,n:'#ffffff'}; }
    this.recalc();
  }
  makeSide(cid,idx){
    const S=this.S, c=E.club(cid);
    if(!E.validLineup(c)) c.lineup=(cid===S.userClub?E.fillLineup(c):E.autoLineup(cid,c.formation));
    const slots=BM.FORMATIONS[c.formation];
    const on=c.lineup.map((id,i)=>{const p=S.players[id]; return p?{p,slot:i,pos:slots[i][0],fx:slots[i][1],fy:slots[i][2],fit:p.fit,rt:6.3,g:0,as:0,y:0,red:false,inj:0,out:false}:null;}).filter(Boolean);
    const bench=E.bench(cid,c.lineup).map(p=>({p}));
    return {idx,club:c,on,bench,subs:0,ment:cid===S.userClub?(c.mentality??1):1,used:[]};
  }
  active(side){return side.on.filter(x=>!x.red&&!x.out);}
  recalc(){
    this.str=this.sides.map((sd,i)=>{
      const act=this.active(sd); const t={att:0,def:0,mid:0}, w={att:0,def:0,mid:0}; let gk=30;
      act.forEach(m=>{
        const g=BM.POS_GROUP[m.pos]; let r=E.slotRating(m.p,m.pos)*(0.78+0.22*m.fit/100)*(0.95+m.p.morale/1000);
        if(g==='POR') gk=E.ovr(m.p,'POR')*(m.p.pos==='POR'?1:0.5);
        for(const k in t){const ww=GROUP_W[k][g]; t[k]+=r*ww; w[k]+=ww;}
      });
      const miss=11-act.length; const f=1-miss*0.07;
      const c=sd.club; let bonus=1;
      if(i===0) bonus*=1.045+(c.std.pitch||0)*0.006+(c.std.screen||0)*0.003;
      if(c.id===this.S.userClub) bonus*=1+(c.fac.analysis||0)*0.008;
      if(this.derby) bonus*=1+(c.fac.psych||0)*0.006;
      const alt=1-this.altPen[i]*(this.minute>60?0.09:0.055);
      const k=bonus*alt*f;
      return {att:t.att/(w.att||1)*k,def:t.def/(w.def||1)*k,mid:t.mid/(w.mid||1)*k,gk};
    });
  }
  pickShooter(sd){
    const act=this.active(sd).filter(m=>m.pos!=='POR');
    const wpos={DC:5,ED:3,EI:3,MCO:3,MC:1.4,MCD:.6,LD:.45,LI:.45,DFC:.35};
    return U.wpick(act,m=>(wpos[m.pos]||.5)*Math.pow(m.p.a.tir/50,2));
  }
  pickAssist(sd,shooter){
    const act=this.active(sd).filter(m=>m!==shooter&&m.pos!=='POR');
    if(!act.length||Math.random()<0.22) return null;
    return U.wpick(act,m=>Math.pow(m.p.a.pas/50,2)*(BM.POS_GROUP[m.pos]==='DEF'?0.5:1.2));
  }
  gkOf(sd){return this.active(sd).find(m=>m.pos==='POR')||this.active(sd)[0];}
  ev(o){o.min=this.minute; this.events.push(o); return o;}
  // simula un minuto; devuelve eventos de ese minuto
  simMinute(){
    if(this.ended) return [];
    this.minute++; const evs=[]; const m=this.minute;
    // IA ajusta mentalidad
    this.sides.forEach((sd,i)=>{ if(sd.club.id===this.S.userClub&&this.opts.interactive) return;
      const diff=this.score[i]-this.score[1-i]; sd.ment=m>65&&diff<0?2:m>75&&diff>0?0:1; });
    if(m%5===0) this.recalc();
    const [h,a]=this.str;
    const ph=U.clamp(Math.pow(h.mid,2.5)/(Math.pow(h.mid,2.5)+Math.pow(a.mid,2.5))+(this.sides[0].ment-this.sides[1].ment)*0.015,0.25,0.75);
    const pt=Math.random()<ph?0:1; this.st.poss[pt]++; this.possTeam=pt;
    const T=this.str[pt], O=this.str[1-pt], sdT=this.sides[pt], sdO=this.sides[1-pt];
    const pShot=0.2*Math.pow(T.att/O.def,1.9)*MENT_ATK[sdT.ment]*MENT_CONC[sdO.ment];
    if(Math.random()<pShot){
      const sh=this.pickShooter(sdT); const as=this.pickAssist(sdT,sh); const gk=this.gkOf(sdO);
      const pen=Math.random()<0.035;
      const q=sh.p.a.tir*0.62+sh.p.a.reg*0.18+sh.p.a.men*0.2;
      let pg=pen?0.76:U.clamp(0.1*Math.pow(q/Math.max(25,O.gk),1.3),0.04,0.3);
      const r=Math.random(); let out;
      if(r<pg) out='goal'; else if(Math.random()<0.42) out='save'; else if(Math.random()<0.06) out='post'; else out='miss';
      this.st.shots[pt]++; if(out==='goal'||out==='save') this.st.ont[pt]++;
      if(out!=='goal'&&Math.random()<0.3) this.st.corners[pt]++;
      const e=this.ev({type:'shot',team:pt,out,sh,as,gk,pen});
      if(out==='goal'){ this.score[pt]++; sh.g++; sh.rt+=1.1; if(as){as.as++;as.rt+=0.6;} gk.rt-=0.35; }
      else if(out==='save'){ gk.rt+=0.22; sh.rt+=0.05; }
      else sh.rt-=0.05;
      evs.push(e);
    }
    // tarjetas
    for(let i=0;i<2;i++){
      const sd=this.sides[i]; const act=this.active(sd);
      if(Math.random()<0.0042*(this.derby?1.5:1)){
        const pl=U.wpick(act,x=>(BM.POS_GROUP[x.pos]==='DEF'?2:BM.POS_GROUP[x.pos]==='MED'?1.5:0.7)*(110-x.p.a.men)/50);
        if(pl){ pl.y++; pl.rt-=0.3; this.st.cards[i]++; if(pl.y>=2){pl.red=true;pl.rt-=1.2; evs.push(this.ev({type:'red',team:i,pl,second:true})); this.recalc();} else evs.push(this.ev({type:'yellow',team:i,pl})); }
      } else if(Math.random()<0.00025){ const pl=U.pick(act); if(pl&&pl.pos!=='POR'){pl.red=true;pl.rt-=1.5;evs.push(this.ev({type:'red',team:i,pl}));this.recalc();} }
      if(Math.random()<0.0009){ const pl=U.pick(this.active(sd)); if(pl&&!pl.inj){pl.inj=U.ri(1,5); evs.push(this.ev({type:'injury',team:i,pl}));
          if(!(this.opts.interactive&&sd.club.id===this.S.userClub)) this.autoSub(sd,pl); } }
    }
    // cansancio
    this.sides.forEach((sd,i)=>this.active(sd).forEach(x=>{x.fit=Math.max(15,x.fit-(0.27+this.altPen[i]*0.14)*(1-(sd.club.fac.nutrition||0)*0.03)*(x.pos==='POR'?0.3:1)*(1.1-x.p.a.fis/400));}));
    // cambios de la IA
    if(m===60||m===72||m===80) this.sides.forEach(sd=>{ if(this.opts.interactive&&sd.club.id===this.S.userClub) return; const tired=this.active(sd).filter(x=>x.pos!=='POR').sort((a,b)=>a.fit-b.fit)[0]; if(tired&&tired.fit<70) this.autoSub(sd,tired); });
    if(m===45&&!this.htDone){ evs.push({type:'ht',min:45}); }
    if(m>=90+this.added){ this.ended=true; evs.push({type:'end',min:m}); this.finishRatings(); }
    return evs;
  }
  autoSub(sd,outM){
    if(sd.subs>=5||!sd.bench.length) return null;
    let best=null,bv=-1; sd.bench.forEach(b=>{const v=E.slotRating(b.p,outM.pos); if(v>bv){bv=v;best=b;}});
    return best?this.sub(sd,outM,best):null;
  }
  sub(sd,outM,inB){
    if(sd.subs>=5) return null;
    const nm={p:inB.p,slot:outM.slot,pos:outM.pos,fx:outM.fx,fy:outM.fy,fit:inB.p.fit,rt:6.2,g:0,as:0,y:0,red:false,inj:0,out:false};
    outM.out=true; sd.used.push(outM); sd.on[sd.on.indexOf(outM)]=nm; sd.bench=sd.bench.filter(b=>b!==inB); sd.subs++;
    const e=this.ev({type:'sub',team:sd.idx,outM,inM:nm}); this.recalc(); this.lastSub=e; return e;
  }
  finishRatings(){
    this.sides.forEach((sd,i)=>{
      const res=Math.sign(this.score[i]-this.score[1-i]);
      sd.on.concat(sd.used).forEach(m=>{ m.rt=U.clamp(m.rt+res*0.3+U.gauss()*0.35+(BM.POS_GROUP[m.pos]==='DEF'||m.pos==='POR'?(this.score[1-i]===0?0.5:-0.12*this.score[1-i]):0),3,10); });
    });
  }
  runToEnd(){ while(!this.ended) this.simMinute(); }
  result(){
    const pstats=[];
    this.sides.forEach(sd=>sd.on.concat(sd.used).forEach(m=>pstats.push({id:m.p.id,g:m.g,as:m.as,rt:m.rt,fit:m.fit,inj:m.inj,red:m.red,y:m.y>0&&!m.red})));
    return {hg:this.score[0],ag:this.score[1],pstats};
  }
  mvp(){let b=null; this.sides.forEach(sd=>sd.on.concat(sd.used).forEach(m=>{if(!b||m.rt>b.rt)b=m;})); return b;}
}
M.Match=Match;
M.quickSim=(h,a)=>{const m=new Match(h,a,{}); m.runToEnd(); return m.result();};

// ---------- Comentarios ----------
const C={
  goal:['¡GOOOOL de {p}! Definición perfecta.','¡GOOOL! {p} la manda a guardar.','¡Golazo de {p}! El estadio explota.','¡GOL! {p} no perdona dentro del área.'],
  goalA:[' Asistencia de {a}.',' Gran pase de {a}.',' La jugada la armó {a}.'],
  pen:['¡Penal! {p} lo cambia por gol.'],
  save:['¡Atajadón de {g}! Le negó el gol a {p}.','{p} remata al arco, contiene {g}.','Tiro de {p}, bien parado {g}.'],
  miss:['{p} prueba de lejos... se va desviado.','¡Uff! {p} la tira por arriba del travesaño.','{p} define cruzado, afuera por poco.'],
  post:['¡PALO! El remate de {p} pega en el poste.'],
  yellow:['Amarilla para {p} por una entrada fuerte.','{p} ve la amarilla.'],
  red:['¡ROJA! {p} se va expulsado.'],
  red2:['Segunda amarilla para {p}... ¡expulsado!'],
  injury:['{p} queda tendido en el césped, parece lesionado.'],
  sub:['Cambio: entra {i}, sale {o}.'],
};
M.comment=(e)=>{
  const f=(arr,o)=>U.pick(arr).replace('{p}',o.p||'').replace('{g}',o.g||'').replace('{a}',o.a||'').replace('{i}',o.i||'').replace('{o}',o.o||'');
  if(e.type==='shot'){
    const o={p:e.sh.p.name,g:e.gk?e.gk.p.name:'el arquero',a:e.as?e.as.p.name:''};
    if(e.out==='goal') return (e.pen?f(C.pen,o):f(C.goal,o))+(e.as&&!e.pen?f(C.goalA,o):'');
    return f(C[e.out],o);
  }
  if(e.type==='yellow') return f(C.yellow,{p:e.pl.p.name});
  if(e.type==='red') return f(e.second?C.red2:C.red,{p:e.pl.p.name});
  if(e.type==='injury') return f(C.injury,{p:e.pl.p.name});
  if(e.type==='sub') return f(C.sub,{i:e.inM.p.name,o:e.outM.p.name});
  return '';
};

// ======================= VISTA 2D =======================
const SEC_PER_MIN=0.55;
class View{
  constructor(match,canvas,hooks){
    this.m=match; this.cv=canvas; this.cx=canvas.getContext('2d'); this.h=hooks||{};
    this.speed=1; this.paused=false; this.clock=0; this.seq=null; this.banner=null; this.t=0;
    this.ents=[]; this.ball={x:.5,y:.5,z:0,holder:null,fly:null}; this.hold=0.6;
    this.syncEnts(true);
    const kick=this.m.active(this.m.sides[0]).find(e=>e.pos==='DC')||this.m.active(this.m.sides[0])[5];
    this.giveBall(this.entOf(kick));
    this.resize(); this._r=()=>this.resize(); window.addEventListener('resize',this._r);
    this.last=performance.now(); this.loop=this.loop.bind(this); this.raf=requestAnimationFrame(this.loop);
  }
  destroy(){cancelAnimationFrame(this.raf); window.removeEventListener('resize',this._r); this.dead=true;}
  syncEnts(reset){
    const old=new Map(this.ents.map(e=>[e.m,e]));
    const ents=[];
    this.m.sides.forEach((sd,ti)=>sd.on.forEach(m=>{
      if(m.red||m.out) return;
      let e=old.get(m);
      if(!e){ const b=this.basePos(ti,m); e={m,team:ti,x:b.x,y:b.y,ph:Math.random()*6}; if(!reset){const prev=[...old.values()].find(o=>o.m.slot===m.slot&&o.team===ti); if(prev){e.x=prev.x;e.y=prev.y;}} }
      ents.push(e);
    }));
    this.ents=ents;
    if(this.ball.holder&&!ents.includes(this.ball.holder)) this.ball.holder=null;
  }
  entOf(m){return this.ents.find(e=>e.m===m);}
  basePos(team,m){ // posición base (inicio)
    const x=0.06+m.fx*0.42, y=m.fy; return team===0?{x,y}:{x:1-x,y:1-y};
  }
  giveBall(e){ if(!e) return; this.ball.holder=e; this.ball.fly=null; this.ball.x=e.x; this.ball.y=e.y; this.ball.z=0; this.hold=U.rnd(0.35,0.9); }
  passTo(e,dur,z,cb){ const b=this.ball; const from={x:b.x,y:b.y}; b.holder=null; b.fly={from,to:e,tx:e.x,ty:e.y,t:0,dur,z:z||0,cb}; }
  kickTo(x,y,dur,z,cb){ const b=this.ball; b.holder=null; b.fly={from:{x:b.x,y:b.y},to:null,tx:x,ty:y,t:0,dur,z:z||0,cb}; }
  resize(){
    const r=this.cv.parentElement.getBoundingClientRect(); const dpr=Math.min(2,window.devicePixelRatio||1);
    this.W=Math.max(200,r.width); this.H=Math.max(150,r.height);
    this.cv.width=this.W*dpr; this.cv.height=this.H*dpr; this.cv.style.width=this.W+'px'; this.cv.style.height=this.H+'px';
    this.cx.setTransform(dpr,0,0,dpr,0,0); this.dpr=dpr;
    this.vert=this.H>this.W*1.05;
    const margin=Math.min(this.W,this.H)*0.07;
    const ratio=105/68;
    let pw,ph;
    if(!this.vert){ pw=this.W-margin*2; ph=pw/ratio; if(ph>this.H-margin*2){ph=this.H-margin*2;pw=ph*ratio;} }
    else { ph=this.H-margin*2; pw=ph/ratio; if(pw>this.W-margin*2){pw=this.W-margin*2;ph=pw*ratio;} }
    this.px=(this.W-pw)/2; this.py=(this.H-ph)/2; this.pw=pw; this.ph=ph;
    this.unit=Math.min(pw,ph)/68; // px por metro aprox
    this.buildBg();
  }
  S(x,y){ return this.vert?[this.px+y*this.pw, this.py+(1-x)*this.ph]:[this.px+x*this.pw, this.py+y*this.ph]; }
  buildBg(){
    const c=document.createElement('canvas'); c.width=this.W*this.dpr; c.height=this.H*this.dpr; const g=c.getContext('2d'); g.setTransform(this.dpr,0,0,this.dpr,0,0);
    const H=this.m.sides[0].club, A=this.m.sides[1].club;
    // tribunas
    const grd=g.createLinearGradient(0,0,0,this.H); grd.addColorStop(0,'#0b1220'); grd.addColorStop(1,'#060a14'); g.fillStyle=grd; g.fillRect(0,0,this.W,this.H);
    const cols=[H.c1,H.c1,H.c2,H.c1,'#cfd8e3','#8a96a8',A.c1]; let seed=7; const rr=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
    const n=Math.round(this.W*this.H/45);
    for(let i=0;i<n;i++){ const x=rr()*this.W,y=rr()*this.H; if(x>this.px-6&&x<this.px+this.pw+6&&y>this.py-6&&y<this.py+this.ph+6) continue; g.globalAlpha=0.25+rr()*0.55; g.fillStyle=cols[Math.floor(rr()*cols.length)]; g.fillRect(x,y,1.6,1.6); }
    g.globalAlpha=1;
    // cartelería
    g.fillStyle='rgba(255,255,255,.06)';
    // pasto
    const stripes=12; for(let i=0;i<stripes;i++){ const a=this.S(i/stripes,0), b=this.S((i+1)/stripes,1); g.fillStyle=i%2?'#2f8f3a':'#38a145'; g.fillRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])); }
    const vg=g.createRadialGradient(this.W/2,this.H/2,10,this.W/2,this.H/2,Math.max(this.pw,this.ph)*0.7); vg.addColorStop(0,'rgba(255,255,255,.07)'); vg.addColorStop(1,'rgba(0,0,0,.28)');
    g.fillStyle=vg; g.fillRect(this.px,this.py,this.pw,this.ph);
    // líneas
    g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=Math.max(1.2,this.unit*0.18);
    const line=(pts)=>{g.beginPath(); pts.forEach((p,i)=>{const s=this.S(p[0],p[1]); i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1]);}); g.stroke();};
    line([[0,0],[1,0],[1,1],[0,1],[0,0]]); line([[.5,0],[.5,1]]);
    const cc=this.S(.5,.5); g.beginPath(); g.arc(cc[0],cc[1],9.15*this.unit,0,Math.PI*2); g.stroke();
    g.fillStyle='#fff'; g.beginPath(); g.arc(cc[0],cc[1],Math.max(1.5,this.unit*.3),0,7); g.fill();
    const bx=16.5/105, by=40.3/68/2, gx=5.5/105, gy=18.3/68/2;
    [0,1].forEach(s=>{ const X=v=>s?1-v:v;
      line([[X(0),.5-by],[X(bx),.5-by],[X(bx),.5+by],[X(0),.5+by]]);
      line([[X(0),.5-gy],[X(gx),.5-gy],[X(gx),.5+gy],[X(0),.5+gy]]);
      const ps=this.S(X(11/105),.5); g.beginPath(); g.arc(ps[0],ps[1],Math.max(1.5,this.unit*.3),0,7); g.fill();
      // medialuna
      const steps=20; g.beginPath(); let first=true; for(let i=0;i<=steps;i++){const ang=-0.93+1.86*i/steps; const x=11/105+Math.cos(ang)*9.15/105, y=.5+Math.sin(ang)*9.15/68; if(x<bx)continue; const sp=this.S(X(x),y); first?g.moveTo(sp[0],sp[1]):g.lineTo(sp[0],sp[1]); first=false;} g.stroke();
      // arco
      const gw=7.32/68/2, gd=2/105; g.save(); g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=Math.max(2,this.unit*.35);
      line([[X(0),.5-gw],[X(-gd),.5-gw],[X(-gd),.5+gw],[X(0),.5+gw]]);
      g.restore();
    });
    // banda publicitaria
    g.font='bold '+Math.max(8,this.unit*1.6)+'px system-ui'; g.fillStyle='rgba(255,255,255,.35)'; g.textAlign='center';
    const top=this.vert?[this.px-this.unit*2.2,this.H/2]:[this.W/2,this.py-this.unit*1.6];
    g.save(); g.translate(top[0],top[1]); if(this.vert) g.rotate(-Math.PI/2); g.fillText((H.std.name||'').toUpperCase()+'  ·  '+H.city.toUpperCase()+'  ·  BOLIVIA MANAGER',0,0); g.restore();
    this.bg=c;
  }
  loop(now){
    if(this.dead) return;
    let dt=Math.min(0.05,(now-this.last)/1000); this.last=now; this.t+=dt;
    if(!this.paused){
      const sdt=dt*this.speed;
      if(this.seq) this.runSeq(sdt);
      else if(!this.m.ended){
        this.clock+=sdt/SEC_PER_MIN;
        while(Math.floor(this.clock)>this.m.minute&&!this.m.ended&&!this.seq&&!this.paused){
          const evs=this.m.simMinute(); this.h.onMinute&&this.h.onMinute(this.m.minute);
          for(const e of evs) this.handleEv(e);
        }
        this.ambient(sdt);
      }
      this.moveAll(sdt);
      this.moveBall(sdt);
    }
    this.draw();
    this.raf=requestAnimationFrame(this.loop);
  }
  handleEv(e){
    if(e.type==='shot'){ this.startShot(e); }
    else if(e.type==='ht'){ this.paused=true; this.m.htDone=true; this.h.onHalf&&this.h.onHalf(); }
    else if(e.type==='end'){ if(this.seq) this.pendEnd=true; else this.fireEnd(); }
    else { if(e.type==='red'||e.type==='sub'||e.type==='injury') this.syncEnts(false); this.h.onEvent&&this.h.onEvent(e); }
    if(e.type==='sub'||e.type==='red') this.syncEnts(false);
  }
  // juego ambiente: pases y presión
  ambient(dt){
    const b=this.ball, pt=this.m.possTeam??0;
    if(b.fly) return;
    if(!b.holder){ const n=this.nearest(b.x,b.y,pt); this.giveBall(n); return; }
    if(b.holder.team!==pt){
      // robo de balón
      const n=this.nearest(b.x,b.y,pt); if(n){ this.passTo(n,0.25,0); }
      return;
    }
    this.hold-=dt;
    if(this.hold<=0){
      const me=b.holder; const dir=me.team===0?1:-1;
      const mates=this.ents.filter(e=>e.team===me.team&&e!==me);
      const r=U.wpick(mates,e=>{const prog=(e.x-me.x)*dir; const d=Math.hypot(e.x-me.x,(e.y-me.y)*0.65); const zone=me.team===0?e.x:1-e.x; return Math.exp(-d*5)*(1+Math.max(-0.3,prog)*3)*(e.m.pos==='POR'?0.15:1)*(zone>0.8?0.35:1);});
      if(r){ const d=Math.hypot(r.x-me.x,r.y-me.y); this.passTo(r,0.18+d*1.1,d>0.3?d*0.5:0); }
    }
  }
  nearest(x,y,team,excl){let best=null,bd=9;this.ents.forEach(e=>{if(e.team!==team||e===excl)return; if(e.m.pos==='POR'&&Math.abs(x-(team===0?0:1))>0.2)return; const d=Math.hypot(e.x-x,e.y-y); if(d<bd){bd=d;best=e;}}); return best;}
  targetOf(e){
    if(e.fixed) return e.fixed;
    const b=this.ball, pt=this.m.possTeam??0, dir=e.team===0?1:-1;
    const bxT=e.team===0?b.x:1-b.x, byT=e.team===0?b.y:1-b.y;
    const inP=pt===e.team; let tx,ty;
    if(e.m.pos==='POR'){ tx=0.025+(bxT<0.3?0.02:0)+(bxT-0.5)*0.04; ty=0.5+(byT-0.5)*0.18; }
    else{
      tx=0.08+e.m.fx*0.62+(bxT-0.5)*0.42+(inP?0.08:-0.05);
      ty=e.m.fy+(byT-0.5)*(inP?0.22:0.32);
      if(!inP){ ty=0.5+(ty-0.5)*0.82; }
      tx=U.clamp(tx,0.03,0.93); ty=U.clamp(ty,0.04,0.96);
    }
    tx+=Math.sin(this.t*0.9+e.ph)*0.008; ty+=Math.cos(this.t*0.7+e.ph)*0.012;
    let x=e.team===0?tx:1-tx, y=e.team===0?ty:1-ty;
    if(b.holder===e){ x=e.x+dir*0.05; y=e.y+(0.5-e.y)*0.05; }
    return {x,y};
  }
  moveAll(dt){
    const b=this.ball, pt=this.m.possTeam??0;
    // presión: los 2 más cercanos del equipo que defiende
    const def=this.ents.filter(e=>e.team!==pt&&e.m.pos!=='POR').sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y));
    const press=new Set(def.slice(0,this.seq?1:2));
    this.ents.forEach(e=>{
      let t=this.targetOf(e);
      if(press.has(e)&&!e.fixed){ const k=def[0]===e?0.85:0.5; t={x:t.x+(b.x-t.x)*k,y:t.y+(b.y-t.y)*k}; }
      const sp=(e.fixed?0.2:0.11)*(0.75+e.m.p.a.rit/200)*dt;
      const dx=t.x-e.x, dy=t.y-e.y, d=Math.hypot(dx,dy*0.65);
      if(d>0.0005){ const s=Math.min(1,sp/d); e.x+=dx*s; e.y+=dy*s; }
    });
    if(b.holder){ const dir=b.holder.team===0?1:-1; b.x=b.holder.x+dir*0.008; b.y=b.holder.y+0.004; b.z=0; }
  }
  moveBall(dt){
    const f=this.ball.fly; if(!f) return;
    f.t+=dt; const k=Math.min(1,f.t/f.dur);
    const tx=f.to?f.to.x:f.tx, ty=f.to?f.to.y:f.ty;
    this.ball.x=f.from.x+(tx-f.from.x)*k; this.ball.y=f.from.y+(ty-f.from.y)*k; this.ball.z=f.z*4*k*(1-k);
    if(k>=1){ this.ball.fly=null; if(f.to) this.giveBall(f.to); if(f.cb) f.cb(); }
  }
  // ---------- secuencia de remate ----------
  startShot(e){
    const tm=e.team, sd=this.m.sides[tm]; const dir=tm===0?1:-1;
    const sh=this.entOf(e.sh), gk=this.entOf(e.gk), as=e.as?this.entOf(e.as):null;
    if(!sh){ this.h.onEvent&&this.h.onEvent(e); return; }
    this.m.possTeam=tm;
    const boxX=tm===0?(e.pen?0.895:U.rnd(0.8,0.9)):(e.pen?0.105:U.rnd(0.1,0.2));
    const boxY=e.pen?0.5:U.rnd(0.32,0.68);
    const steps=[];
    const carrier=as||this.nearest(this.ball.x,this.ball.y,tm,sh)||sh;
    steps.push({d:0.0,go:()=>{ if(this.ball.holder!==carrier) this.passTo(carrier,0.3,0); }});
    steps.push({d:0.55,go:()=>{ sh.fixed={x:boxX,y:boxY}; carrier.fixed={x:(tm===0?boxX-0.12:boxX+0.12),y:U.clamp(boxY+U.rnd(-0.2,0.2),0.1,0.9)}; }});
    steps.push({d:0.9,go:()=>{ if(carrier!==sh) this.passTo(sh,0.35,0.15); }});
    steps.push({d:0.55,go:()=>{
      const gx=tm===0?1.0:0.0, gw=3.66/68; let ty, tx=gx+dir*0.012;
      if(e.out==='goal'){ ty=0.5+U.rnd(-gw*0.85,gw*0.85); }
      else if(e.out==='save'){ ty=0.5+U.rnd(-gw*0.6,gw*0.6); tx=gx-dir*0.02; }
      else if(e.out==='post'){ ty=0.5+(Math.random()<0.5?-gw:gw); tx=gx; }
      else { ty=0.5+(Math.random()<0.5?-1:1)*U.rnd(gw*1.2,gw*3); tx=gx+dir*0.02; }
      if(gk&&(e.out==='save')) gk.fixed={x:tx,y:ty};
      else if(gk) gk.fixed={x:gk.x,y:0.5+(ty-0.5)*0.4+(e.out==='goal'?(Math.random()<0.5?-0.04:0.04):0)};
      this.kickTo(tx,ty,0.35,e.out==='miss'?0.5:0.25,()=>{
        this.h.onEvent&&this.h.onEvent(e);
        if(e.out==='goal'){ this.banner={t:2.4,text:'¡GOOOOL!',sub:e.sh.p.name,team:tm}; }
        else if(e.out==='save'){ this.banner={t:1.1,text:'¡ATAJADA!',sub:e.gk.p.name,team:1-tm,small:true}; if(gk) this.giveBall(gk); }
        else if(e.out==='post'){ this.kickTo(gx-dir*U.rnd(0.06,0.12),U.rnd(0.3,0.7),0.4,0.1); }
      });
    }});
    steps.push({d:e.out==='goal'?2.5:1.0,go:()=>{
      this.ents.forEach(x=>x.fixed=null);
      if(e.out==='goal'){ // saque del medio
        this.ents.forEach(x=>{const b=this.basePos(x.team,x.m); x.x=b.x; x.y=b.y;});
        const k=this.ents.find(x=>x.team===1-tm&&x.m.pos==='DC')||this.ents.find(x=>x.team===1-tm&&x.m.pos!=='POR');
        if(k){k.x=0.5;k.y=0.5;} this.ball.x=0.5;this.ball.y=0.5; this.giveBall(k); this.m.possTeam=1-tm;
      } else if(e.out!=='save'){ const g=this.entOf(this.m.gkOf(this.m.sides[1-tm])); if(g){this.ball.x=g.x;this.ball.y=g.y;this.giveBall(g);} this.m.possTeam=1-tm; }
      else { this.m.possTeam=1-tm; }
    }});
    steps.push({d:0.15,go:()=>{}});
    this.seq={steps,i:0,wait:0};
  }
  runSeq(dt){
    const s=this.seq; s.wait-=dt;
    if(s.wait<=0){
      if(s.i>=s.steps.length){ this.seq=null; if(this.pendEnd){this.pendEnd=false;this.fireEnd();} return; }
      const st=s.steps[s.i++]; st.go(); s.wait=(s.steps[s.i]?s.steps[s.i].d:0.05);
    }
  }
  // ---------- dibujo ----------
  draw(){
    const g=this.cx; g.clearRect(0,0,this.W,this.H); if(this.bg) g.drawImage(this.bg,0,0,this.W,this.H);
    const r=Math.max(7,this.unit*1.6);
    // sombras
    this.ents.forEach(e=>{const [x,y]=this.S(e.x,e.y); g.fillStyle='rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x+r*0.25,y+r*0.55,r*0.95,r*0.45,0,0,7); g.fill();});
    // jugadores
    const sorted=this.ents.slice().sort((a,b)=>this.S(a.x,a.y)[1]-this.S(b.x,b.y)[1]);
    sorted.forEach(e=>{
      const [x,y]=this.S(e.x,e.y); const k=this.m.kit[e.team]; const gk=e.m.pos==='POR';
      const fill=gk?(e.team===0?'#f6d32d':'#ff7b2e'):k.c, border=gk?'#111':k.b;
      if(this.ball.holder===e){ g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=1.5; g.beginPath(); g.arc(x,y,r*1.55,0,7); g.stroke(); }
      const grd=g.createRadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r); grd.addColorStop(0,lighten(fill,0.35)); grd.addColorStop(1,fill);
      g.fillStyle=grd; g.beginPath(); g.arc(x,y,r,0,7); g.fill();
      g.lineWidth=Math.max(1.2,r*0.22); g.strokeStyle=border; g.stroke();
      g.fillStyle=gk?'#111':(k.n||'#fff'); g.font='bold '+Math.round(r*1.0)+'px system-ui'; g.textAlign='center'; g.textBaseline='middle';
      g.fillText(e.m.p.num||'',x,y+0.5);
      if(e.m.y>0&&!e.m.red){ g.fillStyle='#ffd400'; g.fillRect(x+r*0.6,y-r*1.3,r*0.45,r*0.6); }
    });
    // nombre del que lleva la pelota
    const h=this.ball.holder; if(h){ const [x,y]=this.S(h.x,h.y); const nm=h.m.p.name.split(' ').slice(-1)[0]; g.font='600 '+Math.max(9,Math.round(r*1.05))+'px system-ui'; const w=g.measureText(nm).width+8; g.fillStyle='rgba(0,0,0,.55)'; roundRect(g,x-w/2,y-r*2.9,w,r*1.4,4); g.fill(); g.fillStyle='#fff'; g.fillText(nm,x,y-r*2.2); }
    // pelota
    const b=this.ball; const [bx,by]=this.S(b.x,b.y); const br=Math.max(2.5,r*0.45)*(1+b.z*0.5);
    g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(bx+b.z*6,by+b.z*8+br*0.3,br,br*0.55,0,0,7); g.fill();
    g.fillStyle='#fff'; g.beginPath(); g.arc(bx,by-b.z*14,br,0,7); g.fill(); g.strokeStyle='#222'; g.lineWidth=0.8; g.stroke();
    g.fillStyle='#222'; g.beginPath(); g.arc(bx,by-b.z*14,br*0.38,0,7); g.fill();
    // banner
    if(this.banner){
      const bn=this.banner; bn.t-=1/60*this.speed;
      if(bn.t<=0) this.banner=null; else {
        const kit=this.m.kit[bn.team]; const a=Math.min(1,bn.t*2.2); g.save(); g.globalAlpha=a;
        const hh=bn.small?this.H*0.13:this.H*0.22; const yy=this.H/2-hh/2;
        const grd=g.createLinearGradient(0,yy,this.W,yy); grd.addColorStop(0,'rgba(0,0,0,0)'); grd.addColorStop(0.2,hexA(kit.c,0.88)); grd.addColorStop(0.8,hexA(kit.c,0.88)); grd.addColorStop(1,'rgba(0,0,0,0)');
        g.fillStyle=grd; g.fillRect(0,yy,this.W,hh);
        const sc=1+Math.max(0,(bn.t-(bn.small?0.9:2.0)))*1.5;
        g.translate(this.W/2,this.H/2); g.scale(sc,sc);
        g.fillStyle=kit.n||'#fff'; g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=3; g.textAlign='center'; g.textBaseline='middle';
        g.font='900 '+Math.round(hh*(bn.small?0.42:0.42))+'px system-ui'; g.strokeText(bn.text,0,-hh*0.1); g.fillText(bn.text,0,-hh*0.1);
        g.font='700 '+Math.round(hh*0.16)+'px system-ui'; g.fillText(bn.sub,0,hh*0.28);
        g.restore();
      }
    }
  }
  fireEnd(){ if(this.endFired) return; this.endFired=true; this.h.onEnd&&this.h.onEnd(); }
  skip(){ this.seq=null; this.paused=false; this.m.runToEnd(); this.fireEnd(); }
}
function lighten(h,k){const [r,g,b]=hexToRgb(h);return 'rgb('+[r,g,b].map(v=>Math.round(v+(255-v)*k)).join(',')+')';}
function hexA(h,a){const [r,g,b]=hexToRgb(h);return 'rgba('+r+','+g+','+b+','+a+')';}
function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
M.View=View;
})();
