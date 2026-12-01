"use strict";
// ======================= DATOS BASE =======================
window.BM = window.BM || {};

BM.CLUBS = [
  // Cruceños primero (prioridad)
  {id:'BLO', name:'Blooming', short:'BLO', city:'Santa Cruz', alt:416, stadium:'Ramón Tahuichi Aguilera', cap:38000, c1:'#3ab4ff', c2:'#ffffff', c3:'#0a3d7a', rep:72, budget:1400000, fans:9, featured:true, nick:'La Academia'},
  {id:'ORI', name:'Oriente Petrolero', short:'ORI', city:'Santa Cruz', alt:416, stadium:'Ramón Tahuichi Aguilera', cap:38000, c1:'#0a8f3c', c2:'#ffffff', c3:'#064d22', rep:72, budget:1400000, fans:9, featured:true, nick:'El Refinero'},
  {id:'GUA', name:'Guabirá', short:'GUA', city:'Montero', alt:300, stadium:'Gilberto Parada', cap:13000, c1:'#d4202a', c2:'#ffffff', c3:'#7a0d12', rep:64, budget:650000, fans:5, nick:'El Azucarero'},
  {id:'BOL', name:'Bolívar', short:'BOL', city:'La Paz', alt:3640, stadium:'Hernando Siles', cap:42000, c1:'#5fc3f0', c2:'#ffffff', c3:'#11416b', rep:80, budget:2600000, fans:10, nick:'La Academia Paceña'},
  {id:'STR', name:'The Strongest', short:'STR', city:'La Paz', alt:3640, stadium:'Hernando Siles', cap:42000, c1:'#ffd200', c2:'#111111', c3:'#111111', rep:76, budget:1900000, fans:10, nick:'El Tigre'},
  {id:'ALW', name:'Always Ready', short:'ALW', city:'El Alto', alt:4090, stadium:'Municipal de Villa Ingenio', cap:22000, c1:'#e2231a', c2:'#ffffff', c3:'#ffffff', rep:74, budget:1300000, fans:6, nick:'La Banda Roja'},
  {id:'ABB', name:'ABB', short:'ABB', city:'El Alto', alt:4090, stadium:'Municipal de Villa Ingenio', cap:22000, c1:'#1b2a6b', c2:'#f2c200', c3:'#f2c200', rep:61, budget:500000, fans:3, nick:'La Academia del Alto'},
  {id:'AUR', name:'Aurora', short:'AUR', city:'Cochabamba', alt:2558, stadium:'Félix Capriles', cap:32000, c1:'#7fc7ff', c2:'#ffffff', c3:'#123c69', rep:65, budget:700000, fans:6, nick:'El Equipo del Pueblo'},
  {id:'UNV', name:'Universitario de Vinto', short:'UNV', city:'Cochabamba', alt:2558, stadium:'Félix Capriles', cap:32000, c1:'#ffffff', c2:'#c8102e', c3:'#c8102e', rep:62, budget:500000, fans:3, nick:'La U de Vinto'},
  {id:'RPO', name:'Real Potosí', short:'RPO', city:'Potosí', alt:4090, stadium:'Víctor Agustín Ugarte', cap:32105, c1:'#6a1b9a', c2:'#ffffff', c3:'#ffffff', rep:66, budget:650000, fans:5, nick:'El Lila'},
  {id:'NAC', name:'Nacional Potosí', short:'NAC', city:'Potosí', alt:4090, stadium:'Víctor Agustín Ugarte', cap:32105, c1:'#ffffff', c2:'#1a237e', c3:'#1a237e', rep:65, budget:650000, fans:5, nick:'La Banda'},
  {id:'IND', name:'Independiente Petrolero', short:'IND', city:'Sucre', alt:2810, stadium:'Olímpico Patria', cap:30700, c1:'#0b6b3a', c2:'#ffffff', c3:'#ffffff', rep:64, budget:600000, fans:4, nick:'El Albiverde'},
  {id:'ROR', name:'Real Oruro', short:'ROR', city:'Oruro', alt:3735, stadium:'Jesús Bermúdez', cap:33000, c1:'#1e88e5', c2:'#ffffff', c3:'#0d2f5c', rep:62, budget:520000, fans:3, nick:'El Real'},
  {id:'GVS', name:'GV San José', short:'GVS', city:'Oruro', alt:3735, stadium:'Jesús Bermúdez', cap:33000, c1:'#0d47a1', c2:'#ffffff', c3:'#ffffff', rep:61, budget:500000, fans:4, nick:'El Santo'},
  {id:'TOM', name:'Real Tomayapo', short:'TOM', city:'Tarija', alt:1854, stadium:'IV Centenario', cap:15000, c1:'#c62828', c2:'#ffd54f', c3:'#ffd54f', rep:61, budget:480000, fans:3, nick:'El Tomayapo'},
  {id:'SAB', name:'San Antonio Bulo Bulo', short:'SAB', city:'Entre Ríos', alt:250, stadium:'Carlos Villegas', cap:17000, c1:'#2e7d32', c2:'#fff176', c3:'#fff176', rep:62, budget:500000, fans:2, nick:'El Santo del Trópico'},
];

