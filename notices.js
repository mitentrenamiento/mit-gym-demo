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
    Object.assign(item, {title, body, hasPhoto:!!item.photo, stamp:(item.stamp || 0)+1});
    return post.op === "create" ? [item, ...rows] : rows.map((x) => x === old ? item : x);
  }
  return {active, expiry, apply};
})();
if (typeof module !== "undefined") module.exports = noticeStore;
