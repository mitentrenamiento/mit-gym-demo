const fees = (() => {
  const today = () =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Argentina/Buenos_Aires",
    }).format(new Date());
  const shift = (m, n) =>
    new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1))
      .toISOString()
      .slice(0, 7);
  const methods = ["Efectivo", "Transferencia"];
  const current = (list, m) =>
    list.reduce(
      (v, x) => (x.month <= m && (!v || x.month >= v.month) ? x : v),
      null,
    );
  const rates = (list, m) =>
    [...new Set(list.filter((x) => x.kind === "rate").map((x) => x.plan))]
      .map((id) =>
        current(
          list.filter((x) => x.kind === "rate" && x.plan === id),
          m,
        ),
      )
      .filter(Boolean);
  function due(list, student, m, day = today()) {
    const own = list.filter((x) => x.student === student);
    const assignment = current(
      own.filter((x) => x.kind === "assign"),
      m,
    );
    // Una reactivación vuelve a apuntar a las condiciones privadas de ese alumno.
    const rate = personal(assignment?.plan)
      ? current(own.filter(x => x.kind === "assign" && x.plan === assignment.plan && x.cents), m)
      : assignment?.plan
      ? current(
          list.filter((x) => x.kind === "rate" && x.plan === assignment.plan),
          m,
        )
      : null;
    const last = own.findLast(
      (x) => x.month === m && ["pay", "void"].includes(x.kind),
    );
    const paid = last?.kind === "pay" ? last : null;
    const status = paid
      ? "Pagada"
      : !rate
        ? "Sin membresía"
        : day > m + "-10"
          ? "Vencida"
          : day < m + "-01"
            ? "Próxima"
            : "Pendiente";
    return { rate, paid, status, cents: paid?.cents || rate?.cents || 0 };
  }
  // Una cuota corresponde a un período. Su cobro puede registrarse después.
  const activityDates = (p) => [
    ...Object.keys(p.attendance || {}),
    ...(p.done || []).map((x) => x.slice(-10)),
  ];
  function report(list, people, month, day = today()) {
    const currentMonth = day.slice(0, 7),
      future = month > currentMonth;
    const history = new Map(),
      cash = new Map(),
      tariffs = [];
    let start = currentMonth;
    for (const event of list) {
      if (event.month < start) start = event.month;
      if (event.kind === "rate") {
        tariffs.push(event);
        continue;
      }
      if (!history.has(event.student)) history.set(event.student, []);
      history.get(event.student).push(event);
      const key = event.student + ":" + event.month;
      if (event.kind === "pay") cash.set(key, event);
      if (event.kind === "void") cash.delete(key);
    }
    const receipts = [...cash.values()]
      .filter((x) => x.day?.slice(0, 7) === month)
      .sort((a, b) => b.day.localeCompare(a.day));
    const income = receipts.reduce((sum, x) => sum + x.cents, 0);
    const end = future ? currentMonth : month;
    const series = Array.from({ length: 6 }, (_, i) => ({
      month: shift(end, i - 5),
      members: 0,
      active: 0,
    })).filter((x) => x.month >= start);
    const points = new Map(series.map((x) => [x.month, x]));
    const open = [],
      rows = [];
    for (const p of people) {
      const own = history.get(p.id) || [],
        ledger = [...tariffs, ...own];
      const first = own.reduce(
        (m, x) => (x.kind === "assign" && x.month < m ? x.month : m),
        month,
      );
      const trained = new Set(
        activityDates(p)
          .filter((x) => /^\d{4}-\d\d-\d\d$/.test(x) && x <= day)
          .map((x) => x.slice(0, 7)),
      );
      for (let m = first; m <= month; m = shift(m, 1)) {
        const entry = due(ledger, p.id, m, day);
        const member = !!(entry.paid || entry.rate);
        const active = member && trained.has(m);
        const point = points.get(m);
        if (point && member) {
          point.members++;
          if (active) point.active++;
        }
        if (entry.rate && !entry.paid && m <= end)
          open.push({ ...entry, p, month: m });
        if (m === month) rows.push({ ...entry, p, member, active });
      }
    }
    open.sort(
      (a, b) =>
        a.month.localeCompare(b.month) ||
        a.p.name.localeCompare(b.p.name, "es"),
    );
    const sum = (rows) => rows.reduce((s, x) => s + x.cents, 0);
    return {
      future,
      series,
      rows,
      open,
      receipts,
      income,
      paid: sum(rows.filter((x) => x.paid)),
      pending: sum(rows.filter((x) => !x.paid)),
      outstanding: sum(open),
      late: sum(open.filter((x) => x.status === "Vencida")),
    };
  }
  function apply(list, x, people, by, day = today()) {
    const {
      kind,
      month,
      student,
      plan,
      cents,
      title,
      method,
      payUrl = "",
      subUrl = "",
    } = x;
    const m = day.slice(0, 7);
    const fail = (msg) => {
      throw Error(msg);
    };
    if (
      !["coach", "admin"].includes(by) ||
      !/^20\d\d-(0[1-9]|1[012])$/.test(month) ||
      month > shift(m, 1) ||
      (["rate", "assign"].includes(kind) ? month < m : month > m)
    )
      fail("Período inválido");
    const evt = { kind, month, day, by };
    if (kind === "rate") {
      if (
        !/^[a-zA-Z0-9-]{1,50}$/.test(plan) || plan.startsWith("personal-") ||
        !title?.trim() ||
        title.length > 55 ||
        !Number.isSafeInteger(cents) ||
        cents <= 0 ||
        cents > 99999999999
      )
        fail("Revisá el nombre y el precio.");
      if (payUrl || subUrl) fail("Solo se admiten pagos manuales.");
      return { ...evt, title: title.trim(), cents, plan };
    }
    if (!people.some((p) => p.id === student)) fail("Alumno inválido");
    const { rate, paid } = due(list, student, month, day);
    if (paid && kind === "void") return { ...evt, student };
    if (paid) fail("Esa cuota ya está pagada.");
    if (kind === "assign" && personal(plan)) {
      if (by !== "coach") fail("Solo el entrenador puede personalizar la membresía.");
      if (typeof title !== "string" || !title.trim() || title.trim().length > 55 ||
          !Number.isSafeInteger(cents) || cents < 1 || cents > 99999999999)
        fail("Revisá el nombre y el precio.");
      return { ...evt, student, plan, title:title.trim(), cents };
    }
    if (
      kind === "assign" &&
      (plan === "" || rates(list, month).some((x) => x.plan === plan))
    )
      return { ...evt, student, plan };
    if (
      kind === "pay" &&
      rate &&
      cents === rate.cents &&
      methods.includes(method)
    )
      return {
        ...evt,
        student,
        method,
        cents,
        plan: rate.plan,
        title: rate.title,
      };
    fail("Operación de cuota inválida.");
  }
  const offers = [
    { plan: "mit-2", title: "2 días por semana", cents: 3500000 },
    { plan: "mit-3", title: "3 días por semana", cents: 4200000 },
  ];
  const personal = plan => typeof plan === "string" && /^personal-[1-7]$/.test(plan);
  const quota = plan => personal(plan) ? Number(plan.at(-1)) : plan === "mit-2" ? 2 : plan === "mit-3" ? 3 : 0;
  const plus = (d, n) =>
    new Date(Date.parse(d + "T12:00Z") + 86400000 * n)
      .toISOString()
      .slice(0, 10);
  const offset = (d) => (new Date(d + "T12:00Z").getUTCDay() + 6) % 7;
  const monday = (d) => plus(d, -offset(d));
  const occurs = (c, d) =>
    c.date === d || (c.weekly && d >= c.date && offset(d) === offset(c.date));
  const inside = (r, w) => w >= r.from && (!r.to || w < r.to);
  const roster = (c) =>
    c.roster ??
    (c.users || []).map((id) => ({
      id,
      from: monday(c.date),
      to: plus(monday(c.date), 7),
    }));
  const attending = (c, d) =>
    occurs(c, d) ? roster(c).filter((r) => inside(r, monday(d))) : [];
  const mine = (classes, id, d) =>
    classes
      .flatMap((c) => {
        const date = plus(monday(d), offset(c.date));
        const seat = attending(c, date).find((r) => r.id === id);
        return seat ? [{ ...c, date, seat }] : [];
      })
      .sort(
        (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
      );
  function presence(classes, id, day) {
    const slot = mine(classes, id, day).find((c) => c.date === day);
    const time = new Intl.DateTimeFormat("es-AR", {
      timeZone: "America/Argentina/Buenos_Aires",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).format(new Date());
    return { time, slot: slot?.id ?? null };
  }
  function visitsInWeek(attendance, d) {
    const from = monday(d), end = plus(from, 7);
    return Object.entries(attendance || {}).filter(([date]) => date >= from && date < end);
  }
  function limitReached(list, id, attendance, d) {
    const month = (d > today() ? today() : d).slice(0, 7);
    const limit = quota(due(list, id, month).rate?.plan);
    return !!limit && visitsInWeek(attendance, d).length >= limit;
  }
  function startVisit(state, student, d) {
    const { id } = student;
    student.attendance ??= {};
    if (student.attendance[d]) return student.attendance[d];
    const mark = presence(state.classes, id, d);
    const visits = { ...student.attendance, [d]: mark };
    if (limitReached(state.billing || [], id, visits, d)) {
      const later = mine(state.classes, id, d).filter((c) => c.date > d && c.date > today());
      let classes = state.classes;
      for (const c of later)
        classes = changeTurn(classes, state.billing, id, ["skip", c.id, c.date]);
      if (later.length) {
        state.classes = classes;
        mark.released = later.map(({ date, time }) => ({ date, time }));
        if (state.rev != null) state.rev++;
      }
    }
    student.attendance[d] = mark;
    return mark;
  }
  function capacity(c) {
    const rows = roster(c);
    if (
      rows.some((x) => rows.filter((y) => inside(y, x.from)).length > c.limit)
    )
      throw Error("El cupo es menor que las reservas.");
  }
  function checkWeek(classes, list, id, from, coach = false) {
    const weeks = new Set([monday(from)]);
    for (const c of classes)
      for (const r of roster(c))
        if (r.id === id && r.from >= monday(from)) weeks.add(r.from);
    for (const e of list)
      if (
        e.student === id &&
        e.kind === "assign" &&
        e.month >= from.slice(0, 7)
      ) {
        const w = monday(e.month + "-01");
        if (w >= monday(from)) weeks.add(w);
        if (plus(w, 7) >= monday(from)) weeks.add(plus(w, 7));
      }
    for (const w of weeks) {
      const entries = mine(classes, id, w);
      for (const c of entries) {
        if (c.date < from) continue;
        if (entries.some((x) => x.id !== c.id && x.date === c.date))
          throw Error("Ya tenés un turno ese día.");
        if (coach) continue;
        const n = quota(due(list, id, c.date.slice(0, 7)).rate?.plan);
        if (!n)
          throw Error("Se necesita una membresía confirmada para esos turnos.");
        if (entries.length > n)
          throw Error("Supera el límite semanal de la membresía.");
      }
    }
  }
  function deadline(c, date, hours) {
    const slots = hours?.[offset(date)] || [];
    const i = slots.indexOf(c.time);
    const end = i >= 0 && i % 2 === 0 ? slots[i + 1] : c.time;
    return Date.parse(date + "T" + end + ":00-03:00");
  }
  function changeTurn(
    classes,
    list,
    id,
    [op, target, d, old, when],
    coach = false,
    attendance = {},
    hours,
  ) {
    if (!coach && ["book", "move", "once"].includes(op)) {
      if (attendance[d]) throw Error("Ya registraste asistencia ese día.");
      if (limitReached(list, id, attendance, d))
        throw Error("Ya completaste las asistencias de esta semana.");
    }
    const result = structuredClone(classes);
    function find(k, date, booking = false) {
      const c = result.find((x) => x.id === k);
      if (
        !c ||
        !/^20\d\d-\d\d-\d\d$/.test(date) ||
        plus(date, 0) !== date ||
        !occurs(c, date) ||
        !(deadline(c, date, booking ? hours : null) > Date.now())
      )
        throw Error("Fecha u horario no disponible.");
      c.roster = roster(c);
      return c;
    }
    const c = find(target, d, ["book", "move", "once"].includes(op)),
      w = monday(d),
      end = plus(w, 7);
    if (["skip", "leave", "move"].includes(op)) {
      const src = op === "move" ? find(old, when) : c;
      if (op === "move" && (monday(when) !== w || old === target))
        throw Error("Elegí otro turno de la misma semana.");
      if (!src.roster.some((r) => r.id === id && inside(r, w)))
        throw Error("No se encontró la reserva.");
      src.roster = src.roster.flatMap((r) => {
        if (
          r.id !== id ||
          (r.to && r.to <= w) ||
          (op !== "leave" && r.from >= end)
        )
          return [r];
        return [
          ...(r.from < w ? [{ ...r, to: w }] : []),
          ...(op !== "leave" && (!r.to || r.to > end)
            ? [{ ...r, from: end }]
            : []),
        ];
      });
    }
    if (["book", "once", "move"].includes(op)) {
      if (c.roster.some((r) => r.id === id && inside(r, w)))
        throw Error("Ya reservaste este turno.");
      const to = op === "book" && c.weekly ? null : end;
      if (!to && c.roster.some((r) => r.id === id && r.from > w))
        throw Error(
          "Ya tenés reservas futuras en este horario. Elegí solo esta fecha.",
        );
      if (attending(c, d).length >= c.limit) throw Error("Clase completa");
      c.roster.push({ id, from: w, to });
      capacity(c);
      checkWeek(result, list, id, d, coach);
    } else if (!["skip", "leave"].includes(op))
      throw Error("Operación inválida");
    for (const x of result) x.users = attending(x, x.date).map((r) => r.id);
    return result;
  }
  function editClasses(existing, items) {
    if (new Set(items.map((x) => x.id)).size !== items.length)
      throw Error("Clase duplicada");
    const result = items.map(
      ({ id, date, time, limit, title, room, weekly }) => {
        const old = existing.find((c) => c.id === id);
        const c = {
          id,
          date,
          time,
          limit,
          title,
          room,
          weekly: weekly ?? old?.weekly ?? false,
          roster: old ? roster(old) : [],
        };
        if (
          !room?.trim() ||
          !title?.trim() ||
          typeof c.weekly !== "boolean" ||
          plus(date, 0) !== date ||
          limit > 999
        )
          throw Error("Revisá los datos de la clase.");
        if (
          old &&
          c.roster.length &&
          (old.time !== time || old.date !== date || !!old.weekly !== c.weekly)
        )
          throw Error(
            "Hay reservas en este horario. Conservá la fecha y la hora.",
          );
        capacity(c);
        return { ...c, users: attending(c, date).map((r) => r.id) };
      },
    );
    for (const c of existing)
      if (!result.some((x) => x.id === c.id) && roster(c).length)
        throw Error("Hay reservas en esta clase.");
    for (const c of result)
      if (
        result.some(
          (x) =>
            c.id !== x.id &&
            x.time === c.time &&
            x.room.trim().toLowerCase() === c.room.trim().toLowerCase() &&
            (occurs(x, c.date) || occurs(c, x.date)),
        )
      )
        throw Error("Ya hay una clase en esa sala y horario.");
    return result;
  }
  return {
    editClasses,
    offers,
    personal,
    quota,
    plus,
    offset,
    monday,
    occurs,
    roster,
    attending,
    startVisit,
    visitsInWeek,
    limitReached,
    mine,
    capacity,
    checkWeek,
    changeTurn,
    deadline,
    today,
    shift,
    methods,
    rates,
    due,
    activityDates,
    report,
    apply,
  };
})();
if (typeof module !== "undefined") module.exports = fees;