// Equipos que pueden ascender (cuando alguien desciende)
BM.PROMO_POOL = [
  {id:'WIL', name:'Wilstermann', short:'WIL', city:'Cochabamba', alt:2558, stadium:'Félix Capriles', cap:32000, c1:'#c8102e', c2:'#ffffff', c3:'#7a0a1c', rep:63, budget:600000, fans:6, nick:'El Aviador'},
  {id:'RSC', name:'Real Santa Cruz', short:'RSC', city:'Santa Cruz', alt:416, stadium:'Juan Carlos Durán', cap:8000, c1:'#f57c00', c2:'#ffffff', c3:'#ffffff', rep:58, budget:380000, fans:3, nick:'El Albo'},
  {id:'RPA', name:'Royal Pari', short:'RPA', city:'Santa Cruz', alt:416, stadium:'Ramón Tahuichi Aguilera', cap:38000, c1:'#1565c0', c2:'#ffeb3b', c3:'#ffeb3b', rep:58, budget:400000, fans:2, nick:'El Inmobiliario'},
  {id:'DES', name:'Destroyers', short:'DES', city:'Santa Cruz', alt:416, stadium:'Ramón Tahuichi Aguilera', cap:38000, c1:'#0d47a1', c2:'#ffffff', c3:'#ffffff', rep:57, budget:350000, fans:2, nick:'El Equipo Canario'},
  {id:'PAL', name:'Atlético Palmaflor', short:'PAL', city:'Quillacollo', alt:2550, stadium:'Bicentenario de Villa Tunari', cap:25000, c1:'#2e7d32', c2:'#ffffff', c3:'#ffffff', rep:58, budget:380000, fans:2, nick:'El Ave'},
  {id:'PET', name:'Petrolero de Yacuiba', short:'PET', city:'Yacuiba', alt:640, stadium:'Federico Ruiz', cap:12000, c1:'#1b5e20', c2:'#ffd600', c3:'#ffd600', rep:56, budget:320000, fans:2, nick:'El Petro'},
];

BM.NAMES = {
  BOL:{first:['Juan','Carlos','Luis','Diego','José','Miguel','Marcelo','Jhonny','Henry','Rodrigo','Ronald','Jaime','Pablo','Moisés','Erwin','Ramiro','Fernando','Daniel','Gabriel','Leonardo','Mauricio','Jhasmani','Boris','Cristian','Óscar','Héctor','Saúl','Rubén','Wilson','Jairo','Brandon','Kevin','Joel','Jesús','Fabián','Sergio','Iván','Álvaro','Mateo','Thiago','Santiago','Adrián','Gustavo','Franz','Alan','Robson','Erick','Yomar','Limberg','Gilbert','Dorian','Junior','Lucas','Bruno','Nicolás','Samuel','Matías','Emiliano','Ángel','Jhon'],
       last:['Mendoza','Vaca','Suárez','Rojas','Justiniano','Áñez','Saucedo','Rivero','Gutiérrez','Flores','Quispe','Mamani','Condori','Fernández','Arce','Moreno','Paz','Chávez','Salvatierra','Vargas','Cuéllar','Melgar','Roca','Egüez','Hurtado','Ribera','Montaño','Ortiz','Torrico','Villarroel','Peredo','Céspedes','Méndez','Zabala','Terrazas','Coimbra','Banegas','Pinto','Antelo','Durán','Rocha','Aguilera','Moyano','Lijerón','Sejas','Camacho','Nogales','Ayala','Medina','Castro','Ramallo','Arano','Bejarano','Viveros','Tórrez','Barba','Parada','Toledo','Balcázar','Romero']},
  ARG:{first:['Facundo','Lautaro','Gonzalo','Franco','Ezequiel','Nahuel','Agustín','Tomás','Federico','Maximiliano'],last:['González','Rodríguez','Gómez','Fernández','López','Díaz','Martínez','Pérez','Sosa','Benítez']},
  BRA:{first:['Rafael','Thiago','Lucas','Gabriel','Vinícius','Matheus','Felipe','Caio','Wellington','Everton'],last:['Silva','Santos','Oliveira','Souza','Lima','Pereira','Costa','Almeida','Ferreira','Araújo']},
  COL:{first:['Jhon','Andrés','Yeison','Brayan','Duván','Wilmar','Edwin','Cristian'],last:['Mosquera','Valencia','Murillo','Palacios','Córdoba','Rentería','Asprilla','Mina']},
  PAR:{first:['Derlis','Óscar','Blas','Celso','Hernán'],last:['Benítez','Cáceres','Riveros','Villalba','Giménez']},
  VEN:{first:['Yohandry','Josef','Jhon','Darwin'],last:['Rondón','Machís','Herrera','Murillo']},
};
BM.FLAGS = {BOL:'🇧🇴',ARG:'🇦🇷',BRA:'🇧🇷',COL:'🇨🇴',PAR:'🇵🇾',VEN:'🇻🇪'};

