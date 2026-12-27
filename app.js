const appBuild = "mit-66-3dfecc712502";
if (/Android/i.test(navigator.userAgent)) {
  const root = document.documentElement;
  root.classList.add("android");
  const installed = matchMedia("(display-mode: standalone)");
  // Algunos Android instalados dibujan detrás de las dos barras sin reportar insets.
  function fitSystemBars() {
    root.classList.remove("system-overlay");
    if (!installed.matches || innerWidth > 780 || innerWidth >= innerHeight ||
        Math.abs(screen.height - innerHeight) > 2) return;
    const css = getComputedStyle(root);
    if (parseFloat(css.getPropertyValue("--top-inset")) === 0 &&
        parseFloat(css.getPropertyValue("--bottom-inset")) === 0)
      root.classList.add("system-overlay");
  }
  fitSystemBars();
  addEventListener("resize", fitSystemBars);
  installed.addEventListener("change", fitSystemBars);
}
const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  uid = () => crypto.randomUUID();
const esc = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const date = (n = 0, base = new Date()) => {
  let d = new Date(base);
  d.setDate(d.getDate() + n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
const fmt = (d, options = { day: "numeric", month: "short" }) =>
  new Date(d + "T12:00")
    .toLocaleDateString("es-AR", options)
    .replaceAll(".", "");
const metrics = [
  "Press de banca",
  "Sentadilla",
  "Peso muerto",
  "Peso corporal",
];
const objectives = {
  "Aumentar de peso": ["Peso corporal", 1],
  "Bajar de peso": ["Peso corporal", -1],
  "Mejorar la resistencia": ["Actividad continua", 1],
  "Aumentar la fuerza": ["Press de banca", 1],
  "Reducir cintura": ["Cintura", -1],
  "Reducir grasa corporal": ["Grasa corporal", -1],
  "Ganar masa muscular": ["Masa muscular", 1],
};
const units = {
  "Actividad continua": "min",
  "Grasa corporal": "%",
  Cintura: "cm",
  Cadera: "cm",
  Pecho: "cm",
  Brazo: "cm",
  Muslo: "cm",
  "Masa muscular": "kg",
};
const unit = (m) => units[m] || "kg";
const pretty = (v) =>
  Number(v).toLocaleString("es-AR", { maximumFractionDigits: 2 });
function goalPanel(lifts) {
  if (!person || state.admin || (state.coach && !managing())) return "";
  const data = person.profile;
  const goal = objectives[data?.goal];
  const edit = btn(
    "profile",
    managing() ? "Ficha del alumno" : "Mi ficha",
    "clipboard-list",
    "link",
  );
  if (!Array.isArray(goal))
    return `<div class="goal head"><strong>Objetivo pendiente</strong>${edit}</div>`;
  const [indicator, sign] = goal;
  const results = evolutionLogs(indicator, lifts)
    .filter((l) => l.date >= data.since)
    .sort((a, b) => a.date.localeCompare(b.date));
  const original =
    data.created === data.since
      ? data[
          Object.keys(measureNames).find((k) => measureNames[k] === indicator)
        ]
      : null;
  const start = Number(original) || results[0]?.value,
    now = results.at(-1)?.value;
  const amount = (v) => pretty(v) + " " + unit(indicator);
  const change = (now - start) * sign;
  let info =
    results.length < 2 && (!results.length || !change)
      ? results.length
        ? "Registrá otra medición en una fecha diferente para comparar."
        : "Registrá la primera medición para ver tu avance."
      : change === 0
        ? "Sin cambios desde el inicio."
        : amount(Math.abs(change)) +
          (change > 0 ? " de avance" : " en sentido contrario al objetivo");
  const remaining = (data.target - start) * sign;
  let bar = "";
  if (data.target && results.length) {
    if ((data.target - now) * sign <= 0) info = "Meta alcanzada";
    if (remaining > 0) {
      const pct = Math.floor(
        Math.min(100, Math.max(0, (change / remaining) * 100)),
      );
      bar = `<progress max="100" value="${pct}" aria-label="Avance hacia la meta"></progress><small>${pct}% del recorrido hasta la meta</small>`;
    }
  }
  return `<div class="goal"><div class="head"><strong>${esc(data.goal)}</strong>${edit}</div>
 <div class="goalValues"><div>Inicio<b>${start ? amount(start) : "—"}</b></div><div>Actual<b>${now ? amount(now) : "—"}</b></div>${data.target ? `<div>Meta<b>${amount(data.target)}</b></div>` : ""}</div>
 ${bar}<p>${info}</p>
 ${indicator === "Actividad continua" ? "<small>Compará la misma actividad a un ritmo similar.</small>" : ""}
 ${btn("goalMetric", indicator, "chart-no-axes-combined", "soft")}</div>`;
}
metrics.push(...Object.keys(units));
function example() {
  const moves = [
    "Sentadilla con barra",
    "Press de banca",
    "Remo con barra",
    "Peso muerto rumano",
    "Press militar",
    "Plancha abdominal",
  ];
  const data = {
    coach: false,
    people: ["Franco Díaz", "Sofía Ruiz"].map((name, i) => ({
      name,
      id: "p" + i,
      plans: ["Fuerza total", "Tren superior", "Tren inferior"].map(
        (title, j) => ({
          title,
          id: uid(),
          minutes: 60 - j * 5,
          items: moves.slice(j).map((name, k) => ({
            name,
            sets: 3,
            reps: name.includes("Plancha") ? "40 s" : `${8 + k} reps`,
          })),
        }),
      ),
      done: [],
      read: [],
      logs: metrics.slice(0, 4).flatMap((metric, j) =>
        [50, 55, 53, 60, 62.5, 60, 67.5, 70].map((v, k) => ({
          metric,
          date: date(4 * k - 28),
          value: j === 3 ? 82 - k / 2 : v + j * 20 - i * 10,
        })),
      ),
    })),
    classes: Array.from({ length: 7 }, (_, i) =>
      ["Funcional", "Musculación", "Spinning"].map((title, j) => ({
        title,
        id: uid(),
        date: date(i),
        weekly: true,
        time: ["08:00", "17:30", "20:00"][j],
        room: `Sala ${j + 1}`,
        limit: 12,
        users: [],
      })),
    ).flat(),
    news: [
      {
        id: uid(),
        title: "Nuevo horario los sábados",
        body: "A partir de esta semana abrimos de 8 a 14 h.",
        date: date(),
        expiresAt: Date.now()+86400000,
      },
      {
        id: uid(),
        title: "Desafío de fuerza",
        body: "Inscribite en recepción para participar del próximo desafío.",
        date: date(),
        expiresAt: Date.now()+72000000,
      },
    ],
  };
  const sofia = data.people[1];
  sofia.profile = {
    sex: "Femenino",
    goal: "Aumentar la fuerza",
    age: 29,
    height: 165,
    weight: 68.5,
    created: date(-28),
    since: date(-28),
    bench: 40,
    target: 70,
  };
  sofia.workouts = {};
  const items = sofia.plans[0].items.slice(0, 2);
  [40, 43, 47, 50, 52.5, 50, 55, 60].forEach((kg, i) => {
    const token = "demo-fuerza" + date(4 * i - 28);
    sofia.done.push(token);
    sofia.workouts[token] = {
      title: "Fuerza",
      items,
      rows: [
        [
          [8, kg - 5],
          [8, kg],
          [7, kg],
        ],
        [
          [9, kg - 10],
          [9, kg - 5],
          [8, kg - 5],
        ],
      ],
    };
  });
  return data;
}
const publicDemo = document.documentElement.hasAttribute("data-demo");
const cloud = document.querySelector('meta[name="mit-supabase"]');
const sessionKey = cloud ? "mit:" + cloud.content : "keyMIT";
let key = publicDemo ? "" : localStorage.getItem(sessionKey) || "",
  demo = JSON.parse(localStorage.demoMIT || "null") || example(),
  state = demo,
  person,
  selected,
  page = key && location.hash === "#avisos" ? 4 : 0,
  day = fees.today(),
  metric = metrics[0],
  planIndex = 0;
demo.hours ??= [
  ...Array.from({ length: 5 }, () => ["07:00", "22:00"]),
  ["08:00", "14:00"],
  [],
];
demo.personal ??= {
  id: "demo-coach",
  name: "Entrenador",
  plans: [],
  logs: [],
  done: [],
  read: [],
};
let evolutionStudent = null;
let studentPanel = !key && !!demo.coach;
const managing = () =>
  state.admin || (state.coach && (!state.personal || (page === 2 ? !!evolutionStudent : page !== 0 && studentPanel)));
const icon = (name) => `<i data-lucide="${name}"></i>`;
const btn = (act, label, ic = "", cls = "") =>
  `<button type="button" class="${cls}" data-act="${act}">${ic ? icon(ic) : ""}${label}</button>`;
const small = (act, ic, label) =>
  `<button type="button" data-act="${act}" aria-label="${label}" title="${label}">${icon(ic)}</button>`;
const tabs = ["Inicio", "Planes", "Evolución", "Horarios", "Avisos", "Récords"],
  icons = [
    "layout-dashboard",
    "dumbbell",
    "chart-no-axes-combined",
    "calendar-days",
    "megaphone",
    "trophy",
  ];
const empty = (t) => `<p class="empty">${t}</p>`;
const head = (name, i, link) =>
  `<div class="head"><h2>${icon(icons[i])}${name}</h2>${link ? btn("go:" + i, link, "arrow-up-right", "link") : ""}</div>`;
function toast(t) {
  const el = $("body > [role=status]");
  el.textContent = t;
  clearTimeout(el.timer);
  el.timer = setTimeout(() => (el.textContent = ""), 3900);
}
let syncing = false,
  networkIssue = false;
// Nunca usar la copia de entrenamiento como respuesta de sincronización:
// no contiene claves, fichas, datos de cobro ni el panel de alumnos.
const trainingKey = sessionKey + ":plans:v1";
const queuePrefix = sessionKey + ":outbox:";
const ownerOf = data => data.admin ? null : data.coach ? data.personal : data.people?.[0];
const currentSession = auth => !!auth && key === auth && localStorage.getItem(sessionKey) === auth;
let cachedSource, storageWarning = false;
function cacheTraining() {
  if (!currentSession(key) || state === demo || state.localTraining || cachedSource === state) return;
  const owner = ownerOf(state);
  if (!owner?.plans || owner.plans.some(p=>!p.items)) {
    localStorage.removeItem(trainingKey);
    return;
  }
  const {id,plans,membership} = owner;
  const saved = {coach:state.coach, saved:fees.today(), owner:{
    id, plans, membership:membership ? {kind:membership.kind || "paused"} : null,
    profile:{sex:owner.profile?.sex}, done:owner.done.filter(x=>x.endsWith(fees.today()))
  }};
  try {
    localStorage.setItem(trainingKey,JSON.stringify(saved));
    cachedSource=state;
    storageWarning=false;
  } catch {
    localStorage.removeItem(trainingKey);
    storageWarning=true;
  }
}
function clearTraining(keepPending=false) {
  localStorage.removeItem(trainingKey);
  cachedSource=null;
  if (!keepPending && state!==demo) for(const q of pending()) localStorage.removeItem(queueKey(q.id,q.plan.id,q.day));
}
function restoreTraining() {
  if (!currentSession(key)) return false;
  let stored;
  try { stored=JSON.parse(localStorage.getItem(trainingKey)); } catch { return false; }
  if (!stored?.owner?.id || !Array.isArray(stored.owner.plans)) return false;
  const {coach,owner,saved}=stored;
  state={localTraining:true, rev:-1, saved, coach, personal:coach?owner:null,
    people:coach?[]:[owner], classes:[], news:[]};
  studentPanel=false;
  page=1;
  render();
  return true;
}
const queueKey=(id,pid,day)=>queuePrefix+id+":"+pid+":"+day;
function pending(owner=state===demo ? null : ownerOf(state)) {
  if (!owner || !key) return [];
  return Object.keys(localStorage).filter(k=>k.startsWith(queuePrefix+owner.id+":")).map(k=>{
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
  }).filter(x=>x?.id===owner.id).sort((a,b)=>a.day.localeCompare(b.day));
}
function rememberWorkout(owner,plan,day,time,rows) {
  if (!currentSession(key) || owner.id!==ownerOf(state)?.id) throw Error("Cambió la sesión.");
  const name=queueKey(owner.id,plan.id,day);
  const old=JSON.parse(localStorage.getItem(name));
  if (old?.rows) {
    if (rows) throw Error("Esta rutina ya está pendiente de sincronización.");
    return;
  }
  const record={id:owner.id,plan,day,time:old?.time || time,rows,coach:!!state.coach};
  try { localStorage.setItem(name,JSON.stringify(record)); }
  catch { throw Error("No hay espacio para guardar. Mantené la rutina abierta y volvé a intentar con conexión."); }
}
function showPending(q) {
  const items=pilot.sessionItems(q.plan,q.day);
  popup(q.plan.title,`<p>${when(q.day)} · ${esc(q.time)} · Guardado en este celular</p>`+
    (q.error ? `<p class="error">${esc(q.error)}</p>` : "")+
    (q.rows ? items.map((m,i)=>`<p><b>${esc(m.name)}</b><br>${q.rows[i].map(([n,kg])=>esc(n??"—")+" "+doseUnit(m)+(kg==null?"":" · "+esc(kg)+" kg")).join("<br>")}</p>`).join("") : "<p>Asistencia pendiente</p>")+
    '<p>MIT volverá a intentar la sincronización cuando haya conexión. Si el plan cambió, consultá al entrenador.</p>'+
    btn("close","Cerrar","","soft")+(q.error ? btn("dropPending:"+q.plan.id+":"+q.day,"Descartar copia local","trash-2","link") : ""));
}
function pendingPanel() {
  const jobs=pending();
  if (!jobs.length && !storageWarning) return "";
  return '<section class="offlineQueue"><strong>'+(storageWarning?"No hay espacio para descargar los planes.":"Pendiente de sincronización")+'</strong>'+
    jobs.map(q=>`<div class="row"><span class="grow">${esc(q.plan.title)}<small>${when(q.day)} · ${q.rows?"Rutina completa":"Asistencia"}</small>${q.error?`<small>${esc(q.error)}</small>`:""}</span>${btn("pending:"+q.plan.id+":"+q.day,"Ver","eye","soft")}</div>`).join("")+
    (jobs.length?btn("retry","Sincronizar","refresh-cw","link"):"")+'</section>';
}
function renderTraining() {
  person=ownerOf(state);
  const today=fees.today(), jobs=pending(person);
  $("#root").innerHTML=`<main class="offlineTraining">
    <div class="welcome"><img src="mit-blue.svg" alt="MIT" width="76"><b>Modo sin conexión</b></div>
    <h1>Mis planes</h1><p>Guardados el ${when(state.saved)}. Al recuperar señal, abrí MIT para sincronizar.</p>
    ${pendingPanel()}<section>${person.plans.map(plan=>{
      const waiting=jobs.some(q=>q.rows && q.day===today && q.plan.id===plan.id);
      const done=person.done.includes(plan.id+today);
      const read=consultation() || pilot.expired(plan,today);
      return `<div class="row"><div class="grow"><strong>${esc(plan.title)}</strong>
        <small>${weekLabel(plan)} · ${plan.minutes} min</small>${planDeadline(plan)}</div>
        ${btn("work:"+plan.id,waiting?"Guardada":done?"Completada":read?"Ver rutina":"Empezar",read||waiting||done?"eye":"play","primary")}</div>`;
    }).join("")||empty("No tenés planes descargados.")}</section>
    <p>Para consultar turnos, avisos y cuotas o hacer cambios, conectate a internet.</p>
    <footer>${btn("retry","Reconectar","refresh-cw","soft")}${btn("logout","Cerrar sesión","log-out","link")}</footer></main>`;
  lucide.createIcons();
}
function samePrescription(a,b) {
  return !!b && a.valid_from===b.valid_from && a.assigned===b.assigned &&
    JSON.stringify(a.items)===JSON.stringify(b.items);
}
async function sendPending(latest,auth) {
  const jobs=pending(ownerOf(latest));
  let sent=0;
  for(const q of jobs) {
    const name=queueKey(q.id,q.plan.id,q.day);
    const original=localStorage.getItem(name);
    if (!currentSession(auth) || !original || JSON.stringify(q)!==original) continue;
    const owner=ownerOf(latest);
    if (owner?.id!==q.id || !!latest.coach!==q.coach) continue;
    const data=[q.plan.id,q.day];
    try {
      const plan=owner.plans.find(p=>p.id===q.plan.id);
      if (!samePrescription(q.plan,plan) || pilot.expired(plan,q.day))
        throw Error("El plan cambió. Conservamos tu registro para que lo revises con el entrenador.");
      if (!q.coach && !owner.attendance?.[q.day]) {
        const mark=await request({action:"start_plan",id:q.id,data,offline:q.time},auth);
        if (!mark?.time) throw Error("No se pudo confirmar la asistencia.");
        latest=await request({sync:1},auth);
      }
      if (q.rows) {
        if (!currentSession(auth)) break;
        if (!samePrescription(q.plan,ownerOf(latest)?.plans.find(p=>p.id===q.plan.id)))
          throw Error("El plan cambió. Consultá al entrenador.");
        latest=await request({action:"workout",id:q.id,data:[...data,q.rows],offline:q.time,rev:latest.rev},auth);
      }
      if (currentSession(auth) && localStorage.getItem(name)===original) {
        localStorage.removeItem(name);
        sent++;
      }
    } catch(e) {
      if (!currentSession(auth) || e.network) throw e;
      if (localStorage.getItem(name)===original && !q.error) {
        try { localStorage.setItem(name,JSON.stringify({...q,error:e.message})); } catch {}
      }
    }
  }
  if (sent) toast(pending(ownerOf(latest)).length?"Se sincronizaron algunos registros":"Sincronización completada");
  return latest;
}
function connection(problem) {
  networkIssue = problem;
  const bar = $("#network");
  if (!bar) return;
  bar.hidden = !problem;
  bar.querySelector("span").textContent = problem
    ? navigator.onLine
      ? "No se pudo actualizar. Revisá la conexión."
      : key && localStorage.getItem(trainingKey) ? "Sin conexión · Tus planes están en este celular." : "Sin conexión. Volvé a intentar cuando tengas señal."
    : "";
}
let exploring = publicDemo;
function updateButton() {
  return "serviceWorker" in navigator
    ? btn("checkUpdate", "MIT v" + appBuild.split("-")[1] + " · Buscar actualizaciones", "refresh-cw", "link")
    : "";
}
function welcomeScreen() {
  $("#root").innerHTML = `<div class="gateway">
    <div class="gymPhoto"><img src="mit-white.svg" alt="MIT Entrenamiento y Salud"></div>
    <div class="accessBox">
      <div class="accessBody">
        <h1>Ingresá a MIT</h1>
        <p>Accedé a tus planes, turnos y progreso.</p>
        ${btn("phone","Ingresar con celular","smartphone","primary")}
        ${btn("signup","Registrarme","user-plus","outline")}
        ${cloud ? "" : btn("login","Acceso con clave de MIT","key-round","soft")}
        <div class="accessLinks">${btn("explore","Ver demo","play","link")}${btn("installHelp","Instalar MIT","download","link")}</div>
        ${btn("privacyInfo","Privacidad y datos","shield","link")}
        ${updateButton()}
      </div>
    </div>
  </div>`;
  lucide.createIcons();
}
function loading() {
  if (!networkIssue) {
    $("#root").innerHTML = '<div class="splash" role="status"><img src="mit-white.svg" alt="MIT Entrenamiento y Salud"><span></span>Comprobando tu sesión…</div>';
    return;
  }
  $("#root").innerHTML =
    `<main class="entry"><section><img src="mit-blue.svg" alt="MIT Entrenamiento y Salud"><h2>${networkIssue ? "No pudimos abrir tu cuenta" : "Abriendo tu cuenta…"}</h2><p>${networkIssue ? "Tu sesión sigue guardada en este dispositivo. Volvé a intentar cuando tengas señal." : "Estamos consultando los datos del gimnasio."}</p>${networkIssue ? btn("retry", "Reintentar", "refresh-cw", "primary") : ""}${networkIssue ? btn("logout", "Cerrar sesión", "log-out", "link") : ""}</section></main>`;
  lucide.createIcons();
}
async function exchange(url, options) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const r = await fetch(url, {
      ...options,
      signal: controller.signal,
      cache: "no-store",
      redirect: "error",
    });
    if (r.status >= 500) throw Error();
    const result = await r.json();
    connection(false);
    return { r, result };
  } catch {
    connection(true);
    throw Object.assign(Error("No se pudo confirmar la operación. Revisá la conexión y el estado antes de volver a intentar."),{network:true});
  } finally {
    clearTimeout(timeout);
  }
}
// Sólo se reutilizan datos de la sesión que hizo la consulta.
function applySync(base, { delta, removed, tags, ...fields }) {
  const people = new Map((base?.people || []).map(p => [p.id, p]));
  const known = { ...base?.tags, ...tags };
  for (const id of removed) {
    people.delete(id);
    delete known[id];
  }
  for (const p of delta) {
    const attendance = {};
    for (const [slot, visits] of Object.entries(p.attendance || {})) {
      for (const visit of visits.split(",")) {
        attendance[visit.slice(0, 10)] = {
          time: visit.slice(10,15), offline: visit.endsWith("*"),
          slot: slot === "-" ? null : slot,
        };
      }
    }
    people.set(p.id, { ...p, attendance });
  }
  return { ...base, ...fields, tags: known, people: [...people.values()] };
}
async function request(body = {}, auth = key) {
  if (publicDemo) throw Error("Demo sin conexión al servidor");
  const base = cloud && auth && auth === key && state !== demo && state.stamp ? state : null;
  const probe = base && !body.action && !body.sync;
  const useTags = base && (!body.action || (body.rev != null && body.action !== "training_detail"));
  const payload = probe
    ? { sync: 1, probe: 1, stamp: base.stamp }
    : { ...body, sync: 1, known: useTags ? base.tags : undefined };
  const { r, result } = cloud
    ? await exchange(cloud.content + "/rest/v1/rpc/mit_gym", {
        method: "POST",
        headers: {
          apikey: cloud.dataset.publishable,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ access_key: auth, payload }),
        cache: "no-store",
        redirect: "error",
      })
    : await exchange("./api", {
        method: "POST",
        headers: { Authorization: "Bearer " + auth },
        body: JSON.stringify(body),
      });
  if (auth && (result.error || result.message) === "Clave de acceso inválida") {
    removeAccess(auth);
    if (key === auth) {
      clearTraining(true);
      clearWorkoutDrafts();
      localStorage.removeItem(pushFlag);
      key = "";
      exploring = false;
      metric = metrics[0];
      planIndex = 0;
      state = demo;
      page = 0;
      selected = null;
      studentPanel = false;
      modal.close();
      modal.replaceChildren();
      render();
      toast("Sesión cerrada. Ingresá con la misma cuenta para sincronizar los pendientes.");
    }
    throw Error("Acceso inactivo. Elegí Recuperar acceso.");
  }
  if (cloud && !r.ok)
    throw Error(
      result.code === "P0001"
        ? result.message
        : "No se pudo completar la operación. Revisá los datos y la conexión.",
    );
  if (result.error) throw Error(result.error);
  if (probe && result.same) return base;
  if (probe && result.changed) {
    if (auth !== key) throw Error("La sesión cambió.");
    return request({ sync: 1 }, auth);
  }
  if (Array.isArray(result.delta)) return applySync(useTags ? base : null, result);
  return result;
}
const phoneInput = (phone = "") =>
  field(
    "Número de teléfono",
    "phone",
    phone,
    "tel",
    'autocomplete="tel" placeholder="Ej. +54 9 11 1234 5678"',
  );
