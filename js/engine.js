"use strict";
// ======================= MOTOR DEL JUEGO =======================
(function(){
const U = BM.U = {};
U.rnd = (a=0,b=1)=>a+Math.random()*(b-a);
U.ri = (a,b)=>Math.floor(a+Math.random()*(b-a+1));
U.pick = arr=>arr[Math.floor(Math.random()*arr.length)];
U.clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
U.gauss = ()=>{let s=0;for(let i=0;i<6;i++)s+=Math.random();return (s-3)/1.0;};
U.wpick = (arr,wf)=>{let t=0;const w=arr.map(x=>{const v=Math.max(0,wf(x));t+=v;return v;});let r=Math.random()*t;for(let i=0;i<arr.length;i++){r-=w[i];if(r<=0)return arr[i];}return arr[arr.length-1];};
U.money = v=>{const s=v<0?'-':'';v=Math.abs(v);if(v>=1e6)return s+'$'+(v/1e6).toFixed(v>=1e7?1:2)+'M';if(v>=1e3)return s+'$'+Math.round(v/1e3)+'k';return s+'$'+Math.round(v);};
U.esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const E = BM.E = {};
let S = null; // estado
E.get = ()=>S;
E.set = s=>{S=s;};

// ---------- Jugadores ----------
E.ovr = (p,pos)=>{const w=BM.POS_W[pos||p.pos];let o=0;for(const k in w)o+=w[k]*p.a[k];return o;};
E.ovrI = (p,pos)=>Math.round(E.ovr(p,pos));
E.slotRating = (p,slotPos)=>{
  let o=E.ovr(p,slotPos);
  if(p.pos!==slotPos){
    const g1=BM.POS_GROUP[p.pos], g2=BM.POS_GROUP[slotPos];
    if(g1==='POR'||g2==='POR') o*=0.45; else if(g1!==g2) o*=0.82; else o*=0.94;
  }
  return o;
};
E.value = p=>{
  const o=E.ovr(p); let v=1000*Math.pow(1.17,o-30);
  if(p.age<=21) v*=1+Math.max(0,p.pot-o)/18; else if(p.age<=24) v*=1+Math.max(0,p.pot-o)/35;
  if(p.age>=30) v*=Math.max(0.15,1-(p.age-29)*0.15);
  if(p.age<15) v*=0.25; else if(p.age<17) v*=0.55;
  if(p.euro) v*=1.15;
  return Math.max(500,Math.round(v/500)*500);
};
E.wage = p=>{
  if(p.cat!=='A') return p.age>=17?Math.round(250+E.ovr(p)*8):0;
  return Math.round(Math.max(800,3000*Math.pow(1.12,E.ovr(p)-60))/50)*50;
};
function genName(nat){const n=BM.NAMES[nat]||BM.NAMES.BOL;return U.pick(n.first)+' '+U.pick(n.last);}
function genFace(nat){
  const skins=['#f1c9a5','#e0ac7e','#c68b5a','#a9744a','#8a5a36','#6b4226'];
  const hairC=['#1b1b1b','#2b1d14','#3e2a1a','#5a3b22','#141414','#8a6a3a'];
  let s=nat==='BOL'?U.ri(1,4):nat==='BRA'||nat==='COL'?U.ri(1,5):U.ri(0,3);
  return {skin:skins[s],hair:U.ri(0,5),hc:U.pick(hairC),beard:Math.random()<0.25};
}
E.newPlayer = (o)=>{
  const nat=o.nat||'BOL', pos=o.pos||U.pick(BM.POS), age=o.age||U.ri(18,33), t=o.ovr||60;
  const w=BM.POS_W[pos], a={};
  for(const k of BM.ATTRS){a[k]=t+(w[k]||0)*28-7+U.gauss()*5.5;}
  if(pos!=='POR')a.por=U.rnd(8,22); else {a.tir=Math.min(a.tir,U.rnd(15,35));a.reg=Math.min(a.reg,U.rnd(20,40));}
  const p={id:S.nextId++,name:o.name||genName(nat),nat,age,pos,a,face:genFace(nat),
    pot:0,morale:72,fit:100,inj:0,club:o.club||null,cat:o.cat||'A',
    goals:0,apps:0,assists:0,rsum:0,num:0,euro:false,yel:0};
  const cur=E.ovr(p), d=t-cur; for(const k of BM.ATTRS){ if(k==='por'&&pos!=='POR')continue; a[k]=U.clamp(a[k]+d,5,99);}
  const o2=E.ovr(p);
  p.pot = o.pot ? o.pot : Math.round(U.clamp(o2 + (age<=17?U.rnd(8,30):age<=20?U.rnd(4,22):age<=23?U.rnd(1,12):age<=27?U.rnd(0,4):0),o2,95));
  S.players[p.id]=p;
  return p;
};
E.youthBaseOvr = age=>U.clamp(14+(age-7)*3.9,10,66);

E.clubPlayers = (cid,cat)=>Object.values(S.players).filter(p=>p.club===cid&&(cat===undefined||p.cat===cat));
E.club = id=>S.clubs.find(c=>c.id===id);
E.user = ()=>E.club(S.userClub);
E.isDerby = (a,b)=>{const s=[a,b].sort().join('-');return s==='BLO-ORI';};

const SQUAD_TEMPLATE=['POR','POR','POR','LD','LD','DFC','DFC','DFC','DFC','LI','LI','MCD','MCD','MC','MC','MC','MCO','MCO','ED','ED','EI','EI','DC','DC','DC'];
function genSquad(club){
  const base=55+(club.rep-60)*0.55;
  SQUAD_TEMPLATE.forEach((pos,i)=>{
    const foreign=Math.random()<0.22, nat=foreign?U.pick(['ARG','BRA','COL','PAR','VEN','ARG']):'BOL';
    const star=i%4===0?U.rnd(3,7):0;
    const age=U.clamp(Math.round(26+U.gauss()*4.2),17,36);
    const p=E.newPlayer({club:club.id,pos,nat,age,ovr:base+star+U.gauss()*4.5+(foreign?3:0)-(age<20?6:0)});
  });
  assignNumbers(club.id);
}
function assignNumbers(cid){
  const ps=E.clubPlayers(cid,'A'); const used=new Set(ps.map(p=>p.num).filter(n=>n));
  const pref={POR:[1,12,25],LD:[2,4],DFC:[3,6,2,13],LI:[3,14],MCD:[5,16],MC:[8,15,18],MCO:[10,20],ED:[7,11],EI:[11,17],DC:[9,19,21]};
  ps.forEach(p=>{ if(p.num) return; for(const n of (pref[p.pos]||[])) if(!used.has(n)){p.num=n;used.add(n);return;} let n=2;while(used.has(n))n++;p.num=n;used.add(n);});
}
E.assignNumbers=assignNumbers;

function genYouth(club){
  const quality=(club.rep-60)/2;
  const per={S23:8,S21:10,S19:14,S17:16,S15:14,S14:14,S13:14,S12:14,S11:14,S10:14};
  BM.YOUTH_CATS.forEach(c=>{
    for(let i=0;i<per[c.id];i++){
      const age=c.id==='S10'?(Math.random()<0.75?10:U.ri(8,9)):U.ri(c.min,c.max);
      const pos=U.pick(i%7===0?['POR']:BM.POS.filter(x=>x!=='POR'));
      const pot=Math.round(U.clamp(52+quality+U.gauss()*9+(Math.random()<0.06?14:0),40,94));
      E.newPlayer({club:club.id,cat:c.id,age,pos,ovr:E.youthBaseOvr(age)+U.gauss()*3+quality*0.4,pot});
    }
  });
}

// ---------- Escuelita ----------
function newKid(minA=5,maxA=9){
  const age=U.ri(minA,maxA), tal=Math.round(U.clamp(50+U.gauss()*11+(Math.random()<0.03?18:0),25,99));
  return {id:S.nextId++,name:genName('BOL'),age,tal,sk:U.clamp(age*6+U.gauss()*5+(tal-50)*0.25,5,80),pos:U.pick(['Arquero','Defensa','Volante','Delantero','Delantero','Volante'])};
}
E.kidVal = k=>{ // valoración 0..100 relativa a su edad
  const exp=k.age*6+8; return Math.round(U.clamp(50+(k.sk-exp)*2.2+(k.tal-50)*0.6,1,99));
};
E.schoolTotals = ()=>{const s=S.school;let kids=0;s.sedes.forEach(x=>kids+=x.kids.length);return {kids,cap:s.sedes.length*500};};
E.openSede = ()=>{
  const s=S.school, cost=120000+s.sedes.length*40000;
  if(S.clubs&&E.user().balance<cost) return 'No alcanza el dinero ('+U.money(cost)+').';
  const name=BM.SCHOOL_SEDES[s.sedes.length]||('Sede '+(s.sedes.length+1));
  E.user().balance-=cost; finLog('Apertura '+name,-cost);
  s.sedes.push({name,kids:[]}); news('🧒 Abrimos la escuelita "'+name+'". ¡500 cupos más!');
  return null;
};
E.sedeCost = ()=>120000+S.school.sedes.length*40000;
E.promoteKid = (sedeIdx,kidId)=>{
  const sede=S.school.sedes[sedeIdx]; const k=sede.kids.find(x=>x.id===kidId); if(!k) return 'No encontrado';
  if(k.age<7) return 'Debe tener al menos 7 años.';
  sede.kids=sede.kids.filter(x=>x.id!==kidId);
  const posMap={Arquero:'POR',Defensa:U.pick(['DFC','LD','LI']),Volante:U.pick(['MC','MCD','MCO']),Delantero:U.pick(['DC','ED','EI'])};
  const p=E.newPlayer({club:S.userClub,cat:'S10',age:k.age,pos:posMap[k.pos],ovr:E.youthBaseOvr(k.age)+(E.kidVal(k)-50)*0.12,pot:Math.round(U.clamp(k.tal*0.75+25,40,96))});
  p.name=k.name; p.fromSchool=true;
  news('⬆️ '+k.name+' ('+k.age+' años) asciende de la escuelita a la Sub-10.');
  return null;
};
function schoolMonth(){
  const s=S.school, u=E.user(), rec=u.dep.recruit;
  const {kids,cap}=E.schoolTotals();
  // demanda
  const demand=Math.round(cap*U.clamp(0.55+u.fans*0.03+rec*0.06+(u.rep-65)*0.01-(s.fee-35)*0.012,0.15,1.05));
  let diff=demand-kids;
  if(diff>0){ let add=Math.min(diff,Math.round(30+rec*12)); for(const sede of s.sedes){ while(add>0&&sede.kids.length<500){sede.kids.push(newKid());add--;} } }
  else if(diff<0){ let rem=Math.min(-diff,25); for(const sede of s.sedes){ while(rem>0&&sede.kids.length>0){sede.kids.splice(U.ri(0,sede.kids.length-1),1);rem--;} } }
  const total=E.schoolTotals().kids; const inc=Math.round(total*s.fee*0.93);
  u.balance+=inc; finLog('Cuotas escuelita ('+total+' niños)',inc);
  const cost=s.sedes.length*2500+total*6; u.balance-=cost; finLog('Profes y materiales escuelita',-cost);
}
function schoolWeek(){
  const rec=E.user().dep.recruit, tr=E.user().fac.training;
  S.school.sedes.forEach(sd=>sd.kids.forEach(k=>{k.sk+=U.rnd(0.06,0.14)*(0.6+k.tal/80)*(1+rec*0.05+tr*0.03);}));
}

// ---------- Fixture ----------
function makeFixtures(ids){
  const t=ids.slice(); if(t.length%2)t.push(null);
  const n=t.length, rounds=[];
  for(let r=0;r<n-1;r++){
    const m=[]; for(let i=0;i<n/2;i++){const a=t[i],b=t[n-1-i]; if(a&&b) m.push(r%2===0?{h:a,a:b}:{h:b,a:a});}
    rounds.push(m); t.splice(1,0,t.pop());
  }
  const second=rounds.map(r=>r.map(m=>({h:m.a,a:m.h})));
  const all=rounds.concat(second);
  // mezclar orden de fechas (manteniendo ida/vuelta en mitades)
  return all.map(r=>r.map(m=>({h:m.h,a:m.a,hg:null,ag:null})));
}

// ---------- Nueva partida ----------
E.newGame = (userClubId, managerName)=>{
  S={v:1,nextId:1,season:2027,round:0,userClub:userClubId,manager:managerName||'DT',clubs:[],players:{},news:[],fin:[],finSeason:{in:0,out:0},
     school:{fee:35,sedes:[{name:BM.SCHOOL_SEDES[0],kids:[]}]},euro:{level:1,offers:[],exported:[],showcase:0},
     stadiumWorks:[],history:[],inbox:[],lastResults:[],trophies:[]};
  BM.CLUBS.forEach(c=>S.clubs.push(initClub(c)));
  S.clubs.forEach(genSquad);
  genYouth(E.user());
  for(let i=0;i<340;i++)S.school.sedes[0].kids.push(newKid());
  S.fixtures=makeFixtures(S.clubs.map(c=>c.id));
  S.clubs.forEach(c=>{c.formation=pickAIFormation(c);c.lineup=E.autoLineup(c.id,c.formation);});
  const u=E.user();
  news('👋 Bienvenido, '+S.manager+'. La directiva de '+u.name+' confía en vos para la temporada '+S.season+'.');
  if(u.id==='BLO'||u.id==='ORI') news('🔥 La ciudad ya habla del Clásico Cruceño. ¡Hay que ganarlo!');
  news('🧒 La escuelita arranca con '+E.schoolTotals().kids+' niños inscritos. Cupo: 500 por sede.');
  E.save();
};
function initClub(c){
  const cl=JSON.parse(JSON.stringify(c));
  cl.balance=c.budget; cl.mentality=1;
  cl.fac={}; BM.FACILITIES.forEach(f=>cl.fac[f.id]=c.featured?1:U.ri(0,1));
  cl.dep={}; BM.DEPARTMENTS.forEach(d=>cl.dep[d.id]=1);
  cl.std={name:c.stadium,cap:c.cap,owned:false,stands:0,vip:0,pitch:0,lights:0,screen:0,shop:0,price:5};
  cl.form=[];
  return cl;
}
function pickAIFormation(c){return U.pick(['4-4-2','4-3-3','4-2-3-1','4-2-3-1','4-1-4-1','3-5-2']);}

// ---------- Alineación ----------
E.available = p=>p.inj<=0&&!p.susp;
E.autoLineup = (cid,form)=>{
  const slots=BM.FORMATIONS[form]; const pool=E.clubPlayers(cid,'A').filter(E.available);
  const used=new Set(), line=[];
  // ordenar slots por escasez: POR primero
  const order=slots.map((s,i)=>i).sort((a,b)=>(slots[a][0]==='POR'?-1:0)-(slots[b][0]==='POR'?-1:0));
  const res=new Array(slots.length).fill(null);
  for(const i of order){
    let best=null,bv=-1; for(const p of pool){ if(used.has(p.id))continue; const v=E.slotRating(p,slots[i][0])*(0.75+0.25*p.fit/100); if(v>bv){bv=v;best=p;} }
    if(best){used.add(best.id);res[i]=best.id;}
  }
  return res;
};
E.bench = (cid,lineup)=>{
  const set=new Set(lineup); return E.clubPlayers(cid,'A').filter(p=>!set.has(p.id)&&E.available(p)).sort((a,b)=>E.ovr(b)-E.ovr(a)).slice(0,9);
};
E.teamRating = cid=>{const c=E.club(cid); const sl=BM.FORMATIONS[c.formation]; let t=0,n=0; (c.lineup||[]).forEach((id,i)=>{const p=S.players[id]; if(p){t+=E.slotRating(p,sl[i][0]);n++;}}); return n?Math.round(t/11):0;};
E.validLineup = c=>{
  const sl=BM.FORMATIONS[c.formation];
  if(!c.lineup||c.lineup.length!==sl.length) return false;
  const seen=new Set();
  for(const id of c.lineup){const p=S.players[id]; if(!p||p.club!==c.id||p.cat!=='A'||!E.available(p)||seen.has(id))return false; seen.add(id);}
  return true;
};

// ---------- Noticias y finanzas ----------
function news(t){S.news.unshift({r:S.round,s:S.season,t}); if(S.news.length>80)S.news.length=80;}
E.news=news;
function finLog(t,v){S.fin.unshift({r:S.round,t,v:Math.round(v)}); if(S.fin.length>150)S.fin.length=150; if(v>0)S.finSeason.in+=v; else S.finSeason.out-=v;}
E.finLog=finLog;

// ---------- Estadio ----------
E.stadiumCap = c=>c.std.cap+c.std.stands*3000;
E.partCost = (c,part)=>{const p=BM.STADIUM_PARTS.find(x=>x.id===part);return Math.round(p.base*Math.pow(1.45,c.std[part]));};
E.buildPart = (part)=>{
  const c=E.user(); const p=BM.STADIUM_PARTS.find(x=>x.id===part);
  if(S.stadiumWorks.some(w=>w.part===part)) return 'Ya hay una obra en curso de ese tipo.';
  if(c.std[part]>=5) return 'Nivel máximo.';
  if(!c.std.owned && (part==='stands')) return 'El estadio es municipal: para ampliar tribunas necesitás estadio propio.';
  const cost=E.partCost(c,part); if(c.balance<cost) return 'No alcanza el dinero ('+U.money(cost)+').';
  c.balance-=cost; finLog('Obra: '+p.name,-cost); S.stadiumWorks.push({part,weeks:p.weeks,name:p.name});
  news('🏗️ Empezó la obra "'+p.name+'" ('+p.weeks+' semanas).'); return null;
};
E.ownStadiumCost = ()=>3500000;
E.buildOwnStadium = (name)=>{
  const c=E.user(); if(c.std.owned) return 'Ya tenés estadio propio.';
  if(S.stadiumWorks.some(w=>w.part==='own')) return 'El estadio ya está en construcción.';
  const cost=E.ownStadiumCost(); if(c.balance<cost*0.3) return 'Necesitás al menos el 30% ('+U.money(cost*0.3)+') para arrancar. El resto se paga en cuotas.';
  c.balance-=cost*0.3; finLog('Estadio propio: anticipo',-cost*0.3);
  S.stadiumWorks.push({part:'own',weeks:30,name:'Estadio '+(name||c.name+' Arena'),stName:name||(c.name+' Arena'),pay:Math.round(cost*0.7/30)});
  news('🏟️ ¡Histórico! Se colocó la piedra fundamental del '+(name||c.name+' Arena')+'.');
  return null;
};
function worksWeek(){
  const c=E.user();
  S.stadiumWorks.forEach(w=>{
    w.weeks--; if(w.pay){c.balance-=w.pay; finLog('Cuota obra estadio',-w.pay);}
    if(w.weeks<=0){
      if(w.part==='own'){c.std.owned=true;c.std.name=w.stName;c.std.cap=26000;c.rep+=2;c.fans=Math.min(10,c.fans+1);news('🎉 ¡Se inauguró el '+w.stName+'! 26.000 asientos propios.');}
      else {c.std[w.part]++; news('✅ Terminó la obra: '+w.name+' (nivel '+c.std[w.part]+').');}
    }
  });
  S.stadiumWorks=S.stadiumWorks.filter(w=>w.weeks>0);
}

// ---------- Ciudad deportiva y departamentos ----------
E.facCost = (c,id)=>{const f=BM.FACILITIES.find(x=>x.id===id);return Math.round(f.base*Math.pow(1.6,c.fac[id]));};
E.upgradeFac = id=>{
  const c=E.user(); if(c.fac[id]>=5) return 'Nivel máximo.';
  const cost=E.facCost(c,id); if(c.balance<cost) return 'No alcanza el dinero ('+U.money(cost)+').';
  c.balance-=cost; c.fac[id]++; const f=BM.FACILITIES.find(x=>x.id===id);
  finLog('Ciudad deportiva: '+f.name,-cost); news(f.icon+' '+f.name+' mejorado a nivel '+c.fac[id]+'.'); return null;
};
E.depCost = (c,id)=>{const d=BM.DEPARTMENTS.find(x=>x.id===id);return d.cost*(c.dep[id]+1);};
E.setDep = (id,delta)=>{const c=E.user(); const nv=c.dep[id]+delta; if(nv<0||nv>5) return 'Fuera de rango.'; c.dep[id]=nv; return null;};
E.weeklyCosts = c=>{
  let wages=0; E.clubPlayers(c.id).forEach(p=>wages+=E.wage(p)); wages=Math.round(wages*0.4);
  let fac=0; BM.FACILITIES.forEach(f=>fac+=c.fac[f.id]*f.base*0.006);
  let dep=0; BM.DEPARTMENTS.forEach(d=>dep+=c.dep[d.id]*d.cost*0.4);
  return {wages,fac:Math.round(fac),dep:Math.round(dep),youth:4000};
};

// ---------- Puente a Europa ----------
E.euroSlots = ()=>2+S.euro.level*2;
E.euroLevelCost = ()=>Math.round(150000*Math.pow(1.7,S.euro.level));
E.euroEligible = p=>p.club===S.userClub&&p.age<=21&&p.age>=16;
E.toggleEuro = id=>{
  const p=S.players[id]; if(!p) return 'No existe';
  if(p.euro){p.euro=false;return null;}
  if(!E.euroEligible(p)) return 'Solo jugadores de 16 a 21 años.';
  const cur=Object.values(S.players).filter(x=>x.euro&&x.club===S.userClub).length;
  if(cur>=E.euroSlots()) return 'Cupos llenos ('+E.euroSlots()+'). Subí el nivel del programa.';
  p.euro=true; news('✈️ '+p.name+' entra al programa Puente a Europa.'); return null;
};
E.upgradeEuro = ()=>{const c=E.user(),cost=E.euroLevelCost(); if(S.euro.level>=5)return 'Nivel máximo.'; if(c.balance<cost)return 'No alcanza ('+U.money(cost)+').'; c.balance-=cost; S.euro.level++; finLog('Puente a Europa nivel '+S.euro.level,-cost); return null;};
E.showcase = ()=>{const c=E.user(); const cost=60000; if(S.euro.showcase>0)return 'Ya hay una gira en curso.'; if(c.balance<cost)return 'No alcanza.'; c.balance-=cost; S.euro.showcase=6; finLog('Gira Vitrina Europa',-cost); news('🌍 Gira Vitrina Europa: ojeadores europeos siguen a nuestros chicos por 6 semanas.'); return null;};
function euroWeek(){
  S.euro.offers.forEach(o=>o.weeks--); S.euro.offers=S.euro.offers.filter(o=>o.weeks>0&&S.players[o.pid]&&S.players[o.pid].club===S.userClub);
  if(S.euro.showcase>0)S.euro.showcase--;
  Object.values(S.players).filter(p=>p.euro&&p.club===S.userClub).forEach(p=>{
    if(S.euro.offers.some(o=>o.pid===p.id))return;
    const o=E.ovr(p); const ch=0.015+Math.max(0,o-50)*0.0035+Math.max(0,p.pot-70)*0.003+S.euro.level*0.008+(S.euro.showcase>0?0.06:0)+(p.goals*0.002);
    if(Math.random()<ch){
      const cl=U.pick(BM.EURO_CLUBS); const fee=Math.round(E.value(p)*U.rnd(1.4,2.6)*(1+cl.tier*0.25)*(1+S.euro.level*0.08)/1000)*1000;
      S.euro.offers.push({id:S.nextId++,pid:p.id,club:cl.name,flag:cl.flag,country:cl.country,fee,sellOn:U.ri(10,25),weeks:4});
      news('📨 '+cl.flag+' '+cl.name+' ofrece '+U.money(fee)+' por '+p.name+'.');
    }
  });
}
E.acceptEuro = oid=>{
  const o=S.euro.offers.find(x=>x.id===oid); if(!o) return 'Oferta vencida';
  const p=S.players[o.pid]; const c=E.user();
  c.balance+=o.fee; finLog('Venta a Europa: '+p.name,o.fee);
  S.euro.exported.push({name:p.name,club:o.club,flag:o.flag,fee:o.fee,sellOn:o.sellOn,season:S.season,age:p.age,ovr:E.ovrI(p),pot:p.pot});
  news('💶 ¡VENTA HISTÓRICA! '+p.name+' se va al '+o.flag+' '+o.club+' por '+U.money(o.fee)+' (+'+o.sellOn+'% de futura venta).');
  c.rep=Math.min(90,c.rep+0.5);
  removePlayer(p.id); S.euro.offers=S.euro.offers.filter(x=>x.pid!==o.pid); return null;
};
E.rejectEuro = oid=>{S.euro.offers=S.euro.offers.filter(x=>x.id!==oid);};
function removePlayer(id){
  delete S.players[id];
  S.clubs.forEach(c=>{ if(c.lineup) c.lineup=c.lineup.map(x=>x===id?null:x); });
}
E.removePlayer=removePlayer;

// ---------- Mercado ----------
E.marketList = ()=>{
  const sc=E.user().dep.scouting;
  if(!S.market||S.market.round!==S.round||S.market.season!==S.season){
    const list=[];
    S.clubs.filter(c=>c.id!==S.userClub).forEach(c=>{
      E.clubPlayers(c.id,'A').forEach(p=>{ if(Math.random()<0.18+sc*0.03) list.push(p.id); });
    });
    // agentes libres / extranjeros
    const fa=S.freeAgents=(S.freeAgents||[]).filter(id=>S.players[id]&&!S.players[id].club);
    while(fa.length<8+sc*2){const nat=U.pick(['ARG','BRA','COL','PAR','VEN','BOL','BOL']); const p=E.newPlayer({nat,pos:U.pick(BM.POS),age:U.ri(19,32),ovr:U.rnd(55,68+sc*1.5),club:null}); fa.push(p.id);}
    S.market={round:S.round,season:S.season,ids:list.concat(fa)};
  }
  return S.market.ids.map(id=>S.players[id]).filter(p=>p&&p.club!==S.userClub);
};
E.askPrice = p=>{const sd=E.user().dep.sportsdir; return Math.round(E.value(p)*(p.club?1.25:0.4)*(1-sd*0.04)/500)*500;};
E.buy = id=>{
  const p=S.players[id], c=E.user(); if(!p) return 'No existe';
  if(E.clubPlayers(c.id,'A').length>=32) return 'Plantel lleno (máx. 32).';
  const price=E.askPrice(p); if(c.balance<price) return 'No alcanza el dinero.';
  const seller=p.club?E.club(p.club):null;
  c.balance-=price; finLog('Fichaje: '+p.name,-price); if(seller){seller.balance+=price; seller.lineup=seller.lineup.map(x=>x===id?null:x);}
  p.club=c.id; p.cat='A'; p.num=0; p.euro=false; assignNumbers(c.id);
  if(S.market) S.market.ids=S.market.ids.filter(x=>x!==id);
  news('✍️ Fichaje: '+p.name+' ('+p.pos+', '+E.ovrI(p)+') llega '+(seller?'desde '+seller.name:'como agente libre')+' por '+U.money(price)+'.');
  if(seller){ fixAILineup(seller); }
  return null;
};
E.sellPrice = p=>{const sd=E.user().dep.sportsdir; return Math.round(E.value(p)*(0.75+sd*0.04)/500)*500;};
E.sell = id=>{
  const p=S.players[id], c=E.user(); const buyers=S.clubs.filter(x=>x.id!==c.id&&x.balance>E.sellPrice(p));
  if(!buyers.length) return 'Ningún club puede pagarlo ahora.';
  const b=U.pick(buyers), price=E.sellPrice(p);
  b.balance-=price; c.balance+=price; finLog('Venta: '+p.name,price);
  p.club=b.id; p.cat='A'; p.euro=false; p.num=0; assignNumbers(b.id);
  c.lineup=c.lineup.map(x=>x===id?null:x);
  news('🤝 '+p.name+' fue vendido a '+b.name+' por '+U.money(price)+'.'); return null;
};
E.release = id=>{const p=S.players[id]; news('👋 '+p.name+' deja el club.'); removePlayer(id);};
function fixAILineup(c){ if(!E.validLineup(c)) c.lineup=E.autoLineup(c.id,c.formation); }

// ---------- Movimientos de categoría ----------
E.catOf = age=>{for(let i=BM.YOUTH_CATS.length-1;i>=0;i--){const c=BM.YOUTH_CATS[i]; if(age<=c.max)return c.id;} return 'A';};
E.promote = (id,cat)=>{const p=S.players[id]; p.cat=cat; if(cat==='A'){assignNumbers(p.club); news('⭐ '+p.name+' ('+p.age+' años) sube al primer equipo.');} return null;};

// ---------- Desarrollo semanal ----------
function devRate(age){ if(age<=12)return .05; if(age<=15)return .045; if(age<=18)return .038; if(age<=21)return .03; if(age<=23)return .02; if(age<=26)return .008; if(age<=29)return 0; if(age<=31)return -.035; if(age<=33)return -.07; return -.12; }
function developPlayer(p,c,user){
  const o=E.ovr(p), r=devRate(p.age); const w=BM.POS_W[p.pos];
  if(r>0){
    let mult=0.7+c.fac.training*0.09+c.fac.gym*0.03;
    if(p.cat!=='A') mult+=c.fac.residence*0.08; else mult+=0.1+Math.min(p.apps,20)*0.01;
    if(p.euro) mult+=0.25+S.euro.level*0.04;
    if(!user) mult=1;
    const gain=Math.max(0,p.pot-o)*r*mult*U.rnd(0.5,1.5)/4;
    for(const k in w){ p.a[k]=Math.min(99,p.a[k]+gain*(0.6+w[k]*2.2)); }
    if(Math.random()<0.3){const k=U.pick(BM.ATTRS); if(k!=='por'||p.pos==='POR') p.a[k]=Math.min(99,p.a[k]+gain*0.5);}
  } else if(r<0){
    const loss=-r*U.rnd(0.5,1.5)/4;
    p.a.rit=Math.max(5,p.a.rit-loss*1.6); p.a.fis=Math.max(5,p.a.fis-loss*1.3);
    for(const k in w) p.a[k]=Math.max(5,p.a[k]-loss*0.5);
    p.a.men=Math.min(99,p.a.men+0.03);
  }
}
function weeklyPlayers(){
  S.clubs.forEach(c=>{
    const user=c.id===S.userClub;
    const rec=user?(26+c.fac.pool*3+c.fac.sauna*3+c.fac.nutrition*2):30;
    E.clubPlayers(c.id).forEach(p=>{
      developPlayer(p,c,user);
      p.fit=Math.min(100,p.fit+rec);
      if(p.inj>0){p.inj--; if(p.inj===0&&user) news('💪 '+p.name+' se recuperó de su lesión.');}
      if(p.susp){p.susp--;}
      p.morale=p.morale+(72-p.morale)*0.08;
    });
  });
}

// ---------- Economía por fecha ----------
E.attendance = (c,opp)=>{
  const cap=E.stadiumCap(c); const derby=opp&&E.isDerby(c.id,opp.id);
  let fill=0.22+c.fans*0.045+(c.rep-60)*0.008+formScore(c)*0.04+(opp?(opp.rep-60)*0.006:0)+c.std.screen*0.02+c.dep.press*0.01;
  fill*=Math.pow(5/Math.max(1,c.std.price),0.55);
  if(derby) fill=fill*1.8+0.2;
  return Math.round(cap*U.clamp(fill,0.08,1));
};
function formScore(c){let s=0;(c.form||[]).slice(-5).forEach(r=>s+=r==='G'?1:r==='E'?0:-1);return s;}
E.formScore=formScore;
function matchdayIncome(c,opp){
  const att=E.attendance(c,opp); const tick=att*c.std.price; const vip=c.std.vip*9000+(c.std.lights*4000);
  c.balance+=tick+vip; if(c.id===S.userClub){finLog('Taquilla vs '+opp.short+' ('+att.toLocaleString('es')+' hinchas)',tick); if(vip)finLog('Palcos VIP y TV nocturna',vip);}
  return att;
}
function weeklyEconomy(){
  S.clubs.forEach(c=>{
    const user=c.id===S.userClub;
    const tv=Math.round((9000+(c.rep-55)*700)*(1+c.dep.finance*0.06));
    const spons=Math.round(Math.max(2500,(c.rep-45)*330)*(1+c.dep.marketing*0.12));
    const merch=Math.round(c.fans*650*(1+c.std.shop*0.25+c.dep.marketing*0.05));
    const k=E.weeklyCosts(c);
    c.balance+=tv+spons+merch;
    if(user){
      finLog('Derechos de TV',tv); finLog('Sponsors',spons); finLog('Merchandising',merch);
      c.balance-=k.wages+k.fac+k.dep+k.youth;
      finLog('Sueldos',-k.wages); finLog('Mantenimiento ciudad deportiva',-k.fac); finLog('Departamentos',-k.dep); finLog('Divisiones menores',-k.youth);
    } else {
      c.balance-=k.wages*0.8; // IA simplificada
    }
  });
}

// ---------- Avanzar fecha ----------
E.currentFixtures = ()=>S.fixtures[S.round]||[];
E.userFixture = ()=>E.currentFixtures().find(m=>m.h===S.userClub||m.a===S.userClub);
E.seasonOver = ()=>S.round>=S.fixtures.length;

// aplica un resultado de partido (de la simulación) al estado
E.applyResult = (m, res)=>{
  m.hg=res.hg; m.ag=res.ag;
  const H=E.club(m.h), A=E.club(m.a);
  const rh=res.hg>res.ag?'G':res.hg<res.ag?'P':'E', ra=rh==='G'?'P':rh==='P'?'G':'E';
  H.form.push(rh); A.form.push(ra); if(H.form.length>10)H.form.shift(); if(A.form.length>10)A.form.shift();
  const att=matchdayIncome(H,A); m.att=att;
  const derby=E.isDerby(m.h,m.a);
  [[H,rh],[A,ra]].forEach(([c,r])=>{
    const psy=c.fac.psych||0;
    const dm=(r==='G'?6:r==='P'?-6:1)*(derby?2:1)*(1-psy*0.08);
    E.clubPlayers(c.id,'A').forEach(p=>p.morale=U.clamp(p.morale+dm,20,99));
    if(c.id===S.userClub){ c.fans=U.clamp(c.fans+(r==='G'?0.03:r==='P'?-0.02:0)*(derby?3:1),1,10); }
  });
  // estadísticas de jugadores
  (res.pstats||[]).forEach(ps=>{
    const p=S.players[ps.id]; if(!p) return;
    p.apps++; p.goals+=ps.g||0; p.assists+=ps.as||0; p.rsum+=ps.rt||6;
    p.fit=U.clamp(ps.fit!==undefined?ps.fit:p.fit-25,10,100);
    if(ps.inj){const med=E.club(p.club).fac.medical+E.club(p.club).dep.medicaldep; p.inj=Math.max(1,Math.round(ps.inj*(1-med*0.06)));}
    if(ps.red){p.susp=2;} if(ps.y){p.yel=(p.yel||0)+1; if(p.yel>=5){p.yel=0;p.susp=1;}}
  });
  if(m.h===S.userClub||m.a===S.userClub){
    const u=E.user(), opp=m.h===S.userClub?A:H, gf=m.h===S.userClub?res.hg:res.ag, ga=m.h===S.userClub?res.ag:res.hg;
    const word=gf>ga?'✅ Victoria':gf<ga?'❌ Derrota':'➖ Empate';
    news(word+' '+gf+'-'+ga+' ante '+opp.name+(derby?' en el CLÁSICO CRUCEÑO':'')+'.');
    if(derby&&gf>ga) news('🎆 ¡Santa Cruz es '+u.name+'! Fiesta en las calles tras ganar el clásico.');
  }
};

E.advanceRound = ()=>{
  // la fecha del usuario debe estar jugada; simular el resto
  const fx=E.currentFixtures();
  fx.forEach(m=>{ if(m.hg===null){ const r=BM.M.quickSim(m.h,m.a); E.applyResult(m,r);} });
  S.lastResults=fx.map(m=>({...m}));
  S.round++;
  weeklyPlayers(); weeklyEconomy(); worksWeek(); euroWeek(); schoolWeek();
  if(S.round%3===0) schoolMonth();
  S.clubs.forEach(c=>{ if(c.id!==S.userClub){ if(Math.random()<0.15)c.formation=pickAIFormation(c); c.lineup=E.autoLineup(c.id,c.formation);} });
  const u=E.user(); if(!E.validLineup(u)){ u.lineup=fillLineup(u); }
  if(u.balance<0&&S.round%3===0) news('⚠️ La directiva está preocupada: el club está en números rojos ('+U.money(u.balance)+').');
  randomEvents();
  E.save();
};
function fillLineup(c){
  const sl=BM.FORMATIONS[c.formation]; const cur=(c.lineup||[]).slice(0,sl.length);
  const used=new Set(); const pool=E.clubPlayers(c.id,'A').filter(E.available);
  const res=sl.map((s,i)=>{const p=S.players[cur[i]]; if(p&&p.club===c.id&&p.cat==='A'&&E.available(p)&&!used.has(p.id)){used.add(p.id);return p.id;} return null;});
  res.forEach((id,i)=>{ if(id)return; let best=null,bv=-1; pool.forEach(p=>{if(used.has(p.id))return; const v=E.slotRating(p,sl[i][0]); if(v>bv){bv=v;best=p;}}); if(best){used.add(best.id);res[i]=best.id;} });
  return res;
}
E.fillLineup=fillLineup;
function randomEvents(){
  const u=E.user();
  if(Math.random()<0.06){const amt=U.ri(2,6)*10000; u.balance+=amt; finLog('Bono de sponsor',amt); news('🤝 Un sponsor local renueva y aporta '+U.money(amt)+' extra.');}
  if(Math.random()<0.05){const y=E.clubPlayers(u.id).filter(p=>p.cat!=='A'&&p.age>=14); if(y.length){const p=U.pick(y); p.a.men+=2; p.a.tir+=1; news('🌟 El cuerpo técnico destaca a '+p.name+' ('+BM.YOUTH_CATS.find(c=>c.id===p.cat).name+'): "tiene algo especial".');}}
  if(Math.random()<0.04){const k=E.schoolTotals(); news('📸 La escuelita sale en la tele: más familias preguntan por inscripciones ('+k.kids+'/'+k.cap+').');}
}

// ---------- Tabla ----------
E.table = ()=>{
  const t={}; S.clubs.forEach(c=>t[c.id]={id:c.id,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0});
  S.fixtures.forEach(r=>r.forEach(m=>{ if(m.hg===null)return; const h=t[m.h],a=t[m.a]; if(!h||!a)return;
    h.pj++;a.pj++;h.gf+=m.hg;h.gc+=m.ag;a.gf+=m.ag;a.gc+=m.hg;
    if(m.hg>m.ag){h.g++;a.p++;h.pts+=3;} else if(m.hg<m.ag){a.g++;h.p++;a.pts+=3;} else {h.e++;a.e++;h.pts++;a.pts++;} }));
  return Object.values(t).sort((x,y)=>y.pts-x.pts||(y.gf-y.gc)-(x.gf-x.gc)||y.gf-x.gf);
};
E.scorers = ()=>Object.values(S.players).filter(p=>p.club&&p.cat==='A'&&p.goals>0).sort((a,b)=>b.goals-a.goals).slice(0,15);

// ---------- Fin de temporada ----------
E.endSeason = ()=>{
  const tab=E.table(); const u=E.user();
  const prizes=[700000,450000,320000,250000,200000,170000,150000,130000,120000,110000,100000,90000,80000,70000,60000,50000];
  tab.forEach((r,i)=>{const c=E.club(r.id); c.balance+=prizes[i]; if(c.id===u.id) finLog('Premio por posición '+(i+1)+'°',prizes[i]);
    c.rep=U.clamp(c.rep+(i<3?1.5:i<8?0.5:i>12?-1:0),50,90);});
  const champ=E.club(tab[0].id); const pos=tab.findIndex(r=>r.id===u.id)+1;
  S.history.unshift({season:S.season,champ:champ.name,userPos:pos});
  news('🏆 '+champ.name+' es CAMPEÓN de la temporada '+S.season+'.');
  if(champ.id===u.id){S.trophies.push('Liga '+S.season); news('🏆🏆 ¡¡SOMOS CAMPEONES!! '+u.name+' levanta la copa '+S.season+'.');}
  // descenso: último desciende; penúltimo juega repechaje (50%)
  const down=[tab[15].id]; if(Math.random()<0.5) down.push(tab[14].id);
  const relegated=down.filter(id=>id!==u.id);
  if(down.includes(u.id)) news('😱 El club se salvó en los escritorios... la directiva da una última oportunidad.');
  relegated.forEach(id=>{
    const c=E.club(id); news('⬇️ '+c.name+' desciende.');
    E.clubPlayers(id).forEach(p=>removePlayer(p.id));
    S.clubs=S.clubs.filter(x=>x.id!==id);
    S.relegatedPool=(S.relegatedPool||[]); S.relegatedPool.push(BM.CLUBS.find(x=>x.id===id)||BM.PROMO_POOL.find(x=>x.id===id));
  });
  relegated.forEach(()=>{
    let pool=BM.PROMO_POOL.concat(S.relegatedPool||[]).filter(x=>x&&!S.clubs.some(c=>c.id===x.id)&&!relegated.includes(x.id));
    const nc=initClub(U.pick(pool)); S.clubs.push(nc); genSquad(nc); nc.formation=pickAIFormation(nc); news('⬆️ '+nc.name+' asciende a la División Profesional.');
  });
  // exportados: reventas
  S.euro.exported.forEach(x=>{ if(!x.resold&&Math.random()<0.3){x.resold=true; const tot=Math.round(x.fee*U.rnd(1.8,5)); const cut=Math.round(tot*x.sellOn/100); u.balance+=cut; finLog('Reventa de '+x.name+' ('+x.sellOn+'%)',cut); news('💰 '+x.name+' fue revendido por '+U.money(tot)+'. ¡Cobramos el '+x.sellOn+'%: '+U.money(cut)+'!');} });
  // edad, retiros, categorías
  const teamAvg=E.teamRating(u.id);
  Object.values(S.players).forEach(p=>{
    if(!p.club){ p.age++; return; }
    p.age++; p.goals=0;p.apps=0;p.assists=0;p.rsum=0;p.yel=0;p.susp=0;
    if(p.cat==='A'){
      if(p.age>=36||(p.age>=33&&Math.random()<0.35)){ if(p.club===u.id)news('👴 '+p.name+' se retira del fútbol a los '+p.age+' años.'); removePlayer(p.id); }
    } else {
      const nc=E.catOf(p.age);
      if(nc==='A'){ // sale de la Sub-23
        if(E.ovr(p)>=teamAvg-5&&E.clubPlayers(u.id,'A').length<30){p.cat='A'; news('⭐ '+p.name+' termina su ciclo en la Sub-23 y firma con el primer equipo.');}
        else { news('👋 '+p.name+' termina su ciclo juvenil y deja el club.'); removePlayer(p.id); }
      } else {
        const idx=c=>BM.YOUTH_CATS.findIndex(x=>x.id===c);
        if(idx(nc)<idx(p.cat)) p.cat=nc; // sube por edad (si estaba adelantado se queda)
      }
    }
  });
  // nueva camada juvenil en Sub-10 / Sub-12 / Sub-15 (captación)
  const rec=u.dep.recruit, sc=u.dep.scouting;
  for(let i=0;i<6+rec;i++){const age=U.pick([10,12,13,15,17]); E.newPlayer({club:u.id,cat:E.catOf(age),age,pos:U.pick(BM.POS),ovr:E.youthBaseOvr(age)+U.gauss()*3,pot:Math.round(U.clamp(55+(u.rep-60)/2+U.gauss()*9+sc,40,95))});}
  // escuelita: cumplen años; los de 10 egresan (los mejores a Sub-10)
  let grads=[];
  S.school.sedes.forEach(sd=>{ sd.kids.forEach(k=>k.age++); grads=grads.concat(sd.kids.filter(k=>k.age>=10)); sd.kids=sd.kids.filter(k=>k.age<10); });
  grads.sort((a,b)=>E.kidVal(b)-E.kidVal(a)); const take=grads.slice(0,4+rec);
  take.forEach(k=>{ const p=E.newPlayer({club:u.id,cat:'S10',age:10,pos:U.pick(BM.POS),ovr:E.youthBaseOvr(10)+(E.kidVal(k)-50)*0.12,pot:Math.round(U.clamp(k.tal*0.75+25,40,96))}); p.name=k.name; p.fromSchool=true; });
  if(grads.length) news('🎓 Egresan '+grads.length+' niños de la escuelita; '+take.length+' de los mejores pasan a la Sub-10.');
  S.school.sedes.forEach(sd=>{ const n=Math.min(500-sd.kids.length,U.ri(60,110)); for(let i=0;i<n;i++) sd.kids.push(newKid(5,6)); });
  // IA: rellenar planteles
  S.clubs.forEach(c=>{
    if(c.id===u.id) return;
    const ps=E.clubPlayers(c.id,'A');
    const need={}; SQUAD_TEMPLATE.forEach(p=>need[p]=(need[p]||0)+1); ps.forEach(p=>need[p.pos]--);
    for(const pos in need) for(let i=0;i<need[pos];i++) E.newPlayer({club:c.id,pos,age:U.ri(18,24),ovr:52+(c.rep-60)*0.55+U.gauss()*4,nat:Math.random()<0.2?U.pick(['ARG','BRA','COL']):'BOL'});
    assignNumbers(c.id);
  });
  assignNumbers(u.id);
  S.season++; S.round=0; S.finSeason={in:0,out:0};
  S.fixtures=makeFixtures(S.clubs.map(c=>c.id));
  S.clubs.forEach(c=>{c.form=[]; c.lineup=c.id===u.id?fillLineup(c):E.autoLineup(c.id,c.formation);});
  news('📅 Arranca la temporada '+S.season+'. ¡Nuevos objetivos!');
  E.save();
};

// ---------- Guardar / cargar ----------
E.save = ()=>{ try{ localStorage.setItem('bm_save',JSON.stringify(S)); }catch(e){ console.warn('save',e); } };
E.load = ()=>{ try{ const t=localStorage.getItem('bm_save'); if(!t) return false; S=JSON.parse(t); return true; }catch(e){ return false; } };
E.hasSave = ()=>{ try{ return !!localStorage.getItem('bm_save'); }catch(e){ return false; } };
E.exportSave = ()=>JSON.stringify(S);
E.importSave = txt=>{ const o=JSON.parse(txt); if(!o.clubs||!o.players) throw new Error('Archivo inválido'); S=o; E.save(); };
E.wipe = ()=>{ try{ localStorage.removeItem('bm_save'); }catch(e){} S=null; };
})();
