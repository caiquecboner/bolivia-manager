"use strict";
// ======================= EXTRAS: Arena, cesiones, directiva, sponsors, logros, sonido =======================
(function(){
const U=BM.U, E=BM.E, G=BM.G;
const X = BM.X = {};
const S = ()=>E.get();
const news = t=>E.news(t), fin=(t,v)=>E.finLog(t,v);

// ---------------- Inicialización / migración ----------------
function ensure(){
  const s=S(); if(!s) return;
  if(!s.ext) s.ext={conf:60,st:{},ach:{},sponsor:null,sponsorOffers:null,training:'bal',arena:null,debt:null,arenaFund:{},loanLog:[]};
  const x=s.ext; x.st=x.st||{}; x.ach=x.ach||{}; x.arenaFund=x.arenaFund||{}; x.loanLog=x.loanLog||[];
  Object.values(s.players).forEach(p=>{ if(p.club===s.userClub&&p.cat!=='A'&&p.hg===undefined) p.hg=true; });
  if(!x.obj) newObjectives();
  if(!x.sponsor&&!x.sponsorOffers) x.sponsorOffers=genSponsors();
}
X.ensure=ensure;
const wrap=(name,before,after)=>{const base=E[name]; E[name]=function(...a){ if(before) before(...a); const r=base.apply(this,a); if(after) after(r,...a); return r; };};
wrap('newGame',null,()=>{ ensure(); markHomegrown(); E.save(); });
wrap('load',null,(ok)=>{ if(ok) ensure(); });
wrap('importSave',null,()=>{ ensure(); E.save(); });
function markHomegrown(){ const s=S(); Object.values(s.players).forEach(p=>{ if(p.club===s.userClub&&p.cat!=='A') p.hg=true; }); }

// Jugadores cedidos no están disponibles para el club
const baseAvail=E.available; E.available=p=>baseAvail(p)&&!p.loan;
// Los ascendidos desde la escuelita/cantera quedan marcados como "de la casa"
wrap('promoteKid',null,()=>{ markHomegrown(); });

// ---------------- Directiva y objetivos ----------------
function newObjectives(){
  const s=S(), u=E.user(); const x=s.ext;
  const rank=s.clubs.slice().sort((a,b)=>b.rep-a.rep).findIndex(c=>c.id===u.id)+1;
  const target=Math.min(12,Math.max(1,rank+1));
  const obj=[{id:'pos',icon:'🏆',text:target===1?'Salir campeón':'Terminar entre los '+target+' primeros',target}];
  if(u.id==='BLO'||u.id==='ORI') obj.push({id:'derby',icon:'🔥',text:'Ganar al menos un Clásico Cruceño',target:1});
  obj.push({id:'debuts',icon:'🌱',text:'Hacer debutar a 2 jugadores de la casa',target:2});
  obj.push({id:'cash',icon:'💰',text:'Terminar la temporada con la caja en positivo',target:0});
  obj.push({id:'school',icon:'🧒',text:'Llegar a 450 niños en la escuelita',target:450});
  x.obj=obj; x.st={wins:0,derbyWins:0,debuts:0,goleada:false};
}
X.objStatus=o=>{
  const s=S(), x=s.ext, u=E.user();
  if(o.id==='pos'){const p=E.table().findIndex(r=>r.id===u.id)+1; return {ok:p<=o.target,txt:'Vas '+p+'°'};}
  if(o.id==='derby') return {ok:x.st.derbyWins>=1,txt:x.st.derbyWins+' ganado(s)'};
  if(o.id==='debuts') return {ok:x.st.debuts>=o.target,txt:x.st.debuts+'/'+o.target};
  if(o.id==='cash') return {ok:u.balance>=0,txt:U.money(u.balance)};
  if(o.id==='school') return {ok:E.schoolTotals().kids>=o.target,txt:E.schoolTotals().kids+'/'+o.target};
  return {ok:false,txt:''};
};
X.confText=c=>c>=80?'La directiva está encantada':c>=60?'La directiva confía en vos':c>=40?'La directiva te observa':c>=20?'La directiva está molesta':'⚠️ Ultimátum de la directiva';

// ---------------- Sponsors ----------------
const SPONSOR_NAMES=['Banco Tajibo','Telecom Oriente','Lácteos La Pampita','Constructora Chiquitana','Supermercados El Bibosí','Seguros Guapurú','Aceites Monte Verde','Motos Rápido Camba','Café Samaipata','Agro Pailón','Energía Cordillera','Fintech Totaí'];
function genSponsors(){
  const u=E.user(); const base=Math.max(3000,(u.rep-45)*380);
  const names=SPONSOR_NAMES.slice().sort(()=>Math.random()-0.5);
  return [
    {name:names[0],type:'Fijo',weekly:Math.round(base*1.25/100)*100,winBonus:0,objBonus:0,desc:'Pago fijo alto, sin bonos.'},
    {name:names[1],type:'Por resultados',weekly:Math.round(base*0.7/100)*100,winBonus:Math.round(base*1.4/100)*100,objBonus:0,desc:'Menos fijo, pero paga un bono por cada victoria.'},
    {name:names[2],type:'Por objetivos',weekly:Math.round(base*0.95/100)*100,winBonus:0,objBonus:Math.round(base*30/1000)*1000,desc:'Fijo medio y un gran bono por cada objetivo cumplido.'},
  ];
}
X.pickSponsor=i=>{const x=S().ext; const o=x.sponsorOffers&&x.sponsorOffers[i]; if(!o) return 'Oferta no disponible'; x.sponsor=o; x.sponsorOffers=null; news('🤝 '+o.name+' es el nuevo sponsor principal ('+o.type+').'); E.save(); return null;};

// ---------------- Entrenamiento semanal ----------------
X.TRAINING=[
  {id:'bal',icon:'⚖️',name:'Equilibrado',desc:'Un poco de todo, sin riesgos.'},
  {id:'fis',icon:'🏃',name:'Físico',desc:'Más ritmo y físico, mejor recuperación. Algo más de lesiones.'},
  {id:'ata',icon:'🎯',name:'Ataque',desc:'Tiro, regate y definición.'},
  {id:'def',icon:'🧱',name:'Defensa',desc:'Marca, cabezazo y orden atrás.'},
  {id:'tac',icon:'🧠',name:'Táctico',desc:'Pase y lectura de juego (mental).'},
  {id:'juv',icon:'🌱',name:'Foco juveniles',desc:'Los entrenadores priorizan la cantera: crecen mucho más rápido.'},
];
function training(){
  const s=S(), u=E.user(), t=s.ext.training||'bal';
  const ps=E.clubPlayers(u.id,'A').filter(p=>!p.loan);
  const g=(p,ks,v)=>ks.forEach(k=>p.a[k]=Math.min(99,p.a[k]+v*(p.age<=24?1.3:p.age>=31?0.4:1)));
  ps.forEach(p=>{
    if(t==='bal') g(p,['pas','men'],0.03);
    if(t==='fis'){ g(p,['rit','fis'],0.07); p.fit=Math.min(100,p.fit+6); if(Math.random()<0.004){p.inj=U.ri(1,3); news('🚑 '+p.name+' se resintió en un entrenamiento físico ('+p.inj+' sem).');} }
    if(t==='ata') g(p,['tir','reg'],0.07);
    if(t==='def') g(p,['def','fis'],0.07);
    if(t==='tac') g(p,['pas','men'],0.07);
  });
  if(t==='juv') E.clubPlayers(u.id).filter(p=>p.cat!=='A').forEach(p=>grow(p,0.45));
}
function grow(p,mult){ // crecimiento extra hacia el potencial
  const o=E.ovr(p); const w=BM.POS_W[p.pos]; const gain=Math.max(0,p.pot-o)*0.03*mult*U.rnd(0.6,1.4);
  for(const k in w) p.a[k]=Math.min(99,p.a[k]+gain*(0.6+w[k]*2.2));
}

// ---------------- Cesiones (15 a 21 años) ----------------
const ABROAD=[
  {name:'Reserva de un club argentino',flag:'🇦🇷',level:62,dev:1.4,fee:0.08},
  {name:'Sub-20 de un club brasileño',flag:'🇧🇷',level:63,dev:1.45,fee:0.1},
  {name:'Filial de un club portugués',flag:'🇵🇹',level:64,dev:1.55,fee:0.12},
];
X.loanEligible=p=>p&&p.club===S().userClub&&p.age>=15&&p.age<=21&&!p.loan;
X.loanTargets=p=>{
  const s=S(), u=E.user(), list=[];
  s.clubs.filter(c=>c.id!==u.id).sort((a,b)=>a.rep-b.rep).slice(0,5).concat(s.clubs.filter(c=>c.id!==u.id).sort((a,b)=>b.rep-a.rep).slice(0,1)).forEach(c=>list.push({kind:'Primera',id:c.id,name:c.name,flag:'🇧🇴',level:E.teamRating(c.id)||60,dev:1.2,fee:0.05}));
  BM.PROMO_POOL.filter(c=>!s.clubs.some(x=>x.id===c.id)).slice(0,3).forEach(c=>list.push({kind:'Ascenso',id:c.id,name:c.name,flag:'🇧🇴',level:52,dev:1.0,fee:0}));
  if(p.age>=18) ABROAD.forEach((a,i)=>list.push({kind:'Exterior',id:'EXT'+i,name:a.name,flag:a.flag,level:a.level,dev:a.dev,fee:a.fee}));
  return list.map(t=>({...t,minutes:U.clamp(0.5+(E.ovr(p)-t.level)*0.045,0.05,0.92),feeAmt:Math.round(E.value(p)*t.fee/500)*500}));
};
X.loanOut=(pid,tid,dur)=>{
  const s=S(), p=s.players[pid]; if(!X.loanEligible(p)) return 'Solo jugadores de 15 a 21 años que no estén cedidos.';
  const t=X.loanTargets(p).find(x=>x.id===tid); if(!t) return 'Destino no válido.';
  const until=dur==='half'?Math.min(s.fixtures.length,s.round+15):s.fixtures.length;
  p.loan={club:t.name,flag:t.flag,kind:t.kind,level:t.level,dev:t.dev,minutes:t.minutes,until,apps:0,goals:0,rsum:0,start:E.ovr(p),wagePct:t.kind==='Ascenso'?0.5:1};
  const u=E.user(); u.lineup=u.lineup.map(x=>x===pid?null:x);
  if(t.feeAmt>0){u.balance+=t.feeAmt; fin('Cesión de '+p.name,t.feeAmt);}
  news('🔁 '+p.name+' ('+p.age+' años) se va cedido a '+t.flag+' '+t.name+' hasta la fecha '+until+'.');
  E.save(); return null;
};
X.recall=pid=>{const p=S().players[pid]; if(!p||!p.loan) return 'No está cedido.'; endLoan(p,true); E.save(); return null;};
function endLoan(p,early){
  const l=p.loan; const diff=Math.round(E.ovr(p)-l.start); p.loan=null;
  const avg=l.apps?(l.rsum/l.apps).toFixed(1):'—';
  news((early?'↩️ Repatriamos a ':'🏠 Vuelve de su cesión ')+p.name+' ('+esc(l.club)+'): '+l.apps+' PJ, '+l.goals+' goles, nota '+avg+', '+(diff>=0?'+':'')+diff+' de media.');
  S().ext.loanLog.unshift({name:p.name,club:l.club,flag:l.flag,apps:l.apps,goals:l.goals,diff,season:S().season});
  if(diff>=5) S().ext.st.loanBoom=true;
  if(early) p.morale=Math.max(20,p.morale-8);
}
const esc=s=>String(s);
function loansWeek(){
  const s=S(), u=E.user(); let cover=0;
  Object.values(s.players).filter(p=>p.loan&&p.club===u.id).forEach(p=>{
    const l=p.loan;
    if(Math.random()<l.minutes){ l.apps++; const rt=U.clamp(6.2+(E.ovr(p)-l.level)*0.06+U.gauss()*0.6,4,9.5); l.rsum+=rt; if(Math.random()<({DC:.3,ED:.2,EI:.2,MCO:.18}[p.pos]||0.05)){l.goals++;} grow(p,l.dev*(1+(rt-6)*0.2)); p.morale=Math.min(99,p.morale+1); }
    else { grow(p,0.25); p.morale=Math.max(25,p.morale-1); }
    cover+=Math.round(E.wage(p)*0.4*l.wagePct);
    if(l.apps>0&&(s.round%5===0)) news('📋 Informe de cesión: '+p.name+' en '+l.club+': '+l.apps+' PJ, '+l.goals+' goles, nota '+(l.rsum/l.apps).toFixed(1)+'.');
    if(s.round>=l.until) endLoan(p,false);
  });
  if(cover>0){u.balance+=cover; fin('Sueldos de cedidos pagados por otros clubes',cover);}
}

// ---------------- Arena / estadio propio ----------------
X.arenaInfo=c=>{
  if(c.id==='BLO') return {name:'Blooming Arena',place:'en la sede del club',cap:30000,cost:4200000,color:'#3ab4ff',special:true,
    pitch:'Un estadio techado, con la tribuna celeste pegada a la cancha y la sede social integrada. El sueño de la Academia.'};
  if(c.id==='ORI') return {name:'Arena Refinera',place:'en el predio del club',cap:28000,cost:3900000,color:'#0a8f3c',special:true,pitch:'La nueva casa verdolaga: tribunas empinadas y la hinchada encima de la cancha.'};
  return {name:c.name+' Arena',place:'en un terreno del club',cap:24000,cost:3400000,color:c.c1,pitch:'Un estadio propio para dejar de pagar alquiler y llenar la caja cada fecha.'};
};
X.ARENA_PHASES=[
  {n:'Cimientos y movimiento de tierra',w:8,icon:'🚜'},
  {n:'Estructura y tribunas',w:10,icon:'🏗️'},
  {n:'Techo y fachada',w:8,icon:'🏛️'},
  {n:'Césped, luces y pantalla gigante',w:4,icon:'💡'},
];
X.arenaTotalWeeks=()=>X.ARENA_PHASES.reduce((s,p)=>s+p.w,0);
X.startArena=(name)=>{
  const s=S(), u=E.user(), x=s.ext; if(u.std.owned) return 'El club ya tiene estadio propio.'; if(x.arena) return 'La obra ya está en marcha.';
  const info=X.arenaInfo(u); const ant=Math.round(info.cost*0.25);
  if(u.balance<ant) return 'Necesitás '+U.money(ant)+' de anticipo (25%). Probá las opciones de financiamiento.';
  u.balance-=ant; fin('Anticipo: '+(name||info.name),-ant);
  const total=X.arenaTotalWeeks();
  x.arena={name:name||info.name,done:0,total,pay:Math.round(info.cost*0.75/total),cap:info.cap,stalled:false};
  news('🏗️ ¡HISTÓRICO! Se pone la piedra fundamental del '+x.arena.name+' '+info.place+'. Obra: '+total+' semanas.');
  E.save(); return null;
};
X.arenaPhase=a=>{let acc=0; for(let i=0;i<X.ARENA_PHASES.length;i++){acc+=X.ARENA_PHASES[i].w; if(a.done<acc) return i;} return X.ARENA_PHASES.length;};
X.FUNDING=[
  {id:'boxes',icon:'🥂',name:'Preventa de palcos',desc:'Las empresas compran palcos por 5 años.',amount:()=>350000},
  {id:'fans',icon:'🧱',name:'Campaña "Un ladrillo para mi club"',desc:'La hinchada aporta según su tamaño y pasión.',amount:()=>Math.round(E.user().fans*42000/1000)*1000},
  {id:'naming',icon:'🏷️',name:'Socio de naming',desc:'Una empresa pone su marca junto al nombre del estadio.',amount:()=>650000},
  {id:'bank',icon:'🏦',name:'Préstamo bancario',desc:'Recibís $1M y devolvés $1,25M en 40 semanas.',amount:()=>1000000},
];
X.fund=id=>{
  const s=S(), x=s.ext, u=E.user(); const f=X.FUNDING.find(z=>z.id===id); if(!f) return 'No existe.';
  if(x.arenaFund[id]) return 'Esa opción ya se usó.';
  if(u.std.owned) return 'El estadio ya está hecho.';
  const amt=f.amount(); u.balance+=amt; x.arenaFund[id]=true; fin(f.name,amt);
  if(id==='bank') x.debt={weekly:Math.round(1250000/40),left:40};
  news(f.icon+' '+f.name+': ingresan '+U.money(amt)+' para el estadio.'); E.save(); return null;
};
function arenaWeek(){
  const s=S(), x=s.ext, u=E.user();
  if(x.debt&&x.debt.left>0){u.balance-=x.debt.weekly; fin('Cuota préstamo bancario',-x.debt.weekly); x.debt.left--; if(!x.debt.left){x.debt=null; news('🏦 Terminamos de pagar el préstamo del estadio.');}}
  const a=x.arena; if(!a) return;
  if(u.balance<0){ if(!a.stalled) news('⛔ La obra del '+a.name+' está parada: no hay plata en la caja.'); a.stalled=true; return; }
  if(a.stalled){a.stalled=false; news('▶️ Se reanuda la obra del '+a.name+'.');}
  const ph=X.arenaPhase(a); a.done++; u.balance-=a.pay; fin('Cuota obra '+a.name,-a.pay);
  const nph=X.arenaPhase(a);
  if(nph!==ph&&nph<X.ARENA_PHASES.length) news(X.ARENA_PHASES[nph].icon+' '+a.name+': terminó "'+X.ARENA_PHASES[ph].n+'". Arranca "'+X.ARENA_PHASES[nph].n+'".');
  if(a.done>=a.total){
    u.std.owned=true; u.std.name=a.name; u.std.cap=a.cap; u.std.pitch=Math.max(1,u.std.pitch); u.std.lights=Math.max(1,u.std.lights); u.std.screen=Math.max(1,u.std.screen);
    if(x.arenaFund.boxes) u.std.vip=Math.max(1,u.std.vip);
    u.rep=Math.min(90,u.rep+3); u.fans=Math.min(10,u.fans+1); x.arena=null; x.arenaDone=true;
    news('🎆🎆 ¡INAUGURACIÓN DEL '+a.name.toUpperCase()+'! '+a.cap.toLocaleString('es')+' hinchas, techo, luces y pantalla. Una noche histórica para el club.');
  }
}

// ---------------- Logros ----------------
X.ACH=[
  {id:'first_win',icon:'✅',name:'Primera victoria',desc:'Ganá tu primer partido.'},
  {id:'derby',icon:'🔥',name:'Dueño de Santa Cruz',desc:'Ganá un Clásico Cruceño.'},
  {id:'goleada',icon:'💥',name:'Goleada histórica',desc:'Ganá por 4 goles o más.'},
  {id:'unbeaten',icon:'🛡️',name:'Invicto',desc:'Sumá 10 partidos seguidos sin perder.'},
  {id:'champion',icon:'🏆',name:'Campeón',desc:'Ganá la División Profesional.'},
  {id:'debut5',icon:'🌱',name:'Semillero',desc:'Hacé debutar a 5 jugadores de la casa.'},
  {id:'euro_sale',icon:'✈️',name:'Puente abierto',desc:'Vendé un jugador a Europa.'},
  {id:'euro_1m',icon:'💶',name:'Venta millonaria',desc:'Vendé un jugador a Europa por $1M o más.'},
  {id:'loan_boom',icon:'🔁',name:'Cesión perfecta',desc:'Un cedido vuelve con +5 de media o más.'},
  {id:'school_full',icon:'🧒',name:'Cupo lleno',desc:'Llená una sede de la escuelita (500 niños).'},
  {id:'sedes3',icon:'🏫',name:'Escuelita en toda la ciudad',desc:'Tené 3 sedes de escuelita.'},
  {id:'max_fac',icon:'🏋️',name:'Primer mundo',desc:'Llevá una instalación al nivel 5.'},
  {id:'arena',icon:'🏟️',name:'La casa propia',desc:'Inaugurá el estadio propio.'},
  {id:'rich',icon:'💰',name:'Club millonario',desc:'Llegá a $10M en caja.'},
];
function unlock(id){
  const x=S().ext; if(x.ach[id]) return; x.ach[id]={s:S().season,r:S().round}; const a=X.ACH.find(z=>z.id===id);
  news('🏅 Logro desbloqueado: '+a.icon+' '+a.name+'.'); X.newAch=(X.newAch||[]); X.newAch.push(a);
}
function checkAch(){
  const s=S(), x=s.ext, u=E.user();
  if(x.st.wins>=1) unlock('first_win');
  if(x.st.derbyWins>=1) unlock('derby');
  if(x.st.goleada) unlock('goleada');
  if((u.form||[]).length>=10&&!u.form.slice(-10).includes('P')) unlock('unbeaten');
  if(s.trophies.length) unlock('champion');
  if((x.debutsTotal||0)>=5) unlock('debut5');
  if(s.euro.exported.length) unlock('euro_sale');
  if(s.euro.exported.some(e=>e.fee>=1e6)) unlock('euro_1m');
  if(x.st.loanBoom) unlock('loan_boom');
  if(s.school.sedes.some(sd=>sd.kids.length>=500)) unlock('school_full');
  if(s.school.sedes.length>=3) unlock('sedes3');
  if(Object.values(u.fac).some(v=>v>=5)) unlock('max_fac');
  if(x.arenaDone||u.std.owned) unlock('arena');
  if(u.balance>=1e7) unlock('rich');
}
X.checkAch=checkAch;

// ---------------- Conferencia de prensa ----------------
X.PRESS=[
  {id:'praise',icon:'👏',text:'"Estoy orgulloso de este grupo"',eff:'+Moral del plantel'},
  {id:'demand',icon:'😤',text:'"Hay que dar mucho más"',eff:'Más confianza de la directiva si perdiste, menos moral'},
  {id:'fans',icon:'🙌',text:'"Esto es para la hinchada"',eff:'+Hinchas y público'},
];
X.press=(id,gf,ga)=>{
  const u=E.user(), x=S().ext; const ps=E.clubPlayers(u.id,'A');
  if(id==='praise') ps.forEach(p=>p.morale=Math.min(99,p.morale+(gf>=ga?3:5)));
  if(id==='demand'){ ps.forEach(p=>p.morale=Math.max(20,p.morale-2)); if(gf<ga) x.conf=Math.min(100,x.conf+3); }
  if(id==='fans'){ u.fans=Math.min(10,u.fans+(gf>ga?0.06:0.03)); }
};

// ---------------- Enganches con el motor ----------------
wrap('applyResult',null,(r,m,res)=>{
  const s=S(); if(!s.ext) return; const u=s.userClub; if(m.h!==u&&m.a!==u) return;
  const x=s.ext, gf=m.h===u?res.hg:res.ag, ga=m.h===u?res.ag:res.hg, derby=E.isDerby(m.h,m.a);
  if(gf>ga){x.st.wins++; if(derby)x.st.derbyWins++; if(gf-ga>=4)x.st.goleada=true; if(x.sponsor&&x.sponsor.winBonus){E.user().balance+=x.sponsor.winBonus; fin('Bono de sponsor por victoria',x.sponsor.winBonus);}}
  x.conf=U.clamp(x.conf+(gf>ga?1.5:gf<ga?-2.5:0.2)*(derby?2:1),0,100);
  // debuts de jugadores de la casa
  (res.pstats||[]).forEach(ps=>{ const p=s.players[ps.id]; if(p&&p.club===u&&p.hg&&!p.debuted){ p.debuted=true; x.st.debuts++; x.debutsTotal=(x.debutsTotal||0)+1; news('🌟 ¡DEBUT! '+p.name+' ('+p.age+' años), formado en el club, juega su primer partido en Primera.'); } });
  checkAch();
});
wrap('advanceRound',null,()=>{
  const s=S(); if(!s.ext) return;
  training(); loansWeek(); arenaWeek();
  const x=s.ext; if(x.sponsor){E.user().balance+=x.sponsor.weekly; fin('Sponsor principal: '+x.sponsor.name,x.sponsor.weekly);}
  if(x.conf<20&&s.round%5===0) news('⚠️ La directiva está muy molesta. Hacen falta resultados YA.');
  checkAch(); E.save();
});
wrap('endSeason',()=>{
  const s=S(); if(!s.ext) return; const x=s.ext, u=E.user();
  Object.values(s.players).filter(p=>p.loan&&p.club===u.id).forEach(p=>endLoan(p,false));
  let ok=0; (x.obj||[]).forEach(o=>{const st=X.objStatus(o); o.done=st.ok; if(st.ok) ok++;});
  const prize=ok*100000; if(prize){u.balance+=prize; fin('Premio de la directiva ('+ok+' objetivos)',prize);}
  if(x.sponsor&&x.sponsor.objBonus&&ok){const b=x.sponsor.objBonus*ok; u.balance+=b; fin('Bono de sponsor por objetivos',b);}
  x.conf=U.clamp(x.conf+ok*8-((x.obj||[]).length-ok)*8,0,100);
  x.lastObj={season:s.season,obj:x.obj,ok};
  news('📋 Balance de la directiva: cumpliste '+ok+' de '+(x.obj||[]).length+' objetivos. '+X.confText(x.conf)+'.');
  checkAch();
},()=>{
  const s=S(); if(!s.ext) return; newObjectives(); markHomegrown();
  s.ext.sponsor=null; s.ext.sponsorOffers=genSponsors();
  news('🤝 Llegaron 3 ofertas de sponsor principal para la nueva temporada. Elegí una en Club → Directiva.');
  E.save();
});

// ======================= GRÁFICO DE LA OBRA DEL ARENA =======================
G.arena=(c,info,prog,done)=>{
  const col=info.color||c.c1, col2=c.c2;
  const k=v=>U.clamp(v,0,1);
  const f=k(prog/0.27), st=k((prog-0.27)/0.33), rf=k((prog-0.6)/0.27), fin=done?1:k((prog-0.87)/0.13);
  const crane=(x,h)=>`<g opacity="${done||prog>=1?0:1}"><line x1="${x}" y1="300" x2="${x}" y2="${300-h}" stroke="#f5b400" stroke-width="5"/><line x1="${x-30}" y1="${300-h}" x2="${x+110}" y2="${300-h}" stroke="#f5b400" stroke-width="4"/><line x1="${x+90}" y1="${300-h}" x2="${x+90}" y2="${330-h+40}" stroke="#999" stroke-width="1.5"/><rect x="${x+82}" y="${330-h+40}" width="16" height="10" fill="#777"/>${Array.from({length:Math.floor(h/20)},(_,i)=>`<path d="M${x-4} ${300-i*20} L${x+4} ${290-i*20}" stroke="#c99400" stroke-width="1.5"/>`).join('')}</g>`;
  const standH=8+st*46;
  let stands='';
  for(let i=0;i<4;i++){ const rx=170+i*26, ry=64+i*12; const op=k(st*4-i); if(op<=0) continue;
    stands+=`<ellipse cx="320" cy="${238-i*standH*0.18}" rx="${rx}" ry="${ry}" fill="${i%2?'#1e2d4f':'#26385f'}" opacity="${op}" stroke="#0b1428" stroke-width="2"/>`;
    stands+=`<ellipse cx="320" cy="${238-i*standH*0.18}" rx="${rx-7}" ry="${ry-5}" fill="none" stroke="${i%2?col:col2}" stroke-opacity="${0.5*op}" stroke-width="8" stroke-dasharray="3 3"/>`; }
  const roofLen=Math.PI*300;
  const roof=rf>0?`<path d="M40 210 Q320 20 600 210" fill="none" stroke="${col}" stroke-width="26" stroke-linecap="round" stroke-dasharray="${roofLen*rf} ${roofLen}" opacity=".92"/><path d="M40 210 Q320 20 600 210" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="${roofLen*rf} ${roofLen}"/>
    ${rf>0.5?Array.from({length:9},(_,i)=>`<line x1="${90+i*57}" y1="${200-Math.sin((i+1)/10*Math.PI)*150}" x2="${90+i*57}" y2="225" stroke="#9fb3d9" stroke-opacity="${(rf-0.5)*1.6}" stroke-width="2"/>`).join(''):''}`:'';
  const pitch=fin>0?`<ellipse cx="320" cy="240" rx="150" ry="52" fill="#3fb54e" opacity="${fin}"/><ellipse cx="320" cy="240" rx="138" ry="45" fill="none" stroke="#fff" stroke-opacity="${0.7*fin}" stroke-width="2"/><line x1="320" y1="195" x2="320" y2="285" stroke="#fff" stroke-opacity="${0.7*fin}" stroke-width="2"/>`
    :`<ellipse cx="320" cy="240" rx="150" ry="52" fill="#6b4f33"/>${f<1?'':''}`;
  const found=`<ellipse cx="320" cy="245" rx="${200*Math.max(0.15,f)}" ry="${70*Math.max(0.15,f)}" fill="#5b5b62" opacity=".9"/>`+(f<1?`<rect x="250" y="260" width="40" height="18" rx="4" fill="#f5b400"/><circle cx="258" cy="280" r="6" fill="#222"/><circle cx="282" cy="280" r="6" fill="#222"/>`:'');
  const lights=fin>0.5?[[70,120],[570,120]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="80" ry="30" fill="#fff6c8" opacity=".12"/><rect x="${x-18}" y="${y-8}" width="36" height="14" rx="3" fill="#fff8d6"/>`).join(''):'';
  const fw=done?Array.from({length:6},(_,i)=>{const x=90+i*95,y=40+(i%3)*22,cc=i%2?col:'#ffd54f';return `<g>${Array.from({length:10},(_,j)=>{const a=j/10*Math.PI*2;return `<line x1="${x}" y1="${y}" x2="${x+Math.cos(a)*22}" y2="${y+Math.sin(a)*22}" stroke="${cc}" stroke-width="2" stroke-linecap="round"/>`;}).join('')}</g>`;}).join(''):'';
  return `<svg class="stad" viewBox="0 0 640 360" width="100%">
   <defs><linearGradient id="arsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${done?'#0b1838':'#3a6ea5'}"/><stop offset="1" stop-color="${done?'#050b16':'#a8c6e0'}"/></linearGradient></defs>
   <rect width="640" height="360" fill="url(#arsky)"/>
   <rect y="290" width="640" height="70" fill="${done?'#0c1a12':'#5d7a3a'}"/>
   ${fw}${lights}${found}${stands}${pitch}${roof}
   ${crane(70,190)}${prog>0.3&&prog<1&&!done?crane(470,230):''}
   <rect x="0" y="318" width="640" height="42" fill="#000" opacity=".45"/>
   <text x="320" y="345" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="20" fill="${done?col:'#fff'}" letter-spacing="2">${String(info.name).toUpperCase()}</text>
  </svg>`;
};

// ======================= SONIDO (hinchada) =======================
let _snd=null; try{_snd=localStorage.getItem('bm_sound');}catch(e){}
const SFX = BM.SFX = {on:_snd!=='0'};
SFX.init=()=>{
  if(!SFX.on) return; try{
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
    const ctx=SFX.ctx=SFX.ctx||new AC(); if(ctx.state==='suspended') ctx.resume();
    if(SFX.src) return;
    const len=ctx.sampleRate*2, buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0); let b=0;
    for(let i=0;i<len;i++){ b=0.97*b+0.03*(Math.random()*2-1); d[i]=b*3; }
    const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=650; bp.Q.value=0.6;
    const g=ctx.createGain(); g.gain.value=0.0;
    src.connect(bp).connect(g).connect(ctx.destination); src.start();
    SFX.src=src; SFX.g=g; SFX.level(0.12);
  }catch(e){}
};
SFX.level=(v,t=0.6)=>{ if(!SFX.g) return; const c=SFX.ctx; SFX.g.gain.cancelScheduledValues(c.currentTime); SFX.g.gain.setTargetAtTime(v,c.currentTime,t/3); };
SFX.roar=()=>{ if(!SFX.g) return; const c=SFX.ctx; const g=SFX.g.gain; g.cancelScheduledValues(c.currentTime); g.setTargetAtTime(0.7,c.currentTime,0.08); g.setTargetAtTime(0.14,c.currentTime+2.6,0.8); };
SFX.ooh=()=>{ if(!SFX.g) return; const c=SFX.ctx; const g=SFX.g.gain; g.cancelScheduledValues(c.currentTime); g.setTargetAtTime(0.35,c.currentTime,0.1); g.setTargetAtTime(0.12,c.currentTime+0.9,0.4); };
SFX.whistle=(n=1)=>{ if(!SFX.ctx||!SFX.on) return; const c=SFX.ctx; for(let i=0;i<n;i++){ const o=c.createOscillator(), g=c.createGain(); o.type='square'; o.frequency.value=2900; const t=c.currentTime+i*0.45; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.05,t+0.02); g.gain.setValueAtTime(0.05,t+(i===n-1?0.6:0.25)); g.gain.linearRampToValueAtTime(0,t+(i===n-1?0.7:0.3)); o.connect(g).connect(c.destination); o.start(t); o.stop(t+0.8);} };
SFX.stop=()=>{ try{ if(SFX.src){SFX.src.stop(); SFX.src=null; SFX.g=null;} }catch(e){} };
SFX.toggle=()=>{ SFX.on=!SFX.on; try{localStorage.setItem('bm_sound',SFX.on?'1':'0');}catch(e){} if(!SFX.on) SFX.stop(); else SFX.init(); return SFX.on; };
})();