function phoneDigits(value) {
  const n = pilot.phone(value);
  if (!/^[1-9]\d{7,14}$/.test(n))
    throw Error(
      "Ingresá el número con código de país y área, sin el 0 inicial.",
    );
  return n;
}
const deviceKey = (n) => sessionKey + ":device:" + n;
function chooseMetric(p) {
  const goal = objectives[p?.profile?.goal];
  metric = Array.isArray(goal) ? goal[0] : metrics[0];
}
function enterSession(token, result) {
  chooseMetric(result.personal || result.people[0]);
  key = token;
  state = result;
  studentPanel = isTrainer();
  focusGroup = "";
  planIndex = 0;
  page = 0;
  selected = null;
  localStorage.setItem(sessionKey, key);
  modal.close();
  render();
  if (!state.coach && person?.phone && !person.profile) editProfile();
  else if (pending().length) refresh();
}
function removeAccess(token) {
  if (!token) return;
  for (const name of Object.keys(localStorage)) {
    if (
      (name === sessionKey || name.startsWith(sessionKey + ":device:")) &&
      localStorage.getItem(name) === token
    )
      localStorage.removeItem(name);
  }
}
function accessPanel() {
  if (!key || !isTrainer() || !managing() || !person) return;
  const blocked = person.accessStatus === "Bloqueado";
  popup(
    "Acceso del alumno",
    `<div class="accessPanel"><strong>${esc(person.name)}</strong><small>${person.phone ? "+" + esc(person.phone) : "Sin teléfono vinculado"} · ${esc(person.accessStatus || "")}</small>
 <p>Si perdió el celular, bloqueá el acceso. La ficha, las rutinas y los pagos se conservan.</p>
 ${btn("link", person.phone ? "Generar código de recuperación" : "Habilitar celular", "smartphone", "soft")}
 ${blocked ? "" : btn("blockAccess", "Bloquear acceso", "lock", "danger")}</div>`,
  );
}
function confirmBlock(self) {
  if (
    !key ||
    !person ||
    (self ? state.coach || !person.phone : !isTrainer() || !managing())
  )
    return;
  const id = person.id;
  popup(
    self ? "Desvincular este celular" : "Bloquear acceso",
    `<p>${self ? "Para volver a entrar, vas a necesitar un código nuevo de tu entrenador." : "Se cerrará el acceso de " + esc(person.name) + " y se anularán los códigos pendientes."}</p>
 <p>Se conservan los datos guardados. Los avances sin terminar de este dispositivo pueden perderse.</p>${btn("close", "Cancelar", "", "outline")}`,
    async () => {
      if (!self) {
        await save("revoke_device", []);
        toast("Acceso bloqueado");
        return;
      }
      const result = await request({
        action: "revoke_device",
        rev: state.rev,
        id,
        data: [],
      });
      if (!result.revoked) throw Error("No se pudo desvincular el celular.");
      clearTraining();
      clearWorkoutDrafts();
      await stopPush().catch(() => {});
      removeAccess(key);
      location.reload();
    },
    self ? "Confirmar desvinculación" : "Confirmar bloqueo",
  );
}
const gymAddress = "Falucho 168";
function gymContact() {
  if (state.coach) return "";
  return `<div class="gymContact">
    <span>${icon("map-pin")}${gymAddress}</span>
    <a href="https://wa.me/5493576516969" target="_blank" rel="noopener noreferrer" aria-label="Contactar al gimnasio por WhatsApp">${icon("message-circle")}WhatsApp</a>
  </div>`;
}
function privacyText() {
  return `<div class="privacyText">
  <p><b>MIT Entrenamiento y Salud</b><br>Responsable: Esteban Nicolás Contreras<br>${gymAddress}<br><a href="mailto:mitentrenamiento@gmail.com">mitentrenamiento@gmail.com</a></p>
  <p>Para crear tu cuenta necesitamos nombre, celular y clave. El número no se verifica por SMS. Usamos tus datos para administrar membresías, cuotas, reservas y asistencia. Sin esos datos no podemos darte acceso.</p>
  <p>La ficha incluye edad, sexo, peso, altura, objetivos y medidas opcionales para adaptar tus planes y seguir tu evolución. Podés consultar al entrenador antes de completarla. No incluyas diagnósticos ni información médica en texto libre.</p>
  <p>El entrenador accede a la ficha, la actividad y las aperturas de avisos. Administración accede a la actividad, planes, mediciones y cuotas. En Récords se comparte el alias, categoría y marca con los usuarios del gimnasio. Empezar una rutina registra asistencia, incluso sin turno.</p>
  <p>Guardamos los datos en Supabase (São Paulo, Brasil). El celular conserva la sesión, tus planes personales, los borradores y los entrenamientos pendientes de sincronizar. Al cerrar sesión se eliminan esas copias. Los avisos del gimnasio duran 24 horas. Las notificaciones del dispositivo y WhatsApp son opcionales.</p>
  <p>La pausa y la baja mantienen el historial. Para consultar, corregir o pedir la eliminación de tu cuenta o retirar el consentimiento, usá tu perfil o escribí al responsable. Se verifica la identidad antes de eliminar. Quedan movimientos contables sin nombre ni celular y pueden quedar copias privadas hasta su rotación.</p>
  <small>Versión 1 · <a href="https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/actualizacion" target="_blank" rel="noopener">Ley 25.326</a></small></div>`;
}
function openPrivacy() {
  const r = key && !state.coach && person?.privacy;
  popup("Privacidad y datos", privacyText() + (key && !state.coach ?
    r ? `<p>Solicitud de ${r.kind==="erase"?"eliminación":"corrección"} pendiente desde el ${when(r.day)}.</p>`+btn("cancelPrivacy","Retirar solicitud","","outline")
    : btn("correctData","Solicitar corrección","pencil","soft")+btn("eraseData","Solicitar eliminación de cuenta","trash-2","danger") : ""));
}
function installGuide() {
  popup("Instalar MIT",`<p>Abrí el enlace de MIT en el navegador de tu celular.</p>
  <h3>Android · Chrome</h3><p>Tocá los tres puntos y elegí «Instalar y crear acceso directo» o «Agregar a la pantalla principal». Confirmá «Instalar».</p>
  <h3>iPhone · Safari</h3><p>Tocá Compartir, elegí «Agregar a inicio» y confirmá «Agregar». Si aparece «Abrir como app web», dejalo activado.</p>
  <p>Abrí MIT desde su ícono. Ingresá con tu celular y clave o elegí Registrarme. En Avisos podés activar notificaciones. La demo usa datos de ejemplo.</p>`);
}
const consultation = () => !state.coach && !!person?.membership;
function memberLabel(p) {
  if(p.membership) return p.membership.mode==="paused" ? "Pausada":"Baja";
  if(state.requests?.[p.id]) return "Pendiente de confirmación";
  const now = fees.today().slice(0,7);
  const {rate,status} = fees.due(finance(),p.id,now);
  if(!rate) return fees.due(finance(),p.id,fees.shift(now,1)).rate ? "Alta programada":"Sin membresía";
  return status==="Vencida" ? "Activa · Cuota vencida":"Activa";
}
function lifecycleTools(p) {
  if(!isTrainer()) return "";
  return `<div class="lifeTools"><strong>Membresía · ${memberLabel(p)}</strong>
    ${p.membership ? btn("resume:"+p.id,"Reactivar","play","soft") : btn("paused:"+p.id,"Pausar","pause","soft")}
    ${p.membership?.mode==="ended" ? "" : btn("ended:"+p.id,"Dar de baja","user-minus","outline")}</div>`;
}
function privacyPanel() {
  const q=state.people.filter(p=>p.privacy);
  if(!isTrainer() || !q.length) return "";
  return `<section><h2>Solicitudes de datos · ${q.length}</h2>${q.map(p=>btn("reviewData:"+p.id,esc(p.name)+" · "+(p.privacy.kind==="erase"?"Eliminar cuenta":"Corregir datos"),"shield","soft")).join("")}</section>`;
}
function reviewData(p) {
  if(!isTrainer() || !p?.privacy) return;
  const erasing=p.privacy.kind==="erase";
  popup(erasing?"Eliminar cuenta":"Corrección solicitada",
    `<strong>${esc(p.name)}</strong><small>${when(p.privacy.day)} · ${esc(p.phone || "Sin celular")}</small>
    <p>${esc(p.privacy.note)}</p>` +
    (erasing ? `<p>Verificá la identidad personalmente. Se quitarán el acceso, los turnos, la ficha, las mediciones, los récords y los planes. Los movimientos contables se conservarán sin datos de contacto. Es irreversible.</p>` +
      field("Escribí ELIMINAR para confirmar","confirm","","text",'pattern="ELIMINAR" autocomplete="off"')
      : btn("inspect:"+p.id,"Abrir ficha del alumno","user","soft")+"<p>Revisá el pedido con el alumno. Después de corregir los datos, marcá la solicitud como resuelta.</p>"),
    d=>save("review",[erasing?"erase":"resolve",p.id,d.confirm || ""]),erasing?"Eliminar definitivamente":"Marcar resuelta");
}
function weeklyOccupancy() {
  const monday=fees.monday(day);
  const groups=new Map();
  for(const c of state.classes) {
    const d=fees.plus(monday,fees.offset(c.date));
    if(!fees.occurs(c,d)) continue;
    const g=groups.get(c.time) || {seats:0,booked:0,visits:0};
    g.seats+=c.limit;
    g.booked+=fees.attending(c,d).length;
    g.visits+=state.people.filter(p=>p.attendance?.[d]?.slot===c.id).length;
    groups.set(c.time,g);
  }
  const rows=[...groups].sort((a,b)=>b[1].booked/b[1].seats-a[1].booked/a[1].seats);
  const walk=state.people.reduce((sum,p)=>sum+weeklyVisits(p,day).walkIns,0);
  return `<details class="occupancy"><summary>Ocupación semanal por horario</summary>
    <small>${when(monday)} al ${when(fees.plus(monday,6))} · ${walk} sin turno</small>
    ${rows.map(([t,g])=>`<div><b>${t}</b><span>${g.booked}/${g.seats} reservas · ${g.visits} presentes</span><b>${Math.round(g.booked/g.seats*100)}%</b></div>`).join("") || empty("Sin clases esta semana.")}</details>`;
}
function upcoming() {
  if(state.coach || !person || consultation()) return "";
  const today=fees.today(), now=Date.now();
  const cards=[];
  const timeOf=x=>Date.parse(x.date+"T"+x.time+":00-03:00");
  for(const d of [today,fees.plus(today,1)]) {
    const x=fees.mine(state.classes,person.id,d).find(c=>c.date===d);
    if(x && !person.attendance?.[d] && timeOf(x)>now && timeOf(x)<=now+86400000)
      cards.push(btn("visitDay:"+d,`Tu turno · ${d===today?"Hoy":"Mañana"} ${x.time} · ${esc(x.title)}`,"clock","feeNotice"));
  }
  for(const entry of person.waiting || []) {
    const c=state.classes.find(x=>x.id===entry.id);
    const d=entry.date;
    if(!c || !fees.occurs(c,d) || fees.deadline(c,d,state.hours)<=now) continue;
    const free=fees.attending(c,d).length<c.limit;
    cards.push(btn("visitDay:"+d,(free?"Se liberó un lugar":"En espera")+" · "+when(d)+" "+c.time,free?"bell":"hourglass","feeNotice"));
  }
  return cards.join("");
}
const pilotChecks = ["Ingreso y ficha", "Reserva y cambio de turno", "Rutina, asistencia y evolución", "Cuota y comprobación del pago", "Aviso recibido con la app cerrada"];
function pilotGroup() {
  const group = state.people.filter(p => localStorage.getItem("mitReview:" + p.id) === "Invitar al piloto");
  const count = group.length;
  return `<p role="status"><strong>${count} participantes</strong> · ${count < 5 ? "Faltan " + (5 - count) + " para llegar a 5" : count > 10 ? "Reducí el grupo a 10" : "Grupo de 5 a 10"}</p>
    ${group.map(p => {
      let completed = 0;
      const rows = pilotChecks.map((text, i) => {
        const id = "pilot:" + p.id + ":" + i;
        const done = localStorage.getItem("mitStep:"+id);
        if (done) completed++;
        return `<label class="accept"><input type="checkbox" data-step="${esc(id)}" ${done ? "checked" : ""}>${text}</label>`;
      });
      return `<details><summary>${esc(p.name)} · <span data-count>${completed}</span>/${rows.length}</summary>
        ${rows.join("")}${btn("follow:pilot:" + p.id, "Ver planes y acceso", "user", "link")}</details>`;
    }).join("")}`;
}
function pilotPanel() {
  const list=state.people;
  return `<section class="pilotPanel"><h2>Preparar el piloto</h2>
    <p>${state.classes.length} clases configuradas · ${list.length} cuentas de alumnos</p>
    <details><summary>Revisar cuentas</summary><small>Marcá las que reconozcas. Estas etiquetas se guardan solo en este dispositivo y no cambian el acceso.</small>
    ${list.map(p=>`<label>${esc(p.name)} · ${esc(p.phone || "Sin celular")}<small>${memberLabel(p)} · ${p.consentAt ? "Registro con consentimiento":"Revisar consentimiento"}</small>
    <select data-review="${esc(p.id)}">${["Por revisar","Cuenta real","Prueba","Invitar al piloto"].map(t=>`<option ${localStorage.getItem("mitReview:"+p.id)===t?"selected":""}>${t}</option>`).join("")}</select></label>`).join("") || empty("Sin cuentas.")}</details>
    <small>Elegí «Invitar al piloto» en Revisar cuentas. Marcá cada paso después de probarlo con el alumno. Solo se guarda en este dispositivo y no se envían mensajes.</small>
    <div id="pilotGroup">${pilotGroup()}</div>
    <details><summary>Antes de invitar</summary>
    ${["Reemplazar las claves compartidas de prueba","Confirmar máquinas, días, cupos y rutinas","Verificar privacidad y recuperación de datos","Probar en Android y iPhone desde el ícono","Comprobar aviso con la app cerrada y pérdida de señal","Elegir entre 5 y 10 alumnos para una semana"].map((t,i)=>`<label class="accept"><input type="checkbox" data-step="${i}" ${localStorage.getItem("mitStep:"+i)?"checked":""}>${t}</label>`).join("")}
    <small>Seguimiento local del entrenador. No se envían invitaciones.</small></details>${btn("installHelp","Cómo instalar MIT","smartphone","link")}</section>`;
}

function accessPhone(mode = "signin", phone = "") {
  const signup = mode === "signup",
    pin = mode === "activate" || mode === "recover",
    legacy = mode === "legacy",
    login = mode === "signin";
  const passwordField = (name, label) =>
    field(
      label,
      name,
      "",
      "password",
      'minlength="10" autocomplete="' +
        (login ? "current-password" : "new-password") +
        '"',
    );
  popup(
    signup
      ? "Registrarme"
      : login
        ? "Ingresar con celular"
        : legacy
          ? "Crear mi clave"
          : mode === "recover"
            ? "Recuperar acceso"
            : "Tengo un código",
    (signup
      ? field("Nombre y apellido", "name", "", "text", 'autocomplete="name"')
      : "") +
      phoneInput(phone) +
      "<small>Celular con código de área. Podés usar los 10 dígitos o empezar con +54 9.</small>" +
      (pin
        ? `<p>Pedile el código al entrenador en persona. Pegalo acá y elegí tu propia clave. No se la compartas a nadie.</p>${field("Código del entrenador", "pin", "", "text", 'autocomplete="one-time-code" autocapitalize="none"')}`
        : "") +
      (legacy
        ? "<p>Usá esta opción si antes entrabas solo con el número en este dispositivo.</p>"
        : "") +
      passwordField(
        "password",
        login ? "Clave" : "Elegí una clave de al menos 10 caracteres",
      ) +
      (login
        ? `${btn("recover", "Recuperar acceso", "key-round", "soft")}${cloud ? btn("legacyKey", "Tengo una clave larga de MIT", "key-round", "link") : ""}${btn("signup", "Registrarme", "smartphone", "outline")}${Object.keys(localStorage).some((k) => k.startsWith(sessionKey + ":device:")) ? btn("legacy", "Antes entraba sin clave", "key-round", "outline") : ""}`
        : passwordField("repeat", "Repetí la clave") +
          (signup
            ? `<details class="privacyText"><summary>Leer aviso de privacidad</summary>${privacyText()}</details><label class="accept"><input name="consent" type="checkbox" required value="mit-v1">Acepto el tratamiento de mis datos para gestionar mi cuenta y mi entrenamiento según el aviso de privacidad.</label>` + btn("activate", "Ya tengo un código", "key-round", "soft")
            : "")),
    async (d) => {
      const n = phoneDigits(d.phone);
      if (!login && d.password !== d.repeat)
        throw Error("Las claves no coinciden.");
      if (
        d.password.trim().length < 10 ||
        new TextEncoder().encode(d.password).length > 72
      )
        throw Error("Usá al menos 10 caracteres y hasta 72 bytes.");
      if (signup && !d.name.trim()) throw Error("Completá tu nombre.");
      let proof = "";
      if (pin)
        proof = (
          await request(
            { action: "activate", data: { phone: n } },
            d.pin.trim().toLowerCase().replace(/\s/g, ""),
          )
        ).session;
      if (pin) localStorage.setItem(deviceKey(n), proof);
      const variants = /^549\d{10}$/.test(n) ? [n, n.slice(-10), "54" + n.slice(-10)] : [n];
      if (legacy) proof = variants.map(x => localStorage.getItem(deviceKey(x))).find(Boolean);
      if ((legacy || pin) && !proof)
        throw Error("Pedí un código de recuperación al entrenador.");
      const { session } = await request(
        {
          action: login || signup ? mode : "set_password",
          data: { phone: n, password: d.password, name: d.name?.trim(), consent:d.consent },
        },
        proof,
      );
      if (!session) throw Error("No se pudo iniciar sesión.");
      for (const x of variants) localStorage.removeItem(deviceKey(x));
      let result;
      try {
        result = await request({}, session);
      } catch (err) {
        if (networkIssue) {
          clearTraining(true);
          key = session;
          localStorage.setItem(sessionKey, key);
          modal.close();
          loading();
          return;
        }
        throw err;
      }
      // Las fichas anteriores pueden conservar el celular sin prefijo de país.
      if (result.coach ? !login : pilot.phone(result.people[0]?.phone) !== n)
        throw Error("Revisá el número.");
      enterSession(session, result);
    },
    signup
      ? "Crear cuenta y completar ficha"
      : login
        ? "Ingresar"
        : "Guardar clave e ingresar",
  );
}
function enroll(link = false) {
  if (!isTrainer()) return;
  popup(
    link ? "Generar código" : "Registrar alumno",
    (link
      ? `<strong>${esc(person.name)}</strong>`
      : field("Nombre y apellido", "name")) +
      phoneInput(link ? person.phone : "") +
      `<small>Usá el celular con código de área. El código vence en ${link ? "30 minutos" : "24 horas"}.</small>${link ? "<p>Al generar el código se cerrará la sesión anterior y se anulará la clave vieja. Se conservarán la ficha, los planes y los pagos.</p><label class='verifyOwner'><input type='checkbox' required>Verifiqué su identidad y el número de teléfono.</label>" : ""}`,
    (d) => {
      if (!link && !d.name.trim()) throw Error("Ingresá el nombre.");
      const mobile = phoneDigits(d.phone);
      if (state.people.some(p => (!link || p.id !== person.id) && pilot.phone(p.phone) === mobile))
        throw Error("Ya existe una ficha con ese celular. Buscala en el panel para recuperar su acceso.");
      return save(link ? "link" : "enroll", {
        phone: mobile,
        name: link ? person.name : d.name.trim(),
      });
    },
    "Generar código",
  );
}
async function editProfile() {
  if (!person || state.admin || (state.coach && !managing())) return;
  if (state.coach && person.detailTag && !(await loadDetail("card"))) return;
  const old = person.profile;
  popup(
    managing() ? "Ficha del alumno" : "Mi ficha",
    `<small>El alumno y el entrenador pueden consultar y actualizar esta ficha.</small>` +
      profileFields(old || {}, person.name),
    async (d) => {
      const profile = profileData(d, old);
      metric = objectives[profile.goal][0];
      await save("profile", profile);
    },
    "Guardar ficha",
  );
}
const measureNames = {
  weight: "Peso corporal",
  waist: "Cintura",
  hip: "Cadera",
  chest: "Pecho",
  arm: "Brazo",
  thigh: "Muslo",
  fat: "Grasa corporal",
  lean: "Masa muscular",
  minutes: "Actividad continua",
  bench: "Press de banca",
};
function profileFields(p = {}, name = "") {
  const measure = (k, title, max, required = false) =>
    `<label>${title}<input type="number" inputmode="${k === "age" ? "numeric" : "decimal"}" min="${k === "age" ? 1 : 0.01}" max="${max}" step="${k === "age" ? 1 : 0.01}" name="${k}" value="${esc(p[k] ?? "")}" ${required ? "required" : ""}></label>`;
  return `<div class="ficha">
 <fieldset><legend>Datos personales</legend>
 ${name ? `<strong>${esc(name)}</strong>` : field("Nombre y apellido", "name", "", "text", 'autocomplete="name"')}
 <div class="pair">${measure("age", "Edad en años", 120, true)}${measure("height", "Altura (cm)", 300, true)}</div>
 ${choices("Sexo", "sex", ["Prefiero no decirlo", "Femenino", "Masculino", "Otro"], p.sex)}
 </fieldset>
 <fieldset><legend>Objetivo principal</legend>
 ${choices("¿Qué querés lograr?", "goal", Object.keys(objectives), p.goal, "Elegí un objetivo")}
 <div id="targetField">${targetField(p.goal, p.target)}</div>
 </fieldset>
 <fieldset><legend>Mediciones iniciales</legend>
 <small>Solo el peso es obligatorio. Registrá los cambios posteriores en Evolución.</small>
 <div class="pair">${Object.entries(measureNames)
   .map(([k, m]) =>
     measure(
       k,
       (k === "weight" ? "Peso" : k === "minutes" ? "Actividad continua" : m) +
         " (" +
         unit(m) +
         ")",
       k === "fat" ? 100 : 1500,
       k === "weight",
     ),
   )
   .join("")}</div>
 </fieldset></div>`;
}
function targetField(goal, target) {
  const info = objectives[goal];
  if (!Array.isArray(info)) return "";
  const m = info[0];
  return `<label>Meta opcional · ${m} (${unit(m)})<input name="target" type="number" step="0.01" min="0.01" max="${unit(m) === "%" ? 100 : 1500}" inputmode="decimal" value="${esc(target ?? "")}"></label>`;
}
function profileData(d, old) {
  const info = objectives[d.goal];
  if (!Array.isArray(info)) throw Error("Elegí un objetivo.");
  const p = {
    sex: d.sex,
    age: +d.age,
    height: +d.height,
    goal: d.goal,
    since: old?.goal === d.goal ? old.since : date(),
    created: old?.created || date(),
  };
  for (const k of [...Object.keys(measureNames), "target"])
    if (d[k]) p[k] = +d[k];
  const baseline = Object.keys(measureNames).find(
    (k) => measureNames[k] === info[0],
  );
  if (
    p.target &&
    p.since === p.created &&
    p[baseline] &&
    (p.target - p[baseline]) * info[1] <= 0
  )
    throw Error("Revisá que la meta coincida con la dirección del objetivo.");
  return p;
}
function initialLogs(p, logs = []) {
  const entries = Object.entries(measureNames)
    .filter(([key]) => p[key])
    .map(([key, metric]) => ({ metric, date: p.created, value: p[key] }));
  return [
    ...logs,
    ...entries.filter(
      (e) => !logs.some((l) => l.date === e.date && l.metric === e.metric),
    ),
  ];
}
async function save(action, data) {
  if (consultation() && pilot.locked.includes(action)) throw Error("Membresía en modo consulta.");
  if (key) {
    let rev = state.rev;
    if (action === "news") {
      const auth = key, form = modal.querySelector("form");
      const latest = await request({}, auth);
      if (key !== auth || !modal.open || !form?.isConnected) return;
      const id = data[0].id;
      if (id && latest.news.find((x) => x.id === id)?.stamp !== state.news.find((x) => x.id === id)?.stamp)
        throw Error("El aviso cambió o venció. Cerralo y actualizá la página.");
      rev = latest.rev;
    }
    state = await request({ action, data, id: person?.id, rev });
  } else {
    if (pilot.kinds.includes(action)) pilot.apply(state,state.coach?null:person,isTrainer(),action,data);
    else if (action === "workout") {
      const [planId, day, rows] = data,
        token = planId + day;
      person.workouts ??= {};
      person.done = person.done.filter((x) => x !== token);
      if (rows) {
        const plan = person.plans.find((x) => x.id === planId);
        const title = plan.title, items = pilot.sessionItems(plan,day);
        person.workouts[token] = { title, items, rows };
        person.done.push(token);
      } else delete person.workouts[token];
    } else if (action === "billing") {
      const x = data[0];
      if (x.kind === "assign") {
        fees.checkWeek(
          state.classes,
          [...state.billing, x],
          x.student,
          fees.today(),
        );
        if (state.requests) delete state.requests[x.student];
      }
      state.billing.push(x);
    } else if (action === "membership") {
      state.requests ??= {};
      state.requests[data[1] || person.id] = data[0];
    } else if (action === "turn")
      state.classes = fees.changeTurn(
        state.classes,
        finance(),
        person.id,
        data,
        state.coach,
        person.attendance,
        state.hours,
      );
    else if (action === "records") {
      if (!isTrainer()) throw Error("Solo el entrenador puede publicar marcas.");
      state.news = noticeStore.records(state.news, state.records, data, fees.today());
      state.records = data;
    } else if (action === "classes")
      state.classes = fees.editClasses(state.classes, data);
    else if (action === "add")
      state.people.push({
        id: uid(),
        name: data,
        plans: [],
        done: [],
        read: [],
        logs: [],
      });
    else if (action === "news") {
      if (!isTrainer()) throw Error("Solo el entrenador puede publicar avisos.");
      const news = noticeStore.apply(state.news, data, fees.today());
      localStorage.demoMIT = JSON.stringify({...state, news});
      state.news = news;
    } else if (["equipment", "hours"].includes(action))
      state[action] = data;
    else if (action === "profile") {
      person.profile = data;
      person.logs = initialLogs(data, person.logs);
    } else person[action] = data;
    if(action==="turn" && ["book","once","move"].includes(data[0])) person.waiting=person.waiting?.filter(x=>x.date!==data[2]);
    localStorage.demoMIT = JSON.stringify(state);
  }
  if (action === "add" || action === "enroll") {
    selected = state.people.at(-1).id;
    planIndex = 0;
    if (page === 2 && isTrainer()) studentPanel = true;
    if (studentPanel) page = 1;
  }
  modal.close();
  render();
  toast("Cambios guardados");
  if (state.invite && ["enroll", "link"].includes(action)) {
    const pin = state.invite;
    delete state.invite;
    return popup(
      action === "link" ? "Recuperar acceso" : "Activar celular",
      `<p>Compartí este código solo con ${esc(data.name)} después de comprobar su identidad. Vence en ${action === "link" ? "30 minutos" : "24 horas"} y se usa una sola vez.</p><textarea readonly aria-label="Código de un solo uso">${esc(pin)}</textarea>${btn("copyCode","Copiar código","copy","soft")}<small>En el celular del alumno elegí ${action === "link" ? "Ingresar con celular → Recuperar acceso" : "Registrarme → Ya tengo un código"} e ingresá el teléfono y el código.</small>`,
    );
  }
  if (state.invite)
    popup(
      "Clave del alumno",
      `<p>Guardá esta clave y compartila solo con ${esc(data)}. Se muestra una sola vez.</p><textarea readonly>${state.invite}</textarea>`,
    );
}
const scheduledOn = (plan, day = fees.today()) =>
  !pilot.expired(plan,day) && plan.days?.includes((new Date(day + "T12:00Z").getUTCDay() + 6) % 7);
