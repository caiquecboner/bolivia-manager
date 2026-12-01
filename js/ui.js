"use strict";
// ======================= INTERFAZ =======================
(function(){
const U=BM.U, E=BM.E, G=BM.G, esc=U.esc;
const UI = window.UI = {};
const $=s=>document.querySelector(s);
let route='home', sub={}, sel={};

const NAV=[
  ['home','🏠','Inicio'],['squad','👕','Plantel'],['tactics','📋','Tácticas'],['youth','🌱','Cantera'],
  ['euro','✈️','Puente a Europa'],['club','🏟️','Club'],['league','🏆','Liga'],['market','💱','Mercado'],['more','⚙️','Más'],
];

// ---------- utilidades UI ----------
UI.toast=(t,ms=2200)=>{const el=$('#toast'); el.textContent=t; el.classList.remove('hidden'); el.style.opacity=1; clearTimeout(UI._tt); UI._tt=setTimeout(()=>{el.style.opacity=0; setTimeout(()=>el.classList.add('hidden'),300);},ms);};
UI.modal=(html)=>{const m=$('#modal'); m.querySelector('.box').innerHTML='<button class="x" onclick="UI.close()">✕</button>'+html; m.classList.remove('hidden');};
UI.close=()=>{$('#modal').classList.add('hidden');};
// confirmación propia (los navegadores embebidos bloquean confirm())
UI.ask=(text,onYes,yes='Sí, confirmar')=>{
  let el=$('#ask'); if(!el){el=document.createElement('div'); el.id='ask'; document.body.appendChild(el);}
  el.innerHTML=`<div class="askbox"><p>${esc(text)}</p><div class="row"><button class="btn" id="ask-no">Cancelar</button><span class="sp"></span><button class="btn pri" id="ask-yes">${esc(yes)}</button></div></div>`;
  el.classList.remove('hidden');
  el.querySelector('#ask-no').onclick=()=>el.classList.add('hidden');
  el.querySelector('#ask-yes').onclick=()=>{el.classList.add('hidden'); onYes();};
};
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')UI.close();});
function act(fn){const err=fn(); if(err){UI.toast('⚠️ '+err);return false;} E.save(); render(); return true;}
UI.act=act;
function potTxt(p){const sc=E.user()?E.user().dep.scouting:1; const f=Math.max(1,7-sc); const h=(p.id*7)%f; const lo=Math.max(E.ovrI(p),p.pot-h), hi=Math.min(99,lo+f); return f<=1?String(p.pot):lo+'-'+hi;}
function catName(id){if(id==='A')return 'Primera'; const c=BM.YOUTH_CATS.find(x=>x.id===id); return c?c.name:id;}
function setTheme(c){ if(!c) return; document.documentElement.style.setProperty('--acc', G.lum(c.c1)>0.85?c.c3:c.c1); document.documentElement.style.setProperty('--acc2',c.c3); }

// ---------- inicio ----------
UI.boot=()=>{
  if(E.hasSave()&&E.load()){ startApp(); }
  else showStart();
};
function showStart(){
  $('#app').classList.add('hidden'); const st=$('#start'); st.classList.remove('hidden');
  const clubs=BM.CLUBS; sel.start=sel.start||'BLO';
  const fc=c=>`<div class="fcard ${sel.start===c.id?'sel':''}" style="background:linear-gradient(135deg,${c.c1},${c.c3})" onclick="UI.pickStart('${c.id}')">
      <div class="crestbg">${G.crest(c,150)}</div>
      <div><span class="pill gold">⭐ DESTACADO · SANTA CRUZ</span></div>
      <div><div class="nm" style="color:${G.contrast(c.c1)}">${esc(c.name)}</div>
      <div style="color:${G.contrast(c.c1)};opacity:.9;font-weight:700">${esc(c.nick)} · ${esc(c.stadium)}</div>
      <div class="row" style="margin-top:6px">${G.stars((c.rep-55)/5)}<span class="pill">${U.money(c.budget)}</span><span class="pill">🏟️ Proyecto ${esc(BM.X.arenaInfo(c).name)}</span></div></div></div>`;
  st.innerHTML=`<div class="logo">BOLIVIA MANAGER</div><div class="tag">Edición Santa Cruz · División Profesional · Temporada 2027</div>
  <div class="clubpick">
   ${E.hasSave()?`<div class="card" style="margin-bottom:14px"><div class="row"><b>Tenés una partida guardada.</b><span class="sp"></span><button class="btn pri" onclick="UI.continueGame()">Continuar</button></div></div>`:''}
   <div class="card" style="margin-bottom:14px"><h4>Tu nombre como DT</h4><input id="mgr" placeholder="Ej: Profe Caique" value="${esc(sel.mgr||'')}" maxlength="24"></div>
   <h3 class="sub">Clásico cruceño</h3>
   <div class="feat">${clubs.filter(c=>c.featured).map(fc).join('')}</div>
   <h3 class="sub">Resto de la liga</h3>
   <div class="grid gauto">${clubs.filter(c=>!c.featured).map(c=>`<div class="ccard ${sel.start===c.id?'sel':''}" onclick="UI.pickStart('${c.id}')">${G.crest(c,34)}<div><b>${esc(c.name)}</b><div class="sm mu">${esc(c.city)} · ${c.alt.toLocaleString('es')} m</div>${G.stars((c.rep-55)/5)}</div></div>`).join('')}</div>
   <div style="position:sticky;bottom:10px;margin-top:18px;display:flex;justify-content:center"><button class="btn pri xl" onclick="UI.newGame()">▶ Empezar con ${esc(BM.CLUBS.find(c=>c.id===sel.start).name)}</button></div>
  </div>`;
  setTheme(BM.CLUBS.find(c=>c.id===sel.start));
}
UI.pickStart=id=>{sel.mgr=($('#mgr')||{}).value||sel.mgr; sel.start=id; showStart();};
UI.continueGame=()=>{E.load(); startApp();};
UI.newGame=()=>{ const name=(($('#mgr')||{}).value||'').trim()||'Profe'; E.newGame(sel.start,name); startApp(); };
function startApp(){ $('#start').classList.add('hidden'); $('#app').classList.remove('hidden'); route='home'; render(); }

// ---------- render principal ----------
function render(){
  const S=E.get(); if(!S) return showStart();
  const u=E.user(); setTheme(u); BM.X.ensure();
  const badge={euro:S.euro.offers.length,club:S.ext.sponsorOffers?1:0};
  const navHtml=NAV.map(([id,ic,t])=>`<button class="nav-i ${route===id?'on':''}" onclick="UI.go('${id}')"><span class="ic">${ic}${badge[id]?`<i class="badge">${badge[id]}</i>`:''}</span><span>${t}</span></button>`).join('');
  if(BM.X.newAch&&BM.X.newAch.length){ const a=BM.X.newAch.shift(); setTimeout(()=>UI.toast('🏅 Logro: '+a.icon+' '+a.name,3200),300); }
  $('#side').innerHTML=`<div class="brand">${G.crest(u,34)}<div><b>${esc(u.name)}</b><br><small>BOLIVIA MANAGER</small></div></div>`+navHtml;
  $('#bnav').innerHTML=navHtml;
  $('#top').innerHTML=`<div class="t-club">${G.crest(u,26)}<span>${esc(u.name)}</span></div><span class="t-sp"></span>
    <span class="chip hide-m">📅 ${S.season} · Fecha ${Math.min(S.round+1,S.fixtures.length)}/${S.fixtures.length}</span>
    <span class="chip ${u.balance<0?'bad':''}">💰 ${U.money(u.balance)}</span>`;
  const v=$('#view'); const f=VIEWS[route]||VIEWS.home; v.innerHTML=f(); window.scrollTo(0,0);
}
UI.render=render;
UI.go=r=>{route=r; render();};
UI.sub=(k,v)=>{sub[k]=v; render();};

const VIEWS={};

// ======================= INICIO =======================
VIEWS.home=()=>{
  const S=E.get(), u=E.user(); const tab=E.table(); const pos=tab.findIndex(r=>r.id===u.id)+1;
  let next='';
  if(E.seasonOver()){
    const ch=E.club(tab[0].id);
    next=`<div class="card hl"><h4>Temporada ${S.season} terminada</h4><div class="row">${G.crest(ch,56)}<div><div class="big gold">🏆 ${esc(ch.name)}</div><div class="mu">Campeón de la División Profesional</div></div></div>
      <p>Terminaste en el puesto <b>${pos}°</b> con ${tab[pos-1].pts} puntos.</p><button class="btn pri xl" onclick="UI.endSeason()">Comenzar temporada ${S.season+1} ▶</button></div>`;
  } else {
    const m=E.userFixture(); const H=E.club(m.h), A=E.club(m.a); const derby=E.isDerby(m.h,m.a);
    const away=m.a===u.id; const altW=away&&H.alt-u.alt>1500;
    next=`<div class="card hl">${derby?'<div class="derby">🔥 CLÁSICO CRUCEÑO 🔥</div>':''}<h4>Fecha ${S.round+1} · ${away?'De visitante':'De local'} · ${esc(H.std.name)}</h4>
      <div class="hero"><div class="tm">${G.crest(H,64)}<span>${esc(H.name)}</span><span class="sm mu">Media ${E.teamRating(H.id)}</span></div><div class="vs">VS</div><div class="tm">${G.crest(A,64)}<span>${esc(A.name)}</span><span class="sm mu">Media ${E.teamRating(A.id)}</span></div></div>
      ${altW?`<div class="alt">⛰️ Altura: ${H.alt.toLocaleString('es')} m. Tu equipo se va a cansar más y rendir menos.</div>`:''}
      <div class="row wrap" style="margin-top:12px"><button class="btn pri xl" style="flex:1" onclick="UI.prematch()">⚽ Jugar partido</button><button class="btn" onclick="UI.quickPlay()">⏩ Simular</button></div></div>`;
  }
  const k=E.schoolTotals(); const inj=E.clubPlayers(u.id,'A').filter(p=>p.inj>0).length;
  const offers=S.euro.offers.length;
  return `<div class="grid g2">${next}
   <div class="card"><h4>Resumen</h4><div class="grid g2">
    <div class="kpi"><b>${pos}°</b><span>Posición en la tabla</span></div>
    <div class="kpi"><b>${tab[pos-1].pts} pts</b><span>${tab[pos-1].g}G ${tab[pos-1].e}E ${tab[pos-1].p}P</span></div>
    <div class="kpi"><b class="${u.balance<0?'bad':''}">${U.money(u.balance)}</b><span>Caja del club</span></div>
    <div class="kpi"><b>${k.kids}/${k.cap}</b><span>Niños en la escuelita</span></div>
    <div class="kpi"><b>${E.teamRating(u.id)}</b><span>Media del 11 titular</span></div>
    <div class="kpi"><b>${(u.form||[]).slice(-5).map(r=>`<span class="${r==='G'?'ok':r==='P'?'bad':'mu'}">${r}</span>`).join(' ')||'—'}</b><span>Últimos resultados</span></div>
   </div>
   ${inj?`<p class="warn sm">🚑 ${inj} lesionado(s) en el plantel.</p>`:''}
   ${offers?`<p><button class="btn sm pri" onclick="UI.go('euro')">📨 ${offers} oferta(s) de Europa</button></p>`:''}
   ${S.stadiumWorks.length?`<p class="sm mu">🏗️ Obras: ${S.stadiumWorks.map(w=>esc(w.name)+' ('+w.weeks+' sem)').join(', ')}</p>`:''}
   </div></div>
  ${homeExtras()}
  <div class="grid g2" style="margin-top:14px">
   <div class="card"><h4>Noticias del club</h4><div class="news">${S.news.slice(0,30).map(n=>`<div><small>Temp. ${n.s} · Fecha ${n.r}</small>${esc(n.t)}</div>`).join('')}</div></div>
   <div class="card"><h4>Tabla (top 8)</h4>${tableHtml(tab.slice(0,8),true)}<button class="btn sm" style="margin-top:8px" onclick="UI.go('league')">Ver tabla completa</button>
   ${S.lastResults.length?`<h4 style="margin-top:16px">Resultados de la última fecha</h4>${resultsHtml(S.lastResults)}`:''}</div>
  </div>`;
};
function homeExtras(){
  const S=E.get(), u=E.user(), x=S.ext, X=BM.X;
  // próximos partidos
  const next=[]; for(let r=S.round;r<S.fixtures.length&&next.length<6;r++){const m=S.fixtures[r].find(f=>f.h===u.id||f.a===u.id); if(m) next.push({m,r});}
  const strip=next.length?`<div class="card" style="margin-top:14px"><h4>Próximos partidos</h4><div class="nextstrip">${next.map(({m,r},i)=>{const home=m.h===u.id; const o=E.club(home?m.a:m.h); const alt=!home&&o.alt-u.alt>1500; const der=E.isDerby(m.h,m.a);
    return `<div class="nx ${i===0?'now':''} ${der?'der':''}"><small>F${r+1} · ${home?'Local':'Visita'}</small>${G.crest(o,34)}<b>${esc(o.short)}</b><span class="sm mu">${der?'🔥 Clásico':alt?'⛰️ Altura':esc(o.city)}</span></div>`;}).join('')}</div></div>`:'';
  // directiva
  const conf=Math.round(x.conf); const cc=conf>=60?'var(--ok)':conf>=35?'var(--warn)':'var(--bad)';
  const objs=(x.obj||[]).map(o=>{const st=X.objStatus(o); return `<div class="obj"><span>${o.icon}</span><span style="flex:1">${esc(o.text)}</span><span class="sm ${st.ok?'ok':'mu'}">${st.ok?'✔ ':''}${esc(st.txt)}</span></div>`;}).join('');
  const sp=x.sponsor?`<p class="sm">🤝 Sponsor principal: <b>${esc(x.sponsor.name)}</b> · ${U.money(x.sponsor.weekly)}/fecha${x.sponsor.winBonus?' + '+U.money(x.sponsor.winBonus)+' por victoria':''}</p>`:`<p><button class="btn sm pri" onclick="UI.go('club');UI.sub('club','board')">🤝 Elegí tu sponsor principal (3 ofertas)</button></p>`;
  const ar=x.arena?`<div class="card hl" style="cursor:pointer" onclick="UI.go('club');UI.sub('club','std')"><h4>🏗️ Obra: ${esc(x.arena.name)}</h4><div class="bar" style="height:12px"><i style="width:${Math.round(x.arena.done/x.arena.total*100)}%"></i></div><p class="sm">${Math.round(x.arena.done/x.arena.total*100)}% · ${BM.X.ARENA_PHASES[Math.min(3,BM.X.arenaPhase(x.arena))].icon} ${BM.X.ARENA_PHASES[Math.min(3,BM.X.arenaPhase(x.arena))].n}${x.arena.stalled?' · <b class="bad">PARADA</b>':''}</p></div>`:'';
  return `${strip}<div class="grid g2" style="margin-top:14px"><div class="card"><h4>Directiva · Temporada ${S.season}</h4>
    <div class="row"><b style="flex:1">${X.confText(conf)}</b><b style="color:${cc}">${conf}%</b></div><div class="bar" style="margin:6px 0 12px"><i style="width:${conf}%;background:${cc}"></i></div>${objs}${sp}</div>
    <div>${ar}<div class="card" ${ar?'style="margin-top:14px"':''}><h4>Logros ${Object.keys(x.ach).length}/${X.ACH.length}</h4><div class="achs">${X.ACH.map(a=>`<span class="ach ${x.ach[a.id]?'on':''}" title="${esc(a.name)}: ${esc(a.desc)}">${a.icon}</span>`).join('')}</div>
    <button class="btn sm" style="margin-top:10px" onclick="UI.go('club');UI.sub('club','board')">Ver directiva y logros</button></div></div></div>`;
}
function resultsHtml(list){return `<table class="tbl">${list.map(m=>{const H=E.club(m.h),A=E.club(m.a); if(!H||!A)return ''; const me=m.h===E.get().userClub||m.a===E.get().userClub; return `<tr class="${me?'me':''}"><td style="text-align:right">${esc(H.name)}</td><td>${G.crest(H,16)}</td><td class="num" style="text-align:center"><b>${m.hg} - ${m.ag}</b></td><td>${G.crest(A,16)}</td><td>${esc(A.name)}</td></tr>`;}).join('')}</table>`;}

// ======================= PLANTEL =======================
VIEWS.squad=()=>{
  const u=E.user(); const s=sub.sqSort||'pos';
  const order=BM.POS; let ps=E.clubPlayers(u.id,'A');
  const keys={pos:p=>order.indexOf(p.pos)*100-E.ovr(p),ovr:p=>-E.ovr(p),age:p=>p.age,val:p=>-E.value(p),pot:p=>-p.pot,fit:p=>p.fit,gol:p=>-p.goals};
  ps.sort((a,b)=>keys[s](a)-keys[s](b));
  const lineup=new Set(u.lineup);
  let wages=0; ps.forEach(p=>wages+=E.wage(p));
  return `<h2 class="sec">👕 Plantel profesional <span class="pill">${ps.length} jugadores</span><span class="sp"></span><span class="sm mu">Planilla: ${U.money(wages)}/mes</span></h2>
  <div class="card"><div class="tscroll"><table class="tbl"><thead><tr>
   <th onclick="UI.sub('sqSort','pos')">#</th><th></th><th>Jugador</th><th onclick="UI.sub('sqSort','pos')">Pos</th><th onclick="UI.sub('sqSort','age')">Edad</th><th onclick="UI.sub('sqSort','ovr')">Media</th><th onclick="UI.sub('sqSort','pot')">Pot.</th><th onclick="UI.sub('sqSort','fit')">Físico</th><th class="hide-m">Moral</th><th onclick="UI.sub('sqSort','gol')">Goles</th><th onclick="UI.sub('sqSort','val')" class="num">Valor</th></tr></thead><tbody>
   ${ps.map(p=>`<tr class="click" onclick="UI.player(${p.id})"><td class="mu">${p.num}</td><td>${G.face(p,u,30)}</td><td><b>${esc(p.name)}</b> ${BM.FLAGS[p.nat]||''} ${lineup.has(p.id)?'<span class="pill acc">XI</span>':''} ${p.inj>0?`<span class="pill red">🚑 ${p.inj}</span>`:''} ${p.susp?'<span class="pill red">🟥</span>':''} ${p.euro?'<span class="pill gold">✈️</span>':''}${p.loan?`<span class="pill">🔁 ${p.loan.flag} Cedido</span>`:''}</td>
     <td>${p.pos}</td><td>${p.age}</td><td>${G.ovr(E.ovrI(p))}</td><td class="mu">${potTxt(p)}</td><td><div class="bar" style="width:60px"><i style="width:${p.fit}%;background:${p.fit>75?'var(--ok)':p.fit>50?'var(--warn)':'var(--bad)'}"></i></div></td><td class="hide-m">${p.morale>80?'😄':p.morale>60?'🙂':p.morale>40?'😐':'😞'}</td><td>${p.goals}</td><td class="num">${U.money(E.value(p))}</td></tr>`).join('')}
  </tbody></table></div></div>`;
};

UI.player=id=>{
  const S=E.get(), p=S.players[id]; if(!p) return; const c=p.club?E.club(p.club):null; const mine=p.club===S.userClub;
  const attrs=BM.ATTRS.filter(k=>k!=='por'||p.pos==='POR').map(k=>{const v=Math.round(p.a[k]);return `<div class="attr"><span class="mu">${BM.ATTR_NAMES[k]}</span><div class="bar"><i style="width:${v}%;background:${G.ovrColor(v)}"></i></div><b>${v}</b></div>`;}).join('');
  const avg=p.apps?(p.rsum/p.apps).toFixed(1):'—';
  let btns='';
  if(mine){
    if(p.cat!=='A') btns+=`<button class="btn pri sm" onclick="UI.promote(${p.id},'A')">⭐ Subir a Primera</button>`;
    else if(p.age<=23) btns+=`<button class="btn sm" onclick="UI.promote(${p.id},'S23')">⬇️ Bajar a Sub-23</button>`;
    if(p.cat!=='A'){ const i=BM.YOUTH_CATS.findIndex(x=>x.id===p.cat); if(i>0) btns+=`<button class="btn sm" onclick="UI.promote(${p.id},'${BM.YOUTH_CATS[i-1].id}')">⬆️ Adelantar a ${BM.YOUTH_CATS[i-1].name}</button>`; }
    if(E.euroEligible(p)) btns+=`<button class="btn sm ${p.euro?'on':''}" onclick="UI.toggleEuro(${p.id})">✈️ ${p.euro?'Quitar de':'Meter en'} Puente a Europa</button>`;
    if(BM.X.loanEligible(p)) btns+=`<button class="btn sm" onclick="UI.loanModal(${p.id})">🔁 Ceder a préstamo</button>`;
    if(p.loan) btns+=`<button class="btn sm" onclick="UI.recall(${p.id})">↩️ Repatriar de ${esc(p.loan.club)}</button>`;
    if(p.age>=16) btns+=`<button class="btn sm" onclick="UI.sell(${p.id})">💵 Vender (${U.money(E.sellPrice(p))})</button>`;
    btns+=`<button class="btn sm bad" onclick="UI.release(${p.id})">Liberar</button>`;
  } else if(p.cat==='A'||!p.club){
    btns+=`<button class="btn pri sm" onclick="UI.buy(${p.id})">✍️ Fichar por ${U.money(E.askPrice(p))}</button>`;
  }
  btns+=`<button class="btn sm" onclick="UI.editPlayer(${p.id})">✏️ Editar</button>`;
  UI.modal(`<div class="ph">${G.face(p,c,96)}<div class="info"><h2>${esc(p.name)} ${BM.FLAGS[p.nat]||''}</h2>
   <div class="row wrap" style="margin-top:6px"><span class="pill acc">${p.pos}</span><span class="pill">${p.age} años</span><span class="pill">${catName(p.cat)}</span>${c?`<span class="pill">${esc(c.name)}</span>`:'<span class="pill green">Libre</span>'}${p.euro?'<span class="pill gold">✈️ Puente a Europa</span>':''}${p.fromSchool?'<span class="pill green">🧒 De la escuelita</span>':''}</div>
   <div class="row" style="margin-top:10px">${G.ovr(E.ovrI(p))}<span class="mu sm">Potencial: <b>${potTxt(p)}</b></span></div></div></div>
   <div class="grid g2" style="margin-top:14px"><div>${attrs}</div><div>
     <div class="attr"><span class="mu">Físico</span><div class="bar"><i style="width:${p.fit}%;background:var(--ok)"></i></div><b>${Math.round(p.fit)}</b></div>
     <div class="attr"><span class="mu">Moral</span><div class="bar"><i style="width:${p.morale}%"></i></div><b>${Math.round(p.morale)}</b></div>
     <p class="sm">Partidos <b>${p.apps}</b> · Goles <b>${p.goals}</b> · Asist. <b>${p.assists}</b> · Nota <b>${avg}</b></p>
     <p class="sm">Valor <b>${U.money(E.value(p))}</b> · Sueldo <b>${U.money(E.wage(p))}/mes</b></p>
     ${p.inj>0?`<p class="bad sm">🚑 Lesionado: ${p.inj} semana(s)</p>`:''}
     ${p.loan?`<p class="sm">🔁 Cedido en <b>${p.loan.flag} ${esc(p.loan.club)}</b> hasta la fecha ${p.loan.until}: ${p.loan.apps} PJ, ${p.loan.goals} goles${p.loan.apps?', nota '+(p.loan.rsum/p.loan.apps).toFixed(1):''}</p>`:''}
   </div></div>
   <div class="row wrap" style="margin-top:14px">${btns}</div>`);
};
UI.promote=(id,cat)=>{E.promote(id,cat); E.save(); UI.close(); render(); UI.toast('Listo');};
UI.toggleEuro=id=>{const e=E.toggleEuro(id); if(e)return UI.toast('⚠️ '+e); E.save(); UI.player(id); render();};
UI.sell=id=>{const p=E.get().players[id]; UI.ask('¿Vender a '+p.name+' por '+U.money(E.sellPrice(p))+'?',()=>{ if(act(()=>E.sell(id))){UI.close();} });};
UI.release=id=>{const p=E.get().players[id]; UI.ask('¿Liberar a '+p.name+'? Se va sin costo.',()=>{ E.release(id); E.save(); UI.close(); render(); });};
UI.buy=id=>{if(act(()=>E.buy(id))){UI.close(); UI.toast('✍️ ¡Fichaje cerrado!');}};

// ======================= TÁCTICAS =======================
VIEWS.tactics=()=>{
  const u=E.user(); const S=E.get(); const sl=BM.FORMATIONS[u.formation];
  if(!u.lineup||u.lineup.length!==sl.length) u.lineup=E.fillLineup(u);
  const slots=sl.map((s,i)=>{
    const p=S.players[u.lineup[i]]; const x=s[2]*100, y=100-(s[1]*100*0.92+4);
    if(!p) return `<div class="slot empty ${sel.slot===i?'sel':''}" style="left:${x}%;top:${y}%" onclick="UI.slot(${i})"><div class="dot">+</div><div class="ps">${s[0]}</div></div>`;
    const r=Math.round(E.slotRating(p,s[0])); const ok=E.available(p)&&p.club===u.id&&p.cat==='A';
    return `<div class="slot ${sel.slot===i?'sel':''}" style="left:${x}%;top:${y}%" onclick="UI.slot(${i})"><div class="dot" style="background:${s[0]==='POR'?'#f6d32d':u.c1};color:${s[0]==='POR'?'#111':G.contrast(u.c1)};${ok?'':'border-color:#ef4444'}">${p.num}<span class="r" style="color:${G.ovrColor(r)}">${r}</span></div><div class="nm">${esc(p.name.split(' ').slice(-1)[0])}</div><div class="ps">${s[0]}${p.fit<60?' 🔋':''}</div></div>`;
  }).join('');
  const inXI=new Set(u.lineup);
  const others=E.clubPlayers(u.id,'A').filter(p=>!inXI.has(p.id)).sort((a,b)=>BM.POS.indexOf(a.pos)-BM.POS.indexOf(b.pos)||E.ovr(b)-E.ovr(a));
  return `<h2 class="sec">📋 Tácticas <span class="sp"></span><span class="pill acc">Media ${E.teamRating(u.id)}</span></h2>
  <div class="tabs">${Object.keys(BM.FORMATIONS).map(f=>`<button class="btn sm ${u.formation===f?'on':''}" onclick="UI.formation('${f}')">${f}</button>`).join('')}</div>
  <div class="grid g2"><div class="card"><div class="pitch"><div class="ccirc"></div>${slots}</div>
    <p class="sm mu" style="margin-top:10px">Tocá un puesto y después un jugador (o dos puestos para intercambiarlos).</p>
    <div class="row wrap"><button class="btn sm pri" onclick="UI.autoXI()">🤖 Alinear automáticamente</button></div></div>
  <div><div class="card"><h4>Mentalidad</h4><div class="row wrap">${['🛡️ Defensiva','⚖️ Equilibrada','⚔️ Ofensiva'].map((t,i)=>`<button class="btn sm ${u.mentality===i?'on':''}" onclick="UI.ment(${i})">${t}</button>`).join('')}</div>
   <p class="sm mu">La ofensiva genera más llegadas pero te expone atrás. La podés cambiar durante el partido.</p></div>
  <div class="card" style="margin-top:14px"><h4>Entrenamiento de la semana</h4><div class="grid g3">${BM.X.TRAINING.map(t=>`<button class="trn ${(S.ext.training||'bal')===t.id?'on':''}" onclick="UI.train('${t.id}')"><span style="font-size:22px">${t.icon}</span><b>${t.name}</b><span class="sm mu">${t.desc}</span></button>`).join('')}</div></div>
  <div class="card plist" style="margin-top:14px"><h4>Suplentes y reservas ${sel.slot!==undefined?'<span class="pill gold">Elegí quién entra al puesto '+sl[sel.slot][0]+'</span>':''}</h4>
   ${others.map(p=>`<div class="pr" onclick="UI.benchPick(${p.id})">${G.face(p,u,28)}<b style="flex:1">${esc(p.name)}</b><span class="pill">${p.pos}</span>${p.inj>0?'<span class="pill red">🚑</span>':''}${p.susp?'<span class="pill red">🟥</span>':''}${sel.slot!==undefined?G.ovr(Math.round(E.slotRating(p,sl[sel.slot][0]))):G.ovr(E.ovrI(p))}<span class="sm mu">${Math.round(p.fit)}%</span></div>`).join('')}
  </div></div></div>`;
};
UI.formation=f=>{const u=E.user(); const old=BM.FORMATIONS[u.formation]; u.formation=f; u.lineup=E.fillLineup(u); E.save(); render();};
UI.train=id=>{E.get().ext.training=id; E.save(); render(); UI.toast('Entrenamiento: '+BM.X.TRAINING.find(t=>t.id===id).name);};
UI.ment=i=>{E.user().mentality=i; E.save(); render();};
UI.autoXI=()=>{const u=E.user(); u.lineup=E.autoLineup(u.id,u.formation); sel.slot=undefined; E.save(); render();};
UI.slot=i=>{
  const u=E.user();
  if(sel.slot===undefined){sel.slot=i;} else if(sel.slot===i){sel.slot=undefined;} else { const t=u.lineup[i]; u.lineup[i]=u.lineup[sel.slot]; u.lineup[sel.slot]=t; sel.slot=undefined; E.save(); }
  render();
};
UI.benchPick=id=>{
  const u=E.user(); if(sel.slot===undefined){UI.player(id);return;}
  const p=E.get().players[id]; if(!E.available(p)){UI.toast('⚠️ No está disponible (lesión o suspensión).');return;}
  u.lineup[sel.slot]=id; sel.slot=undefined; E.save(); render();
};

// ======================= CANTERA =======================
VIEWS.youth=()=>{
  const u=E.user(); const t=sub.youth||'S19';
  const tabs=BM.YOUTH_CATS.map(c=>`<button class="btn sm ${t===c.id?'on':''}" onclick="UI.sub('youth','${c.id}')">${c.name} <span class="mu">${E.clubPlayers(u.id,c.id).length}</span></button>`).join('')+`<button class="btn sm ${t==='ESC'?'on':''}" onclick="UI.sub('youth','ESC')">🧒 Escuelita</button><button class="btn sm ${t==='LOAN'?'on':''}" onclick="UI.sub('youth','LOAN')">🔁 Cesiones</button>`;
  let body='';
  if(t==='ESC') body=schoolView();
  else if(t==='LOAN') body=loansView();
  else{
    const c=BM.YOUTH_CATS.find(x=>x.id===t); const ps=E.clubPlayers(u.id,t).sort((a,b)=>b.pot-a.pot);
    const avg=ps.length?Math.round(ps.reduce((s,p)=>s+E.ovr(p),0)/ps.length):0; const best=ps[0];
    const i=BM.YOUTH_CATS.findIndex(x=>x.id===t); const up=i>0?BM.YOUTH_CATS[i-1]:null;
    body=`<div class="grid g4"><div class="card kpi"><b>${ps.length}</b><span>Jugadores</span></div><div class="card kpi"><b>${avg}</b><span>Media de la categoría</span></div>
      <div class="card kpi"><b>${u.fac.residence}/5</b><span>Residencia juvenil</span></div><div class="card kpi"><b class="gold">${best?esc(best.name.split(' ')[0]):'—'}</b><span>Mejor proyecto ${best?'('+potTxt(best)+')':''}</span></div></div>
    <div class="card" style="margin-top:14px"><div class="tscroll"><table class="tbl"><thead><tr><th></th><th>Jugador</th><th>Pos</th><th>Edad</th><th>Media</th><th>Potencial</th><th>Acciones</th></tr></thead><tbody>
    ${ps.map(p=>`<tr><td>${G.face(p,u,30)}</td><td class="click" onclick="UI.player(${p.id})"><b>${esc(p.name)}</b> ${p.euro?'<span class="pill gold">✈️</span>':''}${p.loan?`<span class="pill">🔁 ${p.loan.flag} Cedido</span>`:''}${p.fromSchool?' <span class="pill green">🧒</span>':''}</td><td>${p.pos}</td><td>${p.age}</td><td>${G.ovr(E.ovrI(p))}</td><td><b>${potTxt(p)}</b></td>
      <td><div class="row">${up?`<button class="btn sm" onclick="UI.promote(${p.id},'${up.id}')">⬆️ ${up.name}</button>`:''}${p.age>=15?`<button class="btn sm pri" onclick="UI.promote(${p.id},'A')">⭐ Primera</button>`:''}</div></td></tr>`).join('')||'<tr><td colspan="7" class="mu">Sin jugadores en esta categoría.</td></tr>'}
    </tbody></table></div></div>`;
  }
  return `<h2 class="sec">🌱 Divisiones menores</h2><div class="tabs">${tabs}</div>${body}`;
};
function schoolView(){
  const S=E.get(), u=E.user(), s=S.school, k=E.schoolTotals();
  const monthly=Math.round(k.kids*s.fee*0.93), cost=s.sedes.length*2500+k.kids*6;
  let all=[]; s.sedes.forEach((sd,si)=>sd.kids.forEach(kid=>all.push({kid,si})));
  const fAge=sub.kAge||'7+';
  let list=all.filter(x=>fAge==='all'||(fAge==='7+'?x.kid.age>=7:x.kid.age===+fAge)).sort((a,b)=>E.kidVal(b.kid)-E.kidVal(a.kid)).slice(0,40);
  return `<div class="grid g4">
    <div class="card kpi"><b>${k.kids}/${k.cap}</b><span>Inscritos / cupo (${s.sedes.length} sede${s.sedes.length>1?'s':''})</span></div>
    <div class="card kpi"><b class="ok">${U.money(monthly)}</b><span>Cuotas por mes</span></div>
    <div class="card kpi"><b class="bad">${U.money(cost)}</b><span>Costo mensual (profes y materiales)</span></div>
    <div class="card kpi"><b>${U.money(monthly-cost)}</b><span>Ganancia neta por mes</span></div></div>
  <div class="grid g2" style="margin-top:14px">
   <div class="card"><h4>Cuota mensual por niño</h4><div class="row"><input type="range" min="10" max="90" step="5" value="${s.fee}" oninput="this.nextElementSibling.textContent='$'+this.value" onchange="UI.setFee(this.value)"><b style="min-width:44px">$${s.fee}</b></div>
     <p class="sm mu">Si la cuota es más alta, entra más plata pero se inscriben menos chicos. La captación, la hinchada y la reputación atraen familias.</p></div>
   <div class="card"><h4>Sedes (500 cupos cada una)</h4>${s.sedes.map(sd=>`<div class="row" style="margin:6px 0"><b style="width:130px">${esc(sd.name)}</b><div class="bar" style="flex:1"><i style="width:${sd.kids.length/5}%"></i></div><span class="sm">${sd.kids.length}/500</span></div>`).join('')}
     <button class="btn sm pri" onclick="UI.openSede()" style="margin-top:8px">➕ Abrir nueva sede (${U.money(E.sedeCost())})</button></div>
  </div>
  <div class="card" style="margin-top:14px"><h4>Mejores talentos de la escuelita</h4>
   <p class="sm mu">Desde los 7 años, los chicos con mejor valoración pueden ascender a la Sub-10 para desarrollarse mejor. La valoración es en relación a su edad.</p>
   <div class="tabs">${['7+','all','5','6','7','8','9'].map(a=>`<button class="btn sm ${fAge===a?'on':''}" onclick="UI.sub('kAge','${a}')">${a==='all'?'Todos':a==='7+'?'7 a 9 años':a+' años'}</button>`).join('')}</div>
   <div class="tscroll"><table class="tbl"><thead><tr><th>Niño</th><th>Edad</th><th>Posición</th><th>Valoración</th><th>Sede</th><th></th></tr></thead><tbody>
   ${list.map(({kid,si})=>{const v=E.kidVal(kid);return `<tr><td><b>${esc(kid.name)}</b> ${v>=85?'<span class="pill gold">💎 Crack</span>':v>=72?'<span class="pill green">Destacado</span>':''}</td><td>${kid.age}</td><td>${kid.pos}</td><td><div class="row"><div class="bar" style="width:80px"><i style="width:${v}%;background:${G.ovrColor(40+v*0.5)}"></i></div><b>${v}</b></div></td><td class="sm mu">${esc(s.sedes[si].name)}</td>
     <td>${kid.age>=7?`<button class="btn sm pri" onclick="UI.promoteKid(${si},${kid.id})">⬆️ A Sub-10</button>`:'<span class="sm mu">Desde 7 años</span>'}</td></tr>`;}).join('')}
   </tbody></table></div></div>`;
}
function loansView(){
  const S=E.get(), u=E.user(), X=BM.X;
  const out=Object.values(S.players).filter(p=>p.club===u.id&&p.loan);
  const cands=Object.values(S.players).filter(p=>X.loanEligible(p)).sort((a,b)=>b.pot-a.pot).slice(0,30);
  return `<div class="card hl"><b style="font-size:17px">🔁 Cesiones a préstamo (15 a 21 años)</b><p class="sm mu">Mandá a tus juveniles a sumar minutos en otro club. Si juegan seguido, crecen mucho más rápido. El otro club paga su sueldo (o la mitad en el Ascenso) y a veces paga una tarifa. Al exterior solo pueden ir los mayores de 18 años, como marca la FIFA.</p></div>
  <h3 class="sub">Cedidos ahora (${out.length})</h3>
  <div class="grid gauto">${out.map(p=>{const l=p.loan; const d=Math.round(E.ovr(p)-l.start); return `<div class="card"><div class="row">${G.face(p,u,44)}<div style="flex:1"><b style="cursor:pointer" onclick="UI.player(${p.id})">${esc(p.name)}</b><div class="sm mu">${p.pos} · ${p.age} años</div></div>${G.ovr(E.ovrI(p))}</div>
    <p class="sm">${l.flag} <b>${esc(l.club)}</b> <span class="pill">${l.kind}</span><br>Hasta la fecha ${l.until} · ${l.apps} PJ · ${l.goals} goles${l.apps?' · nota '+(l.rsum/l.apps).toFixed(1):''}<br>Progreso: <b class="${d>0?'ok':'mu'}">${d>=0?'+':''}${d}</b> de media</p>
    <button class="btn sm" onclick="UI.recall(${p.id})">↩️ Repatriar</button></div>`;}).join('')||'<p class="mu">No tenés jugadores cedidos.</p>'}</div>
  <h3 class="sub">Candidatos para ceder</h3>
  <div class="card"><div class="tscroll"><table class="tbl"><thead><tr><th>Jugador</th><th>Cat.</th><th>Pos</th><th>Edad</th><th>Media</th><th>Pot.</th><th></th></tr></thead><tbody>
  ${cands.map(p=>`<tr><td class="click" onclick="UI.player(${p.id})"><b>${esc(p.name)}</b></td><td>${catName(p.cat)}</td><td>${p.pos}</td><td>${p.age}</td><td>${G.ovr(E.ovrI(p))}</td><td>${potTxt(p)}</td><td><button class="btn sm pri" onclick="UI.loanModal(${p.id})">🔁 Ceder</button></td></tr>`).join('')}
  </tbody></table></div></div>
  ${S.ext.loanLog.length?`<h3 class="sub">Historial de cesiones</h3><div class="card"><table class="tbl">${S.ext.loanLog.slice(0,20).map(h=>`<tr><td><b>${esc(h.name)}</b></td><td>${h.flag} ${esc(h.club)}</td><td>${h.season}</td><td>${h.apps} PJ · ${h.goals} G</td><td class="${h.diff>0?'ok':'mu'}">${h.diff>=0?'+':''}${h.diff}</td></tr>`).join('')}</table></div>`:''}`;
}
UI.loanModal=id=>{
  const p=E.get().players[id]; const ts=BM.X.loanTargets(p); sel.loanDur=sel.loanDur||'season';
  UI.modal(`<h2>🔁 Ceder a ${esc(p.name)}</h2><p class="sm mu">${p.pos} · ${p.age} años · Media ${E.ovrI(p)} · Potencial ${potTxt(p)}</p>
   <div class="tabs"><button class="btn sm ${sel.loanDur==='half'?'on':''}" onclick="UI.loanDur('half',${id})">Media temporada (15 fechas)</button><button class="btn sm ${sel.loanDur==='season'?'on':''}" onclick="UI.loanDur('season',${id})">Hasta fin de temporada</button></div>
   <table class="tbl"><thead><tr><th>Destino</th><th>Nivel</th><th>Minutos</th><th>Desarrollo</th><th></th></tr></thead>
   ${ts.map(t=>`<tr><td>${t.flag} <b>${esc(t.name)}</b><br><span class="pill">${t.kind}</span></td><td>${t.level}</td><td><div class="bar" style="width:70px"><i style="width:${Math.round(t.minutes*100)}%;background:${t.minutes>0.6?'var(--ok)':t.minutes>0.3?'var(--warn)':'var(--bad)'}"></i></div><span class="sm">${Math.round(t.minutes*100)}%</span></td><td>${'⭐'.repeat(Math.round(t.dev*2-1))}</td>
   <td><button class="btn sm pri" onclick="UI.doLoan(${id},'${t.id}')">Ceder${t.feeAmt?' · +'+U.money(t.feeAmt):''}</button></td></tr>`).join('')}</table>
   <p class="sm mu">Consejo: lo ideal es un club donde juegue seguido (barra verde). En un club grande va a crecer más por partido, pero va a jugar menos.</p>`);
};
UI.loanDur=(d,id)=>{sel.loanDur=d; UI.loanModal(id);};
UI.doLoan=(id,t)=>{ const e=BM.X.loanOut(id,t,sel.loanDur||'season'); if(e) return UI.toast('⚠️ '+e); UI.close(); render(); UI.toast('🔁 ¡Cesión cerrada!'); };
UI.recall=id=>{ UI.ask('¿Repatriar al jugador antes de tiempo? Se va a poner un poco triste.',()=>{ const e=BM.X.recall(id); if(e) return UI.toast('⚠️ '+e); UI.close(); render(); });};
UI.setFee=v=>{E.get().school.fee=+v; E.save(); render();};
UI.openSede=()=>{ UI.ask('¿Abrir una nueva sede por '+U.money(E.sedeCost())+'?',()=>{ act(()=>E.openSede()); });};
UI.promoteKid=(si,id)=>{ if(act(()=>E.promoteKid(si,id))) UI.toast('⬆️ ¡Ascendido a la Sub-10!'); };

// ======================= PUENTE A EUROPA =======================
VIEWS.euro=()=>{
  const S=E.get(), u=E.user(), eu=S.euro;
  const inP=Object.values(S.players).filter(p=>p.euro&&p.club===u.id);
  const cands=Object.values(S.players).filter(p=>p.club===u.id&&!p.euro&&E.euroEligible(p)).sort((a,b)=>b.pot-a.pot).slice(0,25);
  return `<h2 class="sec">✈️ Puente a Europa</h2>
  <div class="card hl" style="background:linear-gradient(120deg,color-mix(in srgb,var(--acc) 25%,var(--card)),var(--card))"><div class="row wrap">
   <div style="flex:1;min-width:240px"><b style="font-size:18px">Fábrica de talentos para exportar</b><p class="sm mu">Los mejores juveniles (16 a 21 años) entrenan con un plan especial: más desarrollo, videos para ojeadores, idiomas y vitrina internacional. Los clubes europeos hacen ofertas y el club se queda con un % de la futura venta.</p></div>
   <div class="kpi"><b>Nivel ${eu.level}/5</b><span>${inP.length}/${E.euroSlots()} cupos</span></div></div>
   <div class="row wrap" style="margin-top:10px"><button class="btn sm pri" onclick="UI.euroUp()" ${eu.level>=5?'disabled':''}>⬆️ Subir nivel (${U.money(E.euroLevelCost())})</button>
   <button class="btn sm" onclick="UI.showcase()" ${eu.showcase>0?'disabled':''}>🌍 Gira Vitrina Europa ($60k) ${eu.showcase>0?'· '+eu.showcase+' sem':''}</button></div></div>
  ${eu.offers.length?`<h3 class="sub">📨 Ofertas recibidas</h3><div class="grid gauto">${eu.offers.map(o=>{const p=S.players[o.pid];return `<div class="card hl"><div class="row">${G.face(p,u,44)}<div><b>${esc(p.name)}</b><div class="sm mu">${p.pos} · ${p.age} años · ${E.ovrI(p)}/${potTxt(p)}</div></div></div>
     <p><span style="font-size:20px">${o.flag}</span> <b>${esc(o.club)}</b> <span class="mu sm">(${o.country})</span></p><div class="big ok">${U.money(o.fee)}</div><div class="sm mu">+${o.sellOn}% de futura venta · vence en ${o.weeks} sem</div>
     <div class="row" style="margin-top:10px"><button class="btn ok sm" onclick="UI.acceptEuro(${o.id})">✅ Aceptar</button><button class="btn sm" onclick="UI.rejectEuro(${o.id})">Rechazar</button></div></div>`;}).join('')}</div>`:''}
  <h3 class="sub">En el programa</h3>
  <div class="grid gauto">${inP.map(p=>`<div class="card"><div class="row">${G.face(p,u,44)}<div style="flex:1"><b class="click" onclick="UI.player(${p.id})" style="cursor:pointer">${esc(p.name)}</b><div class="sm mu">${p.pos} · ${p.age} años · ${catName(p.cat)}</div></div>${G.ovr(E.ovrI(p))}</div>
     <p class="sm">Potencial <b>${potTxt(p)}</b> · Valor <b>${U.money(E.value(p))}</b></p><button class="btn sm" onclick="UI.toggleEuroL(${p.id})">Quitar</button></div>`).join('')||'<p class="mu">Todavía no hay jugadores en el programa.</p>'}</div>
  <h3 class="sub">Candidatos (mayor potencial)</h3>
  <div class="card"><div class="tscroll"><table class="tbl"><thead><tr><th>Jugador</th><th>Cat.</th><th>Pos</th><th>Edad</th><th>Media</th><th>Pot.</th><th>Valor</th><th></th></tr></thead><tbody>
  ${cands.map(p=>`<tr><td class="click" onclick="UI.player(${p.id})"><b>${esc(p.name)}</b></td><td>${catName(p.cat)}</td><td>${p.pos}</td><td>${p.age}</td><td>${G.ovr(E.ovrI(p))}</td><td><b>${potTxt(p)}</b></td><td>${U.money(E.value(p))}</td><td><button class="btn sm pri" onclick="UI.toggleEuroL(${p.id})">➕ Meter</button></td></tr>`).join('')}
  </tbody></table></div></div>
  ${eu.exported.length?`<h3 class="sub">🌍 Nuestros exportados</h3><div class="card"><table class="tbl">${eu.exported.map(x=>`<tr><td><b>${esc(x.name)}</b></td><td>${x.flag} ${esc(x.club)}</td><td>${x.season}</td><td class="num ok">${U.money(x.fee)}</td><td class="sm mu">${x.sellOn}% reventa ${x.resold?'✅ cobrado':''}</td></tr>`).join('')}</table></div>`:''}`;
};
UI.toggleEuroL=id=>act(()=>E.toggleEuro(id));
UI.euroUp=()=>act(()=>E.upgradeEuro());
UI.showcase=()=>act(()=>E.showcase());
UI.acceptEuro=id=>{const o=E.get().euro.offers.find(x=>x.id===id); if(!o)return; UI.ask('¿Vender a '+E.get().players[o.pid].name+' al '+o.club+' por '+U.money(o.fee)+'?',()=>{ act(()=>E.acceptEuro(id)); UI.toast('💶 ¡Venta a Europa cerrada!'); });};
UI.rejectEuro=id=>{E.rejectEuro(id); E.save(); render();};

// ======================= CLUB =======================
VIEWS.club=()=>{
  const t=sub.club||'std';
  const tabs=[['std','🏟️ Estadio'],['city','🏋️ Ciudad Deportiva'],['dep','🏢 Departamentos'],['board','📋 Directiva y sponsors'],['fin','💰 Finanzas']].map(([k,n])=>`<button class="btn sm ${t===k?'on':''}" onclick="UI.sub('club','${k}')">${n}${k==='board'&&E.get().ext.sponsorOffers?' <i class="badge" style="position:static">1</i>':''}</button>`).join('');
  const body={std:stadiumView,city:cityView,dep:depView,fin:finView,board:boardView}[t]();
  return `<h2 class="sec">🏟️ Club</h2><div class="tabs">${tabs}</div>${body}`;
};
function stadiumView(){
  const S=E.get(), u=E.user(), s=u.std; const nextHome=S.fixtures[S.round]?S.fixtures[S.round].find(m=>m.h===u.id):null;
  const opp=nextHome?E.club(nextHome.a):S.clubs.find(c=>c.id!==u.id);
  const att=E.attendance(u,opp);
  const own=S.stadiumWorks.find(w=>w.part==='own');
  return `<div class="grid g2"><div class="card">${G.stadium(u)}
    <div class="grid g3" style="margin-top:10px"><div class="kpi"><b>${E.stadiumCap(u).toLocaleString('es')}</b><span>Capacidad</span></div><div class="kpi"><b>${att.toLocaleString('es')}</b><span>Público estimado${nextHome?' vs '+esc(opp.short):''}</span></div><div class="kpi"><b>${U.money(att*s.price)}</b><span>Taquilla estimada</span></div></div>
    <h4 style="margin-top:12px">Precio de la entrada</h4><div class="row"><input type="range" min="2" max="25" step="1" value="${s.price}" oninput="this.nextElementSibling.textContent='$'+this.value" onchange="UI.setPrice(this.value)"><b style="min-width:40px">$${s.price}</b></div>
    <p class="sm mu">${s.owned?'Estadio propio.':'Estadio municipal compartido: no se pueden ampliar las tribunas.'}</p></div>
   <div><div class="grid gauto">${BM.STADIUM_PARTS.map(p=>{const lv=s[p.id]||0; const w=S.stadiumWorks.find(x=>x.part===p.id); const blocked=p.id==='stands'&&!s.owned;
     return `<div class="card fac"><div class="row"><span class="ic">${p.icon}</span><div><b>${p.name}</b><div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</div></div></div><span class="sm mu">${p.desc}</span>
     ${w?`<span class="pill gold">🏗️ ${w.weeks} semanas</span>`:lv>=5?'<span class="pill green">Máximo</span>':`<button class="btn sm ${blocked?'':'pri'}" ${blocked?'disabled':''} onclick="UI.build('${p.id}')">Construir · ${U.money(E.partCost(u,p.id))} · ${p.weeks} sem</button>`}</div>`;}).join('')}</div>
   </div></div>${own?`<div class="card" style="margin-top:14px">🏗️ <b>${esc(own.stName)}</b> en construcción: faltan <b>${own.weeks}</b> semanas.</div>`:arenaCard()}`;
}
function arenaCard(){
  const S=E.get(), u=E.user(), X=BM.X, x=S.ext; const info=X.arenaInfo(u);
  if(u.std.owned&&!x.arenaDone) return '';
  const a=x.arena; const done=!!x.arenaDone&&u.std.owned; const prog=done?1:a?a.done/a.total:0;
  const ph=a?X.arenaPhase(a):-1;
  const phases=X.ARENA_PHASES.map((p,i)=>{const st=done||(a&&i<ph)?'ok':a&&i===ph?'now':''; return `<div class="phase ${st}"><span>${st==='ok'?'✅':p.icon}</span><div><b>${p.n}</b><div class="sm mu">${p.w} semanas</div></div></div>`;}).join('');
  const funds=X.FUNDING.map(f=>`<div class="fund ${x.arenaFund[f.id]?'used':''}"><span style="font-size:24px">${f.icon}</span><div style="flex:1"><b>${f.name}</b><div class="sm mu">${f.desc}</div></div>${x.arenaFund[f.id]?'<span class="pill green">Usado</span>':`<button class="btn sm" onclick="UI.fund('${f.id}')">+${U.money(f.amount())}</button>`}</div>`).join('');
  return `<div class="card hl arena" style="margin-top:14px;--ac:${info.color}">
   <div class="row wrap"><div style="flex:1;min-width:220px"><span class="pill gold">${info.special?'⭐ PROYECTO HISTÓRICO':'PROYECTO'}</span><h2 style="margin:8px 0 4px;font-size:26px">${esc(a?a.name:done?u.std.name:info.name)}</h2>
   <div class="sm mu">${esc(info.place)} · ${info.cap.toLocaleString('es')} espectadores · techado</div><p class="sm">${esc(info.pitch)}</p></div>
   <div class="kpi" style="text-align:right"><b>${Math.round(prog*100)}%</b><span>${done?'¡Inaugurado!':a?(a.stalled?'⛔ Obra parada (caja en rojo)':'Obra en marcha · '+(a.total-a.done)+' semanas'):'Sin empezar'}</span></div></div>
   <div style="margin:10px auto;max-width:640px;position:relative">${G.arena(u,{...info,name:a?a.name:done?u.std.name:info.name},a||done?prog:1,done)}${!a&&!done?'<span class="pill gold" style="position:absolute;top:10px;left:10px">📐 MAQUETA: así va a quedar</span>':''}</div>
   <div class="bar" style="height:12px"><i style="width:${prog*100}%;background:${info.color}"></i></div>
   ${done?`<p>🎆 El club ya juega en su casa propia. Ahora podés ampliar las tribunas (+3.000 por nivel).</p>`:`
   <div class="grid g2" style="margin-top:14px"><div><h4>Etapas de la obra</h4>${phases}</div>
   <div><h4>Financiamiento</h4>${funds}
   ${a?`<p class="sm mu">Cuota semanal de la obra: <b>${U.money(a.pay)}</b>. Si la caja queda en rojo, la obra se para.</p>`:`
   <p class="sm">Costo total: <b>${U.money(info.cost)}</b>. Anticipo del 25%: <b>${U.money(info.cost*0.25)}</b>, y el resto en ${X.arenaTotalWeeks()} cuotas semanales de ${U.money(info.cost*0.75/X.arenaTotalWeeks())}.</p>
   <input id="arname" value="${esc(info.name)}" maxlength="40"><button class="btn pri xl" style="width:100%;margin-top:8px" onclick="UI.startArena()">🏗️ Poner la piedra fundamental</button>`}
   </div></div>`}</div>`;
}
UI.startArena=()=>{const n=(($('#arname')||{}).value||'').trim(); UI.ask('¿Arrancar la obra del '+(n||'estadio')+'?',()=>{ if(act(()=>BM.X.startArena(n))) UI.toast('🏗️ ¡Arrancó la obra!'); });};
UI.fund=id=>{const f=BM.X.FUNDING.find(z=>z.id===id); UI.ask(f.name+': '+f.desc+' ¿Confirmar?',()=>{ act(()=>BM.X.fund(id)); });};
function boardView(){
  const S=E.get(), x=S.ext, X=BM.X; const conf=Math.round(x.conf); const cc=conf>=60?'var(--ok)':conf>=35?'var(--warn)':'var(--bad)';
  const offers=x.sponsorOffers;
  return `<div class="grid g2"><div class="card"><h4>Confianza de la directiva</h4><div class="row"><b style="flex:1;font-size:18px">${X.confText(conf)}</b><b style="color:${cc};font-size:22px">${conf}%</b></div>
   <div class="bar" style="height:10px;margin:8px 0 14px"><i style="width:${conf}%;background:${cc}"></i></div>
   <h4>Objetivos ${S.season} (cada uno vale $100k)</h4>${(x.obj||[]).map(o=>{const st=X.objStatus(o);return `<div class="obj"><span>${o.icon}</span><span style="flex:1">${esc(o.text)}</span><span class="sm ${st.ok?'ok':'mu'}">${st.ok?'✔ ':''}${esc(st.txt)}</span></div>`;}).join('')}
   ${x.lastObj?`<p class="sm mu">Temporada ${x.lastObj.season}: cumpliste ${x.lastObj.ok}/${x.lastObj.obj.length} objetivos.</p>`:''}</div>
  <div class="card"><h4>Sponsor principal</h4>${offers?`<p class="sm">Llegaron 3 ofertas. Elegí una (es por toda la temporada):</p>${offers.map((o,i)=>`<div class="fund"><span style="font-size:26px">🤝</span><div style="flex:1"><b>${esc(o.name)}</b> <span class="pill acc">${o.type}</span><div class="sm mu">${o.desc}</div><div class="sm">${U.money(o.weekly)}/fecha${o.winBonus?' · +'+U.money(o.winBonus)+' por victoria':''}${o.objBonus?' · +'+U.money(o.objBonus)+' por objetivo':''}</div></div><button class="btn sm pri" onclick="UI.pickSponsor(${i})">Firmar</button></div>`).join('')}`
    :x.sponsor?`<div class="fund"><span style="font-size:26px">🤝</span><div><b>${esc(x.sponsor.name)}</b> <span class="pill acc">${x.sponsor.type}</span><div class="sm">${U.money(x.sponsor.weekly)}/fecha${x.sponsor.winBonus?' · +'+U.money(x.sponsor.winBonus)+' por victoria':''}${x.sponsor.objBonus?' · +'+U.money(x.sponsor.objBonus)+' por objetivo':''}</div></div></div><p class="sm mu">Al terminar la temporada vas a recibir nuevas ofertas.</p>`:''}</div></div>
  <h3 class="sub">🏅 Logros (${Object.keys(x.ach).length}/${X.ACH.length})</h3>
  <div class="grid gauto">${X.ACH.map(a=>{const g=x.ach[a.id]; return `<div class="card achcard ${g?'on':''}"><div class="row"><span style="font-size:30px">${a.icon}</span><div><b>${a.name}</b><div class="sm mu">${a.desc}</div>${g?`<div class="sm ok">Desbloqueado · Temp. ${g.s}</div>`:''}</div></div></div>`;}).join('')}</div>`;
}
UI.pickSponsor=i=>{const e=BM.X.pickSponsor(i); if(e) return UI.toast('⚠️ '+e); render(); UI.toast('🤝 ¡Contrato firmado!');};
UI.setPrice=v=>{E.user().std.price=+v; E.save(); render();};
UI.build=id=>act(()=>E.buildPart(id));
UI.ownStadium=()=>{const n=($('#stname')||{}).value; UI.ask('¿Iniciar la construcción del estadio propio?',()=>{ act(()=>E.buildOwnStadium(n&&n.trim())); });};
function cityView(){
  const u=E.user();
  return `<p class="mu">La ciudad deportiva es la base del club: cada mejora tiene un efecto real en el desarrollo, el físico, las lesiones y los partidos.</p>
  <div class="grid gauto">${BM.FACILITIES.map(f=>{const lv=u.fac[f.id]; return `<div class="card fac"><div class="row"><span class="ic">${f.icon}</span><div><b>${f.name}</b><div class="lvl">NIVEL ${lv}/5</div></div></div>
   <div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</div><span class="sm mu">${f.desc}</span>
   ${lv>=5?'<span class="pill green">Nivel máximo</span>':`<button class="btn sm pri" onclick="UI.fac('${f.id}')">Mejorar · ${U.money(E.facCost(u,f.id))}</button>`}<span class="sm mu">Mantenimiento: ${U.money(Math.round(lv*f.base*0.005*4))}/mes</span></div>`;}).join('')}</div>`;
}
UI.fac=id=>act(()=>E.upgradeFac(id));
function depView(){
  const u=E.user();
  return `<p class="mu">Cada departamento tiene su personal. Más nivel significa mejor trabajo, pero también más costo mensual.</p>
  <div class="grid gauto">${BM.DEPARTMENTS.map(d=>{const lv=u.dep[d.id]; return `<div class="card fac"><div class="row"><span class="ic">${d.icon}</span><div><b>${d.name}</b><div class="lvl">NIVEL ${lv}/5</div></div></div>
   <div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</div><span class="sm mu">${d.desc}</span>
   <div class="row"><button class="btn sm" onclick="UI.dep('${d.id}',-1)" ${lv<=0?'disabled':''}>−</button><span class="sm" style="flex:1;text-align:center">${U.money(d.cost*lv)}/mes</span><button class="btn sm pri" onclick="UI.dep('${d.id}',1)" ${lv>=5?'disabled':''}>+</button></div></div>`;}).join('')}</div>`;
}
UI.dep=(id,d)=>act(()=>E.setDep(id,d));
function finView(){
  const S=E.get(), u=E.user(), k=E.weeklyCosts(u);
  const byCat={}; S.fin.forEach(f=>{ const key=f.t.replace(/\(.*\)/,'').replace(/ vs .*/,'').trim(); byCat[key]=(byCat[key]||0)+f.v; });
  return `<div class="grid g4"><div class="card kpi"><b class="${u.balance<0?'bad':''}">${U.money(u.balance)}</b><span>Caja actual</span></div>
   <div class="card kpi"><b class="ok">${U.money(S.finSeason.in)}</b><span>Ingresos en la temporada</span></div><div class="card kpi"><b class="bad">${U.money(S.finSeason.out)}</b><span>Gastos en la temporada</span></div>
   <div class="card kpi"><b>${U.money(k.wages*4)}</b><span>Sueldos por mes</span></div></div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h4>Por concepto (últimos movimientos)</h4><table class="tbl">${Object.entries(byCat).sort((a,b)=>b[1]-a[1]).map(([t,v])=>`<tr><td>${esc(t)}</td><td class="num ${v>=0?'ok':'bad'}">${U.money(v)}</td></tr>`).join('')}</table></div>
  <div class="card"><h4>Movimientos</h4><div class="news">${S.fin.slice(0,60).map(f=>`<div class="row"><span style="flex:1">${esc(f.t)}<small>Fecha ${f.r}</small></span><b class="${f.v>=0?'ok':'bad'}">${U.money(f.v)}</b></div>`).join('')}</div></div></div>`;
}

// ======================= LIGA =======================
function tableHtml(tab,mini){
  const u=E.get().userClub, n=tab.length;
  return `<div class="tscroll"><table class="tbl"><thead><tr><th class="zone"></th><th>#</th><th>Club</th><th class="num">PJ</th>${mini?'':'<th class="num">G</th><th class="num">E</th><th class="num">P</th><th class="num">GF</th><th class="num">GC</th>'}<th class="num">DG</th><th class="num">Pts</th></tr></thead><tbody>
  ${tab.map((r,i)=>{const c=E.club(r.id); const full=E.get().clubs.length; const z=mini&&i>=8?'':i<2?'z-lib':i<4?'z-sud':i===full-2?'z-rep':i===full-1?'z-des':''; return `<tr class="${r.id===u?'me':''}"><td class="zone ${z}"></td><td>${i+1}</td><td><div class="row">${G.crest(c,20)}<b>${esc(mini?c.short:c.name)}</b></div></td><td class="num">${r.pj}</td>${mini?'':`<td class="num">${r.g}</td><td class="num">${r.e}</td><td class="num">${r.p}</td><td class="num">${r.gf}</td><td class="num">${r.gc}</td>`}<td class="num">${r.gf-r.gc}</td><td class="num"><b>${r.pts}</b></td></tr>`;}).join('')}
  </tbody></table></div>`;
}
VIEWS.league=()=>{
  const S=E.get(); const t=sub.lg||'tab';
  const tabs=[['tab','Tabla'],['fix','Fixture'],['gol','Goleadores'],['his','Historial']].map(([k,n])=>`<button class="btn sm ${t===k?'on':''}" onclick="UI.sub('lg','${k}')">${n}</button>`).join('');
  let body='';
  if(t==='tab') body=`<div class="card">${tableHtml(E.table())}<p class="sm mu" style="margin-top:8px"><span class="pill" style="background:#2563eb">1-2</span> Copa Libertadores · <span class="pill" style="background:#16a34a">3-4</span> Sudamericana · <span class="pill" style="background:#f59e0b">Penúltimo</span> Repechaje · <span class="pill" style="background:#dc2626">Último</span> Descenso</p></div>`;
  else if(t==='fix'){ const r=sub.fr!==undefined?sub.fr:Math.min(S.round,S.fixtures.length-1);
    body=`<div class="card"><div class="row"><button class="btn sm" onclick="UI.sub('fr',${Math.max(0,r-1)})">◀</button><b style="flex:1;text-align:center">Fecha ${r+1}</b><button class="btn sm" onclick="UI.sub('fr',${Math.min(S.fixtures.length-1,r+1)})">▶</button></div>
    <table class="tbl" style="margin-top:10px">${S.fixtures[r].map(m=>{const H=E.club(m.h),A=E.club(m.a); if(!H||!A)return ''; const me=m.h===S.userClub||m.a===S.userClub; return `<tr class="${me?'me':''}"><td style="text-align:right">${esc(H.name)}</td><td>${G.crest(H,18)}</td><td style="text-align:center"><b>${m.hg===null?'vs':m.hg+' - '+m.ag}</b>${E.isDerby(m.h,m.a)?' 🔥':''}</td><td>${G.crest(A,18)}</td><td>${esc(A.name)}</td></tr>`;}).join('')}</table></div>`; }
  else if(t==='gol') body=`<div class="card"><table class="tbl"><thead><tr><th>#</th><th>Jugador</th><th>Club</th><th class="num">PJ</th><th class="num">Goles</th></tr></thead>${E.scorers().map((p,i)=>`<tr class="click ${p.club===S.userClub?'me':''}" onclick="UI.player(${p.id})"><td>${i+1}</td><td><b>${esc(p.name)}</b></td><td><div class="row">${G.crest(E.club(p.club),16)}${esc(E.club(p.club).short)}</div></td><td class="num">${p.apps}</td><td class="num"><b>${p.goals}</b></td></tr>`).join('')||'<tr><td class="mu">Todavía no hay goles.</td></tr>'}</table></div>`;
  else body=`<div class="card">${S.trophies.length?`<p class="gold">🏆 Títulos: ${S.trophies.join(', ')}</p>`:''}<table class="tbl">${S.history.map(h=>`<tr><td>${h.season}</td><td>🏆 ${esc(h.champ)}</td><td>Tu puesto: <b>${h.userPos}°</b></td></tr>`).join('')||'<tr><td class="mu">Primera temporada en curso.</td></tr>'}</table></div>`;
  return `<h2 class="sec">🏆 División Profesional ${S.season}</h2><div class="tabs">${tabs}</div>${body}`;
};

// ======================= MERCADO =======================
VIEWS.market=()=>{
  const u=E.user(); const f=sub.mk||'all';
  let list=E.marketList(); if(f!=='all') list=list.filter(p=>BM.POS_GROUP[p.pos]===f);
  list.sort((a,b)=>E.ovr(b)-E.ovr(a));
  return `<h2 class="sec">💱 Mercado de pases <span class="sp"></span><span class="sm mu">Ojeo nivel ${u.dep.scouting}</span></h2>
  <div class="tabs">${[['all','Todos'],['POR','Arqueros'],['DEF','Defensas'],['MED','Mediocampistas'],['DEL','Delanteros']].map(([k,n])=>`<button class="btn sm ${f===k?'on':''}" onclick="UI.sub('mk','${k}')">${n}</button>`).join('')}</div>
  <div class="card"><div class="tscroll"><table class="tbl"><thead><tr><th></th><th>Jugador</th><th>Club</th><th>Pos</th><th>Edad</th><th>Media</th><th>Pot.</th><th class="num">Precio</th><th></th></tr></thead><tbody>
  ${list.slice(0,60).map(p=>{const c=p.club?E.club(p.club):null; const pr=E.askPrice(p); return `<tr><td>${G.face(p,c,30)}</td><td class="click" onclick="UI.player(${p.id})"><b>${esc(p.name)}</b> ${BM.FLAGS[p.nat]||''}</td><td>${c?`<div class="row">${G.crest(c,16)}${esc(c.short)}</div>`:'<span class="pill green">Libre</span>'}</td><td>${p.pos}</td><td>${p.age}</td><td>${G.ovr(E.ovrI(p))}</td><td class="mu">${potTxt(p)}</td><td class="num"><b>${U.money(pr)}</b></td><td><button class="btn sm pri" ${u.balance<pr?'disabled':''} onclick="UI.buy(${p.id})">Fichar</button></td></tr>`;}).join('')}
  </tbody></table></div><p class="sm mu">Para vender a un jugador tuyo, abrilo desde el Plantel. Con más nivel de ojeo aparecen más jugadores y los potenciales se ven con más precisión.</p></div>`;
};

// ======================= MÁS / EDITOR =======================
VIEWS.more=()=>{
  const S=E.get(); const ec=sub.edClub||S.userClub; const c=E.club(ec);
  const ps=E.clubPlayers(ec).sort((a,b)=>(a.cat==='A'?0:1)-(b.cat==='A'?0:1)||BM.POS.indexOf(a.pos)-BM.POS.indexOf(b.pos));
  return `<h2 class="sec">⚙️ Editor y opciones</h2>
  <div class="grid g2"><div class="card"><h4>✏️ Editor de clubes</h4>
   <select onchange="UI.sub('edClub',this.value)">${S.clubs.map(x=>`<option value="${x.id}" ${x.id===ec?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
   <div class="row" style="margin-top:12px">${G.crest(c,60)}<div style="flex:1" class="grid">
    <input id="ed-name" value="${esc(c.name)}" placeholder="Nombre"><div class="row"><input id="ed-short" value="${esc(c.short)}" maxlength="4" style="width:90px"><input id="ed-nick" value="${esc(c.nick||'')}" placeholder="Apodo"></div>
    <div class="row"><input type="color" id="ed-c1" value="${c.c1}"><input type="color" id="ed-c2" value="${c.c2}"><input type="color" id="ed-c3" value="${c.c3}"></div>
    <input id="ed-std" value="${esc(c.std.name)}" placeholder="Estadio">
    <button class="btn pri" onclick="UI.saveClub('${c.id}')">Guardar club</button></div></div></div>
  <div class="card"><h4>💾 Partida</h4><div class="grid">
   <button class="btn" onclick="UI.exportSave()">⬇️ Exportar partida (archivo)</button>
   <label class="btn">⬆️ Importar partida<input type="file" accept=".json" class="hidden" onchange="UI.importSave(this.files[0])"></label>
   <button class="btn bad" onclick="UI.wipe()">🗑️ Nueva partida (borra la actual)</button></div>
   <p class="sm mu">La partida se guarda sola en este dispositivo después de cada acción.</p>
   <h4 style="margin-top:16px">Cómo se juega</h4><p class="sm mu">Prepará el 11 en Tácticas y jugá cada fecha desde Inicio. Desarrollá la cantera, ascendé a los cracks de la escuelita, mejorá la ciudad deportiva y vendé a los mejores a Europa. Ojo con la altura: jugar en El Alto o Potosí cansa mucho más.</p></div></div>
  <div class="card" style="margin-top:14px"><h4>✏️ Editor de jugadores · ${esc(c.name)}</h4><div class="tscroll"><table class="tbl"><thead><tr><th>Jugador</th><th>Cat.</th><th>Pos</th><th>Edad</th><th>Media</th><th></th></tr></thead><tbody>
   ${ps.map(p=>`<tr><td><b>${esc(p.name)}</b></td><td>${catName(p.cat)}</td><td>${p.pos}</td><td>${p.age}</td><td>${G.ovr(E.ovrI(p))}</td><td><button class="btn sm" onclick="UI.editPlayer(${p.id})">✏️ Editar</button></td></tr>`).join('')}
  </tbody></table></div></div>`;
};
UI.saveClub=id=>{const c=E.club(id); const v=k=>$('#ed-'+k).value.trim(); c.name=v('name')||c.name; c.short=(v('short')||c.short).toUpperCase(); c.nick=v('nick'); c.c1=v('c1'); c.c2=v('c2'); c.c3=v('c3'); c.std.name=v('std')||c.std.name; E.save(); render(); UI.toast('Club guardado');};
UI.editPlayer=id=>{
  const p=E.get().players[id];
  UI.modal(`<h2>✏️ Editar jugador</h2><div class="grid" style="margin-top:12px">
   <input id="ep-name" value="${esc(p.name)}" placeholder="Nombre">
   <div class="row"><select id="ep-pos">${BM.POS.map(x=>`<option ${x===p.pos?'selected':''}>${x}</option>`).join('')}</select><input id="ep-age" type="number" min="5" max="45" value="${p.age}"><input id="ep-num" type="number" min="1" max="99" value="${p.num||''}" placeholder="Nº"></div>
   <select id="ep-nat">${Object.keys(BM.FLAGS).map(n=>`<option value="${n}" ${n===p.nat?'selected':''}>${BM.FLAGS[n]} ${n}</option>`).join('')}</select>
   ${BM.ATTRS.map(k=>`<div class="attr"><span class="mu">${BM.ATTR_NAMES[k]}</span><input type="range" min="1" max="99" id="ep-${k}" value="${Math.round(p.a[k])}" oninput="this.nextElementSibling.textContent=this.value"><b>${Math.round(p.a[k])}</b></div>`).join('')}
   <div class="attr"><span class="mu">Potencial</span><input type="range" min="1" max="99" id="ep-pot" value="${p.pot}" oninput="this.nextElementSibling.textContent=this.value"><b>${p.pot}</b></div>
   <button class="btn pri" onclick="UI.savePlayer(${p.id})">Guardar</button></div>`);
};
UI.savePlayer=id=>{const p=E.get().players[id]; const v=k=>$('#ep-'+k).value; p.name=v('name').trim()||p.name; p.pos=v('pos'); p.age=+v('age'); p.nat=v('nat'); if(+v('num'))p.num=+v('num'); BM.ATTRS.forEach(k=>p.a[k]=+v(k)); p.pot=Math.max(+v('pot'),E.ovrI(p)); E.save(); UI.close(); render(); UI.toast('Jugador guardado');};
UI.exportSave=()=>{const b=new Blob([E.exportSave()],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='bolivia_manager_'+E.get().season+'.json'; a.click();};
UI.importSave=f=>{if(!f)return; const r=new FileReader(); r.onload=()=>{try{E.importSave(r.result); render(); UI.toast('Partida importada');}catch(e){UI.toast('⚠️ '+e.message);}}; r.readAsText(f);};
UI.wipe=()=>{UI.ask('¿Seguro? Se borra la partida actual.',()=>{ E.wipe(); sel={}; showStart(); });};

// ======================= PARTIDO =======================
UI.prematch=()=>{
  const u=E.user(); if(!E.validLineup(u)){ u.lineup=E.fillLineup(u); E.save(); }
  const m=E.userFixture(); const H=E.club(m.h), A=E.club(m.a);
  const xi=u.lineup.map(id=>E.get().players[id]).filter(Boolean);
  const tired=xi.filter(p=>p.fit<65);
  UI.modal(`<h2>Previa del partido</h2>
   <div class="hero"><div class="tm">${G.crest(H,56)}<span>${esc(H.name)}</span></div><div class="vs">VS</div><div class="tm">${G.crest(A,56)}<span>${esc(A.name)}</span></div></div>
   <p class="sm mu" style="text-align:center">${esc(H.std.name)} · ${esc(H.city)} (${H.alt.toLocaleString('es')} m) · Formación ${u.formation}</p>
   ${tired.length?`<p class="warn sm">🔋 Hay jugadores cansados en el 11: ${tired.map(p=>esc(p.name)).join(', ')}</p>`:''}
   <div class="row wrap"><button class="btn" onclick="UI.close();UI.go('tactics')">📋 Ir a tácticas</button><span class="sp"></span><button class="btn pri xl" onclick="UI.close();UI.playMatch()">⚽ ¡A la cancha!</button></div>`);
};
UI.quickPlay=()=>{
  const m=E.userFixture(); const r=BM.M.quickSim(m.h,m.a); E.applyResult(m,r);
  const fx=E.currentFixtures().map(x=>x); E.advanceRound(); render(); showRoundResults(fx,m);
};
let MV=null;
UI.playMatch=()=>{
  const S=E.get(); const fx=E.userFixture(); const match=new BM.M.Match(fx.h,fx.a,{interactive:true});
  const H=match.sides[0].club, A=match.sides[1].club; const us=fx.h===S.userClub?0:1;
  const el=$('#match'); el.classList.remove('hidden');
  el.innerHTML=`<div class="sb"><div class="tm">${G.crest(H,30)}<span>${esc(H.name)}</span></div><div><div class="sc" id="msc">0 - 0</div><div class="min" id="mmin">0'</div></div><div class="tm r"><span>${esc(A.name)}</span>${G.crest(A,30)}</div></div>
   ${match.derby?'<div class="derby" style="margin:0;border-radius:0">🔥 CLÁSICO CRUCEÑO · '+esc(H.std.name).toUpperCase()+' 🔥</div>':''}
   <div id="mfield"><canvas></canvas></div>
   <div class="mbar"><div class="poss" id="mposs"><i style="background:${match.kit[0].c};width:50%"></i><i style="background:${match.kit[1].c};width:50%"></i></div><span class="sm mu" id="mstat"></span>
    ${match.altPen[us]>0?`<span class="alt">⛰️ Altura</span>`:''}</div>
   <div class="mbar">
    <button class="btn sm" id="bpause" onclick="UI.mPause()">⏸</button>
    ${[1,2,4].map(s=>`<button class="btn sm ${s===1?'on':''}" data-sp="${s}" onclick="UI.mSpeed(${s})">x${s}</button>`).join('')}
    <span style="width:8px"></span>${['🛡️','⚖️','⚔️'].map((t,i)=>`<button class="btn sm ${match.sides[us].ment===i?'on':''}" data-mt="${i}" onclick="UI.mMent(${i})">${t}</button>`).join('')}
    <button class="btn sm" onclick="UI.mSubs()">🔁 Cambios</button><button class="btn sm" onclick="UI.mSkip()">⏭ Final</button><button class="btn sm" id="bsnd" onclick="UI.mSound()">${BM.SFX.on?'🔊':'🔇'}</button></div>
   <div class="ticker" id="mtick"><div class="mu">El árbitro da inicio al partido en el ${esc(H.std.name)}...</div></div>`;
  const shown=[0,0];
  const tick=(min,txt,cls)=>{const t=$('#mtick'); const d=document.createElement('div'); d.innerHTML=`<b>${min}'</b><span class="${cls||''}">${txt}</span>`; t.prepend(d);};
  const upd=()=>{ const st=match.st, tot=st.poss[0]+st.poss[1]||1; const p0=Math.round(st.poss[0]/tot*100);
    const pe=$('#mposs'); if(pe){pe.children[0].style.width=p0+'%'; pe.children[1].style.width=(100-p0)+'%';}
    const s=$('#mstat'); if(s) s.textContent=`Posesión ${p0}% - ${100-p0}% · Tiros ${st.shots[0]}-${st.shots[1]} · Al arco ${st.ont[0]}-${st.ont[1]}`; };
  MV=new BM.M.View(match,el.querySelector('canvas'),{
    onMinute:min=>{ const mm=$('#mmin'); if(mm) mm.textContent=(min>90?'90+'+(min-90):min)+"'"; upd(); },
    onEvent:e=>{
      if(e.type==='shot'&&e.out==='goal'){ shown[e.team]++; $('#msc').textContent=shown[0]+' - '+shown[1]; const sc=$('#msc'); sc.classList.remove('flash'); void sc.offsetWidth; sc.classList.add('flash'); if(e.team===us||match.sides[0].club.fans>=5) BM.SFX.roar(); else BM.SFX.ooh(); }
      else if(e.type==='shot'&&(e.out==='save'||e.out==='post')) BM.SFX.ooh();
      const t=BM.M.comment(e); if(t) tick(e.min,(e.type==='shot'&&e.out==='goal'?'⚽ ':e.type==='yellow'?'🟨 ':e.type==='red'?'🟥 ':e.type==='injury'?'🚑 ':e.type==='sub'?'🔁 ':'')+esc(t),e.type==='shot'&&e.out==='goal'?'gold':'');
      if(e.type==='injury'&&e.team===us){ MV.paused=true; UI.toast('🚑 '+e.pl.p.name+' se lesionó. Hacé un cambio.'); UI.mSubs(e.pl); }
    },
    onHalf:()=>{ tick(45,'Final del primer tiempo.'); BM.SFX.whistle(2); const b=$('#bpause'); if(b)b.textContent='▶'; UI.halfTime(); },
    onEnd:()=>{ BM.SFX.whistle(3); BM.SFX.level(0.05,2); $('#msc').textContent=match.score[0]+' - '+match.score[1]; tick(match.minute,'¡Final del partido!'); upd(); setTimeout(()=>UI.fullTime(match,fx),700); },
  });
  MV.us=us; MV.match=match;
  BM.SFX.init(); BM.SFX.whistle(1); if(match.derby) BM.SFX.level(0.22);
};
UI.mSound=()=>{ const on=BM.SFX.toggle(); $('#bsnd').textContent=on?'🔊':'🔇'; };
UI.mPause=()=>{ if(!MV)return; MV.paused=!MV.paused; $('#bpause').textContent=MV.paused?'▶':'⏸'; };
UI.mSpeed=s=>{ if(!MV)return; MV.speed=s; document.querySelectorAll('[data-sp]').forEach(b=>b.classList.toggle('on',+b.dataset.sp===s)); };
UI.mMent=i=>{ if(!MV)return; MV.match.sides[MV.us].ment=i; MV.match.recalc(); document.querySelectorAll('[data-mt]').forEach(b=>b.classList.toggle('on',+b.dataset.mt===i)); UI.toast(['🛡️ Mentalidad defensiva','⚖️ Mentalidad equilibrada','⚔️ ¡Todos al ataque!'][i]); };
UI.mSkip=()=>{ if(!MV)return; UI.ask('¿Ir directo al resultado final?',()=>{ MV.skip(); });};
UI.halfTime=()=>{
  const m=MV.match, st=m.st;
  UI.modal(`<h2>Entretiempo</h2><div class="hero"><div class="tm">${G.crest(m.sides[0].club,44)}</div><div class="big">${m.score[0]} - ${m.score[1]}</div><div class="tm">${G.crest(m.sides[1].club,44)}</div></div>
   <p class="sm" style="text-align:center">Tiros ${st.shots[0]}-${st.shots[1]} · Al arco ${st.ont[0]}-${st.ont[1]} · Tarjetas ${st.cards[0]}-${st.cards[1]}</p>
   <div class="row wrap"><button class="btn" onclick="UI.mSubs()">🔁 Hacer cambios</button><span class="sp"></span><button class="btn pri xl" onclick="UI.secondHalf()">▶ Segundo tiempo</button></div>`);
};
UI.secondHalf=()=>{UI.close(); if(MV){MV.paused=false; const b=$('#bpause'); if(b)b.textContent='⏸';}};
UI.mSubs=(forceOut)=>{
  if(!MV) return; MV.paused=true; const b=$('#bpause'); if(b)b.textContent='▶';
  const m=MV.match, sd=m.sides[MV.us]; const u=sd.club; sel.subOut=forceOut||sel.subOut;
  const act=m.active(sd);
  UI.modal(`<h2>🔁 Cambios <span class="pill">${sd.subs}/5</span></h2>
   <div class="grid g2" style="margin-top:10px"><div class="plist"><h4>Sale</h4>${act.map(x=>`<div class="pr ${sel.subOut===x?'sel':''}" onclick="UI.subOut(${x.p.id})">${G.face(x.p,u,26)}<b style="flex:1">${esc(x.p.name)}</b><span class="pill">${x.pos}</span><span class="sm ${x.fit<60?'bad':'mu'}">${Math.round(x.fit)}%</span>${x.inj?'🚑':''}${x.y?'🟨':''}</div>`).join('')}</div>
   <div class="plist"><h4>Entra</h4>${sd.bench.map(bn=>`<div class="pr" onclick="UI.subIn(${bn.p.id})">${G.face(bn.p,u,26)}<b style="flex:1">${esc(bn.p.name)}</b><span class="pill">${bn.p.pos}</span>${sel.subOut?G.ovr(Math.round(E.slotRating(bn.p,sel.subOut.pos))):G.ovr(E.ovrI(bn.p))}</div>`).join('')||'<p class="mu">Sin suplentes.</p>'}</div></div>
   <div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn pri" onclick="UI.closeSubs()">Listo</button></div>`);
};
UI.subOut=id=>{const sd=MV.match.sides[MV.us]; sel.subOut=sd.on.find(x=>x.p.id===id&&!x.out); UI.mSubs(sel.subOut);};
UI.subIn=id=>{
  const m=MV.match, sd=m.sides[MV.us]; if(!sel.subOut){UI.toast('Primero elegí quién sale.');return;} if(sd.subs>=5){UI.toast('⚠️ Ya hiciste los 5 cambios.');return;}
  const bn=sd.bench.find(b=>b.p.id===id); const e=m.sub(sd,sel.subOut,bn); sel.subOut=null;
  if(e){ MV.syncEnts(false); const t=$('#mtick'); const d=document.createElement('div'); d.innerHTML=`<b>${m.minute}'</b>🔁 ${esc(BM.M.comment(e))}`; t.prepend(d); }
  UI.mSubs();
};
UI.closeSubs=()=>{ UI.close(); sel.subOut=null; if(MV&&!(MV.match.minute===45&&!MV._ht2)){ } if(MV){ if(MV.match.minute===45){ MV._ht2=true; } MV.paused=false; const b=$('#bpause'); if(b)b.textContent='⏸'; } };
UI.fullTime=(match,fx)=>{
  const S=E.get(); const us=MV?MV.us:0; const res=match.result();
  const sd=match.sides[us]; const u=sd.club; const mvp=match.mvp();
  const goals=match.events.filter(e=>e.type==='shot'&&e.out==='goal');
  const gf=match.score[us], ga=match.score[1-us]; const word=gf>ga?'¡VICTORIA!':gf<ga?'Derrota':'Empate';
  const players=sd.on.concat(sd.used).sort((a,b)=>b.rt-a.rt);
  UI.modal(`<h2 style="text-align:center" class="${gf>ga?'ok':gf<ga?'bad':''}">${word}</h2>
   <div class="hero"><div class="tm">${G.crest(match.sides[0].club,56)}<span>${esc(match.sides[0].club.name)}</span></div><div class="big">${match.score[0]} - ${match.score[1]}</div><div class="tm">${G.crest(match.sides[1].club,56)}<span>${esc(match.sides[1].club.name)}</span></div></div>
   <div class="sm" style="text-align:center">${goals.map(g=>`⚽ ${esc(g.sh.p.name)} ${g.min}'${g.pen?' (p)':''}`).join(' · ')||'Sin goles'}</div>
   <p class="sm mu" style="text-align:center">Posesión ${Math.round(match.st.poss[0]/(match.st.poss[0]+match.st.poss[1])*100)}% · Tiros ${match.st.shots[0]}-${match.st.shots[1]} · Al arco ${match.st.ont[0]}-${match.st.ont[1]}</p>
   ${mvp?`<div class="card hl" style="margin:10px 0"><div class="row">${G.face(mvp.p,E.club(mvp.p.club),48)}<div><span class="pill gold">⭐ FIGURA DEL PARTIDO</span><br><b>${esc(mvp.p.name)}</b> · nota ${mvp.rt.toFixed(1)}</div></div></div>`:''}
   <h4>Notas de tu equipo</h4><table class="tbl">${players.map(x=>`<tr><td>${esc(x.p.name)}</td><td>${x.pos}</td><td>${x.g?'⚽'.repeat(x.g):''}${x.as?' 🅰️':''}${x.y?' 🟨':''}${x.red?' 🟥':''}${x.inj?' 🚑':''}</td><td class="num"><b style="color:${G.ovrColor(x.rt*10)}">${x.rt.toFixed(1)}</b></td></tr>`).join('')}</table>
   <h4 style="margin-top:14px">🎙️ Conferencia de prensa</h4><div class="grid g3">${BM.X.PRESS.map(o=>`<button class="trn" data-press="${o.id}" onclick="UI.pressPick('${o.id}')"><span style="font-size:20px">${o.icon}</span><b class="sm">${o.text}</b><span class="sm mu">${o.eff}</span></button>`).join('')}</div>
   <button class="btn pri xl" style="width:100%;margin-top:12px" onclick="UI.afterMatch()">Continuar ▶</button>`);
  UI._pending={match,fx,res,gf,ga,press:null};
};
UI.afterMatch=()=>{
  const p=UI._pending; if(!p) return; UI._pending=null;
  if(p.press) BM.X.press(p.press,p.gf,p.ga);
  BM.SFX.stop();
  if(MV){MV.destroy(); MV=null;} $('#match').classList.add('hidden'); $('#match').innerHTML='';
  E.applyResult(p.fx,p.res); const fx=E.currentFixtures().map(x=>x); E.advanceRound(); UI.close(); route='home'; render(); showRoundResults(fx,p.fx);
};
UI.pressPick=id=>{ if(!UI._pending) return; UI._pending.press=id; document.querySelectorAll('[data-press]').forEach(b=>b.classList.toggle('on',b.dataset.press===id)); };
function showRoundResults(fx,mine){
  const S=E.get();
  UI.modal(`<h2>Resultados de la fecha ${S.round}</h2><div style="margin-top:10px">${resultsHtml(fx)}</div><h4 style="margin-top:14px">Tabla</h4>${tableHtml(E.table().slice(0,16),true)}<button class="btn pri" style="width:100%;margin-top:12px" onclick="UI.close()">OK</button>`);
}
UI.endSeason=()=>{ E.endSeason(); render(); UI.toast('📅 ¡Nueva temporada!'); };

window.addEventListener('load',UI.boot);
})();
