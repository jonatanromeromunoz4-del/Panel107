'use strict';

/* ─── Default data ───────────────────────────────── */
const DEFAULT_DATA = {
  empresas: ['AiFink Lab SL', 'Inmensia', 'Capital4Trade', 'SL Propia', 'Personal', 'Holding'],
  personas: ['Jonatan', 'Ernesto', 'Equipo', 'Externo'],
  estrategias: [
    { id: 'e1', nombre: 'Estrat. 1', empresa: 'AiFink Lab SL', responsable: 'Jonatan', estado: 'Descartado', fecha: '2026-06-10', detalle: '' },
    { id: 'e2', nombre: 'Estrat. 2', empresa: 'Inmensia',      responsable: 'Ernesto', estado: 'Descartado', fecha: '2026-06-10', detalle: '' },
    { id: 'e3', nombre: 'Estrat. 3', empresa: '',              responsable: '',        estado: '',           fecha: '',           detalle: '' },
  ],
  proyectos: [
    { id: 'p1', estrategia: 'e1', nombre: 'Proyecto 1',          empresa: 'AiFink Lab SL', responsable: 'Jonatan', fechaInicio: '2026-01-30', fechaFin: '2026-02-13', descripcion: 'Adquisición de participaciones en gestorías de fincas', estado: 'Planificación', prioridad: 'Alta' },
    { id: 'p2', estrategia: 'e1', nombre: 'Proyecto 2',          empresa: 'AiFink Lab SL', responsable: 'Ernesto', fechaInicio: '2026-01-30', fechaFin: '2026-09-10', descripcion: 'Financiación logística para exportadores', estado: 'En Pausa', prioridad: 'Media' },
    { id: 'p3', estrategia: 'e1', nombre: 'Proyecto 3',          empresa: 'AiFink Lab SL', responsable: 'Jonatan', fechaInicio: '2026-01-30', fechaFin: '2026-09-11', descripcion: 'Optimización fiscal vía SL unipersonal + dividendos', estado: 'En Pausa', prioridad: 'Alta' },
    { id: 'p4', estrategia: 'e2', nombre: 'Proyecto 4 Inmensia', empresa: 'Inmensia',      responsable: 'Jonatan', fechaInicio: '2026-03-15', fechaFin: '2026-07-25', descripcion: 'Canal de educación financiera en español', estado: 'En Curso', prioridad: 'Media' },
  ],
  tareas: [
    { id: 't1', proyecto: 'p3', nombre: 'Tarea 1', asignada: 'Externo', fechaInicio: '2026-06-10', fechaFin: '2027-01-01', estado: 'Cerrado',       prioridad: 'Alta',  comentarios: 'Hacer seguimiento' },
    { id: 't2', proyecto: 'p1', nombre: 'Tarea 2', asignada: 'Equipo',  fechaInicio: '2026-05-13', fechaFin: '2026-05-13', estado: 'En Curso',      prioridad: 'Alta',  comentarios: 'Volcar datos' },
    { id: 't3', proyecto: 'p3', nombre: 'Tarea 3', asignada: 'Ernesto', fechaInicio: '2026-01-30', fechaFin: '2026-09-21', estado: 'En Curso',      prioridad: 'Media', comentarios: 'Esperar respuesta' },
    { id: 't4', proyecto: 'p4', nombre: 'Tarea 7', asignada: 'Externo', fechaInicio: '2026-02-23', fechaFin: '2026-08-15', estado: 'Planificación', prioridad: 'Media', comentarios: '' },
  ],
};

/* ─── State ──────────────────────────────────────── */
let data = JSON.parse(JSON.stringify(DEFAULT_DATA));
let expanded = {};
let currentTab = 'dashboard';
let modalMeta = {};
let chartProyectos = null;
let chartTareas    = null;
let chartEmpresas  = null;

/* ─── Firebase ───────────────────────────────────── */
const FIREBASE_CONFIG = {
  // ⚠️  RELLENA ESTOS VALORES con los de tu proyecto Firebase
  // Crea un proyecto en https://console.firebase.google.com
  // → Realtime Database → Crear → modo de prueba
  // → Configuración del proyecto → Tu aplicación web → Copiar config
  apiKey:            "AIzaSyCdcl1rxrFsKHtXis92fGAcNh_Tcbqwqic",
  authDomain:        "moore-market-e1476.firebaseapp.com",
  databaseURL:       "https://moore-market-e1476-default-rtdb.europe-west1.firebasedatabase.app",
  projectId:         "moore-market-e1476",
  storageBucket:     "moore-market-e1476.firebasestorage.app",
  messagingSenderId: "809848515211",
  appId:             "1:809848515211:web:2d702f4ca8aff55523028e",
};

let fbDB = null;
let fbRef = null;
let fbConnected = false;
let dataFirebaseLoaded = false; // true solo cuando Firebase tiene datos reales

// initFirebase definida en el addon Firebase Compat (más abajo)
// Esta función es un placeholder que será sobreescrita
function initFirebase() {
  console.log('initFirebase placeholder - el addon lo sobreescribirá');
}

const STORAGE_KEY = 'holding-tracker-v2';

/* ─── Persistence ────────────────────────────────── */
function loadData() {
  // Firebase cargará los datos vía onValue; localStorage como fallback
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw && !fbConnected) {
      data = JSON.parse(raw);
    } else if (!fbConnected) {
      // Seed data preloaded
      const seed = {"empresas":["Moretamar Inversiones","Grupo Moore 2019","Grupo Moore Market","Yumgu International Group","Serfisan","Serfisit","Aifink Lab","Moore Capital Partners","Inmensia Gestion","VGL Investments"],"personas":["Equipo","Mariano","Victor","Jonatan","Albert","Adrian","Mar","Arthur","Juan Carlos","Mario"],"estrategias":[{"id":"_62y8jjt","nombre":"DESARROLLO DE NEGOCIO (Moore Capital Partners)","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_etf3199","nombre":"DESARROLLO DE NEGOCIO (Grupo Moore Market)","empresa":"Grupo Moore Market","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_ly30g5m","nombre":"DESARROLLO DE NEGOCIO (Yumgu Internacional Group)","empresa":"Yumgu International Group","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_x8ykogy","nombre":"DESARROLLO DE NEGOCIO (Serfisan)","empresa":"Serfisan","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_ihdymq0","nombre":"DESARROLLO DE NEGOCIO (Serfisit)","empresa":"Serfisit","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_2g5md3i","nombre":"DESARROLLO DE NEGOCIO (Aifink)","empresa":"Aifink Lab","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_v1rks3c","nombre":"DESARROLLO DE NEGOCIO (Inmensia Gestión)","empresa":"Inmensia Gestion","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""},{"id":"_bi8czkn","nombre":"DESARROLLO DE NEGOCIO (VGL Investments)","empresa":"VGL Investments","responsable":"Mariano","estado":"En Curso","fecha":"2026-06-18","detalle":""}],"proyectos":[{"id":"_t29uscs","nombre":"MIRAZUR","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_075n6vi","nombre":"Rock Museum","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Baja","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_3bfqt1s","nombre":"Activo Santa Maria","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Media","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_kmqnk1i","nombre":"Pisos Venta Juanjo","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Media","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""},{"id":"_atlb3ad","nombre":"Adequita (Josep Adsera)","estrategia":"_62y8jjt","empresa":"Moore Capital Partners","responsable":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","descripcion":""}],"driveLinks":{"Inmensia Gestion":"https://drive.google.com/drive/folders/14OP9w6qSek27sBthbX8rm9CIqC61evbn","Grupo Moore Market":"https://drive.google.com/drive/folders/1cFCO9tejfbxhU7pxrKVhGW75fuc4PveN"},"tareas":[{"id":"_3r1ubzg","nombre":"Proyecto Eficiencia","proyecto":"_atlb3ad","asignada":"Jonatan","estado":"Cerrado","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","comentarios":"Eficiencia constante. Configurar Claude conjunto grupo Moore Market"},{"id":"_h6nvx4q","nombre":"LBO 40M ADEQUITA","proyecto":"_atlb3ad","asignada":"Mariano","estado":"En Curso","prioridad":"Alta","fechaInicio":"2026-06-18","fechaFin":"2026-12-31","comentarios":""}]};
      data = seed;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
    }
  } catch(e) {}
}

/* saveData definida en el addon de Firebase Compat */

/* ─── Utils ──────────────────────────────────────── */
function uid() { return '_' + Math.random().toString(36).slice(2,9); }

function esc(s) {
  return String(s||'')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ─── Identidad visual por empresa ──────────────────
   Cada empresa del grupo aporta su color de marca a
   las etiquetas donde aparece, para que el panel se
   sienta como un mosaico del holding y no un tono único. */
const EMPRESA_BRAND = {
  'aifink':        { c: '#9D2FD6', d: '#5B21B6' },  // AiFink — violeta/magenta vivo de su propia app
  'inmensia':      { c: '#E4576F', d: '#A83450' },  // Inmensia — coral
  'capital4trade': { c: '#1A3A8C', d: '#0A1D4E' },  // Capital4Trade — navy
  'c4t':           { c: '#1A3A8C', d: '#0A1D4E' },
  'sl propia':     { c: '#B07A2E', d: '#7D5518' },  // SL propia — ámbar
  'personal':      { c: '#0096C7', d: '#075E80' },  // Personal / Otra Mirada — cian
  'otra mirada':   { c: '#0096C7', d: '#075E80' },
  'holding':       { c: '#4C45A5', d: '#3A3480' },  // Holding — morado base de la app
  'moore':         { c: '#2295D8', d: '#1A6FA6' },  // Moore Market — azul de su logo (la "M")
};
const EMPRESA_FALLBACK = [
  { c: '#6E9B4E', d: '#4C6E34' }, { c: '#C1598B', d: '#8A3D63' },
  { c: '#3E8E8B', d: '#2A6360' }, { c: '#B65C3C', d: '#834028' },
  { c: '#6F7FCE', d: '#4A57A0' }, { c: '#A08A2E', d: '#75641F' },
];
function empresaBrand(nombre) {
  if (!nombre) return null;
  const key = nombre.toLowerCase();
  for (const k in EMPRESA_BRAND) { if (key.includes(k)) return EMPRESA_BRAND[k]; }
  let h = 0;
  for (let i = 0; i < nombre.length; i++) h = (h * 31 + nombre.charCodeAt(i)) >>> 0;
  return EMPRESA_FALLBACK[h % EMPRESA_FALLBACK.length];
}
function empBadge(nombre) {
  if (!nombre) return '';
  const b = empresaBrand(nombre);
  const style = b ? ` style="background:${b.c}20;color:${b.d};border-color:${b.c}55;"` : '';
  return `<span class="bdg bdg-empresa"${style}>${esc(nombre)}</span>`;
}

function fmtDate(d) {
  if (!d) return '';
  try {
    return new Date(d+'T00:00:00').toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit',year:'2-digit'});
  } catch(e) { return d; }
}

function isVencido(fechaFin, estado) {
  if (!fechaFin || estado==='Cerrado' || estado==='Descartado') return false;
  return new Date(fechaFin+'T00:00:00') < new Date();
}

function statusClass(s) {
  return { 'En Curso':'s-en-curso','En Pausa':'s-en-pausa','Planificación':'s-planificacion','Cerrado':'s-cerrado','Descartado':'s-descartado' }[s] || '';
}

function calcAvance(proyId) {
  const ts = data.tareas.filter(t=>t.proyecto===proyId);
  if (!ts.length) return 0;
  return Math.round(ts.filter(t=>t.estado==='Cerrado').length / ts.length * 100);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2500);
}

/* ─── Empresa filter sync ────────────────────────── */
// Devuelve los usuarios como lista de nombres para usar en desplegables de responsable
function getUsuariosNombres() {
  const usuarios = data.usuarios || {};
  return Object.values(usuarios)
    .filter(u => u && u.email)
    .map(u => u.nombre && u.nombre.trim() ? u.nombre.trim() : u.email)
    .filter((v, i, a) => a.indexOf(v) === i) // sin duplicados
    .sort();
}

// Helper para optList con usuarios
function optListUsuarios(selected) {
  return getUsuariosNombres()
    .map(n => `<option value="${esc(n)}" ${selected===n?'selected':''}>${esc(n)}</option>`)
    .join('');
}

function syncEmpresaFilters() {
  ['filter-empresa-dash','filter-empresa','filt-e-empresa','filt-p-empresa'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">Todas las empresas</option>' +
      getUserEmpresas().map(e=>`<option value="${esc(e)}"${cur===e?' selected':''}>${esc(e)}</option>`).join('');
  });
  // sync persona filters — pestañas + dashboard
  ['filt-e-responsable','filt-p-responsable','filt-t-responsable','filter-resp-dash','okr-filter-resp'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = '<option value="">Todos los responsables</option>' +
      getUsuariosNombres().map(p=>`<option value="${esc(p)}"${cur===p?' selected':''}>${esc(p)}</option>`).join('');
  });
}

/* ─── Dashboard: KPI cards ───────────────────────── */
function renderKPI() {
  // Usar funciones filtradas por empresa del usuario
  const ps = getProyectosVisibles();
  const ts = getTareasVisibles();
  const emp = (document.getElementById('filter-empresa-dash')||{}).value||'';

  const filtPs = emp ? ps.filter(p=>p.empresa===emp) : ps;
  const filtTs = emp ? ts.filter(t=>{
    const p = ps.find(p=>p.id===t.proyecto);
    return p && p.empresa===emp;
  }) : ts;

  const activos   = filtPs.filter(p=>p.estado==='En Curso').length;
  const vencidos  = filtPs.filter(p=>isVencido(p.fechaFin,p.estado)).length;
  const tEnCurso  = filtTs.filter(t=>t.estado==='En Curso').length;
  const tVencidas = filtTs.filter(t=>isVencido(t.fechaFin,t.estado)).length;
  const estratAll = getEstrategiasVisibles().filter(e=>e.nombre&&e.estado!=='Descartado');
  const estratAct = emp ? estratAll.filter(e=>e.empresa===emp).length : estratAll.length;
  const avanceTotal = filtPs.length ? Math.round(filtPs.reduce((acc,p)=>acc+calcAvance(p.id),0)/filtPs.length) : 0;

  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card kpi-purple kpi-clickable" data-kpi-goto="estrategias" title="Ver estrategias">
      <div class="kpi-icon" style="background:var(--purple-l);color:var(--purple);"><i class="ti ti-target" aria-hidden="true"></i></div>
      <div class="kpi-label">Estrategias activas</div>
      <div class="kpi-val">${estratAct}</div>
      <div class="kpi-sub">${getEstrategiasVisibles().filter(e=>e.nombre).length} totales</div>
    </div>
    <div class="kpi-card kpi-green kpi-clickable" data-kpi-goto="proyectos" data-kpi-filter="En Curso" title="Ver proyectos en curso">
      <div class="kpi-icon" style="background:var(--green-l);color:var(--green);"><i class="ti ti-rocket" aria-hidden="true"></i></div>
      <div class="kpi-label">Proyectos activos</div>
      <div class="kpi-val">${activos}</div>
      <div class="kpi-sub">${vencidos>0?`<span class="kpi-warn">⚠ ${vencidos} vencidos</span>`:`de ${filtPs.length} total`}</div>
    </div>
    <div class="kpi-card kpi-orange kpi-clickable" data-kpi-goto="tareas" data-kpi-filter="En Curso" title="Ver tareas en curso">
      <div class="kpi-icon" style="background:var(--orange-l);color:var(--orange);"><i class="ti ti-checklist" aria-hidden="true"></i></div>
      <div class="kpi-label">Tareas en curso</div>
      <div class="kpi-val">${tEnCurso}</div>
      <div class="kpi-sub">${tVencidas>0?`<span class="kpi-warn">⚠ ${tVencidas} vencidas</span>`:`de ${filtTs.length} total`}</div>
    </div>
`;

  document.querySelectorAll('.kpi-clickable').forEach(card => {
    card.addEventListener('click', () => {
      const goto   = card.dataset.kpiGoto;
      const filter = card.dataset.kpiFilter || '';
      if (goto === 'estrategias') {
        switchTab('estrategia');
      } else {
        switchTab('tree');
        setTimeout(() => {
          const selEst = document.getElementById('filter-estado');
          if (selEst && filter) { selEst.value = filter; }
          renderTree();
        }, 50);
      }
    });
  });
}

/* ─── Dashboard: summary tables ─────────────────── */
function renderDashTables() {
  const emp  = (document.getElementById('filter-empresa-dash')||{}).value||'';
  const resp = (document.getElementById('filter-resp-dash')||{}).value||'';
  // Partir de los datos ya filtrados por empresas del usuario
  const allPs = getProyectosVisibles();
  const allTs = getTareasVisibles();
  const allEs = getEstrategiasVisibles().filter(e=>e.nombre);
  let ps  = emp ? allPs.filter(p=>p.empresa===emp) : allPs;
  let ts  = emp ? allTs.filter(t=>{ const p=allPs.find(p=>p.id===t.proyecto); return p&&p.empresa===emp; }) : allTs;
  let es  = emp ? allEs.filter(e=>e.empresa===emp) : allEs;
  if (resp) {
    ps = ps.filter(p => p.responsable === resp);
    ts = ts.filter(t => t.asignada === resp);
    es = es.filter(e => e.responsable === resp);
  }

  /* Estrategia */
  const eCurso  = es.filter(e=>e.estado&&e.estado!=='Descartado').length;
  const eDesc   = es.filter(e=>e.estado==='Descartado').length;
  const eVacias = es.filter(e=>!e.estado).length;
  document.getElementById('dash-estrategia-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>Activas</span><span class="sum-row-num c-teal">${eCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-blue"></span>Aprobadas</span><span class="sum-row-num c-blue">0</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-amber"></span>En revisión</span><span class="sum-row-num c-amber">${eVacias}</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado=""><span class="sum-row-label"><span class="sum-dot c-gray"></span>Por revisar</span><span class="sum-row-num c-gray">0</span></div>
      <div class="sum-row sum-clickable" data-goto="estrategia" data-estado="Descartado"><span class="sum-row-label"><span class="sum-dot c-red"></span>Descartadas</span><span class="sum-row-num c-red">${eDesc}</span></div>
      <div class="sum-total">${es.length} estrategias${emp?' en '+emp:' en total'} · ${eDesc} descartadas</div>
    </div>`;

  /* Proyectos */
  const pCurso = ps.filter(p=>p.estado==='En Curso').length;
  const pPausa = ps.filter(p=>p.estado==='En Pausa').length;
  const pPlan  = ps.filter(p=>p.estado==='Planificación').length;
  const pCerr  = ps.filter(p=>p.estado==='Cerrado').length;
  const pVenc  = ps.filter(p=>isVencido(p.fechaFin,p.estado)).length;
  document.getElementById('dash-proyectos-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>En Curso</span><span class="sum-row-num c-teal">${pCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="En Pausa"><span class="sum-row-label"><span class="sum-dot c-amber"></span>En Pausa</span><span class="sum-row-num c-amber">${pPausa}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="Planificación"><span class="sum-row-label"><span class="sum-dot c-blue"></span>Planificación</span><span class="sum-row-num c-blue">${pPlan}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="Cerrado"><span class="sum-row-label"><span class="sum-dot c-green"></span>Cerrado</span><span class="sum-row-num c-green">${pCerr}</span></div>
      <div class="sum-row sum-clickable" data-goto="proyectos" data-estado="__vencido__"><span class="sum-row-label"><span class="sum-dot c-red"></span>⚠ Vencidos</span><span class="sum-row-num c-red">${pVenc}</span></div>
      <div class="sum-total">${ps.length} proyectos en total</div>
    </div>`;

  /* Tareas */
  const tCurso = ts.filter(t=>t.estado==='En Curso').length;
  const tPausa = ts.filter(t=>t.estado==='En Pausa').length;
  const tPlan  = ts.filter(t=>t.estado==='Planificación').length;
  const tCerr  = ts.filter(t=>t.estado==='Cerrado').length;
  const tVenc  = ts.filter(t=>isVencido(t.fechaFin,t.estado)).length;
  document.getElementById('dash-tareas-table').innerHTML = `
    <div class="sum-list">
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="En Curso"><span class="sum-row-label"><span class="sum-dot c-teal"></span>En Curso</span><span class="sum-row-num c-teal">${tCurso}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="En Pausa"><span class="sum-row-label"><span class="sum-dot c-amber"></span>En Pausa</span><span class="sum-row-num c-amber">${tPausa}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="Planificación"><span class="sum-row-label"><span class="sum-dot c-blue"></span>Planificación</span><span class="sum-row-num c-blue">${tPlan}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="Cerrado"><span class="sum-row-label"><span class="sum-dot c-green"></span>Cerrado</span><span class="sum-row-num c-green">${tCerr}</span></div>
      <div class="sum-row sum-clickable" data-goto="tareas" data-estado="__vencido__"><span class="sum-row-label"><span class="sum-dot c-red"></span>⚠ Vencidas</span><span class="sum-row-num c-red">${tVenc}</span></div>
      <div class="sum-total">${ts.length} tareas en total</div>
    </div>`;

  /* Wire table cell clicks — navigate with filter pre-applied */
  document.querySelectorAll('.sum-clickable').forEach(cell => {
    cell.addEventListener('click', () => {
      const tab    = cell.dataset.goto;
      const estado = cell.dataset.estado || '';
      // Set the right filter selector for each tab
      if (tab === 'estrategia') {
        const sel = document.getElementById('filt-e-estado');
        if (sel) sel.value = estado;
      } else if (tab === 'proyectos') {
        const selE = document.getElementById('filt-p-estado');
        if (selE) selE.value = (estado === '__vencido__') ? '' : estado;
      } else if (tab === 'tareas') {
        const selE = document.getElementById('filt-t-estado');
        if (selE) selE.value = (estado === '__vencido__') ? '' : estado;
      }
      switchTab(tab);
    });
  });
}

/* ─── Dashboard: charts ──────────────────────────── */
const CHART_COLORS = {
  'En Curso':      '#A07EC8',   /* violeta suave — morado AiFink */
  'En Pausa':      '#D47AB0',   /* rosa/fucsia tenue */
  'Planificación': '#6BAED4',   /* azul suave */
  'Cerrado':       '#5BB8C0',   /* cyan/teal suave */
  'Descartado':    '#B0AABF',   /* gris lavanda */
};

function destroyChart(ref) { if (ref) { try { ref.destroy(); } catch(e){} } return null; }

function buildDonut(canvasId, counts) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const labels = Object.keys(counts).filter(k=>counts[k]>0);
  const values = labels.map(k=>counts[k]);
  const colors = labels.map(k=>CHART_COLORS[k]||'#aaa');
  const total  = values.reduce((a,b)=>a+b,0);

  return new Chart(canvas, {
    type: 'doughnut',
    data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor: '#fff', hoverOffset: 6 }] },
    options: {
      cutout: '68%',
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.label}: ${ctx.raw} (${total ? Math.round(ctx.raw/total*100) : 0}%)`
          }
        }
      }
    }
  });
}

function buildLegend(containerId, counts) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const labels = Object.keys(counts).filter(k=>counts[k]>0);
  const total  = labels.reduce((a,k)=>a+counts[k],0);
  el.innerHTML = labels.map(k=>`
    <span class="legend-item">
      <span class="legend-dot" style="background:${CHART_COLORS[k]||'#aaa'}"></span>
      ${esc(k)}: <strong>${counts[k]}</strong> (${total?Math.round(counts[k]/total*100):0}%)
    </span>`).join('');
}

function buildBarChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const empresas = data.empresas;
  const estados = ['En Curso', 'En Pausa', 'Planificación'];
  const stateColors = { 'En Curso': '#A07EC8', 'En Pausa': '#D47AB0', 'Planificación': '#6BAED4' };

  const datasets = estados.map(est => ({
    label: est,
    data: empresas.map(emp => data.proyectos.filter(p=>p.empresa===emp&&p.estado===est).length),
    backgroundColor: stateColors[est],
    borderRadius: 4,
    borderSkipped: false,
  }));

  const maxVal = Math.max(...empresas.map(emp => data.proyectos.filter(p=>p.empresa===emp&&estados.includes(p.estado)).length), 1);

  return new Chart(canvas, {
    type: 'bar',
    data: { labels: empresas, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'bottom', labels: { font:{size:11}, color:'#5C5B60', boxWidth:12, padding:12 } },
        tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}` } }
      },
      scales: {
        y: { beginAtZero: true, stacked: true, max: maxVal+1, ticks: { stepSize: 1, color: '#9B9A9E', font:{size:11} }, grid: { color: '#E2E0DA' } },
        x: { stacked: true, ticks: { color: '#5C5B60', font:{size:11} }, grid: { display: false } }
      }
    }
  });
}

function renderCharts() {
  const emp = (document.getElementById('filter-empresa-dash')||{}).value||'';
  const ps = emp ? data.proyectos.filter(p=>p.empresa===emp) : data.proyectos;
  const ts = data.tareas.filter(t=>{
    if (!emp) return true;
    const p = data.proyectos.find(p=>p.id===t.proyecto);
    return p && p.empresa===emp;
  });

  const pCounts = { 'En Curso':0,'En Pausa':0,'Planificación':0,'Cerrado':0 };
  ps.forEach(p=>{ if (pCounts[p.estado]!==undefined) pCounts[p.estado]++; });

  const tCounts = { 'En Curso':0,'En Pausa':0,'Planificación':0,'Cerrado':0 };
  ts.forEach(t=>{ if (tCounts[t.estado]!==undefined) tCounts[t.estado]++; });

  chartProyectos = destroyChart(chartProyectos);
  chartTareas    = destroyChart(chartTareas);
  chartEmpresas  = destroyChart(chartEmpresas);

  chartProyectos = buildDonut('chart-proyectos', pCounts);
  buildLegend('legend-proyectos', pCounts);

  chartTareas    = buildDonut('chart-tareas', tCounts);
  buildLegend('legend-tareas', tCounts);

  chartEmpresas  = buildBarChart('chart-empresas');
}

/* ─── Tree ───────────────────────────────────────── */
function getFilters() {
  return {
    emp: (document.getElementById('filter-empresa')||{}).value||'',
    est: (document.getElementById('filter-estado')||{}).value||'',
  };
}

function renderTree() {
  const root = document.getElementById('tree-root');
  if (!root) return;
  const { emp, est } = getFilters();
  let html = '';

  getEstrategiasVisibles().forEach(e => {
    if (!e.nombre) return;
    const proys = getProyectosVisibles().filter(p=>p.estrategia===e.id);
    const filtP = proys.filter(p=>(!emp||p.empresa===emp)&&(!est||p.estado===est));
    const eMatch = (!emp||e.empresa===emp)&&(!est||e.estado===est);
    if (!eMatch && !filtP.length) return;

    const eKey  = 'e_'+e.id;
    const eOpen = expanded[eKey]!==false;

    html += `<div class="tree-row strategy">
      <div class="row-header" data-toggle="${eKey}">
        <span class="row-toggle ${eOpen?'open':'closed'}"><i class="ti ti-chevron-down" aria-hidden="true"></i></span>
        <i class="ti ti-target row-icon" style="color:var(--purple)" aria-hidden="true"></i>
        <span class="row-name">${esc(e.nombre)}</span>
        <span class="row-meta">
          ${empBadge(e.empresa)}
          ${e.responsable?`<span class="bdg bdg-resp">${esc(e.responsable)}</span>`:''}
          ${e.estado?`<span class="bdg ${statusClass(e.estado)}">${esc(e.estado)}</span>`:''}
          <div class="row-actions">
            ${currentRole==='admin'?`<button class="row-act-btn" data-edit-e="${e.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-e="${e.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>`:''}
          </div>
        </span>
      </div>`;

    if (eOpen) {
      html += `<div class="tree-children">`;
      if (!filtP.length) html += `<div class="empty-sub">Sin proyectos vinculados a esta estrategia.</div>`;

      filtP.forEach(p => {
        const tareas  = data.tareas.filter(t=>t.proyecto===p.id);
        const filtT   = tareas.filter(t=>!est||t.estado===est);
        const pKey    = 'p_'+p.id;
        const pOpen   = expanded[pKey]!==false;
        const avance  = calcAvance(p.id);
        const venc    = isVencido(p.fechaFin,p.estado);

        html += `<div class="tree-row project">
          <div class="row-header" data-toggle="${pKey}">
            <span class="row-toggle ${pOpen?'open':'closed'}"><i class="ti ti-chevron-down" aria-hidden="true"></i></span>
            <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
            <span class="row-name">${esc(p.nombre)}</span>
            <span class="row-meta">
              ${empBadge(p.empresa)}
              ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
              ${p.prioridad?`<span class="bdg bdg-prio">${esc(p.prioridad)}</span>`:''}
              ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
              ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
              ${p.fechaFin?`<span class="bdg bdg-date">${fmtDate(p.fechaFin)}</span>`:''}
              <div class="row-actions">
                <button class="row-act-btn" data-add-task="${p.id}" title="Nueva tarea"><i class="ti ti-plus" aria-hidden="true"></i></button>
                <button class="row-act-btn" data-edit-p="${p.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
                <button class="row-act-btn del" data-del-p="${p.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>
              </div>
            </span>
          </div>
          ${avance>0?`<div class="progress-bar"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}`;

        if (pOpen) {
          html += `<div class="tree-children">`;
          if (!filtT.length) html += `<div class="empty-sub">Sin tareas${tareas.length?` que coincidan con el filtro`:` — usa + para añadir`}.</div>`;
          filtT.forEach(t => {
            const tv = isVencido(t.fechaFin,t.estado);
            html += `<div class="tree-row task">
              <div class="row-header">
                <span class="row-toggle" style="visibility:hidden"><i class="ti ti-chevron-down"></i></span>
                <i class="ti ti-checkbox row-icon" style="color:#E09030" aria-hidden="true"></i>
                <span class="row-name">${esc(t.nombre)}</span>
                <span class="row-meta">
                  ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
                  ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
                  ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
                  ${tv?`<span class="bdg s-vencido">⚠ Vencida</span>`:''}
                  ${t.fechaFin?`<span class="bdg bdg-date">${fmtDate(t.fechaFin)}</span>`:''}
                  <div class="row-actions">
                    <button class="row-act-btn" data-edit-t="${t.id}" title="Editar"><i class="ti ti-edit" aria-hidden="true"></i></button>
                    <button class="row-act-btn del" data-del-t="${t.id}" title="Eliminar"><i class="ti ti-trash" aria-hidden="true"></i></button>
                  </div>
                </span>
              </div>
            </div>`;
          });
          html += `</div>`;
        }
        html += `</div>`;
      });
      html += `</div>`;
    }
    html += `</div>`;
  });

  if (!html) html = `<div class="empty-state">No hay datos. Usa los botones del panel izquierdo para crear estrategias, proyectos y tareas.</div>`;
  root.innerHTML = html;

  root.querySelectorAll('[data-toggle]').forEach(el => {
    el.addEventListener('click', ev => {
      if (ev.target.closest('[data-edit-e],[data-del-e],[data-edit-p],[data-del-p],[data-add-task],[data-edit-t],[data-del-t]')) return;
      const k = el.dataset.toggle;
      expanded[k] = expanded[k]===false ? true : false;
      renderTree();
    });
  });
  root.querySelectorAll('[data-edit-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('estrategia',b.dataset.editE);}));
  root.querySelectorAll('[data-del-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('estrategia',b.dataset.delE);}));
  root.querySelectorAll('[data-edit-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('proyecto',b.dataset.editP);}));
  root.querySelectorAll('[data-del-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('proyecto',b.dataset.delP);}));
  root.querySelectorAll('[data-add-task]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('tarea',null,b.dataset.addTask);}));
  root.querySelectorAll('[data-edit-t]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('tarea',b.dataset.editT);}));
  root.querySelectorAll('[data-del-t]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('tarea',b.dataset.delT);}));
}

/* ─── Proyectos tab ──────────────────────────────── */
function renderProyectosTab() {
  const el = document.getElementById('proyectos-list');
  if (!el) return;
  syncEmpresaFilters();
  const fEmp  = (document.getElementById('filt-p-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-p-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-p-estado')||{}).value||'';
  const fPrio = (document.getElementById('filt-p-prioridad')||{}).value||'';
  let ps = getProyectosVisibles();
  if (fEmp)  ps = ps.filter(p=>p.empresa===fEmp);
  if (fResp) ps = ps.filter(p=>p.responsable===fResp);
  if (fEst)  ps = ps.filter(p=>p.estado===fEst);
  if (fPrio) ps = ps.filter(p=>p.prioridad===fPrio);
  if (!ps.length) { el.innerHTML='<div class="empty-state">No hay proyectos que coincidan.</div>'; return; }
  el.innerHTML = ps.map(p => {
    const est = data.estrategias.find(e=>e.id===p.estrategia);
    const avance = calcAvance(p.id);
    const venc = isVencido(p.fechaFin, p.estado);
    const tareas = data.tareas.filter(t => t.proyecto === p.id);
    return `
    <div class="estrat-card estrat-drillable" data-drill-p="${p.id}">
      <div class="row-header" style="cursor:pointer" title="Ver tareas de este proyecto">
        <span class="row-toggle"><i class="ti ti-chevron-right" style="font-size:13px;color:var(--text-3)"></i></span>
        <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
        <span class="row-name">${esc(p.nombre)}</span>
        <span class="row-meta">
          ${empBadge(p.empresa)}
          ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
          ${p.prioridad?`<span class="bdg bdg-prio">${esc(p.prioridad)}</span>`:''}
          ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
          ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
          ${p.fechaFin?`<span class="bdg bdg-date">${fmtDate(p.fechaFin)}</span>`:''}
          ${est?`<span class="bdg bdg-empresa" title="Estrategia"><i class="ti ti-target" style="font-size:10px;margin-right:3px"></i>${esc(est.nombre)}</span>`:''}
          <span class="bdg bdg-empresa" style="opacity:0.7">${tareas.length} tarea${tareas.length!==1?'s':''}</span>
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" data-edit-p="${p.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-p="${p.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>
      ${avance>0?`<div class="progress-bar"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}
      ${p.descripcion?`<div style="padding:0 14px 10px;font-size:12px;color:var(--text-3)">${esc(p.descripcion)}</div>`:''}
      <div class="drill-panel" id="drill-pt-${p.id}" style="display:none"></div>
    </div>`;
  }).join('');
  
  // Wire drill-down: click row → toggle tareas panel
  el.querySelectorAll('.estrat-drillable').forEach(card => {
    const pId = card.dataset.drillP;
    const header = card.querySelector('.row-header');
    const panel = card.querySelector('.drill-panel');
    const chevron = card.querySelector('.ti-chevron-right');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderProyectoTareas(pId, panel);
      }
    });
  });
  
  el.querySelectorAll('[data-edit-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('proyecto',b.dataset.editP);}));
  el.querySelectorAll('[data-del-p]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('proyecto',b.dataset.delP);}));
}

/* ─── Tareas tab ─────────────────────────────────── */
function renderTareasTab() {
  const el = document.getElementById('tareas-list');
  if (!el) return;
  syncEmpresaFilters();
  const fEmp  = (document.getElementById('filt-t-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-t-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-t-estado')||{}).value||'';
  const fPrio = (document.getElementById('filt-t-prioridad')||{}).value||'';
  let ts = getTareasVisibles();
  if (fEmp)  ts = ts.filter(t=>{
    const p = data.proyectos.find(p=>p.id===t.proyecto);
    return p && p.empresa===fEmp;
  });
  if (fResp) ts = ts.filter(t=>t.asignada===fResp);
  if (fEst)  ts = ts.filter(t=>t.estado===fEst);
  if (fPrio) ts = ts.filter(t=>t.prioridad===fPrio);
  if (!ts.length) { el.innerHTML='<div class="empty-state">No hay tareas que coincidan.</div>'; return; }
  el.innerHTML = ts.map(t => {
    const proy = data.proyectos.find(p=>p.id===t.proyecto);
    const tv = isVencido(t.fechaFin, t.estado);
    return `
    <div class="estrat-card" style="border-left-color:#E09030">
      <div class="row-header" style="cursor:default">
        <span class="row-toggle" style="visibility:hidden"></span>
        <i class="ti ti-checkbox row-icon" style="color:#E09030" aria-hidden="true"></i>
        <span class="row-name">${esc(t.nombre)}</span>
        <span class="row-meta">
          ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
          ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
          ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
          ${tv?`<span class="bdg s-vencido">⚠ Vencida</span>`:''}
          ${t.fechaFin?`<span class="bdg bdg-date">${fmtDate(t.fechaFin)}</span>`:''}
          ${proy?`<span class="bdg bdg-empresa" title="Proyecto"><i class="ti ti-clipboard-list" style="font-size:10px;margin-right:3px"></i>${esc(proy.nombre)}</span>`:''}
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" data-edit-t="${t.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-t="${t.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>
          </div>
        </span>
      </div>
      ${t.comentarios?`<div style="padding:0 14px 10px;font-size:12px;color:var(--text-3)">${esc(t.comentarios)}</div>`:''}
    </div>`;
  }).join('');
  el.querySelectorAll('[data-edit-t]').forEach(b=>b.addEventListener('click',()=>openModal('tarea',b.dataset.editT)));
  el.querySelectorAll('[data-del-t]').forEach(b=>b.addEventListener('click',()=>confirmDelete('tarea',b.dataset.delT)));
}


/* ─── Estrategia drill-down: proyectos & tareas ── */
function renderEstrategiaProyectos(eId, container) {
  const proyectos = data.proyectos.filter(p => p.estrategia === eId);
  if (!proyectos.length) {
    container.innerHTML = '<div class="empty-state" style="padding:12px 16px;font-size:12px">No hay proyectos en esta estrategia.</div>';
    return;
  }
  container.innerHTML = `<div style="padding:8px 12px 12px;border-top:1px solid var(--border)">
    ${proyectos.map(p => {
      const avance = calcAvance(p.id);
      const venc = isVencido(p.fechaFin, p.estado);
      const tareas = data.tareas.filter(t => t.proyecto === p.id);
      return `
      <div class="drill-proy-card" style="background:var(--surface-2);border-radius:var(--r);margin-bottom:6px;border:1px solid var(--border)">
        <div class="row-header drill-proy-header" data-drill-p="${p.id}" style="cursor:pointer;padding:10px 12px">
          <span class="row-toggle"><i class="ti ti-chevron-right dp-chev" style="font-size:12px;color:var(--text-3)"></i></span>
          <i class="ti ti-clipboard-list row-icon" style="color:var(--teal)" aria-hidden="true"></i>
          <span class="row-name">${esc(p.nombre)}</span>
          <span class="row-meta">
            ${empBadge(p.empresa)}
            ${p.responsable?`<span class="bdg bdg-resp">${esc(p.responsable)}</span>`:''}
            ${p.estado?`<span class="bdg ${statusClass(p.estado)}">${esc(p.estado)}</span>`:''}
            ${venc?`<span class="bdg s-vencido">⚠ Vencido</span>`:''}
            <span class="bdg bdg-empresa" style="opacity:0.7">${tareas.length} tarea${tareas.length!==1?'s':''}</span>
            <div class="row-actions" style="opacity:1">
              <button class="row-act-btn" data-edit-p="${p.id}" onclick="event.stopPropagation();openModal('proyecto','${p.id}')"><i class="ti ti-edit"></i></button>
              <button class="row-act-btn del" data-del-p="${p.id}" onclick="event.stopPropagation();confirmDelete('proyecto','${p.id}')"><i class="ti ti-trash"></i></button>
            </div>
          </span>
        </div>
        ${avance>0?`<div class="progress-bar" style="margin:0 12px"><div class="progress-fill" style="width:${avance}%"></div></div>`:''}
        <div class="drill-task-panel" id="drill-p-${p.id}" style="display:none"></div>
      </div>`;
    }).join('')}
  </div>`;
  
  // Wire proyecto drill-down
  container.querySelectorAll('.drill-proy-header').forEach(header => {
    const pId = header.dataset.drillP;
    const card = header.closest('.drill-proy-card');
    const panel = card.querySelector('.drill-task-panel');
    const chevron = header.querySelector('.dp-chev');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderProyectoTareas(pId, panel);
      }
    });
  });
}

function renderProyectoTareas(pId, container) {
  const tareas = data.tareas.filter(t => t.proyecto === pId);
  if (!tareas.length) {
    container.innerHTML = '<div class="empty-state" style="padding:10px 16px;font-size:12px">No hay tareas en este proyecto.</div>';
    return;
  }
  container.innerHTML = `<div style="padding:6px 12px 10px;border-top:1px solid var(--border)">
    ${tareas.map(t => {
      const tv = isVencido(t.fechaFin, t.estado);
      return `
      <div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--surface);border-radius:var(--r);margin-bottom:4px;border:1px solid var(--border)">
        <i class="ti ti-checkbox" style="color:#E09030;flex-shrink:0" aria-hidden="true"></i>
        <span style="flex:1;font-size:13px;font-weight:500">${esc(t.nombre)}</span>
        <span class="row-meta" style="gap:4px">
          ${t.asignada?`<span class="bdg bdg-resp">${esc(t.asignada)}</span>`:''}
          ${t.prioridad?`<span class="bdg bdg-prio">${esc(t.prioridad)}</span>`:''}
          ${t.estado?`<span class="bdg ${statusClass(t.estado)}">${esc(t.estado)}</span>`:''}
          ${tv?`<span class="bdg s-vencido">⚠</span>`:''}
          <div class="row-actions" style="opacity:1">
            <button class="row-act-btn" onclick="openModal('tarea','${t.id}')"><i class="ti ti-edit"></i></button>
            <button class="row-act-btn del" onclick="confirmDelete('tarea','${t.id}')"><i class="ti ti-trash"></i></button>
          </div>
        </span>
      </div>`;
    }).join('')}
  </div>`;
}

/* ─── Estrategia tab ─────────────────────────────── */
function renderEstrategiaTab() {
  const el = document.getElementById('estrategia-list');
  if (!el) return;
  syncEmpresaFilters(); // actualizar filtros con usuarios actuales
  const fEmp  = (document.getElementById('filt-e-empresa')||{}).value||'';
  const fResp = (document.getElementById('filt-e-responsable')||{}).value||'';
  const fEst  = (document.getElementById('filt-e-estado')||{}).value||'';
  let activas = getEstrategiasVisibles().filter(e=>e.nombre);
  if (fEmp)  activas = activas.filter(e=>e.empresa===fEmp);
  if (fResp) activas = activas.filter(e=>e.responsable===fResp);
  if (fEst)  activas = activas.filter(e=>e.estado===fEst);
  if (!activas.length) { el.innerHTML='<div class="empty-state">No hay estrategias que coincidan.</div>'; return; }
  el.innerHTML = activas.map(e=>{
    const proys = getProyectosVisibles().filter(p=>p.estrategia===e.id);
    return `
    <div class="estrat-card estrat-drillable" data-drill-e="${e.id}">
      <div class="row-header" style="cursor:pointer" title="Ver proyectos de esta estrategia">
        <span class="row-toggle"><i class="ti ti-chevron-right" style="font-size:13px;color:var(--text-3)"></i></span>
        <i class="ti ti-target row-icon" style="color:var(--purple)" aria-hidden="true"></i>
        <span class="row-name">${esc(e.nombre)}</span>
        <span class="row-meta">
          ${empBadge(e.empresa)}
          ${e.responsable?`<span class="bdg bdg-resp">${esc(e.responsable)}</span>`:''}
          ${e.estado?`<span class="bdg ${statusClass(e.estado)}">${esc(e.estado)}</span>`:''}
          ${e.fecha?`<span class="bdg bdg-date">${fmtDate(e.fecha)}</span>`:''}
          <span class="bdg bdg-empresa" style="opacity:0.7">${proys.length} proyecto${proys.length!==1?'s':''}</span>
          <div class="row-actions" style="opacity:1">
            ${currentRole==='admin'?`<button class="row-act-btn" data-edit-e="${e.id}"><i class="ti ti-edit" aria-hidden="true"></i></button>
            <button class="row-act-btn del" data-del-e="${e.id}"><i class="ti ti-trash" aria-hidden="true"></i></button>`:''}
          </div>
        </span>
      </div>
      <div class="drill-panel" id="drill-e-${e.id}" style="display:none"></div>
    </div>`;
  }).join('');
  
  // Wire drill-down: click row → toggle proyectos panel
  el.querySelectorAll('.estrat-drillable').forEach(card => {
    const eId = card.dataset.drillE;
    const header = card.querySelector('.row-header');
    const panel = card.querySelector('.drill-panel');
    const chevron = card.querySelector('.ti-chevron-right');
    header.addEventListener('click', ev => {
      if (ev.target.closest('.row-act-btn')) return;
      const open = panel.style.display !== 'none' && panel.style.display !== '';
      if (open) {
        panel.style.display = 'none';
        chevron.style.transform = '';
      } else {
        panel.style.display = 'block';
        chevron.style.transform = 'rotate(90deg)';
        renderEstrategiaProyectos(eId, panel);
      }
    });
  });
  
  el.querySelectorAll('[data-edit-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();openModal('estrategia',b.dataset.editE);}));
  el.querySelectorAll('[data-del-e]').forEach(b=>b.addEventListener('click',ev=>{ev.stopPropagation();confirmDelete('estrategia',b.dataset.delE);}));
}

/* ─── Config tab ─────────────────────────────────── */
function renderConfig() {
  ['empresas','personas'].forEach(type => {
    const el = document.getElementById(type+'-chips');
    if (!el) return;
    el.innerHTML = data[type].map((v,i)=>
      `<span class="chip">${esc(v)}<button data-del="${type}:${i}" aria-label="Eliminar ${esc(v)}">×</button></span>`
    ).join('');
    el.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{
      const [t,i] = b.dataset.del.split(':');
      data[t].splice(+i,1);
      saveData(); render();
    }));
  });
}

/* ─── Delete ─────────────────────────────────────── */
function confirmDelete(type, id) {
  if (type==='estrategia' && currentRole!=='admin') {
    alert('No tienes permisos para eliminar estrategias.');
    return;
  }
  const msg = {
    estrategia: '¿Eliminar esta estrategia? Se eliminarán también sus proyectos y tareas asociadas.',
    proyecto: '¿Eliminar este proyecto y todas sus tareas?',
    tarea: '¿Eliminar esta tarea?',
  }[type];
  if (!confirm(msg)) return;

  // Asegurar que los arrays existen antes de filtrar
  if (!Array.isArray(data.estrategias)) data.estrategias = Object.values(data.estrategias||{});
  if (!Array.isArray(data.proyectos))   data.proyectos   = Object.values(data.proyectos||{});
  if (!Array.isArray(data.tareas))      data.tareas      = Object.values(data.tareas||{});
  if (!Array.isArray(data.eventos))     data.eventos     = Object.values(data.eventos||{});

  let tareasEliminadasIds = [];

  if (type==='estrategia') {
    const pIds = data.proyectos.filter(p=>p.estrategia===id).map(p=>p.id);
    tareasEliminadasIds = data.tareas.filter(t=>pIds.includes(t.proyecto)).map(t=>t.id);
    data.tareas      = data.tareas.filter(t=>!pIds.includes(t.proyecto));
    data.proyectos   = data.proyectos.filter(p=>p.estrategia!==id);
    data.estrategias = data.estrategias.filter(e=>e.id!==id);
  } else if (type==='proyecto') {
    tareasEliminadasIds = data.tareas.filter(t=>t.proyecto===id).map(t=>t.id);
    data.tareas    = data.tareas.filter(t=>t.proyecto!==id);
    data.proyectos = data.proyectos.filter(p=>p.id!==id);
  } else {
    tareasEliminadasIds = [id];
    data.tareas = data.tareas.filter(t=>t.id!==id);
  }

  // Eliminar los eventos de agenda vinculados a las tareas borradas
  if (tareasEliminadasIds.length) {
    data.eventos = data.eventos.filter(e => !tareasEliminadasIds.includes(e._tareaId));
  }

  saveData();
  logAction('ELIMINAR', type, id);
  showToast('Eliminado correctamente');
}

/* ─── Modal ──────────────────────────────────────── */
const ESTADOS_FULL  = ['En Curso','En Pausa','Planificación','Cerrado','Descartado'];
const ESTADOS_TAREA = ['En Curso','En Pausa','Planificación','Cerrado'];
const PRIORIDADES   = ['Alta','Media','Baja'];

function optList(list, cur, valKey) {
  return list.map(x=>{
    const val   = valKey ? x[valKey] : x;
    const label = valKey ? (x.nombre||x[valKey]) : x;
    return `<option value="${esc(val)}"${cur===val?' selected':''}>${esc(label)}</option>`;
  }).join('');
}

function openModal(type, id, parentId) {
  if (type==='estrategia' && currentRole!=='admin') {
    alert('No tienes permisos para crear o editar estrategias.');
    return;
  }
  modalMeta = { type, id, parentId };
  let item = null;
  if (id) {
    if (type==='estrategia') item = data.estrategias.find(e=>e.id===id);
    else if (type==='proyecto') item = data.proyectos.find(p=>p.id===id);
    else item = data.tareas.find(t=>t.id===id);
  }

  const titles = { estrategia:'estrategia', proyecto:'proyecto', tarea:'tarea' };
  document.getElementById('modal-title').textContent = (id?'Editar ':'Nueva ')+titles[type];

  let body = '';
  if (type==='estrategia') {
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Ej. Estrategia de expansión" autofocus></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label><select id="f-empresa"><option value="">—</option>${optList(getUserEmpresas(),item?.empresa||'')}</select></div>
        <div class="form-group"><label>Responsable</label><select id="f-responsable"><option value="">—</option>${optListUsuarios(item?.responsable||'')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_FULL,item?.estado||'')}</select></div>
        <div class="form-group"><label>Fecha</label><input type="date" id="f-fecha" value="${esc(item?.fecha||'')}"></div>
      </div>
      <div class="form-group"><label>Detalle / contexto</label><textarea id="f-detalle" placeholder="Descripción, objetivos…">${esc(item?.detalle||'')}</textarea></div>`;
  } else if (type==='proyecto') {
    const defEmpP = item?.empresa || '';
    const estIniciales = defEmpP
      ? data.estrategias.filter(e=>e.nombre && e.empresa===defEmpP)
      : data.estrategias.filter(e=>e.nombre);
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Nombre del proyecto" autofocus></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label>
          <select id="f-empresa" onchange="_filtrarEstrategiasProyecto()">
            <option value="">—</option>
            ${optList(getUserEmpresas(), defEmpP)}
          </select>
        </div>
        <div class="form-group"><label>Estrategia vinculada</label>
          <select id="f-estrategia">
            <option value="">Sin estrategia</option>
            ${estIniciales.map(e=>`<option value="${e.id}" ${item?.estrategia===e.id?'selected':''}>${esc(e.nombre)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Responsable</label><select id="f-responsable"><option value="">—</option>${optListUsuarios(item?.responsable||'')}</select></div>
        <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_FULL,item?.estado||'')}</select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Prioridad</label><select id="f-prioridad"><option value="">—</option>${optList(PRIORIDADES,item?.prioridad||'')}</select></div>
        <div class="form-group"><label>Fecha inicio</label><input type="date" id="f-fecha-inicio" value="${esc(item?.fechaInicio||'')}"></div>
      </div>
      <div class="form-group"><label>Fecha fin est.</label><input type="date" id="f-fecha-fin" value="${esc(item?.fechaFin||'')}"></div>
      <div class="form-group"><label>Descripción / objetivo</label><textarea id="f-descripcion" placeholder="Objetivo del proyecto…">${esc(item?.descripcion||'')}</textarea></div>`;
  } else {
    const defP = parentId||item?.proyecto||(getProyectosVisibles()[0]||{}).id||'';
    const defEmp = item?.empresa || (getProyectosVisibles().find(p=>p.id===defP)||{}).empresa || '';
    const proyIniciales = defEmp
      ? getProyectosVisibles().filter(p=>p.empresa===defEmp)
      : getProyectosVisibles();
    body = `
      <div class="form-group"><label>Nombre *</label><input id="f-nombre" value="${esc(item?.nombre||'')}" placeholder="Nombre de la tarea" autofocus></div>
      <div class="form-row">
        <div class="form-group"><label>Empresa</label>
          <select id="f-t-empresa" onchange="_filtrarProyectosTarea()">
            <option value="">— Todas —</option>
            ${optList(getUserEmpresas(), defEmp)}
          </select>
        </div>
        <div class="form-group"><label>Proyecto</label>
          <select id="f-proyecto">
            <option value="">— Sin proyecto —</option>
            ${proyIniciales.map(p=>`<option value="${p.id}" ${defP===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Asignada a</label><select id="f-asignada"><option value="">—</option>${optListUsuarios(item?.asignada||'')}</select></div>
        <div class="form-group"><label>Prioridad</label><select id="f-prioridad"><option value="">—</option>${optList(PRIORIDADES,item?.prioridad||'')}</select></div>
      </div>
      <div class="form-group"><label>Estado</label><select id="f-estado"><option value="">—</option>${optList(ESTADOS_TAREA,item?.estado||'')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Fecha inicio</label><input type="date" id="f-fecha-inicio" value="${esc(item?.fechaInicio||'')}"></div>
        <div class="form-group"><label>Fecha fin</label><input type="date" id="f-fecha-fin" value="${esc(item?.fechaFin||'')}"></div>
      </div>
      <div class="form-group">
        <label>Fecha próxima acción</label>
        <input type="date" id="f-t-fechaProximaAccion" value="${esc(item?.fechaProximaAccion||'')}">
        <p style="font-size:11px;color:var(--muted);margin:4px 0 0;"><i class="ti ti-calendar-event" style="font-size:12px;"></i> Si la indicas, se crea automáticamente un evento en la Agenda para hacer seguimiento de esta tarea.</p>
      </div>
      <div class="form-group"><label>Comentarios / resultado</label><textarea id="f-comentarios" placeholder="Notas, resultados…">${esc(item?.comentarios||'')}</textarea></div>`;
  }

  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
  setTimeout(()=>{ const f=document.querySelector('#modal-body input'); if(f)f.focus(); },50);

  // Filtro empresa→estrategia en proyecto: gestionado por _filtrarEstrategiasProyecto() via onchange
  // Filtro empresa→proyecto en tarea: gestionado por _filtrarProyectosTarea() via onchange
}

function closeModal() {
  _modalCustomCallback = null;
  document.getElementById('modal-bg').style.display = 'none';
  document.getElementById('modal-body').innerHTML = '';
  modalMeta = {};
}

function saveModal() {
  // Si hay callback custom (usuario, evento, OKR), ejecutarlo y salir
  if (_modalCustomCallback) { _modalCustomCallback(); return; }

  const { type, id, parentId } = modalMeta;
  const nombre = (document.getElementById('f-nombre')||{}).value?.trim()||'';
  if (!nombre) { alert('El nombre es obligatorio.'); return; }

  if (type==='estrategia') {
    const obj = { id:id||uid(), nombre,
      empresa: document.getElementById('f-empresa')?.value||'',
      responsable: document.getElementById('f-responsable')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      fecha: document.getElementById('f-fecha')?.value||'',
      detalle: document.getElementById('f-detalle')?.value||'',
    };
    if (id) { const i=data.estrategias.findIndex(e=>e.id===id); data.estrategias[i]=obj; }
    else data.estrategias.push(obj);
  } else if (type==='proyecto') {
    const estId = document.getElementById('f-estrategia')?.value||'';
    const obj = { id:id||uid(), nombre, estrategia:estId,
      empresa: document.getElementById('f-empresa')?.value||'',
      responsable: document.getElementById('f-responsable')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      prioridad: document.getElementById('f-prioridad')?.value||'',
      fechaInicio: document.getElementById('f-fecha-inicio')?.value||'',
      fechaFin: document.getElementById('f-fecha-fin')?.value||'',
      descripcion: document.getElementById('f-descripcion')?.value||'',
    };
    if (id) { const i=data.proyectos.findIndex(p=>p.id===id); data.proyectos[i]=obj; }
    else { data.proyectos.push(obj); if(estId) expanded['e_'+estId]=true; }
  } else {
    const pId = document.getElementById('f-proyecto')?.value||parentId||'';
    const obj = { id:id||uid(), nombre, proyecto:pId,
      empresa:  document.getElementById('f-t-empresa')?.value||'',
      asignada: document.getElementById('f-asignada')?.value||'',
      estado: document.getElementById('f-estado')?.value||'',
      prioridad: document.getElementById('f-prioridad')?.value||'',
      fechaInicio: document.getElementById('f-fecha-inicio')?.value||'',
      fechaFin: document.getElementById('f-fecha-fin')?.value||'',
      fechaProximaAccion: document.getElementById('f-t-fechaProximaAccion')?.value||'',
      comentarios: document.getElementById('f-comentarios')?.value||'',
    };
    if (id) { const i=data.tareas.findIndex(t=>t.id===id); data.tareas[i]=obj; }
    else { data.tareas.push(obj); if(pId) expanded['p_'+pId]=true; }

    // Crear/actualizar/eliminar evento de agenda vinculado a la fecha de próxima acción
    if (!Array.isArray(data.eventos)) data.eventos = [];
    const evId = 'ev_tarea_' + obj.id; // id determinista y estable por tarea
    if (obj.fechaProximaAccion) {
      obj._eventoAgendaId = evId;
      const proy = (data.proyectos||[]).find(p=>p.id===obj.proyecto);
      const eventoAgenda = {
        id: evId,
        titulo: '[Tarea] ' + obj.nombre + (proy ? ' — ' + proy.nombre : ''),
        fecha: obj.fechaProximaAccion,
        hora: '',
        empresa: obj.empresa || '',
        responsable: obj.asignada || '',
        estado: 'Pendiente',
        notas: 'Próxima acción de la tarea: ' + obj.nombre,
        _tareaId: obj.id
      };
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos[evIdx] = eventoAgenda;
      else data.eventos.push(eventoAgenda);
    } else {
      delete obj._eventoAgendaId;
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos.splice(evIdx, 1);
    }
  }

  saveData();
  closeModal();
  render();
  showToast('Guardado correctamente');
}

/* ─── Export / Import ────────────────────────────── */
function exportData() {
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `holding-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}
function importData(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.estrategias||!parsed.proyectos||!parsed.tareas) throw new Error('Formato inválido');
      data = parsed;
      saveData(); render();
      showToast('Datos importados');
    } catch(err) { alert('Error al importar: '+err.message); }
  };
  reader.readAsText(file);
}

/* ─── Full render ────────────────────────────────── */
function renderDashboard() {
  syncEmpresaFilters(); // asegura que el selector de responsable tenga usuarios
  renderKPI();
  renderDashTables();
  renderCharts();
}

function render() {
  applyRoleUI();
  syncEmpresaFilters();
  renderDashboard();
  renderTree();
  renderEstrategiaTab();
  renderProyectosTab();
  renderTareasTab();
  renderConfig();
  renderDriveLinks();
  renderUsuariosConfig();
}

/* ─── Tab switching ──────────────────────────────── */
const CONFIG_SUBTABS = ['configuracion','config-drive','config-prescriptores'];

function switchTab(tab) {
  document.querySelectorAll('.nav-item:not(.nav-item-parent)').forEach(n=>n.classList.toggle('active', n.dataset.tab===tab));
  document.querySelectorAll('.nav-subitem').forEach(n=>n.classList.toggle('active', n.dataset.tab===tab));
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active', p.id==='tab-'+tab));

  // Grupo "Configuración": resaltar el toggle y mantener el submenú abierto
  // cuando estamos en cualquiera de sus dos subpáginas.
  const navGroupConfig = document.getElementById('nav-group-config');
  const navConfigToggle = document.getElementById('nav-config-toggle');
  if (navGroupConfig && navConfigToggle) {
    const isConfigSubtab = CONFIG_SUBTABS.includes(tab);
    navConfigToggle.classList.toggle('active', isConfigSubtab);
    if (isConfigSubtab) navGroupConfig.classList.add('open');
  }

  currentTab = tab;
  if (tab==='dashboard')     renderDashboard();
  if (tab==='proyectos')     renderProyectosTab();
  if (tab==='tareas')        renderTareasTab();
  if (tab==='estrategia')    renderEstrategiaTab();
  if (tab==='agenda')        { initAgenda(); renderAgenda(); }
  if (tab==='okrs')          { initOKRFilters(); renderOKRs(); }
  if (tab==='historial')     renderHistorial();
  if (tab==='configuracion') { renderConfig(); renderUsuariosConfig(); }
  if (tab==='config-drive')  { renderDriveLinks(); renderManualesProcesos(); }
  if (tab==='config-prescriptores') { renderPrescriptores(); }
  if (tab==='crm')           { renderCRM(); }
  if (tab==='documentacion') renderDocumentacion();
  if (tab==='tutoriales') renderTutoriales();
  if (tab==='mya') { renderMyADashboard(); renderMyAPipeline(); renderMyAConfig(); renderMyASubadvisor(); }
  if (tab==='inmensia') {
    // El widget de Inmensia calcula y pinta sus propios gráficos (Chart.js).
    // Como su contenedor está oculto (display:none) hasta que se activa esta
    // pestaña, hay que volver a llamar a updateUI() aquí: sus charts se
    // destruyen y recrean en cada llamada (ver rc2() dentro del widget), así
    // que esto corrige el tamaño 0×0 que tendrían si se hubiesen pintado
    // mientras la pestaña estaba oculta.
    if (typeof updateUI === 'function') updateUI();
    if (typeof fixMobileOffset === 'function') fixMobileOffset();
  }
}

/* ─── Init ───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  render();

  // Firebase
  initFirebase();

  /* Navigation */
  document.querySelectorAll('.nav-item:not(.nav-item-parent)').forEach(n=>n.addEventListener('click',()=>switchTab(n.dataset.tab)));

  /* Submenú de Configuración (Empresas/Usuarios · Drive/Manuales/Procesos) */
  document.querySelectorAll('.nav-subitem').forEach(n=>n.addEventListener('click',()=>switchTab(n.dataset.tab)));
  document.getElementById('nav-config-toggle')?.addEventListener('click',()=>{
    document.getElementById('nav-group-config')?.classList.toggle('open');
  });

  /* Quick-nav buttons (sidebar desktop) */
  document.querySelectorAll('.quicknav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      // El botón "Moore Market" no navega a una pestaña interna: abre el
      // dashboard de Looker Studio en una pestaña nueva.
      if (btn.dataset.tab === 'moore-market') {
        window.open('https://datastudio.google.com/u/0/reporting/7df516a2-ca01-4116-82a2-d3f3029af84c/page/1xZU?params=%7B%22df184%22:%22include%25EE%2580%25800%25EE%2580%2580IN%25EE%2580%2580JUAN%2520CARLOS%2520G%25C3%2593MEZ%22%7D', '_blank', 'noopener');
        return;
      }
      switchTab(btn.dataset.tab);
    });
  });

  /* Mobile nav buttons */
  document.querySelectorAll('.mob-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  /* Mobile top bar — botón Inicio */
  document.querySelectorAll('.mobile-topbar-inicio').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.getElementById('mob-btn-estrategia')?.addEventListener('click',()=>{ switchTab('estrategia'); setTimeout(()=>openModal('estrategia',null),50); });
  document.getElementById('mob-btn-proyecto')?.addEventListener('click',()=>{ switchTab('proyectos'); setTimeout(()=>openModal('proyecto',null),50); });
  document.getElementById('mob-btn-tarea')?.addEventListener('click',()=>{ switchTab('tareas'); setTimeout(()=>openModal('tarea',null),50); });

  /* Create buttons in sidebar — open modal directly */
  document.getElementById('btn-new-estrategia')?.addEventListener('click',()=>{ switchTab('estrategia'); setTimeout(()=>openModal('estrategia',null),50); });
  document.getElementById('btn-new-proyecto')?.addEventListener('click',()=>{ switchTab('proyectos'); setTimeout(()=>openModal('proyecto',null),50); });
  document.getElementById('btn-new-tarea')?.addEventListener('click',()=>{ switchTab('tareas'); setTimeout(()=>openModal('tarea',null),50); });

  /* M&A */
  document.getElementById('btn-new-mya')?.addEventListener('click',()=>{ switchTab('mya'); setTimeout(()=>openModalMyAPipeline(null),50); });
  document.getElementById('btn-new-mya-pipeline')?.addEventListener('click',()=>openModalMyAPipeline(null));
  document.getElementById('btn-new-mya-inversor')?.addEventListener('click',()=>openModalMyAInversor(null));
  document.getElementById('btn-new-mya-subadvisor')?.addEventListener('click',()=>openModalMyASubadvisor(null));
  document.getElementById('mya-pipe-filter-tier')?.addEventListener('change', renderMyAPipeline);

  /* Estrategia tab button */
  document.getElementById('btn-add-strat')?.addEventListener('click',()=>openModal('estrategia',null));

  /* Proyectos tab button */
  document.getElementById('btn-add-proyecto-page')?.addEventListener('click',()=>openModal('proyecto',null));

  /* Tareas tab button */
  document.getElementById('btn-add-tarea-page')?.addEventListener('click',()=>openModal('tarea',null));

  /* Filters — dashboard */
  document.getElementById('filter-empresa-dash')?.addEventListener('change',()=>renderDashboard());
  document.getElementById('filter-resp-dash')?.addEventListener('change',()=>renderDashTables());
  document.getElementById('filter-empresa')?.addEventListener('change',()=>renderTree());
  document.getElementById('filter-estado')?.addEventListener('change',()=>renderTree());

  /* Filters — Estrategia tab */
  ['filt-e-empresa','filt-e-responsable','filt-e-estado'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderEstrategiaTab());
  });
  /* Filters — Proyectos tab */
  ['filt-p-empresa','filt-p-responsable','filt-p-estado','filt-p-prioridad'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderProyectosTab());
  });
  /* Filters — Tareas tab */
  ['filt-t-empresa','filt-t-responsable','filt-t-estado','filt-t-prioridad'].forEach(id=>{
    document.getElementById(id)?.addEventListener('change',()=>renderTareasTab());
  });

  /* Expand/collapse */
  document.getElementById('btn-expand-all')?.addEventListener('click',()=>{
    data.estrategias.forEach(e=>expanded['e_'+e.id]=true);
    data.proyectos.forEach(p=>expanded['p_'+p.id]=true);
    renderTree();
  });
  document.getElementById('btn-collapse-all')?.addEventListener('click',()=>{
    data.estrategias.forEach(e=>expanded['e_'+e.id]=false);
    data.proyectos.forEach(p=>expanded['p_'+p.id]=false);
    renderTree();
  });

  /* Modal */
  document.getElementById('modal-close').addEventListener('click',closeModal);
  document.getElementById('modal-cancel').addEventListener('click',closeModal);
  document.getElementById('modal-save').addEventListener('click',saveModal);
  // Modal NO se cierra al hacer click fuera — solo con Cancelar o Guardar
  document.addEventListener('keydown',e=>{
    // Escape desactivado — usar botón Cancelar para cerrar el modal
    if (e.key==='Enter'&&e.ctrlKey&&document.getElementById('modal-bg').style.display!=='none') saveModal();
  });

  /* Config inputs */
  ['empresa','persona'].forEach(type=>{
    document.getElementById('btn-add-'+type).addEventListener('click',()=>{
      const inp = document.getElementById('new-'+type);
      const v = inp.value.trim();
      const key = type+'s';
      if (v && !data[key].includes(v)) { data[key].push(v); saveData(); render(); inp.value=''; }
    });
    document.getElementById('new-'+type).addEventListener('keydown',e=>{ if(e.key==='Enter') document.getElementById('btn-add-'+type).click(); });
  });

  /* Export/Import/Reset — hidden from UI but kept for data safety */
  const btnExport = document.getElementById('btn-export');
  const btnImport = document.getElementById('btn-import');
  const btnReset  = document.getElementById('btn-reset');
  if (btnExport) btnExport.addEventListener('click',exportData);
  if (btnImport) btnImport.addEventListener('change',e=>{ if(e.target.files[0]) importData(e.target.files[0]); });
  if (btnReset)  btnReset.addEventListener('click',()=>{
    if (!confirm('¿Restaurar datos de demo? Se perderán los cambios actuales.')) return;
    data = JSON.parse(JSON.stringify(DEFAULT_DATA));
    expanded = {};
    saveData(); render();
    showToast('Datos de demo restaurados');
  });
});


/* ═══════════════════════════════════════════════════
   VARIABLES GLOBALES AUTH + ROLES
   ═══════════════════════════════════════════════════ */

let fbAuth = null;
let currentUser = null;
let currentRole = 'viewer';
let currentUserEmpresas = [];
let currentUserAccesoMyA = false; // permiso propio para el módulo M&A, independiente de las empresas asignadas
let currentUserAccesoCRM = false; // permiso propio para el módulo CRM, independiente de las empresas asignadas
let currentUserAccesoInmensia = false; // permiso propio para el módulo Inmensia, independiente de las empresas asignadas
let currentUserAccesoMooreMarket = false; // permiso propio para el módulo Moore Market (Dashboard General)
let currentUserNombre = ''; // nombre del usuario logueado, para filtrar "sus" tareas/contactos en Agenda

const PERMS = {
  admin:  { canEdit:true,  canDelete:true,  canConfig:true,  canStrategy:true,  canUsers:true  },
  editor: { canEdit:true,  canDelete:false, canConfig:false, canStrategy:false, canUsers:false },
  viewer: { canEdit:false, canDelete:false, canConfig:false, canStrategy:false, canUsers:false }
};
function can(perm) { return PERMS[currentRole]?.[perm] || false; }

function getUserEmpresas() {
  if (currentRole === 'admin') return data.empresas || [];
  if (!currentUserEmpresas?.length) return [];
  return (data.empresas || []).filter(e => currentUserEmpresas.includes(e));
}
function getEstrategiasVisibles() {
  if (currentRole === 'admin') return data.estrategias || [];
  return (data.estrategias || []).filter(e => getUserEmpresas().includes(e.empresa));
}
function getProyectosVisibles() {
  if (currentRole === 'admin') return data.proyectos || [];
  return (data.proyectos || []).filter(p => getUserEmpresas().includes(p.empresa));
}
function getTareasVisibles() {
  if (currentRole === 'admin') return data.tareas || [];
  const ids = getProyectosVisibles().map(p=>p.id);
  return (data.tareas || []).filter(t => ids.includes(t.proyecto));
}

/* ═══════════════════════════════════════════════════
   FIREBASE COMPAT INIT
   ═══════════════════════════════════════════════════ */

async function initFirebase() {
  try {
    if (FIREBASE_CONFIG.apiKey === 'TU_API_KEY') { console.warn('Firebase no configurado'); return; }
    firebase.initializeApp(FIREBASE_CONFIG);
    const db   = firebase.database();
    const auth = firebase.auth();
    fbAuth = auth;

    // FORZAR que la sesión NO persista entre recargas de página
    // SESSION = solo dura mientras el tab esté abierto
    await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);

    // Cerrar cualquier sesión activa al cargar la app
    // Esto garantiza que siempre se pida login al recargar
    await auth.signOut();

    fbConnected = true;
    const holdingRef = db.ref('holding-data');
    fbRef = holdingRef;

    holdingRef.on('value', snap => {
      const val = snap.val();
      if (val) {
        data = val;
        dataFirebaseLoaded = true;
        dataFirebaseLoaded = true; // Firebase tiene datos reales
        // Normalizar: Firebase puede devolver objetos en vez de arrays
        // cuando los arrays se almacenaron con índices numéricos
        const toArray = v => {
          if (!v) return [];
          if (Array.isArray(v)) return v.filter(Boolean);
          return Object.values(v).filter(Boolean);
        };
        data.estrategias = toArray(data.estrategias);
        data.proyectos   = toArray(data.proyectos);
        data.tareas      = toArray(data.tareas);
        data.eventos     = toArray(data.eventos);
        data.okrs        = toArray(data.okrs);
        data.visitas     = toArray(data.visitas);
        data.empresas    = toArray(data.empresas);
        data.contactos      = toArray(data.contactos);
        data.prescriptores  = toArray(data.prescriptores);
        data.contactos      = toArray(data.contactos);
        data.prescriptores  = toArray(data.prescriptores);
        if (!data.driveLinks) data.driveLinks = {
          "Inmensia Gestion": "https://drive.google.com/drive/folders/14OP9w6qSek27sBthbX8rm9CIqC61evbn",
          "Grupo Moore Market": "https://drive.google.com/drive/folders/1cFCO9tejfbxhU7pxrKVhGW75fuc4PveN"
        };
        if (!data.usuarios) data.usuarios = {};
        if (!data.prescriptores || !data.prescriptores.length) {
          data.prescriptores = [
  {
    "nombre": "Fernando Urrutia",
    "rol": "Autónomo",
    "zona": "Norte (Cantabria, País Vasco, Asturias y Galicia)",
    "telefono": "673185375",
    "email": "furrutia@grupovisalia.com",
    "propuestaEnviada": "SÍ",
    "obs": "Demo realizada junto con Alfredo Gargallo. Mario envía propuesta para MM."
  },
  {
    "nombre": "Sergio Moreu",
    "rol": "Autónomo",
    "zona": "Catalunya y Aragón",
    "telefono": "664416430",
    "email": "smoreu@grupovisalia.com",
    "propuestaEnviada": "SÍ",
    "obs": ""
  },
  {
    "nombre": "José Antonio Alzaga",
    "rol": "Empleado",
    "zona": "Castilla y León",
    "telefono": "692142557",
    "email": "jaalzaga@grupovisalia.com",
    "propuestaEnviada": "NO",
    "obs": "Pendiente de que Mario le presente la propuesta."
  },
  {
    "nombre": "Alfredo Gargallo",
    "rol": "Empleado",
    "zona": "Cargo intermedio",
    "telefono": "658950335",
    "email": "agargallo@grupovisalia.com",
    "propuestaEnviada": "NO",
    "obs": "Demo realizada de Aifink. Muy buena impresión."
  },
  {
    "nombre": "Ángel / Javier",
    "rol": "Autónomo",
    "zona": "Madrid",
    "telefono": "",
    "email": "atello@grupovisalia.com",
    "propuestaEnviada": "NO",
    "obs": "200 AAFF, media 40 CCPP. Posible proveedor Marketplace."
  },
  {
    "nombre": "Clemente Gálve",
    "rol": "Director Comercial Norte-Centro",
    "zona": "Todas",
    "telefono": "626315317",
    "email": "cgalve@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": "Director comercial en contacto con Mariano."
  },
  {
    "nombre": "Iñaki (Equipo Urrutia)",
    "rol": "50% Visalia / 50% Urrutia",
    "zona": "Álava",
    "telefono": "686403478",
    "email": "igaldos@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": ""
  },
  {
    "nombre": "Ángel (Equipo Urrutia)",
    "rol": "Autónomo",
    "zona": "Asturias y Huelva",
    "telefono": "605919923",
    "email": "avazquez@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": ""
  },
  {
    "nombre": "Eufemia Vigo",
    "rol": "Delegada Comercial",
    "zona": "Madrid / Levante",
    "telefono": "669074954",
    "email": "evigo@grupovisalia.com",
    "propuestaEnviada": "",
    "obs": "AAFF con 1.000 CCPP en Levante. Demo muy satisfactoria."
  }
];
          fbRef.child('prescriptores').set(data.prescriptores);
        }
        // Seed prescriptores Visalia si no existen
        if (!data.prescriptores || !data.prescriptores.length) {
          data.prescriptores = [{"nombre": "Fernando Urrutia", "rol": "Autónomo", "zona": "Norte (Cantabria, País Vasco, Asturias y Galicia)", "telefono": "673185375", "email": "furrutia@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": "Demo realizada junto con Alfredo Gargallo. Mario le envía propuesta de colaboración para MM."}, {"nombre": "Sergio Moreu", "rol": "Autónomo", "zona": "Catalunya y Aragón", "telefono": "664416430", "email": "smoreu@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": ""}, {"nombre": "José Antonio Alzaga", "rol": "Empleado", "zona": "Castilla y León", "telefono": "692142557", "email": "jaalzaga@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Pendiente de que Mario le presente la propuesta."}, {"nombre": "Alfredo Gargallo", "rol": "Empleado", "zona": "Cargo intermedio", "telefono": "658950335", "email": "agargallo@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Demo realizada de Aifink y muy buena impresión. Le pasaremos propuesta."}, {"nombre": "Ángel / Javier", "rol": "Autónomo", "zona": "Madrid", "telefono": "", "email": "atello@grupovisalia.com / gmendivil@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Tienen miedos a migración. Tienen 200 AAFF con media de 40 CCPP. Posible proveedor en Marketplace."}, {"nombre": "Clemente Gálve", "rol": "Director Comercial Zona Norte-Centro", "zona": "Todas", "telefono": "626315317", "email": "cgalve@grupovisalia.com", "propuestaEnviada": "", "obs": "Director comercial zona Norte-Centro. En contacto con Mariano, pasa AAFF de confianza."}, {"nombre": "Iñaki (Equipo Urrutia)", "rol": "50% Visalia / 50% empresa Urrutia", "zona": "Álava", "telefono": "686403478", "email": "igaldos@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Ángel (Equipo Urrutia)", "rol": "Autónomo", "zona": "Asturias y Huelva", "telefono": "605919923", "email": "avazquez@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Eufemia Vigo", "rol": "Delegada Comercial Madrid", "zona": "Madrid / Levante", "telefono": "669074954", "email": "evigo@grupovisalia.com", "propuestaEnviada": "", "obs": "Lleva Levante. AAFF con 1.000 CCPP tentado por otras plataformas. Demo realizada, muy satisfecha."}];
          fbRef.child('prescriptores').set(data.prescriptores);
        }

        // Migrar personas de data.personas a data.usuarios si no existen aún
        // Esto asegura que los responsables históricos aparezcan en la tabla
        if (Array.isArray(data.personas) && data.personas.length) {
          const emailsExistentes = new Set(Object.values(data.usuarios).map(u => u.nombre || u.email));
          let huboMigracion = false;
          data.personas.forEach(nombre => {
            if (!emailsExistentes.has(nombre)) {
              const fakeKey = 'persona_' + nombre.toLowerCase().replace(/[^a-z0-9]/g,'_');
              if (!data.usuarios[fakeKey]) {
                data.usuarios[fakeKey] = {
                  nombre: nombre,
                  email: '',
                  cargo: '',
                  rol: 'viewer',
                  empresas: [],
                  _sinAuth: true // marca que no tiene cuenta Firebase Auth
                };
                huboMigracion = true;
              }
            }
          });
          if (huboMigracion) {
            holdingRef.child('usuarios').set(data.usuarios);
          }
        }
      } else {
        loadData();
      }
      // Solo renderizar si hay sesión activa
      if (currentUser) setTimeout(() => render(), 50);
    });

    // onAuthStateChanged solo actúa tras login manual (el signOut inicial lo pone a null)
    auth.onAuthStateChanged(async user => {
      if (user && currentUser) {
        // Usuario ya autenticado manualmente — cargar rol y mostrar app
        try {
          const snap = await db.ref('holding-data/usuarios/' + user.uid).once('value');
          const ud = snap.val();
          currentRole = ud?.rol || 'viewer';
          currentUserEmpresas = Array.isArray(ud?.empresas) ? ud.empresas : [];
          currentUserAccesoMyA = !!ud?.accesoMyA;
          currentUserAccesoCRM = !!ud?.accesoCRM;
          currentUserAccesoInmensia = !!ud?.accesoInmensia;
          currentUserAccesoMooreMarket = !!ud?.accesoMooreMarket;
          currentUserNombre = (ud?.nombre && ud.nombre.trim()) ? ud.nombre.trim() : (ud?.email || user.email || '');
        } catch(e) {
          currentRole = 'viewer';
        }
        hideLogin();
        applyRoleUI();
        setTimeout(() => render(), 300);
      } else if (!user) {
        // Sin sesión → mostrar login
        currentUser = null;
        currentRole = 'viewer';
        currentUserEmpresas = [];
        currentUserNombre = '';
        showLogin();
      }
    });

  } catch(e) { console.error('Firebase error:', e); loadData(); render(); }
}

function saveData() {
  // PROTECCIÓN DOBLE: solo guardar si Firebase ya confirmó tener datos
  // Esto evita sobreescribir Firebase con datos vacíos del localStorage
  if (fbConnected && fbRef && !dataFirebaseLoaded) {
    console.warn('saveData bloqueado: Firebase aún no ha cargado datos');
    return;
  }
  const tieneEstrategias = (data.estrategias||[]).length > 0;
  const tieneProyectos   = (data.proyectos||[]).length > 0;
  const tieneEmpresas    = (data.empresas||[]).length > 0;
  const tieneUsuarios    = Object.keys(data.usuarios||{}).length > 0;
  const hayDatos = tieneEstrategias || tieneProyectos || tieneEmpresas || tieneUsuarios;

  // Asegurar que los arrays son arrays antes de guardar
  if (!Array.isArray(data.estrategias)) data.estrategias = Object.values(data.estrategias||{}).filter(Boolean);
  if (!Array.isArray(data.proyectos))   data.proyectos   = Object.values(data.proyectos||{}).filter(Boolean);
  if (!Array.isArray(data.tareas))      data.tareas      = Object.values(data.tareas||{}).filter(Boolean);
  if (!Array.isArray(data.eventos))     data.eventos     = Object.values(data.eventos||{}).filter(Boolean);
  if (!Array.isArray(data.okrs))        data.okrs        = Object.values(data.okrs||{}).filter(Boolean);

  // Guardar en localStorage como fallback
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}

  // Guardar en Firebase SOLO si hay datos reales cargados
  if (fbConnected && fbRef) {
    if (!hayDatos) {
      console.warn('saveData: datos vacíos, no se guarda en Firebase para evitar sobreescribir');
      return;
    }
    try { fbRef.set(data); } catch(e) { console.error('Firebase save error:', e); }
    return;
  }
  render();
}

/* ═══════════════════════════════════════════════════
   LOGIN UI
   ═══════════════════════════════════════════════════ */

function showLogin() { document.getElementById('login-screen').style.display='flex'; document.querySelector('.layout').style.display='none'; }
function hideLogin() { document.getElementById('login-screen').style.display='none'; document.querySelector('.layout').style.display='flex'; }

function applyRoleUI() {
  const isAdmin  = currentRole==='admin';
  const isEditor = currentRole==='editor';
  // Ocultar Configuración (grupo completo: Empresas/Usuarios y Drive/Manuales/Procesos) para Editor y Viewer
  const navGroupConfigRole = document.getElementById('nav-group-config');
  if (navGroupConfigRole) navGroupConfigRole.style.display = isAdmin ? '' : 'none';
  const navHistorial = document.getElementById('nav-historial');
  if (navHistorial) navHistorial.style.display = isAdmin ? '' : 'none';
  const btnEst = document.getElementById('btn-new-estrategia');
  if (btnEst) btnEst.style.display = isAdmin ? '' : 'none';
  const btnAddStrat = document.getElementById('btn-add-strat');
  if (btnAddStrat) btnAddStrat.style.display = isAdmin ? '' : 'none';
  const btnProy = document.getElementById('btn-new-proyecto');
  if (btnProy) btnProy.style.display = (isAdmin||isEditor) ? '' : 'none';
  const btnTarea = document.getElementById('btn-new-tarea');
  if (btnTarea) btnTarea.style.display = (isAdmin||isEditor) ? '' : 'none';
  const sidebarUser = document.getElementById('sidebar-user');
  if (sidebarUser) sidebarUser.style.display = 'flex';
  const un = document.getElementById('sidebar-user-name');
  if (un && currentUser) un.textContent = currentUser.email;
  const ur = document.getElementById('sidebar-user-role');
  if (ur) ur.textContent = {admin:'👑 Admin', editor:'✏️ Editor', viewer:'👁 Viewer'}[currentRole] || currentRole;

  // M&A: visible solo para admin o usuarios con el permiso explícito
  // "Acceso M&A" marcado en su ficha (Configuración → Usuarios).
  // No depende del nombre de ninguna empresa, para evitar que un
  // renombrado o borrado accidental de la empresa rompa el acceso.
  const tieneAccesoMyA = isAdmin || currentUserAccesoMyA;
  const quicknavMyA = document.getElementById('quicknav-mya');
  if (quicknavMyA) quicknavMyA.style.display = tieneAccesoMyA ? '' : 'none';
  const mobNavMyA = document.getElementById('mob-nav-mya');
  if (mobNavMyA) mobNavMyA.style.display = tieneAccesoMyA ? '' : 'none';

  // CRM (Aifink / Moore Market): mismo mecanismo que M&A — permiso propio
  // de la persona, marcado en su ficha (Configuración → Usuarios).
  const tieneAccesoCRM = isAdmin || currentUserAccesoCRM;
  const quicknavCRM = document.getElementById('quicknav-crm');
  if (quicknavCRM) quicknavCRM.style.display = tieneAccesoCRM ? '' : 'none';
  const mobNavCRM = document.getElementById('mob-nav-crm');
  if (mobNavCRM) mobNavCRM.style.display = tieneAccesoCRM ? '' : 'none';

  // Inmensia: mismo mecanismo — permiso propio de la persona, marcado en
  // su ficha (Configuración → Usuarios). Admin lo tiene siempre.
  const tieneAccesoInmensia = isAdmin || currentUserAccesoInmensia;
  const quicknavInmensia = document.getElementById('quicknav-inmensia');
  if (quicknavInmensia) quicknavInmensia.style.display = tieneAccesoInmensia ? '' : 'none';

  // Moore Market (Dashboard General): mismo mecanismo — permiso propio de
  // la persona, marcado en su ficha (Configuración → Usuarios). Admin lo
  // tiene siempre.
  const tieneAccesoMooreMarket = isAdmin || currentUserAccesoMooreMarket;
  const quicknavMooreMarket = document.getElementById('quicknav-moore-market');
  if (quicknavMooreMarket) quicknavMooreMarket.style.display = tieneAccesoMooreMarket ? '' : 'none';
}

function logAction(accion, entidad, detalle) {
  if (!currentUser || !fbRef) return;
  firebase.database().ref('holding-data/trazabilidad/'+Date.now()).set({
    usuario: currentUser.email, uid: currentUser.uid,
    accion, entidad, detalle: detalle||'', fecha: new Date().toISOString()
  });
}

// Aplicar autocomplete=off a TODOS los inputs del DOM globalmente (evita el
// menú de @ en el resto de la app), EXCEPTO en la pantalla de login y en
// cualquier campo que ya tenga un autocomplete intencionado (login,
// contraseñas nuevas...), para que el navegador pueda ofrecer guardar
// usuario/contraseña donde corresponda.
const AUTOCOMPLETE_RESPETADOS = ['username','current-password','new-password','email'];
document.addEventListener('focusin', e => {
  const el = e.target;
  if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')
      && !el.closest('#login-screen')
      && !AUTOCOMPLETE_RESPETADOS.includes(el.getAttribute('autocomplete'))) {
    el.setAttribute('autocomplete', 'off');
    el.setAttribute('autocorrect', 'off');
    el.setAttribute('autocapitalize', 'off');
    el.setAttribute('spellcheck', 'false');
  }
});


window.addEventListener('load', () => {
  const loginBtn   = document.getElementById('login-btn');
  const loginEmail = document.getElementById('login-email');
  const loginPass  = document.getElementById('login-password');
  const loginErr   = document.getElementById('login-error');
  const btnLogout  = document.getElementById('btn-logout');
  const toggleBtn  = document.getElementById('toggle-password');
  const toggleIcon = document.getElementById('toggle-password-icon');

  // Siempre mostrar login al cargar - Firebase decidirá si hay sesión activa
  showLogin();
  // Ocultar la app hasta que Firebase confirme autenticación
  const layout = document.querySelector('.layout');
  if (layout) layout.style.display = 'none';
  initFirebase();

  if (loginBtn) {
    const loginForm = document.getElementById('login-form');
    const doLogin = async (ev) => {
      ev?.preventDefault();
      const email = loginEmail?.value?.trim();
      const pass  = loginPass?.value;
      if (!email||!pass) { loginErr.textContent='Introduce email y contraseña.'; loginErr.style.display='block'; return; }
      loginBtn.disabled=true; loginBtn.textContent='Entrando...';
      try {
        const cred = await fbAuth.signInWithEmailAndPassword(email, pass);
        currentUser = cred.user;
        const snap = await firebase.database().ref('holding-data/usuarios/'+cred.user.uid).once('value');
        const ud = snap.val();
        currentRole = ud?.rol||'viewer';
        currentUserEmpresas = Array.isArray(ud?.empresas) ? ud.empresas : [];
        currentUserAccesoMyA = !!ud?.accesoMyA;
        currentUserAccesoCRM = !!ud?.accesoCRM;
        currentUserAccesoInmensia = !!ud?.accesoInmensia;
        currentUserAccesoMooreMarket = !!ud?.accesoMooreMarket;
        currentUserNombre = (ud?.nombre && ud.nombre.trim()) ? ud.nombre.trim() : (ud?.email || cred.user.email || '');
        // Si el usuario no existe en data.usuarios, crearlo automáticamente
        if (!ud) {
          const isFirstAdmin = !data.usuarios || Object.keys(data.usuarios).length === 0;
          if (!data.usuarios) data.usuarios = {};
        // Seed prescriptores Visalia si no existen
        if (!data.prescriptores || !data.prescriptores.length) {
          data.prescriptores = [{"nombre": "Fernando Urrutia", "rol": "Autónomo", "zona": "Norte (Cantabria, País Vasco, Asturias y Galicia)", "telefono": "673185375", "email": "furrutia@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": "Demo realizada junto con Alfredo Gargallo. Mario le envía propuesta de colaboración para MM."}, {"nombre": "Sergio Moreu", "rol": "Autónomo", "zona": "Catalunya y Aragón", "telefono": "664416430", "email": "smoreu@grupovisalia.com", "propuestaEnviada": "SÍ", "obs": ""}, {"nombre": "José Antonio Alzaga", "rol": "Empleado", "zona": "Castilla y León", "telefono": "692142557", "email": "jaalzaga@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Pendiente de que Mario le presente la propuesta."}, {"nombre": "Alfredo Gargallo", "rol": "Empleado", "zona": "Cargo intermedio", "telefono": "658950335", "email": "agargallo@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Demo realizada de Aifink y muy buena impresión. Le pasaremos propuesta."}, {"nombre": "Ángel / Javier", "rol": "Autónomo", "zona": "Madrid", "telefono": "", "email": "atello@grupovisalia.com / gmendivil@grupovisalia.com", "propuestaEnviada": "NO", "obs": "Tienen miedos a migración. Tienen 200 AAFF con media de 40 CCPP. Posible proveedor en Marketplace."}, {"nombre": "Clemente Gálve", "rol": "Director Comercial Zona Norte-Centro", "zona": "Todas", "telefono": "626315317", "email": "cgalve@grupovisalia.com", "propuestaEnviada": "", "obs": "Director comercial zona Norte-Centro. En contacto con Mariano, pasa AAFF de confianza."}, {"nombre": "Iñaki (Equipo Urrutia)", "rol": "50% Visalia / 50% empresa Urrutia", "zona": "Álava", "telefono": "686403478", "email": "igaldos@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Ángel (Equipo Urrutia)", "rol": "Autónomo", "zona": "Asturias y Huelva", "telefono": "605919923", "email": "avazquez@grupovisalia.com", "propuestaEnviada": "", "obs": ""}, {"nombre": "Eufemia Vigo", "rol": "Delegada Comercial Madrid", "zona": "Madrid / Levante", "telefono": "669074954", "email": "evigo@grupovisalia.com", "propuestaEnviada": "", "obs": "Lleva Levante. AAFF con 1.000 CCPP tentado por otras plataformas. Demo realizada, muy satisfecha."}];
          fbRef.child('prescriptores').set(data.prescriptores);
        }
          data.usuarios[cred.user.uid] = {
            email: cred.user.email,
            nombre: cred.user.displayName || '',
            cargo: '',
            rol: isFirstAdmin ? 'admin' : 'viewer',
            empresas: []
          };
          currentRole = isFirstAdmin ? 'admin' : 'viewer';
          firebase.database().ref('holding-data/usuarios/'+cred.user.uid).set(data.usuarios[cred.user.uid]);
        }
        hideLogin(); applyRoleUI(); render();
        logAction('LOGIN','sistema','Inicio de sesión');
      } catch(err) {
        const msgs = {'auth/user-not-found':'Usuario no encontrado.','auth/wrong-password':'Contraseña incorrecta.','auth/invalid-email':'Email no válido.','auth/invalid-credential':'Email o contraseña incorrectos.'};
        loginErr.textContent = msgs[err.code]||'Error al iniciar sesión.';
        loginErr.style.display='block';
      } finally { loginBtn.disabled=false; loginBtn.textContent='Entrar'; }
    };
    // Enviar el <form> (en vez de solo escuchar el click del botón) es lo que
    // permite al navegador reconocer esto como un login real y ofrecer
    // guardar el usuario/contraseña. El botón es type="submit" dentro del
    // formulario, así que un click en él o pulsar Enter en los campos
    // dispara este mismo evento 'submit'.
    if (loginForm) loginForm.addEventListener('submit', doLogin);
    else loginBtn.addEventListener('click', doLogin); // fallback por si el form no existe
  }

  if (toggleBtn && loginPass) {
    toggleBtn.addEventListener('click', () => {
      const hidden = loginPass.type==='password';
      loginPass.type = hidden?'text':'password';
      if (toggleIcon) toggleIcon.className = hidden?'ti ti-eye-off':'ti ti-eye';
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      logAction('LOGOUT','sistema','Cierre de sesión');
      await fbAuth.signOut();
      showLogin();
    });
  }

  // Listeners CRM
  document.getElementById('btn-new-crm')?.addEventListener('click',()=>openModalCRM(null));
  document.getElementById('btn-new-crm-sidebar')?.addEventListener('click',()=>{ switchTab('crm'); setTimeout(()=>openModalCRM(null),50); });
  document.getElementById('crm-filter-resp')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-aifink')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-normativa')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-prescriptor')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-filter-motivo')?.addEventListener('change',()=>renderCRMFiltrosTabla());
  document.getElementById('crm-dash-filter-resp')?.addEventListener('change',()=>renderCRMFiltrosDashboard());
  document.getElementById('crm-dash-filter-prescriptor')?.addEventListener('change',()=>renderCRMFiltrosDashboard());
  document.getElementById('mya-pipe-filter-tier')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-etapa')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-gestor')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-subadvisor')?.addEventListener('change',()=>renderMyAPipeline());
  document.getElementById('mya-pipe-filter-empresa')?.addEventListener('change',()=>renderMyAPipeline());
});

/* ═══════════════════════════════════════════════════
   MODAL CUSTOM (para usuarios, visitas, OKRs)
   ═══════════════════════════════════════════════════ */

let _modalCustomCallback = null;

function openModalCustom(title, body) {
  // NO resetear _modalCustomCallback aquí — se asigna justo después de llamar esta función
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
  // Desactivar autocompletado del navegador en todos los campos del modal
  document.querySelectorAll('#modal-body input, #modal-body textarea, #modal-body select').forEach(el => {
    el.setAttribute('autocomplete', 'off');
  });
}



/* ═══════════════════════════════════════════════════
   GESTIÓN DE USUARIOS
   ═══════════════════════════════════════════════════ */

function renderUsuariosConfig() {
  const card = document.getElementById('usuarios-config-card');
  const esAdmin = currentRole === 'admin';
  if (card) card.style.display = esAdmin ? '' : 'none';
  if (!esAdmin) return;
  const container = document.getElementById('usuarios-list');
  if (!container) return;
  const usuarios = data.usuarios || {};
  const uids = Object.keys(usuarios).filter(k => usuarios[k] && typeof usuarios[k] === 'object');

  const RCOL = {
    admin:  {bg:'#EDE9FE', color:'#5B21B6', label:'👑 Admin'},
    editor: {bg:'#DBEAFE', color:'#1D4ED8', label:'✏️ Editor'},
    viewer: {bg:'#F3F4F6', color:'#374151', label:'👁 Viewer'}
  };

  let html = `<div style="overflow-x:auto;">
    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead>
        <tr style="background:var(--bg);border-bottom:2px solid var(--border);">
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Nombre</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Email</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Cargo</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Perfil</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">Empresas autorizadas</th>
          <th style="text-align:left;padding:10px 12px;color:var(--muted);font-weight:600;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;white-space:nowrap;">Módulos con acceso</th>
          <th style="padding:10px 12px;width:70px;"></th>
        </tr>
      </thead>
      <tbody>`;

  if (!uids.length) {
    html += `<tr><td colspan="7" style="padding:24px;color:var(--muted);text-align:center;font-style:italic;">
      No hay usuarios. Pulsa "+ Nuevo usuario" para añadir.
    </td></tr>`;
  } else {
    // Ordenar: admins primero, luego editors, luego viewers, luego sin rol
    const orden = {admin:0, editor:1, viewer:2};
    const sorted = [...uids].sort((a,b) => {
      const ra = orden[usuarios[a]?.rol] ?? 3;
      const rb = orden[usuarios[b]?.rol] ?? 3;
      return ra - rb || (usuarios[a]?.nombre||'').localeCompare(usuarios[b]?.nombre||'');
    });

    // Módulos con permiso propio (independiente de las empresas asignadas)
    const MODULOS = [
      { campo: 'accesoMyA',         label: 'M&A',          icon: 'ti-building-bank' },
      { campo: 'accesoCRM',         label: 'CRM',           icon: 'ti-users' },
      { campo: 'accesoInmensia',    label: 'Inmensia',      icon: 'ti-building-community' },
      { campo: 'accesoMooreMarket', label: 'Moore Market',  icon: 'ti-building-store' },
    ];

    sorted.forEach(k => {
      const u = usuarios[k] || {};
      const emps = Array.isArray(u.empresas) ? u.empresas : [];
      const rc = RCOL[u.rol] || {bg:'#F3F4F6', color:'#374151', label:'—'};
      const sinAuth = u._sinAuth;
      const esAdminFila = u.rol === 'admin';

      // Empresas: mostrar todas como chips pequeños
      const empsHtml = emps.length
        ? emps.map(e => `<span style="display:inline-block;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:1px 7px;font-size:11px;margin:1px 2px 1px 0;white-space:nowrap;">${esc(e)}</span>`).join('')
        : `<span style="font-size:11px;color:var(--muted);font-style:italic;">${u.rol==='admin'?'Todas (admin)':'Sin restricción'}</span>`;

      // Módulos: chips clicables que activan/desactivan el permiso al instante,
      // sin necesidad de abrir el editor de usuario.
      const modulosHtml = MODULOS.map(m => {
        const activo = esAdminFila || !!u[m.campo];
        const disabled = esAdminFila; // el admin siempre tiene acceso a todo
        return `<button type="button"
          onclick="${disabled ? '' : `toggleAccesoModulo('${k}','${m.campo}')`}"
          title="${disabled ? 'Admin ve todo' : (activo ? 'Clic para quitar el acceso a ' + m.label : 'Clic para dar acceso a ' + m.label)}"
          style="display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:600;padding:3px 9px 3px 7px;border-radius:20px;margin:2px 3px 2px 0;border:1px solid ${activo ? 'transparent' : 'var(--border)'};background:${activo ? 'var(--purple-l)' : 'var(--bg)'};color:${activo ? 'var(--purple)' : 'var(--muted)'};cursor:${disabled ? 'default' : 'pointer'};white-space:nowrap;">
          <i class="ti ${activo ? 'ti-check' : m.icon}" style="font-size:12px;" aria-hidden="true"></i>${esc(m.label)}
        </button>`;
      }).join('');

      html += `<tr style="border-bottom:1px solid var(--border);" onmouseover="this.style.background='var(--surface)'" onmouseout="this.style.background=''">
        <td style="padding:10px 12px;">
          <div style="font-weight:600;font-size:13px;">${esc(u.nombre||'—')}</div>
          ${sinAuth ? '<div style="font-size:10px;color:var(--purple);margin-top:2px;">⚠ Sin acceso a la app</div>' : ''}
        </td>
        <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(u.email||'—')}</td>
        <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(u.cargo||'—')}</td>
        <td style="padding:10px 12px;">
          <span style="display:inline-block;font-size:11px;font-weight:600;padding:3px 10px;border-radius:20px;background:${rc.bg};color:${rc.color};white-space:nowrap;">${rc.label}</span>
        </td>
        <td style="padding:10px 12px;line-height:1.8;">${empsHtml}</td>
        <td style="padding:10px 12px;line-height:2.2;">${modulosHtml}</td>
        <td style="padding:10px 12px;text-align:right;">
          <button onclick="abrirEditorUsuario('${k}')" class="btn-sm" title="Editar ${k}">
            <i class="ti ti-edit" style="font-size:12px;" aria-hidden="true"></i>
          </button>
        </td>
      </tr>`;
    });
  }

  html += `</tbody></table></div>`;
  container.innerHTML = html;

  const btnAdd = document.getElementById('btn-add-usuario');
  if (btnAdd) {
    const newBtn = btnAdd.cloneNode(true);
    btnAdd.parentNode.replaceChild(newBtn, btnAdd);
    newBtn.addEventListener('click', () => abrirEditorUsuario(null));
  }
}

// Activa/desactiva un permiso de módulo directamente desde la tabla de
// usuarios (Configuración → Usuarios), sin necesidad de abrir el editor.
const MODULOS_LABEL = {
  accesoMyA: 'M&A', accesoCRM: 'CRM', accesoInmensia: 'Inmensia', accesoMooreMarket: 'Moore Market'
};
function toggleAccesoModulo(uid, campo) {
  if (currentRole !== 'admin') return;
  const u = data.usuarios?.[uid];
  if (!u) return;
  const nuevoValor = !u[campo];
  u[campo] = nuevoValor;
  saveData();
  logAction(nuevoValor ? 'CONCEDER ACCESO' : 'QUITAR ACCESO', 'Usuario', `${u.nombre || u.email || uid} — ${MODULOS_LABEL[campo] || campo}`);
  renderUsuariosConfig();
  // Si es el propio usuario logueado, refrescar su sesión en memoria y el menú
  if (currentUser && currentUser.uid === uid) {
    if (campo === 'accesoMyA') currentUserAccesoMyA = nuevoValor;
    if (campo === 'accesoCRM') currentUserAccesoCRM = nuevoValor;
    if (campo === 'accesoInmensia') currentUserAccesoInmensia = nuevoValor;
    if (campo === 'accesoMooreMarket') currentUserAccesoMooreMarket = nuevoValor;
    applyRoleUI();
  }
  showToast(nuevoValor ? `Acceso a ${MODULOS_LABEL[campo]||campo} concedido` : `Acceso a ${MODULOS_LABEL[campo]||campo} retirado`);
}

// Editor de usuario — usa el modal con campos claros y guarda correctamente
function abrirEditorUsuario(uid) {
  const u = uid ? (data.usuarios?.[uid] || {}) : {};
  const asignadas = Array.isArray(u.empresas) ? u.empresas : [];

  const empresasHTML = (data.empresas || []).map(emp => `
    <label style="display:flex;align-items:center;gap:10px;padding:7px 4px;border-bottom:1px solid var(--border);cursor:pointer;font-size:13px;">
      <input type="checkbox" value="${esc(emp)}" ${asignadas.includes(emp) ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
      <span>${esc(emp)}</span>
    </label>`).join('');

  const body = `
    <div class="form-row">
      <div class="form-group">
        <label>Nombre</label>
        <input id="eu-nombre" autocomplete="off" value="${esc(u.nombre||'')}" placeholder="Nombre completo">
      </div>
      <div class="form-group">
        <label>Cargo</label>
        <input id="eu-cargo" autocomplete="off" value="${esc(u.cargo||'')}" placeholder="Ej. Director, Gestor...">
      </div>
    </div>
    <div class="form-group">
      <label>Email${uid ? '' : ' *'}</label>
      <input id="eu-email" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="email" value="${esc(u.email||'')}" placeholder="usuario@empresa.com">
    </div>
    <div class="form-group">
      <label>${uid ? 'Nueva contraseña (vacío = no cambiar)' : 'Contraseña *'}</label>
      <input id="eu-pass" autocomplete="new-password" type="password" placeholder="••••••••">
    </div>
    <div class="form-group">
      <label>Nivel de acceso</label>
      <select id="eu-rol" style="width:100%;">
        <option value="viewer" ${(!u.rol||u.rol==='viewer')?'selected':''}>👁 Viewer — solo lectura</option>
        <option value="editor" ${u.rol==='editor'?'selected':''}>✏️ Editor — crea proyectos y tareas</option>
        <option value="admin"  ${u.rol==='admin'?'selected':''}>👑 Admin — acceso total</option>
      </select>
    </div>
    <div class="form-group" id="eu-empresas-wrap">
      <label>Empresas con acceso</label>
      <p style="font-size:12px;color:var(--muted);margin:0 0 6px;">Solo verá la información de las empresas marcadas. Admin ve todo.</p>
      <div id="eu-empresas-list" style="border:1px solid var(--border);border-radius:var(--r);max-height:220px;overflow-y:auto;padding:0 4px;">
        ${empresasHTML}
      </div>
    </div>
    <div class="form-group" id="eu-mya-wrap">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="eu-acceso-mya" ${u.accesoMyA ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
        Acceso al módulo M&amp;A
      </label>
      <p style="font-size:12px;color:var(--muted);margin:4px 0 0;">Permiso independiente de las empresas asignadas — se concede a la persona, no a una empresa. Admin lo tiene siempre.</p>
    </div>
    <div class="form-group" id="eu-crm-wrap">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="eu-acceso-crm" ${u.accesoCRM ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
        Acceso al módulo CRM (Aifink / Moore Market)
      </label>
      <p style="font-size:12px;color:var(--muted);margin:4px 0 0;">Permiso independiente de las empresas asignadas — se concede a la persona, no a una empresa. Admin lo tiene siempre.</p>
    </div>
    <div class="form-group" id="eu-inmensia-wrap">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="eu-acceso-inmensia" ${u.accesoInmensia ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
        Acceso al módulo Inmensia
      </label>
      <p style="font-size:12px;color:var(--muted);margin:4px 0 0;">Permiso independiente de las empresas asignadas — se concede a la persona, no a una empresa. Admin lo tiene siempre.</p>
    </div>
    <div class="form-group" id="eu-mooremarket-wrap">
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="eu-acceso-mooremarket" ${u.accesoMooreMarket ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple);">
        Acceso al módulo Moore Market (Dashboard General)
      </label>
      <p style="font-size:12px;color:var(--muted);margin:4px 0 0;">Permiso independiente de las empresas asignadas — se concede a la persona, no a una empresa. Admin lo tiene siempre.</p>
    </div>
    ${uid ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="eliminarUsuario('${uid}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar usuario
      </button>
    </div>` : ''}`;

  // Abrir modal
  document.getElementById('modal-title').textContent = uid ? 'Editar usuario' : 'Nuevo usuario';
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-bg').style.display = 'flex';
  setTimeout(() => {
    document.querySelectorAll('#modal-body input, #modal-body textarea').forEach(el => {
      el.setAttribute('autocomplete', 'off');
    });
  }, 10);
  document.querySelectorAll('#modal-body input, #modal-body textarea').forEach(el => {
    el.setAttribute('autocomplete', 'off');
  });

  // Ocultar lista empresas si es Admin
  setTimeout(() => {
    const selRol = document.getElementById('eu-rol');
    const wrap = document.getElementById('eu-empresas-wrap');
    const wrapMyA = document.getElementById('eu-mya-wrap');
    const wrapCRM = document.getElementById('eu-crm-wrap');
    const wrapInmensia = document.getElementById('eu-inmensia-wrap');
    const wrapMooreMarket = document.getElementById('eu-mooremarket-wrap');
    const toggle = () => {
      const esAdmin = selRol?.value === 'admin';
      if (wrap) wrap.style.opacity = esAdmin ? '0.4' : '1';
      if (wrapMyA) wrapMyA.style.opacity = esAdmin ? '0.4' : '1';
      if (wrapCRM) wrapCRM.style.opacity = esAdmin ? '0.4' : '1';
      if (wrapInmensia) wrapInmensia.style.opacity = esAdmin ? '0.4' : '1';
      if (wrapMooreMarket) wrapMooreMarket.style.opacity = esAdmin ? '0.4' : '1';
    };
    toggle();
    selRol?.addEventListener('change', toggle);
  }, 80);

  // Asignar callback de guardado
  _modalCustomCallback = async () => {
    const nombre = document.getElementById('eu-nombre')?.value?.trim() || '';
    const cargo  = document.getElementById('eu-cargo')?.value?.trim() || '';
    const email  = document.getElementById('eu-email')?.value?.trim() || '';
    const pass   = document.getElementById('eu-pass')?.value || '';
    const rol    = document.getElementById('eu-rol')?.value || 'viewer';
    const emps   = rol === 'admin' ? [] :
      Array.from(document.querySelectorAll('#eu-empresas-list input:checked')).map(cb => cb.value);
    const accesoMyA = document.getElementById('eu-acceso-mya')?.checked || false;
    const accesoCRM = document.getElementById('eu-acceso-crm')?.checked || false;
    const accesoInmensia = document.getElementById('eu-acceso-inmensia')?.checked || false;
    const accesoMooreMarket = document.getElementById('eu-acceso-mooremarket')?.checked || false;

    if (!uid && !email) { showToast('El email es obligatorio'); return; }
    if (!uid && !pass)  { showToast('La contraseña es obligatoria'); return; }

    try {
      let targetUid = uid;
      // Si es una persona migrada (_sinAuth) y tiene email+pass, crear cuenta Auth
      const esSinAuth = uid && u._sinAuth && email && pass;

      if (!uid || esSinAuth) {
        // Crear en Firebase Auth usando segunda instancia para no perder sesión Admin
        const _appName = 'secondary_' + Date.now();
        const _secondApp = firebase.initializeApp(FIREBASE_CONFIG, _appName);
        const _secondAuth = _secondApp.auth();
        try {
          const cred = await _secondAuth.createUserWithEmailAndPassword(email, pass);
          targetUid = cred.user.uid;
          await _secondAuth.signOut();
        } catch(authErr) {
          await _secondApp.delete();
          if (authErr.code === 'auth/email-already-in-use') {
            // El usuario ya existe en Firebase Auth — buscar su UID en data.usuarios
            const existing = Object.entries(data.usuarios || {}).find(([k,v]) => v.email === email);
            if (existing) {
              targetUid = existing[0];
              showToast('ℹ️ Email ya registrado — actualizando datos del usuario');
            } else {
              // Existe en Auth pero no en data.usuarios — hacer sign-in temporal para obtener UID
              showToast('Error: este email ya existe en Firebase Auth pero no en la base de datos. Contacta al administrador.');
              return;
            }
          } else {
            throw authErr;
          }
        }
        if (!targetUid) return;
        try { await _secondApp.delete(); } catch(e) {}
      }
      if (!data.usuarios) data.usuarios = {};
      const usuarioData = {
        email: email || u.email || '',  // usar el email del formulario siempre
        nombre, cargo, rol, empresas: emps, accesoMyA, accesoCRM, accesoInmensia, accesoMooreMarket
        // _sinAuth se elimina al asignar Auth real
      };
      // Si era entrada sin Auth y ahora tiene UID real, eliminar la entrada antigua
      if (esSinAuth && targetUid !== uid) {
        delete data.usuarios[uid];
        fbRef.child('usuarios').child(uid).remove();
      }
      data.usuarios[targetUid] = usuarioData;

      // Guardar SOLO el nodo del usuario, no todo data
      // Esto evita conflictos con el listener onValue
      await new Promise((res, rej) => {
        if (fbConnected && fbRef) {
          fbRef.child('usuarios').child(targetUid).set(usuarioData, err => err ? rej(err) : res());
        } else {
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); res(); } catch(e) { rej(e); }
        }
      });
      closeModal();
      renderUsuariosConfig();
      showToast(uid ? 'Usuario actualizado ✓' : 'Usuario creado ✓');
      logAction(uid ? 'EDITAR' : 'CREAR', 'usuario', email || u.email);
    } catch(err) {
      console.error('Error guardando usuario:', err);
      showToast('Error: ' + (err.message || err.code || String(err)));
    }
  };
}

function enviarResetPassword(email) {
  if (!email) { showToast('Este usuario no tiene email configurado'); return; }
  if (!fbAuth) { showToast('Firebase no disponible'); return; }
  fbAuth.sendPasswordResetEmail(email)
    .then(() => showToast('📧 Email de restablecimiento enviado a ' + email))
    .catch(err => showToast('Error: ' + (err.message || err.code)));
}

function enviarResetPassword(email) {
  if (!email) { showToast('Este usuario no tiene email configurado'); return; }
  if (!fbAuth) { showToast('Firebase no disponible'); return; }
  fbAuth.sendPasswordResetEmail(email)
    .then(() => showToast('📧 Email enviado a ' + email))
    .catch(err => showToast('Error: ' + (err.message || err.code)));
}


function eliminarUsuario(uid) {
  if (!confirm('¿Eliminar este usuario? Esta acción no se puede deshacer.')) return;
  if (!data.usuarios) { showToast('Error: no hay usuarios cargados'); return; }
  if (!uid) { showToast('Error: uid inválido'); return; }

  if (!dataFirebaseLoaded) { showToast('Espera a que carguen los datos'); return; }
  const nombreUsuario = data.usuarios[uid]?.nombre || data.usuarios[uid]?.email || uid;

  // Eliminar del objeto local
  delete data.usuarios[uid];

  const onSuccess = () => {
    closeModal();
    renderUsuariosConfig();
    showToast('Usuario "' + nombreUsuario + '" eliminado ✓');
    logAction('ELIMINAR', 'usuario', nombreUsuario);
  };

  const onError = (err) => {
    // Si Firebase falla, restaurar el usuario localmente
    showToast('Error Firebase: ' + (err?.message || err?.code || String(err)));
    console.error('Error al eliminar usuario:', err);
  };

  if (fbConnected && fbRef) {
    // Guardar el objeto usuarios completo sin el uid eliminado
    // Este método es el más compatible con todas las reglas de Firebase
    fbRef.child('usuarios').set(data.usuarios)
      .then(onSuccess)
      .catch(err => {
        console.error('Intento 1 fallido:', err);
        // Intento 2: usar update con null para ese nodo
        const update = {};
        update['usuarios/' + uid] = null;
        fbRef.root ? fbRef.root.update(update).then(onSuccess).catch(onError)
                   : onError(err);
      });
  } else {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch(e) {}
    onSuccess();
  }
}

function openModalUsuario(uid) {
  const u = uid ? (data.usuarios?.[uid]||{}) : {};
  const asignadas = Array.isArray(u.empresas) ? u.empresas : [];
  const empresasOpts = (data.empresas||[]).map(emp=>`
    <label style="display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer;padding:8px 4px;border-bottom:1px solid var(--border);">
      <input type="checkbox" value="${esc(emp)}" ${asignadas.includes(emp)?'checked':''} style="width:16px;height:16px;cursor:pointer;">
      <span>${esc(emp)}</span>
    </label>`).join('');
  const body = `
    <div class="form-row">
      <div class="form-group"><label>Nombre</label>
        <input id="f-user-nombre" value="${esc(u.nombre||'')}" placeholder="Nombre completo">
      </div>
      <div class="form-group"><label>Cargo / Puesto</label>
        <input id="f-user-cargo" value="${esc(u.cargo||'')}" placeholder="Ej. Director, Gestor...">
      </div>
    </div>
    <div class="form-group"><label>Email ${uid?'':'*'}</label>
      <input id="f-user-email" type="email" autocomplete="off" value="${esc(u.email||'')}" placeholder="usuario@empresa.com" ${uid?'disabled style="opacity:0.7;background:var(--bg);"':''}>
    </div>
    <div class="form-group"><label>${uid?'Nueva contraseña (vacío = no cambiar)':'Contraseña *'}</label>
      <input id="f-user-password" type="password" placeholder="••••••••">
    </div>
    <div class="form-group"><label>Nivel de acceso</label>
      <select id="f-user-rol">
        <option value="viewer" ${(!u.rol||u.rol==='viewer')?'selected':''}>👁 Viewer — solo lectura</option>
        <option value="editor" ${u.rol==='editor'?'selected':''}>✏️ Editor — crea proyectos y tareas</option>
        <option value="admin"  ${u.rol==='admin'?'selected':''}>👑 Admin — acceso total</option>
      </select>
    </div>
    <div class="form-group" id="f-empresas-section">
      <label>Empresas con acceso</label>
      <p style="font-size:12px;color:var(--muted);margin:0 0 8px;">Solo ve información de las empresas seleccionadas. Los Admins ven todo.</p>
      <div style="border:1px solid var(--border);border-radius:var(--r);max-height:220px;overflow-y:auto;" id="f-user-empresas-list">
        ${empresasOpts}
      </div>
    </div>
    ${uid?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteUsuario('${uid}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar usuario</button></div>`:''}`;

  openModalCustom(uid?'Editar usuario':'Nuevo usuario', body);

  _modalCustomCallback = async () => {
    const email = document.getElementById('f-user-email')?.value?.trim();
    const pass  = document.getElementById('f-user-password')?.value;
    const rol   = document.getElementById('f-user-rol')?.value;
    const emps  = rol==='admin' ? [] : Array.from(document.querySelectorAll('#f-user-empresas-list input:checked')).map(cb=>cb.value);
    if (!uid && (!email||!pass)) { showToast('Email y contraseña son obligatorios'); return; }
    const nombre = document.getElementById('f-user-nombre')?.value?.trim()||'';
    try {
      if (!uid) {
        // Crear segunda instancia de Firebase para no perder sesión del Admin
        const secondApp = firebase.initializeApp(FIREBASE_CONFIG, 'secondApp_' + Date.now());
        const secondAuth = secondApp.auth();
        let newUid;
        try {
          const cred = await secondAuth.createUserWithEmailAndPassword(email, pass);
          newUid = cred.user.uid;
          await secondAuth.signOut();
        } finally {
          await secondApp.delete();
        }
        if (!data.usuarios) data.usuarios={};
        const cargo = document.getElementById('f-user-cargo')?.value?.trim()||'';
        data.usuarios[newUid] = {email, nombre, cargo, rol, empresas:emps};
        logAction('CREAR','usuario',`${email} (${rol})`);
      } else {
        if (!data.usuarios) data.usuarios={};
        const cargo = document.getElementById('f-user-cargo')?.value?.trim()||'';
        data.usuarios[uid] = {email:u.email, nombre, cargo, rol, empresas:emps};
        logAction('EDITAR','usuario',`${u.email} → ${rol}`);
      }
      saveData(); closeModal(); renderUsuariosConfig();
      showToast(uid?'Usuario actualizado':'Usuario creado');
    } catch(err) { showToast('Error: '+(err.message||err.code)); }
  };

  setTimeout(()=>{
    const sr=document.getElementById('f-user-rol');
    const se=document.getElementById('f-empresas-section');
    const toggle=()=>{ if(sr&&se) se.style.opacity=sr.value==='admin'?'0.4':'1'; };
    toggle(); sr?.addEventListener('change',toggle);
  },100);
}

function deleteUsuario(uid) {
  if (!confirm('¿Eliminar este usuario?')) return;
  eliminarUsuario(uid);
}

/* ═══════════════════════════════════════════════════
   DRIVE EN CONFIGURACIÓN
   ═══════════════════════════════════════════════════ */

function renderDriveLinks() {
  const container = document.getElementById('drive-links-list');
  if (!container) return;
  const driveLinks = data.driveLinks || {};
  container.innerHTML = (data.empresas||[]).map(emp => {
    const url = driveLinks[emp]||'';
    return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
      <span style="min-width:180px;font-size:13px;font-weight:500;">${esc(emp)}</span>
      <input type="text" class="drive-link-input" data-empresa="${esc(emp)}" value="${esc(url)}" placeholder="https://drive.google.com/drive/folders/..." style="flex:1;font-size:12px;" ${can('canConfig')?'':'disabled'}>
      ${can('canConfig')?`<button class="btn-sm btn-drive-save" data-empresa="${esc(emp)}"><i class="ti ti-check"></i></button>`:''}
    </div>`;
  }).join('');
  container.querySelectorAll('.btn-drive-save').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const emp = btn.dataset.empresa;
      const url = container.querySelector(`.drive-link-input[data-empresa="${emp}"]`)?.value?.trim()||'';
      if (!data.driveLinks) data.driveLinks={};
      data.driveLinks[emp]=url;
      saveData(); showToast('Link Drive actualizado');
      logAction('EDITAR','Drive',emp);
    });
  });
}

/* ─── Manuales / Procesos — 3 espacios fijos (Configuración) ──── */
function renderDocSlots(tipo) {
  // tipo: 'manuales' | 'procesos'
  const container = document.getElementById(tipo + '-list');
  if (!container) return;
  const items = data[tipo] || [];
  const singular = tipo === 'manuales' ? 'Manual' : 'Proceso';
  let html = '';
  for (let i = 0; i < 3; i++) {
    const it = items[i] || {};
    html += `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
      <span style="min-width:70px;font-size:13px;font-weight:500;">${singular} ${i + 1}</span>
      <input type="text" class="doc-slot-titulo" data-tipo="${tipo}" data-idx="${i}" value="${esc(it.titulo || '')}" placeholder="Título…" style="flex:1;min-width:140px;font-size:12px;" ${can('canConfig') ? '' : 'disabled'}>
      <input type="text" class="doc-slot-url" data-tipo="${tipo}" data-idx="${i}" value="${esc(it.url || '')}" placeholder="https://…" style="flex:2;min-width:180px;font-size:12px;" ${can('canConfig') ? '' : 'disabled'}>
      ${can('canConfig') ? `<button class="btn-sm btn-doc-slot-save" data-tipo="${tipo}" data-idx="${i}"><i class="ti ti-check" aria-hidden="true"></i></button>` : ''}
    </div>`;
  }
  container.innerHTML = html;
  container.querySelectorAll('.btn-doc-slot-save').forEach(btn => {
    btn.addEventListener('click', () => {
      const tipo2 = btn.dataset.tipo;
      const idx = +btn.dataset.idx;
      const titulo = container.querySelector(`.doc-slot-titulo[data-tipo="${tipo2}"][data-idx="${idx}"]`)?.value?.trim() || '';
      let url = container.querySelector(`.doc-slot-url[data-tipo="${tipo2}"][data-idx="${idx}"]`)?.value?.trim() || '';
      if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      if (!data[tipo2]) data[tipo2] = [];
      if (!titulo && !url) {
        data[tipo2][idx] = null; // vaciar el espacio
      } else {
        data[tipo2][idx] = { titulo, url };
      }
      saveData();
      logAction('EDITAR', tipo2 === 'manuales' ? 'Manual' : 'Proceso', `${tipo2} ${idx + 1}`);
      showToast('Guardado');
    });
  });
}

function renderManualesProcesos() {
  renderDocSlots('manuales');
  renderDocSlots('procesos');
}

/* ─── Tutoriales y Procesos — vista pública ──────────────────── */
function renderDocsGrid(tipo, gridId) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  const items = (data[tipo] || []).filter(it => it && it.titulo && it.url);
  if (!items.length) {
    grid.innerHTML = `<p style="color:var(--muted);font-size:14px;">No hay ${tipo === 'manuales' ? 'manuales' : 'procesos'} disponibles todavía.</p>`;
    return;
  }
  grid.innerHTML = items.map(it => `
    <div onclick="window.open('${esc(it.url)}','_blank')" style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:20px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;" onmouseover="this.style.borderColor='#4C45A5'" onmouseout="this.style.borderColor='var(--border)'">
      <i class="ti ${tipo === 'manuales' ? 'ti-book' : 'ti-list-check'}" style="font-size:32px;color:var(--purple);" aria-hidden="true"></i>
      <p style="font-size:13px;font-weight:500;color:var(--text);margin:0;">${esc(it.titulo)}</p>
      <p style="font-size:12px;color:var(--purple);margin:0;"><i class="ti ti-external-link" style="font-size:11px;" aria-hidden="true"></i> Abrir documento</p>
    </div>`).join('');
}

function renderTutoriales() {
  renderDocsGrid('manuales', 'tutoriales-manuales-grid');
  renderDocsGrid('procesos', 'tutoriales-procesos-grid');
}


/* ─── Documentación / Drive ─────────────────────── */
function renderDocumentacion() {
  const grid = document.getElementById('drive-cards-grid');
  if (!grid) return;
  const driveLinks = data.driveLinks || {};
  // Admin siempre ve todas las empresas
  const empresas = currentRole === 'admin' ? (data.empresas || []) : getUserEmpresas();
  console.log('renderDocumentacion - rol:', currentRole, 'empresas:', empresas.length, 'driveLinks:', Object.keys(driveLinks));
  const conLink  = empresas.filter(e=>driveLinks[e]);
  const sinLink  = empresas.filter(e=>!driveLinks[e]);
  let html = '';
  conLink.forEach(emp=>{
    const url=driveLinks[emp];
    html+=`<div onclick="window.open('${esc(url)}','_blank')" style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:20px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;" onmouseover="this.style.borderColor='#4C45A5'" onmouseout="this.style.borderColor='var(--border)'">
      <i class="ti ti-brand-google-drive" style="font-size:32px;color:#1a73e8;" aria-hidden="true"></i>
      <p style="font-size:13px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
      <p style="font-size:12px;color:var(--purple);margin:0;"><i class="ti ti-external-link" style="font-size:11px;" aria-hidden="true"></i> Abrir en Drive</p>
    </div>`;
  });
  if (currentRole==='admin') {
    sinLink.forEach(emp=>{
      html+=`<div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:20px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;opacity:0.4;">
        <i class="ti ti-folder-off" style="font-size:32px;color:var(--muted);" aria-hidden="true"></i>
        <p style="font-size:13px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
        <p style="font-size:12px;color:var(--muted);margin:0;">Sin carpeta configurada</p>
      </div>`;
    });
  }
  if (!html) html='<p style="color:var(--muted);font-size:14px;">No hay carpetas de Drive configuradas. El administrador puede añadirlas desde Configuración.</p>';
  grid.innerHTML = html;
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fill,minmax(160px,1fr))';
  grid.style.gap = '16px';
}

/* ═══════════════════════════════════════════════════
   DRIVE EN DASHBOARD
   ═══════════════════════════════════════════════════ */

function renderDriveDashboard() {
  const section = document.getElementById('drive-dashboard-section');
  const grid    = document.getElementById('drive-dashboard-grid');
  if (!section||!grid) return;
  const driveLinks = data.driveLinks||{};
  const empresas = getUserEmpresas();
  const conLink  = empresas.filter(e=>driveLinks[e]);
  const sinLink  = empresas.filter(e=>!driveLinks[e]);
  section.style.display = empresas.length ? '' : 'none';
  let html = '';
  conLink.forEach(emp=>{
    const url = driveLinks[emp];
    html+=`<div onclick="window.open('${esc(url)}','_blank')" style="background:var(--surface);border:0.5px solid var(--border);border-radius:var(--r);padding:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;" onmouseover="this.style.borderColor='#4C45A5'" onmouseout="this.style.borderColor='var(--border)'">
      <i class="ti ti-brand-google-drive" style="font-size:26px;color:#1a73e8;" aria-hidden="true"></i>
      <p style="font-size:11px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
      <p style="font-size:10px;color:var(--purple);margin:0;"><i class="ti ti-external-link" style="font-size:10px;" aria-hidden="true"></i> Abrir</p>
    </div>`;
  });
  if (currentRole==='admin') {
    sinLink.forEach(emp=>{
      html+=`<div style="background:var(--surface);border:0.5px solid var(--border);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;opacity:0.4;">
        <i class="ti ti-folder-off" style="font-size:26px;color:var(--muted);" aria-hidden="true"></i>
        <p style="font-size:11px;font-weight:500;color:var(--text);margin:0;">${esc(emp)}</p>
        <p style="font-size:10px;color:var(--muted);margin:0;">Sin configurar</p>
      </div>`;
    });
  }
  grid.innerHTML = html;
}

/* ═══════════════════════════════════════════════════
   FILTROS POR EMPRESA EN RENDERS
   ═══════════════════════════════════════════════════ */

function syncEmpresaFilters() {
  const empresasVisibles = getUserEmpresas();
  // Rellenar todos los selectores de empresa
  ['filter-empresa-dash','filter-empresa','filt-e-empresa','filt-p-empresa','filt-t-empresa'].forEach(id=>{
    const sel=document.getElementById(id);
    if(!sel) return;
    const cur=sel.value;
    sel.innerHTML='<option value="">Todas las empresas</option>'+
      empresasVisibles.map(e=>`<option value="${esc(e)}"${cur===e?' selected':''}>${esc(e)}</option>`).join('');
  });
  // Rellenar TODOS los selectores de responsable con los usuarios actuales
  const nombresUsuarios = getUsuariosNombres();
  const optsResp = '<option value="">Todos los responsables</option>' +
    nombresUsuarios.map(p=>`<option value="${esc(p)}">${esc(p)}</option>`).join('');
  ['filter-resp-dash','filter-empresa-resp','filt-e-responsable','filt-p-responsable','filt-t-responsable','okr-filter-resp'].forEach(id=>{
    const sel=document.getElementById(id);
    if(!sel) return;
    const cur=sel.value;
    sel.innerHTML = optsResp;
    // Restaurar valor seleccionado si sigue siendo válido
    if(cur && nombresUsuarios.includes(cur)) sel.value = cur;
  });
}

/* ═══════════════════════════════════════════════════
   AGENDA
   ═══════════════════════════════════════════════════ */

let agendaView='mes', agendaDate=new Date();
const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DIAS_S=['D','L','M','X','J','V','S'];
const DIAS_L=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const VEST_COLOR={'Pendiente':{bg:'#FFF3CD',color:'#856404'},'Confirmada':{bg:'#D1FAE5',color:'#065F46'},'Realizada':{bg:'#DBEAFE',color:'#1E40AF'},'Cancelada':{bg:'#FEE2E2',color:'#991B1B'}};
// Color del evento en la Agenda:
// - Eventos generados desde el CRM (próxima acción de un contacto) → azul, para diferenciarlos
// - Eventos generados desde una Tarea, o eventos normales → color habitual según su estado (naranja para "Pendiente")
function getEventColor(v) {
  if (v && v._crmContactoId) return {bg:'#DBEAFE', color:'#1D4ED8'};
  if (v && v._myaId) return {bg:'#DCFCE7', color:'#15803D'};
  return VEST_COLOR[v?.estado] || {bg:'#eee', color:'#333'};
}

function isSameDay(a,b){ return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); }

// ── Filtros de la Agenda ──────────────────────────────────────────────────────
// Editor/Viewer: por defecto solo ven SUS tareas/contactos (asignados a ellos),
//                con filtro de empresa y de tipo (tareas / CRM).
// Admin: ve todo, con filtro de tipo, empresa y empleado asignado.
let agendaFiltroTipo = '';      // '' = todos | 'tarea' | 'crm'
let agendaFiltroEmpresa = '';
let agendaFiltroAsignado = '';  // solo aplica para Admin

function renderAgendaFiltros() {
  const cont = document.getElementById('agenda-filtros');
  if (!cont) return;

  const tipoOpts = `
    <option value="" ${agendaFiltroTipo===''?'selected':''}>Tareas, contactos y M&amp;A</option>
    <option value="tarea" ${agendaFiltroTipo==='tarea'?'selected':''}>Solo tareas</option>
    <option value="crm" ${agendaFiltroTipo==='crm'?'selected':''}>Solo contactos CRM</option>
    <option value="mya" ${agendaFiltroTipo==='mya'?'selected':''}>Solo M&amp;A</option>`;

  const empresaOpts = getUserEmpresas().map(e =>
    `<option value="${esc(e)}" ${agendaFiltroEmpresa===e?'selected':''}>${esc(e)}</option>`).join('');

  let asignadoHTML = '';
  if (currentRole === 'admin') {
    const asignadoOpts = getUsuariosNombres().map(n =>
      `<option value="${esc(n)}" ${agendaFiltroAsignado===n?'selected':''}>${esc(n)}</option>`).join('');
    asignadoHTML = `<select id="agenda-filter-asignado" class="select-sm">
      <option value="">Todos los empleados</option>
      ${asignadoOpts}
    </select>`;
  }

  cont.innerHTML = `
    <i class="ti ti-filter" style="color:var(--muted);font-size:14px;"></i>
    <span style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">${currentRole==='admin' ? 'Ver de:' : 'Mostrar:'}</span>
    <select id="agenda-filter-tipo" class="select-sm">${tipoOpts}</select>
    <select id="agenda-filter-empresa" class="select-sm">
      <option value="">Todas las empresas</option>
      ${empresaOpts}
    </select>
    ${asignadoHTML}
    <button onclick="limpiarFiltrosAgenda()" style="font-size:11px;color:var(--muted);background:none;border:1px solid var(--border);border-radius:var(--r);cursor:pointer;padding:4px 10px;"><i class="ti ti-x"></i> Limpiar</button>`;

  document.getElementById('agenda-filter-tipo')?.addEventListener('change', e => { agendaFiltroTipo = e.target.value; renderAgenda(); });
  document.getElementById('agenda-filter-empresa')?.addEventListener('change', e => { agendaFiltroEmpresa = e.target.value; renderAgenda(); });
  document.getElementById('agenda-filter-asignado')?.addEventListener('change', e => { agendaFiltroAsignado = e.target.value; renderAgenda(); });
}

function limpiarFiltrosAgenda() {
  agendaFiltroTipo = ''; agendaFiltroEmpresa = ''; agendaFiltroAsignado = '';
  renderAgenda();
}

let agendaListenersBound = false;
function initAgenda(){
  // Activar botón mes por defecto
  document.querySelectorAll('.agenda-view-btn').forEach(b=>{
    const isActive = b.dataset.view === agendaView;
    b.style.background = isActive ? 'var(--purple)' : 'transparent';
    b.style.color = isActive ? '#fff' : 'var(--muted)';
  });
  // Los listeners solo se enlazan una vez: initAgenda() se llama cada vez que se
  // entra en la pestaña Agenda, y volver a añadirlos aquí duplicaba los clics
  // (p. ej. al 3ª visita, "Mes siguiente" avanzaba 3 meses en vez de 1).
  if (agendaListenersBound) return;
  agendaListenersBound = true;
  document.querySelectorAll('.agenda-view-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      agendaView=btn.dataset.view;
      document.querySelectorAll('.agenda-view-btn').forEach(b=>{
        b.style.background=b===btn?'var(--purple)':'transparent';
        b.style.color=b===btn?'#fff':'var(--muted)';
      });
      renderAgenda();
    });
  });
  document.getElementById('agenda-prev')?.addEventListener('click',()=>moveAgenda(-1));
  document.getElementById('agenda-next')?.addEventListener('click',()=>moveAgenda(1));
  document.getElementById('agenda-hoy')?.addEventListener('click',()=>{agendaDate=new Date();renderAgenda();});
  document.getElementById('btn-new-evento')?.addEventListener('click',()=>openModalEvento(null));
}

function moveAgenda(dir){
  const d=new Date(agendaDate);
  if(agendaView==='dia') d.setDate(d.getDate()+dir);
  if(agendaView==='semana') d.setDate(d.getDate()+dir*7);
  if(agendaView==='mes') d.setMonth(d.getMonth()+dir);
  agendaDate=d; renderAgenda();
}

function renderAgenda(){
  const el=document.getElementById('agenda-content');
  const per=document.getElementById('agenda-periodo');
  if(!el) return;

  renderAgendaFiltros();

  let visitas = data.eventos || [];

  if (currentRole === 'admin') {
    // Admin: ve todo por defecto; el filtro de empleado asignado lo acota si se usa
    if (agendaFiltroAsignado) visitas = visitas.filter(v => v.responsable === agendaFiltroAsignado);
  } else {
    // Editor/Viewer: por defecto solo SUS tareas y contactos (asignados a ellos)
    visitas = visitas.filter(v => v.responsable && v.responsable === currentUserNombre);
  }

  if (agendaFiltroTipo === 'tarea') visitas = visitas.filter(v => !!v._tareaId);
  else if (agendaFiltroTipo === 'crm') visitas = visitas.filter(v => !!v._crmContactoId);
  else if (agendaFiltroTipo === 'mya') visitas = visitas.filter(v => !!v._myaId);

  if (agendaFiltroEmpresa) visitas = visitas.filter(v => v.empresa === agendaFiltroEmpresa);

  if(agendaView==='dia'){
    if(per) per.textContent=`${DIAS_L[agendaDate.getDay()]} ${agendaDate.getDate()} de ${MESES[agendaDate.getMonth()]} ${agendaDate.getFullYear()}`;
    const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),agendaDate)).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
    el.innerHTML=dvs.length?`<div style="display:flex;flex-direction:column;gap:8px;">${dvs.map(v=>visitaCard(v)).join('')}</div>`:'<div class="empty-state"><i class="ti ti-calendar-off"></i><p>Sin visitas este día</p></div>';
  }

  if(agendaView==='semana'){
    const lun=new Date(agendaDate); lun.setDate(agendaDate.getDate()-((agendaDate.getDay()+6)%7));
    const dom=new Date(lun); dom.setDate(lun.getDate()+6);
    if(per) per.textContent=`${lun.getDate()} ${MESES[lun.getMonth()]} — ${dom.getDate()} ${MESES[dom.getMonth()]} ${dom.getFullYear()}`;
    let html='<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;">';
    for(let i=0;i<7;i++){
      const d=new Date(lun); d.setDate(lun.getDate()+i);
      const hoy=isSameDay(d,new Date());
      const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),d)).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
      html+=`<div style="background:var(--surface);border:1px solid ${hoy?'var(--purple)':'var(--border)'};border-radius:var(--r);padding:10px;min-height:120px;min-width:0;overflow:hidden;box-sizing:border-box;">
        <p style="font-size:11px;font-weight:500;color:${hoy?'var(--purple)':'var(--muted)'};margin:0 0 8px;">${DIAS_S[d.getDay()]} ${d.getDate()}</p>
        ${dvs.map(v=>{const ec=getEventColor(v);return`<div onclick="openModalEvento('${v.id}')" style="background:${ec.bg};border-radius:4px;padding:4px 6px;margin-bottom:4px;cursor:pointer;max-width:100%;box-sizing:border-box;"><p style="font-size:11px;font-weight:500;color:${ec.color};margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(v.titulo||'Visita')}</p><p style="font-size:10px;color:var(--muted);margin:0;">${esc(v.hora||'')}</p></div>`;}).join('')}
      </div>`;
    }
    el.innerHTML=html+'</div>';
  }

  if(agendaView==='mes'){
    const año=agendaDate.getFullYear(),mes=agendaDate.getMonth();
    if(per) per.textContent=`${MESES[mes]} ${año}`;
    const primer=new Date(año,mes,1);
    const diasMes=new Date(año,mes+1,0).getDate();
    const offset=(primer.getDay()+6)%7;
    let html='<div class="agenda-month-grid" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:8px;">'+['L','M','X','J','V','S','D'].map(d=>`<div style="font-size:11px;color:var(--muted);text-align:center;padding:4px 0;">${d}</div>`).join('')+'</div>';
    html+='<div class="agenda-month-grid" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;">';
    for(let i=0;i<offset;i++) html+='<div></div>';
    for(let d=1;d<=diasMes;d++){
      const fecha=new Date(año,mes,d);
      const hoy=isSameDay(fecha,new Date());
      const dvs=visitas.filter(v=>v.fecha&&isSameDay(new Date(v.fecha),fecha));
      html+=`<div class="agenda-day-cell" style="background:transparent;border:1px solid ${hoy?'var(--purple)':'var(--border)'};border-radius:var(--r);padding:6px;min-height:56px;min-width:0;overflow:hidden;box-sizing:border-box;cursor:pointer;" onclick="agendaDate=new Date(${año},${mes},${d});document.querySelector('[data-view=dia]').click();">
        <p class="agenda-day-num" style="font-size:12px;font-weight:${hoy?600:400};color:${hoy?'var(--purple)':'var(--text)'};margin:0 0 3px;">${d}</p>
        ${dvs.slice(0,3).map(v=>{const ec=getEventColor(v);const vinculado=v._crmContactoId||v._tareaId||v._myaId;return`<div class="agenda-day-chip" onclick="event.stopPropagation();openModalEvento('${v.id}')" style="background:${ec.bg};border-radius:3px;padding:1px 5px;margin-bottom:2px;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;box-sizing:border-box;${vinculado?'border-left:2px solid #5B21B6;':''}"><span style="font-size:10px;font-weight:500;color:${ec.color};">${vinculado?'🔗 ':''}${esc(v.titulo||'Evento')}</span></div>`;}).join('')}
        ${dvs.length>3?`<span style="font-size:10px;color:var(--muted);padding-left:2px;">+${dvs.length-3} más</span>`:''}
      </div>`;
    }
    el.innerHTML=html+'</div>';
  }
}

function visitaCard(v){
  const ec=getEventColor(v);
  const proy=v.proyecto?(data.proyectos||[]).find(p=>p.id===v.proyecto):null;
  return `<div class="dash-card" style="cursor:pointer;" onclick="openModalEvento('${v.id}')">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
      <div style="flex:1;">
        <p style="font-size:14px;font-weight:500;color:var(--text);margin:0 0 6px;">${esc(v.titulo||'Visita')}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:var(--muted);">
          ${v.hora?`<span><i class="ti ti-clock" aria-hidden="true"></i> ${esc(v.hora)}</span>`:''}
          ${v.empresa?`<span><i class="ti ti-building" aria-hidden="true"></i> ${esc(v.empresa)}</span>`:''}
          ${v.responsable?`<span><i class="ti ti-user" aria-hidden="true"></i> ${esc(v.responsable)}</span>`:''}
          ${proy?`<span><i class="ti ti-clipboard-list" aria-hidden="true"></i> ${esc(proy.nombre)}</span>`:''}
        </div>
        ${v.notas?`<p style="font-size:12px;color:var(--muted);margin:6px 0 0;">${esc(v.notas)}</p>`:''}
      </div>
      <span style="font-size:11px;padding:3px 10px;border-radius:var(--r);background:${ec.bg};color:${ec.color};white-space:nowrap;">${esc(v.estado||'Pendiente')}</span>
    </div>
  </div>`;
}

// Función global para filtrar proyectos por empresa en modal evento
function _filtrarProyectosEvento() {
  const selEmp  = document.getElementById('f-e-empresa');
  const selProy = document.getElementById('f-e-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">Sin vincular</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

function openModalEvento(id){
  const v=id?(data.eventos||[]).find(x=>x.id===id)||{}:{};
  const emps = getUserEmpresas();
  const proyTodos = getProyectosVisibles();
  // Mostrar todos los proyectos inicialmente, filtrar cuando se seleccione empresa
  const proyOpts = (v.empresa
    ? proyTodos.filter(p => p.empresa === v.empresa)
    : proyTodos
  ).map(p=>`<option value="${p.id}" ${v.proyecto===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');

  const body=`
    <div class="form-group"><label>Título *</label>
      <input id="f-e-titulo" value="${esc(v.titulo||'')}" placeholder="Ej. Reunión con cliente" autofocus>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Fecha *</label><input type="date" id="f-e-fecha" value="${esc(v.fecha||'')}"></div>
      <div class="form-group"><label>Hora</label><input type="time" id="f-e-hora" value="${esc(v.hora||'')}"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Empresa</label>
        <select id="f-e-empresa" onchange="_filtrarProyectosEvento()">
          <option value="">— Selecciona empresa —</option>
          ${emps.map(e=>`<option value="${esc(e)}" ${v.empresa===e?'selected':''}>${esc(e)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Responsable</label>
        <select id="f-e-resp">
          <option value="">—</option>
          ${optListUsuarios(v.responsable||'')}
        </select>
      </div>
    </div>
    <div class="form-group"><label>Proyecto vinculado</label>
      <select id="f-e-proyecto">
        <option value="">Sin vincular</option>
        ${proyOpts}
      </select>
    </div>
    <div class="form-group"><label>Estado</label>
      <select id="f-e-estado">
        ${['Pendiente','Confirmada','Realizada','Cancelada'].map(e=>`<option ${v.estado===e?'selected':''}>${e}</option>`).join('')}
      </select>
    </div>
    <div class="form-group"><label>Notas</label><textarea id="f-e-notas">${esc(v.notas||'')}</textarea></div>
    ${v._crmContactoId ? `<div style="margin-top:8px;padding:10px;background:var(--purple-l);border-radius:var(--r);display:flex;align-items:center;gap:8px;">
      <i class="ti ti-users" style="color:var(--purple);"></i>
      <span style="font-size:13px;color:var(--purple);font-weight:500;">Este evento está vinculado a un contacto CRM</span>
      <button onclick="closeModal();switchTab('crm');setTimeout(()=>openModalCRM('${v._crmContactoId}'),100)" style="margin-left:auto;font-size:12px;font-weight:600;color:var(--purple);background:none;border:1px solid var(--purple);border-radius:var(--r);padding:3px 10px;cursor:pointer;">
        Ver contacto →
      </button>
    </div>` : ''}
    ${v._tareaId ? `<div style="margin-top:8px;padding:10px;background:var(--purple-l);border-radius:var(--r);display:flex;align-items:center;gap:8px;">
      <i class="ti ti-checkbox" style="color:var(--purple);"></i>
      <span style="font-size:13px;color:var(--purple);font-weight:500;">Este evento está vinculado a una tarea</span>
      <button onclick="closeModal();switchTab('tareas');setTimeout(()=>openModal('tarea','${v._tareaId}'),100)" style="margin-left:auto;font-size:12px;font-weight:600;color:var(--purple);background:none;border:1px solid var(--purple);border-radius:var(--r);padding:3px 10px;cursor:pointer;">
        Ver tarea →
      </button>
    </div>` : ''}
    ${v._myaId ? `<div style="margin-top:8px;padding:10px;background:#DCFCE7;border-radius:var(--r);display:flex;align-items:center;gap:8px;">
      <i class="ti ti-building-bank" style="color:#15803D;"></i>
      <span style="font-size:13px;color:#15803D;font-weight:500;">Este evento está vinculado a una operación M&amp;A</span>
      <button onclick="closeModal();switchTab('mya');setTimeout(()=>{switchMyASubTab('pipeline');openModalMyAPipeline('${v._myaId}');},100)" style="margin-left:auto;font-size:12px;font-weight:600;color:#15803D;background:none;border:1px solid #15803D;border-radius:var(--r);padding:3px 10px;cursor:pointer;">
        Ver operación →
      </button>
    </div>` : ''}
    ${id?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteEvento('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar evento</button></div>`:''}`;

  openModalCustom(id?'Editar evento':'Nuevo evento', body);
  _modalCustomCallback = () => {
    const titulo = document.getElementById('f-e-titulo')?.value?.trim();
    const fecha  = document.getElementById('f-e-fecha')?.value;
    if (!titulo) { showToast('El título es obligatorio'); return; }
    if (!fecha)  { showToast('La fecha es obligatoria'); return; }
    if (!data.eventos) data.eventos = [];
    const obj = {
      titulo, fecha,
      hora:        document.getElementById('f-e-hora')?.value || '',
      empresa:     document.getElementById('f-e-empresa')?.value || '',
      responsable: document.getElementById('f-e-resp')?.value || '',
      proyecto:    document.getElementById('f-e-proyecto')?.value || '',
      estado:      document.getElementById('f-e-estado')?.value || 'Pendiente',
      notas:       document.getElementById('f-e-notas')?.value || ''
    };
    const eventoId = id || ('ev' + Date.now());
    obj.id = eventoId;
    if (!data.eventos) data.eventos = [];
    if (id) {
      const idx = data.eventos.findIndex(x=>x.id===id);
      if (idx>=0) data.eventos[idx] = {...data.eventos[idx], ...obj};
      else data.eventos.push(obj);
    } else {
      data.eventos.push(obj);
    }
    // Guardar directamente en el nodo de eventos para evitar race conditions
    if (fbConnected && fbRef) {
      fbRef.child('eventos').set(data.eventos, err => {
        if (err) { showToast('Error guardando: ' + err.message); return; }
        logAction(id?'EDITAR':'CREAR','evento',titulo);
        closeModal(); renderAgenda();
        showToast(id ? 'Evento actualizado ✓' : 'Evento creado ✓');
      });
    } else {
      saveData(); closeModal(); renderAgenda();
      showToast(id ? 'Evento actualizado ✓' : 'Evento creado ✓');
    }
  };
}
function deleteEvento(id){
  if (!confirm('¿Eliminar este evento?')) return;
  data.eventos = (data.eventos||[]).filter(v=>v.id!==id);
  if (fbConnected && fbRef) {
    fbRef.child('eventos').set(data.eventos);
  } else { saveData(); }
  closeModal(); renderAgenda();
  logAction('ELIMINAR','evento',id);
}

/* ═══════════════════════════════════════════════════
   OKRs
   ═══════════════════════════════════════════════════ */

const OKR_PERIODOS=['Q1 2026','Q2 2026','Q3 2026','Q4 2026','Anual 2026','Q1 2027','Q2 2027','Q3 2027','Q4 2027','Anual 2027'];

function calcPctTiempo(periodo){
  if(!periodo) return 50;
  const now=new Date(), año=parseInt(periodo.match(/\d{4}/)?.[0])||now.getFullYear();
  let inicio,fin;
  if(periodo.startsWith('Q1')){inicio=new Date(año,0,1);fin=new Date(año,2,31);}
  else if(periodo.startsWith('Q2')){inicio=new Date(año,3,1);fin=new Date(año,5,30);}
  else if(periodo.startsWith('Q3')){inicio=new Date(año,6,1);fin=new Date(año,8,30);}
  else if(periodo.startsWith('Q4')){inicio=new Date(año,9,1);fin=new Date(año,11,31);}
  else{inicio=new Date(año,0,1);fin=new Date(año,11,31);}
  return Math.min(100,Math.max(0,Math.round(((now-inicio)/(fin-inicio))*100)));
}

function calcOKRProgreso(okr){
  const krs=okr.krs||[];
  if(!krs.length) return 0;
  return Math.round(krs.reduce((acc,kr)=>acc+Math.min(100,(parseFloat(kr.actual)||0)/(parseFloat(kr.objetivo)||1)*100),0)/krs.length);
}

function calcOKREstado(okr){
  if(okr.estadoManual==='Conseguido') return 'Conseguido';
  if(okr.estadoManual==='Cancelado') return 'Cancelado';
  const p=calcOKRProgreso(okr);
  if(p>=100) return 'Conseguido';
  if(calcPctTiempo(okr.periodo)-p>15) return 'En riesgo';
  return 'En curso';
}

function initOKRFilters(){
  const sp=document.getElementById('okr-filter-periodo');
  const se=document.getElementById('okr-filter-empresa');
  const sr=document.getElementById('okr-filter-resp');
  if(sp){sp.innerHTML='<option value="">Todos los períodos</option>'+OKR_PERIODOS.map(p=>`<option>${p}</option>`).join('');sp.addEventListener('change',renderOKRs);}
  if(se){se.innerHTML='<option value="">Todas las empresas</option>'+(getUserEmpresas()||[]).map(e=>`<option>${esc(e)}</option>`).join('');se.addEventListener('change',renderOKRs);}
  if(sr){sr.innerHTML='<option value="">Todos los responsables</option>'+getUsuariosNombres().map(p=>`<option>${esc(p)}</option>`).join('');sr.addEventListener('change',renderOKRs);}
  document.getElementById('btn-new-okr')?.addEventListener('click',()=>openModalOKR(null));
}

function renderOKRs(){
  const el=document.getElementById('okr-list');
  if(!el) return;
  const fP=document.getElementById('okr-filter-periodo')?.value||'';
  const fE=document.getElementById('okr-filter-empresa')?.value||'';
  const fR=document.getElementById('okr-filter-resp')?.value||'';
  let okrs=(data.okrs||[]);
  if(currentRole!=='admin') okrs=okrs.filter(o=>getUserEmpresas().includes(o.empresa));
  if(fP) okrs=okrs.filter(o=>o.periodo===fP);
  if(fE) okrs=okrs.filter(o=>o.empresa===fE);
  if(fR) okrs=okrs.filter(o=>o.responsable===fR);
  if(!okrs.length){el.innerHTML='<div class="empty-state"><i class="ti ti-target"></i><p>No hay objetivos para este período</p></div>';return;}
  const EC={'En curso':{bg:'#D1FAE5',color:'#065F46'},'En riesgo':{bg:'#FEF3C7',color:'#92400E'},'Conseguido':{bg:'#DBEAFE',color:'#1E40AF'},'Cancelado':{bg:'#F3F4F6',color:'#6B7280'}};
  el.innerHTML=okrs.map(okr=>{
    const p=calcOKRProgreso(okr),est=calcOKREstado(okr),ec=EC[est]||EC['En curso'],pt=calcPctTiempo(okr.periodo);
    return `<div class="dash-card" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:10px;flex:1;">
          <div style="width:38px;height:38px;background:${ec.bg};border-radius:var(--r);display:flex;align-items:center;justify-content:center;">
            <i class="ti ti-target" style="font-size:18px;color:${ec.color};" aria-hidden="true"></i>
          </div>
          <div>
            <p style="font-size:14px;font-weight:500;color:var(--text);margin:0 0 3px;">${esc(okr.titulo||'')}</p>
            <p style="font-size:11px;color:var(--muted);margin:0;">${esc(okr.empresa||'')} · ${esc(okr.responsable||'')} · ${esc(okr.periodo||'')}</p>
          </div>
        </div>
        <div style="text-align:right;">
          <p style="font-size:22px;font-weight:500;color:${ec.color};margin:0;">${p}%</p>
          <span style="font-size:11px;padding:2px 10px;border-radius:var(--r);background:${ec.bg};color:${ec.color};">${est}</span>
        </div>
      </div>
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-bottom:4px;"><span>Tiempo del período</span><span>${pt}%</span></div>
        <div style="height:4px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:${pt}%;background:var(--muted);border-radius:4px;"></div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${(okr.krs||[]).map((kr,i)=>{const max=parseFloat(kr.objetivo)||1,act=parseFloat(kr.actual)||0,pct=Math.min(100,Math.round(act/max*100)),bar=pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444';return`<div><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><p style="font-size:12px;color:var(--text-2);margin:0;flex:1;">KR${i+1} — ${esc(kr.descripcion||'')}</p><p style="font-size:12px;font-weight:500;color:var(--text);margin:0;white-space:nowrap;margin-left:12px;">${esc(String(act))} / ${esc(String(kr.objetivo||'?'))} ${esc(kr.unidad||'')} <span style="color:var(--muted);font-weight:400;">— ${pct}%</span></p></div><div style="height:6px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:${bar};border-radius:4px;"></div></div></div>`;}).join('')}
      </div>
      <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end;">
        <button class="btn-ghost" style="font-size:12px;" onclick="openModalOKR('${okr.id}')"><i class="ti ti-edit" aria-hidden="true"></i> Editar</button>
        <button class="btn-ghost" style="font-size:12px;" onclick="openModalProgreso('${okr.id}')"><i class="ti ti-refresh" aria-hidden="true"></i> Actualizar</button>
      </div>
    </div>`;
  }).join('');
}

// Función global para filtrar proyectos por empresa en modal OKR
function _filtrarProyectosTarea() {
  const selEmp  = document.getElementById('f-t-empresa');
  const selProy = document.getElementById('f-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">— Sin proyecto —</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

function _filtrarProyectosOKR() {
  const selEmp  = document.getElementById('f-okr-empresa');
  const selProy = document.getElementById('f-okr-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">Sin vincular</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

// Función global para filtrar proyectos por empresa en modal OKR
function _filtrarProyectosTarea() {
  const selEmp  = document.getElementById('f-t-empresa');
  const selProy = document.getElementById('f-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">— Sin proyecto —</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

function _filtrarProyectosOKR() {
  const selEmp  = document.getElementById('f-okr-empresa');
  const selProy = document.getElementById('f-okr-proyecto');
  if (!selEmp || !selProy) return;
  const empSel = selEmp.value;
  const proyFiltrados = empSel
    ? getProyectosVisibles().filter(p => p.empresa === empSel)
    : getProyectosVisibles();
  const curVal = selProy.value;
  selProy.innerHTML = '<option value="">Sin vincular</option>' +
    proyFiltrados.map(p => `<option value="${p.id}" ${curVal===p.id?'selected':''}>${esc(p.nombre)}</option>`).join('');
  if (curVal && !proyFiltrados.find(p=>p.id===curVal)) selProy.value = '';
}

// Función global para filtrar estrategias por empresa en modal proyecto
function _filtrarEstrategiasProyecto() {
  const selEmp = document.getElementById('f-empresa');
  const selEst = document.getElementById('f-estrategia');
  if (!selEmp || !selEst) return;
  const empSel = selEmp.value;
  const estFiltradas = empSel
    ? data.estrategias.filter(e => e.nombre && e.empresa === empSel)
    : data.estrategias.filter(e => e.nombre);
  const curVal = selEst.value;
  selEst.innerHTML = '<option value="">Sin estrategia</option>' +
    estFiltradas.map(e => `<option value="${e.id}" ${curVal===e.id?'selected':''}>${esc(e.nombre)}</option>`).join('');
  if (curVal && !estFiltradas.find(e=>e.id===curVal)) selEst.value = '';
}


function openModalOKR(id){
  const okr=id?(data.okrs||[]).find(o=>o.id===id)||{}:{};
  const krs=okr.krs||[{descripcion:'',objetivo:'',actual:'0',unidad:''}];
  const krsHTML=krs.map((kr,i)=>{
    const act = parseFloat(kr.actual)||0;
    const obj = parseFloat(kr.objetivo)||0;
    const pct = obj > 0 ? Math.min(100, Math.round(act/obj*100)) : 0;
    const barColor = pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444';
    return `<div class="kr-row" style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;margin-bottom:8px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <p style="font-size:12px;font-weight:600;color:var(--purple);margin:0;">Resultado clave ${i+1}</p>
      <button type="button" onclick="this.closest('.kr-row').remove()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:14px;"><i class='ti ti-x'></i></button>
    </div>
    <div class="form-group"><input placeholder="¿Qué resultado medible quieres conseguir?" value="${esc(kr.descripcion||'')}" class="kr-desc" style="font-size:13px;"></div>
    <div class="form-row">
      <div class="form-group"><label>Valor objetivo</label><input type="number" class="kr-obj" value="${esc(String(kr.objetivo||''))}" placeholder="100" style="font-size:12px;" oninput="updateKRProgress(this)"></div>
      <div class="form-group"><label>Valor actual</label><input type="number" class="kr-act" value="${esc(String(kr.actual||'0'))}" placeholder="0" style="font-size:12px;font-weight:600;color:var(--purple);" oninput="updateKRProgress(this)"></div>
      <div class="form-group"><label>Unidad</label><input class="kr-uni" value="${esc(kr.unidad||'')}" placeholder="€, %, captaciones..." style="font-size:12px;"></div>
    </div>
    <div class="form-group" style="margin-bottom:4px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <label style="margin:0;">Progreso</label>
        <span class="kr-pct-label" style="font-size:12px;font-weight:600;color:${barColor};">${pct}%</span>
      </div>
      <div style="height:8px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div class="kr-pct-bar" style="height:100%;width:${pct}%;background:${barColor};border-radius:4px;transition:width 0.3s;"></div>
      </div>
    </div>
    <div class="form-group"><label>Fecha límite del KR</label><input type="date" class="kr-fecha" value="${esc(kr.fecha||'')}" style="font-size:12px;"></div>
  </div>`;
  }).join('');
  const proyectosOKR = getProyectosVisibles();
  const proyOptsOKR = proyectosOKR.map(p=>`<option value="${p.id}" ${okr.proyecto===p.id?'selected':''} data-empresa="${esc(p.empresa||'')}">${esc(p.nombre)}</option>`).join('');

  const body=`
    <div class="form-group"><label>Título *</label><input id="f-okr-titulo" value="${esc(okr.titulo||'')}" placeholder="Objetivo principal" autofocus></div>
    <div class="form-row">
      <div class="form-group"><label>Empresa</label><select id="f-okr-empresa" onchange="_filtrarProyectosOKR()"><option value="">—</option>${optList(getUserEmpresas(),okr.empresa||'')}</select></div>
      <div class="form-group"><label>Responsable</label><select id="f-okr-resp"><option value="">—</option>${optListUsuarios(okr.responsable||'')}</select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Período</label><select id="f-okr-periodo">${OKR_PERIODOS.map(p=>`<option ${okr.periodo===p?'selected':''}>${p}</option>`).join('')}</select></div>
      <div class="form-group"><label>Estado manual</label><select id="f-okr-estado"><option value="">Automático</option>${['Conseguido','Cancelado'].map(e=>`<option ${okr.estadoManual===e?'selected':''}>${e}</option>`).join('')}</select></div>
    </div>
    <div class="form-group"><label>Proyecto vinculado</label>
      <select id="f-okr-proyecto"><option value="">Sin vincular</option>${proyOptsOKR}</select>
    </div>
    <div id="krs-container">${krsHTML}</div>
    <button type="button" onclick="addKRRow()" style="font-size:12px;color:var(--purple);background:none;border:none;cursor:pointer;"><i class='ti ti-plus'></i> Añadir KR</button>
    ${id?`<div style="text-align:right;margin-top:8px;"><button onclick="deleteOKR('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;"><i class='ti ti-trash'></i> Eliminar</button></div>`:''}`;
  openModalCustom(id?'Editar objetivo':'Nuevo objetivo',body);

  // No necesita setTimeout - el filtro es inline via onchange
  _modalCustomCallback=()=>{
    const titulo=document.getElementById('f-okr-titulo')?.value?.trim();
    if(!titulo){showToast('El título es obligatorio');return;}
    const krsData=Array.from(document.querySelectorAll('.kr-row')).map(row=>({descripcion:row.querySelector('.kr-desc')?.value?.trim()||'',objetivo:row.querySelector('.kr-obj')?.value||'100',actual:row.querySelector('.kr-act')?.value||'0',unidad:row.querySelector('.kr-uni')?.value?.trim()||'',fecha:row.querySelector('.kr-fecha')?.value||''})).filter(k=>k.descripcion);
    const obj={titulo,empresa:document.getElementById('f-okr-empresa')?.value||'',responsable:document.getElementById('f-okr-resp')?.value||'',periodo:document.getElementById('f-okr-periodo')?.value||'',estadoManual:document.getElementById('f-okr-estado')?.value||'',proyecto:document.getElementById('f-okr-proyecto')?.value||'',krs:krsData};
    if(!data.okrs) data.okrs=[];
    const okrId = id || ('okr'+Date.now());
    obj.id = okrId;
    if(id){
      const idx=data.okrs.findIndex(o=>o.id===id);
      if(idx>=0) data.okrs[idx]={...data.okrs[idx],...obj};
      else data.okrs.push(obj);
    } else {
      data.okrs.push(obj);
    }
    // Guardar directamente en el nodo de okrs
    if (fbConnected && fbRef) {
      fbRef.child('okrs').set(data.okrs, err => {
        if (err) { showToast('Error guardando: ' + err.message); return; }
        logAction(id?'EDITAR':'CREAR','OKR',titulo);
        closeModal(); renderOKRs();
        showToast(id ? 'OKR actualizado ✓' : 'OKR creado ✓');
      });
    } else {
      saveData(); closeModal(); renderOKRs();
      showToast(id ? 'OKR actualizado ✓' : 'OKR creado ✓');
    }
  };
}

function addKRRow(){
  const c=document.getElementById('krs-container');
  if(!c) return;
  const i=c.querySelectorAll('.kr-row').length;
  const div=document.createElement('div');
  div.className='kr-row';
  div.style.cssText='background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:10px;margin-bottom:8px;';
  div.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><p style="font-size:12px;font-weight:600;color:var(--purple);margin:0;">Resultado clave ${i+1}</p><button type="button" onclick="this.closest('.kr-row').remove()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:14px;"><i class='ti ti-x'></i></button></div><div class="form-group"><input placeholder="¿Qué resultado medible quieres conseguir?" class="kr-desc" style="font-size:13px;"></div><div class="form-row"><div class="form-group"><label>Valor objetivo</label><input type="number" class="kr-obj" placeholder="100" style="font-size:12px;"></div><div class="form-group"><label>Unidad</label><input class="kr-uni" placeholder="€, %, clientes..." style="font-size:12px;"></div></div><div class="form-group"><label>Fecha límite del KR</label><input type="date" class="kr-fecha" style="font-size:12px;"></div>`;
  c.appendChild(div);
}

function openModalProgreso(id){
  const okr=(data.okrs||[]).find(o=>o.id===id);
  if(!okr) return;

  // Usar IDs únicos con el id del OKR para evitar colisiones con otros modales
  const krsHtml = (okr.krs||[]).map((kr,i) => {
    const pct = kr.objetivo>0 ? Math.min(100,Math.round((parseFloat(kr.actual)||0)/(parseFloat(kr.objetivo)||1)*100)) : 0;
    const barColor = pct>=70?'#10B981':pct>=40?'#F59E0B':'#EF4444';
    return `<div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;margin-bottom:10px;">
      <label style="font-size:12px;font-weight:600;color:var(--text);display:block;margin-bottom:8px;">KR${i+1} — ${esc(kr.descripcion)}</label>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <input type="number" id="prog-kr-${i}"
          value="${parseFloat(kr.actual)||0}"
          style="width:100px;font-size:15px;font-weight:700;color:var(--purple);text-align:center;"
          oninput="(()=>{
            const v=parseFloat(this.value)||0;
            const obj=${parseFloat(kr.objetivo)||1};
            const p=Math.min(100,Math.round(v/obj*100));
            const c=p>=70?'#10B981':p>=40?'#F59E0B':'#EF4444';
            document.getElementById('prog-bar-${i}').style.width=p+'%';
            document.getElementById('prog-bar-${i}').style.background=c;
            document.getElementById('prog-pct-${i}').textContent=p+'%';
            document.getElementById('prog-pct-${i}').style.color=c;
          })()">
        <span style="font-size:13px;color:var(--muted);">/ ${esc(String(kr.objetivo||'?'))} ${esc(kr.unidad||'')}</span>
        <span id="prog-pct-${i}" style="font-size:13px;font-weight:700;color:${barColor};margin-left:auto;">${pct}%</span>
      </div>
      <div style="height:8px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div id="prog-bar-${i}" style="height:100%;width:${pct}%;background:${barColor};border-radius:4px;transition:width 0.2s;"></div>
      </div>
    </div>`;
  }).join('');

  const body = `<p style="font-size:13px;color:var(--muted);margin:0 0 12px;">Introduce el valor actual de cada resultado clave de <strong>${esc(okr.titulo)}</strong></p>${krsHtml}`;

  _modalCustomCallback = () => {
    // Normalizar por si Firebase devolvió objeto en vez de array
    if (!Array.isArray(data.okrs)) data.okrs = Object.values(data.okrs||{}).filter(Boolean);
    const okrIdx = data.okrs.findIndex(o=>o.id===id);
    if (okrIdx < 0) { showToast('OKR no encontrado (id: '+id+')'); return; }
    // Leer valores actualizados por ID único garantizado
    const krsActualizados = (data.okrs[okrIdx].krs||[]).map((kr,i) => {
      const inputEl = document.getElementById('prog-kr-'+i);
      const newVal = inputEl ? inputEl.value : (kr.actual||'0');
      return { ...kr, actual: newVal };
    });
    data.okrs[okrIdx] = { ...data.okrs[okrIdx], krs: krsActualizados };
    if (fbConnected && fbRef) {
      fbRef.child('okrs').set(data.okrs, err => {
        if (err) { showToast('Error Firebase: '+err.message); return; }
        logAction('ACTUALIZAR','OKR',data.okrs[okrIdx].titulo);
        closeModal(); renderOKRs();
        showToast('Progreso actualizado ✓');
      });
    } else {
      saveData(); closeModal(); renderOKRs();
      showToast('Progreso actualizado ✓');
    }
  };

  openModalCustom('Actualizar progreso', body);
}

function deleteOKR(id){
  if(!confirm('¿Eliminar objetivo?'))return;
  data.okrs=(data.okrs||[]).filter(o=>o.id!==id);
  if(fbConnected&&fbRef){ fbRef.child('okrs').set(data.okrs); } else { saveData(); }
  closeModal(); renderOKRs();
}

/* ═══════════════════════════════════════════════════
   HISTORIAL
   ═══════════════════════════════════════════════════ */

function renderHistorial(){
  const el=document.getElementById('historial-list');
  if(!el) return;
  const traz=data.trazabilidad||{};
  const entries=Object.entries(traz).map(([ts,v])=>({ts:parseInt(ts),...v})).sort((a,b)=>b.ts-a.ts).slice(0,100);
  if(!entries.length){el.innerHTML='<div class="empty-state"><i class="ti ti-history"></i><p>No hay actividad registrada aún</p></div>';return;}
  const IC={CREAR:'ti-plus',EDITAR:'ti-edit',ELIMINAR:'ti-trash',LOGIN:'ti-login',LOGOUT:'ti-logout',ACTUALIZAR:'ti-refresh'};
  const CC={CREAR:'#10B981',EDITAR:'#3B82F6',ELIMINAR:'#EF4444',LOGIN:'#8B5CF6',LOGOUT:'#8B5CF6',ACTUALIZAR:'#F59E0B'};
  el.innerHTML='<div style="display:flex;flex-direction:column;gap:8px;">'+entries.map(e=>{
    const fecha=new Date(e.ts),ic=IC[e.accion]||'ti-activity',cc=CC[e.accion]||'var(--muted)';
    return `<div class="dash-card" style="display:flex;align-items:center;gap:12px;padding:10px 14px;">
      <div style="width:32px;height:32px;border-radius:50%;background:${cc}20;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
        <i class="ti ${ic}" style="font-size:14px;color:${cc};" aria-hidden="true"></i>
      </div>
      <div style="flex:1;">
        <p style="font-size:13px;color:var(--text);margin:0;"><strong style="font-weight:500;">${esc(e.accion||'')}</strong> — ${esc(e.entidad||'')} <span style="color:var(--muted);">${esc(e.detalle||'')}</span></p>
        <p style="font-size:11px;color:var(--muted);margin:2px 0 0;">${esc(e.usuario||'')} · ${fecha.toLocaleDateString('es-ES')} ${fecha.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</p>
      </div>
      <span style="font-size:11px;padding:2px 8px;border-radius:var(--r);background:${cc}20;color:${cc};">${esc(e.accion||'')}</span>
    </div>`;
  }).join('')+'</div>';
}





/* ═══════════════════════════════════════════════════════════════════════════
   CRM — CONTACTOS COMERCIALES
   ═══════════════════════════════════════════════════════════════════════════ */

const CRM_ETAPAS = ['Pendiente Contacto','Pendiente Respuesta','En Seguimiento','En Proceso de Implantación','Cliente Captado','Descartado'];

// Categorías copiadas de la pestaña "AAFF VISALIA" del Excel de implantación
// (listas desplegables originales de la columna correspondiente).
const CRM_PROGRAMA_ACTUAL_OPTS = ['CIUDADELA','GESFINCAS','PROPIO','SIN PROGRAMA','FYNKUS','NETFINCAS','FINCAS PLUS'];
const CRM_PROVEEDOR_ACTUAL_OPTS = ['LAE','CONVERSIA','DH ONLINE','BEGALVI','OTRO','NINGUNO','ELLOS','IESA','VARIOS'];
const CRM_ETAPA_COLOR = {
  'Pendiente Contacto':          {bg:'#F3F4F6', color:'#6B7280'},
  'Pendiente Respuesta':         {bg:'#FEF3C7', color:'#D97706'},
  'En Seguimiento':              {bg:'#E0E7FF', color:'#4338CA'},
  'En Proceso de Implantación':  {bg:'#DBEAFE', color:'#1D4ED8'},
  'Cliente Captado':              {bg:'#D1FAE5', color:'#065F46'},
  'Descartado':                  {bg:'#FEE2E2', color:'#991B1B'},
};

function getCRMVisibles() {
  const todos = data.contactos || [];
  if (currentRole === 'admin') return todos;
  const emps = getUserEmpresas();
  return todos.filter(c => !c.empresa || emps.includes(c.empresa));
}

// ── RENDER PRINCIPAL ─────────────────────────────────────────────────────────
function renderCRM() {
  renderCRMFiltrosDashboard();
  renderCRMFiltrosTabla();
}

// ── Filtro superior: afecta SOLO al dashboard (Pipeline / Seguimiento) ──
function renderCRMFiltrosDashboard() {
  const selResp  = document.getElementById('crm-dash-filter-resp');
  const selPresc = document.getElementById('crm-dash-filter-prescriptor');

  if (selResp) {
    const cur = selResp.value;
    selResp.innerHTML = '<option value="">Todos los empleados</option>' +
      getUsuariosNombres().map(n => `<option value="${esc(n)}" ${cur===n?'selected':''}>${esc(n)}</option>`).join('');
  }
  if (selPresc) {
    const cur = selPresc.value;
    const prescriptores = [...new Set((data.contactos||[]).map(c=>c.prescriptorVisalia).filter(Boolean))].sort();
    selPresc.innerHTML = '<option value="">Todos los prescriptores Visalia</option>' +
      prescriptores.map(p => `<option value="${esc(p)}" ${cur===p?'selected':''}>${esc(p)}</option>`).join('');
  }

  const fResp  = selResp?.value  || '';
  const fPresc = selPresc?.value || '';

  let contactos = getCRMVisibles();
  if (fResp)  contactos = contactos.filter(c => c.responsable === fResp);
  if (fPresc) contactos = contactos.filter(c => c.prescriptorVisalia === fPresc);

  renderCRMDashboard(contactos);
}

function limpiarFiltrosCRMDash() {
  ['crm-dash-filter-resp','crm-dash-filter-prescriptor'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderCRMFiltrosDashboard();
}

// ── Filtro de etapas (multi-selección) de la tabla de detalle ──
let crmFiltroEtapas = [];

function toggleCRMEtapaFiltro(ev) {
  ev?.stopPropagation();
  const panel = document.getElementById('crm-filter-etapa-panel');
  if (!panel) return;
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}
document.addEventListener('click', (ev) => {
  const wrap = document.querySelector('.crm-etapa-multiselect');
  const panel = document.getElementById('crm-filter-etapa-panel');
  if (wrap && panel && panel.style.display !== 'none' && !wrap.contains(ev.target)) {
    panel.style.display = 'none';
  }
});

function crmEtapaFiltroToggle(etapa) {
  const i = crmFiltroEtapas.indexOf(etapa);
  if (i >= 0) crmFiltroEtapas.splice(i, 1); else crmFiltroEtapas.push(etapa);
  renderCRMFiltrosTabla();
}

function crmEtapaFiltroLimpiar() {
  crmFiltroEtapas = [];
  renderCRMFiltrosTabla();
}

function renderCRMEtapaFiltroChecks() {
  const box = document.getElementById('crm-filter-etapa-checks');
  const label = document.getElementById('crm-filter-etapa-label');
  if (!box) return;
  box.innerHTML = CRM_ETAPAS.map(e => {
    const ec = CRM_ETAPA_COLOR[e] || {bg:'#F3F4F6', color:'#6B7280'};
    const checked = crmFiltroEtapas.includes(e);
    return `<label style="display:flex;align-items:center;gap:8px;padding:5px 4px;cursor:pointer;font-size:12.5px;">
      <input type="checkbox" onchange="crmEtapaFiltroToggle('${esc(e)}')" ${checked?'checked':''} style="width:14px;height:14px;accent-color:${ec.color};">
      <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${ec.color};flex-shrink:0;"></span>
      ${esc(e)}
    </label>`;
  }).join('');
  if (label) {
    if (!crmFiltroEtapas.length) label.textContent = 'Todos los estados';
    else if (crmFiltroEtapas.length === 1) label.textContent = crmFiltroEtapas[0];
    else label.textContent = crmFiltroEtapas.length + ' etapas seleccionadas';
  }
}

// ── Filtro de la tabla de detalle: afecta SOLO a la lista de contactos ──
function renderCRMFiltrosTabla() {
  const selResp   = document.getElementById('crm-filter-resp');
  const selAifink = document.getElementById('crm-filter-aifink');
  const selNormativa = document.getElementById('crm-filter-normativa');
  const selPresc  = document.getElementById('crm-filter-prescriptor');

  renderCRMEtapaFiltroChecks();

  if (selResp) {
    const cur = selResp.value;
    selResp.innerHTML = '<option value="">Todos los responsables</option>' +
      getUsuariosNombres().map(n => `<option value="${esc(n)}" ${cur===n?'selected':''}>${esc(n)}</option>`).join('');
  }
  if (selPresc) {
    const cur = selPresc.value;
    const prescriptores = [...new Set((data.contactos||[]).map(c=>c.prescriptorVisalia).filter(Boolean))].sort();
    selPresc.innerHTML = '<option value="">Todos los prescriptores</option>' +
      prescriptores.map(p => `<option value="${esc(p)}" ${cur===p?'selected':''}>${esc(p)}</option>`).join('');
  }

  const fResp      = selResp?.value      || '';
  const fAifink     = selAifink?.value    || '';
  const fNormativa  = selNormativa?.value || '';
  const fPresc      = selPresc?.value     || '';

  let contactos = getCRMVisibles();
  if (crmFiltroEtapas.length) contactos = contactos.filter(c => crmFiltroEtapas.includes(c.etapa));
  if (fResp)      contactos = contactos.filter(c => c.responsable === fResp);
  if (fAifink)     contactos = contactos.filter(c => c.interesadoAifink === fAifink);
  if (fNormativa)  contactos = contactos.filter(c => c.interesNormativas === fNormativa);
  if (fPresc)      contactos = contactos.filter(c => c.prescriptorVisalia === fPresc);
  const fMotivo = document.getElementById('crm-filter-motivo')?.value || '';
  if (fMotivo) contactos = contactos.filter(c => c.etapa === 'Descartado' && c.motivoNoCont === fMotivo);

  renderCRMList(contactos);
}

function limpiarFiltrosCRM() {
  crmFiltroEtapas = [];
  ['crm-filter-resp','crm-filter-aifink','crm-filter-normativa','crm-filter-prescriptor','crm-filter-motivo'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderCRMFiltrosTabla();
}

// ── Sub-tabs de la página CRM: Pipeline/Seguimiento vs Detalle Contactos ──
function switchCRMSubTab(view) {
  document.querySelectorAll('.crm-subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.crmview === view));
  const vDash = document.getElementById('crm-view-dashboard');
  const vDet  = document.getElementById('crm-view-detalle');
  if (vDash) vDash.style.display = view === 'dashboard' ? '' : 'none';
  if (vDet)  vDet.style.display  = view === 'detalle'   ? '' : 'none';
  if (view === 'dashboard') renderCRMFiltrosDashboard();
  if (view === 'detalle')   renderCRMFiltrosTabla();
}

// ── DASHBOARD CRM ─────────────────────────────────────────────────────────────
function renderCRMDashboard(contactos) {
  const el = document.getElementById('crm-dashboard');
  if (!el) return;

  const todos = contactos;

  // KPIs
  const total     = todos.length;
  const activos   = todos.filter(c => !['Cliente Captado','Descartado'].includes(c.etapa)).length;
  // AAFF en gestión = contactos activos (sin Cliente Captado ni Descartado)
  const enGestion      = todos.filter(c => c.etapa !== 'Cliente Captado' && c.etapa !== 'Descartado');
  const captados       = todos.filter(c => c.etapa === 'Cliente Captado');
  const noCaptados     = todos.filter(c => c.etapa === 'Descartado');

  const aaffEnGestion  = enGestion.length;
  const ccppEnGestion  = enGestion.reduce((s,c)  => s + (parseInt(c.ccppCaptadas)||0), 0);
  const aaffCaptTotal  = captados.length;
  const ccppCaptTotal  = captados.reduce((s,c)   => s + (parseInt(c.ccppCaptadas)||0), 0);
  const aaffNoCapt     = noCaptados.length;
  const ccppNoCapt     = noCaptados.reduce((s,c) => s + (parseInt(c.ccppCaptadas)||0), 0);


  // Funnel por etapa (incluye Descartado, para ver el pipeline completo)
  const funnelHTML = CRM_ETAPAS.map(etapa => {
    const n = todos.filter(c => c.etapa === etapa).length;
    const pct = total > 0 ? Math.round(n/total*100) : 0;
    const ec = CRM_ETAPA_COLOR[etapa] || {bg:'#F3F4F6', color:'#6B7280'};
    return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
      <span style="font-size:11px;width:140px;flex-shrink:0;color:var(--text);">${esc(etapa)}</span>
      <div style="flex:1;height:20px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div style="height:100%;width:${pct}%;background:${ec.bg};border-right:2px solid ${ec.color};transition:width 0.4s;"></div>
      </div>
      <span style="font-size:12px;font-weight:600;color:${ec.color};width:24px;text-align:right;">${n}</span>
    </div>`;
  }).join('');

  // Cierre de contactos: % captados vs % descartados sobre el total de cerrados,
  // y desglose de los descartados por motivo
  const cerrados     = aaffCaptTotal + aaffNoCapt;
  const pctCaptados   = cerrados > 0 ? Math.round(aaffCaptTotal / cerrados * 100) : 0;
  const pctDescartados = cerrados > 0 ? 100 - pctCaptados : 0;
  const MOTIVOS = ['Precio','Servicio','Relacional','Otros'];
  const motivosBreakdown = MOTIVOS.map(m => {
    const n = noCaptados.filter(c => c.motivoNoCont === m).length;
    const pct = aaffNoCapt > 0 ? Math.round(n / aaffNoCapt * 100) : 0;
    return { motivo: m, n, pct };
  });
  const sinMotivo = noCaptados.filter(c => !c.motivoNoCont).length;

  // Facturación prevista y reparto de comisiones de los cierres "Cliente Captado"
  const totalFacturacionCaptados        = captados.reduce((s,c) => s + (parseFloat(c.totalFacturacionPrevista)||0), 0);
  const totalComisionAAFF               = captados.reduce((s,c) => s + (parseFloat(c.comisionAAFF)||0), 0);
  const totalComisionProveedorVisalia   = captados.reduce((s,c) => s + (parseFloat(c.comisionProveedorVisalia)||0), 0);
  const totalComisionPropia             = captados.reduce((s,c) => s + (parseFloat(c.comisionPropia)||0), 0);
  const totalComunidadesCapt            = captados.reduce((s,c) => s + (parseFloat(c.comunidadesCaptadas)||0), 0);

  const cierreHTML = cerrados === 0
    ? `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:var(--muted);font-size:12px;text-align:center;padding:20px 0;">
        <i class="ti ti-target-arrow" style="font-size:22px;margin-bottom:6px;"></i>
        Aún no hay contactos cerrados<br>(Cliente Captado / Descartado)
      </div>`
    : `
      <div style="display:flex;height:22px;border-radius:6px;overflow:hidden;margin-bottom:8px;">
        <div style="width:${pctCaptados}%;background:#7FB89A;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;">${pctCaptados > 12 ? pctCaptados+'%' : ''}</div>
        <div style="width:${pctDescartados}%;background:#D98C8C;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;">${pctDescartados > 12 ? pctDescartados+'%' : ''}</div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:14px;">
        <span style="color:#3E7259;font-weight:600;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#7FB89A;margin-right:4px;"></span>Captados: ${pctCaptados}% (${aaffCaptTotal})</span>
        <span style="color:#A15A56;font-weight:600;"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#D98C8C;margin-right:4px;"></span>Descartados: ${pctDescartados}% (${aaffNoCapt})</span>
      </div>
      ${aaffNoCapt > 0 ? `
      <div style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:8px;padding-top:8px;border-top:1px solid var(--border);">Motivo de descarte</div>
      ${motivosBreakdown.map(mb => `
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;">
          <span style="font-size:11px;width:64px;flex-shrink:0;color:var(--text);">${esc(mb.motivo)}</span>
          <div style="flex:1;height:10px;background:var(--border);border-radius:4px;overflow:hidden;">
            <div style="height:100%;width:${mb.pct}%;background:#F6E7E6;border-right:2px solid #A15A56;"></div>
          </div>
          <span style="font-size:11px;font-weight:700;color:#A15A56;width:52px;text-align:right;">${mb.n} · ${mb.pct}%</span>
        </div>`).join('')}
      ${sinMotivo > 0 ? `<div style="font-size:10px;color:var(--muted);margin-top:4px;">${sinMotivo} descartado(s) sin motivo indicado</div>` : ''}
      ` : ''}`;

  // Filtros rápidos encima de tabla (se añaden al final del dashboard)
  const fAifinkActual    = document.getElementById('crm-filter-aifink')?.value || '';
  const fMotivo = document.getElementById('crm-filter-motivo')?.value || '';

  el.innerHTML = `
    <!-- KPIs + Cierre de contactos -->
    <div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap;align-items:stretch;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;flex:2 1 380px;">
        <div class="kpi-card" style="border-top:3px solid var(--purple);">
          <div class="kpi-icon-row"><i class="ti ti-users" style="color:var(--purple)" aria-hidden="true"></i><div class="kpi-label">TOTAL CONTACTOS</div></div>
          <div class="kpi-value">${total}</div>
          <div class="kpi-sub">${activos} activos</div>
        </div>
        <div class="kpi-card" style="border-top:3px solid #F59E0B;">
          <div class="kpi-icon-row"><i class="ti ti-building" style="color:#F59E0B" aria-hidden="true"></i><div class="kpi-label">AAFF EN GESTIÓN</div></div>
          <div class="kpi-value">${aaffEnGestion}</div>
          <div class="kpi-sub">${fmtNum(ccppEnGestion)} CCPP gestionadas</div>
        </div>
        <div class="kpi-card" style="border-top:3px solid #7FB89A;">
          <div class="kpi-icon-row"><i class="ti ti-circle-check" style="color:#7FB89A" aria-hidden="true"></i><div class="kpi-label">AAFF CAPTADOS</div></div>
          <div class="kpi-value">${aaffCaptTotal}</div>
          <div class="kpi-sub">${fmtNum(ccppCaptTotal)} CCPP captadas</div>
        </div>
        <div class="kpi-card" style="border-top:3px solid #D98C8C;">
          <div class="kpi-icon-row"><i class="ti ti-circle-x" style="color:#D98C8C" aria-hidden="true"></i><div class="kpi-label">AAFF DESCARTADOS</div></div>
          <div class="kpi-value">${aaffNoCapt}</div>
          <div class="kpi-sub">${fmtNum(ccppNoCapt)} CCPP descartadas</div>
        </div>
      </div>
      <div class="dash-card" style="flex:1 1 260px;margin:0;">
        <div class="dash-card-header">
          <i class="ti ti-target-arrow" aria-hidden="true"></i>
          <span>Cierre de Contactos</span>
        </div>
        <div style="margin-top:12px;">${cierreHTML}</div>
      </div>
    </div>
    <!-- Funnel + Servicios -->
    <div class="crm-funnel-servicios" style="display:grid;grid-template-columns:0.8fr 1.2fr;gap:12px;">
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-filter" aria-hidden="true"></i>
          <span>Pipeline por Estado AAFF</span>
        </div>
        <div style="margin-top:12px;">${funnelHTML}</div>
        <div class="pipeline-resumen" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:8px;">
            <div style="font-size:16px;font-weight:700;color:#F59E0B;">${aaffEnGestion}</div>
            <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">AAFF en gestión</div>
            <div style="font-size:10px;color:var(--muted);">${fmtNum(ccppEnGestion)} CCPP</div>
          </div>
          <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:8px;">
            <div style="font-size:16px;font-weight:700;color:#7FB89A;">${aaffCaptTotal}</div>
            <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">AAFF captados</div>
            <div style="font-size:10px;color:var(--muted);">${fmtNum(ccppCaptTotal)} CCPP</div>
          </div>
          <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:8px;">
            <div style="font-size:16px;font-weight:700;color:#D98C8C;">${aaffNoCapt}</div>
            <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">AAFF no captados</div>
            <div style="font-size:10px;color:var(--muted);">${fmtNum(ccppNoCapt)} CCPP</div>
          </div>
        </div>
      </div>
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-chart-pie" aria-hidden="true"></i>
          <span>Seguimiento de servicios</span>
        </div>
        <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
          <!-- TOTAL OFERTADOS -->
          <div>
            <div style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;padding-bottom:4px;border-bottom:2px solid var(--border);">📋 Total Ofertados</div>
            <div style="font-size:11px;font-weight:700;color:#1D4ED8;margin-bottom:6px;">Aifink</div>
            ${(()=>{const n=todos.filter(c=>c.srv_aifink).length;const pct=total>0?Math.round(n/total*100):0;return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;"><div style="flex:1;height:12px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#DBEAFE;border-right:2px solid #1D4ED8;"></div></div><span style="font-size:12px;font-weight:700;color:#1D4ED8;width:20px;">'+n+'</span></div>';})()}
            <div style="font-size:11px;font-weight:700;color:var(--purple);margin-bottom:6px;">Moore Market</div>
            ${(()=>{
              return [['CAE','srv_cae'],['Cert.','srv_certificados'],['RGPD','srv_rgpd'],['CAE+RGPD','srv_cae_rgpd'],['Pack','srv_pack_completo']].map(([label,key])=>{
                const n=todos.filter(c=>c[key]).length;
                const pct=total>0?Math.round(n/total*100):0;
                return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;"><span style="font-size:11px;width:60px;flex-shrink:0;color:var(--text);">'+label+'</span><div style="flex:1;height:10px;background:var(--border);border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#EDE9FE;border-right:2px solid #5B21B6;"></div></div><span style="font-size:11px;font-weight:700;color:#5B21B6;width:18px;">'+n+'</span></div>';
              }).join('');
            })()}
          </div>
          <!-- PENDIENTES (ofertados que aún no están en Cliente Captado) -->
          <div style="background:#F4F4F5;border-radius:var(--r);padding:10px;">
            <div style="font-size:10px;font-weight:700;color:#71717A;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;padding-bottom:4px;border-bottom:2px solid #D4D4D8;">⏳ Pendientes</div>
            <div style="font-size:11px;font-weight:700;color:#1D4ED8;margin-bottom:6px;">Aifink</div>
            ${(()=>{const n=todos.filter(c=>c.srv_aifink && c.etapa!=='Cliente Captado').length;const pct=total>0?Math.round(n/total*100):0;return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;"><div style="flex:1;height:12px;background:#E4E4E7;border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#D4D4D8;border-right:2px solid #71717A;"></div></div><span style="font-size:12px;font-weight:700;color:#52525B;width:20px;">'+n+'</span></div>';})()}
            <div style="font-size:11px;font-weight:700;color:var(--purple);margin-bottom:6px;">Moore Market</div>
            ${(()=>{
              return [['CAE','srv_cae'],['Cert.','srv_certificados'],['RGPD','srv_rgpd'],['CAE+RGPD','srv_cae_rgpd'],['Pack','srv_pack_completo']].map(([label,key])=>{
                const n=todos.filter(c=>c[key] && c.etapa!=='Cliente Captado').length;
                const pct=total>0?Math.round(n/total*100):0;
                return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;"><span style="font-size:11px;width:60px;flex-shrink:0;color:var(--text);">'+label+'</span><div style="flex:1;height:10px;background:#E4E4E7;border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#D4D4D8;border-right:2px solid #71717A;"></div></div><span style="font-size:11px;font-weight:700;color:#52525B;width:18px;">'+n+'</span></div>';
              }).join('');
            })()}
          </div>
          <!-- CONTRATADOS (solo Cliente Captado) -->
          <div style="background:#F3F7F4;border-radius:var(--r);padding:10px;">
            <div style="font-size:10px;font-weight:700;color:#3E7259;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;padding-bottom:4px;border-bottom:2px solid #7FB89A;">✅ Contratados</div>
            <div style="font-size:11px;font-weight:700;color:#1D4ED8;margin-bottom:6px;">Aifink</div>
            ${(()=>{const n=captados.filter(c=>c.srv_aifink).length;const pct=captados.length>0?Math.round(n/captados.length*100):0;return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;"><div style="flex:1;height:12px;background:#E6F2EB;border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#A9CFBB;border-right:2px solid #5C9E7C;"></div></div><span style="font-size:12px;font-weight:700;color:#3E7259;width:20px;">'+n+'</span></div>';})()}
            <div style="font-size:11px;font-weight:700;color:var(--purple);margin-bottom:6px;">Moore Market</div>
            ${(()=>{
              return [['CAE','srv_cae'],['Cert.','srv_certificados'],['RGPD','srv_rgpd'],['CAE+RGPD','srv_cae_rgpd'],['Pack','srv_pack_completo']].map(([label,key])=>{
                const n=captados.filter(c=>c[key]).length;
                const pct=captados.length>0?Math.round(n/captados.length*100):0;
                return '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;"><span style="font-size:11px;width:60px;flex-shrink:0;color:var(--text);">'+label+'</span><div style="flex:1;height:10px;background:#E6F2EB;border-radius:4px;overflow:hidden;"><div style="height:100%;width:'+pct+'%;background:#A9CFBB;border-right:2px solid #5C9E7C;"></div></div><span style="font-size:11px;font-weight:700;color:#3E7259;width:18px;">'+n+'</span></div>';
              }).join('');
            })()}
          </div>
        </div>
      </div>
    </div>

    <!-- Facturación prevista y reparto de comisiones (cierres "Cliente Captado") -->
    <div class="dash-card" style="margin-top:12px;">
      <div class="dash-card-header">
        <i class="ti ti-cash" aria-hidden="true"></i>
        <span>Facturación y Comisiones — Cierres Captados</span>
      </div>
      ${aaffCaptTotal === 0 ? `
      <p style="color:var(--muted);font-size:13px;margin-top:12px;">Aún no hay contactos cerrados como "Cliente Captado".</p>
      ` : `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px;">
        <div style="text-align:center;background:#F0FBF6;border:1px solid #A9CFBB;border-radius:var(--r);padding:10px;">
          <div style="font-size:16px;font-weight:700;color:#3E7259;">${fmtEUR(totalFacturacionCaptados)}</div>
          <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">Facturación prevista</div>
          <div style="font-size:10px;color:var(--muted);">${fmtNum(totalComunidadesCapt)} comunidades</div>
        </div>
        <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:10px;">
          <div style="font-size:16px;font-weight:700;color:var(--purple);">${fmtEUR(totalComisionAAFF)}</div>
          <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">Comisión AAFF</div>
        </div>
        <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:10px;">
          <div style="font-size:16px;font-weight:700;color:var(--purple);">${fmtEUR(totalComisionProveedorVisalia)}</div>
          <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">Comisión Proveedor Visalia</div>
        </div>
        <div style="text-align:center;background:var(--bg);border-radius:var(--r);padding:10px;">
          <div style="font-size:16px;font-weight:700;color:var(--purple);">${fmtEUR(totalComisionPropia)}</div>
          <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;">Comisión Propia</div>
        </div>
      </div>
      <div style="overflow-x:auto;margin-top:14px;">
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="border-bottom:1px solid var(--border);">
              <th style="text-align:left;padding:6px 8px;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;">AAFF</th>
              <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;">Comunidades</th>
              <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;">€/Comunidad</th>
              <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;">Facturación</th>
              <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;">Com. AAFF</th>
              <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;">Com. Prov. Visalia</th>
              <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600;font-size:10px;text-transform:uppercase;">Com. Propia</th>
            </tr>
          </thead>
          <tbody>
            ${captados.filter(c => (parseFloat(c.totalFacturacionPrevista)||0) > 0).map(c => `
            <tr style="border-bottom:1px solid var(--border);">
              <td style="padding:6px 8px;font-weight:600;">${esc(c.empresa_cliente||'—')}</td>
              <td style="padding:6px 8px;text-align:right;">${fmtNum(c.comunidadesCaptadas||0)}</td>
              <td style="padding:6px 8px;text-align:right;">${fmtEUR(c.precioPorComunidad||0)}</td>
              <td style="padding:6px 8px;text-align:right;font-weight:600;color:#3E7259;">${fmtEUR(c.totalFacturacionPrevista||0)}</td>
              <td style="padding:6px 8px;text-align:right;">${fmtEUR(c.comisionAAFF||0)}</td>
              <td style="padding:6px 8px;text-align:right;">${fmtEUR(c.comisionProveedorVisalia||0)}</td>
              <td style="padding:6px 8px;text-align:right;">${fmtEUR(c.comisionPropia||0)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      `}
    </div>`;
}

// ── LISTA DE CONTACTOS ────────────────────────────────────────────────────────
function renderCRMList(contactos) {
  const el = document.getElementById('crm-list');
  if (!el) return;

  if (!contactos.length) {
    el.innerHTML = `<div class="empty-state"><i class="ti ti-users"></i><p>No hay contactos comerciales. Pulsa "+ Nuevo contacto" para añadir.</p></div>`;
    return;
  }

  const ordenEtapa = Object.fromEntries(CRM_ETAPAS.map((e,i) => [e,i]));
  contactos = [...contactos].sort((a,b) => (ordenEtapa[a.etapa]??99) - (ordenEtapa[b.etapa]??99));

  // Helper badges servicios
  const srvBadges = c => {
    const items = [];
    if (c.srv_aifink)        items.push('<span style="background:#DBEAFE;color:#1D4ED8;" class="crm-badge">Aifink</span>');
    if (c.srv_cae)           items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">CAE</span>');
    if (c.srv_certificados)  items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">Cert.</span>');
    if (c.srv_rgpd)          items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">RGPD</span>');
    if (c.srv_cae_rgpd)      items.push('<span style="background:#EDE9FE;color:#5B21B6;" class="crm-badge">CAE+RGPD</span>');
    if (c.srv_pack_completo) items.push('<span style="background:#5B21B6;color:#fff;" class="crm-badge">Pack</span>');
    return items.join('');
  };

  const aifinkBadge = c => {
    if (c.interesadoAifink === 'SI')                        return '<span style="background:#DBEAFE;color:#1D4ED8;" class="crm-badge">✅ Sí</span>';
    if (c.interesadoAifink === 'NO')                        return '<span style="background:#FEE2E2;color:#991B1B;" class="crm-badge">❌ No</span>';
    if (c.interesadoAifink === 'A la espera de contabilidad') return '<span style="background:#FEF3C7;color:#B45309;" class="crm-badge">⏳ Contab.</span>';
    return '<span style="color:var(--muted);font-size:11px;">—</span>';
  };

  const normativaBadge = c => {
    if (c.interesNormativas === 'SI')                       return '<span style="background:#DBEAFE;color:#1D4ED8;" class="crm-badge">✅ Sí</span>';
    if (c.interesNormativas === 'NO')                        return '<span style="background:#FEE2E2;color:#991B1B;" class="crm-badge">❌ No</span>';
    if (c.interesNormativas === 'INDECISO')                  return '<span style="background:#FEF3C7;color:#B45309;" class="crm-badge">🤔 Indeciso</span>';
    if (c.interesNormativas === 'PENDIENTE DE RESPUESTA')    return '<span style="background:#F3F4F6;color:#6B7280;" class="crm-badge">⏳ Pend.</span>';
    return '<span style="color:var(--muted);font-size:11px;">—</span>';
  };

  // ── VISTA DESKTOP: tabla ────────────────────────────────────────────────
  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>AAFF / Empresa</th>
            <th>Contacto</th>
            <th class="crm-th-wrap">Prescriptor /<br>Responsable</th>
            <th>Etapa</th>
            <th>Aifink</th>
            <th>Normativa</th>
            <th class="crm-th-wrap">Programa /<br>Competidor</th>
            <th>Servicios MM</th>
            <th>CCPP</th>
            <th style="min-width:130px;">Próx. acción</th>
            <th class="crm-col-actions" style="width:80px;"></th>
          </tr>
        </thead>
        <tbody>
          ${contactos.map(c => {
            const ec = CRM_ETAPA_COLOR[c.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
            return `<tr class="crm-tr" onclick="openModalCRM('${c.id}')">
              <td>
                <div class="crm-cell-main">${esc(c.empresa_cliente||'—')}</div>
                ${c.etapa==='Descartado'&&c.motivoNoCont ? `<div class="crm-cell-sub" style="color:#991B1B;">✗ ${esc(c.motivoNoCont)}</div>` : ''}
              </td>
              <td>
                <div class="crm-cell-main">${esc(c.contacto||'—')}</div>
                ${c.telefono ? `<div class="crm-cell-sub"><i class="ti ti-phone" style="font-size:10px;"></i> ${esc(c.telefono)}</div>` : ''}
              </td>
              <td class="crm-cell-sub">
                ${c.prescriptorVisalia ? `<div><i class="ti ti-star" style="color:#F59E0B;font-size:10px;"></i> ${esc(c.prescriptorVisalia)}</div>` : '—'}
                ${c.responsable ? `<div style="color:var(--purple);"><i class="ti ti-user" style="font-size:10px;"></i> ${esc(c.responsable)}</div>` : ''}
              </td>
              <td>
                <span style="background:${ec.bg};color:${ec.color};font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;white-space:nowrap;">${esc(c.etapa||'—')}</span>
              </td>
              <td>${aifinkBadge(c)}</td>
              <td>${normativaBadge(c)}</td>
              <td class="crm-cell-sub">
                ${c.programaActual ? `<div><i class="ti ti-device-desktop" style="font-size:10px;"></i> ${esc(c.programaActual)}</div>` : ''}
                ${c.competidor ? `<div style="color:#A15A56;"><i class="ti ti-briefcase" style="font-size:10px;"></i> ${esc(c.competidor)}</div>` : ''}
                ${(!c.programaActual && !c.competidor) ? '<span style="color:var(--muted);font-size:11px;">—</span>' : ''}
              </td>
              <td>${srvBadges(c) || '<span style="color:var(--muted);font-size:11px;">—</span>'}</td>
              <td class="crm-cell-main" style="text-align:center;">${parseInt(c.ccppCaptadas)||0}</td>
              <td>
                ${c.proximaAccion ? `<div class="crm-cell-main" style="color:var(--purple);font-size:11px;">${esc(c.proximaAccion)}</div>` : '<span style="color:var(--muted);font-size:11px;">—</span>'}
                ${c.fechaProximaAccion ? `<div class="crm-cell-sub">${esc(c.fechaProximaAccion)}</div>` : ''}
              </td>
              <td class="crm-col-actions" onclick="event.stopPropagation()" style="text-align:right;">
                <button onclick="openModalCRM('${c.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
                <button onclick="deleteCRM('${c.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  // ── VISTA MÓVIL: cards apiladas ─────────────────────────────────────────
  const cardsHTML = `
    <div class="crm-cards-mob">
      ${contactos.map(c => {
        const ec = CRM_ETAPA_COLOR[c.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
        return `<div class="crm-card-mob" onclick="openModalCRM('${c.id}')">
          <div class="crm-card-mob-header">
            <div>
              <div class="crm-cell-main">${esc(c.empresa_cliente||'Sin nombre')}</div>
              ${c.contacto ? `<div class="crm-cell-sub">${esc(c.contacto)}${c.telefono?' · '+esc(c.telefono):''}</div>` : ''}
            </div>
            <span style="background:${ec.bg};color:${ec.color};font-size:10px;font-weight:600;padding:2px 8px;border-radius:20px;flex-shrink:0;">${esc(c.etapa||'—')}</span>
          </div>
          <div class="crm-card-mob-body">
            ${c.prescriptorVisalia ? `<div class="crm-cell-sub"><i class="ti ti-star" style="color:#F59E0B;font-size:10px;"></i> ${esc(c.prescriptorVisalia)}</div>` : ''}
            ${c.responsable ? `<div class="crm-cell-sub" style="color:var(--purple);"><i class="ti ti-user" style="font-size:10px;"></i> ${esc(c.responsable)}</div>` : ''}
            ${c.programaActual ? `<div class="crm-cell-sub"><i class="ti ti-device-desktop" style="font-size:10px;"></i> ${esc(c.programaActual)}</div>` : ''}
            ${c.competidor ? `<div class="crm-cell-sub" style="color:#A15A56;"><i class="ti ti-briefcase" style="font-size:10px;"></i> ${esc(c.competidor)}</div>` : ''}
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">
              ${aifinkBadge(c)}
              ${normativaBadge(c)}
              ${srvBadges(c)}
              ${parseInt(c.ccppCaptadas)>0 ? `<span class="crm-badge" style="background:#EDE9FE;color:#5B21B6;">${c.ccppCaptadas} CCPP</span>` : ''}
            </div>
            ${c.proximaAccion ? `<div class="crm-cell-sub" style="color:var(--purple);margin-top:4px;"><i class="ti ti-clock" style="font-size:10px;"></i> ${esc(c.proximaAccion)}</div>` : ''}
          </div>
          <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
            <button onclick="openModalCRM('${c.id}')" class="btn-sm"><i class="ti ti-edit" style="font-size:12px;"></i> Editar</button>
            <button onclick="deleteCRM('${c.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash" style="font-size:12px;"></i></button>
          </div>
        </div>`;
      }).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}


// Gestiona el clic en los chips de etapa del pipeline CRM:
// marca el chip activo, guarda el valor en el input oculto, muestra el aviso
// de "cierre de contacto" para Cliente Captado/Descartado y el motivo para Descartado
function seleccionarEtapaCRM(etapa) {
  const hidden = document.getElementById('crm-etapa');
  if (hidden) hidden.value = etapa;

  document.querySelectorAll('.crm-etapa-chip').forEach(chip => {
    const activo = chip.dataset.etapa === etapa;
    const ec = CRM_ETAPA_COLOR[chip.dataset.etapa] || {color:'#6B7280'};
    chip.style.outline   = activo ? `2px solid ${ec.color}` : 'none';
    chip.style.boxShadow = activo ? `0 0 0 1px ${ec.color}` : 'none';
    const check = chip.querySelector('.crm-etapa-check');
    if (check) check.style.display = activo ? 'inline' : 'none';
  });

  const esCierre = etapa === 'Cliente Captado' || etapa === 'Descartado';
  const aviso = document.getElementById('crm-etapa-cierre-aviso');
  if (aviso) aviso.style.display = esCierre ? 'flex' : 'none';

  const motivoWrap = document.getElementById('crm-motivo-wrap');
  if (motivoWrap) motivoWrap.style.display = etapa === 'Descartado' ? '' : 'none';

  const captadoWrap = document.getElementById('crm-captado-wrap');
  if (captadoWrap) captadoWrap.style.display = etapa === 'Cliente Captado' ? '' : 'none';
}

// Recalcula en tiempo real, dentro del submenú de cierre "Cliente Captado":
// - Total Facturación Prevista = Comunidades Captadas × Precio por Comunidad
// - Comisión Propia = Total Facturación Prevista − Comisión AAFF − Comisión Proveedor Visalia
// ── Formato numérico español (separador de miles "." y decimales ",") ──
// fmtNum: para cifras sueltas (recuentos, CCPP...) sin símbolo de moneda.
// agruparMiles: inserta "." cada 3 dígitos, sin depender de toLocaleString
// (que en algunos navegadores no agrupa correctamente números de 4 cifras).
function agruparMiles(enteroStr) {
  return enteroStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
function fmtNum(v) {
  const n = Number(v || 0);
  const neg = n < 0;
  const abs = Math.round(Math.abs(n) * 100) / 100;
  const entero = Math.trunc(abs);
  const decimales = Math.round((abs - entero) * 100);
  let str = agruparMiles(String(entero));
  if (decimales > 0) str += ',' + String(decimales).padStart(2, '0');
  return (neg ? '-' : '') + str;
}

// parseNumES: convierte un texto con formato español ("1.234,56") a número.
function parseNumES(str) {
  if (str === null || str === undefined || str === '') return 0;
  const limpio = String(str).replace(/\./g, '').replace(',', '.');
  const n = parseFloat(limpio);
  return isNaN(n) ? 0 : n;
}

// formatearMilesCRM: reformatea en vivo un <input> de texto con separador de
// miles mientras el usuario escribe, conservando los decimales tras la coma.
function formatearMilesCRM(el) {
  let valor = el.value;
  // Solo dígitos y una coma decimal
  valor = valor.replace(/[^\d,]/g, '');
  const partes = valor.split(',');
  let entero = partes[0].replace(/^0+(?=\d)/, ''); // quitar ceros a la izquierda
  const decimales = partes.length > 1 ? ',' + partes.slice(1).join('').slice(0,2) : '';
  entero = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  el.value = entero + decimales;
  if (typeof calcularFacturacionCRM === 'function') calcularFacturacionCRM();
}

// initFormatoMilesCRM: formatea un número guardado (ej. 1234.5) al abrir el
// formulario, para que se muestre ya con separador de miles ("1.234,5").
function initFormatoMilesCRM(v) {
  if (v === undefined || v === null || v === '') return '';
  const n = Number(v);
  if (isNaN(n)) return '';
  const neg = n < 0;
  const abs = Math.round(Math.abs(n) * 100) / 100;
  const entero = Math.trunc(abs);
  const decimales = Math.round((abs - entero) * 100);
  let decStr = '';
  if (decimales > 0) decStr = (decimales % 10 === 0) ? ',' + (decimales / 10) : ',' + String(decimales).padStart(2, '0');
  return (neg ? '-' : '') + agruparMiles(String(entero)) + decStr;
}

function calcularFacturacionCRM() {
  const nComunidades = parseNumES(document.getElementById('crm-comunidadesCaptadas')?.value);
  const precio        = parseNumES(document.getElementById('crm-precioPorComunidad')?.value);
  const comisionAAFF     = parseNumES(document.getElementById('crm-comisionAAFF')?.value);
  const comisionVisalia  = parseNumES(document.getElementById('crm-comisionProveedorVisalia')?.value);

  const total = nComunidades * precio;
  const totalEl = document.getElementById('crm-totalFacturacionPrevista');
  if (totalEl) totalEl.value = fmtEUR(total);

  const comisionPropia = total - comisionAAFF - comisionVisalia;
  const propiaEl = document.getElementById('crm-comisionPropia');
  if (propiaEl) {
    const signo = comisionPropia < 0 ? '-' : '';
    propiaEl.value = signo + fmtEUR(Math.abs(comisionPropia));
    propiaEl.style.color = comisionPropia < 0 ? '#B91C1C' : '#3E7259';
    propiaEl.title = comisionPropia < 0 ? 'El reparto asignado a AAFF + Proveedor Visalia supera la facturación prevista.' : '';
  }
}

// ── MODAL NUEVO / EDITAR CONTACTO ─────────────────────────────────────────────
function openModalCRM(id) {
  const c = id ? (data.contactos||[]).find(x=>x.id===id)||{} : {};

  // Chips de color para el estado del pipeline (sustituye al <select> nativo)
  // Cliente Captado y Descartado son etapas de CIERRE: se marcan con 🔒 y disparan el aviso
  const ETAPAS_CIERRE = ['Cliente Captado','Descartado'];
  const etapaActual = c.etapa || CRM_ETAPAS[0];
  const etapaChips = CRM_ETAPAS.map(e => {
    const ec = CRM_ETAPA_COLOR[e] || {bg:'#F3F4F6', color:'#6B7280'};
    const esCierre = ETAPAS_CIERRE.includes(e);
    const activo = etapaActual === e;
    return `<button type="button" class="crm-etapa-chip" data-etapa="${esc(e)}" onclick="seleccionarEtapaCRM('${esc(e)}')"
      style="display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:20px;background:${ec.bg};color:${ec.color};font-size:12px;font-weight:600;cursor:pointer;border:${esCierre?'1.5px dashed '+ec.color+'88':'1px solid '+ec.color+'33'};${activo?`outline:2px solid ${ec.color};box-shadow:0 0 0 1px ${ec.color};`:''}">
      <span class="crm-etapa-check" style="display:${activo?'inline':'none'};">✓</span>${esCierre?'🔒 ':''}${esc(e)}
    </button>`;
  }).join('');

  const motivoOpts = ['Precio','Servicio','Relacional','Otros'].map(m =>
    `<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px;background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:6px 10px;">
      <input type="radio" name="crm-motivo" value="${m}" ${c.motivoNoCont===m?'checked':''} style="accent-color:var(--purple);">${m}
    </label>`).join('');

  const prescOpts = (data.prescriptores||[]).map(p =>
    `<option value="${esc(p.nombre)}" ${c.prescriptorVisalia===p.nombre?'selected':''}>${esc(p.nombre)} — ${esc(p.zona||'')}</option>`).join('');

  const mmSrvOpts = [
    ['crm-srv-cae','srv_cae','CAE'],
    ['crm-srv-certificados','srv_certificados','Certificados'],
    ['crm-srv-rgpd','srv_rgpd','RGPD'],
    ['crm-srv-cae-rgpd','srv_cae_rgpd','CAE + RGPD'],
    ['crm-srv-pack-completo','srv_pack_completo','Pack completo']
  ].map(([id2,key,label]) =>
    `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;margin-bottom:5px;">
      <input type="checkbox" id="${id2}" ${c[key]?'checked':''} style="width:15px;height:15px;accent-color:var(--purple);">
      ${label}
    </label>`).join('');

  const aifinkInteresOpts = [
    ['SI','✅ Sí'],['NO','❌ No'],
    ['A la espera de contabilidad','⏳ A la espera de contabilidad']
  ].map(([v,l]) => `<option value="${v}" ${c.interesadoAifink===v?'selected':''}>${l}</option>`).join('');

  const normativaInteresOpts = [
    ['SI','✅ Sí'],['NO','❌ No'],
    ['INDECISO','🤔 Indeciso'],['PENDIENTE DE RESPUESTA','⏳ Pendiente de respuesta']
  ].map(([v,l]) => `<option value="${v}" ${c.interesNormativas===v?'selected':''}>${l}</option>`).join('');

  const buildDropdownOpts = (opciones, valorActual) => {
    const lista = (valorActual && !opciones.includes(valorActual)) ? [valorActual, ...opciones] : opciones;
    return lista.map(v => `<option value="${esc(v)}" ${valorActual===v?'selected':''}>${esc(v)}</option>`).join('');
  };
  const programaActualOpts  = buildDropdownOpts(CRM_PROGRAMA_ACTUAL_OPTS, c.programaActual||'');
  const proveedorActualOpts = buildDropdownOpts(CRM_PROVEEDOR_ACTUAL_OPTS, c.competidor||'');

  const eliminarBtn = id ? `<div style="text-align:right;margin-top:4px;">
    <button onclick="deleteCRM('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
      <i class="ti ti-trash"></i> Eliminar contacto
    </button>
  </div>` : '';

  const body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px;">

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:8px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Estado Pipeline</div></div>
    <div class="form-group" style="grid-column:1/-1;">
      <div style="display:flex;flex-wrap:wrap;gap:8px;">${etapaChips}</div>
      <input type="hidden" id="crm-etapa" value="${esc(etapaActual)}">
      <div id="crm-etapa-cierre-aviso" style="display:${ETAPAS_CIERRE.includes(etapaActual)?'flex':'none'};align-items:center;gap:8px;margin-top:10px;padding:8px 12px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:var(--r);font-size:12px;color:#92400E;">
        <i class="ti ti-lock" style="font-size:14px;"></i>
        <span>Esta etapa <strong>cierra</strong> el contacto: deja de contar como "en gestión" y pasa al sumatorio de captados/descartados del dashboard.</span>
      </div>
    </div>
    <div class="form-group" id="crm-motivo-wrap" style="display:${c.etapa==='Descartado'?'':'none'};grid-column:1/-1;">
      <label>Motivo de no contratación</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">${motivoOpts}</div>
      <textarea id="crm-motivoDetalle" style="margin-top:8px;font-size:12px;min-height:48px;" placeholder="Detalle adicional...">${esc(c.motivoDetalle||'')}</textarea>
    </div>
    <div class="form-group" id="crm-captado-wrap" style="display:${c.etapa==='Cliente Captado'?'':'none'};grid-column:1/-1;background:#F0FBF6;border:1px solid #A9CFBB;border-radius:var(--r);padding:12px 14px;">
      <label style="color:#3E7259;font-weight:700;"><i class="ti ti-circle-check" style="font-size:14px;"></i> Datos del cierre</label>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px 14px;margin-top:10px;">
        <div class="form-group" style="margin:0;">
          <label style="font-size:12px;">Comunidades Captadas</label>
          <input id="crm-comunidadesCaptadas" type="text" inputmode="decimal" value="${esc(initFormatoMilesCRM(c.comunidadesCaptadas ?? c.ccppCaptadas))}" placeholder="Nº comunidades" autocomplete="off" oninput="formatearMilesCRM(this)">
        </div>
        <div class="form-group" style="margin:0;">
          <label style="font-size:12px;">Precio por Comunidad (€)</label>
          <input id="crm-precioPorComunidad" type="text" inputmode="decimal" value="${esc(initFormatoMilesCRM(c.precioPorComunidad))}" placeholder="0" autocomplete="off" oninput="formatearMilesCRM(this)">
        </div>
        <div class="form-group" style="margin:0;grid-column:1/-1;">
          <label style="font-size:12px;">Total Facturación Prevista (€)</label>
          <input id="crm-totalFacturacionPrevista" type="text" value="${esc(fmtEUR(c.totalFacturacionPrevista||0))}" readonly style="background:var(--bg);font-weight:700;color:#3E7259;">
        </div>
        <div style="grid-column:1/-1;font-size:11px;font-weight:700;color:#3E7259;text-transform:uppercase;letter-spacing:0.04em;margin-top:6px;padding-top:8px;border-top:1px solid #A9CFBB;">Reparto de comisiones</div>
        <div class="form-group" style="margin:0;">
          <label style="font-size:12px;">Comisión AAFF (€)</label>
          <input id="crm-comisionAAFF" type="text" inputmode="decimal" value="${esc(initFormatoMilesCRM(c.comisionAAFF))}" placeholder="0" autocomplete="off" oninput="formatearMilesCRM(this)">
        </div>
        <div class="form-group" style="margin:0;">
          <label style="font-size:12px;">Comisión Proveedor Visalia (€)</label>
          <input id="crm-comisionProveedorVisalia" type="text" inputmode="decimal" value="${esc(initFormatoMilesCRM(c.comisionProveedorVisalia))}" placeholder="0" autocomplete="off" oninput="formatearMilesCRM(this)">
        </div>
        <div class="form-group" style="margin:0;">
          <label style="font-size:12px;">Comisión Propia (€) <span style="font-weight:400;color:var(--muted);">— automática</span></label>
          <input id="crm-comisionPropia" type="text" value="${esc(fmtEUR(c.comisionPropia||0))}" readonly style="background:var(--bg);font-weight:700;color:#3E7259;">
        </div>
      </div>
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Prescriptor Visalia</div></div>
    <div style="grid-column:1/-1;" class="form-group">
      <select id="crm-prescriptorVisalia">
        <option value="">— Sin prescriptor —</option>
        ${prescOpts}
      </select>
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Datos del contacto</div></div>
    <div class="form-group"><label>Empresa / AAFF *</label>
      <input id="crm-empresa_cliente" value="${esc(c.empresa_cliente||'')}" placeholder="Nombre de la empresa cliente" autocomplete="off">
    </div>
    <div class="form-group"><label>Persona de contacto</label>
      <input id="crm-contacto" value="${esc(c.contacto||'')}" placeholder="Nombre y apellidos" autocomplete="off">
    </div>
    <div class="form-group"><label>Teléfono</label>
      <input id="crm-telefono" value="${esc(c.telefono||'')}" placeholder="600 000 000" autocomplete="off">
    </div>
    <div class="form-group"><label>Email</label>
      <input id="crm-email_contacto" type="text" inputmode="email" value="${esc(c.email_contacto||'')}" placeholder="email@empresa.com" autocomplete="off">
    </div>
    <div class="form-group"><label>Dirección</label>
      <input id="crm-direccion" value="${esc(c.direccion||'')}" placeholder="C/ Ejemplo, 1" autocomplete="off">
    </div>
    <div class="form-group"><label>Población</label>
      <input id="crm-poblacion" value="${esc(c.poblacion||'')}" placeholder="Ciudad" autocomplete="off">
    </div>
    <div class="form-group"><label>Provincia</label>
      <input id="crm-provincia" value="${esc(c.provincia||'')}" placeholder="Provincia" autocomplete="off">
    </div>
    <div class="form-group"><label>CP</label>
      <input id="crm-cp" value="${esc(c.cp||'')}" placeholder="00000" autocomplete="off">
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Oportunidad comercial</div></div>
    <div class="form-group"><label>Interesado en Aifink</label>
      <select id="crm-interesadoAifink">
        <option value="">—</option>
        ${aifinkInteresOpts}
      </select>
    </div>
    <div class="form-group"><label>Interés en Normativa</label>
      <select id="crm-interesNormativas">
        <option value="">—</option>
        ${normativaInteresOpts}
      </select>
    </div>
    <div class="form-group"><label>Comunidades en gestión (CCPP)</label>
      <input id="crm-ccppCaptadas" type="number" value="${esc(String(c.ccppCaptadas||''))}" placeholder="Nº comunidades" autocomplete="off">
    </div>
    <div class="form-group"><label>Programa actual del cliente</label>
      <select id="crm-programaActual">
        <option value="">—</option>
        ${programaActualOpts}
      </select>
    </div>
    <div class="form-group"><label>Proveedor competidor</label>
      <select id="crm-competidor">
        <option value="">—</option>
        ${proveedorActualOpts}
      </select>
    </div>
    <div class="form-group"><label>Precio competidor (€)</label>
      <input id="crm-precioCompetidor" value="${esc(c.precioCompetidor||'')}" placeholder="0" autocomplete="off">
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Servicios de interés</div></div>
    <div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;">
      <div style="font-size:11px;font-weight:700;color:#1D4ED8;text-transform:uppercase;margin-bottom:8px;">Aifink</div>
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;">
        <input type="checkbox" id="crm-srv-aifink" ${c.srv_aifink?'checked':''} style="width:15px;height:15px;accent-color:#1D4ED8;">
        Plataforma Aifink
      </label>
    </div>
    <div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--r);padding:12px;">
      <div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;margin-bottom:8px;">Moore Market</div>
      ${mmSrvOpts}
    </div>

    <div style="grid-column:1/-1;"><div style="font-size:11px;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:0.05em;margin:16px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--purple-l);">Vinculación y seguimiento</div></div>
    <div class="form-group"><label>Responsable comercial</label>
      <select id="crm-responsable">
        <option value="">—</option>
        ${optListUsuarios(c.responsable||'')}
      </select>
    </div>
    <div class="form-group"><label>Fecha demo</label>
      <input type="date" id="crm-fechaDemo" value="${esc(c.fechaDemo||'')}">
    </div>
    <div class="form-group"><label>Fecha envío propuesta</label>
      <input type="date" id="crm-fechaPropuesta" value="${esc(c.fechaPropuesta||'')}">
    </div>
    <div class="form-group"><label>Fecha firma contrato</label>
      <input type="date" id="crm-fechaContrato" value="${esc(c.fechaContrato||'')}">
    </div>
    <div class="form-group"><label>Fecha inicio implantación</label>
      <input type="date" id="crm-fechaImplantacion" value="${esc(c.fechaImplantacion||'')}">
    </div>
    <div class="form-group"><label>Próxima acción</label>
      <input id="crm-proximaAccion" value="${esc(c.proximaAccion||'')}" placeholder="Ej. Llamar para seguimiento" autocomplete="off">
    </div>
    <div class="form-group"><label>Fecha próxima acción</label>
      <input type="date" id="crm-fechaProximaAccion" value="${esc(c.fechaProximaAccion||'')}">
    </div>
    <div style="grid-column:1/-1;" class="form-group"><label>Observaciones</label>
      <textarea id="crm-observaciones" style="min-height:80px;" placeholder="Notas, detalles...">${esc(c.observaciones||'')}</textarea>
    </div>
    ${eliminarBtn}
  </div>`;

  _modalCustomCallback = () => {
    const empresa_cliente = document.getElementById('crm-empresa_cliente')?.value?.trim();
    if (!empresa_cliente) { showToast('El nombre de empresa/AAFF es obligatorio'); return; }

    const campos = ['empresa_cliente','contacto','telefono','email_contacto','direccion',
      'poblacion','provincia','cp','etapa','ccppCaptadas','programaActual',
      'prescriptorVisalia','interesadoAifink','interesNormativas','competidor','precioCompetidor','motivoDetalle',
      'responsable','fechaDemo','fechaPropuesta','fechaContrato',
      'fechaImplantacion','proximaAccion','fechaProximaAccion','observaciones'];

    const obj = { id: id || ('crm'+Date.now()) };
    campos.forEach(f => {
      const el = document.getElementById('crm-'+f);
      if (el) obj[f] = el.value?.trim ? el.value.trim() : el.value;
    });

    // Campos numéricos del cierre "Cliente Captado": vienen con formato español
    // (separador de miles ".", decimales ",") desde el input de texto — se
    // convierten aquí a números limpios antes de guardar en Firebase.
    obj.comunidadesCaptadas       = parseNumES(document.getElementById('crm-comunidadesCaptadas')?.value);
    obj.precioPorComunidad        = parseNumES(document.getElementById('crm-precioPorComunidad')?.value);
    obj.comisionAAFF              = parseNumES(document.getElementById('crm-comisionAAFF')?.value);
    obj.comisionProveedorVisalia  = parseNumES(document.getElementById('crm-comisionProveedorVisalia')?.value);

    // Total facturación prevista del cierre = Comunidades Captadas × Precio por Comunidad
    obj.totalFacturacionPrevista = obj.comunidadesCaptadas * obj.precioPorComunidad;
    // Comisión Propia = Total Facturación Prevista − Comisión AAFF − Comisión Proveedor Visalia
    obj.comisionPropia = obj.totalFacturacionPrevista - obj.comisionAAFF - obj.comisionProveedorVisalia;

    // Radio motivo
    const motivoRadio = document.querySelector('input[name="crm-motivo"]:checked');
    obj.motivoNoCont = motivoRadio ? motivoRadio.value : '';

    // Checkboxes servicios
    obj.srv_aifink        = document.getElementById('crm-srv-aifink')?.checked || false;
    obj.srv_cae           = document.getElementById('crm-srv-cae')?.checked || false;
    obj.srv_certificados  = document.getElementById('crm-srv-certificados')?.checked || false;
    obj.srv_rgpd          = document.getElementById('crm-srv-rgpd')?.checked || false;
    obj.srv_cae_rgpd      = document.getElementById('crm-srv-cae-rgpd')?.checked || false;
    obj.srv_pack_completo = document.getElementById('crm-srv-pack-completo')?.checked || false;

    if (!data.contactos) data.contactos = [];
    if (id) {
      const idx = data.contactos.findIndex(x=>x.id===id);
      if (idx>=0) data.contactos[idx] = obj; else data.contactos.push(obj);
    } else {
      data.contactos.push(obj);
    }

    // Crear/actualizar/eliminar evento en agenda según la fecha de próxima acción
    // Solo se exige la FECHA; el texto de la acción es opcional (se usa un título por defecto si falta)
    const tieneProxAccion = !!obj.fechaProximaAccion;
    if (!Array.isArray(data.eventos)) data.eventos = [];
    const evId = 'ev_crm_' + obj.id; // id determinista y estable por contacto
    if (tieneProxAccion) {
      obj._eventoAgendaId = evId;  // guardar referencia en el contacto
      const tituloAccion = obj.proximaAccion || 'Seguimiento comercial';
      const eventoAgenda = {
        id: evId,
        titulo: '[CRM] ' + tituloAccion + ' — ' + (obj.empresa_cliente || empresa_cliente),
        fecha: obj.fechaProximaAccion,
        hora: '',
        empresa: obj.empresa || '',
        responsable: obj.responsable || '',
        estado: 'Pendiente',
        notas: 'Próxima acción CRM: ' + (obj.empresa_cliente || empresa_cliente),
        _crmContactoId: obj.id
      };
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos[evIdx] = eventoAgenda;
      else data.eventos.push(eventoAgenda);
    } else {
      // Sin fecha de próxima acción: eliminar el evento vinculado si existía
      delete obj._eventoAgendaId;
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos.splice(evIdx, 1);
    }

    // Asegurar que el contacto tiene _eventoAgendaId actualizado
    const idxFinal = data.contactos.findIndex(x => x.id === obj.id);
    if (idxFinal >= 0) data.contactos[idxFinal] = obj;

    if (fbConnected && fbRef) {
      // IMPORTANTE: escribir contactos y eventos en UNA sola actualización atómica.
      // Si se hacen dos .set() seguidos, el listener realtime de 'holding-data' puede
      // disparar entre medias y sobreescribir el "data" local con la versión del
      // servidor (que aún no tiene el evento nuevo), perdiendo el evento antes de
      // llegar a guardarlo. update() con varias rutas evita esa condición de carrera.
      fbRef.update({ contactos: data.contactos, eventos: data.eventos }, err => {
        if (err) { showToast('Error guardando: ' + err.message); return; }
        logAction(id ? 'EDITAR' : 'CREAR', 'contacto_crm', empresa_cliente);
        closeModal(); renderCRM();
        showToast((id ? 'Contacto actualizado ✓' : 'Contacto creado ✓') +
          (tieneProxAccion ? ' · 📅 Evento en agenda creado' : ''));
      });
    } else {
      saveData(); closeModal(); renderCRM();
      showToast(id ? 'Contacto actualizado ✓' : 'Contacto creado ✓');
    }
  };

  openModalCustom(id ? 'Editar contacto' : 'Nuevo contacto comercial', body);
}

function deleteCRM(id) {
  if (!confirm('¿Eliminar este contacto comercial?')) return;
  data.contactos = (data.contactos||[]).filter(c=>c.id!==id);
  // Eliminar también el evento de agenda vinculado a este contacto, si existe
  const evId = 'ev_crm_' + id;
  data.eventos = (data.eventos||[]).filter(e=>e.id!==evId);
  if (fbConnected && fbRef) {
    fbRef.update({ contactos: data.contactos, eventos: data.eventos });
  } else {
    saveData();
  }
  closeModal(); renderCRM();
  showToast('Contacto eliminado');
}

/* ═══════════════════════════════════════════════════════════════════════════
   PRESCRIPTORES VISALIA — Configuración
   ═══════════════════════════════════════════════════════════════════════════ */

function renderPrescriptores() {
  const el = document.getElementById('prescriptores-list');
  if (!el) return;
  const lista = data.prescriptores || [];

  if (!lista.length) {
    el.innerHTML = '<p style="color:var(--muted);font-size:13px;">No hay prescriptores. Pulsa "+ Nuevo prescriptor".</p>';
  } else {
    el.innerHTML = `<div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr style="background:var(--bg);border-bottom:2px solid var(--border);">
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Nombre</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Rol</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Zona</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Teléfono</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Email</th>
            <th style="text-align:left;padding:8px 12px;color:var(--muted);font-size:11px;text-transform:uppercase;">Propuesta</th>
            <th style="padding:8px;width:60px;"></th>
          </tr>
        </thead>
        <tbody>
          ${lista.map((p,i) => `<tr style="border-bottom:1px solid var(--border);" onmouseover="this.style.background='var(--surface)'" onmouseout="this.style.background=''">
            <td style="padding:10px 12px;font-weight:600;">${esc(p.nombre||'')}</td>
            <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(p.rol||'')}</td>
            <td style="padding:10px 12px;font-size:12px;color:var(--muted);">${esc(p.zona||'')}</td>
            <td style="padding:10px 12px;font-size:12px;">${esc(p.telefono||'')}</td>
            <td style="padding:10px 12px;font-size:12px;">${esc(p.email||'')}</td>
            <td style="padding:10px 12px;text-align:center;">
              <span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:10px;background:${p.propuestaEnviada==='SÍ'?'#D1FAE5':'#F3F4F6'};color:${p.propuestaEnviada==='SÍ'?'#065F46':'#6B7280'};">${esc(p.propuestaEnviada||'—')}</span>
            </td>
            <td style="padding:10px 8px;text-align:right;">
              <button onclick="openModalPrescriptor(${i})" class="btn-sm"><i class="ti ti-edit" style="font-size:12px;"></i></button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  }

  const btn = document.getElementById('btn-add-prescriptor');
  if (btn) {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => openModalPrescriptor(null));
  }
}

function openModalPrescriptor(idx) {
  const p = idx !== null ? (data.prescriptores||[])[idx] || {} : {};
  const body = `
    <div class="form-row">
      <div class="form-group"><label>Nombre *</label>
        <input id="presc-nombre" value="${esc(p.nombre||'')}" placeholder="Nombre completo" autocomplete="off">
      </div>
      <div class="form-group"><label>Rol</label>
        <input id="presc-rol" value="${esc(p.rol||'')}" placeholder="Autónomo, Empleado..." autocomplete="off">
      </div>
    </div>
    <div class="form-group"><label>Zona geográfica</label>
      <input id="presc-zona" value="${esc(p.zona||'')}" placeholder="Ej. Catalunya y Aragón" autocomplete="off">
    </div>
    <div class="form-row">
      <div class="form-group"><label>Teléfono</label>
        <input id="presc-telefono" value="${esc(p.telefono||'')}" placeholder="600 000 000" autocomplete="off">
      </div>
      <div class="form-group"><label>Email</label>
        <input id="presc-email" type="text" inputmode="email" value="${esc(p.email||'')}" placeholder="email@grupovisalia.com" autocomplete="off">
      </div>
    </div>
    <div class="form-group"><label>Propuesta enviada</label>
      <select id="presc-propuesta">
        <option value="">—</option>
        <option value="SÍ" ${p.propuestaEnviada==='SÍ'?'selected':''}>SÍ</option>
        <option value="NO" ${p.propuestaEnviada==='NO'?'selected':''}>NO</option>
      </select>
    </div>
    <div class="form-group"><label>Observaciones</label>
      <textarea id="presc-obs" style="min-height:64px;" autocomplete="off">${esc(p.obs||'')}</textarea>
    </div>
    ${idx!==null ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="eliminarPrescriptor(${idx})" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(idx !== null ? 'Editar prescriptor' : 'Nuevo prescriptor', body);

  _modalCustomCallback = () => {
    const nombre = document.getElementById('presc-nombre')?.value?.trim();
    if (!nombre) { showToast('El nombre es obligatorio'); return; }
    const obj = {
      nombre,
      rol:              document.getElementById('presc-rol')?.value?.trim() || '',
      zona:             document.getElementById('presc-zona')?.value?.trim() || '',
      telefono:         document.getElementById('presc-telefono')?.value?.trim() || '',
      email:            document.getElementById('presc-email')?.value?.trim() || '',
      propuestaEnviada: document.getElementById('presc-propuesta')?.value || '',
      obs:              document.getElementById('presc-obs')?.value?.trim() || '',
    };
    if (!data.prescriptores) data.prescriptores = [];
    if (idx !== null) data.prescriptores[idx] = obj;
    else data.prescriptores.push(obj);

    if (fbConnected && fbRef) {
      fbRef.child('prescriptores').set(data.prescriptores, err => {
        if (err) { showToast('Error: '+err.message); return; }
        closeModal(); renderPrescriptores();
        showToast(idx !== null ? 'Prescriptor actualizado ✓' : 'Prescriptor añadido ✓');
      });
    } else { saveData(); closeModal(); renderPrescriptores(); }
  };
}

function eliminarPrescriptor(idx) {
  if (!confirm('¿Eliminar este prescriptor?')) return;
  data.prescriptores.splice(idx, 1);
  if (fbConnected && fbRef) fbRef.child('prescriptores').set(data.prescriptores);
  else saveData();
  closeModal(); renderPrescriptores();
  showToast('Prescriptor eliminado');
}

/* ═══════════════════════════════════════════════════
   M&A — MOORE CAPITAL PARTNERS
   ═══════════════════════════════════════════════════ */

function getMyAInversores() { if (!Array.isArray(data.myaInversores)) data.myaInversores = []; return data.myaInversores; }
function getMyAPipeline()   { if (!Array.isArray(data.myaPipeline))   data.myaPipeline   = []; return data.myaPipeline; }

const MYA_ETAPAS = ['Contacto','Email enviado','Teaser + NDA','IM enviado','Reunión','KYC / Doc Legal','Firmado','Descartado'];
const MYA_ETAPA_COLOR = {
  'Contacto':          {bg:'#F3F4F6', color:'#4B5563'},
  'Email enviado':     {bg:'#E4EEF9', color:'#1762A8'},
  'Teaser + NDA':      {bg:'#FDF0DC', color:'#B06C10'},
  'IM enviado':        {bg:'#EEEDF8', color:'#4C45A5'},
  'Reunión':           {bg:'#E0F4EE', color:'#0D6B52'},
  'KYC / Doc Legal':   {bg:'#FDECDC', color:'#D9660D'},
  'Firmado':           {bg:'#E8F4E0', color:'#2E6B14'},
  'Descartado':        {bg:'#FAEAEA', color:'#9E2B2B'},
};
const MYA_TIERS = {
  '1': 'Tier 1 — Contacto directo',
  '2': 'Tier 2 — A través de sub-advisor',
  '3': 'Tier 3 — Necesita acceso',
  '4': 'Tier 4 — Institucional',
};

function switchMyASubTab(view) {
  document.querySelectorAll('.mya-subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.myaview === view));
  const vDash = document.getElementById('mya-view-dashboard');
  const vPipe = document.getElementById('mya-view-pipeline');
  const vConf = document.getElementById('mya-view-config');
  if (vDash) vDash.style.display = view === 'dashboard' ? '' : 'none';
  if (vPipe) vPipe.style.display = view === 'pipeline'  ? '' : 'none';
  if (vConf) vConf.style.display = view === 'config'    ? '' : 'none';
  if (view === 'dashboard') renderMyADashboard();
  if (view === 'pipeline')  renderMyAPipeline();
  if (view === 'config')    { renderMyAConfig(); renderMyASubadvisor(); }
}

function fmtEUR(v) { return v ? fmtNum(v) + ' €' : '—'; }

function renderMyADashboard() {
  const el = document.getElementById('mya-dashboard-content');
  if (!el) return;

  const items = getMyAPipeline();
  const activos = items.filter(p => p.etapa !== 'Firmado' && p.etapa !== 'Descartado');
  const firmados = items.filter(p => p.etapa === 'Firmado');
  const num = v => Number(v) || 0;

  const pipelineActivoEUR = activos.reduce((s,p) => s + num(p.inversion), 0);
  const totalFirmadoEUR   = firmados.reduce((s,p) => s + num(p.inversion), 0);

  // Comisiones Moore
  const comisionCobrada  = items.filter(p => p.comisionImporte && p.comisionEstado === 'Cobrada').reduce((s,p) => s + num(p.comisionImporte), 0);
  const comisionPendiente = items.filter(p => p.comisionImporte && p.comisionEstado !== 'Cobrada').reduce((s,p) => s + num(p.comisionImporte), 0);

  // Comisiones Sub-Advisor
  const subPagada    = items.filter(p => p.comisionSubadvisorImporte && p.comisionSubadvisorEstado === 'Pagada').reduce((s,p) => s + num(p.comisionSubadvisorImporte), 0);
  const subPendiente = items.filter(p => p.comisionSubadvisorImporte && p.comisionSubadvisorEstado !== 'Pagada').reduce((s,p) => s + num(p.comisionSubadvisorImporte), 0);

  // Funnel por etapa
  const funnelHTML = MYA_ETAPAS.map(etapa => {
    const n = items.filter(p => p.etapa === etapa).length;
    const pct = items.length > 0 ? Math.round(n/items.length*100) : 0;
    const ec = MYA_ETAPA_COLOR[etapa] || {bg:'#F3F4F6', color:'#6B7280'};
    return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
      <span style="font-size:11px;width:130px;flex-shrink:0;color:var(--text);">${esc(etapa)}</span>
      <div style="flex:1;height:20px;background:var(--border);border-radius:4px;overflow:hidden;">
        <div style="height:100%;width:${pct}%;background:${ec.bg};border-right:2px solid ${ec.color};transition:width 0.4s;"></div>
      </div>
      <span style="font-size:12px;font-weight:600;color:${ec.color};width:24px;text-align:right;">${n}</span>
    </div>`;
  }).join('');

  // Desglose por Tier
  const tierHTML = Object.entries(MYA_TIERS).map(([k,label]) => {
    const enTier = items.filter(p => String(p.tier) === k);
    if (!enTier.length) return '';
    const suma = enTier.reduce((s,p) => s + num(p.inversion), 0);
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
      <span style="font-size:12px;color:var(--text);">${esc(label)}</span>
      <span style="font-size:12px;font-weight:600;">${enTier.length} op. · ${fmtEUR(suma)}</span>
    </div>`;
  }).join('') || `<p style="font-size:12px;color:var(--muted);">Sin datos todavía</p>`;

  // Desglose por Gestor / Relación
  const gestores = [...new Set(items.map(p=>p.relacion).filter(Boolean))];
  const gestorHTML = gestores.length ? gestores.map(g => {
    const deGestor = items.filter(p => p.relacion === g);
    const suma = deGestor.reduce((s,p) => s + num(p.inversion), 0);
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
      <span style="font-size:12px;color:var(--text);">${esc(g)}</span>
      <span style="font-size:12px;font-weight:600;">${deGestor.length} op. · ${fmtEUR(suma)}</span>
    </div>`;
  }).join('') : `<p style="font-size:12px;color:var(--muted);">Sin datos todavía</p>`;

  el.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px;">
      <div class="kpi-card" style="border-top:3px solid var(--purple);">
        <div class="kpi-icon-row"><i class="ti ti-route" style="color:var(--purple)" aria-hidden="true"></i><div class="kpi-label">PIPELINE ACTIVO</div></div>
        <div class="kpi-value">${fmtEUR(pipelineActivoEUR)}</div>
        <div class="kpi-sub">${activos.length} operaciones en curso</div>
      </div>
      <div class="kpi-card" style="border-top:3px solid #2E6B14;">
        <div class="kpi-icon-row"><i class="ti ti-circle-check" style="color:#2E6B14" aria-hidden="true"></i><div class="kpi-label">TOTAL FIRMADO</div></div>
        <div class="kpi-value">${fmtEUR(totalFirmadoEUR)}</div>
        <div class="kpi-sub">${firmados.length} operaciones cerradas</div>
      </div>
      <div class="kpi-card" style="border-top:3px solid #065F46;">
        <div class="kpi-icon-row"><i class="ti ti-cash" style="color:#065F46" aria-hidden="true"></i><div class="kpi-label">COMISIÓN MOORE COBRADA</div></div>
        <div class="kpi-value">${fmtEUR(comisionCobrada)}</div>
        <div class="kpi-sub">${comisionPendiente>0 ? `<span class="kpi-warn">⚠ ${fmtEUR(comisionPendiente)} pendiente</span>` : 'Sin pendientes'}</div>
      </div>
      <div class="kpi-card" style="border-top:3px solid #4C45A5;">
        <div class="kpi-icon-row"><i class="ti ti-briefcase" style="color:#4C45A5" aria-hidden="true"></i><div class="kpi-label">COMISIÓN SUB-ADVISOR PAGADA</div></div>
        <div class="kpi-value">${fmtEUR(subPagada)}</div>
        <div class="kpi-sub">${subPendiente>0 ? `<span class="kpi-warn">⚠ ${fmtEUR(subPendiente)} pendiente</span>` : 'Sin pendientes'}</div>
      </div>
    </div>

    <div class="mya-dashboard-grid">
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-filter" aria-hidden="true"></i>
          <span>Pipeline por Etapa</span>
        </div>
        <div style="margin-top:12px;">${funnelHTML}</div>
      </div>
      <div class="dash-card">
        <div class="dash-card-header">
          <i class="ti ti-stack" aria-hidden="true"></i>
          <span>Por Tier</span>
        </div>
        <div style="margin-top:8px;">${tierHTML}</div>
      </div>
      <div class="dash-card" style="grid-column:1/-1;">
        <div class="dash-card-header">
          <i class="ti ti-user-star" aria-hidden="true"></i>
          <span>Por Gestor / Relación</span>
        </div>
        <div style="margin-top:8px;">${gestorHTML}</div>
      </div>
    </div>`;
}

/* ─── PIPELINE Y SEGUIMIENTO ─────────────────────── */
function poblarFiltrosMyAPipeline() {
  const items = getMyAPipeline();
  const rellenar = (id, valores, formatear) => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const actual = sel.value;
    const base = sel.querySelector('option[value=""]')?.outerHTML || '<option value="">Todos</option>';
    sel.innerHTML = base + valores.map(v => `<option value="${esc(v)}" ${actual===v?'selected':''}>${esc(formatear?formatear(v):v)}</option>`).join('');
    sel.value = actual;
  };
  rellenar('mya-pipe-filter-etapa', MYA_ETAPAS);
  rellenar('mya-pipe-filter-gestor', [...new Set(items.map(p=>p.relacion).filter(Boolean))].sort());
  rellenar('mya-pipe-filter-subadvisor', [...new Set(items.map(p=>p.subAdvisor).filter(Boolean))].sort());
  rellenar('mya-pipe-filter-empresa', [...new Set(items.map(p=>p.inversorEmpresa).filter(Boolean))].sort());
}

function limpiarFiltrosMyAPipeline() {
  ['mya-pipe-filter-tier','mya-pipe-filter-etapa','mya-pipe-filter-gestor','mya-pipe-filter-subadvisor','mya-pipe-filter-empresa'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  renderMyAPipeline();
}

function renderMyAPipeline() {
  const el = document.getElementById('mya-pipeline-list');
  if (!el) return;

  poblarFiltrosMyAPipeline();

  const filterTier   = document.getElementById('mya-pipe-filter-tier')?.value || '';
  const filterEtapa  = document.getElementById('mya-pipe-filter-etapa')?.value || '';
  const filterGestor = document.getElementById('mya-pipe-filter-gestor')?.value || '';
  const filterSub    = document.getElementById('mya-pipe-filter-subadvisor')?.value || '';
  const filterEmp    = document.getElementById('mya-pipe-filter-empresa')?.value || '';

  const items = getMyAPipeline().filter(p =>
    (!filterTier   || String(p.tier) === filterTier) &&
    (!filterEtapa  || p.etapa === filterEtapa) &&
    (!filterGestor || p.relacion === filterGestor) &&
    (!filterSub    || p.subAdvisor === filterSub) &&
    (!filterEmp    || (p.inversorEmpresa||'') === filterEmp)
  );

  // Badge de estado de comisión (Pendiente = ámbar, Cobrada/Pagada = verde)
  const badgeEstado = (estado, textoOk) => {
    const ok = estado === textoOk;
    return `<span style="background:${ok?'#D1FAE5':'#FEF3C7'};color:${ok?'#065F46':'#92400E'};font-size:10px;font-weight:700;padding:1px 6px;border-radius:10px;white-space:nowrap;">${ok?'✓ '+textoOk:'Pendiente'}</span>`;
  };

  if (!items.length) {
    el.innerHTML = '<div class="empty-state"><i class="ti ti-route"></i><p>Sin operaciones registradas todavía</p></div>';
    return;
  }

  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>Tier</th>
            <th>Inversor</th>
            <th>Gestor / Relación</th>
            <th>Inversión</th>
            <th>Comisión Moore</th>
            <th>Sub-Advisor</th>
            <th>Etapa</th>
            <th>Próx. acción</th>
            <th style="width:70px;"></th>
          </tr>
        </thead>
        <tbody>
          ${items.map(p => {
            const ec = MYA_ETAPA_COLOR[p.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
            return `<tr class="crm-tr" onclick="openModalMyAPipeline('${p.id}')">
              <td>${p.tier ? `<span class="crm-badge" style="background:var(--purple-l);color:var(--purple);">Tier ${esc(p.tier)}</span>` : '—'}</td>
              <td>
                <div class="crm-cell-main">${esc(p.inversorEmpresa||p.inversorNombre||'—')}</div>
                ${p.inversorEmpresa && p.inversorNombre ? `<div class="crm-cell-sub">${esc(p.inversorNombre)}</div>` : ''}
              </td>
              <td class="crm-cell-sub">
                ${p.gestor ? `<div>${esc(p.gestor)}</div>` : ''}
                ${p.relacion ? `<div style="color:var(--purple);">${esc(p.relacion)}</div>` : ''}
              </td>
              <td class="crm-cell-main">${fmtEUR(p.inversion)}${p.probabilidad?`<div class="crm-cell-sub">${esc(p.probabilidad)}% prob.</div>`:''}</td>
              <td class="crm-cell-sub">
                ${p.comisionImporte ? `<div class="crm-cell-main" style="font-size:12px;">${fmtEUR(p.comisionImporte)}</div>` : '—'}
                ${p.comisionImporte ? `<div>${badgeEstado(p.comisionEstado,'Cobrada')}</div>` : ''}
              </td>
              <td class="crm-cell-sub">
                ${p.subAdvisor ? `<div>${esc(p.subAdvisor)}</div>` : '—'}
                ${p.comisionSubadvisorImporte ? `<div class="crm-cell-main" style="font-size:12px;">${fmtEUR(p.comisionSubadvisorImporte)}</div>` : ''}
                ${p.comisionSubadvisorImporte ? `<div>${badgeEstado(p.comisionSubadvisorEstado,'Pagada')}</div>` : ''}
              </td>
              <td><span style="background:${ec.bg};color:${ec.color};font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;white-space:nowrap;">${esc(p.etapa||'—')}</span></td>
              <td class="crm-cell-sub">${p.fechaProximaAccion ? fmtDate(p.fechaProximaAccion) : '—'}</td>
              <td onclick="event.stopPropagation()" style="text-align:right;">
                <button onclick="openModalMyAPipeline('${p.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
                <button onclick="deleteMyAPipeline('${p.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;

  const cardsHTML = `
    <div class="crm-cards-mob">
      ${items.map(p => {
        const ec = MYA_ETAPA_COLOR[p.etapa] || {bg:'#F3F4F6', color:'#6B7280'};
        return `<div class="crm-card-mob" onclick="openModalMyAPipeline('${p.id}')">
          <div class="crm-card-mob-header">
            <div>
              <div class="crm-cell-main">${esc(p.inversorEmpresa||p.inversorNombre||'Sin nombre')}</div>
              ${p.inversorEmpresa && p.inversorNombre ? `<div class="crm-cell-sub">${esc(p.inversorNombre)}</div>` : ''}
            </div>
            <span style="background:${ec.bg};color:${ec.color};font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;white-space:nowrap;">${esc(p.etapa||'—')}</span>
          </div>
          <div class="crm-card-mob-body">
            <div class="crm-cell-sub">${p.tier?`Tier ${esc(p.tier)} · `:''}${esc(p.gestor||'')}</div>
            <div class="crm-cell-sub">${fmtEUR(p.inversion)}${p.comisionImporte?` · Com. ${fmtEUR(p.comisionImporte)} ${badgeEstado(p.comisionEstado,'Cobrada')}`:''}</div>
            ${p.fechaProximaAccion ? `<div class="crm-cell-sub">Próx. acción: ${fmtDate(p.fechaProximaAccion)}</div>` : ''}
            ${p.observaciones ? `<div class="crm-cell-sub" style="margin-top:4px;">${esc(p.observaciones)}</div>` : ''}
          </div>
          <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
            <button onclick="openModalMyAPipeline('${p.id}')" class="btn-sm"><i class="ti ti-edit"></i></button>
            <button onclick="deleteMyAPipeline('${p.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash"></i></button>
          </div>
        </div>`;
      }).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}

function openModalMyAPipeline(id) {
  const list = getMyAPipeline();
  const p = id ? list.find(x=>x.id===id) : {};
  if (!p) return;

  const body = `
    <div class="form-row">
      <div class="form-group">
        <label>Tier</label>
        <select id="myap-tier">
          <option value="">—</option>
          ${Object.entries(MYA_TIERS).map(([k,v])=>`<option value="${k}" ${String(p.tier)===k?'selected':''}>${esc(v)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Etapa</label>
        <select id="myap-etapa">
          ${MYA_ETAPAS.map(e=>`<option value="${esc(e)}" ${p.etapa===e?'selected':''}>${esc(e)}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Inversor / Empresa</label>
        <input id="myap-empresa" list="mya-inversores-datalist" autocomplete="off" value="${esc(p.inversorEmpresa||'')}" placeholder="Ej. Catalonia Inver SL">
        <datalist id="mya-inversores-datalist">
          ${getMyAInversores().filter(i=>i.empresa).map(i=>`<option value="${esc(i.empresa)}"></option>`).join('')}
        </datalist>
        <p style="font-size:11px;color:var(--muted);margin-top:4px;">Si coincide con un inversor ya dado de alta en Configuración, se rellenan los demás campos automáticamente.</p>
      </div>
      <div class="form-group">
        <label>Nombre del inversor</label>
        <input id="myap-nombre" autocomplete="off" value="${esc(p.inversorNombre||'')}" placeholder="Ej. David Sala">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Gestor</label>
        <input id="myap-gestor" autocomplete="off" value="${esc(p.gestor||'')}">
      </div>
      <div class="form-group">
        <label>Relación (responsable interno)</label>
        <input id="myap-relacion" autocomplete="off" value="${esc(p.relacion||'')}" placeholder="Ej. Mariano">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Inversión (€)</label>
        <input id="myap-inversion" type="number" autocomplete="off" value="${p.inversion||''}">
      </div>
      <div class="form-group">
        <label>Probabilidad de cierre (%)</label>
        <input id="myap-probabilidad" type="number" min="0" max="100" autocomplete="off" value="${p.probabilidad||''}" placeholder="Ej. 50">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-coin" aria-hidden="true"></i> Comisión Moore</p>
      <div class="form-row">
        <div class="form-group">
          <label>Importe (€)</label>
          <input id="myap-comision-importe" type="number" autocomplete="off" value="${p.comisionImporte||''}">
        </div>
        <div class="form-group">
          <label>Fecha prevista de cobro</label>
          <input id="myap-comision-fecha" type="date" autocomplete="off" value="${esc(p.comisionFecha||'')}">
        </div>
        <div class="form-group">
          <label>Estado</label>
          <select id="myap-comision-estado">
            <option value="Pendiente" ${(p.comisionEstado||'Pendiente')==='Pendiente'?'selected':''}>Pendiente</option>
            <option value="Cobrada" ${p.comisionEstado==='Cobrada'?'selected':''}>Cobrada ✓</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Nota (opcional)</label>
        <input id="myap-comision-nota" autocomplete="off" value="${esc(p.comisionNota||'')}" placeholder="Ej. 1% adicional si supera 5M">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-briefcase" aria-hidden="true"></i> Sub-Advisor</p>
      <div class="form-row">
        <div class="form-group">
          <label>Sub-Advisor</label>
          <input id="myap-subadvisor" list="mya-subadvisors-datalist" autocomplete="off" value="${esc(p.subAdvisor||'')}">
          <datalist id="mya-subadvisors-datalist">
            ${getMyASubadvisors().map(s=>`<option value="${esc(s.nombre)}"></option>`).join('')}
          </datalist>
        </div>
      </div>
      <p style="font-size:11px;color:var(--muted);margin:6px 0 8px;">Comisión que Moore le paga al Sub-Advisor por esta operación (solo si participa uno):</p>
      <div class="form-row">
        <div class="form-group">
          <label>Importe (€)</label>
          <input id="myap-comision-sub-importe" type="number" autocomplete="off" value="${p.comisionSubadvisorImporte||''}">
        </div>
        <div class="form-group">
          <label>Fecha prevista de pago</label>
          <input id="myap-comision-sub-fecha" type="date" autocomplete="off" value="${esc(p.comisionSubadvisorFecha||'')}">
        </div>
        <div class="form-group">
          <label>Estado</label>
          <select id="myap-comision-sub-estado">
            <option value="Pendiente" ${(p.comisionSubadvisorEstado||'Pendiente')==='Pendiente'?'selected':''}>Pendiente</option>
            <option value="Pagada" ${p.comisionSubadvisorEstado==='Pagada'?'selected':''}>Pagada ✓</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Nota (opcional)</label>
        <input id="myap-comision-sub-nota" autocomplete="off" value="${esc(p.comisionSubadvisorNota||'')}">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-calendar-event" aria-hidden="true"></i> Seguimiento</p>
      <div class="form-group">
        <label>Fecha próxima acción</label>
        <input id="myap-fecha-proxima" type="date" autocomplete="off" value="${esc(p.fechaProximaAccion||'')}">
        <p style="font-size:11px;color:var(--muted);margin-top:4px;">Si la indicas, se crea automáticamente un evento en la Agenda.</p>
      </div>
    </div>

    <div class="form-group">
      <label>Enlace contrato / NDA</label>
      <input id="myap-contrato" autocomplete="off" value="${esc(p.contratoUrl||'')}" placeholder="https://...">
    </div>
    <div class="form-group">
      <label>Observaciones</label>
      <textarea id="myap-obs" style="min-height:70px;" autocomplete="off">${esc(p.observaciones||'')}</textarea>
    </div>
    ${id ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="deleteMyAPipeline('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(id ? 'Editar operación M&A' : 'Nueva operación M&A', body);

  setTimeout(() => {
    const inputEmpresa = document.getElementById('myap-empresa');
    const inputSubadvisor = document.getElementById('myap-subadvisor');
    const setIfExists = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val || ''; };

    const autofillComisionSubadvisor = () => {
      const nombreSub = (document.getElementById('myap-subadvisor')?.value||'').trim().toLowerCase();
      if (!nombreSub) return;
      const sub = getMyASubadvisors().find(s => (s.nombre||'').trim().toLowerCase() === nombreSub);
      const campoImporte = document.getElementById('myap-comision-sub-importe');
      // No pisar un valor que la persona ya haya escrito a mano para esta operación
      if (sub && campoImporte && !campoImporte.value.trim() && sub.comision && !isNaN(parseFloat(sub.comision))) {
        campoImporte.value = parseFloat(sub.comision);
      }
    };

    const autofillDesdeInversor = () => {
      const val = inputEmpresa.value.trim().toLowerCase();
      if (!val) return;
      const inv = getMyAInversores().find(i => (i.empresa||'').trim().toLowerCase() === val);
      if (!inv) return;
      setIfExists('myap-nombre', inv.nombre);
      setIfExists('myap-gestor', inv.gestor);
      setIfExists('myap-subadvisor', inv.subAdvisor);
      setIfExists('myap-relacion', inv.relacion);
      autofillComisionSubadvisor();
      showToast('Datos del inversor rellenados desde Configuración ✓');
    };

    inputEmpresa?.addEventListener('change', autofillDesdeInversor);
    inputEmpresa?.addEventListener('blur', autofillDesdeInversor);
    inputSubadvisor?.addEventListener('change', autofillComisionSubadvisor);
    inputSubadvisor?.addEventListener('blur', autofillComisionSubadvisor);
  }, 80);

  _modalCustomCallback = () => {
    const inversorEmpresa = document.getElementById('myap-empresa')?.value?.trim() || '';
    const inversorNombre  = document.getElementById('myap-nombre')?.value?.trim() || '';
    if (!inversorEmpresa && !inversorNombre) { showToast('Indica al menos el nombre o la empresa del inversor'); return; }
    const obj = {
      id: id || uid(),
      tier: document.getElementById('myap-tier')?.value || '',
      etapa: document.getElementById('myap-etapa')?.value || MYA_ETAPAS[0],
      inversorEmpresa, inversorNombre,
      gestor: document.getElementById('myap-gestor')?.value?.trim() || '',
      relacion: document.getElementById('myap-relacion')?.value?.trim() || '',
      inversion: document.getElementById('myap-inversion')?.value || '',
      probabilidad: document.getElementById('myap-probabilidad')?.value || '',
      // Comisión Moore
      comisionImporte: document.getElementById('myap-comision-importe')?.value || '',
      comisionFecha: document.getElementById('myap-comision-fecha')?.value || '',
      comisionEstado: document.getElementById('myap-comision-estado')?.value || 'Pendiente',
      comisionNota: document.getElementById('myap-comision-nota')?.value?.trim() || '',
      // Sub-Advisor
      subAdvisor: document.getElementById('myap-subadvisor')?.value?.trim() || '',
      comisionSubadvisorImporte: document.getElementById('myap-comision-sub-importe')?.value || '',
      comisionSubadvisorFecha: document.getElementById('myap-comision-sub-fecha')?.value || '',
      comisionSubadvisorEstado: document.getElementById('myap-comision-sub-estado')?.value || 'Pendiente',
      comisionSubadvisorNota: document.getElementById('myap-comision-sub-nota')?.value?.trim() || '',
      // Seguimiento
      fechaProximaAccion: document.getElementById('myap-fecha-proxima')?.value || '',
      fechaUltimaActualizacion: new Date().toISOString().slice(0,10),
      contratoUrl: document.getElementById('myap-contrato')?.value?.trim() || '',
      observaciones: document.getElementById('myap-obs')?.value?.trim() || '',
    };
    const arr = getMyAPipeline();
    const idx = arr.findIndex(x=>x.id===obj.id);
    if (idx>-1) arr[idx] = obj; else arr.push(obj);

    // Crear/actualizar/eliminar evento de Agenda vinculado a la fecha de próxima acción
    if (!Array.isArray(data.eventos)) data.eventos = [];
    const evId = 'ev_mya_' + obj.id;
    if (obj.fechaProximaAccion) {
      const eventoAgenda = {
        id: evId,
        titulo: '[M&A] ' + (obj.inversorEmpresa || obj.inversorNombre) + ' — ' + (obj.etapa || ''),
        fecha: obj.fechaProximaAccion,
        hora: '',
        empresa: 'Moore Capital Partners',
        responsable: obj.relacion || '',
        estado: 'Pendiente',
        notas: 'Próxima acción M&A: ' + (obj.inversorEmpresa || obj.inversorNombre),
        _myaId: obj.id
      };
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos[evIdx] = eventoAgenda;
      else data.eventos.push(eventoAgenda);
    } else {
      const evIdx = data.eventos.findIndex(e => e.id === evId);
      if (evIdx >= 0) data.eventos.splice(evIdx, 1);
    }

    saveData();
    logAction(id?'EDITAR':'CREAR','mya_pipeline', obj.inversorEmpresa||obj.inversorNombre);
    closeModal(); renderMyAPipeline();
    showToast(id ? 'Operación actualizada ✓' : 'Operación añadida ✓');
  };
}

function deleteMyAPipeline(id) {
  if (!confirm('¿Eliminar esta operación del pipeline?')) return;
  const arr = getMyAPipeline();
  const idx = arr.findIndex(x=>x.id===id);
  if (idx>-1) arr.splice(idx,1);
  const evId = 'ev_mya_' + id;
  data.eventos = (data.eventos||[]).filter(e=>e.id!==evId);
  saveData();
  logAction('ELIMINAR','mya_pipeline', id);
  closeModal(); renderMyAPipeline();
  showToast('Operación eliminada');
}

/* ─── CONFIGURACIÓN — BASE DE DATOS DE INVERSORES ── */
function renderMyAConfig() {
  const el = document.getElementById('mya-config-list');
  if (!el) return;
  const list = getMyAInversores();

  if (!list.length) {
    el.innerHTML = '<div class="empty-state"><i class="ti ti-database"></i><p>Sin inversores registrados todavía</p></div>';
    return;
  }

  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>Empresa</th>
            <th>Nombre</th>
            <th>Tipo</th>
            <th>Gestor / Sub-Advisor</th>
            <th>Potencial</th>
            <th>Contacto</th>
            <th>Ubicación</th>
            <th>Contrato</th>
            <th style="width:70px;"></th>
          </tr>
        </thead>
        <tbody>
          ${list.map(inv => `<tr class="crm-tr" onclick="openModalMyAInversor('${inv.id}')">
            <td class="crm-cell-main">${esc(inv.empresa||'—')}</td>
            <td class="crm-cell-sub">${esc(inv.nombre||'—')}</td>
            <td class="crm-cell-sub">${esc(inv.tipoEmpresa||'—')}</td>
            <td class="crm-cell-sub">
              ${inv.gestor ? `<div>${esc(inv.gestor)}</div>` : ''}
              ${inv.subAdvisor ? `<div style="color:var(--purple);">${esc(inv.subAdvisor)}</div>` : ''}
            </td>
            <td class="crm-cell-main">${fmtEUR(inv.potencial)}</td>
            <td class="crm-cell-sub">
              ${inv.telefono ? `<div>${esc(inv.telefono)}</div>` : ''}
              ${inv.email ? `<div>${esc(inv.email)}</div>` : ''}
            </td>
            <td class="crm-cell-sub">${[inv.poblacion, inv.pais].filter(Boolean).map(esc).join(', ')||'—'}</td>
            <td onclick="event.stopPropagation()">${inv.contratoUrl ? `<a href="${esc(inv.contratoUrl)}" target="_blank" rel="noopener" style="font-size:11px;color:var(--purple);">Ver</a>` : '—'}</td>
            <td onclick="event.stopPropagation()" style="text-align:right;">
              <button onclick="openModalMyAInversor('${inv.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
              <button onclick="deleteMyAInversor('${inv.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  const cardsHTML = `
    <div class="crm-cards-mob">
      ${list.map(inv => `<div class="crm-card-mob" onclick="openModalMyAInversor('${inv.id}')">
        <div class="crm-card-mob-header">
          <div>
            <div class="crm-cell-main">${esc(inv.empresa||inv.nombre||'Sin nombre')}</div>
            ${inv.nombre && inv.empresa ? `<div class="crm-cell-sub">${esc(inv.nombre)}</div>` : ''}
          </div>
          <div class="crm-cell-main">${fmtEUR(inv.potencial)}</div>
        </div>
        <div class="crm-card-mob-body">
          <div class="crm-cell-sub">${esc(inv.tipoEmpresa||'')}${inv.gestor?` · ${esc(inv.gestor)}`:''}</div>
          ${inv.telefono||inv.email ? `<div class="crm-cell-sub">${[inv.telefono, inv.email].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
        </div>
        <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
          <button onclick="openModalMyAInversor('${inv.id}')" class="btn-sm"><i class="ti ti-edit"></i></button>
          <button onclick="deleteMyAInversor('${inv.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash"></i></button>
        </div>
      </div>`).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}

function openModalMyAInversor(id) {
  const list = getMyAInversores();
  const inv = id ? list.find(x=>x.id===id) : {};
  if (!inv) return;

  const body = `
    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-id-badge" aria-hidden="true"></i> Datos de contacto</p>
      <div class="form-row">
        <div class="form-group">
          <label>Empresa Inversora</label>
          <input id="myai-empresa" autocomplete="off" value="${esc(inv.empresa||'')}">
        </div>
        <div class="form-group">
          <label>NIF</label>
          <input id="myai-nif" autocomplete="off" value="${esc(inv.nif||'')}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Persona Contacto</label>
          <input id="myai-nombre" autocomplete="off" value="${esc(inv.nombre||'')}">
        </div>
        <div class="form-group">
          <label>Tipo de Empresa</label>
          <input id="myai-tipo" autocomplete="off" value="${esc(inv.tipoEmpresa||'')}" placeholder="Ej. Family Office, Private Capital...">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Gestor Empresa</label>
          <input id="myai-gestor" autocomplete="off" value="${esc(inv.gestor||'')}">
        </div>
        <div class="form-group">
          <label>Teléfono</label>
          <input id="myai-telefono" autocomplete="off" value="${esc(inv.telefono||'')}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Mail</label>
          <input id="myai-email" autocomplete="off" value="${esc(inv.email||'')}">
        </div>
        <div class="form-group">
          <label>Dirección</label>
          <input id="myai-direccion" autocomplete="off" value="${esc(inv.direccion||'')}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Población</label>
          <input id="myai-poblacion" autocomplete="off" value="${esc(inv.poblacion||'')}">
        </div>
        <div class="form-group">
          <label>País</label>
          <input id="myai-pais" autocomplete="off" value="${esc(inv.pais||'')}">
        </div>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-coin" aria-hidden="true"></i> Potencial de Capital</p>
      <div class="form-group">
        <label>Importe (€)</label>
        <input id="myai-potencial" type="number" autocomplete="off" value="${inv.potencial||''}">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-user-star" aria-hidden="true"></i> Gestor Prescripción</p>
      <div class="form-group">
        <label>Nombre</label>
        <input id="myai-relacion" autocomplete="off" value="${esc(inv.relacion||'')}" placeholder="Quién prescribe / responsable interno">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-briefcase" aria-hidden="true"></i> Subadvisor</p>
      <div class="form-group">
        <label>Subadvisor</label>
        <select id="myai-subadvisor">
          <option value="">Sin Subadvisor</option>
          ${getMyASubadvisors().map(s=>`<option value="${esc(s.nombre)}" ${inv.subAdvisor===s.nombre?'selected':''}>${esc(s.nombre)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-file-check" aria-hidden="true"></i> Contrato Firmado</p>
      <div class="form-group">
        <label>Enlace al documento (Drive, Dropbox...)</label>
        <input id="myai-contrato" autocomplete="off" value="${esc(inv.contratoUrl||'')}" placeholder="https://...">
        <p style="font-size:11px;color:var(--muted);margin-top:4px;">La app guarda un enlace, no el archivo — sube el contrato a Drive y pega aquí el link, igual que en el resto del panel.</p>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-notes" aria-hidden="true"></i> Observaciones</p>
      <div class="form-group">
        <textarea id="myai-obs" style="min-height:70px;" autocomplete="off">${esc(inv.observaciones||'')}</textarea>
      </div>
    </div>
    ${id ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="deleteMyAInversor('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(id ? 'Editar inversor' : 'Nuevo inversor', body);

  _modalCustomCallback = () => {
    const empresa = document.getElementById('myai-empresa')?.value?.trim() || '';
    const nombre  = document.getElementById('myai-nombre')?.value?.trim() || '';
    if (!empresa && !nombre) { showToast('Indica al menos la empresa o el nombre del inversor'); return; }
    const obj = {
      id: id || uid(),
      empresa, nombre,
      nif: document.getElementById('myai-nif')?.value?.trim() || '',
      tipoEmpresa: document.getElementById('myai-tipo')?.value?.trim() || '',
      gestor: document.getElementById('myai-gestor')?.value?.trim() || '',
      subAdvisor: document.getElementById('myai-subadvisor')?.value?.trim() || '',
      relacion: document.getElementById('myai-relacion')?.value?.trim() || '',
      potencial: document.getElementById('myai-potencial')?.value || '',
      telefono: document.getElementById('myai-telefono')?.value?.trim() || '',
      email: document.getElementById('myai-email')?.value?.trim() || '',
      direccion: document.getElementById('myai-direccion')?.value?.trim() || '',
      poblacion: document.getElementById('myai-poblacion')?.value?.trim() || '',
      pais: document.getElementById('myai-pais')?.value?.trim() || '',
      contratoUrl: document.getElementById('myai-contrato')?.value?.trim() || '',
      observaciones: document.getElementById('myai-obs')?.value?.trim() || '',
    };
    const arr = getMyAInversores();
    const idx = arr.findIndex(x=>x.id===obj.id);
    if (idx>-1) arr[idx] = obj; else arr.push(obj);
    saveData();
    logAction(id?'EDITAR':'CREAR','mya_inversor', obj.empresa||obj.nombre);
    closeModal(); renderMyAConfig();
    showToast(id ? 'Inversor actualizado ✓' : 'Inversor añadido ✓');
  };
}

function deleteMyAInversor(id) {
  if (!confirm('¿Eliminar este inversor de la base de datos?')) return;
  const arr = getMyAInversores();
  const idx = arr.findIndex(x=>x.id===id);
  if (idx>-1) arr.splice(idx,1);
  saveData();
  logAction('ELIMINAR','mya_inversor', id);
  closeModal(); renderMyAConfig();
  showToast('Inversor eliminado');
}

/* ─── SUBADVISORS ─────────────────────────────────── */
function getMyASubadvisors() { if (!Array.isArray(data.myaSubadvisors)) data.myaSubadvisors = []; return data.myaSubadvisors; }

function renderMyASubadvisor() {
  const el = document.getElementById('mya-subadvisor-list');
  if (!el) return;
  const list = getMyASubadvisors();

  if (!list.length) {
    el.innerHTML = '<div class="empty-state"><i class="ti ti-briefcase"></i><p>Sin subadvisors registrados todavía</p></div>';
    return;
  }

  const tablaHTML = `
    <div class="crm-table-wrap">
      <table class="crm-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Comisión</th>
            <th>Contacto</th>
            <th>Empresas vinculadas</th>
            <th>Observaciones</th>
            <th>Contrato</th>
            <th style="width:70px;"></th>
          </tr>
        </thead>
        <tbody>
          ${list.map(s => `<tr class="crm-tr" onclick="openModalMyASubadvisor('${s.id}')">
            <td class="crm-cell-main">${esc(s.nombre||'—')}</td>
            <td class="crm-cell-sub">${esc(s.comision||'—')}</td>
            <td class="crm-cell-sub">
              ${s.telefono ? `<div>${esc(s.telefono)}</div>` : ''}
              ${s.email ? `<div>${esc(s.email)}</div>` : ''}
            </td>
            <td class="crm-cell-sub">${[s.empresa1, s.empresa2].filter(Boolean).map(esc).join(' · ')||'—'}</td>
            <td class="crm-cell-sub" style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(s.observaciones||'')}</td>
            <td onclick="event.stopPropagation()">${s.contratoUrl ? `<a href="${esc(s.contratoUrl)}" target="_blank" rel="noopener" style="font-size:11px;color:var(--purple);">Ver</a>` : '—'}</td>
            <td onclick="event.stopPropagation()" style="text-align:right;">
              <button onclick="openModalMyASubadvisor('${s.id}')" class="btn-sm" title="Editar"><i class="ti ti-edit" style="font-size:12px;"></i></button>
              <button onclick="deleteMyASubadvisor('${s.id}')" class="btn-sm" style="color:var(--danger);" title="Eliminar"><i class="ti ti-trash" style="font-size:12px;"></i></button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  const cardsHTML = `
    <div class="crm-cards-mob">
      ${list.map(s => `<div class="crm-card-mob" onclick="openModalMyASubadvisor('${s.id}')">
        <div class="crm-card-mob-header">
          <div class="crm-cell-main">${esc(s.nombre||'Sin nombre')}</div>
          <div class="crm-cell-sub">${esc(s.comision||'')}</div>
        </div>
        <div class="crm-card-mob-body">
          ${s.telefono||s.email ? `<div class="crm-cell-sub">${[s.telefono, s.email].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
          ${s.empresa1||s.empresa2 ? `<div class="crm-cell-sub">${[s.empresa1, s.empresa2].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
        </div>
        <div class="crm-card-mob-actions" onclick="event.stopPropagation()">
          <button onclick="openModalMyASubadvisor('${s.id}')" class="btn-sm"><i class="ti ti-edit"></i></button>
          <button onclick="deleteMyASubadvisor('${s.id}')" class="btn-sm" style="color:var(--danger);"><i class="ti ti-trash"></i></button>
        </div>
      </div>`).join('')}
    </div>`;

  el.innerHTML = tablaHTML + cardsHTML;
}

function openModalMyASubadvisor(id) {
  const list = getMyASubadvisors();
  const s = id ? list.find(x=>x.id===id) : {};
  if (!s) return;

  const body = `
    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-briefcase" aria-hidden="true"></i> Datos del Subadvisor</p>
      <div class="form-row">
        <div class="form-group">
          <label>Nombre</label>
          <input id="myas-nombre" autocomplete="off" value="${esc(s.nombre||'')}">
        </div>
        <div class="form-group">
          <label>Comisión</label>
          <input id="myas-comision" autocomplete="off" value="${esc(s.comision||'')}" placeholder="Ej. 0,50%">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Teléfono</label>
          <input id="myas-telefono" autocomplete="off" value="${esc(s.telefono||'')}">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input id="myas-email" autocomplete="off" value="${esc(s.email||'')}">
        </div>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-building" aria-hidden="true"></i> Empresas vinculadas</p>
      <div class="form-row">
        <div class="form-group">
          <label>Empresa 1</label>
          <input id="myas-empresa1" autocomplete="off" value="${esc(s.empresa1||'')}">
        </div>
        <div class="form-group">
          <label>Empresa 2</label>
          <input id="myas-empresa2" autocomplete="off" value="${esc(s.empresa2||'')}">
        </div>
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-file-check" aria-hidden="true"></i> Contrato</p>
      <div class="form-group">
        <label>Enlace al documento (Drive, Dropbox...)</label>
        <input id="myas-contrato" autocomplete="off" value="${esc(s.contratoUrl||'')}" placeholder="https://...">
      </div>
    </div>

    <div class="mya-form-section">
      <p class="mya-form-section-title"><i class="ti ti-notes" aria-hidden="true"></i> Observaciones</p>
      <div class="form-group">
        <textarea id="myas-obs" style="min-height:70px;" autocomplete="off">${esc(s.observaciones||'')}</textarea>
      </div>
    </div>
    ${id ? `<div style="text-align:right;margin-top:8px;">
      <button onclick="deleteMyASubadvisor('${id}')" style="font-size:12px;color:var(--danger);background:none;border:none;cursor:pointer;">
        <i class="ti ti-trash"></i> Eliminar
      </button>
    </div>` : ''}`;

  openModalCustom(id ? 'Editar Subadvisor' : 'Nuevo Subadvisor', body);

  _modalCustomCallback = () => {
    const nombre = document.getElementById('myas-nombre')?.value?.trim() || '';
    if (!nombre) { showToast('El nombre del subadvisor es obligatorio'); return; }
    const obj = {
      id: id || uid(),
      nombre,
      comision: document.getElementById('myas-comision')?.value?.trim() || '',
      telefono: document.getElementById('myas-telefono')?.value?.trim() || '',
      email: document.getElementById('myas-email')?.value?.trim() || '',
      empresa1: document.getElementById('myas-empresa1')?.value?.trim() || '',
      empresa2: document.getElementById('myas-empresa2')?.value?.trim() || '',
      contratoUrl: document.getElementById('myas-contrato')?.value?.trim() || '',
      observaciones: document.getElementById('myas-obs')?.value?.trim() || '',
    };
    const arr = getMyASubadvisors();
    const idx = arr.findIndex(x=>x.id===obj.id);
    if (idx>-1) arr[idx] = obj; else arr.push(obj);
    saveData();
    logAction(id?'EDITAR':'CREAR','mya_subadvisor', obj.nombre);
    closeModal(); renderMyASubadvisor();
    showToast(id ? 'Subadvisor actualizado ✓' : 'Subadvisor añadido ✓');
  };
}

function deleteMyASubadvisor(id) {
  if (!confirm('¿Eliminar este subadvisor?')) return;
  const arr = getMyASubadvisors();
  const idx = arr.findIndex(x=>x.id===id);
  if (idx>-1) arr.splice(idx,1);
  saveData();
  logAction('ELIMINAR','mya_subadvisor', id);
  closeModal(); renderMyASubadvisor();
  showToast('Subadvisor eliminado');
}

// ═══════════════════════════════════════════════════════════
// INMENSIA — Dashboard Financiero (widget embebido)
// Motor de cálculo y renderizado del simulador. Todo el DOM que
// toca vive dentro de #inmensia-root (ver index.html). Los
// nombres de función/variable de este bloque son propios de
// Inmensia y no colisionan con los del resto de app.js.
// ═══════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════
// EXACT EXCEL VALUES — read cell by cell from each sheet
// ════════════════════════════════════════════════════════════

// P&L PARTICIPADAS (hoja 'P&L Participadas')
const BASE_PART = {
  rc:  [3366000, 6589440, 10707840, 15590615.04, 19920351.56],       // D12-H12
  cr:  [165405.24, 1050963.57, 3007499.71, 5236294.63, 7758786.59],  // D13-H13
  pr:  [47423.88, 327375.75, 1124546.07, 2885104.56, 5087804.05],    // D14-H14
  rt:  [3578829.12, 7967779.32, 14839885.78, 23712014.22, 32766942.20], // D15-H15
  // Costes (negativos en Excel, los guardamos como positivos)
  cPers:[2147297.47, 4382278.63, 7419942.89, 10670406.40, 13106776.88], // D19-H19
  cOG:  [715765.82,  1434200.28, 2374381.72, 3556802.13,  4587371.91],  // D20-H20
  cPS:  [71576.58,   159355.59,  296797.72,  474240.28,   655338.84],   // D21-H21 (fee que cobra HoldCo)
  cTot: [2934639.88, 5975834.49, 10091122.33,14701448.82, 18349487.63], // D22-H22
  ebP:  [644189.24, 1991944.83, 4748763.45, 9010565.41, 14417454.57],   // D23-H23
  mebP: [0.18, 0.25, 0.32, 0.38, 0.44],                                 // D24-H24
  amP:  [107364.87, 239033.38, 445196.57, 711360.43, 983008.27],        // D28-H28
  ebitP:[536824.37, 1752911.45, 4303566.88, 8299204.98, 13434446.30],   // D29-H29
  isP:  [134206.09, 438227.86, 1075891.72, 2074801.24, 3358611.58],     // D30-H30
  bnP:  [402618.28, 1314683.59, 3227675.16, 6224403.73, 10075834.73],   // D31-H31
  mnetP:[0.1125, 0.165, 0.2175, 0.2625, 0.3075],                        // D32-H32
  divP: [402618.28, 1314683.59, 3227675.16, 6224403.73, 10075834.73],   // D37-H37 (100% distribuido)
  divH: [301963.71, 986012.69, 2420756.37, 4668302.80, 7556876.05],     // D38-H38 (×stake 75%)
};

// P&L HOLDCO (hoja 'P&L Inmensia') — ESTRUCTURA EXACTA
// A. INGRESOS:
//    1. Dividendos recibidos = bnP × stake (D38 Participadas)
//    2. - Tributación dividendos (5% no exento × 25% IS)
//    = Dividendos netos
//    + Fee gestión = 2% × ingresos totales participadas 100% (= Gastos Prest.Servicio Participadas)
// B. COSTES: Personal + Tecnología + Asesoría + Oficinas + Marketing
// C. RESULTADO: EBITDA → -Amort.cartera → EBIT → -Intereses préstamo → EBT → -IS → BN

const BASE_HOLD = {
  // Ingresos (C7-G7, C8-G8, C9-G9, C10-G10, C11-G11)
  divRecib:[301963.71, 986012.69, 2420756.37, 4668302.80, 7556876.05],
  tribDiv: [3774.55, 12325.16, 30259.45, 58353.79, 94460.95],           // positivos (son costes)
  divNeto: [298189.16, 973687.53, 2390496.91, 4609949.02, 7462415.09],
  fee:     [71576.58, 159355.59, 296797.72, 474240.28, 655338.84],      // = cPS participadas
  ingH:    [369765.74, 1133043.12, 2687294.63, 5084189.30, 8117753.94],
  // Costes corporativos exactos (C15-G19)
  cPers:   [230000, 257500, 315000, 372500, 400000],   // C15-G15
  cTecno:  [20000, 20000, 20000, 20000, 20000],         // C16-G16 (fijo)
  cAses:   [10000, 30000, 40000, 50000, 60000],          // C17-G17
  cOfic:   [10000, 30000, 40000, 50000, 60000],           // C18-G18
  cMark:   [10000, 30000, 40000, 50000, 60000],           // C19-G19
  cTotH:   [280000, 367500, 455000, 542500, 600000],      // C20-G20
  // Resultado (C21-G31)
  ebH:     [89765.74, 765543.12, 2232294.63, 4541689.30, 7517753.94],
  mebH:    [0.2428, 0.6757, 0.8307, 0.8933, 0.9261],
  amH:     [80523.66, 179275.03, 333897.43, 533520.32, 737256.20],      // C26-G26
  ebitH:   [9242.09, 586268.08, 1898397.20, 4008168.98, 6780497.74],
  intH:    [168149.33, 314569.30, 451036.11, 540475.17, 577946.20],     // C28-G28
  ebtH:    [-158907.25, 271698.79, 1447361.09, 3467693.81, 6202551.54],
  isH:     [0, 67924.70, 361840.27, 866923.45, 1550637.89],             // C30-G30 positivos
  bnH:     [-158907.25, 203774.09, 1085520.82, 2600770.35, 4651913.66],
  mnetH:   [-0.4298, 0.1798, 0.4039, 0.5115, 0.5731],
  // CF
  amHcf:   [80523.66, 179275.03, 333897.43, 533520.32, 737256.20],
  capexH:  [53682.44, 119516.69, 222598.29, 355680.21, 491504.13],     // C40-G40 positivos
  nofH:    [14909.46, 33774.92, 70840.47, 110972.61, 142623.30],       // C41-G41 positivos
  fcf:     [-146975.49, 229757.52, 1125979.49, 2667637.86, 4755042.42],
  invAdq:  [3281850, 2895750, 3474900, 3861000, 3088800],              // positivos (salida)
  capS:    [3362986.67, 2928399.24, 3001557.97, 2443768.91, 1966906.55],
  devK:    [0, 272221.73, 654987.58, 1217486.06, 1966906.55],          // positivos (salida)
  caja:    [34161.19, 24346.22, 21996.11, 54916.81, 1721159.23],
  capAcum: [3362986.67, 6291385.92, 9292943.89, 11736712.80, 13703619.35],
};

// Dev.K Socios — datos exactos del Excel (hoja Dev.K)
// C49:G49 amort acum, C50:G50 intereses, C52:G52 capital pendiente, C53:G53 capital inyectado acum
const DEV_K = {
  capInjAcum: [3362986.67, 6291385.92, 9292943.89, 11736712.80, 13703619.35], // C53:G53
  amortKAcum: [0, 272221.73, 654987.58, 1217486.06, 1966906.55],               // C49:G49 acum
  capPendAcum:[3362986.67, 6019164.18, 8365734.58, 9592017.43, 9592017.43],    // C52:G52
  cuotaTot:   [168149.33, 586791.03, 1106023.68, 1757961.24, 2544852.75],       // C48:G48
  interestTot:[168149.33, 314569.30, 451036.11, 540475.17, 577946.20],          // C50:G50
  // Inversión neta = inyectado acumulado − amortizado acumulado
  invNetaAcum:[3362986.67, 6019164.18, 8637956.31, 10519226.74, 11736712.80],
};

// VALORACIÓN (Dashboard G7/G8/G9 + row 13)
const BASE_VAL = {
  eqDCF0: 24897011.22,   // G7 Dashboard
  eqEB0:  21128516.56,   // G8 Dashboard
  eqRev0: 17845275.26,   // G9 Dashboard
  evDCF5: 48501432.66,   // D7
  evEB5:  45106523.63,   // D8
  evRev5: 39320330.64,   // D9
  eqDCF5: 40630574.46,   // E7
  eqEB5:  37235665.43,   // E8
  eqRev5: 31449472.44,   // E9
  capAportado: 13703619.35, // B13
  capPendiente: 9592017.43, // C13
  mom:    2.3912,            // E13
  momInv: 1.9737,            // F13
  tir:    0.2410,            // G13
  pvFCF: [-131228.11, 183161.29, 801449.96, 1695332.08, 2698138.77],
  pvVT:   27521015.43,
};

// Community/Property — exact from sheet (rows 27-42 comm, 50-56 prop)
// [name, penet, prima(€), margen, c1,c2,c3,c4,c5, e1,e2,e3,e4,e5]
const BASE_COMM = [
  ['Software gestión',    1.00, 36,     0.20, 0,    0,    0,    0,    0,    0,0,0,0,0],
  ['Luz',                 1.50, 800,    0.10, 0.10, 0.40, 0.55, 0.65, 0.75, 20655,196033,488007,875417,1356892],
  ['Gas comunidad',       0.10, 5000,   0.10, 0,    0.03, 0.05, 0.06, 0.08, 0,6126,18485,33670,60306],
  ['Telefonía comunidad', 0.47, 600,    0.10, 0.12, 0.40, 0.58, 0.67, 0.70, 5825,46068,120937,212053,297612],
  ['Internet comunidad',  0.47, 500,    0.10, 0.08, 0.25, 0.40, 0.50, 0.55, 3236,23994,69504,131874,194865],
  ['Ascensores',          0.47, 1200,   0.10, 0.08, 0.35, 0.50, 0.60, 0.70, 7766,80619,208512,379796,595224],
  ['Extintores',          1.00, 120,    0.10, 0.15, 0.55, 0.70, 0.80, 0.85, 3098,26955,62110,107744,153781],
  ['OCAs',                1.00, 200,    0.15, 0.05, 0.15, 0.30, 0.45, 0.50, 2582,18378,66546,151514,226149],
  ['Protección datos',    1.00, 60,     0.50, 0.20, 0.50, 0.75, 0.85, 0.90, 10328,61260,166366,286194,407068],
  ['PRL-CAE',             1.00, 150,    0.40, 0.20, 0.50, 0.75, 0.82, 0.90, 20655,122521,332732,552186,814135],
  ['Certificados digit.', 1.00, 50,     0.20, 0.25, 0.50, 0.70, 0.80, 0.90, 4303,20420,51758,89786,135689],
  ['Fontanería',          0.40, 500,    0.10, 0.15, 0.35, 0.60, 0.65, 0.75, 5164,28588,88729,145903,226149],
  ['Obras',               0.40, 1800,   0.10, 0.10, 0.25, 0.50, 0.58, 0.65, 12393,73513,266186,468685,705584],
  ['Limpieza',            0.70, 180,    0.10, 0.20, 0.40, 0.65, 0.72, 0.80, 4338,20584,60557,101818,151972],
  ['Seguridad',           0.20, 400,    0.15, 0.15, 0.35, 0.55, 0.62, 0.70, 3098,17153,48801,83501,126643],
  ['Seguros RC',          1.00, 1200,   0.15, 0.20, 0.42, 0.72, 0.80, 0.85, 61965,308753,958269,1616154,2306717],
];
const BASE_PROP = [
  ['Gas propietarios',   0.40, 800,    0.08, 0,    0,    0.04, 0.08, 0.12, 0,0,90858,275824,555783],
  ['Energía propiet.',   0.95, 800,    0.08, 0.02, 0.04, 0.08, 0.12, 0.15, 25116,119188,431576,982622,1649981],
  ['Internet propiet.',  0.90, 600,    0.05, 0.02, 0.04, 0.06, 0.09, 0.12, 11154,52929,143740,327271,586178],
  ['Telefonía propiet.', 0,    0,      0,    0,    0,    0,    0,    0,    0,0,0,0,0],
  ['Alarmas propiet.',   0.30, 600,    0.08, 0,    0.02, 0.04, 0.07, 0.10, 0,14114,51108,135757,260523],
  ['Seguros Hogar',      0.90, 300,    0.10, 0.02, 0.04, 0.07, 0.12, 0.15, 11154,52929,167697,436362,732722],
  ['Asesoría/inmobil.',  0.04, 150000, 0.03, 0,    0.01, 0.015,0.03, 0.04, 0,88215,239567,727269,1302617],
];

// ════════════ MUTABLE STATE (starts at BASE) ════════════
const BASE_P = {
  ccpp:90, fact:1100, mult:1.30, stake:0.75, gcr:0.04, viv:12, priceInc:[0.03,0.03,0.03,0.03], gps:0.02,
  wacc:0.12, g:0.02, meb:6, mrev:1.6, tax:0.25,
  p1:0.60, p2:0.55, p3:0.50, p4:0.45, p5:0.40,
  og1:0.20, og2:0.18, og3:0.16, og4:0.15, og5:0.14,
  am:0.03, amh:0.0225, cx:0.015, nof:0.05, tis:0.05,
  hp1:230000, hp2:257500, hp3:315000, hp4:372500, hp5:400000,
  tecno:20000,
  as1:10000, as2:30000, as3:40000, as4:50000, as5:60000,
  of1:10000, of2:30000,
  comm: JSON.parse(JSON.stringify(BASE_COMM)),
  prop: JSON.parse(JSON.stringify(BASE_PROP)),
};
let P = JSON.parse(JSON.stringify(BASE_P));

// Fixed AAFF schedule (número de AAFF por semestre - nunca cambia)
const AAFF_SCHED = [17,17,15,15,18,18,20,20,16,16];
const AAFF_Y=[34,64,100,140,172];
const SEMESTRE_LABELS=['Año 1 — S1','Año 1 — S2','Año 2 — S1','Año 2 — S2','Año 3 — S1','Año 3 — S2','Año 4 — S1','Año 4 — S2','Año 5 — S1','Año 5 — S2'];
const SEMESTRE_YEAR=[2025,2025,2026,2026,2027,2027,2028,2028,2029,2029];

// Función dinámica: recalcula CCPP_EF, CCPP_Y, INV_Y, INV_AC, PLAN según P.ccpp, P.fact, P.mult, P.stake
function computePlanData(){
  const ccpp = P.ccpp;
  const fact = P.fact;
  const mult = P.mult;
  const stake = P.stake;

  // CCPP por semestre
  const ccppSched = AAFF_SCHED.map(a => a * ccpp);

  // CCPP acumulado por semestre
  const ccppAcum = [];
  let cum = 0;
  for(let s=0;s<10;s++){ cum += ccppSched[s]; ccppAcum.push(cum); }

  // CCPP total fin de año (semestres 1,3,5,7,9 → índices 1,3,5,7,9)
  const CCPP_Y_dyn = [ccppAcum[1],ccppAcum[3],ccppAcum[5],ccppAcum[7],ccppAcum[9]];

  // CCPP efectivas ponderadas (ramp-up) — Parámetros Modelo D47:H47
  // Factores madurez: S1_año_compra=0.8, S2_año_compra=0.7, año+1=0.9, año+2+=1.0
  const CCPP_EF_dyn = [1,2,3,4,5].map(year => {
    let total = 0;
    for(let s=0;s<10;s++){
      const yPurchase = Math.floor(s/2)+1;
      const yearsSince = year - yPurchase;
      if(yearsSince < 0) continue;
      let factor;
      if(yearsSince === 0) factor = (s%2===0) ? 0.8 : 0.7;
      else if(yearsSince === 1) factor = 0.9;
      else factor = 1.0;
      total += ccppSched[s] * factor;
    }
    return total;
  });

  // Precio por AAFF (100%) = ccpp * fact * mult
  // Inversión efectiva por AAFF = precio * stake
  // Inversión por año = AAFF_año * precio_por_AAFF * stake
  const INV_Y_dyn = [0,1,2,3,4].map(y => {
    const aaffY = AAFF_SCHED[2*y] + AAFF_SCHED[2*y+1];
    return aaffY * ccpp * fact * mult * stake;
  });
  const INV_AC_dyn = [];
  let invCum = 0;
  for(let y=0;y<5;y++){ invCum += INV_Y_dyn[y]; INV_AC_dyn.push(invCum); }

  // PLAN dinámico (tabla adquisiciones por semestre)
  const PLAN_dyn = [];
  let iaCum = 0;
  let caCum = 0;
  for(let s=0;s<10;s++){
    const cn = ccppSched[s];
    caCum += cn;
    const precio100 = AAFF_SCHED[s] * ccpp * fact * mult;
    const invSem = AAFF_SCHED[s] * ccpp * fact * mult * stake;
    iaCum += invSem;
    PLAN_dyn.push({
      s: SEMESTRE_LABELS[s],
      a: AAFF_SCHED[s],
      cn: cn,
      ca: caCum,
      p: precio100,
      i: invSem,
      ia: iaCum,
      y: SEMESTRE_YEAR[s]
    });
  }

  return { CCPP_EF: CCPP_EF_dyn, CCPP_Y: CCPP_Y_dyn, INV_Y: INV_Y_dyn, INV_AC: INV_AC_dyn, PLAN: PLAN_dyn };
}

// ════════════ COMPUTATION ════════════
// Función auxiliar Dev.K: C1 tal que suma amortizaciones = capital del tramo
// Cuota creciente con g=0.30 (cuota total = C1*(1+g)^t, no solo el principal)
function calcC1(capital, tis, gC, n){
  if(capital<=0) return 0;
  let lo=capital*tis*0.01, hi=capital*20;
  for(let k=0;k<300;k++){
    const C1=(lo+hi)/2; let pend=capital,tot=0,ok=true;
    for(let t=0;t<n;t++){
      const at=C1*Math.pow(1+gC,t)-pend*tis;
      if(at<=0){ok=false;break;}
      pend-=at; tot+=at;
    }
    if(!ok||Math.abs(tot-capital)<0.001) return C1;
    if(tot<capital) lo=C1; else hi=C1;
  }
  return (lo+hi)/2;
}
// When sliders at base values → reproduces Excel exactly.
// Scale factors applied when sliders change.

function scaleVec(base, factor){
  return base.map(v=>v*factor);
}

function compute(){
  // Recalcular plan de adquisiciones dinámicamente según P.ccpp, P.fact, P.mult, P.stake
  const planData = computePlanData();
  const CCPP_EF = planData.CCPP_EF;
  const CCPP_Y_dyn = planData.CCPP_Y;
  const INV_Y_dyn = planData.INV_Y;
  const INV_AC_dyn = planData.INV_AC;
  const PLAN_dyn = planData.PLAN;

  // Revenue scale: (fact/1100) × (ccpp/90) × annual_growth
  const factK = P.fact/1100;
  const ccppK = P.ccpp/90;
  const gcBase = 0.04;
  const gcScale = [1];
  for(let i=1;i<5;i++) gcScale.push(gcScale[i-1]*(1+P.gcr)/(1+gcBase));
  const revScale = gcScale.map(g => factK*ccppK*g);

  // P&L PARTICIPADAS — scale revenue, recompute costs
  const rc  = BASE_PART.rc.map((v,i)=>v*revScale[i]);
  // Community & Property — scale by conv% change ratio
  const cpE = cpSvcEuros();
  const cr  = [0,1,2,3,4].map(yi=>cpE.comm.reduce((s,row)=>s+row[yi],0));
  const pr  = [0,1,2,3,4].map(yi=>cpE.prop.reduce((s,row)=>s+row[yi],0));
  const rt  = rc.map((_,i)=>rc[i]+cr[i]+pr[i]);

  const PP  = [P.p1,P.p2,P.p3,P.p4,P.p5];
  const OG  = [P.og1,P.og2,P.og3,P.og4,P.og5];
  const cPers = rt.map((r,i)=>r*PP[i]);
  const cOG   = rt.map((r,i)=>r*OG[i]);
  const cPS   = rt.map(r=>r*P.gps);  // fee = gps% × ingresos participadas 100%
  const cTot  = rt.map((_,i)=>cPers[i]+cOG[i]+cPS[i]);
  const ebP   = rt.map((_,i)=>rt[i]-cTot[i]);
  const mebP  = ebP.map((e,i)=>rt[i]>0?e/rt[i]:0);
  const amP   = rt.map(r=>r*P.am);
  const ebitP = ebP.map((e,i)=>e-amP[i]);
  const isP   = ebitP.map(e=>Math.max(0,e)*P.tax);
  const bnP   = ebitP.map((e,i)=>e-isP[i]);

  // P&L HOLDCO — exact structure from Excel
  // 1. Dividendos recibidos = BN participadas × stake
  const divRecib = bnP.map(b=>b*P.stake);
  // 2. Tributación: 5% del dividendo no exento × IS
  const tribDiv  = divRecib.map(d=>d*0.05*P.tax);
  // 3. Dividendos netos
  const divNeto  = divRecib.map((d,i)=>d-tribDiv[i]);
  // 4. Fee = gps% × ingresos totales participadas 100% (= cPS de participadas)
  const fee      = rt.map(r=>r*P.gps);
  // 5. Ingresos totales HoldCo
  const ingH     = divNeto.map((d,i)=>d+fee[i]);

  // Costes corporativos HoldCo (exactos del Excel, modificables via sliders)
  const cPersH = [P.hp1,P.hp2,P.hp3,P.hp4,P.hp5];
  const cTecnoH= [P.tecno,P.tecno,P.tecno,P.tecno,P.tecno];
  const cAsesH = [P.as1,P.as2,P.as3,P.as4,P.as5];
  // Oficinas y Marketing: mismo patrón que Asesoría (verificado contra Excel)
  const cOficH = [P.of1,P.of2,P.as3,P.as4,P.as5];
  const cMarkH = [P.of1,P.of2,P.as3,P.as4,P.as5];
  const cTotH  = cPersH.map((_,i)=>cPersH[i]+cTecnoH[i]+cAsesH[i]+cOficH[i]+cMarkH[i]);

  const ebH    = ingH.map((v,i)=>v-cTotH[i]);
  const mebH   = ebH.map((e,i)=>ingH[i]>0?e/ingH[i]:0);

  // Amortización cartera HoldCo = % amort × ingresos totales participadas 100%
  // (Verificado contra Excel: amH = rt × amh)
  const amH    = rt.map(r=>r*P.amh);

  const ebitH  = ebH.map((e,i)=>e-amH[i]);

  // CF HOLDCO
  // CAPEX HoldCo = % × ingresos totales participadas
  const capexH = rt.map(r=>r*P.cx);
  // NOF HoldCo = nof% × delta_dividendos_netos
  const nofV   = divNeto.map((d,i)=>d*P.nof-(i===0?0:divNeto[i-1]*P.nof));

  // ── ALGORITMO SECUENCIAL DEV.K (reproduce Excel exactamente) ──────────────
  const G_CUOTA=0.30, N_AMORT=5, CAJA_MIN=100000, CAJA_INI=100000;
  const capSCalc=[0,0,0,0,0], devKScaled=[0,0,0,0,0], interest=[0,0,0,0,0];
  const tramoC1=[0,0,0,0,0], tramoPend=[0,0,0,0,0];
  const invAdqScaled = INV_Y_dyn;

  for(let y=0;y<5;y++){
    // 1. devK[y] e intereses previos de tramos 0..y-1
    let dK=0, intPrev=0;
    for(let t=0;t<y;t++){
      const yrAmort=y-(t+1);
      if(yrAmort>=0&&yrAmort<N_AMORT){
        const intT=tramoPend[t]*P.tis;
        const CT=tramoC1[t]*Math.pow(1+G_CUOTA,yrAmort);
        const amortT=CT-intT;
        intPrev+=intT; dK+=amortT; tramoPend[t]-=amortT;
      }
    }
    // 2. FCFop estimado con prior-year interest (EBIT-based, sin circular)
    const priorInt = y===0 ? 0 : interest[y-1];
    const ebtEst = ebitH[y]-priorInt;
    const fcfEst = (ebtEst>0 ? ebtEst*(1-P.tax) : ebtEst) + amH[y]-capexH[y]-nofV[y];
    // 3. capS[y] = max(formula, devK[y])  — socios cubren amortización deficitaria
    const capSFormula = invAdqScaled[y]+CAJA_MIN+dK-fcfEst;
    const capSY = Math.max(capSFormula, dK);
    capSCalc[y]=capSY; devKScaled[y]=dK;
    // 4. interest[y] = intereses previos + carencia tramo y
    interest[y]=intPrev+capSY*P.tis;
    // 5. Inicializar tramo y
    tramoC1[y]=calcC1(capSY,P.tis,G_CUOTA,N_AMORT); tramoPend[y]=capSY;
  }
  // ── FIN ALGORITMO DEV.K ───────────────────────────────────────────────────

  const ebtH   = ebitH.map((e,i)=>e-interest[i]);
  const isH    = ebtH.map(e=>e>0?e*P.tax:0);
  const bnH    = ebtH.map((e,i)=>e-isH[i]);

  const fcf    = bnH.map((b,i)=>b+amH[i]-capexH[i]-nofV[i]);

  const cajaY=[]; let c0=CAJA_INI;
  for(let i=0;i<5;i++){
    c0 += fcf[i] - invAdqScaled[i] + capSCalc[i] - devKScaled[i];
    cajaY.push(c0);
  }

  // Capital pendiente al final del año 5 (recalcular cuadros amort)
  const tp=[...capSCalc], tC1=capSCalc.map(c=>calcC1(c,P.tis,G_CUOTA,N_AMORT));
  for(let y=0;y<5;y++){
    for(let t=0;t<y;t++){
      const yrAmort=y-(t+1);
      if(yrAmort>=0&&yrAmort<N_AMORT){
        const it=tp[t]*P.tis; const Ct=tC1[t]*Math.pow(1+G_CUOTA,yrAmort);
        tp[t]-=(Ct-it);
      }
    }
  }
  const cpend = tp.reduce((a,b)=>a+b,0);

  // invScaleTotal solo para escalar gráfica capital pendiente (cDEU)
  const multK = 1.30;
  const invScaleTotal = factK * ccppK * (P.mult / multK) * (P.stake / 0.75);

  const capSAcum = capSCalc.reduce((a,b)=>a+b,0);

  // Total Viviendas = CCPP_total_año5 × viviendas_por_comunidad (N19 Excel)
  const totalViv = Math.round(CCPP_Y_dyn[4] * P.viv);

  // VALORACIÓN
  const disc  = Array.from({length:5},(_,i)=>1/Math.pow(1+P.wacc,i+1));
  const pvFCF = fcf.map((f,i)=>f*disc[i]);
  const pvSum = pvFCF.reduce((a,b)=>a+b,0);
  const vt    = fcf[4]*(1+P.g)/(P.wacc-P.g);
  const pvVT  = vt*disc[4];
  const ev0   = pvSum+pvVT;
  const eqDCF0= ev0+cajaY[4]-cpend;

  const evEB5 = ebH[4]*P.meb;
  const eqEB5 = evEB5-cpend+cajaY[4];
  const eqEB0 = eqEB5*disc[4];
  const evR5  = rt[4]*P.stake*P.mrev;
  const eqR5  = evR5-cpend+cajaY[4];
  const eqR0  = eqR5*disc[4];

  const capTot= capSAcum;  // recalculated capital total injected by partners
  const invTot= invAdqScaled.reduce((a,b)=>a+b,0);  // scaled total acquisition investment
  // MoM (E13) = EV DCF (sin deducir deuda) / capital aportado
  // Verificado: mom = ev0 / capTot (NO eqDCF0)
  const mom   = ev0/capTot;
  // MoM inversión (F13) = ev0 / inversión total adquisiciones (al 100%)
  const momI  = ev0/invTot;
  // TIR: método conservador Excel — flujo Año 0 = -(capTotal + 100k inicial), Año 5 = eqDCF5
  // eqDCF5 = vt (valor terminal sin descontar) - deuda pendiente + caja año 5
  const eqDCF5 = vt - cpend + cajaY[4];
  const tir   = Math.pow(Math.max(0.001, eqDCF5/(capTot + 100000)), 0.2)-1;

  return {rc,cr,pr,rt, cPers,cOG,cPS,cTot,ebP,mebP,amP,ebitP,isP,bnP,
    divRecib,tribDiv,divNeto,fee,ingH, cPersH,cTecnoH,cAsesH,cOficH,cMarkH,cTotH,
    ebH,mebH,amH,ebitH,interest,ebtH,isH,bnH,
    capexH,nofV,fcf,cajaY,capSCalc,devKScaled,invAdqScaled, pvFCF,pvVT,pvSum,vt,ev0,
    eqDCF0,eqDCF5,evEB5,eqEB5,eqEB0,evR5,eqR5,eqR0,
    capTot,invTot,mom,momI,tir,cpend,invScaleTotal,totalViv,
    PLAN_dyn,CCPP_Y_dyn,INV_Y_dyn,INV_AC_dyn};
}

function cpSvcEuros(){
  // Recalcular correctamente usando CCPP efectivas dinámicas (dependen de P.ccpp)
  // Fórmula Excel: CCPP_eff[y] × TAM × conv% × maturity_avg[y]
  // donde CCPP_eff se recalcula con P.ccpp, P.fact, P.mult, P.stake actuales
  const planData = computePlanData();
  const CCPP_EF_dyn = planData.CCPP_EF;
  const CCPP_Y_dyn = planData.CCPP_Y;

  // maturity_avg[y] = CCPP_eff[y] / CCPP_total[y]  (igual que D23:H23 en Excel)
  const matAvg = CCPP_EF_dyn.map((eff, i) => CCPP_Y_dyn[i] > 0 ? eff / CCPP_Y_dyn[i] : 0);

  // TAM base del Excel = penet * prima * margen (community) o penet * prima * margen * 12 (property)
  // Los valores en BASE_COMM[8+yi] ya son: CCPP_eff_base[y] * TAM_per_ccpp * conv_base[y] * matAvg_base[y]
  // Para escalar correctamente: ratio = (CCPP_eff_dyn[y] * matAvg_dyn[y]) / (CCPP_eff_base[y] * matAvg_base[y])
  // CCPP_eff_base[y] = [2295,4779,7920,11376,14400], matAvg_base = eff/ccpp_total_base
  const CCPP_EF_base = [2295,4779,7920,11376,14400];
  const CCPP_Y_base = [3060,5760,9000,12600,15480];
  const matAvgBase = CCPP_EF_base.map((eff,i) => CCPP_Y_base[i]>0 ? eff/CCPP_Y_base[i] : 0);

  const gcBase = 0.04;
  const gcScale = [1];
  for(let i=1;i<5;i++) gcScale.push(gcScale[i-1]*(1+P.gcr)/(1+gcBase));

  const comm = P.comm.map((r,i)=>{
    const base=BASE_COMM[i];
    return [0,1,2,3,4].map(yi=>{
      const bE=base[9+yi], bC=base[4+yi], bPt=base[1];
      const nC=r[4+yi], nPt=r[1];
      if(bE>0 && bC>0 && bPt>0){
        const ccppRatio = (CCPP_EF_dyn[yi] * matAvg[yi]) / (CCPP_EF_base[yi] * matAvgBase[yi]);
        let priceScale = 1;
        for(let pi=0; pi<yi; pi++) priceScale *= (1+P.priceInc[pi])/(1+0.03);
        const primaScale = (base[2]>0) ? r[2]/base[2] : 1;
        const margenScale = (base[3]>0) ? r[3]/base[3] : 1;
        return bE*(nC/bC)*(nPt/bPt)*ccppRatio*gcScale[yi]*priceScale*primaScale*margenScale;
      }
      return 0;
    });
  });
  const prop = P.prop.map((r,i)=>{
    const base=BASE_PROP[i];
    return [0,1,2,3,4].map(yi=>{
      const bE=base[9+yi], bC=base[4+yi], bPt=base[1];
      const nC=r[4+yi], nPt=r[1];
      if(bE>0 && bC>0 && bPt>0){
        const ccppRatio = (CCPP_EF_dyn[yi] * matAvg[yi]) / (CCPP_EF_base[yi] * matAvgBase[yi]);
        const vivRatio = P.viv / 12;
        let priceScale = 1;
        for(let pi=0; pi<yi; pi++) priceScale *= (1+P.priceInc[pi])/(1+0.03);
        const primaScale = (base[2]>0) ? r[2]/base[2] : 1;
        const margenScale = (base[3]>0) ? r[3]/base[3] : 1;
        return bE*(nC/bC)*(nPt/bPt)*ccppRatio*gcScale[yi]*vivRatio*priceScale*primaScale*margenScale;
      }
      return 0;
    });
  });
  return{comm,prop};
}

// ════════════ FORMATTERS ════════════
function fm(v){
  if(v==null||isNaN(v))return'—';
  const a=Math.abs(v),s=v<0?'−':'';
  if(a>=1e6)return s+'€'+(a/1e6).toFixed(2)+'M';
  if(a>=1000)return s+'€'+(a/1000).toFixed(0)+'k';
  return s+'€'+Math.round(a);
}
function pc(v){return v!=null&&!isNaN(v)?(v*100).toFixed(1)+'%':'—';}
function xf(v){return v!=null&&!isNaN(v)?v.toFixed(2)+'×':'—';}
function ns(id,v){const e=document.getElementById(id);if(e)e.textContent=v;}
function sm(a){return a.reduce((x,b)=>x+b,0);}

// ════════════ CHARTS ════════════
let CH={};
function rc2(id,cfg){
  const el=document.getElementById(id);if(!el)return;
  if(CH[id])CH[id].destroy();
  try{CH[id]=new Chart(el,cfg);}catch(e){}
}
const YR=['Año 1','Año 2','Año 3','Año 4','Año 5'];
const CO='#B85450',BL='#7E95B0',AM='#A89060',GR='#5DA57A',DK='#3A3A3C';
const gO={responsive:true,maintainAspectRatio:false,
  plugins:{legend:{labels:{font:{size:10,family:"'Manrope',sans-serif"},boxWidth:9}}},
  scales:{x:{grid:{display:false},ticks:{font:{size:10}}},y:{grid:{color:'#F3F4F6'},ticks:{font:{size:10}}}}};

function uch(M){
  rc2('cV',{type:'bar',data:{labels:YR,datasets:[
    {label:'Core AAFF',data:M.rc,backgroundColor:'#B8545088',stack:'a'},
    {label:'Community',data:M.cr,backgroundColor:'#7E95B099',stack:'a'},
    {label:'Property',data:M.pr,backgroundColor:'#A8906088',stack:'a'},
  ]},options:{...gO,plugins:{...gO.plugins,tooltip:{callbacks:{label:c=>` ${c.dataset.label}: ${fm(c.raw)}`}}},
    scales:{x:{...gO.scales.x,stacked:true},y:{...gO.scales.y,stacked:true,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  rc2('cEB',{type:'bar',data:{labels:YR,datasets:[
    {label:'EBITDA Inmensia',data:M.ebH,backgroundColor:CO+'99',yAxisID:'y'},
    {label:'Margen EBITDA Part.%',data:M.mebP.map(v=>+(v*100).toFixed(1)),type:'line',borderColor:DK,tension:.4,pointRadius:3,fill:false,yAxisID:'y2'},
  ]},options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}},
    y2:{position:'right',grid:{display:false},ticks:{font:{size:10},callback:v=>v+'%'}}}}});
  rc2('cMX',{type:'doughnut',data:{labels:['Core AAFF','Community','Property'],
    datasets:[{data:[M.rc[4],M.cr[4],M.pr[4]],backgroundColor:['#B85450','#7E95B0','#A89060'],borderWidth:2,borderColor:'#fff'}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{font:{size:10},boxWidth:9}},
      tooltip:{callbacks:{label:c=>` ${c.label}: ${pc(M.rt[4]>0?c.raw/M.rt[4]:0)}`}}}}});
  rc2('cCF',{type:'bar',data:{labels:YR,datasets:[
    {label:'FCF Operativo',data:M.fcf,backgroundColor:M.fcf.map(v=>v>=0?GR+'BB':CO+'BB'),order:2},
  ]},options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  rc2('cVAL',{type:'bar',data:{labels:['DCF','EBITDA ×'+P.meb,'Rev ×'+P.mrev],
    datasets:[{label:'Equity Value Año 0',data:[M.eqDCF0,M.eqEB0,M.eqR0],backgroundColor:[CO+'DD',BL+'99',AM+'99']}]},
    options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  rc2('cCAR',{type:'bar',data:{labels:YR,datasets:[
    {label:'CCPP gestionadas',data:M.CCPP_Y_dyn,backgroundColor:BL+'99',yAxisID:'y'},
    {label:'AAFF activos',data:AAFF_Y,backgroundColor:CO+'99',yAxisID:'y2'},
  ]},options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10}}},y2:{position:'right',grid:{display:false},ticks:{font:{size:10}}}}}});
  rc2('cINV',{type:'bar',data:{labels:YR,datasets:[
    {label:'Inversión año',data:M.INV_Y_dyn,backgroundColor:AM+'99'},
    {label:'Inv. acum.',data:M.INV_AC_dyn,type:'line',borderColor:DK,tension:.4,fill:false,pointRadius:3},
  ]},options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  rc2('cCP',{type:'bar',data:{labels:YR,datasets:[
    {label:'Community',data:M.cr,backgroundColor:'#7E95B099',stack:'a'},
    {label:'Property',data:M.pr,backgroundColor:'#A8906088',stack:'a'},
  ]},options:{...gO,scales:{x:{...gO.scales.x,stacked:true},y:{...gO.scales.y,stacked:true,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  rc2('cBN',{type:'bar',data:{labels:YR,datasets:[{label:'BN Inmensia',data:M.bnH,backgroundColor:M.bnH.map(v=>v>=0?GR+'BB':CO+'BB')}]},
    options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  rc2('cDEU',{type:'bar',data:{labels:YR,datasets:[
    {label:'Capital aportado acum.',data:M.capSCalc.map((_,i)=>M.capSCalc.slice(0,i+1).reduce((a,b)=>a+b,0)),backgroundColor:BL+'77'},
    {label:'Capital pendiente',data:(()=>{
      // Recalcular capital pendiente por año (acum. inyectado - acum. devuelto)
      const r=[]; let injAc=0,devAc=0;
      for(let i=0;i<5;i++){injAc+=M.capSCalc[i];devAc+=M.devKScaled[i];r.push(injAc-devAc);}
      return r;
    })(),backgroundColor:CO+'77'},
  ]},options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  rc2('cDCF',{type:'bar',data:{labels:['PV A1','PV A2','PV A3','PV A4','PV A5','PV VT'],
    datasets:[{label:'VP',data:[...M.pvFCF,M.pvVT],backgroundColor:[...Array(5).fill(CO+'99'),DK+'BB']}]},
    options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
  const sl=M.PLAN_dyn.map(r=>r.s.replace('Año ','A').replace(' — S','/S'));
  rc2('cAC',{type:'bar',data:{labels:sl,datasets:[{label:'CCPP acum.',data:M.PLAN_dyn.map(r=>r.ca),backgroundColor:BL+'99'}]},
    options:{...gO,scales:{x:{...gO.scales.x,ticks:{font:{size:8}}},y:{...gO.scales.y,ticks:{font:{size:10}}}}}});
  rc2('cAI',{type:'bar',data:{labels:sl,datasets:[
    {label:'Inversión bruta acum.',data:M.PLAN_dyn.map(r=>r.ia),backgroundColor:CO+'88'},
  ]},options:{...gO,scales:{x:{...gO.scales.x,ticks:{font:{size:8}}},y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
}

function updateUI(){
  const M=compute();

  // ── KPI BAR ──
  ns('b_eq',fm(M.eqDCF0)); ns('b_mom',xf(M.mom)); ns('b_tir',pc(M.tir));
  ns('b_eb5',fm(M.ebH[4])); ns('b_ebm','Marg. '+pc(M.mebH[4]));
  ns('b_rev5',fm(M.rt[4])); ns('b_cap',fm(M.capTot));
  ns('b_viv',M.totalViv.toLocaleString('es-ES'));
  ns('b_cpend',fm(M.cpend)); ns('b_caja',AAFF_SCHED.reduce((a,b)=>a+b,0).toLocaleString('es-ES'));
  ns('b_ccpp5', M.CCPP_Y_dyn[4].toLocaleString('es-ES'));
  ns('b_bn5',fm(M.bnH[4])); ns('b_marg',pc(M.mebH[4]));

  // ── Actualizar panel KPI móvil ──
  ns('mb_eq',fm(M.eqDCF0)); ns('mb_mom',xf(M.mom));
  ns('mb_tir',pc(M.tir)); ns('mb_eb5',fm(M.ebH[4]));
  ns('mb_rev5',fm(M.rt[4])); ns('mb_cap',fm(M.capTot));
  ns('mb_viv',M.totalViv.toLocaleString('es-ES')); ns('mb_caja',AAFF_SCHED.reduce((a,b)=>a+b,0).toLocaleString('es-ES'));
  ns('mb_ccpp5', M.CCPP_Y_dyn[4].toLocaleString('es-ES'));
  // Recalcular offset por si la altura del panel KPI móvil cambió
  if(typeof fixMobileOffset==='function') setTimeout(fixMobileOffset,50);

  // ── Mix table ──
  const verts=[{l:'Core AAFF',d:M.rc,c:'#C0392B'},{l:'Community',d:M.cr,c:'#AEAEB2'},{l:'Property',d:M.pr,c:'#C8A84B'}];
  let mH='';
  verts.forEach(v=>{
    const t5a=sm(v.d);
    mH+=`<tr><td><span class="mdot" style="background:${v.c}"></span>${v.l}</td>`;
    v.d.forEach((val,i)=>{mH+=`<td>${fm(val)}</td><td style="color:var(--muted)">${pc(M.rt[i]>0?val/M.rt[i]:0)}</td>`;});
    mH+=`<td class="coral">${fm(t5a)}</td></tr>`;
  });
  mH+=`<tr class="rtot"><td><strong>TOTAL</strong></td>`;
  M.rt.forEach(v=>{mH+=`<td>${fm(v)}</td><td>100%</td>`;});
  mH+=`<td>${fm(sm(M.rt))}</td></tr>`;
  document.getElementById('tMix').innerHTML=mH;

  // ── P&L PARTICIPADAS (hoja Operativo) ──
  const partR=[
    ['sec','A. INGRESOS 100% PARTICIPADAS'],
    ['','Facturación Core AAFF (€)',...M.rc.map(v=>fm(v)),fm(sm(M.rc))],
    ['','Community — comisiones (€)',...M.cr.map(v=>fm(v)),fm(sm(M.cr))],
    ['','Property — comisiones (€)',...M.pr.map(v=>fm(v)),fm(sm(M.pr))],
    ['tot','INGRESOS TOTALES PART. (€)',...M.rt.map(v=>fm(v)),fm(sm(M.rt))],
    ['sec','B. COSTES OPERATIVOS'],
    ['','Personal AAFF (€)',...M.cPers.map(v=>fm(-v)),fm(-sm(M.cPers))],
    ['','Otros Gastos Operativos (€)',...M.cOG.map(v=>fm(-v)),fm(-sm(M.cOG))],
    ['','Gastos Prest. Servicio (€)',...M.cPS.map(v=>fm(-v)),fm(-sm(M.cPS))],
    ['','TOTAL COSTES (€)',...M.cTot.map(v=>fm(-v)),fm(-sm(M.cTot))],
    ['sec','C. RESULTADO'],
    ['hl','EBITDA PART. (€)',...M.ebP.map(v=>fm(v)),fm(sm(M.ebP))],
    ['','Margen EBITDA (%)',...M.mebP.map(pc),'—'],
    ['','− Amortizaciones (€)',...M.amP.map(v=>fm(-v)),fm(-sm(M.amP))],
    ['','EBIT Part. (€)',...M.ebitP.map(v=>fm(v)),'—'],
    ['','− Impuesto Sociedades (€)',...M.isP.map(v=>fm(-v)),fm(-sm(M.isP))],
    ['tot','BENEFICIO NETO 100% PART. (€)',...M.bnP.map(v=>fm(v)),fm(sm(M.bnP))],
    ['','Margen Neto (%)',...M.bnP.map((b,i)=>pc(M.rt[i]>0?b/M.rt[i]:0)),'—'],
    ['sec','D. POLÍTICA DE DIVIDENDOS'],
    ['','Dividendo total 100% distribuido (€)',...M.bnP.map(v=>fm(v)),fm(sm(M.bnP))],
    ['','Dividendo recibido por Inmensia (€)',...M.divRecib.map(v=>fm(v)),fm(sm(M.divRecib))],
    ['','  (= BN × '+Math.round(P.stake*100)+'% stake)','','','','','',''],
  ];
  let partH='';
  partR.forEach(([t,...c])=>{
    if(t==='sec')partH+=`<tr class="rsec"><td colspan="7">${c[0]}</td></tr>`;
    else{const cl=t==='tot'?'rtot':t==='hl'?'rhl':'';partH+=`<tr class="${cl}"><td>${c[0]}</td>${c.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`;}
  });
  document.getElementById('tPart').innerHTML=partH;

  // ── P&L HOLDCO (estructura exacta de la hoja) ──
  const hlR=[
    ['sec','A. INGRESOS DE INMENSIA'],
    ['','1. Dividendos recibidos de participadas (€)',...M.divRecib.map(v=>fm(v)),fm(sm(M.divRecib))],
    ['','  ↳ Tributación dividendos (5%×25%IS) (€)',...M.tribDiv.map(v=>fm(-v)),fm(-sm(M.tribDiv))],
    ['','Dividendos netos tras tributación (€)',...M.divNeto.map(v=>fm(v)),fm(sm(M.divNeto))],
    ['','2. Fee de gestión Inmensia (GPS%×RT) (€)',...M.fee.map(v=>fm(v)),fm(sm(M.fee))],
    ['tot','INGRESOS TOTALES INMENSIA (€)',...M.ingH.map(v=>fm(v)),fm(sm(M.ingH))],
    ['sec','B. COSTES CORPORATIVOS INMENSIA'],
    ['','Personal Inmensia (€)',...M.cPersH.map(v=>fm(-v)),fm(-sm(M.cPersH))],
    ['','Tecnología y plataforma (€)',...M.cTecnoH.map(v=>fm(-v)),fm(-sm(M.cTecnoH))],
    ['','Asesoría legal y due dil. (€)',...M.cAsesH.map(v=>fm(-v)),fm(-sm(M.cAsesH))],
    ['','Oficinas y gastos generales (€)',...M.cOficH.map(v=>fm(-v)),fm(-sm(M.cOficH))],
    ['','Marketing y desar. negocio (€)',...M.cMarkH.map(v=>fm(-v)),fm(-sm(M.cMarkH))],
    ['','TOTAL COSTES INMENSIA (€)',...M.cTotH.map(v=>fm(-v)),fm(-sm(M.cTotH))],
    ['hl','EBITDA INMENSIA (€)',...M.ebH.map(v=>fm(v)),fm(sm(M.ebH))],
    ['','Margen EBITDA Inmensia (%)',...M.mebH.map(pc),'—'],
    ['sec','C. RESULTADO INMENSIA'],
    ['','− Amortizaciones cartera (€)',...M.amH.map(v=>fm(-v)),fm(-sm(M.amH))],
    ['','EBIT Inmensia (€)',...M.ebitH.map(v=>fm(v)),'—'],
    ['','− Intereses préstamo socios (€)',...M.interest.map(v=>fm(-v)),fm(-sm(M.interest))],
    ['','EBT Inmensia (€)',...M.ebtH.map(v=>fm(v)),'—'],
    ['','− Impuesto Sociedades Inmensia (€)',...M.isH.map(v=>fm(-v)),fm(-sm(M.isH))],
    ['tot','BENEFICIO NETO INMENSIA (€)',...M.bnH.map(v=>fm(v)),fm(sm(M.bnH))],
    ['','Margen Neto (%)',...M.bnH.map((b,i)=>pc(M.ingH[i]>0?b/M.ingH[i]:0)),'—'],
  ];
  let hlH='';
  hlR.forEach(([t,...c])=>{
    if(t==='sec')hlH+=`<tr class="rsec"><td colspan="7">${c[0]}</td></tr>`;
    else{const cl=t==='tot'?'rtot':t==='hl'?'rhl':'';hlH+=`<tr class="${cl}"><td>${c[0]}</td>${c.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`;}
  });
  document.getElementById('tHL').innerHTML=hlH;

  // ── CASH FLOW HOLDCO ──
  const cfR=[
    ['sec','A. CASH FLOW OPERATIVO'],
    ['','Beneficio Neto Inmensia (€)',...M.bnH.map(v=>fm(v)),'—'],
    ['','+ Amortizaciones (€)',...M.amH.map(v=>fm(v)),'—'],
    ['','− CAPEX (€)',...M.capexH.map(v=>fm(-v)),'—'],
    ['','− Var. Capital de Trabajo (€)',...M.nofV.map(v=>fm(-v)),'—'],
    ['tot','FCF OPERATIVO INMENSIA (€)',...M.fcf.map(v=>fm(v)),fm(sm(M.fcf))],
    ['sec','B. CF INVERSIÓN'],
    ['','Inversión en adquisiciones (€)',...M.INV_Y_dyn.map(v=>fm(-v)),fm(-sm(M.INV_Y_dyn))],
    ['sec','C. CF FINANCIACIÓN'],
    ['','Capital inyectado por socios (€)',...M.capSCalc.map(v=>fm(v)),'—'],
    ['','− Devolución capital socios (€)',...M.devKScaled.map(v=>fm(-v)),'—'],
    ['sec','D. CAJA'],
    ['tot','CAJA ACUMULADA INMENSIA (€)',...M.cajaY.map(v=>fm(v)),'—'],
  ];
  let cfH='';
  cfR.forEach(([t,...c])=>{
    if(t==='sec')cfH+=`<tr class="rsec"><td colspan="7">${c[0]}</td></tr>`;
    else cfH+=`<tr class="${t==='tot'?'rtot':''}"><td>${c[0]}</td>${c.slice(1).map(v=>`<td>${v}</td>`).join('')}</tr>`;
  });
  document.getElementById('tCF').innerHTML=cfH;

  // ── VALORACIÓN ──
  // DCF: ev0=EV año 0 (pvSum+pvVT), eq0=eqDCF0=ev0-deuda+caja, 
  //      ev5=vt (valor terminal=EV año 5), eq5=eqDCF5=vt-deuda+caja
  const vms=[
    {m:'DCF (FCFe + Valor Terminal)',ev5:M.vt,eq5:M.eqDCF5,ev0:M.ev0,eq0:M.eqDCF0,d:'WACC '+pc(P.wacc)+' · g '+pc(P.g)},
    {m:'Múltiplo EBITDA Inmensia',ev5:M.evEB5,eq5:M.eqEB5,ev0:M.evEB5/Math.pow(1+P.wacc,5),eq0:M.eqEB0,d:'EBITDA Inmensia A5 × '+P.meb+'×'},
    {m:'Múltiplo Facturación Part.',ev5:M.evR5,eq5:M.eqR5,ev0:M.evR5/Math.pow(1+P.wacc,5),eq0:M.eqR0,d:'Revenue × '+Math.round(P.stake*100)+'% × '+P.mrev+'×'},
  ];
  document.getElementById('tVC').innerHTML=vms.map(v=>`
    <div class="vc"><div class="vm">${v.m}</div><div class="vev">${fm(v.eq0)}</div>
    <div class="veq">EV A5: ${fm(v.ev5)} · Eq. A5: ${fm(v.eq5)}</div><div class="vd">${v.d}</div></div>`).join('');
  document.getElementById('tVal').innerHTML=vms.map(v=>`
    <tr><td>${v.m}</td><td>${fm(v.ev5)}</td><td>${fm(v.eq5)}</td><td>${fm(v.ev0)}</td>
    <td class="coral">${fm(v.eq0)}</td><td style="font-size:10px;color:var(--muted)">${v.d}</td></tr>`).join('');
  ns('vk_mom',xf(M.mom)); ns('vk_momi',xf(M.momI)); ns('vk_tir',pc(M.tir)); ns('vk_pend',fm(M.cpend));

  // ── ADQUISICIONES ──
  const totalCCPP = M.PLAN_dyn[M.PLAN_dyn.length-1].ca;
  const totalAAFF = AAFF_SCHED.reduce((a,b)=>a+b,0);
  const totalInv  = M.PLAN_dyn[M.PLAN_dyn.length-1].ia;
  const totalP100 = M.PLAN_dyn.reduce((s,r)=>s+r.p,0);
  const adqBadge = document.getElementById('adq_total_badge');
  if(adqBadge) adqBadge.textContent = totalAAFF + ' AAFF · 5 años';
  document.getElementById('tAdq').innerHTML=M.PLAN_dyn.map(r=>`<tr>
    <td style="text-align:left">${r.s}</td><td>${r.a}</td><td>${P.ccpp}</td>
    <td>${r.cn.toLocaleString('es-ES')}</td><td>${r.ca.toLocaleString('es-ES')}</td>
    <td>${fm(r.p)}</td><td>${fm(r.i)}</td><td>${fm(r.ia)}</td><td>${r.y}</td></tr>`).join('')+
    `<tr class="rtot"><td>TOTAL</td><td>${totalAAFF}</td><td>${P.ccpp}</td><td>${totalCCPP.toLocaleString('es-ES')}</td><td>${totalCCPP.toLocaleString('es-ES')}</td>
    <td>${fm(totalP100)}</td><td>${fm(totalInv)}</td><td>${fm(totalInv)}</td><td></td></tr>`;

  // ── COMMUNITY & PROPERTY ──
  const cpE=cpSvcEuros();
  const planForCP = computePlanData();
  const CCPP_Y5_comm = planForCP.CCPP_Y[4]; // CCPP totales año 5 para referencia
  const totalViv5 = Math.round(CCPP_Y5_comm * P.viv);
  // Actualizar badges de título
  const commBadge = document.getElementById('comm_ccpp_badge');
  if(commBadge) commBadge.textContent = CCPP_Y5_comm.toLocaleString('es-ES') + ' comunidades A5';
  const propBadge = document.getElementById('prop_viv_badge');
  if(propBadge) propBadge.textContent = totalViv5.toLocaleString('es-ES') + ' viviendas A5';
  let cH=''; const cT=[0,0,0,0,0];
  P.comm.forEach((r,i)=>{
    const v=cpE.comm[i]; v.forEach((x,yi)=>cT[yi]+=x);
    cH+=`<tr><td style="text-align:left">${r[0]}</td>`;
    // penet (idx 1)
    cH+=`<td><input type="number" min="0" max="300" step="1" value="${Math.round(r[1]*100)}" onchange="P.comm[${i}][1]=this.value/100;updateUI()"></td>`;
    // comunidades (CCPP año 5 × penet%) — informativo
    const numCom = Math.round(CCPP_Y5_comm * r[1]);
    cH+=`<td style="color:var(--blue);font-family:'DM Mono',monospace;font-size:11px">${numCom.toLocaleString('es-ES')}</td>`;
    // prima (idx 2) — editable €
    cH+=`<td><input type="number" min="0" max="999999" step="1" value="${Math.round(r[2])}" onchange="P.comm[${i}][2]=+this.value;updateUI()" style="width:70px"></td>`;
    // margen (idx 3) — editable %
    cH+=`<td><input type="number" min="0" max="100" step="1" value="${Math.round(r[3]*100)}" onchange="P.comm[${i}][3]=this.value/100;updateUI()"></td>`;
    // margen € = prima × margen — calculado, no editable
    const margenEur = r[2] * r[3];
    cH+=`<td style="color:var(--green);font-family:'DM Mono',monospace;font-size:11px">${margenEur>0?fm(margenEur):'—'}</td>`;
    // conv A1..A5 (idx 4..8)
    for(let j=4;j<=8;j++) cH+=`<td><input type="number" min="0" max="100" step="1" value="${Math.round(r[j]*100)}" onchange="P.comm[${i}][${j}]=this.value/100;updateUI()"></td>`;
    cH+=v.map(x=>`<td>${x>0?fm(x):'—'}</td>`).join('')+'</tr>';
  });
  document.getElementById('tComm').innerHTML=cH;
  cT.forEach((v,yi)=>ns('tc'+(yi+1),fm(v)));

  let pH=''; const pT=[0,0,0,0,0];
  P.prop.forEach((r,i)=>{
    const v=cpE.prop[i]; v.forEach((x,yi)=>pT[yi]+=x);
    pH+=`<tr><td style="text-align:left">${r[0]}</td>`;
    // penet (idx 1)
    pH+=`<td><input type="number" min="0" max="100" step="1" value="${Math.round(r[1]*100)}" onchange="P.prop[${i}][1]=this.value/100;updateUI()"></td>`;
    // viviendas (CCPP año 5 × viviendas/comunidad × penet%) — informativo
    const numViv = Math.round(CCPP_Y5_comm * P.viv * r[1]);
    pH+=`<td style="color:var(--blue);font-family:'DM Mono',monospace;font-size:11px">${numViv.toLocaleString('es-ES')}</td>`;
    // prima (idx 2) — editable €
    pH+=`<td><input type="number" min="0" max="999999" step="1" value="${Math.round(r[2])}" onchange="P.prop[${i}][2]=+this.value;updateUI()" style="width:70px"></td>`;
    // margen (idx 3) — editable %
    pH+=`<td><input type="number" min="0" max="100" step="1" value="${Math.round(r[3]*100)}" onchange="P.prop[${i}][3]=this.value/100;updateUI()"></td>`;
    // margen € = prima × margen — calculado, no editable
    const margenEurP = r[2] * r[3];
    pH+=`<td style="color:var(--green);font-family:'DM Mono',monospace;font-size:11px">${margenEurP>0?fm(margenEurP):'—'}</td>`;
    // conv A1..A5 (idx 4..8)
    for(let j=4;j<=8;j++) pH+=`<td><input type="number" min="0" max="100" step="1" value="${Math.round(r[j]*100)}" onchange="P.prop[${i}][${j}]=this.value/100;updateUI()"></td>`;
    pH+=v.map(x=>`<td>${x>0?fm(x):'—'}</td>`).join('')+'</tr>';
  });
  document.getElementById('tProp').innerHTML=pH;
  pT.forEach((v,yi)=>ns('tp'+(yi+1),fm(v)));

  const t5=M.rt[4];
  ns('kc_c5',fm(M.cr[4])); ns('kc_c5p',pc(t5>0?M.cr[4]/t5:0)+' del total A5');
  ns('kc_p5',fm(M.pr[4])); ns('kc_p5p',pc(t5>0?M.pr[4]/t5:0)+' del total A5');
  ns('kc_tot',fm(sm(M.cr)+sm(M.pr)));
  ns('kc_ratio',pc(t5>0?(M.cr[4]+M.pr[4])/t5:0));

  // ── PRÉSTAMO SOCIOS ──
  renderPrestamo(M);

  uch(M);
}

// ════════════ PRÉSTAMO SOCIOS ════════════
function renderPrestamo(M){
  // Reconstruct full amortization schedule using the same algorithm as compute()
  // Tramos: capital aportado cada año, tipo interés, g cuota, n años, carencia 1 año
  const G_CUOTA = 0.30, N_AMORT = 5, TIS = P.tis;
  const caps = M.capSCalc; // [cap_año1..cap_año5]
  const YEARS = ['Año 1 · 2025','Año 2 · 2026','Año 3 · 2027','Año 4 · 2028','Año 5 · 2029'];
  const TRAMO_LABELS = caps.map((_,i)=>`Tramo ${i+1} — Año ${i+1} (${2025+i})`);

  // For each tramo: cuota anual, amort capital, intereses, capital pendiente por año (5 cols)
  const tramos = caps.map((cap, t) => {
    const c1 = calcC1(cap, TIS, G_CUOTA, N_AMORT);
    let pend = cap;
    const cuota=[], amort=[], inter=[], pendFin=[];
    for(let y=0;y<5;y++){
      const yPost = y - t; // years after tramo start (0=year of injection, 1=first payment year)
      if(yPost < 0){
        // before tramo starts
        cuota.push(0); amort.push(0); inter.push(0); pendFin.push(0);
      } else if(yPost === 0){
        // year of injection: carencia — only interest
        const i_val = cap * TIS;
        cuota.push(i_val); amort.push(0); inter.push(i_val); pendFin.push(cap);
        pend = cap;
      } else {
        const yrAmort = yPost - 1; // 0-indexed year of repayment
        if(yrAmort < N_AMORT){
          const i_val = pend * TIS;
          const CT = c1 * Math.pow(1 + G_CUOTA, yrAmort);
          const a_val = CT - i_val;
          pend = Math.max(0, pend - a_val);
          cuota.push(CT); amort.push(a_val); inter.push(i_val); pendFin.push(pend);
        } else {
          cuota.push(0); amort.push(0); inter.push(0); pendFin.push(0);
        }
      }
    }
    return { cap, cuota, amort, inter, pendFin, label: TRAMO_LABELS[t] };
  });

  // Consolidated totals per year
  const totCuota   = [0,1,2,3,4].map(y => tramos.reduce((s,tr)=>s+tr.cuota[y],0));
  const totAmort   = [0,1,2,3,4].map(y => tramos.reduce((s,tr)=>s+tr.amort[y],0));
  const totInter   = [0,1,2,3,4].map(y => tramos.reduce((s,tr)=>s+tr.inter[y],0));
  const capAcum    = caps.map((_,i)=>caps.slice(0,i+1).reduce((a,b)=>a+b,0));
  // Capital pendiente total fin de año = capital inyectado acum. - amort. acum.
  const amortAcum  = totAmort.map((_,i)=>totAmort.slice(0,i+1).reduce((a,b)=>a+b,0));
  const capPend    = capAcum.map((c,i)=>Math.max(0,c-amortAcum[i]));
  const pctDevuelto= capAcum.map((c,i)=>c>0?amortAcum[i]/capAcum[i]:0);
  const totalCap   = capAcum[4];

  // KPIs
  ns('pk_total', fm(totalCap));
  ns('pk_pend',  fm(capPend[4]));
  ns('pk_cuota5',fm(totCuota[4]));
  ns('pk_devpct',pc(pctDevuelto[4]));

  // FCF operativo y cobertura de caja (from M)
  const fcfOp = M.fcf; // FCF operativo HoldCo por año

  // Cobertura de caja — datos del cuadro Excel completo
  const invAAFF    = M.INV_Y_dyn.map(v => -v);                          // salida caja adquisiciones
  const capApSocios= caps;                                               // capital aportado socios año a año
  const capIniSoc  = [100000, 0, 0, 0, 0];                              // aportación inicial solo año 1
  const cajaDisp   = fcfOp.map((f,i) => f + invAAFF[i] + capApSocios[i] + capIniSoc[i] + totCuota[i]);
  // cajaDisp = caja disponible ANTES de pagar cuota (FCF + inv + cap + ini)
  // Nota: cajaDisp ya incluye la cuota en el FCF, así que reconstruimos:
  // caja disponible antes = FCFop - inv_aaff + cap_socios + cap_ini
  const cajaAntes  = fcfOp.map((f,i) => f - invAAFF[i] + capApSocios[i] + capIniSoc[i]);
  // Wait — FCF operativo HoldCo from M is already net of everything in compute()
  // Let's use the Excel exact values from the sheet structure:
  // Caja disponible = FCFop + |inv_aaff| + cap_socios + cap_ini  (all positives)
  const cajaDantes = fcfOp.map((f,i) => f + Math.abs(M.INV_Y_dyn[i]) - M.INV_Y_dyn[i] - Math.abs(M.INV_Y_dyn[i]) + capApSocios[i] + capIniSoc[i]);
  // Simpler: reconstruct from cajaY
  // cajaY[i] = cajaY[i-1] + fcf[i] - invAdq[i] + capS[i] - devK[i]
  // caja disponible antes de cuota = cajaY[i-1] + fcf[i] - invAdq[i] + capS[i]  (devK = cuota amort)
  const cajaDisponible = fcfOp.map((f,i) => {
    const prevCaja = i===0 ? 100000 : M.cajaY[i-1];
    return prevCaja + f - M.invAdqScaled[i] + capApSocios[i];
  });
  const fcfNeto    = fcfOp.map((f,i) => f - totCuota[i]);
  // Caja acumulada fin de año (from M)
  const cajaAcum   = M.cajaY;

  let resH='';

  // A. APORTACIONES
  resH+=`<tr class="rsec"><td colspan="8">A. APORTACIONES DE SOCIOS</td></tr>`;
  resH+=`<tr class="rhl"><td>Capital inyectado (año)</td>${caps.map(v=>`<td>${fm(v)}</td>`).join('')}<td>${fm(totalCap)}</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;
  resH+=`<tr><td>Capital acumulado inyectado</td>${capAcum.map(v=>`<td>${fm(v)}</td>`).join('')}<td>—</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;

  // B. SERVICIO DE LA DEUDA
  resH+=`<tr class="rsec"><td colspan="8">B. SERVICIO DE LA DEUDA</td></tr>`;
  resH+=`<tr class="rhl"><td>Cuota total a pagar (K + I)</td>${totCuota.map(v=>`<td>${fm(v)}</td>`).join('')}<td>${fm(totCuota.reduce((a,b)=>a+b,0))}</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;
  resH+=`<tr><td>  ↳ Amortización capital</td>${totAmort.map(v=>`<td>${fm(v)}</td>`).join('')}<td>${fm(totAmort.reduce((a,b)=>a+b,0))}</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;
  resH+=`<tr><td>  ↳ Intereses pagados</td>${totInter.map(v=>`<td>${fm(v)}</td>`).join('')}<td>${fm(totInter.reduce((a,b)=>a+b,0))}</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;
  // Capital amortizado acumulado — fila destacada en azul
  resH+=`<tr style="background:rgba(126,149,176,0.13)"><td style="color:var(--blue);font-weight:700">Capital amortizado acumulado</td>${amortAcum.map(v=>`<td style="color:var(--blue);font-weight:700">${fm(v)}</td>`).join('')}<td style="color:var(--blue);font-weight:700">${fm(amortAcum[4])}</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;

  // C. POSICIÓN DEUDA
  resH+=`<tr class="rsec"><td colspan="8">C. POSICIÓN DEUDA</td></tr>`;
  resH+=`<tr class="rhl"><td>Capital pendiente (fin año)</td>${capPend.map(v=>`<td>${fm(v)}</td>`).join('')}<td>—</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;
  resH+=`<tr><td>% Capital devuelto (acum.)</td>${pctDevuelto.map(v=>`<td>${pc(v)}</td>`).join('')}<td>—</td><td style="font-size:10px;color:var(--muted)"></td></tr>`;

  // D. COBERTURA DE CAJA — cuadro completo como Excel
  resH+=`<tr class="rsec"><td colspan="8">D. COBERTURA DE CAJA PARA PAGO DE CUOTA A SOCIOS</td></tr>`;
  resH+=`<tr><td>FCF operativo HoldCo (€)</td>${fcfOp.map(v=>`<td class="${v>=0?'pos':'neg'}">${fm(v)}</td>`).join('')}<td>—</td><td style="font-size:10px;color:var(--muted)">Beneficio neto + amortizaciones − CAPEX − variación NOF</td></tr>`;
  resH+=`<tr><td>− Inversión en AAFF (€)</td>${M.INV_Y_dyn.map(v=>`<td class="neg">${fm(-v)}</td>`).join('')}<td class="neg">${fm(-M.INV_Y_dyn.reduce((a,b)=>a+b,0))}</td><td style="font-size:10px;color:var(--muted)">Salida de caja por compras de AAFF del período</td></tr>`;
  resH+=`<tr><td>+ Capital aportado por socios (€)</td>${caps.map(v=>`<td class="pos">${fm(v)}</td>`).join('')}<td class="pos">${fm(totalCap)}</td><td style="font-size:10px;color:var(--muted)">Incluye la parte para cubrir devolución cuando el FCF no llega</td></tr>`;
  resH+=`<tr><td>+ Aportación inicial socios (€)</td>${capIniSoc.map(v=>`<td>${v>0?fm(v):'—'}</td>`).join('')}<td>—</td><td style="font-size:10px;color:var(--muted)">Solo año 1 · colchón de apertura</td></tr>`;
  resH+=`<tr class="rhl" style="background:rgba(94,165,122,0.12)"><td style="color:var(--green);font-weight:700">Caja disponible antes de pagar cuota</td>${cajaDisponible.map(v=>`<td style="color:var(--green);font-weight:700">${fm(v)}</td>`).join('')}<td>—</td><td style="font-size:10px;color:var(--muted)">Suma de los cuatro bloques anteriores</td></tr>`;
  resH+=`<tr><td style="color:var(--neg)">− Cuota total a pagar a socios (K + I)</td>${totCuota.map(v=>`<td class="neg">${fm(-v)}</td>`).join('')}<td class="neg">${fm(-totCuota.reduce((a,b)=>a+b,0))}</td><td style="font-size:10px;color:var(--muted)">Total cuotas de todos los tramos activos ese año</td></tr>`;
  // FCF neto = caja disponible antes de cuota − cuota (matches Excel row 67)
  const fcfNetoCaja = cajaDisponible.map((c,i) => c - totCuota[i]);
  resH+=`<tr><td>FCF neto del período tras pagar cuota (€)</td>${fcfNetoCaja.map(v=>`<td class="${v>=0?'pos':'neg'}">${fm(v)}</td>`).join('')}<td>—</td><td style="font-size:10px;color:var(--muted)">Negativo en años 1–3: absorbido por el colchón de apertura</td></tr>`;
  resH+=`<tr class="rtot" style="background:rgba(28,28,30,0.06)"><td style="font-weight:800">🏦 Caja acumulada fin de año (€)</td>${cajaAcum.map(v=>`<td style="color:var(--green);font-weight:800">${fm(v)}</td>`).join('')}<td style="color:var(--green);font-weight:800">${fm(cajaAcum[4])}</td><td style="font-size:10px;color:var(--muted)">Saldo en cuenta tras pagar cuota · positivo todos los años</td></tr>`;

  document.getElementById('tPrestResumen').innerHTML=resH;

  // Tablas por tramo
  let tramosH='';
  const tramoColors=[CO,BL,AM,GR,DK];
  tramos.forEach((tr,t)=>{
    const color=tramoColors[t];
    tramosH+=`
    <div style="margin-bottom:12px">
      <div class="shd" style="margin-bottom:6px">
        <span style="width:10px;height:10px;border-radius:50%;background:${color};display:inline-block;margin-right:6px"></span>
        <span class="stit" style="font-size:12px">${tr.label}</span>
        <div class="slin"></div>
        <span class="sbdg">Capital: ${fm(tr.cap)} · 1er pago: Año ${t+2}</span>
      </div>
      <div class="tw"><table>
        <thead><tr><th>Concepto</th><th>Año 1 · 2025</th><th>Año 2 · 2026</th><th>Año 3 · 2027</th><th>Año 4 · 2028</th><th>Año 5 · 2029</th></tr></thead>
        <tbody>
          <tr class="rhl"><td>Cuota anual (capital + intereses)</td>${tr.cuota.map(v=>`<td>${v>0?fm(v):'—'}</td>`).join('')}</tr>
          <tr><td>  ↳ Amortización capital</td>${tr.amort.map(v=>`<td>${v>0?fm(v):'—'}</td>`).join('')}</tr>
          <tr><td>  ↳ Intereses</td>${tr.inter.map(v=>`<td>${v>0?fm(v):'—'}</td>`).join('')}</tr>
          <tr class="rtot"><td>Capital pendiente (fin año)</td>${tr.pendFin.map((v,i)=>i>=t?`<td>${fm(v)}</td>`:'<td>—</td>').join('')}</tr>
        </tbody>
      </table></div>
    </div>`;
  });
  document.getElementById('tPrestTramos').innerHTML=tramosH;

  // Charts
  rc2('cPrestCap',{type:'bar',data:{labels:YR,datasets:[
    {label:'Capital inyectado acum.',data:capAcum,backgroundColor:BL+'77',stack:'a'},
    {label:'Capital pendiente',data:capPend,backgroundColor:CO+'88',stack:'b'},
  ]},options:{...gO,plugins:{...gO.plugins},scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});

  rc2('cPrestCuota',{type:'bar',data:{labels:YR,datasets:[
    {label:'Amortización capital',data:totAmort,backgroundColor:BL+'99',stack:'a'},
    {label:'Intereses',data:totInter,backgroundColor:AM+'99',stack:'a'},
  ]},options:{...gO,scales:{x:{...gO.scales.x,stacked:true},y:{...gO.scales.y,stacked:true,ticks:{font:{size:10},callback:v=>fm(v)}}}}});

  rc2('cPrestCober',{type:'bar',data:{labels:YR,datasets:[
    {label:'FCF operativo HoldCo',data:fcfOp,backgroundColor:GR+'99',order:2},
    {label:'Cuota total socios',data:totCuota.map(v=>-v),backgroundColor:CO+'77',order:2},
    {label:'FCF neto tras cuota',data:fcfNeto,type:'line',borderColor:DK,tension:.4,pointRadius:4,fill:false,order:1},
    {label:'Caja acumulada',data:cajaAcum,type:'line',borderColor:BL,tension:.4,pointRadius:4,fill:false,order:1,borderDash:[4,3]},
  ]},options:{...gO,scales:{x:gO.scales.x,y:{...gO.scales.y,ticks:{font:{size:10},callback:v=>fm(v)}}}}});
}

// ════════════ PARAMS ════════════
const LBLS={
  ccpp:v=>Math.round(v), fact:v=>Math.round(v).toLocaleString('es-ES'),
  mult:v=>v.toFixed(2)+'×', stake:v=>Math.round(v*100)+'%', gcr:v=>(v*100).toFixed(1)+'%', viv:v=>Math.round(v), gps:v=>(v*100).toFixed(1)+'%',
  wacc:v=>(v*100).toFixed(1)+'%', g:v=>(v*100).toFixed(1)+'%',
  meb:v=>v.toFixed(1)+'×', mrev:v=>v.toFixed(1)+'×', tax:v=>Math.round(v*100)+'%',
  p1:v=>Math.round(v*100)+'%',p2:v=>Math.round(v*100)+'%',p3:v=>Math.round(v*100)+'%',
  p4:v=>Math.round(v*100)+'%',p5:v=>Math.round(v*100)+'%',
  og1:v=>Math.round(v*100)+'%',og2:v=>Math.round(v*100)+'%',og3:v=>Math.round(v*100)+'%',
  og4:v=>Math.round(v*100)+'%',og5:v=>Math.round(v*100)+'%',
  am:v=>(v*100).toFixed(2)+'%', amh:v=>(v*100).toFixed(2)+'%',
  cx:v=>(v*100).toFixed(2)+'%', nof:v=>(v*100).toFixed(1)+'%',
  hp1:v=>Math.round(v/1000)+'k',hp2:v=>Math.round(v/1000)+'k',hp3:v=>Math.round(v/1000)+'k',
  hp4:v=>Math.round(v/1000)+'k',hp5:v=>Math.round(v/1000)+'k',
  tecno:v=>Math.round(v/1000)+'k',
  as1:v=>Math.round(v/1000)+'k',as2:v=>Math.round(v/1000)+'k',as3:v=>Math.round(v/1000)+'k',
  as4:v=>Math.round(v/1000)+'k',as5:v=>Math.round(v/1000)+'k',
  of1:v=>Math.round(v/1000)+'k',of2:v=>Math.round(v/1000)+'k',
};
function syncPriceInputs(idx, val){
  // sync sidebar ↔ CP page inputs
  const ids = ['sb_pi','inp_pi'];
  ids.forEach(pfx=>{ const el=document.getElementById(pfx+idx); if(el && el!==event.target) el.value=val; });
}
function syncAllPriceInputs(){
  for(let i=0;i<4;i++){
    const v=(P.priceInc[i]*100).toFixed(1);
    const sb=document.getElementById('sb_pi'+i); if(sb) sb.value=v;
    const cp=document.getElementById('inp_pi'+i); if(cp) cp.value=v;
  }
}
function upd(k,v){
  P[k]=v; ns('v_'+k,LBLS[k]?LBLS[k](v):v);
  const s=document.getElementById('s_'+k);
  if(s){const pp=((v-parseFloat(s.min))/(parseFloat(s.max)-parseFloat(s.min)))*100;s.style.setProperty('--pct',pp+'%');}
  updateUI(); syncDrawer();
}
function updSched(idx, val){
  AAFF_SCHED[idx] = val;
  // Update display value
  ns('v_as'+(idx+1)+'a', val);
  // Update total counter
  const tot = AAFF_SCHED.reduce((a,b)=>a+b,0);
  ns('v_aafftot', tot);
  // Update slider fill
  const s = document.getElementById('s_as'+(idx+1)+'a');
  if(s){ const pp=((val-1)/(40-1))*100; s.style.setProperty('--pct',pp+'%'); }
  updateUI(); syncDrawer();
}
const BASE_AAFF_SCHED = [17,17,15,15,18,18,20,20,16,16];
function syncSl(){
  Object.keys(LBLS).forEach(k=>{
    const s=document.getElementById('s_'+k); if(!s)return;
    const v=P[k]; s.value=v;
    const pp=((v-parseFloat(s.min))/(parseFloat(s.max)-parseFloat(s.min)))*100;
    s.style.setProperty('--pct',pp+'%'); ns('v_'+k,LBLS[k]?LBLS[k](v):v);
  });
  // Sync acquisition schedule sliders
  BASE_AAFF_SCHED.forEach((val,idx)=>{
    const s=document.getElementById('s_as'+(idx+1)+'a'); if(!s)return;
    s.value=val; const pp=((val-1)/(40-1))*100; s.style.setProperty('--pct',pp+'%');
    ns('v_as'+(idx+1)+'a', val);
  });
  ns('v_aafftot', BASE_AAFF_SCHED.reduce((a,b)=>a+b,0));
  syncAllPriceInputs();
}
function resetAll(){
  P=JSON.parse(JSON.stringify(BASE_P));
  BASE_AAFF_SCHED.forEach((v,i)=>{ AAFF_SCHED[i]=v; });
  syncSl();updateUI();syncDrawer();
}
function showPage(id,btn){
  document.getElementById('inmensia-root').querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('inmensia-root').querySelectorAll('.nt').forEach(t=>t.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  if(btn)btn.classList.add('active');
  // Mostrar/ocultar KPI bar de Community
  const cpBar = document.getElementById('cp-kpi-bar');
  if(cpBar){ cpBar.style.display = (id==='community') ? 'block' : 'none'; }
  document.getElementById('inmensia-root').classList.toggle('cp-active', id==='community');
}
function tSb(el){el.classList.toggle('open');el.nextElementSibling.classList.toggle('open');}
document.getElementById('logo').src='data:image/png;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCA+gD6ADASIAAhEBAxEB/8QAHAABAQEBAAMBAQAAAAAAAAAAAAgHBgMEBQEC/8QAVBABAAECAgUHBgcNBwMCBgMAAAECAwQFBggRN7IHEiExQXN0E1FhcYGxFCKDhJGhsxUWFyMyQlJVYoKUwdEzVnKSosLSJENTRPAlJ1Rjo+E0k8P/xAAbAQEAAwEBAQEAAAAAAAAAAAAABQYHBAMBAv/EAEERAQABAgIFCQUGBQQCAwEAAAABAgMEBQYRMzVxEiExQVFygbHBYYKRodETFCIyUrIVQlPh8CNikqIWQyQl4vH/2gAMAwEAAhEDEQA/AIyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//2Q==';
// ════════ MOBILE DRAWER ════════
function syncDrawer(){
  const body = document.getElementById('drawerBody');
  if(!body || !body.hasChildNodes()) return;
  body.querySelectorAll('input[type=range]').forEach(inp=>{
    const orig = document.getElementById(inp.id);
    if(orig && inp!==orig){
      inp.value=orig.value;
      inp.style.setProperty('--pct',orig.style.getPropertyValue('--pct'));
    }
  });
  body.querySelectorAll('[id^="v_"]').forEach(el=>{
    const orig=document.getElementById(el.id);
    if(orig && el!==orig) el.textContent=orig.textContent;
  });
}
function openDrawer(){
  const body=document.getElementById('drawerBody');
  if(!body.hasChildNodes()){
    const sb=document.querySelector('.sb');
    body.innerHTML=sb.innerHTML;
    body.querySelectorAll('input[type=range]').forEach(inp=>{
      const orig=document.getElementById(inp.id);
      if(orig){
        inp.value=orig.value;
        inp.style.setProperty('--pct',orig.style.getPropertyValue('--pct'));
        inp.oninput=function(){
          if(orig){orig.value=this.value;orig.dispatchEvent(new Event('input'));}
        };
      }
    });
    body.querySelectorAll('input[type=number]').forEach(inp=>{
      const orig=document.getElementById(inp.id);
      if(orig){
        inp.value=orig.value;
        inp.onchange=function(){
          if(orig){orig.value=this.value;orig.dispatchEvent(new Event('change'));}
        };
      }
    });
    body.querySelectorAll('.sbh').forEach(h=>{ h.onclick=function(){tSb(this);}; });
  }
  syncDrawer();
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeDrawer(){
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawerOverlay').classList.remove('open');
  document.body.style.overflow='';
}
document.getElementById('logo').src='data:image/png;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADb/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCA+gD6ADASIAAhEBAxEB/8QAHAABAQEBAAMBAQAAAAAAAAAAAAgHBgMEBQEC/8QAVBABAAECAgUHBgcNBwMCBgMAAAECAwQFBggRN7IHEiExQXN0E1FhcYGxFCKDhJGhsxUWFyMyQlJVYoKUwdEzVnKSosLSJENTRPAlJ1Rjo+E0k8P/xAAbAQEAAwEBAQEAAAAAAAAAAAAABQYHBAMBAv/EAEERAQABAgIFCQUGBQQCAwEAAAABAgMEBQYRMzVxEiExQVFygbHBYYKRodETFCIyUrIVQlPh8CNikqIWQyQl4vH/2gAMAwEAAhEDEQA/AIyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//2Q==';
// Sync logo en panel móvil
const _logo2=document.getElementById('logo2');
if(_logo2) _logo2.src=document.getElementById('logo').src;
syncSl(); updateUI();

// ── MOBILE: ajustar padding-top del .app para quedar debajo del header fijo ──
function fixMobileOffset(){
  if(window.innerWidth>860){
    document.documentElement.style.removeProperty('--mob-offset');
    return;
  }
  const navrow=document.querySelector('.navrow');
  const mobKpi=document.querySelector('.mob-kpi');
  if(!navrow||!mobKpi) return;
  const offset=navrow.offsetHeight+mobKpi.offsetHeight;
  document.documentElement.style.setProperty('--mob-offset',offset+'px');
}
// Copiar logo al panel móvil
(function(){const l2=document.getElementById('logo2'),l=document.getElementById('logo');if(l2&&l)l2.src=l.src||'';})();
fixMobileOffset();
window.addEventListener('resize',fixMobileOffset);
// Re-check después de render por si la altura del mob-kpi cambia
setTimeout(fixMobileOffset,150);