function validityFields(plan) {
  const start = plan?.valid_from || fees.today();
  return `<label class="verifyOwner"><input type="checkbox" name="limited" ${plan?.weeks ? "checked" : ""}> Limitar la duración del plan</label>
    <fieldset id="validity" ${plan?.weeks ? "" : "hidden disabled"}>
      <label>Semanas de validez<input required name="weeks" type="number" min="1" max="520" step="1" value="${plan?.weeks || 4}" inputmode="numeric"></label>
      ${plan?.weeks && start < fees.today() ? '<label class="verifyOwner"><input type="checkbox" name="renew"> Renovar desde hoy</label>' : ""}
      <small id="until" data-start="${esc(start)}" aria-live="polite"></small>
    </fieldset>`;
}
function previewValidity() {
  const box = $("#validity");
  if (!box) return;
  box.hidden = box.disabled = !modal.querySelector("[name=limited]").checked;
  const w = box.querySelector("[name=weeks]"), output = $("#until");
  const start = box.querySelector("[name=renew]")?.checked ? fees.today() : output.dataset.start;
  output.textContent = w.validity.valid
    ? "Desde el " + when(start) + " hasta el " + when(fees.plus(start,7*w.valueAsNumber-1)) + " inclusive."
    : "Elegí una cantidad entera de semanas.";
}
function planDeadline(plan) {
  const last = pilot.validUntil(plan);
  if (!last) return "";
  return '<small class="deadline">' + (pilot.expired(plan) ? "Vencido · " : "Válido hasta el ") + when(last) + "</small>";
}
const weekLabel = (plan) =>
  !plan.days?.length
    ? "Días libres"
    : plan.days.length === 7
      ? "Todos los días"
      : plan.days.map((i) => weekdays[i].slice(0, 3)).join(" · ");
