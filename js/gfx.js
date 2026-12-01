"use strict";
// ======================= GRÁFICOS (SVG) =======================
(function(){
const G = BM.G = {};
function hash(s){let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h);}
function lum(hex){const n=parseInt(hex.replace('#',''),16);const r=(n>>16)&255,g=(n>>8)&255,b=n&255;return (0.299*r+0.587*g+0.114*b)/255;}
G.lum=lum;
G.contrast=hex=>lum(hex)>0.6?'#0b1730':'#ffffff';

// Escudo genérico con colores del club (no es el escudo oficial)
G.crest=(c,size=40)=>{
  const id='cr'+c.id+size+Math.random().toString(36).slice(2,6); const st=hash(c.id)%5;
  const sh='M50 4 L94 15 L91 66 Q86 98 50 116 Q14 98 9 66 L6 15 Z';
  let pat='';
  if(st===0) pat=`<rect x="0" y="0" width="100" height="120" fill="${c.c1}"/><rect x="30" y="0" width="13" height="120" fill="${c.c2}"/><rect x="57" y="0" width="13" height="120" fill="${c.c2}"/>`;
  else if(st===1) pat=`<rect x="0" y="0" width="100" height="120" fill="${c.c1}"/><path d="M0 30 L100 90 L100 112 L0 52Z" fill="${c.c2}"/>`;
  else if(st===2) pat=`<rect x="0" y="0" width="50" height="120" fill="${c.c1}"/><rect x="50" y="0" width="50" height="120" fill="${c.c2}"/>`;
  else if(st===3) pat=`<rect x="0" y="0" width="100" height="120" fill="${c.c1}"/><rect x="0" y="44" width="100" height="26" fill="${c.c2}"/>`;
  else pat=`<rect x="0" y="0" width="100" height="120" fill="${c.c1}"/><circle cx="50" cy="60" r="30" fill="${c.c2}" opacity=".9"/>`;
  const txt=(c.short||c.name.slice(0,3)).toUpperCase();
  const tc=st===4||st===3?(c.c3&&c.c3!==c.c2?c.c3:G.contrast(c.c2)):G.contrast(c.c1);
  return `<svg width="${size}" height="${size*1.2}" viewBox="0 0 100 120" style="flex:0 0 auto;filter:drop-shadow(0 2px 3px #0008)"><defs><clipPath id="${id}"><path d="${sh}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
  <g clip-path="url(#${id})">${pat}<rect width="100" height="120" fill="url(#${id}g)"/></g>
  <path d="${sh}" fill="none" stroke="${c.c3||'#fff'}" stroke-width="5"/><path d="${sh}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" transform="translate(5 6) scale(.9)"/>
  <text x="50" y="${st===3?64:68}" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="${txt.length>3?22:28}" fill="${tc}" stroke="${tc==='#ffffff'?'#0006':'#fff6'}" stroke-width="1">${txt}</text></svg>`;
};

// Avatar del jugador (procedural)
G.face=(p,club,size=48)=>{
  const f=p.face||{skin:'#c68b5a',hair:0,hc:'#1b1b1b'}; const c1=club?club.c1:'#3ab4ff', c2=club?club.c2:'#fff';
  const id='av'+p.id+'_'+size;
  const young=p.age<15; const hy=young?2:0;
  const hairs=[
    `<path d="M30 40 Q30 18 50 17 Q71 18 70 40 Q66 28 50 27 Q34 28 30 40Z" fill="${f.hc}"/>`,
    `<path d="M31 38 Q32 20 50 20 Q68 20 69 38 Q62 30 50 30 Q38 30 31 38Z" fill="${f.hc}" opacity=".85"/>`,
    `<g fill="${f.hc}"><circle cx="36" cy="27" r="8"/><circle cx="46" cy="21" r="9"/><circle cx="57" cy="22" r="9"/><circle cx="66" cy="29" r="7"/><circle cx="31" cy="36" r="5"/><circle cx="69" cy="37" r="5"/></g>`,
    `<path d="M28 50 Q25 16 50 16 Q76 16 72 50 Q70 32 62 28 Q50 34 38 28 Q30 34 28 50Z" fill="${f.hc}"/>`,
    `<path d="M42 30 Q44 12 50 12 Q56 12 58 30Z" fill="${f.hc}"/><path d="M32 38 Q34 26 42 24 L42 30Z M68 38 Q66 26 58 24 L58 30Z" fill="${f.hc}" opacity=".5"/>`,
    ``,
  ];
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" style="flex:0 0 auto;border-radius:50%"><defs><radialGradient id="${id}" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="${c1}" stop-opacity=".55"/><stop offset="1" stop-color="#0a1428"/></radialGradient></defs>
  <circle cx="50" cy="50" r="50" fill="url(#${id})"/>
  <path d="M8 102 Q12 76 34 70 L50 80 L66 70 Q88 76 92 102Z" fill="${c1}"/><path d="M34 70 L50 80 L66 70 L62 68 L50 75 L38 68Z" fill="${c2}"/>
  <rect x="43" y="58" width="14" height="14" rx="5" fill="${f.skin}"/><rect x="43" y="62" width="14" height="5" fill="#000" opacity=".12"/>
  <ellipse cx="30" cy="${46+hy}" rx="4" ry="6" fill="${f.skin}"/><ellipse cx="70" cy="${46+hy}" rx="4" ry="6" fill="${f.skin}"/>
  <ellipse cx="50" cy="${43+hy}" rx="${young?18:19}" ry="${young?20:23}" fill="${f.skin}"/>
  ${f.beard&&!young?`<path d="M32 48 Q34 68 50 68 Q66 68 68 48 Q64 60 50 61 Q36 60 32 48Z" fill="${f.hc}" opacity=".75"/>`:''}
  <ellipse cx="42" cy="${43+hy}" rx="2.6" ry="2.8" fill="#1a1a1a"/><ellipse cx="58" cy="${43+hy}" rx="2.6" ry="2.8" fill="#1a1a1a"/>
  <circle cx="42.8" cy="${42.2+hy}" r=".9" fill="#fff"/><circle cx="58.8" cy="${42.2+hy}" r=".9" fill="#fff"/>
  <path d="M37 ${37+hy} L46 ${36+hy} M54 ${36+hy} L63 ${37+hy}" stroke="${f.hc}" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M50 ${45+hy} Q48 ${51+hy} 50 ${52+hy}" stroke="#0003" stroke-width="2" fill="none"/>
  <path d="M44 ${57+hy} Q50 ${60+hy} 56 ${57+hy}" stroke="#7a3b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  ${hairs[f.hair%hairs.length]}
  </svg>`;
};

G.ovrColor=o=>o>=80?'#34d399':o>=72?'#a3e635':o>=65?'#facc15':o>=55?'#fb923c':'#f87171';
G.ovr=o=>`<span class="ovr" style="background:${G.ovrColor(o)}">${o}</span>`;
G.stars=n=>{n=Math.max(0.5,Math.min(5,n));let s='';for(let i=1;i<=5;i++)s+=i<=n?'★':(i-0.5<=n?'⯪':'☆');return `<span class="stars">${s}</span>`;};

// Estadio ilustrado: crece con las mejoras
G.stadium=(c,w=640)=>{
  const s=c.std, own=s.owned, tiers=1+Math.min(3,Math.floor((s.stands||0)/2))+(own?1:0)+(c.cap>30000?1:0);
  const c1=c.c1, c2=c.c2;
  let st='';
  for(let i=tiers-1;i>=0;i--){
    const rx=210+i*34, ry=82+i*20, y=200-i*6;
    st+=`<ellipse cx="320" cy="${y}" rx="${rx}" ry="${ry}" fill="${i%2?'#1d2b4a':'#24365c'}" stroke="#0b1428" stroke-width="2"/>`;
    // butacas de colores
    st+=`<ellipse cx="320" cy="${y}" rx="${rx-8}" ry="${ry-6}" fill="none" stroke="${i%2?c1:c2}" stroke-opacity=".45" stroke-width="10" stroke-dasharray="3 3"/>`;
  }
  const roof=own?`<path d="M60 150 Q320 -10 580 150 L560 158 Q320 20 80 158Z" fill="${c1}" opacity=".85"/><path d="M80 158 Q320 20 560 158" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`:'';
  const vip=(s.vip||0)>0?`<rect x="250" y="${118-tiers*6}" width="140" height="12" rx="3" fill="#0d1b33" stroke="${c1}"/>${Array.from({length:Math.min(10,2+s.vip*2)},(_,i)=>`<rect x="${256+i*13}" y="${120-tiers*6}" width="9" height="7" fill="#ffd66b" opacity=".85"/>`).join('')}`:'';
  const lights=(s.lights||0)>0?[[70,60],[570,60],[110,300],[530,300]].map(([x,y])=>`<line x1="${x}" y1="${y}" x2="${x}" y2="${y+70}" stroke="#8a9bbd" stroke-width="4"/><rect x="${x-16}" y="${y-10}" width="32" height="14" rx="2" fill="#fff8d6"/><ellipse cx="${x}" cy="${y-3}" rx="60" ry="22" fill="#fff6c8" opacity=".12"/>`).join(''):'';
  const screen=(s.screen||0)>0?`<rect x="285" y="${280+tiers*4}" width="70" height="30" rx="3" fill="#000" stroke="#555"/><rect x="289" y="${284+tiers*4}" width="62" height="22" fill="${c1}" opacity=".8"/><text x="320" y="${299+tiers*4}" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui">GOL</text>`:'';
  const shop=(s.shop||0)>0?`<rect x="20" y="300" width="70" height="36" rx="4" fill="#1a2a4c" stroke="${c1}"/><text x="55" y="323" text-anchor="middle" font-size="11" fill="#fff" font-family="system-ui">🛍 TIENDA</text>`:'';
  const pitchC=(s.pitch||0)>0?'#3fb54e':'#3a9b47';
  return `<svg class="stad" viewBox="0 0 640 360" width="100%" style="max-width:${w}px">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1f44"/><stop offset="1" stop-color="#050b16"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#sky)"/>
  ${Array.from({length:40},(_,i)=>`<circle cx="${(i*97)%640}" cy="${(i*37)%90}" r="${i%3?0.8:1.4}" fill="#fff" opacity=".5"/>`).join('')}
  ${lights}${st}${roof}
  <ellipse cx="320" cy="205" rx="180" ry="66" fill="${pitchC}"/>
  ${Array.from({length:8},(_,i)=>`<path d="M${140+i*45} 205 m0 0" />`).join('')}
  <ellipse cx="320" cy="205" rx="168" ry="58" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
  <line x1="320" y1="147" x2="320" y2="263" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
  <ellipse cx="320" cy="205" rx="26" ry="10" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
  ${vip}${screen}${shop}
  <text x="320" y="350" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="18" fill="#fff" opacity=".9">${BM.U.esc(s.name).toUpperCase()}</text>
  </svg>`;
};
})();