BM.POS = ['POR','LD','DFC','LI','MCD','MC','MCO','ED','EI','DC'];
BM.POS_GROUP = {POR:'POR',LD:'DEF',DFC:'DEF',LI:'DEF',MCD:'MED',MC:'MED',MCO:'MED',ED:'DEL',EI:'DEL',DC:'DEL'};
BM.ATTRS = ['rit','fis','pas','reg','tir','def','men','por'];
BM.ATTR_NAMES = {rit:'Ritmo',fis:'Físico',pas:'Pase',reg:'Regate',tir:'Tiro',def:'Defensa',men:'Mental',por:'Arquero'};
BM.POS_W = {
  POR:{por:.72,men:.14,fis:.09,pas:.05},
  DFC:{def:.45,fis:.25,men:.15,pas:.1,rit:.05},
  LD:{def:.32,rit:.28,pas:.15,fis:.15,men:.1},
  LI:{def:.32,rit:.28,pas:.15,fis:.15,men:.1},
  MCD:{def:.32,pas:.28,men:.2,fis:.2},
  MC:{pas:.35,men:.22,reg:.15,def:.1,fis:.18},
  MCO:{pas:.3,reg:.3,tir:.2,men:.2},
  ED:{rit:.35,reg:.3,pas:.15,tir:.2},
  EI:{rit:.35,reg:.3,pas:.15,tir:.2},
  DC:{tir:.45,fis:.15,rit:.15,reg:.1,men:.15},
};

// x: 0 (arco propio) -> 1 (arco rival); y: 0 (izq) -> 1 (der)
BM.FORMATIONS = {
  '4-4-2':  [['POR',.05,.5],['LD',.24,.86],['DFC',.2,.62],['DFC',.2,.38],['LI',.24,.14],['ED',.5,.86],['MC',.45,.6],['MC',.45,.4],['EI',.5,.14],['DC',.72,.6],['DC',.72,.4]],
  '4-3-3':  [['POR',.05,.5],['LD',.24,.86],['DFC',.2,.62],['DFC',.2,.38],['LI',.24,.14],['MCD',.38,.5],['MC',.48,.7],['MC',.48,.3],['ED',.7,.84],['DC',.76,.5],['EI',.7,.16]],
  '4-2-3-1':[['POR',.05,.5],['LD',.24,.86],['DFC',.2,.62],['DFC',.2,.38],['LI',.24,.14],['MCD',.38,.62],['MCD',.38,.38],['ED',.6,.84],['MCO',.58,.5],['EI',.6,.16],['DC',.78,.5]],
  '4-1-4-1':[['POR',.05,.5],['LD',.24,.86],['DFC',.2,.62],['DFC',.2,.38],['LI',.24,.14],['MCD',.34,.5],['ED',.55,.86],['MC',.5,.62],['MC',.5,.38],['EI',.55,.14],['DC',.76,.5]],
  '3-5-2':  [['POR',.05,.5],['DFC',.2,.72],['DFC',.18,.5],['DFC',.2,.28],['ED',.5,.9],['MC',.46,.66],['MCD',.38,.5],['MC',.46,.34],['EI',.5,.1],['DC',.74,.6],['DC',.74,.4]],
  '5-3-2':  [['POR',.05,.5],['LD',.3,.9],['DFC',.2,.7],['DFC',.18,.5],['DFC',.2,.3],['LI',.3,.1],['MC',.46,.7],['MCD',.42,.5],['MC',.46,.3],['DC',.72,.6],['DC',.72,.4]],
};

// Categorías inferiores (edad máxima de cada categoría)
BM.YOUTH_CATS = [
  {id:'S23',name:'Sub-23',max:23,min:22},
  {id:'S21',name:'Sub-21',max:21,min:20},
  {id:'S19',name:'Sub-19',max:19,min:18},
  {id:'S17',name:'Sub-17',max:17,min:16},
  {id:'S15',name:'Sub-15',max:15,min:15},
  {id:'S14',name:'Sub-14',max:14,min:14},
  {id:'S13',name:'Sub-13',max:13,min:13},
  {id:'S12',name:'Sub-12',max:12,min:12},
  {id:'S11',name:'Sub-11',max:11,min:11},
  {id:'S10',name:'Sub-10',max:10,min:7},
];