function weekPicker(plan) {
  return `<fieldset class="planDays"><legend>Días de entrenamiento</legend><div>${weekdays.map((name, i) => `<label><input type="checkbox" aria-label="${name}" name="days" value="${i}" ${plan?.days?.includes(i) ? "checked" : ""}><span>${name.slice(0, 2)}</span></label>`).join("")}</div><small>Elegí uno o más días. Dejá todos sin marcar para una rutina libre.</small></fieldset>`;
}
function hero() {
  const today = fees.today();
  const scheduled = person.plans.filter((p) => scheduledOn(p, today));
  const available = scheduled.length
    ? scheduled
    : person.plans.filter((p) => !p.days?.length && !pilot.expired(p,today));
  const plan = available[planIndex] || available[0];
  if (!plan && person.plans.length)
    return `<section class="hero"><b>ENTRENAMIENTO DE HOY</b><h3>Día libre</h3><div class="bottom">${btn("go:1", "Ver todos los planes", "calendar-days", "primary")}</div></section>`;
  if (!plan)
    return `<section class="hero"><b>PLAN DE ENTRENAMIENTO</b><h3>Sin plan asignado</h3>${state.coach ? btn("plan", "Crear plan", "plus", "primary") : "Tu entrenador puede asignarte una rutina."}</section>`;
  return `<section class="hero"><b><span></span> ${managing() ? "PLAN ASIGNADO" : scheduled.length ? "HOY · " + weekdays[(new Date(today + "T12:00Z").getUTCDay() + 6) % 7].toUpperCase() : "RUTINA LIBRE"}</b><h3>${esc(plan.title)}</h3><div class="meta">${icon("clock")} ${plan.minutes} min <em></em>${icon("dumbbell")} ${plan.items.length} ejercicio${plan.items.length === 1 ? "" : "s"}</div><div class="bottom">${btn("work:" + plan.id, managing() || consultation() ? "Ver rutina" : person.done.includes(plan.id + fees.today()) ? "Completado" : "Empezar rutina", person.done.includes(plan.id + fees.today()) ? "check" : "play", "primary")}<div>${available.map((p, i) => `<button aria-label="Rutina ${i + 1}" data-act="slide:${i}" class="dot ${plan === p ? "on" : ""}"></button>`).join("")}</div></div></section>`;
}
let activityMonth, activityDay;
function activityCalendar() {
  const today = fees.today(),
    current = today.slice(0, 7);
  const month = activityMonth || current;
  const first = new Date(month + "-01T12:00");
  const count = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0,
  ).getDate();
  const days = new Map();
  let total = 0;
  for (const entry of new Set(person.done)) {
    if (typeof entry !== "string") continue;
    const day = entry.slice(-10);
    if (
      !day.startsWith(month + "-") ||
      day > today ||
      !/^\d{2}$/.test(day.slice(-2)) ||
      +day.slice(-2) < 1 ||
      +day.slice(-2) > count
    )
      continue;
    if (!days.has(day)) days.set(day, []);
    days.get(day).push(entry);
    total++;
  }
  const completed = days.size;
  const visits = Object.entries(person.attendance || {}).filter(
    ([d]) => d.startsWith(month + "-") && d <= today,
  );
  for (const [d] of visits) if (!days.has(d)) days.set(d, []);
  const walkIns = visits.filter(([, mark]) => !mark.slot).length;
  const active = days.has(activityDay)
    ? activityDay
    : [...days.keys()].sort().at(-1);
  const cells = Array.from({ length: count }, (_, i) => {
    const day = date(i, first);
    const style = i
      ? ""
      : ' style="grid-column:' + (((first.getDay() + 6) % 7) + 1) + '"';
    const now = day === today ? ' aria-current="date"' : "";
    return days.has(day)
      ? `<button${style}${now} data-act="activityDay:${day}" aria-pressed="${day === active}" aria-label="${fmt(day)}, ${person.attendance?.[day] ? "presente, " : ""}rutinas completadas: ${days.get(day).length}">${i + 1}</button>`
      : `<span${style}${now}>${i + 1}</span>`;
  });
  return `<section class="activity"><h2>${person === state.personal ? "Entrenamientos completados" : "Asistencias y rutinas"}</h2>
    <div class="head month">${small("activityMonth:-1", "chevron-left", "Mes anterior")}<strong>${monthLabel(month)}</strong>${month < current ? small("activityMonth:1", "chevron-right", "Mes siguiente") : "<span></span>"}</div>
    <div class="activityStats">${person === state.personal ? "" : `<strong>${visits.length} ${visits.length === 1 ? "asistencia" : "asistencias"}${walkIns ? " · " + walkIns + " sin turno" : ""}</strong><br>`}${total} ${total === 1 ? "rutina completada" : "rutinas completadas"}${completed ? " en " + completed + (completed === 1 ? " día" : " días") : ""}</div>
    <div class="trainingDays">${["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => "<b>" + d + "</b>").join("")}${cells.join("")}</div>
    <div class="dayDetail" aria-live="polite">${
      active
        ? "<strong>" +
          fmt(active, { weekday: "long", day: "numeric", month: "long" }) +
          "</strong>" +
          (person.attendance?.[active] ? `<small>Presente · ${esc(person.attendance[active].time)}${person.attendance[active].offline?" · Sin conexión":""} · ${person.attendance[active].slot ? "Con turno" : "Sin turno"}</small>` : "") +
          (days.get(active).map(sessionDetail).join("") || "<small>Sin rutinas completadas.</small>")
        : "Sin actividad este mes."
    }</div>
  </section>`;
}
const femaleFigure = () => person?.profile?.sex === "Femenino";
function workoutLifts() {
  const groups = new Map();
  for (const token of person.done) {
    const session = person.workouts?.[token];
    if (!session) continue;
    const date = token.slice(-10);
    session.items.forEach((m, i) => {
      const illustration = exercises.match(m);
      const move = exercises.match({ name: m.name });
      const gear = m.equipment || move?.equipment;
      const standard =
        move &&
        (!m.equipment ||
          [move.equipment, move.gear].includes(gear) ||
          (move.id === "free" && gear === "Barra")) &&
        {
          bench: metrics[0],
          squat: metrics[1],
          free: metrics[1],
          dead: metrics[2],
        }[move.id];
      const label =
        standard ||
        "Ejercicio · " + [m.name.trim(), gear].filter(Boolean).join(" · ");
      const id = label.toLocaleLowerCase("es-AR");
      for (const [quantity, value] of session.rows[i]) {
        if (!Number.isFinite(value) || value <= 0 || quantity === 0) continue;
        if (!groups.has(id))
          groups.set(id, { label, illustration, days: new Map() });
        const days = groups.get(id).days;
        if (!days.has(date) || value > days.get(date).value)
          days.set(date, {
            date,
            value,
            quantity,
            unit: doseUnit(m),
            routine: true,
          });
      }
    });
  }
  return [...groups.values()].sort((a, b) =>
    a.label.localeCompare(b.label, "es"),
  );
}
function evolutionLogs(indicator, lifts) {
  const days = new Map(lifts.find((x) => x.label === indicator)?.days);
  for (const log of person.logs) {
    if (log.metric !== indicator) continue;
    const auto = days.get(log.date);
    if (!auto) days.set(log.date, log);
    else
      days.set(log.date, {
        ...(auto.value >= log.value ? auto : log),
        manual: log.value,
        automatic: auto.value,
      });
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
function sourceLabel(l) {
  return l.routine
    ? "Rutina" + (l.quantity ? " · " + pretty(l.quantity) + " " + l.unit : "")
    : "Manual";
}
// Los resúmenes de alumnos no sirven para guardar un plan. Antes de editar
// cargamos todos los ejercicios de esa persona y comprobamos la revisión.
async function loadDetail(part) {
  const subject = person, token = key, current = state;
  if (!subject?.detailTag || subject[part + "Loaded"]) return true;
  const detail = await request({ action: "training_detail", part, id: subject.id, rev: current.rev }, token);
  if (token !== key || current !== state || person !== subject || detail.id !== subject.id) return false;
  if (part === "history") {
    const workouts = {};
    for (const [title, items, sessions] of detail.sessions) {
      for (const [id, rows] of Object.entries(sessions)) workouts[id] = { title, items, rows };
    }
    Object.assign(subject, { workouts, logs: detail.logs, done: detail.done });
  } else {
    subject.plans = detail.plans;
  }
  if (subject !== state.personal) subject.profile = detail.profile;
  subject[part + "Loaded"] = true;
  return true;
}
let historyObserver;
function showHistoryWhenVisible() {
  historyObserver?.disconnect();
  const target = document.querySelector("[data-history]");
  if (!target) return;
  const load = async () => {
    if (!target.isConnected) return;
    try {
      const ready = await loadDetail("history");
      if (!target.isConnected) return;
      if (!ready) return render();
      target.outerHTML = chart();
      lucide.createIcons();
    } catch {
      if (target.isConnected) target.innerHTML = btn("reloadHistory", "Reintentar carga del historial", "refresh-cw", "soft");
    }
  };
  if (page === 2 || !window.IntersectionObserver) return load();
  historyObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    load();
  });
  historyObserver.observe(target);
}
function chart() {
  if (person.detailTag && !person.historyLoaded)
    return '<section data-history role="status">Cargando evolución…</section>';
  const lifts = workoutLifts();
  const options = [
    ...metrics,
    ...lifts.map((x) => x.label).filter((x) => !metrics.includes(x)),
  ];
  if (!options.includes(metric)) metric = metrics[0];
  const lift = lifts.find((x) => x.label === metric);
  const strength = lift || metrics.slice(0, 3).includes(metric);
  const logs = evolutionLogs(metric, lifts);
  const last = logs.at(-1);
  const summary = strength
    ? `<small>Al terminar la rutina se guarda el mayor peso del día. Si también hay una marca manual, se grafica la mayor.</small>
  ${last ? `<div class="liftHead"><div><small>${fmt(last.date)} · ${sourceLabel(last)}</small><strong>${pretty(last.value)} kg</strong><small>Mejor marca personal · ${pretty(Math.max(...logs.map((l) => l.value)))} kg</small></div>${exercises.thumbnail(lift?.illustration || exercises.match({ name: metric }), femaleFigure())}</div>` : ""}`
    : "";
  const points = page ? logs : logs.slice(-8),
    vals = points.map((l) => l.value),
    diff = vals.at(-1) - vals[0];
  let min = Math.max(0, Math.min(...vals) - 5),
    max = Math.max(...vals) + 5;
  let xy = vals.map((v, i) => [
    vals.length === 1 ? 50 : (i * 100) / (vals.length - 1),
    100 - ((v - min) * 100) / (max - min),
  ]);
  const path = xy
    .map(([x, y], i) =>
      i
        ? `C${(xy[i - 1][0] + x) / 2} ${xy[i - 1][1]} ${(xy[i - 1][0] + x) / 2} ${y} ${x} ${y}`
        : `M${x} ${y}`,
    )
    .join(" ");
  return `<section>${head(managing() ? "Evolución" : "Mi evolución", 2, page ? "" : "Ver detalle")}${goalPanel(lifts)}<div class="head"><select id="metric" aria-label="Indicador">${options.map((m) => `<option ${m === metric ? "selected" : ""}>${esc(m)}</option>`).join("")}</select>${!consultation() && metrics.includes(metric) ? btn("log", strength ? "Manual" : "Registrar", "plus", "soft") : ""}</div>${summary}${
    !vals.length
      ? empty(
          strength
            ? "Completá una rutina con peso para ver tu primera marca."
            : "Registrá una medición para comenzar.",
        )
      : `${strength ? "" : `<div class="score">${vals.at(-1)} <small>${unit(metric)}</small> ${vals.length > 1 ? `<b>${diff >= 0 ? "+" : ""}${+diff.toFixed(2)} ${unit(metric)}</b>` : ""}</div>`}
<div class="plot">${[0, 1, 2, 3, 4].map((i) => `<div style="top:${i * 25}%"><span>${+(max - (i * (max - min)) / 4).toFixed(1)}</span></div>`).join("")}<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#17698b" stop-opacity=".27"/><stop offset="1" stop-color="#17698b" stop-opacity="0"/></linearGradient></defs><path fill="${vals.length > 1 ? "url(#fade)" : "none"}" d="${path} L${xy.at(-1)[0]} 100 H0Z"/><path d="${path}" fill="none" stroke="#054768" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${xy.map(([x, y], i) => `<button aria-label="${fmt(points[i].date)} ${vals[i]} ${unit(metric)}" data-act="point:${points[i].date}" style="left:${x}%;top:${y}%"></button>${(i % Math.ceil(vals.length / 5) === 0 && x < 91) || i === vals.length - 1 ? `<label style="left:${x}%">${fmt(points[i].date)}</label>` : ""}`).join("")}</div>`
  }</section>${
    page
      ? `${activityCalendar()}<section><h2>Historial</h2>${logs
          .reverse()
          .map(
            (l) =>
              `<div class="row"><div class="grow">${esc(l.date)}<small>${strength ? sourceLabel(l) : ""}${l.manual != null ? " · " + (l.routine ? "Manual " + pretty(l.manual) : "Rutina " + pretty(l.automatic)) + " kg" : ""}</small></div><strong>${pretty(l.value)} ${unit(metric)}</strong>${l.routine && l.manual == null || consultation() ? "" : small("delLog:" + l.date, "trash-2", "Eliminar medición manual")}</div>`,
          )
          .join("")}</section>`
      : ""
  }`;
}
const closedSlot = (c) => fees.deadline(c,c.date,state.hours) <= Date.now();
const started = (c) =>
  Date.parse(c.date + "T" + c.time + ":00-03:00") <= Date.now();
const weekdays = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
function openingTimes() {
  if (!state.hours) return empty("Horarios por confirmar");
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Argentina/Buenos_Aires",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts()
      .map((p) => [p.type, p.value]),
  );
  const today = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(
      parts.weekday,
    ),
    clock = parts.hour + ":" + parts.minute;
  const slots = state.hours[today];
  const next = slots.findIndex((t) => t > clock);
  const status =
    next < 0
      ? "Cerrado por hoy"
      : next % 2
        ? "Abierto hasta las " + slots[next]
        : "Abre a las " + slots[next];
  return (
    `<div class="openingStatus">${weekdays[today]} · Hoy<strong>${status}</strong></div>` +
    weekdays
      .map((day, i) => {
        const times = state.hours[i];
        return `<div class="opening ${i === today ? "active" : ""}"><span>${day}</span><strong>${
          times.length
            ? [0, 2]
                .filter((j) => times[j])
                .map((j) => times[j] + " – " + times[j + 1])
                .join("<br>")
            : "Cerrado"
        }</strong></div>`;
      })
      .join("")
  );
}
function schedule() {
  return (
    (page === 3 ? classesSchedule() : "") +
    `<section>${head("Apertura del gimnasio", 3, page ? "" : "Ver más")}<div id="opening">${openingTimes()}</div>${isTrainer() ? btn("hours", state.hours ? "Editar horarios" : "Cargar horarios", "pencil", "soft") : ""}</section>`
  );
}
setInterval(() => {
  const el = $("#opening");
  if (el) el.innerHTML = openingTimes();
}, 30000);
function editHours() {
  if (!isTrainer()) return;
  popup(
    "Horarios de apertura",
    weekdays
      .map((day, i) => {
        const slots = state.hours?.[i] || [];
        return `<div class="hoursDay"><div class="head"><strong>${day}</strong><select aria-label="${day}">${["Cerrado", "Un turno", "Dos turnos"].map((label, n) => `<option value="${n * 2}" ${slots.length === n * 2 ? "selected" : ""}>${label}</option>`).join("")}</select></div><div class="times">${["Abre", "Cierra", "Vuelve a abrir", "Cierra"].map((label, j) => field(label, "time" + i + j, slots[j] || "", "time", j >= slots.length ? "disabled" : "")).join("")}</div>${i === 0 ? btn("copyHours", "Copiar lunes de martes a viernes", "copy", "link") : ""}</div>`;
      })
      .join(""),
    async (_, form) => {
      const week = Array.from(form.querySelectorAll(".hoursDay"), (row, i) => {
        const slots = Array.from(
          row.querySelectorAll("input:enabled"),
          (el) => el.value,
        );
        if (slots.some((v, j) => j > 0 && v <= slots[j - 1]))
          throw Error(
            weekdays[i] +
              ". Revisá el orden de las horas de apertura y cierre.",
          );
        return slots;
      });
      await save("hours", week);
    },
    "Guardar horarios",
  );
}
function enableTimes(select) {
  select
    .closest(".hoursDay")
    .querySelectorAll("input")
    .forEach((el, j) => (el.disabled = j >= +select.value));
}
function copyHours() {
  const [first, ...rest] = modal.querySelectorAll(".hoursDay");
  const times = first.querySelectorAll("input");
  for (const row of rest.slice(0, 4)) {
    const select = row.querySelector("select");
    select.value = first.querySelector("select").value;
    enableTimes(select);
    row
      .querySelectorAll("input")
      .forEach((el, j) => (el.value = times[j].value));
  }
  toast("Horario copiado de martes a viernes");
}
let nearTime = "18:00";
const weeklyRates = () =>
  fees
    .rates(finance(), fees.today().slice(0, 7))
    .filter((r) => fees.quota(r.plan) && !fees.personal(r.plan))
    .sort((a, b) => fees.quota(a.plan) - fees.quota(b.plan));
function subscriptions() {
  if (state.coach || consultation()) return "";
  const current = fees.due(finance(), person.id, fees.today().slice(0, 7)).rate
    ?.plan;
  const nextMonth = fees.shift(fees.today().slice(0, 7), 1),
    next = fees.due(finance(), person.id, nextMonth).rate?.plan;
  const asked = state.requests?.[person.id],
    rates = weeklyRates();
  if (!rates.length) return "";
  return `<div class="subscriptions"><h3>Membresía mensual</h3><div>${rates.map((r) => `<button data-act="askPlan:${r.plan}" ${asked === r.plan || current === r.plan || next === r.plan ? "disabled" : ""}><span>${fees.quota(r.plan)} días por semana</span><strong>${money(r.cents)}</strong><small>${asked === r.plan ? "Pendiente de aprobación" : current === r.plan ? "✓ Confirmada" : next === r.plan ? "Desde " + monthLabel(nextMonth) : "Solicitar"}</small></button>`).join("")}</div>
 ${asked ? btn("askPlan:", "Retirar solicitud", "x", "link") : ""}${(!fees.quota(current) && !fees.quota(next)) || asked ? "<small>El entrenador o el administrador confirma tu elección antes de habilitar los turnos.</small>" : ""}</div>`;
}
function requestsPanel() {
  const rows = state.people.filter((p) => state.requests?.[p.id]);
  if (!rows.length) return "";
  return `<section class="accounts"><h2>Solicitudes de membresía · ${rows.length}</h2>${rows.map((p) => `<button class="feeRow" data-act="approvePlan:${p.id}"><span class="grow"><strong>${esc(p.name)}</strong><small>${fees.quota(state.requests[p.id])} días por semana</small></span>Revisar ${icon("chevron-right")}</button>`).join("")}</section>`;
}
const onDate = (c, d) => ({
  ...c,
  date: d,
  users: fees.attending(c, d).map((r) => r.id),
});
function weeklyVisits(p, d) {
  const visits = fees.visitsInWeek(p.attendance, d);
  return { total: visits.length, walkIns: visits.filter(([, mark]) => !mark.slot).length };
}
function dailyVisits() {
  const visitors = state.people.filter((p) => p.attendance?.[day]);
  const loose = visitors.filter((p) => !p.attendance[day].slot).length;
  return `<div class="visitCount"><strong>${visitors.length} ${visitors.length === 1 ? "asistencia" : "asistencias"} ${day === fees.today() ? "hoy" : "el " + when(day)}</strong>
    <small>${visitors.length - loose} con turno · ${loose} sin turno</small></div>`;
}
function rollCall(c, rows) {
  if (day > fees.today()) return "";
  const list = state.people.filter((p) => {
    const mark = p.attendance?.[day];
    if (c) return mark ? mark.slot === c.id : c.users.includes(p.id);
    return mark && !rows.some((r) => r.id === mark.slot);
  });
  if (!list.length) return "";
  const marked = (p) => {
    const mark = p.attendance?.[day];
    return (!c || mark?.slot === c.id) && mark;
  };
  const count = list.filter(marked).length;
  return `<details class="rollCall" data-slot="${esc(c?.id || "none")}"><summary>${c ? "Asistencia · " + count + " de " + list.length : "Sin turno · " + count}</summary>
    ${list.map((p) => {
      const mark = marked(p);
      const { total, walkIns } = weeklyVisits(p, day);
      const limit = fees.quota(fees.due(finance(), p.id, day.slice(0, 7)).rate?.plan);
      return `<div><span>${esc(p.name)}<small>${total} esta semana${walkIns ? " · " + walkIns + " sin turno" : ""}</small>${limit && total > limit ? `<strong class="aboveLimit">Superó el plan de ${limit} días</strong>` : ""}</span>${mark ? `<b>Presente · ${esc(mark.time)}${mark.offline?" · Sin conexión":""}</b>` : "<small>Sin registro</small>"}</div>`;
    }).join("")}
    <small>Se registra al empezar la primera rutina del día.</small></details>`;
}
function classesSchedule() {
  const m = fees.monday(day),
    today = fees.today(),
    staff = managing(),
    id = person?.id;
  const booked = staff ? [] : fees.mine(state.classes, id, day);
  const rate = !state.coach && fees.due(finance(), id, day.slice(0, 7)).rate;
  const n = consultation() ? 0 : fees.quota(rate?.plan);
  const rows = state.classes
    .filter((c) => fees.occurs(c, day))
    .map((c) => onDate(c, day))
    .sort((a, b) => a.time.localeCompare(b.time));
  const choices = rows.filter(
    (c) => !closedSlot(c) && c.users.length < c.limit && !c.users.includes(id),
  );
  const requested = Date.parse(day+"T"+nearTime+":00-03:00");
  const distance = c => Math.max(0, Date.parse(day+"T"+c.time+":00-03:00")-requested,
    requested-fees.deadline(c,day,state.hours));
  const best = choices.sort(
    (a, b) =>
      distance(a) - distance(b) ||
      a.users.length / a.limit - b.users.length / b.limit,
  )[0];
  const reached = !state.coach && fees.limitReached(finance(), id, person.attendance, day);
  const attended = !state.coach && person.attendance?.[day];
  const blocked = !state.coach && (consultation() || !n || booked.length >= n || reached || attended);
  const visits = !state.coach && weeklyVisits(person, day);
  const same = booked.find((x) => x.date === day);
  const nextOpen = choices.length
    ? null
    : state.classes
        .map((c) => {
          const start = [day, today, c.date].sort().at(-1);
          let d = fees.plus(
            start,
            (fees.offset(c.date) - fees.offset(start) + 7) % 7,
          );
          if (d === day || closedSlot({ ...c, date: d })) d = fees.plus(d, 7);
          for (
            let i = 0;
            i < 5 && fees.occurs(c, d);
            i++, d = fees.plus(d, 7)
          ) {
            if (fees.attending(c, d).length < c.limit) return d;
          }
          return null;
        })
        .filter(Boolean)
        .sort()[0];
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = fees.plus(m, i);
    return btn(
      "day:" + d,
      `<span>${weekdays[i].slice(0, 3)}</span>${+d.slice(-2)}`,
      "",
      (d === day ? "active" : d === today ? "today" : "") +
        (booked.some((x) => x.date === d) ? " withTurn" : ""),
    );
  }).join("");
  return `<section class="turns">${head(staff ? "Turnos y cupos" : "Mis turnos", 3)}
 ${!staff && !n ? subscriptions() : ""}
 <div class="head month">${small("week:-7", "chevron-left", "Semana anterior")}<strong>${fmt(day, { month: "long", year: "numeric" })}</strong>${small("week:7", "chevron-right", "Semana siguiente")}</div>
 <div class="week">${week}</div>
 ${staff ? weeklyOccupancy() : ""}${staff && day <= today ? dailyVisits() : ""}
 ${
   staff
     ? ""
     : `<div class="myWeek"><b>${n ? booked.length + " de " + n + " días reservados" : state.coach ? "Tu semana" : "Sin membresía habilitada"}</b>
 ${!state.coach && day <= fees.plus(fees.monday(today), 6) ? `<small>${visits.total} ${visits.total === 1 ? "asistencia" : "asistencias"} en la semana · ${visits.walkIns} sin turno</small>` : ""}
 ${booked.map((x) => `<div><span>${weekdays[fees.offset(x.date)]} · ${x.time}<small>${esc(x.title)}</small></span>${person?.attendance?.[x.date]?.slot === x.id ? "<small>Presente</small>" : closedSlot(x) ? "<small>Cerrada</small>" : started(x) ? "<small>En curso</small>" : btn("myTurn:" + x.id, "Gestionar", "chevron-right", "link")}</div>`).join("")}
 ${consultation() ? "" : reached ? "<small>Completaste las asistencias de esta semana. Podés reservar para la próxima.</small>" : attended ? "<small>Ya registraste asistencia ese día.</small>" : blocked && n ? "<small>Para cambiar de día, tocá Gestionar.</small>" : ""}
 ${!state.coach && !consultation() && n && !reached ? `<small>Al sumar ${n} asistencias, con o sin turno, se liberan los turnos restantes de esa semana.</small>` : ""}</div>`
 }
 <div class="head"><strong>${weekdays[fees.offset(day)]} ${+day.slice(-2)}</strong>${staff ? (isTrainer() ? btn("class", "Agregar clase", "plus", "soft") : "") : `<label>Hora aproximada<input type="time" id="nearTime" value="${nearTime}"></label>`}</div>
 ${
   rows
     .map((c) => {
       const free = c.limit - c.users.length,
         own = c.users.includes(id),
         past = closedSlot(c),
         waiting = !state.coach && person.waiting?.some(x=>x.id===c.id && x.date===day);
       const action = staff
         ? isTrainer()
           ? small("class:" + c.id, "pencil", "Editar clase")
           : ""
         : own && attended?.slot === c.id
           ? "<small>Presente</small>"
           : past
           ? "<small>Cerrada</small>"
           : own && started(c)
             ? "<small>Reservada</small>"
           : own
             ? btn("myTurn:" + c.id, "Mi turno", "", "soft")
             : !free
               ? !state.coach && (waiting || (!same && !blocked)) ? btn("wait:"+c.id,waiting?"Salir de espera":"Sumarme a espera","hourglass","outline") : "<small>Completo</small>"
               : same || blocked
                 ? ""
                 : btn(
                     "book:" + c.id,
                     "Reservar",
                     "",
                     c === best ? "primary" : "outline",
                   );
       return `<div class="row"><strong>${c.time}</strong><div class="grow line"><strong>${esc(c.title)}</strong><small>${esc(c.room)} · ${c.weekly ? "Semanal" : "Única"}</small>
  <small>${staff ? c.users.length + " de " + c.limit + " inscriptos" : free + " lugares de " + c.limit}${!staff && c === best && !blocked && !same ? " · Más cercano" : ""}</small><progress max="${c.limit}" value="${c.users.length}" aria-label="Ocupación"></progress></div>${action}</div>${waiting && free && !past ? btn("wait:"+c.id,"Salir de la lista de espera","","link") : ""}${staff ? rollCall(c, rows) : ""}`;
     })
     .join("") || empty("Sin clases para este día.")
 }
 ${staff ? rollCall(null, rows) : ""}
 ${!staff && !consultation() && nextOpen ? btn("day:" + nextOpen, "Ver lugares del " + when(nextOpen), "arrow-right", "soft") : ""}
 ${!staff && !consultation() && same && !started(same) ? "<small>Para cambiar de horario, gestioná tu turno de este día.</small>" : ""}
 ${n ? btn("fees", "Ver membresía y cuota", "wallet", "link") : ""}</section>`;
}
function booking(c) {
  const fixed = c.weekly;
  return popup(
    "Confirmar turno",
    `<p>${esc(c.title)} · ${esc(c.room)}</p><b>${weekdays[fees.offset(day)]} · ${c.time}</b>
 <p>${fixed ? "Se repite todas las semanas desde el " + when(day) + ". Podés cambiar una fecha sin perder tu horario habitual." : "Solo el " + when(day) + "."}</p>` +
      (fixed ? btn("once:" + c.id, "Solo esta fecha", "", "outline") : ""),
    () => save("turn", ["book", c.id, day]),
    fixed ? "Reservar cada semana" : "Reservar",
  );
}
function manageTurn(id) {
  const entries = fees.mine(state.classes, person.id, day),
    x = entries.find((t) => t.id === id);
  if (!x || started(x)) return toast("Turno no disponible");
  const options = state.classes
    .map((c) => onDate(c, fees.plus(fees.monday(day), fees.offset(c.date))))
    .filter(
      (c) =>
        c.id !== id &&
        fees.occurs(
          state.classes.find((y) => y.id === c.id),
          c.date,
        ) &&
        !closedSlot(c) &&
        !person.attendance?.[c.date] &&
        c.users.length < c.limit &&
        !entries.some((y) => y.id !== id && y.date === c.date),
    )
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    );
  return popup(
    "Gestionar turno",
    `<strong>${esc(x.title)} · ${when(x.date)} · ${x.time}</strong><p>El cambio afecta solo esta semana. Conservás tu lugar hasta que se confirme el nuevo.</p>
 ${options.length ? `<label>Otra clase con lugar<select name="swap" required><option value="">Elegí día y hora</option>${options.map((c) => `<option value="${c.id}">${weekdays[fees.offset(c.date)]} ${c.time} · ${esc(c.title)} · ${esc(c.room)}</option>`).join("")}</select></label>` : "<small>Sin alternativas disponibles esta semana.</small>"}
 ${btn("skip:" + id, "Cancelar esta fecha", "x", "outline")}
 ${x.weekly && (!x.seat.to || x.seat.to > fees.plus(fees.monday(x.date), 7)) ? btn("leave:" + id, "Dejar este horario desde esta fecha", "", "danger") : ""}`,
    options.length
      ? async (d) => {
          const t = options.find((c) => c.id === d.swap);
          await save("turn", ["move", t.id, t.date, id, x.date]);
          day = t.date;
          render();
        }
      : null,
    "Confirmar cambio",
  );
}
function feeReminder() {
  if (!person || state.coach) return null;
  const today = fees.today(),
    month = today.slice(0, 7);
  const { rate, paid, status } = fees.due(finance(), person.id, month, today);
  if (!rate || paid) return null;
  const day = +today.slice(-2);
  const title =
    status === "Vencida"
      ? "Cuota vencida"
      : day === 10
        ? "Tu cuota vence hoy"
        : day === 9
          ? "Tu cuota vence mañana"
          : "Tu cuota vence el día 10";
  const storageKey = "mitFeeNotice:" + person.id;
  const stamp = month + ":" + title;
  return {
    storageKey,
    stamp,
    title,
    month,
    unread: localStorage.getItem(storageKey) !== stamp,
  };
}
function feeNoticeRow() {
  const reminder = feeReminder();
  if (!reminder) return "";
  return `<button type="button" class="feeNotice" data-act="fees"><span class="badge">${icon("wallet")}</span><span class="grow"><strong>${reminder.title} ${reminder.unread ? '<i class="new"></i>' : ""}</strong><small>${monthLabel(reminder.month)} · Ver mi cuota</small></span>${icon("chevron-right")}</button>`;
}
const pushFlag = sessionKey + ":push";
const canPush = () =>
  cloud &&
  window.isSecureContext &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;
function pushPanel() {
  if (!key || !cloud || (page !== 4 && (page || state.coach || localStorage.getItem(pushFlag)))) return "";
  if (!canPush())
    return "<p>Para recibir avisos en iPhone, agregá MIT a la pantalla de inicio y abrila desde ahí. En Android, usá Chrome actualizado.</p>";
  const active =
    Notification.permission === "granted" && localStorage.getItem(pushFlag);
  return `<div class="goal"><strong>Notificaciones en este dispositivo</strong><p>${Notification.permission === "denied" ? "Permití las notificaciones de MIT en los ajustes del dispositivo." : "Recibí los nuevos récords y avisos del gimnasio aunque la app esté cerrada."}</p>${active || Notification.permission !== "denied" ? btn("push", active ? "Desactivar" : "Activar notificaciones", "bell", "soft") : ""}</div>`;
}
// Al iniciar sesión cambia la clave de sesión y se quitan las suscripciones
// anteriores en el servidor. Volver a vincular solo el dispositivo autorizado.
let linkedPush = "";
async function syncPush() {
  const token = key;
  if (!token || !cloud || !canPush() || !localStorage.getItem(pushFlag) ||
      linkedPush === token || !navigator.onLine) return;
  linkedPush = token;
  try {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (key !== token || !localStorage.getItem(pushFlag)) return;
    if (!sub || Notification.permission !== "granted") {
      localStorage.removeItem(pushFlag);
      linkedPush = "";
      if (!modal.open) render();
      return;
    }
    await pushRequest("on",sub.endpoint,token);
  } catch {
    linkedPush = "";
  }
}
async function pushRequest(action, endpoint, token = key) {
  const response = await fetch(cloud.content + "/functions/v1/mit-push", {
    method: "POST",
    body: JSON.stringify({ token, action, endpoint }),
    redirect: "error",
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw Error("No se pudo conectar con las notificaciones.");
  return response.json();
}
async function stopPush() {
  linkedPush = "";
  localStorage.removeItem(pushFlag);
  if (!canPush()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager?.getSubscription();
  if (!sub) return;
  const off = pushRequest("off", sub.endpoint).catch(() => false);
  const removed = await sub.unsubscribe();
  if (!removed && !(await off))
    throw Error("Revisá los permisos de notificaciones.");
}
async function togglePush(el) {
  const token = key;
  if (!token || !canPush()) return;
  el.disabled = true;
  try {
    if (localStorage.getItem(pushFlag) && Notification.permission === "granted") await stopPush();
    else {
      if ((await Notification.requestPermission()) !== "granted") return;
      const publicKey = await pushRequest("key", undefined, token);
      const reg = await navigator.serviceWorker.ready;
      const applicationServerKey = Uint8Array.from(
        atob(publicKey.replaceAll("-", "+").replaceAll("_", "/") + "="),
        (c) => c.charCodeAt(0),
      );
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
      try {
        if (token !== localStorage.getItem(sessionKey)) throw Error();
        await pushRequest("on", sub.endpoint, token);
        localStorage.setItem(pushFlag, "1");
        linkedPush = token;
        toast("Vas a recibir los avisos de MIT en este dispositivo.");
      } catch (e) {
        await sub.unsubscribe();
        throw e;
      }
    }
  } catch {
    toast(
      "No se pudo cambiar el permiso. Revisá la conexión y los ajustes del celular.",
    );
  } finally {
    render();
  }
}
const scheduleNotices = ["Feriado", "Cierre", "Cambio de horario"];
const photoSrc = (photo) => "data:image/jpeg;base64," + photo;
const photoCache = new Map();
function getNoticePhoto(n) {
  if (!key) return Promise.resolve(n.photo);
  const k = n.id + ":" + n.stamp;
  if (!photoCache.has(k)) {
    const task = request({action:"news_photo", data:[n.id, n.stamp]})
      .then(({photo}) => {
        if (!photo) throw Error("Foto no disponible");
        return photo;
      }).catch((e) => { photoCache.delete(k); throw e; });
    photoCache.set(k, task);
  }
  return photoCache.get(k);
}
function showPhoto(img, n) {
  getNoticePhoto(n).then((photo) => {
    if (img.isConnected && photo && noticeStore.expiry(n) > Date.now())
      img.src = photoSrc(photo);
  }).catch(() => { img.alt = "Foto no disponible. Volvé a abrir el aviso."; });
}
async function preparePhoto(file) {
  if (file.size > 20000000 || !/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type))
    throw Error("Elegí una foto de hasta 20 MB en un formato compatible, como JPG o PNG.");
  const image = new Image();
  image.src = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error("No se pudo leer la foto."));
    reader.readAsDataURL(file);
  });
  try { await image.decode(); }
  catch { throw Error("No se pudo abrir la foto. Probá con JPG o PNG."); }
  const canvas = document.createElement("canvas");
  for (const side of [1440, 1100, 850, 620]) {
    const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const photo = canvas.toDataURL("image/jpeg", 0.84).split(",")[1];
    if (photo?.startsWith("/9j/") && photo.length <= 400000) return photo;
  }
  throw Error("No se pudo reducir la foto. Elegí otra imagen.");
}
function noticeDeadline(n) {
  return "Hasta el " + new Date(noticeStore.expiry(n)).toLocaleString("es-AR", {
    day:"numeric", month:"short", hour:"2-digit", minute:"2-digit",
    timeZone:"America/Argentina/Buenos_Aires",
  });
}
let expiryTimer;
function syncNotices() {
  clearTimeout(expiryTimer);
  const live = new Set(state.news.map((n) => n.id + ":" + n.stamp));
  for (const k of photoCache.keys()) if (!live.has(k)) photoCache.delete(k);
  for (const img of document.querySelectorAll("#root img[data-notice]")) {
    const n = state.news.find((x) => x.id === img.dataset.notice);
    if (n) showPhoto(img, n);
  }
  if (state.news.length) expiryTimer = setTimeout(expireNotices,
    Math.max(0,Math.min(...state.news.map(noticeStore.expiry))-Date.now()+5));
}
function expireNotices() {
  const live = noticeStore.active(state.news);
  if (live.length === state.news.length) return;
  if (modal.open && modal.querySelector("[data-open-notice]") &&
      !live.some((n) => n.id === modal.querySelector("[data-open-notice]").dataset.openNotice)) {
    modal.close();
    modal.replaceChildren();
    toast("El aviso cumplió 24 horas.");
  }
  state.news = live;
  if (state === demo && !key) localStorage.demoMIT = JSON.stringify(state);
  render();
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && (!key || state !== demo)) expireNotices();
});
function noticeForm(n) {
  let photo, busy = false;
  const hasImage = () => photo === undefined ? !!n?.hasPhoto : !!photo;
  const match = n?.title.match(/^(Feriado|Cierre|Cambio de horario) · (\d{2}\/\d{2}\/\d{4})$/);
  const kind = match?.[1] || "";
  const affected = match ? match[2].split("/").reverse().join("-") : fees.today();
  popup(
    n ? "Editar aviso" : "Publicar aviso",
    `<small ${n ? 'data-open-notice="' + esc(n.id) + '"' : ""}>${n ? noticeDeadline(n) + " · Editar conserva el vencimiento." : "Visible durante 24 horas desde la publicación."}</small><label>Tipo de aviso<select name="kind"><option value="">General</option>${scheduleNotices.map((k) => `<option ${k === kind ? "selected" : ""}>${k}</option>`).join("")}</select></label>` +
      field("Título", "title", match ? "" : n?.title) +
      field("Fecha afectada", "affected", affected, "date") +
      `<small id="noticeHint">Se publicará en Avisos. Los turnos y horarios se mantienen.</small>
      <label>Mensaje<textarea name="body" maxlength="2000">${esc(n?.body || "")}</textarea></label>
      <div class="photoBox">
        <img class="noticeImage" alt="Vista previa de la foto" hidden>
        <input id="noticeFile" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif" hidden>
        <button type="button" class="soft" id="pickPhoto">${icon("image-plus")}<span>Agregar foto</span></button>
        <button type="button" class="link" id="dropPhoto" hidden>Quitar foto</button>
        <small aria-live="polite"></small>
      </div>` +
      remove("news", n?.id),
    (d) => {
      if (busy) throw Error("Esperá a que se prepare la foto.");
      const title = d.kind ? d.kind + " · " + when(d.affected) : d.title.trim();
      if (!hasImage() && (!title || !d.body.trim())) throw Error("Completá el título y el mensaje o agregá una foto.");
      return save("news", [{op:n ? "edit" : "create", id:n?.id, title:title || "Foto del gimnasio",
        body:d.body.trim() || "Foto adjunta", photo}]);
    },
    n ? "Guardar cambios" : "Publicar",
  );
  const form = modal.querySelector("form"), f = form.elements;
  const file = $("#noticeFile"), pick = $("#pickPhoto"), drop = $("#dropPhoto"),
    message = form.querySelector(".photoBox small");
  let preview = form.querySelector(".noticeImage");
  f.title.required = false;
  function display() {
    pick.querySelector("span").textContent = hasImage() ? "Cambiar foto" : "Agregar foto";
    drop.hidden = !hasImage();
    preview.hidden = !hasImage();
    if (photo) preview.src = photoSrc(photo);
    else if (hasImage()) showPhoto(preview, n);
    else preview.removeAttribute("src");
  }
  function replacePhoto(value) {
    photo = value;
    const fresh = preview.cloneNode(false);
    preview.replaceWith(fresh);
    preview = fresh;
    message.textContent = "";
    display();
  }
  pick.onclick = () => file.click();
  drop.onclick = () => replacePhoto(null);
  file.onchange = async () => {
    const selected = file.files[0];
    if (!selected) return;
    file.value = "";
    busy = pick.disabled = drop.disabled = form.querySelector("button.primary").disabled = true;
    message.textContent = "Preparando foto…";
    try { replacePhoto(await preparePhoto(selected)); }
    catch (err) { message.textContent = err.message; }
    finally { busy = pick.disabled = drop.disabled = form.querySelector("button.primary").disabled = false; }
  };
  display();
  const change = () => {
    const special = !!f.kind.value;
    f.title.disabled = special;
    f.affected.disabled = !special;
    f.title.parentElement.style.display = special ? "none" : "";
    f.affected.parentElement.style.display = special ? "" : "none";
    $("#noticeHint").style.display = special ? "" : "none";
    f.body.placeholder = {
      Feriado: "Indicá si el gimnasio abre y en qué horario.",
      Cierre: "Indicá cuándo vuelve a abrir el gimnasio.",
      "Cambio de horario": "Indicá los nuevos horarios de apertura y cierre.",
    }[f.kind.value] || "";
  };
  f.kind.onchange = change;
  change();
}
const viewers = (id, people = state.people) =>
  people.filter((p) => p.read?.includes(id)).sort((a,b) => a.name.localeCompare(b.name,"es"));
function viewerList(id, people) {
  const list = viewers(id, people);
  return `<strong>Visto por ${list.length} de ${people.length} alumnos</strong>
    ${list.map((p) => `<div class="row">${icon("check-check")}${esc(p.name)}</div>`).join("") || empty("Todavía nadie abrió el aviso.")}`;
}
async function refreshViewers(el) {
  if (!key || !isTrainer()) return;
  const auth = key, id = el.dataset.openNotice;
  const latest = await request({}, auth);
  if (key !== auth || !el.isConnected || !modal.open || !latest.coach || latest.admin) return;
  if (!latest.news.some((n) => n.id === id)) {
    modal.close();
    toast("El aviso ya no está disponible.");
    return;
  }
  el.innerHTML = viewerList(id,latest.people);
  const count = document.querySelector('[data-act="viewers:' + id + '"]');
  if (count) count.textContent = "Visto por " + viewers(id,latest.people).length;
  lucide.createIcons();
}
setInterval(() => {
  const alerts = $(".turnAlerts");
  if (alerts && !document.hidden && !state.coach && !modal.open) {
    const html = upcoming();
    if (alerts.dataset.last !== html) {
      alerts.dataset.last = html;
      alerts.innerHTML = html;
      lucide.createIcons();
    }
  }
}, 30000);
function notices() {
  const personalNotice = feeNoticeRow() + `<div class="turnAlerts">${upcoming()}</div>`;
  return `<section>${head("Avisos", 4, page ? "" : "Ver todos")}${pushPanel()}${personalNotice}${!state.coach && state.news.length ? "<small>Al abrir un aviso, el entrenador verá que lo viste.</small>" : ""}${
    state.news
      .map(n => noticeStore.forReader(n, state.coach ? null : person?.id))
      .slice(0, page ? undefined : 2)
      .map(
        (n) =>
          `<div class="row">${n.hasPhoto ? `<button class="noticeThumb" data-act="notice:${n.id}"><img data-notice="${n.id}" alt="Ver foto"></button>` : `<div class="badge">${icon(scheduleNotices.some((k) => n.title.startsWith(k + " · ")) ? "calendar-clock" : "megaphone")}</div>`}<button class="grow notice" data-act="notice:${n.id}"><strong>${esc(n.title)} ${!state.coach && person && !person.read.includes(n.id) ? '<i class="new"></i>' : ""}</strong><small>${esc(n.body)}</small><small>${noticeDeadline(n)}</small></button>${small("notice:" + n.id, isTrainer() ? "pencil" : "chevron-right", isTrainer() ? "Editar aviso" : "Abrir aviso")}</div>${isTrainer() ? btn("viewers:" + n.id, "Visto por " + viewers(n.id).length, "eye", "link viewerCount") : ""}`,
      )
      .join("") || (feeNoticeRow() || upcoming() ? "" : empty("Sin avisos."))
  }${isTrainer() ? btn("notice", "Publicar aviso", "plus", "soft") : ""}</section>`;
}
demo.records ??= metrics.slice(0, 3).flatMap((title, j) =>
  ["Sofía R.", "Franco D.", "Mateo G."].map((athlete, i) => ({
    id: uid(),
    athlete,
    title,
    date: date(-i - j - 1),
    division: i === 0 ? "Femenino" : "Masculino",
    value: 75 + 35 * j + 12.5 * i,
  })),
);
const recordExercises = [
  "Peso muerto",
  "Sentadilla",
  "Press de banca",
  "Press militar",
  "Remo con barra",
  "Prensa de piernas",
  "Dominadas",
];
const isTrainer = () => state.coach && !state.admin;
const normalizeTitle = (t) => t.trim().replace(/\s+/g, " ").toLowerCase();
function recordExerciseNames() {
  const names = new Map(recordExercises.map((t) => [normalizeTitle(t), t]));
  for (const r of state.records)
    if (!/^hip\s*thr?ust$/i.test(normalizeTitle(r.title)) && !names.has(normalizeTitle(r.title)))
      names.set(normalizeTitle(r.title), r.title);
  return [...names.values()];
}
const marksFor = (title) =>
  state.records
    .filter((r) => normalizeTitle(r.title) === normalizeTitle(title))
    .sort((x, y) => y.value - x.value || x.date.localeCompare(y.date));
const weight = (v) => `${v.toLocaleString("es-AR")} kg`;
const isPullUp = title => normalizeTitle(title) === "dominadas";
const markText = r => isPullUp(r.title) ? r.value + (r.value === 1 ? " rep" : " reps") : weight(r.value);
const when = (d) => d.split("-").reverse().join("/");
let category = "";
const divisions = ["Femenino", "Masculino"];
function divisionLeader(rows, division) {
  const group = rows.filter((r) => r.division === division),
    best = group[0]?.value;
  const names = [
    ...new Set(group.filter((r) => r.value === best).map((r) => r.athlete)),
  ];
  return `<span class="division"><span><small>${division === "Femenino" ? "Mujeres" : "Hombres"} · 1.º</small><b>${best ? esc(names.join(" · ")) : "Sin marca"}</b></span><span class="best">${best ? markText(group[0]) : "—"}</span></span>`;
}
function ranking(rows, division, edit) {
  const marks = rows.filter((r) => (r.division || "") === division);
  if (!marks.length) return "";
  let rank = 0;
  return `<table><caption>${division || "Marcas anteriores · Categoría pendiente"}</caption><thead><tr><th>Puesto</th><th>Atleta</th><th>Marca</th><th>Fecha</th>${edit ? "<th>Editar</th>" : ""}</tr></thead><tbody>${marks
    .map((r, k) => {
      if (!k || marks[k - 1].value !== r.value) rank = k + 1;
      return `<tr><td>${division ? `<b class="rank rank${rank}">${rank}°</b>` : "—"}</td><td>${esc(r.athlete)}</td><td>${markText(r)}</td><td>${when(r.date)}</td>${edit ? `<td>${small("record:" + r.id, "pencil", "Editar marca de " + esc(r.athlete))}</td>` : ""}</tr>`;
    })
    .join("")}</tbody></table>`;
}
function records() {
  const groups = recordExerciseNames(),
    edit = isTrainer();
  if (!groups.includes(category)) category = "";
  return `<section class="board">${head("Récords del gimnasio", 5)}
 <p>${!key ? "Datos de ejemplo. " : ""}Tocá un ejercicio para ver ambas clasificaciones. Solo el entrenador puede modificar las marcas.</p>
 ${edit && !state.people.length ? empty("Agregá un alumno desde el panel para publicar la primera marca.") : ""}
 <div class="leaders">${groups
   .map((title, i) => {
     const rows = marksFor(title),
       open = title === category;
     return `<div class="event ${open ? "expanded" : ""}"><div class="eventHead"><button type="button" class="eventToggle" data-act="event:${i}" aria-expanded="${open}">
 <span class="grow"><strong>${icon("trophy")}${esc(title)}</strong>${divisions.map((d) => divisionLeader(rows, d)).join("")}${rows.some((r) => !r.division) ? "<small>Hay marcas sin categoría</small>" : ""}</span>
 ${icon(open ? "chevron-up" : "chevron-down")}</button>
 ${edit && state.people.length ? small("newMark:" + i, "plus", "Nueva marca de " + esc(title)) : ""}</div>
 ${open ? `<div class="details">${rows.length ? [...divisions, ""].map((d) => ranking(rows, d, edit)).join("") : empty("Todavía no hay marcas para este ejercicio.")}${edit && state.people.length ? btn("newMark:" + i, "Registrar marca", "plus", "soft") : ""}</div>` : ""}</div>`;
   })
   .join("")}</div></section>`;
}
const shortName = (name) =>
  name
    .trim()
    .split(/\s+/)
    .map((n, i) => (i === 0 ? n : n[0] + "."))
    .join(" ")
    .slice(0, 70);
function recordDivision(studentId, previous) {
  const sex = state.people.find((p) => p.id === studentId)?.profile?.sex;
  if (divisions.includes(sex)) return sex;
  return previous && (previous.student || "") === studentId
    ? previous.division
    : null;
}
function recordHint(studentId, previous) {
  const division = recordDivision(studentId, previous);
  if (division)
    return (
      "Se publicará en " +
      (division === "Femenino" ? "Mujeres" : "Hombres") +
      "."
    );
  return studentId
    ? "Para publicar, la ficha del alumno debe indicar Femenino o Masculino en Sexo."
    : "";
}
function editRecord(id) {
  if (!isTrainer()) return;
  const r = state.records.find((x) => x.id === id);
  const title = r?.title || category;
  const members = [...state.people].sort((a, b) =>
    a.name.localeCompare(b.name, "es"),
  );
  return popup(
    id ? "Editar marca" : "Registrar marca",
    `<div class="owner"><strong>${esc(title)}</strong>${divisions.map((d) => divisionLeader(marksFor(title), d)).join("")}</div>
 <label>Alumno<select id="recordStudent" name="student" ${r && !r.student ? "" : "required"}><option value="">${r && !r.student ? "Conservar marca anterior" : "Elegí un alumno"}</option>${members.map((p) => `<option value="${p.id}" ${p.id === r?.student ? "selected" : ""}>${esc(p.name)}${members.filter((x) => x.name === p.name).length > 1 ? " · " + p.id.slice(-6) : ""}</option>`).join("")}</select></label>` +
      `<small id="recordHint" data-previous="${esc(id || "")}" aria-live="polite">${recordHint(r?.student || "", r)}</small>` +
      field("Nombre o alias visible para todos", "athlete", r?.athlete) +
      field(
        isPullUp(title) ? "Repeticiones consecutivas en una serie" : "Marca en kg",
        "value",
        r?.value,
        "number",
        isPullUp(title) ? 'min="1" max="1500" step="1" inputmode="numeric"' : 'min="0.01" max="1500" step="0.01"',
      ) +
      field("Fecha", "date", r?.date || date(), "date", `max="${date()}"`) +
      (id
        ? remove("records", id)
        : "<small>Si es la primera marca o supera el récord de su categoría, los alumnos recibirán un aviso. Los empates no generan avisos.</small>"),
    async (d) => {
      const division = recordDivision(d.student, r);
      if (!division)
        throw Error(
          recordHint(d.student, r) || "Elegí un alumno con ficha completa.",
        );
      const athlete = d.athlete.trim();
      if (!athlete) throw Error("Completá el nombre público.");
      if (
        !state.people.some((p) => p.id === d.student) &&
        !(r && !r.student && !d.student)
      )
        throw Error("Elegí un alumno.");
      await update(
        "records",
        {
          id: id || uid(),
          student: d.student || null,
          division,
          title,
          athlete,
          value: +d.value,
          date: d.date,
        },
        id,
      );
    },
    id ? "Guardar cambios" : "Publicar",
  );
}
let billMonth = fees.today().slice(0, 7);
const money = (cents) =>
  (cents / 100).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
const monthLabel = (m) => fmt(m + "-01", { month: "long", year: "numeric" });
const finance = () => state.billing || [];
function exampleFees() {
  const month = fees.today().slice(0, 7);
  const rates = fees.offers.map((r) => ({
    ...r,
    kind: "rate",
    month: fees.shift(month, -5),
  }));
  const ledger = [...rates];
  demo.people.slice(0, 2).forEach((p, i) => {
    const plan = rates[1 - i];
    const start = i === 0 ? -5 : -2;
    ledger.push({
      kind: "assign",
      month: fees.shift(month, start),
      student: p.id,
      plan: plan.plan,
    });
    for (let offset = start; offset < (i === 1 ? 1 : 0); offset++) {
      const period = fees.shift(month, offset);
      ledger.push({
        ...plan,
        kind: "pay",
        month: period,
        student: p.id,
        day: period + "-01",
        by: "coach",
        method: i ? "Transferencia" : "Efectivo",
      });
    }
  });
  return ledger;
}
demo.billing ??= exampleFees();
for (const rate of fees.offers)
  if (!demo.billing.some((x) => x.plan === rate.plan))
    demo.billing.push({
      ...rate,
      month: fees.today().slice(0, 7),
      kind: "rate",
    });
function monthBar() {
  const m = fees.today().slice(0, 7);
  const earliest = finance().reduce((v, x) => (x.month < v ? x.month : v), m);
  return `<div class="head month">${billMonth > earliest ? small("feeMonth:-1", "chevron-left", "Mes anterior") : "<span></span>"}<strong>${monthLabel(billMonth)}</strong>${billMonth < (state.coach ? fees.shift(m, 1) : m) ? small("feeMonth:1", "chevron-right", "Mes siguiente") : "<span></span>"}</div><small>Pago del 1 al 10 inclusive · Vencida desde el 11</small>`;
}
function feeStatus(status) {
  return `<span class="feeBadge ${status === "Pagada" ? "settled" : status === "Vencida" ? "late" : ""}">${status}</span>`;
}
function whatsappOptions() {
  if (!key || !person.phone || state.coach) return "";
  return `<section class="accounts"><h2>Avisos por WhatsApp</h2>
  <p>MIT Entrenamiento y Salud podrá avisarte al +${esc(person.phone)} los días 2, 8 y 11 si la cuota del mes sigue impaga. Podés desactivarlo acá cuando quieras.</p>
  <small>El gimnasio está preparando el envío. Tu elección queda guardada.</small>
  ${state.wa ? btn("feeWaOff", "Desactivar avisos de cuota", "bell-off", "outline") : btn("feeWaOn", "Quiero recibir avisos por WhatsApp", "message-circle", "soft")}</section>`;
}
function studentFee() {
  const { paid, rate, cents, status } = fees.due(
    finance(),
    person.id,
    billMonth,
  );
  const plan = paid || rate;
  const personalInfo = personalTerms(plan);
  const history = finance()
    .filter((x) => x.student === person.id && ["pay", "void"].includes(x.kind))
    .reverse();
  return `<section class="accounts">${monthBar()}<div class="feeCard">${feeStatus(status)}<h2>${plan ? esc(plan.title) : "Consultá al entrenador"}</h2>${personalInfo}
 ${plan ? `<strong>${money(cents)}</strong><small>${paid ? esc(paid.method) + " · " + fmt(paid.day) : "Vence el 10 de " + monthLabel(billMonth)}</small>` : ""}</div>
 ${!paid && rate ? "<p>Pagá al entrenador en efectivo o por transferencia. Cuando confirme el pago, lo vas a ver en tu historial. Si ya pagaste, consultale antes de volver a pagar.</p>" : ""}
 </section>${subscriptions()}${whatsappOptions()}<section><h2>Historial de pagos</h2>${history.map(paymentLine).join("") || empty("No hay pagos registrados.")}</section>`;
}
function paymentLine(x) {
  return `<div class="row"><div class="grow"><strong>${monthLabel(x.month)}</strong><small>${fmt(x.day)} · ${x.kind === "void" ? "Registro anulado" : esc(x.method)}${state.coach ? " · " + (x.by === "admin" ? "Admin" : "Entrenador") : ""}</small></div>${x.kind === "pay" ? money(x.cents) : ""}</div>`;
}
function memberChart(series) {
  const last = series.at(-1),
    previous = series.at(-2);
  const high = Math.max(1, ...series.map((x) => x.members));
  const diff = previous ? last.members - previous.members : 0;
  return `<section class="members"><div class="head"><h2>Evolución de socios</h2><strong>${last.members} ${last.members === 1 ? "socio" : "socios"}</strong></div>
 <small>${monthLabel(last.month)}${previous ? " · " + (diff === 0 ? "Sin cambios respecto del mes anterior" : (diff > 0 ? "+" : "") + diff + " respecto del mes anterior") : ""}</small>
 <div class="bars">${series.map((x) => `<button type="button" data-act="feePeriod:${x.month}" aria-label="${monthLabel(x.month)}, ${x.members} socios, ${x.active} activos" aria-pressed="${x.month === billMonth}"><span class="column"><span style="height:${(100 * x.members) / high}%"><b>${x.members}</b><i style="height:${(100 * x.active) / (x.members || 1)}%"></i></span></span>${fmt(x.month + "-01", { month: "short" })}</button>`).join("")}</div>
 <div class="legend"><span>${last.active} con actividad</span><span>${last.members - last.active} sin actividad</span></div>
 <small>Se cuentan los alumnos con membresía asignada o cuota pagada. Un socio figura como activo si registró asistencia o completó una rutina ese mes.</small>
 ${series.length === 1 ? "<small>El gráfico se ampliará al registrar más meses.</small>" : ""}</section>`;
}
function incomePanel(r) {
  const methods = [...new Set(r.receipts.map((x) => x.method))]
    .map((method) => ({
      method,
      total: r.receipts.reduce(
        (sum, x) => sum + (x.method === method ? x.cents : 0),
        0,
      ),
    }))
    .filter((x) => x.total);
  const names = new Map(state.people.map((p) => [p.id, p.name]));
  return `<div class="income"><small>Ingresos registrados en ${monthLabel(billMonth)}</small><strong>${money(r.income)}</strong>
 ${methods.length ? `<div class="methodTotals">${methods.map((x) => `<span>${esc(x.method)} <b>${money(x.total)}</b></span>`).join("")}</div>` : "<small>Sin cobros registrados.</small>"}</div>
 ${
   r.receipts.length
     ? `<details class="balance"><summary>Ver cobros (${r.receipts.length})</summary>
 <small>Por fecha de registro. Incluye cuotas atrasadas y excluye cobros anulados.</small>
 ${r.receipts.map((x) => `<div class="row"><div class="grow"><strong>${esc(names.get(x.student) || "Alumno")}</strong><small>${fmt(x.day)} · ${esc(x.method)} · Cuota de ${monthLabel(x.month)}</small></div><b>${money(x.cents)}</b></div>`).join("")}</details>`
     : ""
 }`;
}
function balancePanel(r) {
  return `<details class="balance"><summary>Saldo pendiente acumulado · ${money(r.outstanding)}</summary>
 <small>Cuotas aún impagas hasta ${monthLabel(billMonth)}. Importe vencido de ese total · ${money(r.late)}.</small>
 ${r.open.map((x) => `<button class="feeRow debt" data-act="feeDebt:${x.p.id}:${x.month}"><span class="grow"><strong>${esc(x.p.name)}</strong><small>${monthLabel(x.month)} · ${money(x.cents)}</small></span>${feeStatus(x.status)}${icon("chevron-right")}</button>`).join("") || empty("Sin cuotas pendientes.")}</details>`;
}
let feeFilter = "all",
  feeQuery = "";
function filterFees() {
  let count = 0;
  for (const row of document.querySelectorAll("#studentFees .feeRow")) {
    const matches =
      feeFilter === "all" || row.dataset.filters.split(" ").includes(feeFilter);
    row.hidden =
      !matches ||
      !normalizeTitle(row.querySelector("strong").textContent).includes(
        normalizeTitle(feeQuery),
      );
    if (!row.hidden) count++;
  }
  if ($("#noFees")) $("#noFees").hidden = count !== 0;
}
function billingPage() {
  if (!state.coach) return studentFee();
  const list = finance(),
    rates = fees.rates(list, billMonth),
    m = fees.today().slice(0, 7);
  const r = fees.report(list, state.people, billMonth),
    { rows, future } = r;
  const filters = [
    ["all", "Todos"],
    ["none", "Sin membresía"],
    ["paused","Pausadas"],["ended","Bajas"],["asked","Por confirmar"],
    ...(future
      ? []
      : [
          ["active", "Socios activos"],
          ["inactive", "Socios sin actividad"],
          ["paid", "Cuotas pagadas"],
          ["pending", "Por cobrar"],
          ["late", "Cuotas vencidas"],
        ]),
  ];
  return (
    requestsPanel() +
    `<section class="accounts overview">${monthBar()}
 ${future ? "" : incomePanel(r)}
 <div class="totals">${future ? "" : `<div>Cuotas pagadas<b>${money(r.paid)}</b></div>`}<div>${future ? "Previsto" : "Por cobrar"}<b>${money(r.pending)}</b></div></div>
 <small>Cuotas de ${monthLabel(billMonth)} · Pagadas (${rows.filter((x) => x.paid).length}) · Vencidas (${rows.filter((x) => x.status === "Vencida").length}) · ${rows.filter((x) => !x.member).length} sin membresía</small>
 ${future ? "" : balancePanel(r)}</section>${future ? "" : memberChart(r.series)}
 <section class="accounts"><div class="head"><h2>Membresías</h2>${billMonth >= m ? btn("feeRate", "Nueva", "plus", "soft") : ""}</div>
 ${rates.map((r) => `<div class="row"><div class="grow"><strong>${esc(r.title)}</strong><small>${money(r.cents)} por mes</small></div>${billMonth >= m ? small("feeRate:" + r.plan, "pencil", "Editar membresía") : ""}</div>`).join("") || empty("Todavía no hay membresías para este mes.")}
 <small>Registrá cada pago en la ficha de la cuota después de recibir el efectivo o verificar la transferencia.</small></section><section class="accounts" id="studentFees"><h2>Cuotas de alumnos</h2>
 ${rows.length ? `<div class="feeTools"><input id="feeSearch" type="search" placeholder="Buscar alumno" aria-label="Buscar alumno" value="${esc(feeQuery)}"><select id="feeFilter" aria-label="Filtrar alumnos">${filters.map(([id, label]) => `<option value="${id}" ${feeFilter === id ? "selected" : ""}>${label}</option>`).join("")}</select></div><p id="noFees" hidden>Sin coincidencias.</p>` : ""}
 ${rows.map(({ p, rate, paid, status, cents, member, active }) => `<button class="feeRow" data-filters="${p.membership?.mode || (state.requests?.[p.id] ? "asked" : "")} ${member ? (active ? "active" : "inactive") : "none"} ${paid ? "paid" : rate ? "pending" : ""} ${status === "Vencida" ? "late" : ""}" data-act="feePerson:${esc(p.id)}"><span class="grow"><strong>${esc(p.name)}</strong><small>${memberLabel(p)}</small><small>${cents ? esc((paid || rate).title) + " · " + money(cents) : "Sin asignar"}</small>${member && !future ? `<small>${active ? "Con actividad" : "Sin actividad"} este mes</small>` : ""}</span>${feeStatus(status)}${icon("chevron-right")}</button>`).join("") || empty("Agregá alumnos para asignarles una membresía.")}</section>`
  );
}
function postFee(event) {
  const data = { month: billMonth, ...event };
  const verified = fees.apply(
    finance(),
    data,
    state.people,
    state.admin ? "admin" : "coach",
  );
  return save("billing", [verified]);
}
function editRate(plan) {
  const r = fees.rates(finance(), billMonth).find((x) => x.plan === plan);
  return popup(
    r ? "Editar membresía" : "Nueva membresía",
    `<div class="financeForm">${field("Nombre", "title", r?.title || "")}${field("Precio mensual en pesos", "price", r ? r.cents / 100 : "", "number", 'min="0.01" max="999999999.99" step="0.01" inputmode="decimal"')}
 <p>Vigente desde ${monthLabel(billMonth)}. Se aplica a las cuotas sin pagar. Las ya pagadas conservan su importe.</p></div>`,
    (d) =>
      postFee({
        kind: "rate",
        title: d.title.trim(),
        plan: r?.plan || uid(),
        cents: Math.round(+d.price * 100),
      }),
  );
}
function personalTerms(rate) {
  if (!fees.personal(rate?.plan)) return "";
  const n=fees.quota(rate.plan);
  return `<small>Personalizada · ${n} ${n===1?"día":"días"} por semana</small>`;
}
function editPersonalFee(id) {
  const student=state.people.find(p=>p.id===id);
  const {rate,paid}=fees.due(finance(),id,billMonth);
  if (!isTrainer() || !student || student.membership || paid || billMonth<fees.today().slice(0,7)) return;
  const existing=fees.personal(rate?.plan);
  return popup(existing?"Editar membresía personalizada":"Membresía personalizada",
    `<div class="financeForm"><strong>${esc(student.name)} · ${monthLabel(billMonth)}</strong>
    <label>Nombre<input required name="title" maxlength="55" value="${existing?esc(rate.title):"Personalizada"}"></label>
    ${field("Precio mensual en pesos","price",existing?rate.cents/100:"","number",'min="0.01" max="999999999.99" step="0.01" inputmode="decimal"')}
    ${choices("Días por semana","days",["1","2","3","4","5","6","7"],String(fees.quota(rate?.plan)||2))}
    <small>Solo para este alumno. Al guardar, queda confirmada desde el mes elegido y se mantiene hasta el próximo cambio. Reemplaza la membresía anterior y cualquier solicitud pendiente.</small></div>`,
    d=>postFee({kind:"assign",student:id,plan:"personal-"+d.days,title:d.title.trim(),cents:Math.round(+d.price*100)}),
    "Confirmar membresía");
}
function manageFee(id) {
  const student = state.people.find((p) => p.id === id);
  const list = finance(),
    m = fees.today().slice(0, 7),
    rates = fees.rates(list, billMonth);
  const { paid, rate, status, cents } = fees.due(list, id, billMonth);
  const history = list
    .filter((x) => x.student === id && ["pay", "void"].includes(x.kind))
    .reverse();
  const period = monthLabel(billMonth);
  const body = `<div class="financeForm"><div class="head"><strong>${period}</strong>${feeStatus(status)}</div>
 ${cents ? `<p>${esc((paid || rate).title)} · <b>${money(cents)}</b></p>${personalTerms(paid || rate)}` : ""}
 ${isTrainer() && !student.membership && !paid && billMonth>=m ? btn("feePersonal:"+id,fees.personal(rate?.plan)?"Editar personalizada":"Membresía personalizada","pencil","soft") : ""}
 ${!student.membership && !paid && billMonth >= m ? (rates.length ? `<label>Membresía desde este mes<select name="feePlan">${fees.personal(rate?.plan)?'<option value="keep" selected>Mantener personalizada</option>':""}<option value="">Sin membresía</option>${rates.map((r) => `<option value="${esc(r.plan)}" ${rate?.plan === r.plan ? "selected" : ""}>${esc(r.title)} · ${money(r.cents)}</option>`).join("")}</select></label><small>La selección se mantiene en los meses siguientes hasta el próximo cambio. Para una alta después del 10 podés seleccionar el mes siguiente desde Cuotas.</small>${btn("feeAssign:" + id, "Guardar membresía", "check", "soft")}` : empty("Creá una membresía para comenzar.")) : ""}
 ${paid ? btn("feeVoid:" + id, "Anular registro de pago", "undo-2", "outline") : rate && billMonth <= m ? btn("feePay:" + id, "Registrar pago", "wallet", "primary") : ""}
 ${history.length ? "<h2>Historial</h2>" + history.map(paymentLine).join("") : ""}</div>${lifecycleTools(student)}`;
  popup(student.name, body);
}
function feeAction(a, id, period) {
  if (a === "fees") {
    feeQuery = "";
    feeFilter = "all";
    const reminder = feeReminder();
    if (reminder) localStorage.setItem(reminder.storageKey, reminder.stamp);
    billMonth = fees.today().slice(0, 7);
    page = 7;
    modal.close();
    window.scrollTo(0, 0);
    return render();
  }
  if (a === "feeMonth" || (state.coach && a === "feePeriod")) {
    billMonth = a === "feeMonth" ? fees.shift(billMonth, +id) : id;
    feeFilter = "all";
    feeQuery = "";
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (!state.coach && key && (a === "feeWaOn" || a === "feeWaOff"))
    return save("wa", a === "feeWaOn");
  if (!state.coach) return;
  if (a === "feeDebt") {
    billMonth = period;
    feeFilter = "all";
    feeQuery = "";
    render();
    window.scrollTo(0, 0);
    return manageFee(id);
  }
  if (a === "feeRate") return editRate(id);
  if (a === "feePerson") return manageFee(id);
  if (a === "feePersonal") return editPersonalFee(id);
  if (a === "feeAssign" && modal.querySelector("[name=feePlan]").value==="keep") return manageFee(id);
  if (a === "feeAssign")
    return postFee({
      kind: "assign",
      student: id,
      plan: modal.querySelector("[name=feePlan]").value,
    });
  const { cents, paid, rate } = fees.due(finance(), id, billMonth);
  const title = `<p>${esc(state.people.find((p) => p.id === id).name)} · ${monthLabel(billMonth)}</p><p>${esc((paid || rate).title)} · <strong>${money(cents)}</strong></p>`;
  if (a === "feePay")
    return popup(
      "Registrar pago",
      `<div class="financeForm">${title}${choices("Medio de pago", "method", fees.methods)}<p>Confirmá solo si ya recibiste el importe completo. Este registro no mueve dinero.</p></div>`,
      (d) => postFee({ kind: "pay", student: id, cents, method: d.method }),
      "Confirmar pago recibido",
    );
  if (a === "feeVoid")
    return popup(
      "Anular registro",
      title +
        "<p>La cuota volverá a quedar pendiente. Esta acción no devuelve dinero.</p>",
      () => postFee({ kind: "void", student: id }),
      "Anular registro",
    );
}
let focusGroup = "",
  reviewDay = "";
const elapsedDays = (from, to) =>
  (Date.parse(to) - Date.parse(from)) / 86400000;
function followUp(today = fees.today()) {
  const month = today.slice(0, 7),
    ledger = finance(),
    rates = ledger.filter((e) => e.kind === "rate");
  const groups = {
    new: {
      label: "Sin plan",
      icon: "clipboard-plus",
      hint: "Alumnos que necesitan su primera rutina o una nueva asignación.",
      rows: [],
    },
    today: {
      label: "Entrenan hoy",
      icon: "calendar-days",
      hint: "Alumnos con rutina programada o asistencia registrada hoy.",
      rows: [],
    },
    idle: {
      label: "Sin actividad",
      icon: "activity",
      hint: "7 días o más sin asistencia ni rutina completada desde la última sesión o la primera asignación conocida.",
      rows: [],
    },
    unpaid: {
      label: "Cuotas pendientes",
      icon: "wallet",
      hint: "Cuotas sin pagar hasta este mes. Vencen el día 10 de cada mes.",
      rows: [],
    },
  };
  for (const p of state.people) {
    const add = (group, detail, sort, extra = "") =>
      groups[group].rows.push({ p, detail, sort, extra });
    if (!p.membership && p.accessStatus !== "Bloqueado") {
      if (!p.plans.some(plan=>!pilot.expired(plan,today))) add("new", p.plans.length ? "Renovar plan vencido" : "Crear plan", p.name);
      const scheduled = p.plans.filter((plan) => scheduledOn(plan, today));
      if (scheduled.length || p.attendance?.[today]) {
        const pending = scheduled.filter(
          (plan) => !p.done.includes(plan.id + today),
        );
        add(
          "today",
          [
            p.attendance?.[today] && ("Presente · " + p.attendance[today].time + (p.attendance[today].offline?" · Sin conexión":"") +
              (p.attendance[today].slot ? "" : " · Sin turno, recordarle reservar")),
            scheduled.length ? (pending.length
              ? "Pendiente · " + pending.map((x) => x.title).join(", ")
              : "Completado · " + scheduled.map((x) => x.title).join(", ")) : "",
          ].filter(Boolean).join(" · "),
          (pending.length ? "0" : "1") + p.name,
        );
      }
      const last = fees.activityDates(p)
        .filter((d) => /^\d{4}-\d\d-\d\d$/.test(d) && d <= today)
        .sort()
        .at(-1);
      const first = p.plans
        .map((x) => x.assigned)
        .filter(Boolean)
        .sort()[0];
      const days = elapsedDays(last || first, today);
      if (p.plans.length && days >= 7)
        add(
          "idle",
          last
            ? days + " días sin registrar · Última sesión " + fmt(last)
            : "Sin sesiones desde hace " + days + " días",
          last || first,
        );
    }
    const own = ledger.filter((e) => e.student === p.id);
    const start = own.reduce(
      (m, x) => (x.kind === "assign" && x.month < m ? x.month : m),
      month,
    );
    if (own.length)
      for (let m = start; m <= month; m = fees.shift(m, 1)) {
        const { rate, paid, status, cents } = fees.due(
          [...rates, ...own],
          p.id,
          m,
          today,
        );
        if (rate && !paid)
          add(
            "unpaid",
            status + " · " + monthLabel(m) + " · " + money(cents),
            m,
            m,
          );
      }
  }
  for (const group of Object.values(groups))
    group.rows.sort(
      (a, b) =>
        a.sort.localeCompare(b.sort, "es") ||
        a.p.name.localeCompare(b.p.name, "es"),
    );
  return groups;
}
function dashboard() {
  reviewDay = fees.today();
  const groups = followUp(reviewDay);
  const active =
    focusGroup ||
    Object.keys(groups).find((k) => groups[k].rows.length) ||
    "new";
  const group = groups[active];
  return (
    privacyPanel() + requestsPanel() +
    `<section class="follow"><div class="head"><h2>Seguimiento</h2><small>${state.people.length} alumno${state.people.length === 1 ? "" : "s"}</small></div>
 <div class="counters">${Object.entries(groups)
   .map(
     ([k, g]) =>
       `<button data-act="focus:${k}" aria-pressed="${k === active}"><span>${icon(g.icon)}<b>${g.rows.length}</b></span>${g.label}</button>`,
   )
   .join("")}</div>
 <small>${group.hint}</small>
 <div class="followList">${group.rows.map(({ p, detail, extra }) => `<button data-act="follow:${active}:${esc(p.id)}:${esc(extra)}"><span class="grow"><strong>${esc(p.name)}</strong><small>${esc(detail)}</small></span>${icon("chevron-right")}</button>`).join("") || empty("Nada pendiente en esta categoría.")}</div></section>`
  );
}
function openFollow(action) {
  if (!isTrainer()) return;
  const [, group, id, extra] = action.split(":");
  const student = state.people.find((p) => p.id === id);
  if (!student) return;
  if (group === "unpaid") {
    feeFilter = "all";
    feeQuery = "";
    billMonth = extra;
    return manageFee(id);
  }
  studentPanel = true;
  selected = id;
  planIndex = 0;
  chooseMetric(student);
  activityMonth = activityDay = null;
  page = group === "idle" ? 2 : 1;
  if (page === 2) evolutionStudent = id;
  render();
  window.scrollTo(0, 0);
  if (group === "new" && !student.plans.length) return act("plan");
}
function render() {
  if (key && state.localTraining) return renderTraining();
  cacheTraining();
  if (!key && !exploring) return welcomeScreen();
  state.news = noticeStore.active(state.news);
  if (!page) reviewDay = fees.today();
  if (page === 6 && !isTrainer()) page = 0;
  const trainerChart = page === 2 && isTrainer() && state.personal;
  const chartStudent = trainerChart && state.people.find(p => p.id === evolutionStudent);
  if (trainerChart && !chartStudent) evolutionStudent = null;
  const overview = isTrainer() && managing() && page === 1;
  const self = state.coach && !managing();
  person = self
    ? state.personal
    : chartStudent || state.people.find((p) => p.id === selected) || state.people[0];
  if (!self && !trainerChart) selected = person?.id;
  const coach = state.coach;
  let name = state.admin
    ? "Administrador"
    : coach
      ? "Entrenador"
      : person?.name || "Alumno";
  const switcher =
    page === 1 && state.coach && state.personal && !state.admin
      ? `<div class="workspace" role="group" aria-label="Vista del entrenador">${btn("mode:mine", "Mi entrenamiento", "dumbbell", page < 6 && self ? "chosen" : "")}${btn("mode:students", "Panel de alumnos", "users", page >= 6 || self ? "" : "chosen")}${btn("gym", "Gimnasio", "building-2", page === 6 ? "chosen" : "")}${btn("fees", "Cuotas", "wallet", page === 7 ? "chosen" : "")}</div>`
      : "";
  const studentPicker = trainerChart
    ? `<select id="evolutionPerson" aria-label="Ver evolución de">
        <option value="">Mi evolución</option>
        ${[...state.people].sort((a,b) => a.name.trim().localeCompare(b.name.trim(),"es-AR",{sensitivity:"base"}))
          .map(p => `<option value="${esc(p.id)}" ${p === chartStudent ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
      </select>${self ? "" : btn("add", "Alumno", "user-plus", "soft")}`
    : managing() && page < 3 ? `${state.people.length ? `<select id="person" aria-label="Alumno">${state.people.map((p) => `<option value="${p.id}" ${selected === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select>` : ""}${btn("add", "Alumno", "user-plus", "soft")}` : "";
  const plans = () =>
    `<section>${head(self ? "Mis planes" : managing() ? "Planes de " + esc(person.name) : "Planes de entrenamiento", 1)}${isTrainer() && managing() ? `<div class="studentTools">${btn("profile", "Ficha del alumno", "clipboard-list", "soft")}${key ? btn("accessPanel", "Acceso del alumno", "smartphone", "outline") + btn("restoreStudent","Recuperar acceso","key-round","soft") : ""}</div>` : ""}${person.plans.map((p) => `<div class="row"><div class="grow"><strong>${esc(p.title)}</strong><small>${scheduledOn(p) ? "Hoy · " : ""}${weekLabel(p)}</small>${planDeadline(p)}<small>${p.minutes} min · ${p.items?.length ?? p.itemCount} ejercicio${(p.items?.length ?? p.itemCount) === 1 ? "" : "s"}</small></div>${coach ? small("plan:" + p.id, "pencil", "Editar plan") : ""}${btn("work:" + p.id, self && !consultation() && !pilot.expired(p) ? (person.done.includes(p.id + fees.today()) ? "Completado" : "Empezar") : "Ver rutina", "", "outline")}</div>`).join("") || empty("Sin planes.")}${coach ? btn("plan", "Crear plan", "plus", "primary") : ""}</section>`;
  $("#root").innerHTML =
    `<header><div><button class="brand" data-act="go:0"><img src="mit-blue.svg" alt="MIT Entrenamiento y Salud"></button><nav>${tabs.map((t, i) => btn("go:" + i, t, icons[i], page === i ? "current" : "")).join("")}</nav><div class="profile">${small("go:4", "bell", "Avisos")}${person && (feeReminder()?.unread || (!state.coach && state.news.some((n) => !person.read.includes(n.id)))) ? '<i class="new"></i>' : ""}${btn(
      "account",
      `<b>${esc(
        name
          .split(" ")
          .map((x) => x[0])
          .join("")
          .slice(0, 2),
      )}</b><span>${coach ? name : "Alumno"}</span>${icon("chevron-down")}`,
    )}</div></div></header>
<main>${!publicDemo && !key ? `<div class="head cloudLogin"><strong>Modo demo · Datos de ejemplo</strong>${btn("welcome","Volver al inicio","arrow-left","link")}${btn("phone", "Celular y clave", "smartphone", "primary")}${btn("signup", "Registrarme", "user-plus", "soft")}${cloud ? "" : btn("login", "Acceso con clave de MIT", "key-round", "outline")}${btn("installHelp","Instalar en el celular","smartphone","link")}</div>` : ""}${isTrainer() ? switcher : btn("fees", coach ? "Administración" : "Mi cuota", "wallet", page === 7 ? "primary feeEntry" : "soft feeEntry")}<div class="welcome"><div><div class="date">${fmt(date(), { weekday: "long", day: "numeric", month: "long" })}</div><h1>${page === 7 ? (coach ? "Administración" : "Mi cuota") : page === 6 ? "Gimnasio" : page ? tabs[page] : state.admin ? "Panel del administrador" : self ? "Mi entrenamiento" : coach ? "Panel de alumnos" : `Hola, ${esc(name.split(" ")[0])}<span>.</span>`}</h1></div>${(!overview && studentPicker) || !key ? `<div class="actions">${overview ? "" : studentPicker}${!key ? btn("switch", coach ? "Vista alumno" : "Vista entrenador", "repeat-2", "outline") : ""}</div>` : ""}</div>
${consultation()?`<section class="modeInfo">Membresía · ${memberLabel(person)}. Podés consultar tu historial y cuotas. Para volver, hablá con el entrenador.</section>`:""}${overview ? `<div class="single">${dashboard()}<section class="studentPicker"><h2>Elegí un alumno</h2><div class="actions">${studentPicker}</div></section>${person ? plans() : empty("Agregá un alumno para comenzar.")}</div>` : !person && page < 3 ? `<section>Agregá un alumno para comenzar.</section>` : page ? `<div class="single">${[null, plans, chart, schedule, notices, records, gymPage, billingPage][page]()}</div>` : `<div class="grid"><div>${hero()}${gymContact()}${chart()}</div><div>${schedule()}${notices()}</div></div>`}
<footer>${btn("installHelp","Instalar MIT","smartphone","link")}${btn("privacyInfo","Privacidad","shield","link")}${publicDemo ? "Demo · Los cambios se guardan solo en este dispositivo" : key ? btn("logout", "Cerrar sesión", "log-out") : btn("phone", "Ingresar con celular", "smartphone")}</footer></main>`;
  const summary=pendingPanel();
  if (summary) $("main").insertAdjacentHTML("afterbegin",summary);
  showHistoryWhenVisible();
  syncNotices();
  syncPush();
  if (page === 7 && state.coach) filterFees();
  lucide.createIcons();
}
function popup(title, body, submit, saveLabel = "Guardar") {
  modal.innerHTML = `<form><div class="head"><h2>${esc(title)}</h2>${small("close", "x", "Cerrar")}</div>${body}<p class="error"></p>${submit ? `<button class="primary">${saveLabel}</button>` : ""}</form>`;
  modal.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    if (!submit) return;
    e.submitter.disabled = true;
    try {
      await submit(Object.fromEntries(new FormData(e.target)), e.target);
    } catch (err) {
      const message = e.target.querySelector(".error");
      if (message) message.textContent = err.message;
    } finally {
      e.submitter.disabled = false;
    }
  };
  lucide.createIcons();
  modal.showModal();
  previewValidity();

  modal.scrollTop = 0;
}
const field = (label, name, v = "", type = "text", attr = "") => {
  const input = `<input required name="${name}" type="${type}" value="${esc(v)}" maxlength="70" ${attr}>`;
  if (type !== "password") return `<label>${label}${input}</label>`;
  return `<div class="passwordField"><label>${label}${input}</label>
    <button type="button" data-act="togglePassword" aria-label="Mostrar clave">${icon("eye")}${icon("eye-off")}</button></div>`;
};
const number = (label, name, v, min = 1) =>
  field(label, name, v, "number", `min="${min}" max="999"`);
const remove = (act, id) =>
  id ? btn(act + ":" + id, "Eliminar", "trash-2", "danger") : "";
const choices = (label, name, values, current, placeholder) =>
  `<label>${label}<select name="${name}">${placeholder ? `<option value="">${placeholder}</option>` : ""}${[...new Set(values)].map((v) => `<option ${v === current ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>`;
const guideOptions = (entries, selected, placeholder) =>
  `<option value="">${placeholder}</option>` +
  entries
    .map(
      (x) =>
        `<option value="${x.id}" ${selected === x.id ? "selected" : ""}>${x.name}</option>`,
    )
    .join("");
const equipmentGroups = {
  "Máquinas y bancos": [
    "Banco",
    "Banco de hip thrust",
    "Máquina de pecho",
    "Prensa de piernas",
    "Dorsalera",
    "Sillón de cuádriceps",
    "Sillón de isquiotibiales",
    "Bicicleta fija",
    "Máquina de extensión",
    "Caminadora",
  ],
  Poleas: ["Polea alta", "Polea baja"],
  "Barras y pesos": ["Barra", "Barra fija", "Mancuernas", "Pesa rusa"],
  Accesorios: [
    "Cajón",
    "Rueda abdominal",
    "Elásticos",
    "Balón medicinal (bola pesada)",
    "Soga para saltar",
    "Soga para polea",
    "Agarre corto para polea",
  ],
};
const inventory = Object.values(equipmentGroups).flat();
const requirements = new Map([
  ["Sin máquina · Peso corporal", []],
  ["Banco y barra", ["Banco", "Barra"]],
  ["Banco y mancuernas", ["Banco", "Mancuernas"]],
  ["Polea", ["Polea baja"]],
]);
function equipmentAvailable(name) {
  if (!name || state.equipment == null) return true;
  return (requirements.get(name) || [name]).every((item) =>
    state.equipment.includes(item),
  );
}
const gymCatalog = () =>
  exercises.catalog.filter((x) => equipmentAvailable(x.equipment) && equipmentAvailable(x.accessory));
function gymPage() {
  if (!isTrainer()) return "";
  const active = state.equipment ?? inventory;
  const groups = {
    ...equipmentGroups,
    "Otros equipos": active.filter((name) => !inventory.includes(name)),
  };
  return pilotPanel()+`<section class="gymPage"><h2>${icon("dumbbell")} Equipamiento del gimnasio</h2>
 <p>Esta selección se aplica a todos los alumnos y a tu entrenamiento. Los planes ya asignados se conservan.</p>
 ${btn("newMachine", "Agregar máquina", "plus", "primary")}
 ${btn("manageGear", "Configurar equipamiento", "settings", "soft")}
 <div class="gearList">${
   Object.entries(groups)
     .map(([label, names]) => {
       const included = names.filter((name) => active.includes(name));
       return included.length
         ? `<div><strong>${label}</strong>${included.map((name) => `<span>${icon("check")}${esc(name)}</span>`).join("")}</div>`
         : "";
     })
     .join("") || empty("Solo se ofrecen ejercicios con peso corporal.")
 }</div></section>`;
}
function addMachine() {
  if (!isTrainer()) return;
  const active = state.equipment ?? inventory;
  const available = inventory.filter((name) => !active.includes(name));
  const normalize = (name) =>
    name
      .trim()
      .toLocaleLowerCase("es")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ");
  popup(
    "Agregar máquina",
    `<p>Se habilitará para todos los alumnos al crear o editar planes.</p>
 <label>Nombre de la máquina<input name="machine" list="machines" required maxlength="60" placeholder="Ej. Bicicleta fija" autocomplete="off"></label>
 <datalist id="machines">${available.map((name) => `<option value="${esc(name)}"></option>`).join("")}</datalist>
 ${available.length ? `<small>También podés activar una máquina del catálogo.</small><div class="gearChoices">${available.map((name) => btn("pickMachine", esc(name), "plus", "soft")).join("")}</div>` : ""}
 <small>Las máquinas nuevas se usan con ejercicios personalizados.</small>`,
    async ({ machine }) => {
      const key = normalize(machine);
      if (!key || machine.includes(","))
        throw Error("Ingresá una máquina por vez, sin comas.");
      if (active.some((name) => normalize(name) === key))
        throw Error("Esta máquina ya está disponible.");
      if (
        [...requirements.keys(), "Otro material"].some(
          (name) => normalize(name) === key,
        )
      )
        throw Error("Elegí el nombre de una máquina individual.");
      if (active.length >= 100)
        throw Error("Se alcanzó el límite de 100 equipos.");
      await save("equipment", [
        ...active,
        available.find((name) => normalize(name) === key) || machine.trim(),
      ]);
    },
    "Agregar al gimnasio",
  );
}
function configureGym() {
  if (!isTrainer()) return;
  const enabled = state.equipment ?? inventory;
  const extra = enabled.filter((name) => !inventory.includes(name));
  const groups = Object.entries(equipmentGroups)
    .map(
      ([label, names]) =>
        `<fieldset><legend>${label}</legend>${names.map((name) => `<label><input type="checkbox" name="available" value="${esc(name)}" ${enabled.includes(name) ? "checked" : ""}>${esc(name)}</label>`).join("")}</fieldset>`,
    )
    .join("");
  popup(
    "Configurar gimnasio",
    `<p>Marcá lo que tenés en el gimnasio. La selección se aplica a los planes nuevos y a los ejercicios que agregues.</p><div class="inventory">
 <div class="head">${btn("allGear", "Marcar todo", "check-check", "link")}${btn("noGear", "Desmarcar todo", "", "link")}</div>
 ${groups}
 <label>Otros equipos<input name="extra" placeholder="Ej. Bicicleta, remo" value="${esc(extra.join(", "))}"><small>Separá los nombres con comas.</small></label>
 <p>Los ejercicios con peso corporal siempre están disponibles. Los planes ya asignados se conservan.</p></div>`,
    async (_, form) => {
      const data = new FormData(form);
      const extras = data
        .get("extra")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const reserved = [
        ...inventory,
        ...requirements.keys(),
        "Otro material",
      ].map((x) => x.toLowerCase());
      if (extras.some((x) => reserved.includes(x.toLowerCase())))
        throw Error(
          "Usá las casillas para seleccionar los equipos del catálogo.",
        );
      const items = [...new Set([...data.getAll("available"), ...extras])];
      if (items.length > 100 || items.some((x) => x.length > 60))
        throw Error(
          "Usá hasta 100 equipos con nombres de hasta 60 caracteres.",
        );
      await save("equipment", items);
    },
    "Guardar configuración",
  );
}
function moveFields(m) {
  const { match, guide } = exercises,
    catalog = gymCatalog(),
    illustration = match(m);
  const muscle = m.muscle ?? illustration?.muscle ?? "",
    equipment = m.equipment ?? illustration?.equipment ?? "";
  const unavailable =
    !equipmentAvailable(equipment) ||
    (illustration && !catalog.includes(illustration));
  if (illustration && !catalog.includes(illustration))
    catalog.push(illustration);
  const extras = (state.equipment ?? []).filter((x) => !inventory.includes(x));
  const group = catalog.filter((x) => !muscle || x.muscles.includes(muscle));
  const list = group.filter((x) => !equipment || x.equipment === equipment);
  // Conservar los valores guardados, incluso si el catálogo cambió.
  const references = illustration && !list.includes(illustration)
    ? [...list, illustration] : list;
  const preset =
    illustration && list.includes(illustration) && m.name === illustration.name;
  const other =
    equipment &&
    !extras.includes(equipment) &&
    !catalog.some((x) => x.equipment === equipment);
  return (
    (unavailable
      ? '<p class="unavailable">Este ejercicio usa material que ya no figura en el gimnasio. Podés conservarlo o elegir otro.</p>'
      : "") +
    choices(
      "Músculo o grupo muscular",
      "muscle",
      [...exercises.catalog.flatMap((x) => x.muscles), "Otro"],
      muscle,
      "Todos los grupos",
    ) +
    choices(
      "Máquina o material",
      "equipment",
      [
        ...group.map((x) => x.equipment),
        ...(!muscle || muscle === "Otro" ? extras : []),
        ...(equipment && !other ? [equipment] : []),
        "Otro material",
      ],
      other ? "Otro material" : equipment,
      "Todos los materiales",
    ) +
    (other
      ? field(
          "¿Qué material?",
          "material",
          equipment === "Otro material" ? "" : equipment,
        )
      : "") +
    `<label>Ejercicio<select name="preset">${guideOptions(list, preset ? illustration.id : "", "Personalizado")}</select></label>` +
    (preset
      ? ""
      : field("Nombre del ejercicio", "name", m.name) +
        `<label>Imagen de referencia<select name="reference">${guideOptions(references, illustration?.id, "Automática si coincide el nombre")}</select></label>`) +
    `<div class="preview">${guide(illustration, femaleFigure())}</div>`
  );
}
const move = (
  m = {},
) => `<div class="move"><div class="head"><strong>Ejercicio</strong>${small("remove", "x", "Quitar ejercicio")}</div><div class="moveFields">${moveFields(m)}</div>
${m.warmup ? '<small class="warmup">Entrada en calor</small>' : ""}${m.nextWeeks?.length ? "<small>Semana 1</small>" : ""}
<div class="dose">${number("Series", "sets", m.sets || 3)}${field("Reps o tiempo", "reps", m.reps || "10")}<label>Peso (kg)<input name="weight" type="number" min="0" step="any" inputmode="decimal" ${m.guide === "hipBody" ? 'disabled placeholder="Sin carga"' : 'placeholder="Opcional"'} value="${esc(m.weight ?? "")}"></label></div>
${(m.nextWeeks || []).map(([sets,reps],i)=>`<div class="dose weekDose"><small>Semana ${i+2}</small>${number("Series","weekSets",sets)}${field("Reps o tiempo","weekReps",reps)}</div>`).join("")}</div>`;
function changeExercise(target) {
  const box = target.closest(".moveFields");
  if (!box) return;
  const value = (name) =>
    box.querySelector('[name="' + name + '"]')?.value || "";
  const { guide } = exercises,
    catalog = gymCatalog();
  if (target.name === "reference") {
    box.querySelector(".preview").innerHTML = guide(
      catalog.find((x) => x.id === target.value),
      femaleFigure(),
    );
    return;
  }
  if (!["muscle", "equipment", "preset"].includes(target.name)) return;
  let muscle = value("muscle"), equipment = value("equipment");
  if (target.name === "muscle" && (!muscle || !catalog.some(x =>
    x.equipment === equipment && x.muscles.includes(muscle)))) equipment = "";
  if (target.name === "equipment" && catalog.some(x => x.equipment === equipment) &&
      !catalog.some(x => x.equipment === equipment && x.muscles.includes(muscle))) muscle = "";
  const options = catalog.filter(x => (!equipment || x.equipment === equipment) &&
    (!muscle || x.muscles.includes(muscle)));
  const entry =
    target.name !== "preset" &&
    (value("name").trim() || (target.name === "equipment" && !equipment))
      ? null
      : target.name === "preset"
        ? catalog.find((x) => x.id === target.value)
        : (muscle || equipment) && (options.find(x => x.muscle === muscle) || options[0]);
  const custom = {
    muscle,
    equipment:
      value("material") && target.name === "preset"
        ? value("material")
        : equipment,
    name: value("name"),
    guide: "",
  };
  const weight = box.closest(".move").querySelector('[name="weight"]');
  if (entry?.id === "hipBody") weight.value = "";
  weight.disabled = entry?.id === "hipBody";
  weight.placeholder = weight.disabled ? "Sin carga" : "Opcional";
  box.innerHTML = moveFields(entry ? { ...entry, guide: entry.id,
    muscle: entry.muscles.includes(muscle) ? muscle : entry.muscle } : custom);
}
function readExercise(row) {
  const value = (name) =>
    row.querySelector('[name="' + name + '"]')?.value.trim() || "";
  const preset = exercises.catalog.find((x) => x.id === value("preset"));
  const name = preset?.name || value("name"),
    reps = value("reps"),
    weight = value("weight");
  if (!name || !reps)
    throw Error("Completá el nombre y las repeticiones de cada ejercicio.");
  const muscle = value("muscle"),
    equipment = value("material") || value("equipment");
  const candidate = exercises.match({ name });
  const matched =
    preset ||
    (candidate && gymCatalog().includes(candidate) ? candidate : null);
  const inferred =
    matched &&
    (!muscle || matched.muscles.includes(muscle)) &&
    (!equipment || equipment === matched.equipment)
      ? matched
      : null;
  return {
    name,
    muscle: muscle || inferred?.muscle || "",
    equipment: equipment || inferred?.equipment || "",
    guide: value("reference") || inferred?.id || "",
    ...(row.querySelector(".warmup") ? {warmup:true} : {}),
    ...(row.querySelector(".weekDose") ? {nextWeeks:Array.from(row.querySelectorAll(".weekDose"),box=>
      [+box.querySelector("[name=weekSets]").value,box.querySelector("[name=weekReps]").value.trim()])} : {}),
    sets: +value("sets"),
    reps,
    ...(weight ? { weight: +weight } : {}),
  };
}
function doseUnit(m) {
  return /\bmin/i.test(String(m.reps).replace(/(\d)([a-z])/gi, "$1 $2"))
    ? "min"
    : /\d\s*(s\b|seg)/i.test(m.reps)
      ? "seg"
      : "reps";
}
function sessionDetail(entry) {
  const record = person.workouts?.[entry];
  if (!record)
    return (
      "<div>" +
      esc(
        person.plans.find((p) => p.id === entry.slice(0, -10))?.title ||
          "Plan anterior",
      ) +
      "</div>"
    );
  return `<div><details class="sessionRecord"><summary>${esc(record.title)} · Ver series</summary>${record.items
    .map(
      (m, i) =>
        `<p><strong>${esc(m.name)}</strong>Plan · ${esc(m.sets)} × ${esc(m.reps)}${m.weight != null ? " · " + pretty(m.weight) + " kg" : ""}</p>` +
        record.rows[i]
          .map(
            ([qty, kg], j) =>
              `<p>Serie ${j + 1} · ${[qty != null && qty !== "" ? pretty(qty) + " " + doseUnit(m) : "", kg != null && kg !== "" ? pretty(kg) + " kg" : ""].filter(Boolean).join(" · ") || "Sin datos"}</p>`,
          )
          .join(""),
    )
    .join("")}</details></div>`;
}
function setFields(m) {
  const unit = doseUnit(m);
  const instruction = String(m.reps ?? "").trim().replace(/\s*(?:\/|por)\s*lado$/i,"");
  // Una cantidad exacta se puede confirmar. Un rango sigue siendo una referencia.
  const amount =
    instruction.match(
      /^(\d{1,5})\s*(?:reps?|repetici[oó]n(?:es)?|s|segs?|segundos?|mins?|minutos?)?\.?$/i,
    )?.[1] ?? "";
  const range = instruction.match(/^\d+\s*(?:[-–—]|a)\s*\d+/i)?.[0];
  const kg = Number(
    String(m.weight ?? "")
      .trim()
      .replace(",", "."),
  );
  const weight =
    m.weight != null &&
    String(m.weight).trim() !== "" &&
    Number.isFinite(kg) &&
    kg >= 0 &&
    kg <= 9999.999 &&
    Number.isInteger(+(kg * 1000).toFixed(6))
      ? kg
      : "";
  return `<div class="setGrid"><b>Serie</b><b>${unit === "reps" ? "Reps" : unit === "seg" ? "Segundos" : "Minutos"}</b><b>Kg</b><b>Lista</b>
 ${Array.from({ length: Math.min(999, +m.sets) }, (_, j) => {
   const label = esc(m.name) + " · Serie " + (j + 1);
   return `<span>${j + 1}</span><input aria-label="${label} · ${unit}" type="number" inputmode="numeric" min="0" max="99999" value="${amount}" placeholder="${esc(range || "—")}"><input aria-label="${label} · kg" type="number" inputmode="decimal" min="0" max="9999.999" step="0.001" value="${weight}" placeholder="—"><input type="checkbox" aria-label="${label} lista">`;
 }).join("")}</div>`;
}
const hydration = `<aside class="hydration">${icon("droplet")}<span><strong>Recordá hidratarte</strong> antes, durante y después del entrenamiento.</span></aside>`;
let restAudio;
function prepareRestAudio() {
  // Los navegadores móviles requieren un gesto para habilitar el audio.
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    restAudio ??= new Audio();
    if (restAudio.state !== "running") restAudio.resume().catch(() => {});
  } catch {}
}
function signalRestEnd() {
  try { navigator.vibrate?.([140, 110, 140]); } catch {}
  const audio = restAudio;
  if (!audio || audio.state !== "running") return;
  try {
    const start = audio.currentTime;
    for (const t of [start, start + 0.26]) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = 880;
      volume.gain.setValueAtTime(0, t);
      volume.gain.linearRampToValueAtTime(0.18, t + 0.01);
      volume.gain.linearRampToValueAtTime(0, t + 0.16);
      tone.connect(volume).connect(audio.destination);
      tone.start(t);
      tone.stop(t + 0.17);
    }
  } catch {}
}
const restBar = `<div class="restBar">
 <select aria-label="Duración del descanso">${[15, 30, 45, 60, 90, 120, 150, 180, 240, 300].map((n) => `<option value="${n}" ${n === 60 ? "selected" : ""}>${n} s</option>`).join("")}</select>
 <output aria-label="Descanso" aria-live="off"></output>
 <button type="button" class="restToggle"></button><button type="button" class="restReset" aria-label="Reiniciar descanso">↺</button>
 </div><small>Ajustá solo lo que cambie hoy. Marcá la serie para iniciar el descanso.</small>`;
function clearWorkoutDrafts() {
  const owner = state.coach ? state.personal : person;
  if (!owner && state !== demo) return;
  for (const name of Object.keys(localStorage)) {
    if (name.startsWith(owner ? "mitWorkout:" + owner.id + ":" : "mitWorkout:"))
      localStorage.removeItem(name);
  }
}
async function refreshAfterVisit(auth) {
  try {
    const latest = await request({}, auth);
    if (auth === key && latest.rev > state.rev && !latest.coach) {
      state = latest;
      render();
    }
  } catch { /* La actualización periódica vuelve a consultar los turnos. */ }
}
async function registerStart(plan, day, student, status, time) {
  const auth = key;
  status.textContent = "Registrando asistencia…";
  try {
    if(auth && !student.attendance?.[day] && (!navigator.onLine || pending(student).some(q=>q.day===day && q.plan.id===plan.id)))
      throw {network:true};
    const mark = student.attendance?.[day] || (auth
      ? await request({ action: "start_plan", id: student.id, data: [plan.id, day] }, auth)
      : fees.startVisit(state, student, day));
    if (auth !== key || !mark?.time) throw Error();
    student.attendance ??= {};
    student.attendance[day] = mark;
    if (!auth) localStorage.demoMIT = JSON.stringify(state);
    status.textContent = "Presente · " + mark.time + (mark.slot ? "" : " · Sin turno. Recordá reservar para la próxima.");
    if (mark.released?.length) {
      status.textContent += " Completaste tu semana. Turnos liberados: " +
        mark.released.map((x) => when(x.date) + " " + x.time).join(", ") + ".";
      if (auth) refreshAfterVisit(auth);
    }
  } catch (error) {
    if (auth && currentSession(auth) && error.network && !student.attendance?.[day]) {
      try {
        rememberWorkout(student,plan,day,time,null);
        status.textContent="Asistencia guardada en el celular · Pendiente de sincronización";
        return;
      } catch {}
    }
    status.textContent = "No se pudo confirmar la asistencia. ";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "link";
    retry.textContent = "Reintentar";
    retry.onclick = () => registerStart(plan, day, student, status, time);
    status.append(retry);
  }
}
function openWorkout(plan) {
  const day = fees.today(),
    token = plan.id + day;
  const auth=key, owner=person;
  const time=new Intl.DateTimeFormat("es-AR",{timeZone:"America/Argentina/Buenos_Aires",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date());
  const done = person.done.includes(token),
    view = (state.localTraining && done) || managing() || consultation() || pilot.expired(plan,day);
  const draftKey = "mitWorkout:" + person.id + ":" + plan.id;
  const editable = !view && !done;
  const saved = person.workouts?.[token];
  const snapshot = JSON.stringify(plan.items);
  const items = done && saved ? saved.items : pilot.sessionItems(plan,day);
  const weeks = Math.max(0,...plan.items.map(m=>m.nextWeeks?.length || 0))+1;
  const week = Math.min(weeks,pilot.weekIndex(plan,day)+1);
  const collect = () =>
    Array.from(modal.querySelectorAll(".setGrid"), (grid) => {
      const nums = grid.querySelectorAll("input[type=number]");
      const read = (x) => (x.value === "" ? null : x.valueAsNumber);
      return Array.from(
        grid.querySelectorAll("input[type=checkbox]"),
        (_, i) => [read(nums[i * 2]), read(nums[i * 2 + 1])],
      );
    });
  popup(
    plan.title,
    planDeadline(plan) +
    (weeks>1 ? `<p class="deadline">Semana ${week} de ${weeks}</p>` : "") +
    (editable ? hydration + (state.coach ? "" : '<small class="presence" role="status"></small>') + restBar : "") +
      items.map((m,i) => (m.warmup && !items[i-1]?.warmup ? "<h3>Entrada en calor</h3>" :
        !m.warmup && items[i-1]?.warmup ? "<h3>Ejercicios principales</h3>" : "") +
        workoutItem(m,i,done,editable)).join("") +
      (done && saved ? sessionDetail(token) : "") +
      (state.coach && !state.localTraining
        ? btn("plan:" + plan.id, "Editar plan", "pencil", "soft")
        : ""),
    view
      ? null
      : async () => {
          if (day !== fees.today())
            throw Error("Cambió el día. Volvé a abrir la rutina.");
          const rows = done ? null : collect();
          const currentForm = modal.querySelector("form");
          try {
          if (auth) {
            if (!currentSession(auth)) throw Error("La sesión cambió.");
            if (!navigator.onLine || (rows && pending(owner).some(q=>q.plan.id===plan.id && q.day===day)))
              throw {network:true,message:"Volvé a conectarte para deshacer."};
            const latest = await request();
            if (!modal.open || !currentForm.isConnected) return;
            const who = latest.coach
              ? latest.personal
              : latest.people.find((x) => x.id === person.id);
            if (
              !who ||
              JSON.stringify(who.plans.find((x) => x.id === plan.id)?.items) !==
                snapshot ||
              who.done.includes(token) !== done
            )
              throw Error("Cambió la rutina. Cerrala y actualizá la página.");
            state = latest;
          }
          await save("workout", [plan.id, day, rows]);
          } catch(e) {
            if (!auth || !rows || !e.network || !currentSession(auth)) throw e;
            rememberWorkout(owner,plan,day,time,rows);
            modal.close();
            render();
            toast("Rutina guardada en este celular");
            if(navigator.onLine) refresh();
          }
          localStorage.removeItem(draftKey);
        },
    done ? "Deshacer finalización" : "Completar rutina",
  );
  if (!editable) return;
  if (!key) localStorage.demoMIT = JSON.stringify(state);
  const form = modal.querySelector("form"),
    inputs = Array.from(form.querySelectorAll(".workItem input"));
  if (!state.coach) registerStart(plan, day, person, form.querySelector(".presence"), time);
  const bar = form.querySelector(".restBar"),
    select = bar.querySelector("select"),
    toggle = bar.querySelector(".restToggle"),
    clock = bar.querySelector("output");
  let end = 0,
    left = 60000;
  try {
    const d = JSON.parse(localStorage.getItem(draftKey));
    if (
      d?.day === day &&
      d.snapshot === snapshot &&
      d.values.length === inputs.length
    ) {
      form.querySelector(".hydration")?.remove();
      inputs.forEach((x, i) => {
        if (x.type === "checkbox") x.checked = d.values[i];
        else if (d.prefilled || d.values[i] !== "") x.value = d.values[i];
      });
      select.value = d.duration;
      end = d.end;
      left = d.left;
    }
  } catch {}
  function persist() {
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          day,
          snapshot,
          prefilled: true,
          values: inputs.map((x) =>
            x.type === "checkbox" ? x.checked : x.value,
          ),
          duration: select.value,
          end,
          left,
        }),
      );
    } catch {
      form.querySelector(".error").textContent =
        "No se pudo guardar el avance en el dispositivo.";
    }
  }
  if (end > Date.now()) prepareRestAudio();
  function tick(notify = true) {
    if (end) {
      left = Math.max(0, end - Date.now());
      if (!left) {
        end = 0;
        persist();
        clock.setAttribute("aria-live", "polite");
        if (notify) signalRestEnd();
      }
    }
    const s = Math.ceil(left / 1000);
    const label = s
      ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")
      : "¡Listo!";
    if (clock.textContent !== label) clock.textContent = label;
    const action = end
      ? "Pausar"
      : left && left < +select.value * 1000
        ? "Seguir"
        : "Iniciar";
    if (toggle.textContent !== action) toggle.textContent = action;
    bar.classList.toggle("restDone", !s);
  }
  function reset(start) {
    if (start) prepareRestAudio();
    left = +select.value * 1000;
    end = start ? Date.now() + left : 0;
    clock.setAttribute("aria-live", "off");
    tick();
    persist();
  }
  toggle.onclick = () => {
    if (end) {
      tick();
      end = 0;
    } else {
      prepareRestAudio();
      end = Date.now() + (left || +select.value * 1000);
    }
    tick();
    persist();
  };
  bar.querySelector(".restReset").onclick = () => reset(false);
  select.onchange = () => reset(false);
  form.oninput = (e) => {
    const item = e.target.closest(".workItem");
    if (!item) return;
    if (e.target.type === "checkbox") {
      const all = item.querySelector("label input"),
        boxes = Array.from(
          item.querySelectorAll(".setGrid input[type=checkbox]"),
        );
      if (all === e.target) boxes.forEach((x) => (x.checked = all.checked));
      else {
        all.checked = boxes.every((x) => x.checked);
        if (
          e.target.checked &&
          form.querySelector(".setGrid input[type=checkbox]:not(:checked)")
        )
          reset(true);
      }
    }
    persist();
  };
  tick(false); // No avisar por un descanso que venció antes de reabrir el plan.
  const timer = setInterval(() => {
    if (!modal.open || !bar.isConnected) clearInterval(timer);
    else tick();
  }, 250);
}
function workoutItem(m, i, done, editable) {
  const illustration = exercises.match(m);
  const tags = [
    m.muscle || illustration?.muscle,
    m.equipment || illustration?.equipment,
  ]
    .filter(Boolean)
    .map(esc);
  const reps = /^\d+([–-]\d+)?$/.test(m.reps) ? m.reps + " reps" : m.reps;
  const weight =
    m.weight != null && m.weight !== ""
      ? `<b>${esc(String(m.weight).replace(".", ","))} kg</b>`
      : "";
  return `<div class="workItem"><label><span class="count">${i + 1}</span><strong>${esc(m.name)}</strong>${managing() || consultation() ? "" : `<input type="checkbox" ${done ? "disabled" : "required"} aria-label="Completar ${esc(m.name)}" ${done ? "checked" : ""}>`}</label>
 ${tags.length ? `<small>${tags.join(" · ")}</small>` : ""}<div class="prescription"><b>${+m.sets} ${+m.sets === 1 ? "serie" : "series"} × ${esc(reps)}</b>${weight}</div>
 ${exercises.guide(illustration, femaleFigure()) || (m.guide ? "<small>Falta esta guía en el celular. Al cerrar la rutina, tocá Buscar actualizaciones con conexión.</small>" : "<small>Ejercicio personalizado sin guía asignada.</small>")}${illustration && illustration.name !== m.name && exercises.match({name:m.name}) !== illustration ? `<small>Referencia · ${illustration.name}</small>` : ""}${editable ? setFields(m) : ""}</div>`;
}
function update(collection, item, id) {
  return save(
    collection,
    id
      ? collectionList(collection).map((x) => (x.id === id ? item : x))
      : [item, ...collectionList(collection)],
  );
}
const collectionList = (k) => state[k] || person[k];
async function act(action, el) {
  if (action === "togglePassword") {
    const input = el.parentElement.querySelector("input");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    el.setAttribute("aria-label", show ? "Ocultar clave" : "Mostrar clave");
    el.classList.toggle("revealed", show);
    return;
  }
  let [a, id] = action.split(":"),
    p = person?.plans.find((x) => x.id === id),
    c = state.classes.find((x) => x.id === id),
    n = state.news.find((x) => x.id === id);
  if (n && !state.coach && n.podium) n = noticeStore.forReader(n, person?.id);
  if (a === "motion") {
    el.setAttribute(
      "aria-pressed",
      String(el.getAttribute("aria-pressed") !== "true"),
    );
    return;
  }
  if (a.startsWith("fee")) return feeAction(a, id, action.split(":")[2]);
  switch (a) {
    case "explore":
    case "welcome":
      exploring = a === "explore";
      window.scrollTo(0,0);
      return render();
    case "follow":
      return openFollow(action);
    case "focus":
      if (!isTrainer()) return;
      focusGroup = id;
      break;
    case "gym":
      if (!isTrainer()) return;
      page = 6;
      window.scrollTo(0, 0);
      break;
    case "newMachine":
      return addMachine();
    case "pickMachine":
      modal.querySelector("[name=machine]").value = el.textContent.trim();
      return;
    case "manageGear":
      return configureGym();
    case "allGear":
    case "noGear":
      modal
        .querySelectorAll("[name=available]")
        .forEach((x) => (x.checked = a === "allGear"));
      return;
    case "hours":
      return editHours();
    case "copyHours":
      return copyHours();
    case "close":
      return modal.close();
    case "activityMonth":
      activityMonth = fees.shift(
        activityMonth || fees.today().slice(0, 7),
        +id,
      );
      activityDay = null;
      break;
    case "activityDay":
      activityDay = id;
      break;
    case "go":
      activityDay = activityMonth = null;
      if (+id < 0 || +id >= tabs.length) return;
      if (isTrainer() && state.personal) {
        // Los enlaces del resumen personal deben abrir los datos del entrenador.
        if (!page && +id === 1 && el?.closest(".hero")) studentPanel = false;
        if (+id === 2 && page !== 2) {
          evolutionStudent = null;
          if (page !== 0) chooseMetric(state.personal);
        }
        if (+id === 0 && page !== 0) chooseMetric(state.personal);
      }
      page = +id;
      window.scrollTo(0, 0);
      break;
    case "installHelp": return installGuide();
    case "checkUpdate": return checkAppUpdate(el);
    case "privacyInfo": return openPrivacy();
    case "correctData":
      return popup("Solicitar corrección", '<label>¿Qué dato querés corregir?<textarea name="note" required maxlength="400"></textarea></label><small>No escribas claves ni información médica.</small>', d=>save("privacy",["correct",d.note]), "Enviar al entrenador");
    case "eraseData":
      return popup("Solicitar eliminación", "<p>El entrenador verificará tu identidad antes de eliminar la cuenta, las rutinas, los turnos y las mediciones. Los movimientos contables quedarán sin nombre ni celular. Podés retirar la solicitud hasta que se complete.</p>",()=>save("privacy",["erase"]),"Solicitar eliminación");
    case "cancelPrivacy": return save("privacy",["cancel"]);
    case "reviewData": return reviewData(state.people.find(p=>p.id===id));
    case "inspect":
      selected=id; page=1; studentPanel=true;modal.close();render();return editProfile();
    case "resume":
    case "paused":
    case "ended": {
      if(!isTrainer()) return;
      const p=state.people.find(p=>p.id===id);
      const label={paused:"Pausar",ended:"Dar de baja",resume:"Reactivar"}[a];
      return popup(label+" membresía","<strong>"+esc(p.name)+"</strong><p>"+(a==="resume"?
        "Se habilita el entrenamiento y se retoma la membresía anterior si existía. El alumno deberá volver a elegir sus turnos.":
        "Se liberan todos los turnos futuros y se detienen las cuotas desde el próximo mes. Se conservan las deudas, el historial y el acceso de consulta.")+"</p>",()=>save("lifecycle",[a,id]),label);
    }
    case "visitDay": day=id; page=3;window.scrollTo(0,0);break;
    case "wait": {
      const leave=person.waiting?.some(x=>x.id===id && x.date===day);
      return popup("Lista de espera","<p>"+when(day)+" · "+esc(c.time)+"</p><p>"+(leave?"Dejarás de recibir el aviso de esta fecha.":"Cuando se libere un lugar, aparecerá en Inicio y Avisos. Tendrás que confirmar la reserva si sigue disponible.")+"</p>",()=>save("wait",[leave?"leave":"join",id,day]), leave?"Salir de la lista":"Sumarme");
    }
    case "account":
      return popup(
        state.admin
          ? "Administrador"
          : state.coach
            ? "Entrenador"
            : person.name,
        `<p>${key ? "Sesión activa" : "Estás usando datos de ejemplo en este dispositivo."}</p>${btn("privacyInfo","Privacidad y datos","shield","soft")}${btn("installHelp","Instalar MIT","smartphone","soft")}${updateButton()}${!state.coach && !consultation() ? btn("profile", "Mi ficha", "clipboard-list", "soft") : ""}${key && !state.coach && person?.phone ? btn("forget", "Desvincular este celular", "smartphone", "outline") : ""}${publicDemo ? "" : key ? btn("logout", "Cerrar sesión", "log-out", "outline") : cloud ? btn("phone","Ingresar con celular","smartphone","primary") : btn("login", "Acceso con clave de MIT", "key-round", "primary")}`,
      );
    case "phone":
      return accessPhone();
    case "recover":
    case "signup":
    case "legacy":
    case "activate":
      return accessPhone(
        a,
        modal.open ? modal.querySelector("[name=phone]")?.value : "",
      );
    case "copyCode": {
      const input = modal.querySelector("textarea[readonly]");
      if (!input || !isTrainer()) return;
      try {
        await navigator.clipboard.writeText(input.value);
        toast("Código copiado. Entregalo solo al alumno.");
      } catch {
        input.focus();
        input.select();
        toast("Mantené presionado el código para copiarlo.");
      }
      return;
    }
    case "accessPanel":
      return accessPanel();
    case "blockAccess":
      return confirmBlock(false);
    case "profile":
      return editProfile();
    case "restoreStudent":
      if (!isTrainer() || !managing()) return;
      return enroll(true);
    case "link":
      return enroll(true);
    case "forget":
      return confirmBlock(true);
    case "legacyKey":
      modal.close();
      return act("login");
    case "login":
      if (publicDemo) return;
      return popup(
        "Acceso con clave de MIT",
        field("Clave personal", "key", "", "password", 'autocomplete="current-password" autocapitalize="none"'),
        async (d) => {
          const token = d.key.trim();
          if (cloud && token.length < 32) throw Error("Ingresá con tu celular y clave.");
          state = await request({}, token);
          studentPanel = isTrainer();
          focusGroup = "";
          planIndex = 0;
          key = token;
          localStorage.setItem(sessionKey, key);
          page = 0;
          selected = null;
          modal.close();
          render();
        },
        "Ingresar",
      );
    case "push":
      return togglePush(el);
    case "retry":
      if (!key) {
        connection(!navigator.onLine);
        return;
      }
      return refresh();
    case "dropPending": {
      const q=pending().find(q=>q.plan.id===id && q.day===action.split(":")[2]);
      if (!q?.error) return;
      return popup("Descartar el registro pendiente",`<p>Se eliminará del celular el registro de ${esc(q.plan.title)} del ${when(q.day)}. Esta acción no se puede deshacer.</p>`+
        btn("close","Cancelar","","soft"),()=>{
        const k=queueKey(q.id,q.plan.id,q.day);
        if(currentSession(key) && localStorage.getItem(k)===JSON.stringify(q)) localStorage.removeItem(k);
        modal.close();
        render();
      },"Descartar copia");
    }
    case "pending": {
      const q=pending().find(q=>q.plan.id===id && q.day===action.split(":")[2]);
      if(q) return showPending(q);
      return refresh();
    }
    case "logout":
      if (pending().length) return popup("Hay registros pendientes",
        "<p>Si cerrás sesión ahora, se perderán los registros que todavía no se enviaron. Reconectate antes para conservarlos.</p>"+
        btn("close","Volver","","soft")+btn("leaveOffline","Eliminar pendientes y salir","","outline"));
      // fall through
    case "leaveOffline":
      clearTraining();
      await Promise.race([
        stopPush().catch(() => {}),
        new Promise((r) => setTimeout(r, 1800)),
      ]);
      clearWorkoutDrafts();
      localStorage.removeItem(sessionKey);
      location.reload();
      return;
    case "mode":
      if (!state.coach || !state.personal || state.admin) return;
      studentPanel = id === "students";
      planIndex = 0;
      chooseMetric(
        studentPanel
          ? state.people.find((p) => p.id === selected) || state.people[0]
          : state.personal,
      );
      window.scrollTo(0, 0);
      break;
    case "switch":
      studentPanel = false;
      selected = null;
      page = 0;
      planIndex = 0;
      state.coach = !state.coach;
      studentPanel = isTrainer();
      focusGroup = "";
      localStorage.demoMIT = JSON.stringify(state);
      break;
    case "slide":
      planIndex = +id;
      break;
    case "week":
      day = date(+id, day + "T12:00");
      break;
    case "day":
      day = id;
      break;
    case "askPlan": {
      const r = weeklyRates().find((x) => x.plan === id);
      return popup(
        r ? "Solicitar membresía" : "Retirar solicitud",
        r
          ? `<p>${fees.quota(id)} días por semana · ${money(r.cents)} por mes.</p><small>El gimnasio debe confirmar la solicitud. No se realiza ningún cobro.</small>`
          : "<p>Tu membresía actual se mantiene.</p>",
        () => save("membership", [id]),
        r ? "Enviar solicitud" : "Retirar",
      );
    }
    case "approvePlan": {
      if (!state.coach) return;
      const plan = state.requests?.[id],
        p = state.people.find((x) => x.id === id);
      const m = fees.today().slice(0, 7),
        period = fees.due(finance(), id, m).paid ? fees.shift(m, 1) : m;
      const r = fees.rates(finance(), period).find((x) => x.plan === plan);
      if (!r || !p) return toast("Solicitud no disponible");
      return popup(
        "Confirmar membresía",
        `<b>${esc(p.name)}</b><p>${fees.quota(plan)} días por semana · ${money(r.cents)} por mes. Vigente desde ${monthLabel(period)}.</p><small>El pago se registra por separado en Cuotas.</small>` +
          btn("declinePlan:" + id, "Rechazar solicitud", "", "outline"),
        () => postFee({ kind: "assign", plan, student: id, month: period }),
        "Confirmar membresía",
      );
    }
    case "declinePlan":
      if (state.coach && confirm("¿Rechazar esta solicitud?"))
        return save("membership", ["", id]);
      return;
    case "book":
      if (!c || closedSlot(onDate(c, day))) {
        render();
        return toast("Este turno ya cerró.");
      }
      return booking(c);
    case "once":
      return save("turn", ["once", id, day]);
    case "myTurn":
      return manageTurn(id);
    case "skip":
    case "leave": {
      const old = fees
        .mine(state.classes, person.id, day)
        .find((x) => x.id === id);
      if (
        old &&
        confirm(
          a === "skip"
            ? "¿Liberar el lugar solo el " + when(old.date) + "?"
            : "¿Dejar este horario desde el " +
                when(old.date) +
                " en adelante?",
        )
      )
        return save("turn", [a, id, old.date]);
      return;
    }
    case "add":
      if (key && isTrainer()) return enroll();
      return popup(
        "Nuevo alumno",
        field("Nombre y apellido", "name", "", "text", 'pattern=".*\\S.*"'),
        (d) => save("add", d.name.trim()),
      );
    case "reloadHistory":
      await refresh();
      return render();
    case "plan":
      if (state.coach && managing() && person?.detailTag) {
        if (!(await loadDetail("card"))) return;
        p = person.plans.find(x => x.id === id);
      }
      return popup(
        "Plan de entrenamiento",
        `<p class="owner">${managing() ? "Alumno · " + esc(person.name) : "Mi entrenamiento"}</p>` +
          field("Nombre del plan", "title", p?.title) +
          number("Duración en minutos", "minutes", p?.minutes || 60) +
          weekPicker(p) + validityFields(p) +
          `<div id="moves">${(p?.items || [{}]).map(move).join("")}</div>` +
          btn("more", "Agregar ejercicio", "plus", "soft") +
          remove("plans", id),
        async (d, f) => {
          const items = Array.from(f.querySelectorAll(".move"), readExercise);
          if (!items.length) throw Error("Agregá un ejercicio.");
          await update(
            "plans",
            {
              id: id || uid(),
              title: d.title,
              minutes: +d.minutes,
              days: new FormData(f).getAll("days").map(Number),
              assigned: p ? p.assigned || null : fees.today(),
              ...(p?.items?.some(m=>m.nextWeeks) ? {weeklyEditor:true} : {}),
              ...(d.limited ? {weeks:+d.weeks,valid_from:d.renew ? fees.today() : p?.valid_from || fees.today()} : {weeks:null,valid_from:null}),
              items,
            },
            id,
          );
        },
      );
    case "remove":
      return el.closest(".move").remove();
    case "more":
      $("#moves").insertAdjacentHTML("beforeend", move());
      $("#moves").lastElementChild.scrollIntoView({ block: "start" });
      lucide.createIcons();
      return;
    case "work": {
      const q=pending(person).find(q=>q.plan.id===id && q.day===fees.today() && q.rows);
      if (q) return showPending(q);
      if (person?.detailTag && navigator.onLine) {
        if (managing() && !(await loadDetail("card"))) return;
        if (person.done.includes(id + fees.today()) && !(await loadDetail("history"))) return;
        p = person.plans.find(x => x.id === id);
      }
      if (p) return openWorkout(p);
      return;
    }
    case "goalMetric":
      if (!page) evolutionStudent = null;
      metric = objectives[person.profile.goal][0];
      page = 2;
      window.scrollTo(0, 0);
      break;
    case "log":
      return popup(
        metric,
        field("Fecha", "date", date(), "date", `max="${date()}"`) +
          field(
            metric + " (" + unit(metric) + ")",
            "value",
            "",
            "number",
            'min="0.01" step="0.01" max="' +
              (unit(metric) === "%" ? 100 : 1500) +
              '"',
          ) +
          "<small>Se guarda una medición por día para este indicador.</small>",
        (d) =>
          save("logs", [
            ...person.logs.filter(
              (l) => l.metric !== metric || l.date !== d.date,
            ),
            { metric, date: d.date, value: +d.value },
          ]),
      );
    case "point": {
      const point = evolutionLogs(metric, workoutLifts()).find(
        (l) => l.date === id,
      );
      return toast(
        fmt(id) +
          " · " +
          pretty(point.value) +
          " " +
          unit(metric) +
          (point.routine || metrics.slice(0, 3).includes(metric)
            ? " · " + sourceLabel(point)
            : ""),
      );
    }
    case "delLog":
      if (confirm("¿Eliminar esta medición manual?"))
        return save(
          "logs",
          person.logs.filter((l) => l.date !== id || l.metric !== metric),
        );
      return;
    case "class": {
      if (!isTrainer() || !managing()) return;
      const current = c ? onDate(c, day) : null;
      const locked = c && fees.roster(c).length;
      return popup(
        c ? "Editar clase" : "Agregar clase",
        field("Actividad", "title", c?.title || "Musculación") +
          field("Sala", "room", c?.room || "Sala principal") +
          field(
            "Fecha de inicio",
            "date",
            c?.date || day,
            "date",
            locked ? "readonly" : "",
          ) +
          field(
            "Hora",
            "time",
            c?.time || nearTime,
            "time",
            locked ? "readonly" : "",
          ) +
          number(
            "Cupo por clase",
            "limit",
            c?.limit || 10,
            current?.users.length || 1,
          ) +
          `<label class="verifyOwner"><input type="checkbox" name="weekly" ${c && !c.weekly ? "" : "checked"} ${locked ? "disabled" : ""}>Repetir todas las semanas</label>` +
          (!c
            ? `<fieldset class="planDays"><legend>Agregar otros días a la misma hora</legend><div>${weekdays.map((name, i) => `<label><input type="checkbox" name="extraDays" value="${i}" aria-label="${name}"><span>${name.slice(0, 2)}</span></label>`).join("")}</div><small>Opcional. Se crean clases independientes desde la fecha elegida.</small></fieldset>`
            : "") +
          (locked
            ? "<small>Hay reservas. Se pueden modificar el nombre, la sala y el cupo.</small>"
            : "") +
          (current
            ? `<p>${when(day)} · ${current.users.map((x) => esc(state.people.find((p) => p.id === x)?.name || "Entrenador")).join(", ") || "Sin reservas"}</p>`
            : "") +
          (locked ? "" : remove("classes", id)),
        async (d, form) => {
          const extra = new FormData(form).getAll("extraDays");
          delete d.extraDays;
          const item = {
            ...d,
            id: id || uid(),
            weekly: locked ? !!c.weekly : !!d.weekly,
            limit: +d.limit,
            users: [],
          };
          const items = c
            ? state.classes.map((x) => (x === c ? item : x))
            : [item, ...state.classes];
          for (const i of extra) {
            const delta = (+i - fees.offset(d.date) + 7) % 7;
            if (delta)
              items.push({
                ...item,
                id: uid(),
                date: fees.plus(d.date, delta),
              });
          }
          fees.editClasses(state.classes, items);
          await save(
            "classes",
            items.map(({ roster, users, ...x }) => x),
          );
          if (!c || c.date !== item.date) day = d.date;
          render();
        },
      );
    }
    case "event":
      const title = recordExerciseNames()[+id];
      category = title === category ? "" : title;
      break;
    case "newMark":
      if (!isTrainer()) return;
      category = recordExerciseNames()[+id];
      render();
      return editRecord();
    case "record":
      return editRecord(id);
    case "viewers":
      if (!isTrainer() || !n) return;
      popup(n.title, `<div class="viewerList" data-open-notice="${esc(n.id)}">${viewerList(id,state.people)}</div>`);
      return refreshViewers(modal.querySelector(".viewerList"));
    case "notice":
      if (id && (!n || noticeStore.expiry(n) <= Date.now())) return toast("El aviso ya no está disponible.");
      if (isTrainer()) return noticeForm(n);
      if (!n) return;
      popup(n.title, `<small data-open-notice="${esc(n.id)}">${noticeDeadline(n)}</small>
        ${n.hasPhoto ? '<img class="noticeImage" alt="Foto del aviso">' : ""}
        <p class="noticeBody">${esc(n.body)}</p>`);
      if (n.hasPhoto) showPhoto(modal.querySelector(".noticeImage"), n);
      if (!state.coach && !person.read.includes(id)) {
        const auth = key, reader = person;
        if (auth) await request({action:"notice_view", data:[id]},auth);
        if (key !== auth || reader !== person) return;
        if (!reader.read.includes(id)) reader.read.push(id);
        if (!auth) localStorage.demoMIT = JSON.stringify(state);
        render();
      }
      return;
    case "classes":
      if (isTrainer() && confirm("¿Eliminar la clase y sus repeticiones?"))
        return save(
          "classes",
          state.classes
            .filter((x) => x.id !== id)
            .map(({ users, roster, ...x }) => x),
        );
      return;
    case "news":
      if (isTrainer() && confirm("¿Eliminar este aviso y su foto para todos?"))
        return save("news", [{op:"remove", id}]);
      return;
    case "records":
    case "plans":
      if (confirm("¿Eliminar este elemento?"))
        return save(
          a,
          collectionList(a).filter((x) => x.id !== id),
        );
      return;
  }
  render();
}
document.onclick = (e) => {
  let b = e.target.closest("[data-act]");
  if (b) act(b.dataset.act, b).catch((err) => toast(err.message));
};
document.oninput = (e) => {
  if (["limited","weeks","renew"].includes(e.target.name)) previewValidity();
  if (e.target.id === "feeSearch") {
    feeQuery = e.target.value;
    filterFees();
  }
};
document.onchange = (e) => {
  if (e.target.dataset.review) {
    localStorage.setItem("mitReview:"+e.target.dataset.review,e.target.value);
    $("#pilotGroup").innerHTML = pilotGroup();
    lucide.createIcons();
    return;
  }
  if (e.target.dataset.step) {
    localStorage.setItem("mitStep:"+e.target.dataset.step,e.target.checked?"1":"");
    const group = e.target.closest("#pilotGroup details");
    if (group) group.querySelector("[data-count]").textContent = group.querySelectorAll("input:checked").length;
    return;
  }
  if (e.target.id === "nearTime") {
    nearTime = e.target.value || "18:00";
    return render();
  }
  if (e.target.id === "feeFilter") {
    feeFilter = e.target.value;
    filterFees();
    return;
  }
  if (e.target.name === "feePlan") {
    const pay = modal.querySelector('[data-act^="feePay:"]');
    if (pay)
      pay.disabled =
        e.target.value !== e.target.querySelector("[selected]")?.value;
  }
  if (e.target.name === "goal")
    $("#targetField").innerHTML = targetField(e.target.value);
  changeExercise(e.target);
  if (e.target.matches(".hoursDay select")) enableTimes(e.target);
  if (e.target.id === "recordStudent") {
    const student = state.people.find((p) => p.id === e.target.value);
    const previous = state.records.find(
      (x) => x.id === $("#recordHint").dataset.previous,
    );
    $("#recordHint").textContent = recordHint(e.target.value, previous);
    if (student)
      modal.querySelector("[name=athlete]").value = shortName(student.name);
  }
  if (e.target.id === "evolutionPerson" && isTrainer() && page === 2) {
    evolutionStudent = e.target.value || null;
    activityMonth = activityDay = null;
    chooseMetric(state.people.find(p => p.id === evolutionStudent) || state.personal);
    render();
    return;
  }
  if (e.target.id === "person") {
    selected = e.target.value;
    activityMonth = activityDay = null;
    chooseMetric(state.people.find((p) => p.id === selected));
    planIndex = 0;
    render();
  }

  if (e.target.id === "metric") {
    metric = e.target.value;
    render();
  }
};
async function refresh() {
  if (!key || syncing) return;
  if (!navigator.onLine) {
    connection(true);
    if (state===demo && !restoreTraining()) loading();
    return;
  }
  const token = key;
  syncing = true;
  try {
    if (modal.open) {
      const list = modal.querySelector(".viewerList");
      if (list) return await refreshViewers(list);
      const opened = modal.querySelector("[data-open-notice]");
      if (opened && modal.querySelector(".noticeBody")) {
        const next = await request();
        if (token !== key || !opened.isConnected || !modal.open) return;
        const id = opened.dataset.openNotice;
        const current = next.news.find((n) => n.id === id);
        if (!current || current.stamp !== state.news.find((n) => n.id === id)?.stamp) {
          modal.close();
          modal.replaceChildren();
          state = next;
          render();
          toast(current ? "El aviso cambió. Abrilo para ver la actualización." : "El aviso ya no está disponible.");
        }
        return;
      }
      await request({ action: "check_session" });
      return;
    }
    const before = state;
    let next = await request();
    if (token !== key || before !== state || modal.open) return;
    if (pending(ownerOf(next)).length) {
      next=await sendPending(next,token);
      if (token!==key || before!==state || modal.open) return;
      if (before===next) {render();return;}
    }
    if (next === state) {
      if ((!page || (page===1 && isTrainer() && managing())) && reviewDay !== fees.today()) render();
      return;
    }
    const changedAttendance = next.rev === state.rev && next.people.some(
      (p, i) => JSON.stringify(p.attendance) !== JSON.stringify(state.people[i]?.attendance),
    );
    const changedAccess =
      isTrainer() &&
      next.rev === state.rev &&
      next.people.some(
        (p, i) => p.accessStatus !== state.people[i]?.accessStatus || JSON.stringify(p.read) !== JSON.stringify(state.people[i]?.read),
      );
    if (
      (state.rev === undefined || next.rev > state.rev || (next.stamp && next.stamp !== state.stamp) || changedAccess || changedAttendance) &&
      !modal.open
    ) {
      if ((state===demo || state.localTraining) && !next.coach) chooseMetric(next.people[0]);
      if (state.localTraining) {page=0; studentPanel=next.coach && !next.admin;}
      if (state === demo) studentPanel = next.coach && !next.admin;
      const expanded = new Set(Array.from(document.querySelectorAll(".rollCall[open]"), (el) => el.dataset.slot));
      state = next;
      render();
      for (const el of document.querySelectorAll(".rollCall"))
        if (expanded.has(el.dataset.slot)) el.open = true;
    } else if ((!page || (page===1 && isTrainer() && managing())) && !modal.open && reviewDay !== fees.today()) {
      planIndex = 0;
      render();
    }
  } catch (e) {
    if (token !== key) return;
    connection(true);
    if (state === demo && !(e.network && restoreTraining())) loading();
  } finally {
    syncing = false;
  }
}
if (key) {
  loading();
  refresh();
} else if (publicDemo) render();
else setTimeout(render, 220);
if (!publicDemo) {
  setInterval(() => {
    if (!document.hidden && navigator.onLine && (!modal.open || !modal.querySelector(".workItem"))) refresh();
  }, 60000);
  modal.addEventListener("close",()=>{
    if (key && !modal.open && (state.localTraining || pending().length)) {
      if (navigator.onLine) refresh();
      else render();
    }
  });
  window.addEventListener("offline", () => connection(true));
  window.addEventListener("online", () => {
    syncPush();
    if (key) refresh();
    else connection(false);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener("storage", (e) => {
    if (e.key === sessionKey && (e.newValue || "") !== key) location.reload();
  });
}
// El controlador nuevo puede tomar la pestaña mientras sigue ejecutando
// el JS anterior. Esperar a que termine la rutina o el formulario abierto.
let registration, updateTask, pendingBuild, reloading = false;
function ensureRegistration() {
  const sw = navigator.serviceWorker;
  return registration ??= sw.getRegistration().then(reg =>
    reg || sw.register("./sw.js", {updateViaCache:"none"})
  ).catch(error => { registration = null; throw error; });
}
function applyBuild() {
  if (!pendingBuild || reloading || document.hidden || modal.open ||
      document.activeElement?.matches("input,textarea,select,[contenteditable]")) return;
  const guard = "mit-reload:" + location.pathname;
  try {
    if (sessionStorage.getItem(guard) === pendingBuild) return;
    sessionStorage.setItem(guard, pendingBuild);
  } catch { /* Sin almacenamiento de sesión. */ }
  reloading = true;
  location.reload();
}
function askBuild() {
  navigator.serviceWorker.controller?.postMessage("mit-build");
}
async function checkAppUpdate(button) {
  if (!("serviceWorker" in navigator)) return;
  if (!navigator.onLine) {
    if (button) button.textContent = "Sin conexión · Reintentar";
    return;
  }
  if (button) {
    button.disabled = true;
    button.textContent = "Buscando actualizaciones…";
  }
  try {
    if (!updateTask) {
      updateTask = (async () => {
        const reg = await ensureRegistration();
        if (!reg.installing && !reg.waiting) await reg.update();
        const worker = reg.installing || reg.waiting;
        if (worker) await new Promise((resolve, reject) => {
          function changed() {
            if (!["activated","redundant"].includes(worker.state)) return;
            worker.removeEventListener("statechange", changed);
            if (worker.state === "activated") resolve();
            else reject(Error("Instalación incompleta"));
          }
          worker.addEventListener("statechange", changed);
          changed();
        });
        askBuild();
      })().finally(() => { updateTask = null; });
    }
    await updateTask;
    if (button?.isConnected) button.textContent = pendingBuild
      ? "Actualización lista · Cerrá este menú"
      : "MIT v" + appBuild.split("-")[1] + " · Al día";
  } catch {
    registration = null;
    if (button?.isConnected) button.textContent = "No se pudo actualizar · Reintentar";
  } finally {
    if (button) button.disabled = false;
  }
}
if ("serviceWorker" in navigator) {
  const sw = navigator.serviceWorker;
  sw.addEventListener("message", e => {
    if (e.source !== sw.controller || !/^mit-\d+(-[a-f0-9]+)?$/.test(e.data?.build)) return;
    pendingBuild = e.data.build === appBuild ? null : e.data.build;
    if (!pendingBuild) {
      try { sessionStorage.removeItem("mit-reload:" + location.pathname); } catch {}
      return;
    }
    const button = modal.querySelector('[data-act="checkUpdate"]');
    if (modal.open && button) {
      button.textContent = "Actualización lista · Cerrá este menú";
      modal.close();
    }
    applyBuild();
  });
  ensureRegistration().catch(() => {});
  modal.addEventListener("close", applyBuild);
  document.addEventListener("focusout", () => { if (pendingBuild) setTimeout(applyBuild, 0); });
  document.addEventListener("visibilitychange", applyBuild);
}

navigator.serviceWorker?.addEventListener("message", (e) => {
  if (e.data === "mit-news" && key) {
    if (!modal.open) act("go:4");
    refresh();
  }
});
