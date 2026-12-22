const noticeStore = (() => {
  const expiry = (n) => n.expiresAt ?? Date.parse(n.date + "T00:00:00-03:00") + 86400000;
  const active = (news, now = Date.now()) => news.filter((n) => expiry(n) > now);
  function apply(news, data, today, now = Date.now()) {
    const rows = active(news, now);
    const post = data?.[0];
    if (data?.length !== 1 || !["create","edit","remove"].includes(post?.op))
      throw Error("Actualizá la app para publicar avisos.");
    const old = rows.find((n) => n.id === post.id);
    if (post.op !== "create" && !old) throw Error("El aviso venció o se eliminó.");
    if (post.op === "remove") return rows.filter((n) => n !== old);
    const {title, body, photo} = post;
    if (typeof title !== "string" || !title.trim() || title.length > 70 ||
        typeof body !== "string" || !body.trim() || body.length > 2000)
      throw Error("Revisá el título y el mensaje.");
    if (photo != null && (typeof photo !== "string" || photo.length > 400000 ||
        !/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(photo) || photo.length % 4 ||
        !atob(photo).endsWith("\xff\xd9"))) throw Error("Foto inválida.");
    const item = post.op === "create"
      ? {id:crypto.randomUUID(), date:today, expiresAt:now+86400000}
      : {...old};
    if (photo !== undefined) item.photo = photo;
    delete item.podium;
    Object.assign(item, {title, body, hasPhoto:!!item.photo, stamp:(item.stamp || 0)+1});
    return post.op === "create" ? [item, ...rows] : rows.map((x) => x === old ? item : x);
  }
  const norm = s => s.trim().toLowerCase().replace(/\s+/g, " ");
  function records(news, before, after, today) {
    for (const r of after) {
      const title = norm(r.title);
      if (title === "dominadas" && !Number.isInteger(r.value))
        throw Error("Usá repeticiones enteras.");
      if (!r.student || !r.division || before.some(x => x.id === r.id) ||
          /^hip\s*thr?ust$/.test(title)) continue;
      const match = x => norm(x.title) === title && x.division === r.division;
      const old = before.filter(match);
      const best = Math.max(0, ...old.map(x => x.value));
      if (r.value <= best || after.some(x => match(x) && x.value > r.value)) continue;
      const unit = title === "dominadas" ? (r.value === 1 ? " rep" : " reps") : " kg";
      const mark = r.value.toString().replace(".", ",") + unit;
      const group = r.division === "Femenino" ? "Mujeres" : "Hombres";
      news = apply(news, [{op:"create", title:"Nuevo récord en MIT 🏆",
        body:r.athlete + " logró " + mark + " en " + r.title + " (" + group + "). ¡Felicitaciones!"}], today);
      news[0].podium = {winner:r.student, previous:old.filter(x=>x.value===best).map(x=>x.student), mark, title:r.title};
    }
    return news;
  }
  function forReader({podium, photo, ...n}, id) {
    if (podium && id) {
      const {winner, previous, mark, title} = podium;
      if (id === winner) return {...n, title:"¡Felicitaciones! 🏆", body:"¡Lograste el récord de " + title + " con " + mark + "! Disfrutá este logro."};
      if (previous.includes(id)) return {...n, title:"¡Vamos por la revancha! 💪", body:"La nueva marca de " + title + " es " + mark + ". Ya estuviste en la cima. ¡A tu ritmo, podés volver!"};
    }
    return n;
  }
  return {active, expiry, apply, records, forReader};
})();
if (typeof module !== "undefined") module.exports = noticeStore;
