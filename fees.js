const fees = (() => {
  const today = () =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Argentina/Buenos_Aires",
    }).format(new Date());
  const shift = (m, n) =>
    new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 1 + n, 1))
      .toISOString()
      .slice(0, 7);
  const methods = ["Efectivo", "Transferencia", "Mercado Pago", "Tarjeta"];
  const payURL =
    /^https:\/\/(mpago\.(la|ar)|link\.mercadopago\.com\.ar)\/[A-Za-z0-9_-]+$/;
  const subURL =
    /^https:\/\/(www\.)?mercadopago\.com\.ar\/subscriptions\/checkout\?preapproval_plan_id=[A-Za-z0-9_-]+$/;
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
    const rate = assignment?.plan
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
        (p.done || [])
          .map((x) => x.slice(-10))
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
        !/^[a-zA-Z0-9-]{1,50}$/.test(plan) ||
        !title?.trim() ||
        title.length > 55 ||
        !Number.isSafeInteger(cents) ||
        cents <= 0 ||
        cents > 99999999999
      )
        fail("Revisá el nombre y el precio.");
      if (
        ((payUrl || subUrl) && by !== "coach") ||
        (payUrl && !payURL.test(payUrl)) ||
        (subUrl && !subURL.test(subUrl))
      )
        fail("Revisá los enlaces de Mercado Pago.");
      return { ...evt, title: title.trim(), cents, plan, payUrl, subUrl };
    }
    if (!people.some((p) => p.id === student)) fail("Alumno inválido");
    const { rate, paid } = due(list, student, month, day);
    if (paid && kind === "void") return { ...evt, student };
    if (paid) fail("Esa cuota ya está pagada.");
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
  return { today, shift, methods, payURL, subURL, rates, due, report, apply };
})();
if (typeof module !== "undefined") module.exports = fees;
