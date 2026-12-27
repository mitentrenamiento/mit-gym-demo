const pilot = (() => {
  const feesLib = typeof module === "undefined" ? fees : require("./fees.js");
  // Acepta números argentinos locales y formas internacionales ya registradas.
  function phone(value) {
    let n = String(value ?? "").replace(/[()\s.-]/g, "").replace(/^\+|^00/, "");
    if (/^0[1-9]\d{9}$/.test(n) || /^0(?:1115\d{8}|[23]\d{1,2}15\d{6,7})$/.test(n)) n = n.slice(1);
    if (/^1115\d{8}$/.test(n)) n = "11" + n.slice(4);
    else if (/^[23]\d{2}15\d{7}$/.test(n)) n = n.slice(0,3) + n.slice(5);
    else if (/^[23]\d{3}15\d{6}$/.test(n)) n = n.slice(0,4) + n.slice(6);
    return /^(549|54)?[1-9]\d{9}$/.test(n) ? "549" + n.slice(-10) : n;
  }
  const kinds = ["privacy","review","wait","lifecycle"];
  const locked = ["start_plan","logs","profile","done","workout","membership","turn","reserve","wait"];
  function apply(state, student, coach, action, data) {
    const { today, plus, monday, due, shift, attending, occurs, roster, mine, quota } = feesLib;
    const [op, id, val] = data;
    const day = today(), month = day.slice(0,7), w = monday(day);
    const check = (ok) => { if (!ok) throw Error("Revisá el permiso y los datos."); };
    const p = state.people.find(x => x.id === id);
    if (action === "privacy") {
      check(student && ["correct","erase","cancel"].includes(op) && (id || "").length <= 400);
      student.privacy = op === "cancel" ? null : { kind:op, day, note:id || "" };
    } else if (action === "wait") {
      check(student && !student.membership && ["leave","join"].includes(op));
      const q = (student.waiting || []).filter(x => x.date >= day && !(x.id===id && x.date===val));
      if (op === "join") {
        const c = state.classes.find(x=>x.id===id);
        check(c && occurs(c,val) && feesLib.deadline(c,val,state.hours)>Date.now() &&
          attending(c,val).length>=c.limit && !mine(state.classes,student.id,val).some(x=>x.date===val) &&
          quota(due(state.billing,student.id,val.slice(0,7)).rate?.plan) && q.length<50);
        q.push({id,date:val});
      }
      student.waiting=q;
    } else if (action === "review") {
      check(coach && p?.privacy);
      if (op==="resolve" && p.privacy.kind==="correct") { p.privacy=null; return; }
      check(op==="erase" && val==="ELIMINAR" && p.privacy.kind==="erase");
      state.people=state.people.filter(x=>x.id!==id);
      state.records=(state.records||[]).filter(x=>x.student!==id);
      for(const c of state.classes) {
        c.roster=roster(c).filter(x=>x.id!==id);
        c.users=attending(c,c.date).map(x=>x.id);
      }
      if (state.requests) delete state.requests[id];
    } else {
      check(coach && p);
      let effective=shift(month,1), plan="";
      state.billing ??= [];
      if(op==="resume") {
        check(p.membership);
        if (p.membership.since.slice(0,7)<month) effective=month;
        plan=p.membership.plan;
        p.membership=null;
      } else {
        check(["paused","ended"].includes(op) && (!p.membership || (p.membership.mode==="paused" && op==="ended")));
        p.membership={...(p.membership || {since:day,plan:due(state.billing,id,month).rate?.plan || ""}),mode:op};
        p.requested="";
        p.waiting=[];
        if (state.requests) delete state.requests[id];
        for(const c of state.classes) {
          const date=plus(w,feesLib.offset(c.date));
          const end=Date.parse(date+"T"+c.time+":00-03:00")>Date.now()?w:plus(w,7);
          c.roster=roster(c).flatMap(r=>r.id!==id || (r.to && r.to<=end) ? [r] : r.from<end ? [{...r,to:end}] : []);
          c.users=attending(c,c.date).map(x=>x.id);
        }
      }
      state.billing.push({kind:"assign",month:effective,student:id,by:"coach",day,plan});
    }
  }
  const validUntil = p => p?.weeks && p.valid_from ? feesLib.plus(p.valid_from, p.weeks * 7 - 1) : null;
  const expired = (p,day = feesLib.today()) => !!p?.weeks && day > validUntil(p);
  function weekIndex(p,day=feesLib.today()) {
    const start=p.valid_from || p.assigned || day;
    return Math.max(0,Math.floor((Date.parse(day)-Date.parse(start))/604800000)) || 0;
  }
  function sessionItems(p,day=feesLib.today()) {
    const index=weekIndex(p,day);
    return p.items.map(item=>{
      if (!item.nextWeeks?.length) return item;
      const {nextWeeks,...base}=item;
      const dose=nextWeeks[Math.min(index,nextWeeks.length)-1];
      return dose ? {...base,sets:dose[0],reps:dose[1]} : base;
    });
  }
  return {apply,kinds,locked,phone,validUntil,expired,weekIndex,sessionItems};
})();
if (typeof module!=="undefined") module.exports=pilot;