// Ciudad deportiva: nivel 0..5
BM.FACILITIES = [
  {id:'training', name:'Canchas de entrenamiento', icon:'🏟️', desc:'Mejora el desarrollo de todos los jugadores.', base:90000},
  {id:'gym', name:'Gimnasio', icon:'🏋️', desc:'Más físico y menos lesiones musculares.', base:60000},
  {id:'pool', name:'Piscina', icon:'🏊', desc:'Recuperación más rápida entre partidos.', base:70000},
  {id:'sauna', name:'Sauna y crioterapia', icon:'🧖', desc:'Recuperación y prevención de lesiones.', base:45000},
  {id:'medical', name:'Centro médico', icon:'🩺', desc:'Lesiones más cortas y menos frecuentes.', base:80000},
  {id:'residence', name:'Residencia juvenil', icon:'🏠', desc:'Los juveniles se desarrollan mucho más.', base:100000},
  {id:'analysis', name:'Centro de análisis y video', icon:'📊', desc:'Bonus táctico en los partidos.', base:65000},
  {id:'nutrition', name:'Nutrición', icon:'🥗', desc:'Mejor estado físico en la temporada.', base:35000},
  {id:'psych', name:'Psicología deportiva', icon:'🧠', desc:'Moral más estable, rinde mejor en clásicos.', base:35000},
];

BM.DEPARTMENTS = [
  {id:'scouting', name:'Ojeo (Scouting)', icon:'🔭', desc:'Mejores jugadores en el mercado y datos más precisos.', cost:6000},
  {id:'recruit', name:'Captación (Escuelita)', icon:'🧒', desc:'Más inscritos y más talento en la escuelita.', cost:4000},
  {id:'marketing', name:'Marketing y sponsors', icon:'📣', desc:'Más ingresos por sponsors, merchandising y socios.', cost:7000},
  {id:'medicaldep', name:'Cuerpo médico', icon:'⛑️', desc:'Diagnóstico y recuperación de lesiones.', cost:5000},
  {id:'finance', name:'Finanzas', icon:'💼', desc:'Mejores contratos de TV y menos gastos.', cost:4000},
  {id:'press', name:'Prensa y comunicación', icon:'🎙️', desc:'Hinchada y reputación crecen más rápido.', cost:3000},
  {id:'sportsdir', name:'Dirección deportiva', icon:'🧭', desc:'Mejores negociaciones de compra y venta.', cost:8000},
];

BM.STADIUM_PARTS = [
  {id:'stands', name:'Ampliar tribunas', icon:'🏟️', desc:'+3.000 asientos por nivel', base:450000, weeks:8},
  {id:'vip', name:'Palcos VIP', icon:'🥂', desc:'Más ingresos por partido', base:250000, weeks:5},
  {id:'pitch', name:'Césped híbrido', icon:'🌱', desc:'Mejor juego de local', base:150000, weeks:3},
  {id:'lights', name:'Iluminación LED', icon:'💡', desc:'Partidos nocturnos y TV: más ingresos', base:180000, weeks:3},
  {id:'screen', name:'Pantalla gigante', icon:'📺', desc:'Mejor ambiente y publicidad', base:120000, weeks:2},
  {id:'shop', name:'Tienda oficial', icon:'🛍️', desc:'Más merchandising', base:90000, weeks:2},
];

BM.SCHOOL_SEDES = ['Sede Central','Plan 3000','Zona Norte','Montero','Warnes','La Guardia','Cotoca','Villa 1ro de Mayo','El Bajío','Pampa de la Isla'];

BM.EURO_CLUBS = [
  {name:'SC Atlântico', country:'Portugal', flag:'🇵🇹', tier:1},
  {name:'CD Costa Brava', country:'España', flag:'🇪🇸', tier:2},
  {name:'FC Lowlands', country:'Países Bajos', flag:'🇳🇱', tier:1},
  {name:'KV Flandes', country:'Bélgica', flag:'🇧🇪', tier:1},
  {name:'AC Riviera', country:'Italia', flag:'🇮🇹', tier:2},
  {name:'Olympique Côte', country:'Francia', flag:'🇫🇷', tier:2},
  {name:'FC Alpen', country:'Suiza', flag:'🇨🇭', tier:1},
  {name:'SV Nordsee', country:'Alemania', flag:'🇩🇪', tier:2},
  {name:'Dinamo Balcán', country:'Croacia', flag:'🇭🇷', tier:1},
  {name:'Sporting Douro', country:'Portugal', flag:'🇵🇹', tier:2},
  {name:'Real Cantábrico', country:'España', flag:'🇪🇸', tier:3},
  {name:'FC Danubio', country:'Austria', flag:'🇦🇹', tier:1},
  {name:'United Thames', country:'Inglaterra', flag:'🏴', tier:3},
];
