const DAYS = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const DAY_ORDER = [6,0,1,2,3,4,5];
const DSHORT = ["أحد","اثنين","تلات","أربع","خميس","جمعة","سبت"];
const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const PLATFORM_PRESETS = ["Meta","TikTok","Snapchat","Google","X","LinkedIn","YouTube"];
const BADGE = { meta:["#0866FF","M"], tiktok:["#111111","T"], snapchat:["#FFE600","S","#111"], google:["#34A853","G"], x:["#2b2b2b","X"], linkedin:["#0A66C2","in"], youtube:["#E62117","Y"] };
const REPEAT_LABEL = {daily:"كل يوم",interval:"كل كام يوم",days:"أيام محددة",weekly:"أسبوعي",monthly:"شهري",once:"مرة واحدة"};
const DEFAULT_TASKS = [
  {title:"Optimization ومتابعة الكامبينز", repeat:"daily", kind:"optimize"},
  {title:"سجّل أرقام امبارح", repeat:"daily", kind:"metrics"},
  {title:"الرد على العميل", repeat:"daily"},
  {title:"تحليل يومي: الصرف والتكلفة", repeat:"daily"},
  {title:"تحليل الكريتيفز والأوديانس", repeat:"interval", every:2},
  {title:"تحليل أسبوعي لنتايج كل المنصات", repeat:"weekly", days:[4]},
  {title:"الريبورت الأسبوعي", repeat:"weekly", days:[4], kind:"weeklyReport"},
  {title:"الريبورت الشهري", repeat:"monthly", monthDay:1, kind:"monthlyReport"},
  {title:"حدد ميعاد ميتينج الريبورت الشهري", repeat:"monthly", monthDay:1, kind:"meeting"},
];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const jsq = s => String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'");
const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2,"0");
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y,m,d] = k.split("-").map(Number); return new Date(y,m-1,d||1); };
const addDays = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const addDaysK = (k,n) => keyOf(addDays(fromKey(k), n));
const daysBetween = (a,b) => Math.round((fromKey(b) - fromKey(a)) / 864e5);
const todayK = () => keyOf(new Date());
const ymOf = k => k.slice(0,7);
const ymAdd = (ym, n) => { const d = fromKey(ym + "-01"); return keyOf(new Date(d.getFullYear(), d.getMonth()+n, 1)).slice(0,7); };
const monthLabel = ym => `${MONTHS[+ym.slice(5)-1]} ${ym.slice(0,4)}`;
const daysOfMonth = ym => { const d = fromKey(ym+"-01"); const n = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate(); return Array.from({length:n}, (_,i) => `${ym}-${pad(i+1)}`); };
const fmtDate = d => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
const fmtShort = k => { const d = fromKey(k); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const normUrl = u => { u = (u||"").trim(); if(!u) return ""; return /^https?:\/\//i.test(u) ? u : "https://" + u; };
const num = v => { if (v == null || v === "") return 0; const n = parseFloat(String(v).replace(/[,\s]/g,"")); return isFinite(n) ? n : 0; };
const r2 = n => Math.round((+n||0)*100)/100;
const fmt = (n, dec=0) => (n == null || !isFinite(n)) ? "—" : Number(n).toLocaleString("en-US",{maximumFractionDigits:dec});
const fmt2 = n => fmt(n, 2);
const z = n => n ? fmt(n) : "";
const sheetIdFromUrl = u => (String(u||"").match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/)||[])[1] || null;
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("show"),2200); }
function badge(name){
  const k = String(name||"").toLowerCase().replace(/\s+/g,"");
  let b = BADGE[k];
  if (!b) { let h = 0; for (const ch of k) h = (h*31 + ch.charCodeAt(0)) >>> 0; const hues = ["#7c4dff","#00897b","#ef6c00","#5d4037","#c2185b","#455a64"]; b = [hues[h % hues.length], (name||"?").trim().charAt(0).toUpperCase()]; }
  return `<span class="pb" style="background:${b[0]};color:${b[2]||"#fff"}">${esc(b[1])}</span>`;
}
const pname = p => `<span class="pname">${badge(p)}${esc(p)}</span>`;

function agg(rows){
  const a = {s:0,ca:0,ms:0,ld:0,in:0,bk:0,bv:0,o:0,sl:0,po:0,so:0};
  const od = {};
  for (const r of rows) {
    for (const k in a) if (k !== "o" && k !== "po" && k !== "so") a[k] += +r[k] || 0;
    if (r.o) { const x = od[r.d] = od[r.d] || { so:0, po:0 }; if (r.p === "_store") x.so += +r.o; else if (r.p !== "_bk") x.po += +r.o; }
  }
  a.poB = 0; a.soB = 0;
  for (const d in od) { a.so += od[d].so; a.po += od[d].po; a.o += od[d].so || od[d].po; if (od[d].so && od[d].po) { a.soB += od[d].so; a.poB += od[d].po; } }
  a.conv = a.ca + a.ms + a.ld + a.in;
  a.cpl = a.conv ? a.s / a.conv : null; a.roas = a.s ? a.sl / a.s : null;
  a.cpp = a.o ? a.s / a.o : null; a.aov = a.o ? a.sl / a.o : null; a.cpb = a.bk ? a.s / a.bk : null;
  return a;
}
const monthRows = (cid, ym) => (M[cid]||[]).filter(r => r.d.startsWith(ym));
const adRows = rows => rows.filter(r => r.p !== "_bk" && r.p !== "_store");
function platformsInUse(c, rows){ const names = plats(c).map(p => p.name); for (const r of adRows(rows)) if (!names.includes(r.p)) names.push(r.p); return names; }
function deptsInUse(c, rows){ const ds = (c.depts||[]).slice(); for (const r of rows) if (r.dep && !ds.includes(r.dep)) ds.push(r.dep); return ds; }


function isDueOn(task, dk){
  const d = fromKey(dk), wd = d.getDay();
  if (task.paused) return false;
  if (task.clientId) { const c = clientById(task.clientId); if (!c || c.status === "paused") return false; }
  if (task.created && dk < task.created && task.repeat !== "once") return false;
  switch (task.repeat) {
    case "daily": return !(task.skipFriday && wd === 5);
    case "interval": { const n = Math.max(1, task.every||2); const diff = daysBetween(task.created || dk, dk); return diff >= 0 && diff % n === 0; }
    case "days": case "weekly": return (task.days||[]).includes(wd);
    case "monthly": { const last = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate(); return d.getDate() === Math.min(task.monthDay||1, last); }
    case "once": return task.date === dk;
  }
  return false;
}

function repeatText(t){
  if (t.repeat === "daily") return t.skipFriday ? "كل يوم ما عدا الجمعة" : "كل يوم";
  if (t.repeat === "interval") return (t.every||2) === 2 ? "كل يومين" : `كل ${t.every} أيام`;
  if (t.repeat === "days" || t.repeat === "weekly") return (t.repeat==="weekly"?"كل أسبوع: ":"") + DAY_ORDER.filter(d => (t.days||[]).includes(d)).map(d=>DAYS[d]).join("، ");
  if (t.repeat === "monthly") return `يوم ${t.monthDay||1} من كل شهر`;
  if (t.repeat === "once") return t.date ? `مرة واحدة — ${fmtDate(fromKey(t.date))}` : "مرة واحدة";
  return "";
}

function linksHtml(c){ return (c.links||[]).filter(l => l.url).map(l => `<a class="link" href="${esc(normUrl(l.url))}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${esc(l.label||"لينك")}</a>`).join(""); }


function deltaHtml(cur, prev, goodUp){
  if (cur == null || prev == null || !prev) return `<div class="d muted">—</div>`;
  const ch = (cur - prev) / prev * 100; if (!isFinite(ch)) return "";
  const good = goodUp ? ch >= 0 : ch <= 0;
  return `<div class="d ${good ? "up" : "down"}">${ch >= 0 ? "▲" : "▼"} ${fmt(Math.abs(ch))}% عن الشهر اللي فات</div>`;
}
function rate(cls, val, avg, lowerIsGood){ // color a cell vs month average
  if (val == null || avg == null || !avg) return "";
  const r = val / avg;
  if (lowerIsGood) return r > 1.3 ? "bad" : r < 0.75 ? "good" : "";
  return r < 0.75 ? "bad" : r > 1.3 ? "good" : "";
}

function matrixLeads(c, ym, rows, P, D){
  const days = daysOfMonth(ym), tk = todayK(), ad = adRows(rows), bk = rows.filter(r => r.p === "_bk");
  const view = D.length ? ui.view : (ui.view === "dept" || ui.view === "full" ? "platform" : ui.view);
  const groups = view === "dept" ? D.map(d => ({ label: esc(d), f: r => r.dep === d })) :
                 view === "full" ? P.flatMap(p => D.map(d => ({ label: `${badge(p)} ${esc(d)}`, f: r => r.p === p && r.dep === d }))) :
                 P.map(p => ({ label: pname(p), f: r => r.p === p }));
  const avgs = groups.map(g => agg(ad.filter(g.f)).cpl), totAvg = agg(ad).cpl;
  let h = `<div class="section-title"><h3>الماتريكس اليومي</h3>
    <div class="seg"><button class="${view==="platform"?"on":""}" onclick="ui.view='platform';saveUi();render()">حسب المنصة</button>${D.length ? `<button class="${view==="dept"?"on":""}" onclick="ui.view='dept';saveUi();render()">حسب القسم</button><button class="${view==="full"?"on":""}" onclick="ui.view='full';saveUi();render()">تفصيلي</button>` : ""}</div>
    <span class="spacer"></span><div class="legend"><span><i style="background:var(--bad-cell)"></i>أغلى من متوسط الشهر بـ 30%+</span><span><i style="background:var(--ok-cell)"></i>أرخص بـ 25%+</span><span>دوس على أي يوم عشان تسجّل أو تعدّل</span></div></div>
  <div class="tscroll"><table class="t"><thead>
    <tr><th class="grp"></th>${groups.map(g => `<th class="grp sep" colspan="3">${g.label}</th>`).join("")}<th class="grp sep" colspan="3">الإجمالي</th><th class="grp sep">حجوزات</th></tr>
    <tr><th>اليوم</th>${groups.map(() => `<th class="sep">صرف</th><th>تحويلات</th><th>CPA</th>`).join("")}<th class="sep">صرف</th><th>تحويلات</th><th>CPA</th><th class="sep"></th></tr></thead><tbody>`;
  for (const d of days) {
    const dr = ad.filter(r => r.d === d), fut = d > tk;
    const cells = groups.map((g, i) => { const x = agg(dr.filter(g.f)); const cls = x.s > 0 && x.conv === 0 ? "bad" : rate("", x.cpl, avgs[i], true); return `<td class="sep">${z(x.s)}</td><td>${z(x.conv)}</td><td class="${cls}">${x.cpl != null ? fmt2(x.cpl) : x.s ? "∞" : ""}</td>`; }).join("");
    const t = agg(dr), b = agg(bk.filter(r => r.d === d)).bk, tcls = t.s > 0 && t.conv === 0 ? "bad" : rate("", t.cpl, totAvg, true);
    h += `<tr class="click${fut ? " future" : ""}" onclick="openEntry('${c.id}','${d}')"><td>${fromKey(d).getDate()} <span class="tiny muted">${DSHORT[fromKey(d).getDay()]}</span></td>${cells}<td class="sep"><b>${z(t.s)}</b></td><td><b>${z(t.conv)}</b></td><td class="${tcls}"><b>${t.cpl != null ? fmt2(t.cpl) : t.s ? "∞" : ""}</b></td><td class="sep">${z(b)}</td></tr>`;
  }
  const t = agg(ad);
  h += `<tr class="total"><td>الإجمالي</td>${groups.map(g => { const x = agg(ad.filter(g.f)); return `<td class="sep">${fmt(x.s)}</td><td>${fmt(x.conv)}</td><td>${fmt2(x.cpl)}</td>`; }).join("")}<td class="sep">${fmt(t.s)}</td><td>${fmt(t.conv)}</td><td>${fmt2(t.cpl)}</td><td class="sep">${z(agg(bk).bk)}</td></tr></tbody></table></div>`;
  return h;
}

const PCOLOR = name => { const k = String(name||"").toLowerCase().replace(/\s+/g,""); const b = BADGE[k]; if (b) return k === "snapchat" ? "#E8C800" : (k === "tiktok" || k === "x") ? "var(--mono-plat)" : b[0]; let h = 0; for (const ch of k) h = (h*31 + ch.charCodeAt(0)) >>> 0; return ["#7c4dff","#00897b","#ef6c00","#5d4037","#c2185b","#455a64"][h % 6]; };
const cur = c => c.currency === "SAR" ? "ر.س" : c.currency;
function mixBar(c, ad, total){
  const P = platformsInUse(c, ad).map(p => ({ p, s: agg(ad.filter(r => r.p === p)).s })).filter(x => x.s > 0).sort((a,b) => b.s - a.s);
  if (!P.length) return "";
  return `<div class="section-title" style="margin-bottom:0"><h3>توزيع الصرف على المنصات</h3></div>
    <div class="mix">${P.map(x => `<div title="${esc(x.p)}: ${fmt(x.s)} ${cur(c)}" style="flex:${x.s};background:${PCOLOR(x.p)}"></div>`).join("")}</div>
    <div class="mixlg">${P.map(x => `<span class="pname">${badge(x.p)} ${esc(x.p)}: <b class="num" style="color:var(--ink)">${fmt(x.s)} ${cur(c)}</b> · ${fmt(x.s/total*100)}%</span>`).join("")}</div>`;
}
function metricDefs(c, ad, rows){
  const tg = c.targets || {}, A = agg(rows);
  const vsAvg = (v, avg, lowerGood) => { if (v == null || !avg) return ""; const r = v / avg; const better = lowerGood ? r < 0.85 : r > 1.15, worse = lowerGood ? r > 1.15 : r < 0.85; return better ? "g" : worse ? "r" : "a"; };
  const dot = (cls, t) => `<span class="dot" style="background:${cls}"></span>${t}`;
  if (c.type === "store") return {
    roas: { b:"ROAS", l:"ROAS", v:x => x.sl ? fmt(x.roas,1) : "—", sub:x => `صرف ${fmt(x.s)} ${cur(c)}`,
      cls:x => !x.sl ? "" : tg.minRoas ? (x.roas >= tg.minRoas*1.1 ? "g" : x.roas >= tg.minRoas ? "a" : "r") : vsAvg(x.roas, A.roas, false),
      lg: tg.minRoas ? `ROAS = المبيعات ÷ الصرف. ${dot("var(--ok)","فوق التارجت بـ 10%+")} ${dot("var(--warn)","على التارجت بالعافية")} ${dot("var(--danger)",`تحت التارجت (${fmt2(tg.minRoas)})`)}` : `ROAS = المبيعات ÷ الصرف. اللون مقارنة بمتوسط الشهر (${fmt(A.roas,1)}): ${dot("var(--ok)","أحسن")} ${dot("var(--warn)","قريب منه")} ${dot("var(--danger)","أسوأ")}. حط تارجت من الإعدادات عشان اللون يبقى على التارجت.` },
    s:   { b:"الصرف", l:`الصرف (${cur(c)})`, v:x => fmt(x.s), sub:x => x.sl ? `ROAS ${fmt(x.roas,1)}` : "", cls:() => "", lg:`إجمالي صرف كل يوم على كل المنصات بالـ ${cur(c)}.` },
    sl:  { b:"المبيعات", l:`المبيعات (${cur(c)})`, v:x => x.sl >= 10000 ? fmt(x.sl/1000,1) + "K" : fmt(x.sl), sub:x => `صرف ${fmt(x.s)}`,
      cls:x => { const T = salesTarget(c, ymOf(rows[0] ? rows[0].d : todayK())), dt = T ? T / daysOfMonth(ymOf(rows[0] ? rows[0].d : todayK())).length : 0; return !dt || !x.sl ? "" : x.sl >= dt ? "g" : x.sl >= dt*0.85 ? "a" : "r"; },
      lg: (() => { const ym0 = ymOf(rows[0] ? rows[0].d : todayK()), T = salesTarget(c, ym0); if (!T) return `مبيعات كل يوم بالـ ${cur(c)}. K = ألف. حط تارجت مبيعات عشان الأيام تتلوّن.`; const dt = T / daysOfMonth(ym0).length; return `مبيعات كل يوم بالـ ${cur(c)} (K = ألف). المطلوب في اليوم عشان توصل لتارجت ${fmt(T)}: <b>${fmt(dt)}</b>. ${dot("var(--ok)","وصل المطلوب")} ${dot("var(--warn)","قريب (85%+)")} ${dot("var(--danger)","أقل")}`; })() },
    o:   { b:"الأوردرات", l:"الأوردرات", v:x => fmt(x.o), sub:x => x.cpp != null ? `CPP ${fmt2(x.cpp)}` : "", cls:() => "", lg:"عدد الأوردرات كل يوم." },
    cpp: { b:"CPP", l:`CPP (${cur(c)})`, v:x => x.cpp != null ? fmt2(x.cpp) : "—", sub:x => `أوردرات ${fmt(x.o)}`,
      cls:x => tg.maxCpp && x.cpp != null ? (x.cpp <= tg.maxCpp*0.9 ? "g" : x.cpp <= tg.maxCpp ? "a" : "r") : vsAvg(x.cpp, A.cpp, true),
      lg:`CPP = تكلفة الأوردر الواحد (الصرف ÷ الأوردرات). ${dot("var(--ok)","أرخص")} ${dot("var(--danger)","أغلى")} ${tg.maxCpp ? `من التارجت (${fmt2(tg.maxCpp)})` : `من متوسط الشهر (${fmt2(A.cpp)})`}` },
  };
  const AA = agg(ad);
  return {
    cpl: { b:"تكلفة التحويل", l:`تكلفة التحويل (${cur(c)})`, v:x => x.conv ? fmt2(x.cpl) : x.s ? "مفيش" : "—", sub:x => `${fmt(x.conv)} تحويل · صرف ${fmt(x.s)}`,
      cls:x => x.s && !x.conv ? "r" : tg.cpl && x.cpl != null ? (x.cpl <= tg.cpl*0.9 ? "g" : x.cpl <= tg.cpl ? "a" : "r") : vsAvg(x.cpl, AA.cpl, true),
      lg: tg.cpl ? `تكلفة التحويل = الصرف ÷ (ليدز + رسائل + مكالمات). ${dot("var(--ok)","أرخص من التارجت بـ 10%+")} ${dot("var(--warn)","على التارجت بالعافية")} ${dot("var(--danger)",`أغلى من التارجت (${fmt2(tg.cpl)}) أو صرف من غير تحويلات`)}` : `تكلفة التحويل = الصرف ÷ (ليدز + رسائل + مكالمات). اللون مقارنة بمتوسط الشهر (${fmt2(AA.cpl)}): ${dot("var(--ok)","أرخص")} ${dot("var(--warn)","قريب منه")} ${dot("var(--danger)","أغلى")}. حط تارجت من الإعدادات عشان اللون يبقى على التارجت.` },
    conv:{ b:"التحويلات", l:"التحويلات", v:x => fmt(x.conv), sub:x => [x.ld ? `${fmt(x.ld)} ليد` : "", x.ms ? `${fmt(x.ms)} رسالة` : "", x.ca ? `${fmt(x.ca)} مكالمة` : ""].filter(Boolean).join(" · "), cls:() => "", lg:"عدد التحويلات كل يوم (ليدز + رسائل + مكالمات)." },
    s:   { b:"الصرف", l:`الصرف (${cur(c)})`, v:x => fmt(x.s), sub:x => x.conv ? `${fmt(x.conv)} تحويل` : "", cls:() => "", lg:`إجمالي صرف كل يوم على كل المنصات بالـ ${cur(c)}.` },
    bk:  { b:"الحجوزات", l:"حجوزات فعلية", v:x => x.bk ? fmt(x.bk) : "—", sub:x => x.bk && x.s ? `تكلفة الحجز ${fmt(x.s/x.bk)}` : "", cls:() => "", lg:"الحجوزات الفعلية اللي العميل بعتها لكل يوم." },
  };
}
function calendar(c, ym, rows){
  const defs = metricDefs(c, adRows(rows), rows);
  const key = c.type === "store" ? "metricS" : "metricL";
  let m = ui[key]; if (!defs[m]) m = Object.keys(defs)[0];
  const D = defs[m], days = daysOfMonth(ym), tk = todayK();
  const off = (fromKey(days[0]).getDay() + 1) % 7; // week starts Saturday
  const mname = MONTHS[+ym.slice(5)-1];
  let h = `<div class="section-title"><h3>الشهر يوم بيوم</h3><span class="spacer"></span><span class="tiny muted">المربعات تعرض:</span>
    <div class="seg">${Object.entries(defs).map(([k,d]) => `<button class="${k===m?"on":""}" onclick="ui.${key}='${k}';saveUi();render()">${d.b}</button>`).join("")}</div></div>
  <div class="tiny muted" style="margin:-4px 0 10px">${D.lg}</div>
  <div class="cal calh">${["سبت","أحد","اثنين","تلات","أربع","خميس","جمعة"].map(x => `<div>${x}</div>`).join("")}</div>
  <div class="cal">${"<div></div>".repeat(off)}`;
  for (const d of days) {
    const dr = rows.filter(r => r.d === d), x = agg(c.type === "store" ? dr : adRows(dr)); if (c.type !== "store") x.bk = agg(dr.filter(r => r.p === "_bk")).bk;
    const dn = `${fromKey(d).getDate()} ${mname}`, sel = ui.selDay === d ? " sel" : "";
    if (d > tk) { h += `<div class="cd fut"><span class="dn">${dn}</span></div>`; continue; }
    if (!dr.length) { h += `<div class="cd e${sel}" onclick="ui.selDay='${d}';render()"><span class="dn">${dn}</span><span class="ml">لسه ماتسجلش</span><span class="mv">+ سجّل</span></div>`; continue; }
    h += `<div class="cd ${D.cls(x)}${sel}" onclick="ui.selDay='${d}';render()"><span class="dn">${dn}</span><span class="ml">${D.l}</span><span class="mv">${D.v(x)}</span><span class="sub">${D.sub(x)}</span></div>`;
  }
  h += `</div>`;
  if (ui.selDay && ui.selDay.startsWith(ym)) h += dayDetail(c, ui.selDay, rows.filter(r => r.d === ui.selDay));
  return h;
}
function bars(items, total, c, extra){
  return `<div class="bars">${items.map(x => `<div class="br"><span class="pname">${x.icon||""}${esc(x.name)}</span><div class="track"><i style="width:${total ? Math.max(2, x.s/total*100) : 0}%;background:${x.color}"></i></div><span class="val"><b>${fmt(x.s)} ${cur(c)}</b> · ${total ? fmt(x.s/total*100) : 0}%${extra ? extra(x) : ""}</span></div>`).join("")}</div>`;
}
function dayDetail(c, d, dr){
  const date = fmtDate(fromKey(d));
  if (!dr.length) return `<div class="det"><div class="row"><h3>${date}</h3></div><div class="small muted" style="margin-top:4px">لسه مفيش أرقام لليوم ده.</div><button class="btn primary sm" style="margin-top:10px" onclick="openEntry('${c.id}','${d}')">✍️ سجّل أرقام اليوم ده</button></div>`;
  const ad = adRows(dr), a = agg(c.type === "store" ? dr : ad), P = platformsInUse(c, ad).map(p => ({ name:p, icon:badge(p), color:PCOLOR(p), ...agg(ad.filter(r => r.p === p)) })).filter(x => x.s > 0 || x.conv > 0 || x.po > 0);
  let h = `<div class="det"><div class="row"><h3>تفاصيل ${date}</h3><span class="spacer"></span><button class="btn sm" onclick="openEntry('${c.id}','${d}')">✏️ تعديل الأرقام</button></div>`;
  if (c.type === "store") {
    h += `<div class="kv"><div>الصرف<b>${fmt(a.s)} ${cur(c)}</b></div><div>المبيعات<b>${fmt(a.sl)} ${cur(c)}</b></div><div>ROAS<b>${a.sl ? fmt2(a.roas) : "—"}</b></div><div>الأوردرات<b>${fmt(a.o)}</b></div><div>CPP<b>${a.cpp != null ? fmt2(a.cpp) + " " + cur(c) : "—"}</b></div><div>AOV<b>${a.aov != null ? fmt(a.aov) + " " + cur(c) : "—"}</b></div></div>`;
    if (a.so && a.po) h += `<div class="tiny muted" style="margin-top:6px">أوردرات المتجر ${fmt(a.so)} · المنصات بتقول ${fmt(a.po)}</div>`;
    if (P.length) h += `<div class="small muted" style="margin-top:14px">كل منصة في اليوم ده: الصرف (${cur(c)})، والأوردرات حسب المنصة، والـ CPP</div>` + bars(P.sort((x,y) => y.s - x.s), a.s, c, x => x.po ? ` · <b>${fmt(x.po)}</b> أوردر · CPP <b>${fmt2(x.s/x.po)}</b>` : "");
  } else {
    const bk = agg(dr.filter(r => r.p === "_bk"));
    h += `<div class="kv"><div>الصرف<b>${fmt(a.s)} ${cur(c)}</b></div><div>التحويلات<b>${fmt(a.conv)}</b></div><div>تكلفة التحويل<b>${a.cpl != null ? fmt2(a.cpl) + " " + cur(c) : "—"}</b></div><div>ليدز / رسائل / مكالمات<b>${fmt(a.ld)} / ${fmt(a.ms)} / ${fmt(a.ca)}</b></div>${bk.bk ? `<div>حجوزات فعلية<b>${fmt(bk.bk)}</b></div>` : ""}</div>`;
    const ex = x => ` · <b>${fmt(x.conv)}</b> تحويل · CPA <b>${x.cpl != null ? fmt2(x.cpl) : "—"}</b>`;
    if (P.length) h += `<div class="small muted" style="margin-top:14px">حسب المنصة: الصرف (${cur(c)})، والتحويلات، وتكلفة التحويل</div>` + bars(P.sort((x,y) => y.s - x.s), a.s, c, ex);
    const D = deptsInUse(c, ad);
    if (D.length) { const DS = D.map(dp => ({ name:dp, color:"var(--accent)", ...agg(ad.filter(r => r.dep === dp)) })).filter(x => x.s > 0 || x.conv > 0); if (DS.length) h += `<div class="small muted" style="margin-top:14px">حسب القسم</div>` + bars(DS.sort((x,y) => y.s - x.s), a.s, c, ex); }
  }
  return h + `</div>`;
}
function salesTarget(c, ym){ const t = c.targets || {}; const m = t.salesMonths && t.salesMonths[ym]; return m != null ? (m || null) : (t.sales || null); }
function salesCard(c, ym, a, pa){
  const T = salesTarget(c, ym);
  let h = `<div class="stat"><div class="l row" style="gap:6px">المبيعات<span class="spacer"></span><button class="btn xs ghost" style="padding:0 4px" onclick="openSalesTarget('${c.id}','${ym}')">🎯 ${T ? "التارجت" : "+ تارجت"}</button></div><div class="n">${fmt(a.sl)} <span class="small muted">${cur(c)}</span></div>`;
  if (!T) return h + deltaHtml(a.sl, pa.sl, true) + `</div>`;
  const pct = a.sl / T * 100, n = daysOfMonth(ym).length, tk = todayK(), isCur = ymOf(tk) === ym;
  h += `<div class="progress" style="margin-top:6px"><i style="width:${Math.min(100,pct)}%;background:${pct >= 100 ? "var(--ok)" : "var(--accent)"}"></i></div>
    <div class="d"><b>${fmt(pct)}%</b> من تارجت ${fmt(T)} ${cur(c)}</div>`;
  if (isCur && pct < 100) {
    const passed = fromKey(tk).getDate() - 1, left = n - passed, expected = T * passed / n, need = (T - a.sl) / Math.max(1, left);
    if (passed > 0) h += `<div class="d ${a.sl >= expected ? "up" : "down"}">${a.sl >= expected ? "ماشي أسرع من المطلوب" : `متأخر ${fmt(expected - a.sl)} ${cur(c)} عن المطلوب لحد امبارح`}</div>`;
    h += `<div class="d muted">محتاج ${fmt(need)} ${cur(c)} في اليوم الباقي ${left} يوم</div>`;
  } else if (pct >= 100) h += `<div class="d up">التارجت اتحقق ✓</div>`;
  else h += `<div class="d down">فاضل ${fmt(T - a.sl)} ${cur(c)} عن التارجت</div>`;
  return h + `</div>`;
}
function openSalesTarget(cid, ym){
  const c = clientById(cid), t = c.targets || {}, m = t.salesMonths && t.salesMonths[ym];
  openModal(`<h2>🎯 تارجت مبيعات ${monthLabel(ym)}</h2>
    <p class="small muted">اختياري. سيبه فاضي لو مش عاوز تارجت للشهر ده.</p>
    <label class="f">تارجت المبيعات (${esc(c.currency)})</label><input class="inp" id="stVal" type="number" step="1" autofocus value="${m != null ? (m || "") : (t.sales ?? "")}">
    <label class="check"><input type="checkbox" id="stDef" ${m == null ? "checked" : ""}> خليه التارجت الأساسي لكل الشهور</label>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveSalesTarget('${cid}','${ym}')">حفظ</button></div>`);
}
function saveSalesTarget(cid, ym){
  const c = clientById(cid), v = parseFloat($("#stVal").value), val = isFinite(v) && v > 0 ? v : 0;
  c.targets = c.targets || {}; c.targets.salesMonths = c.targets.salesMonths || {};
  if ($("#stDef").checked) { c.targets.sales = val || undefined; delete c.targets.salesMonths[ym]; }
  else c.targets.salesMonths[ym] = val;
  persist(); if (c.sheet && M[c.id]) queueWrite(c.id, [ym]); closeModal(); render(); toast("اتحفظ ✓");
}
function storeDash2(c, ym, rows, a, pa){
  const tg = c.targets || {}, ad = adRows(rows);
  let h = `<div class="stats">
    <div class="stat"><div class="l">الصرف</div><div class="n">${fmt(a.s)} <span class="small muted">${cur(c)}</span></div>${deltaHtml(a.s, pa.s, true)}</div>
    ${salesCard(c, ym, a, pa)}
    <div class="stat"><div class="l">ROAS الشهر${tg.minRoas ? ` · التارجت ${fmt2(tg.minRoas)}` : ""}</div><div class="n">${a.sl ? `<span class="hl">${fmt2(a.roas)}</span>` : "—"}</div>${tg.minRoas && a.sl ? `<div class="d ${a.roas >= tg.minRoas ? "up" : "down"}">${a.roas >= tg.minRoas ? "فوق التارجت" : "تحت التارجت"}</div>` : deltaHtml(a.roas, pa.roas, true)}</div>
    <div class="stat"><div class="l">الأوردرات ${a.so ? "(من المتجر)" : a.po ? "(حسب المنصات)" : ""} · CPP ${a.cpp != null ? fmt2(a.cpp) : "—"} · AOV ${a.aov != null ? fmt(a.aov) : "—"}</div><div class="n">${fmt(a.o)}</div>${a.soB ? `<div class="d muted">في الأيام اللي فيها الرقمين: المتجر ${fmt(a.soB)} · المنصات بتقول ${fmt(a.poB)}</div>` : deltaHtml(a.o, pa.o, true)}</div></div>`;
  h += mixBar(c, ad, a.s);
  const PO = platformsInUse(c, ad).map(p => ({ name:p, icon:badge(p), color:PCOLOR(p), ...agg(ad.filter(r => r.p === p)) })).filter(x => x.s > 0 || x.po > 0).sort((x,y) => y.s - x.s);
  if (PO.some(x => x.po)) h += `<div class="section-title" style="margin-bottom:0"><h3>المنصات في الشهر</h3><span class="tiny muted">الصرف (${cur(c)})، والأوردرات حسب كل منصة، وتكلفة الأوردر (CPP) على المنصة</span></div>` + bars(PO, a.s, c, x => ` · <b>${fmt(x.po)}</b> أوردر · CPP <b>${x.po ? fmt2(x.s/x.po) : "—"}</b>`);
  h += calendar(c, ym, rows);
  h += tableToggle(c, ym, rows);
  return h;
}
function leadsDash2(c, ym, rows, a, pa){
  const tg = c.targets || {}, ad = adRows(rows), A = agg(ad), bk = agg(rows.filter(r => r.p === "_bk"));
  const days = daysOfMonth(ym), ls = c.leadSheet ? leadStats(c, ym + "-01", days[days.length-1]) : null;
  let h = `<div class="stats">
    <div class="stat"><div class="l">الصرف</div><div class="n">${fmt(A.s)} <span class="small muted">${cur(c)}</span></div>${deltaHtml(A.s, pa.s, true)}</div>
    <div class="stat"><div class="l">التحويلات · ليدز ${fmt(A.ld)} · رسائل ${fmt(A.ms)} · مكالمات ${fmt(A.ca)}</div><div class="n">${fmt(A.conv)}</div>${deltaHtml(A.conv, pa.conv, true)}</div>
    <div class="stat"><div class="l">تكلفة التحويل${tg.cpl ? ` · التارجت ${fmt2(tg.cpl)}` : ""}</div><div class="n">${A.cpl != null ? `<span class="hl">${fmt2(A.cpl)}</span>` : "—"} <span class="small muted">${cur(c)}</span></div>${tg.cpl && A.cpl != null ? `<div class="d ${A.cpl <= tg.cpl ? "up" : "down"}">${A.cpl <= tg.cpl ? "أرخص من التارجت" : "أغلى من التارجت"}</div>` : deltaHtml(A.cpl, pa.cpl, false)}</div>
    <div class="stat"><div class="l">حجوزات فعلية${bk.bk && A.s ? ` · تكلفة الحجز ${fmt(A.s/bk.bk)} ${cur(c)}` : ""}</div><div class="n">${bk.bk ? fmt(bk.bk) : ls ? fmt(ls.b) : "—"}</div><div class="d muted">${bk.bk ? "من الأرقام اللي سجلتها" : ls ? "من شيت الليدز" : "لسه مفيش"}</div></div></div>`;
  h += mixBar(c, ad, A.s);
  const D = deptsInUse(c, ad);
  if (D.length && A.s) {
    const DS = D.map(dp => ({ name:dp, color:"var(--accent)", ...agg(ad.filter(r => r.dep === dp)) })).filter(x => x.s > 0 || x.conv > 0).sort((x,y) => y.s - x.s);
    h += `<div class="section-title" style="margin-bottom:0"><h3>الأقسام</h3><span class="tiny muted">الصرف (${cur(c)})، والتحويلات، وتكلفة التحويل لكل قسم في الشهر</span></div>` + bars(DS, A.s, c, x => ` · <b>${fmt(x.conv)}</b> تحويل · CPA <b>${x.cpl != null ? fmt2(x.cpl) : "—"}</b>`);
  }
  h += calendar(c, ym, rows);
  h += tableToggle(c, ym, rows);
  h += leadSheetBlock(c, ls);
  return h;
}
function tableToggle(c, ym, rows){
  const open = !!ui.showTable;
  let h = `<div class="section-title"><button class="btn sm" onclick="ui.showTable=${!open};saveUi();render()">${open ? "▲ اخفي الجدول التفصيلي" : "▼ اعرض الجدول التفصيلي (كل الأيام بالأرقام)"}</button></div>`;
  if (!open) return h;
  if (c.type === "store") return h + storeTable(c, ym, rows);
  return h + matrixLeads(c, ym, rows, platformsInUse(c, rows), deptsInUse(c, rows)).replace(/<div class="section-title"><h3>الماتريكس اليومي<\/h3>/, '<div class="section-title" style="margin-top:0"><h3>الجدول التفصيلي</h3>');
}
function storeTable(c, ym, rows){
  const days = daysOfMonth(ym), tk = todayK(), ad = adRows(rows), P = platformsInUse(c, rows), a = agg(rows);
  let h = `<div class="tscroll"><table class="t"><thead><tr><th>اليوم</th>${P.map((p,i) => `<th class="${i===0?"sep":""}">${pname(p)}</th>`).join("")}<th class="sep">إجمالي الصرف</th><th>الأوردرات</th><th>CPP</th><th>المبيعات</th><th>ROAS</th><th>AOV</th></tr></thead><tbody>`;
  for (const d of days) { if (d > tk) break; const dr = rows.filter(r => r.d === d), x = agg(dr);
    h += `<tr class="click" onclick="openEntry('${c.id}','${d}')"><td>${fromKey(d).getDate()} <span class="tiny muted">${DSHORT[fromKey(d).getDay()]}</span></td>${P.map((p,i) => { const y = agg(ad.filter(r => r.d === d && r.p === p)); return `<td class="${i===0?"sep":""}">${z(y.s)}${y.po ? ` <span class="tiny muted">/ ${fmt(y.po)} أوردر</span>` : ""}</td>`; }).join("")}<td class="sep"><b>${z(x.s)}</b></td><td>${z(x.o)}</td><td>${x.cpp != null ? fmt2(x.cpp) : ""}</td><td>${z(x.sl)}</td><td><b>${x.sl ? fmt2(x.roas) : ""}</b></td><td>${x.aov != null ? fmt(x.aov) : ""}</td></tr>`; }
  return h + `<tr class="total"><td>الإجمالي</td>${P.map((p,i) => `<td class="${i===0?"sep":""}">${fmt(agg(ad.filter(r => r.p === p)).s)}</td>`).join("")}<td class="sep">${fmt(a.s)}</td><td>${fmt(a.o)}</td><td>${fmt2(a.cpp)}</td><td>${fmt(a.sl)}</td><td>${fmt2(a.roas)}</td><td>${fmt(a.aov)}</td></tr></tbody></table></div>`;
}



/* ================= Config ================= */
const SB_URL = "https://apnxxhvjqnqgpryscixg.supabase.co";
const SB_KEY = "sb_publishable_WXafq36LqstgndJfCjh0Gg_y52NhYYr";
const JOBS = ["Media Buyer","Editor","Designer","Motion","UI","SEO","Programming","Social Media","Account Manager","Marketing Manager","CMO","Sales Manager"];
let sb = null;

/* ================= State ================= */
let GR = {};                  // member_grants: extra per-member access (visa, library), set by admin
const can = g => isAdmin() || !!(me && GR[me.id] && GR[me.id][g]);
let me = null;                // my profile
let profiles = [], clients = [], members = [], tasks = [], ST = {};
const M = {}, Mload = {};
let ui = { tab: "today", date: todayK(), q: "", clientId: null, month: ymOf(todayK()), view: "platform" };
try { Object.assign(ui, JSON.parse(localStorage.getItem("zs-team-ui")||"{}"), { date: todayK() }); } catch(e){}
function saveUi(){ try { localStorage.setItem("zs-team-ui", JSON.stringify({ tab:ui.tab, clientId:ui.clientId, view:ui.view, month:ui.month, metricS:ui.metricS, metricL:ui.metricL, showTable:ui.showTable })); } catch(e){} }
const isAdmin = () => me && me.role === "admin";
const clientById = id => clients.find(c => c.id === id);
const profileById = id => profiles.find(p => p.id === id);
const myMembership = cid => members.find(m => m.client_id === cid && m.user_id === me.id);
const canFiles = cid => isAdmin() || !!(myMembership(cid) || {}).see_files;
const canSeeNumbers = cid => isAdmin() || !!(myMembership(cid) || {}).see_numbers;
const myPlatforms = c => isAdmin() ? plats(c).map(p => p.name) : ((myMembership(c.id) || {}).platforms || []);
function plats(c){ return (c.platforms||[]).map(p => typeof p === "string" ? { name:p, cur:c.currency||"SAR" } : p); }
let LS = {}, LSload = {};
async function loadLeadStats(cid, force){
  if (LSload[cid] && !force) return LSload[cid];
  LSload[cid] = (async () => { try { LS[cid] = await q(sb.from("lead_stats").select("d,tab,p,dep,leads,booked").eq("client_id", cid).order("d"), "ls"); } catch(e){ LS[cid] = []; } render(); })();
  return LSload[cid];
}
function leadStats(c, from, to){
  if (!(c.id in LS)) { LS[c.id] = null; loadLeadStats(c.id); return null; }
  const L = (LS[c.id] || []).filter(r => r.d >= from && r.d <= to);
  if (!L.length) return { n:0, b:0, rows:[], empty:true };
  return { n: L.reduce((a, r) => a + r.leads, 0), b: L.reduce((a, r) => a + r.booked, 0), rows: L };
}
const initials = n => { n = String(n||"?").trim(); const parts = n.split(/\s+/); return (parts.length > 1 ? parts[0][0] + parts[1][0] : n.slice(0,2)); };
function avatar(pid, size){ const p = profileById(pid); const nm = p ? (p.name || p.email) : "؟"; let h = 0; for (const ch of String(pid||"")) h = (h*31 + ch.charCodeAt(0)) >>> 0; const hues = ["var(--accent-soft)","var(--ok-cell)","var(--amb-cell)","var(--bad-cell)","var(--grey-chip)"]; const ink = ["var(--accent)","var(--ok-ink)","var(--amb-ink)","var(--bad-ink)","var(--muted)"]; const i = h % 5; return `<span class="av" title="${esc(nm)}" style="${size?`width:${size}px;height:${size}px;font-size:${Math.round(size*.42)}px;`:""}background:${hues[i]};color:${ink[i]}">${esc(initials(nm))}</span>`; }
const personName = pid => { if (!pid || (me && pid === me.id && isAdmin())) return "انت"; const p = profileById(pid); return p ? (p.name || p.email) : "—"; };
const assigneeOf = t => t.assigneeId || (profiles.find(p => p.role === "admin") || {}).id;
const isMine = t => me && (t.assigneeId === me.id || (!t.assigneeId && isAdmin()));

/* ================= Data ================= */
function mapTask(r){ return { id:r.id, clientId:r.client_id, assigneeId:r.assignee_id, title:r.title, kind:r.kind, repeat:r.repeat, days:r.days||[], every:r.every, monthDay:r.month_day, date:r.date, time:r.time, note:r.note, brief:r.brief, needsReview:r.needs_review, skipFriday:r.skip_friday, paused:r.paused, created:r.created, createdBy:r.created_by }; }
function taskToDb(t){ return { client_id:t.clientId||null, assignee_id:t.assigneeId||null, title:t.title, kind:t.kind||null, repeat:t.repeat, days:t.days||[], every:t.every||null, month_day:t.monthDay||null, date:t.date||null, time:t.time||null, note:t.note||null, brief:t.brief||null, needs_review:!!t.needsReview, skip_friday:!!t.skipFriday, paused:!!t.paused }; }
function mapMetric(r){ return { id:r.id, d:r.d, p:r.p, dep:r.dep||"", s:+r.s||0, ca:+r.ca||0, ms:+r.ms||0, ld:+r.ld||0, in:+r.ins||0, bk:+r.bk||0, bv:+r.bv||0, o:+r.o||0, sl:+r.sl||0, by:r.entered_by, reviewed:r.reviewed }; }
async function q(promise, label){ const { data, error } = await promise; if (error) { console.error(label, error); throw error; } return data; }
async function loadAll(){
  const since = addDaysK(todayK(), -120);
  const [p, c, m, t, s] = await Promise.all([
    q(sb.from("profiles").select("*").order("created_at"), "profiles"),
    q(sb.from("clients").select("*").order("name"), "clients"),
    q(sb.from("client_members").select("*"), "members"),
    q(sb.from("tasks").select("*"), "tasks"),
    q(sb.from("task_status").select("*").gte("day", since), "status"),
  ]);
  c.forEach(x => { x.leadSheet = x.lead_sheet && x.lead_sheet.url ? x.lead_sheet : null; });
  profiles = p; clients = c; members = m; tasks = t.map(mapTask);
  ST = {}; for (const r of s) ST[r.task_id + "|" + r.day] = r;
  me = profiles.find(x => x.id === me.id) || me;
  try { const g = await q(sb.from("member_grants").select("*"), "grants"); GR = {}; for (const r of g) GR[r.user_id] = r; } catch(e){ GR = {}; }
}
async function loadMetrics(cid, force){
  if (!canSeeNumbers(cid) && !isAdmin()) { const c = clientById(cid); if (!c || !myPlatforms(c).length) return; }
  if (Mload[cid] && !force) return Mload[cid];
  Mload[cid] = (async () => { try { const rows = await q(sb.from("metrics").select("*").eq("client_id", cid).order("d"), "metrics"); M[cid] = rows.map(mapMetric); } catch(e){ M[cid] = M[cid] || []; } render(); })();
  return Mload[cid];
}

/* ================= Task status ================= */
const stOf = (t, dk) => ST[t.id + "|" + dk];
function stateOf(t, dk){ const s = stOf(t, dk); return s ? s.state : null; }
const isDone = (id, dk) => { const s = ST[id + "|" + dk]; return !!s && (s.state === "done" || s.state === "approved" || s.state === "submitted"); };
const isClosed = (t, dk) => { const s = stateOf(t, dk); return s === "done" || s === "approved"; };
async function toggleDone(id, dk, reopenCid){
  const t = tasks.find(x => x.id === id); if (!t) return;
  const key = id + "|" + dk, cur = ST[key];
  try {
    if (cur && (cur.state === "done" || cur.state === "approved")) { await q(sb.from("task_status").delete().eq("task_id", id).eq("day", dk), "undone"); delete ST[key]; }
    else { const row = { task_id:id, day:dk, state:"done", by_user:me.id, updated_at:new Date().toISOString() }; await q(sb.from("task_status").upsert(row), "done"); ST[key] = row; }
  } catch(e){ toast("ماتحفظش، جرب تاني"); }
  render(); if (reopenCid) openDayCard(reopenCid);
}
async function setDone(id, dk, val){
  const key = id + "|" + dk;
  if (val) { const row = { task_id:id, day:dk, state:"done", by_user:me.id, updated_at:new Date().toISOString() }; ST[key] = row; try { await sb.from("task_status").upsert(row); } catch(e){} }
  else { delete ST[key]; try { await sb.from("task_status").delete().eq("task_id", id).eq("day", dk); } catch(e){} }
}
function overdueOnce(tk){ return tasks.filter(t => t.repeat === "once" && !t.paused && t.date && t.date < tk && !isClosed(t, t.date) && (!t.clientId || clientById(t.clientId)?.status !== "paused")); }
const visibleTasks = () => isAdmin() ? tasks : tasks.filter(t => t.assigneeId === me.id);

/* ================= Alerts ================= */
function clientAlerts(c){
  const out = []; if (c.status === "paused" || !M[c.id] || !canSeeNumbers(c.id)) return out;
  const t = todayK(), y = addDaysK(t,-1), f3 = addDaysK(t,-3), tg = c.targets || {};
  const rows = M[c.id].filter(r => r.d >= f3 && r.d <= y), a = agg(rows);
  if (a.s > 0) {
    if (c.type === "leads" && tg.cpl && a.cpl != null && a.cpl > tg.cpl) out.push(`تكلفة التحويل آخر 3 أيام <b class="num">${fmt2(a.cpl)}</b> أعلى من التارجت ${fmt2(tg.cpl)}`);
    if (c.type === "leads" && a.conv === 0) out.push(`صرف <b class="num">${fmt(a.s)}</b> آخر 3 أيام من غير ولا تحويل`);
    if (c.type === "store" && tg.minRoas && a.roas != null && a.sl && a.roas < tg.minRoas) out.push(`الـ ROAS آخر 3 أيام <b class="num">${fmt2(a.roas)}</b> أقل من التارجت ${fmt2(tg.minRoas)}`);
    if (c.type === "store" && tg.maxCpp && a.cpp != null && a.cpp > tg.maxCpp) out.push(`الـ CPP آخر 3 أيام <b class="num">${fmt2(a.cpp)}</b> أعلى من التارجت ${fmt2(tg.maxCpp)}`);
  }
  if (M[c.id].length && !M[c.id].some(r => r.d === y)) out.push(`مسجلتش أرقام امبارح (${fmtShort(y)})`);
  return out;
}
function quickKpi(c){
  if (!M[c.id] || !canSeeNumbers(c.id)) return ""; const y = addDaysK(todayK(),-1), a = agg(M[c.id].filter(r => r.d === y)); if (!a.s && !a.sl) return "";
  return `<span class="chip grey" title="أرقام امبارح">امبارح: صرف ${fmt(a.s)} · ${c.type === "store" ? `ROAS ${fmt2(a.roas)}` : `CPA ${fmt2(a.cpl)}`}</span>`;
}

/* ================= Render / nav ================= */
const ICONS = {
  today:'<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="17" r="3"/>',
  clients:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14h3"/>',
  review:'<path d="M5 12l4 4L19 6"/>',
  library:'<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M16.5 4.5l3.8 1-3.9 14.6-3.8-1z"/>',
  finance:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
const ico = k => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]}</svg>`;
const SHELL2 = `<div class="shell"><aside class="side">
  <div class="brand"><svg width="26" height="26" viewBox="0 0 48 48" aria-hidden="true"><rect class="zm-ink" x="0" y="28" width="12" height="20" rx="2"/><rect class="zm-brand" x="18" y="16" width="12" height="32" rx="2"/><rect class="zm-signal" x="36" y="0" width="12" height="12" rx="2"/><rect class="zm-brand" x="36" y="15" width="12" height="33" rx="2"/></svg><div><div class="nm">زياد إبراهيم</div><div class="sub">Work System</div></div></div>
  <nav class="snav" id="tabs"></nav>
  <div class="side-foot" id="who"></div>
</aside><main class="main" id="view"><div class="card empty">بيحمّل…</div></main></div>`;
const pageHead = (title, sub, actions) => `<div class="ph"><div><h1>${title}</h1>${sub ? `<div class="ph-sub">${sub}</div>` : ""}</div><span class="spacer"></span>${actions || ""}</div>`;
function render(){
  if (!me) return;
  if (ui.tab === "team") { ui.tab = "settings"; ui.stab = "team"; }
  if (!isAdmin() && (ui.tab === "review" || ui.tab === "finance")) ui.tab = "today";
  const pending = isAdmin() ? reviewCount() : 0;
  const tabs = isAdmin() ? [["today","Today"],["clients","Clients"],["library","Library"],["review","Review"],["finance","Finance"],["settings","Settings"]] : [["today","My Tasks"],["clients","Clients"],["library","Library"],["settings","Settings"]];
  const cur = ui.tab === "client" ? "clients" : ui.tab;
  const act = clients.filter(c => c.status !== "paused").sort((a,b) => (a.is_test - b.is_test) || a.name.localeCompare(b.name, "ar"));
  $("#tabs").innerHTML = tabs.map(([k,l]) => `<button data-tab="${k}" class="${cur === k ? "active" : ""}">${ico(k === "today" ? "today" : k)}<span>${l}</span>${k === "review" && pending ? `<span class="nb">${pending}</span>` : ""}</button>` +
    (k === "clients" && act.length ? `<div class="snav-sub">${act.map(c => `<a href="#" class="${ui.tab === "client" && ui.clientId === c.id ? "on" : ""}" onclick="go('client','${c.id}');return false">${c.logo_url ? clientLogo(c, 18) : `<span class="cdot ${c.type}"></span>`}${esc(c.name)}</a>`).join("")}</div>` : "")).join("");
  $("#who").innerHTML = `<button class="whob" onclick="go('settings');ui.stab='account';render()">${avatar(me.id, 30)}<span><b>${esc(me.name || me.email)}</b><span class="tiny muted">${isAdmin() ? "Admin" : esc(me.job || "Team")}</span>${verLabel()}</span></button>${themeBtn()}`;
  const v = $("#view");
  if (ui.tab === "client") v.innerHTML = viewClient();
  else if (ui.tab === "clients") v.innerHTML = viewClients();
  else if (ui.tab === "review") v.innerHTML = viewReview();
  else if (ui.tab === "settings") v.innerHTML = viewSettings();
  else if (ui.tab === "library") v.innerHTML = viewLibrary();
  else if (ui.tab === "finance" && isAdmin()) v.innerHTML = viewFinance();
  else v.innerHTML = viewToday();
}
function go(tab, cid){ ui.tab = tab; if (cid) { ui.clientId = cid; ui.month = ymOf(addDaysK(todayK(), -1)); ui.selDay = null; loadMetrics(cid); } saveUi(); render(); window.scrollTo(0,0); }
document.addEventListener("click", e => { const b = e.target.closest("#tabs button"); if (b) go(b.dataset.tab); });

/* ================= Today ================= */
function viewToday(){
  if (!isAdmin()) return viewMyTasks();
  const tk = todayK(), dk = ui.date, d = fromKey(dk), VT = visibleTasks();
  const due = VT.filter(t => isDueOn(t, dk));
  const overdue = dk === tk ? overdueOnce(tk).filter(t => VT.includes(t)) : [];
  const doneN = due.filter(t => isDone(t.id, dk)).length, pct = due.length ? Math.round(doneN/due.length*100) : 0;
  const groups = new Map(); for (const t of due) { const k = t.clientId || "_"; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t); }
  for (const t of overdue) { const k = t.clientId || "_"; if (!groups.has(k)) groups.set(k, []); }
  const rel = dk === tk ? "النهارده" : dk === addDaysK(tk,1) ? "بكرة" : dk === addDaysK(tk,-1) ? "امبارح" : "";
  const returned = !isAdmin() ? VT.filter(t => Object.values(ST).some(s => s.task_id === t.id && s.state === "returned")) : [];
  let h = pageHead(isAdmin() ? "Today" : "My Tasks", isAdmin() ? "مهام النهارده لكل العملاء والفريق" : "التاسكات المسنودة عليك") + `<div class="daybar">
    <button class="btn sm" onclick="ui.date=addDaysK(ui.date,1);render()" aria-label="اليوم اللي بعده">›</button>
    <div class="date">${rel ? rel + " — " : ""}${fmtDate(d)}</div>
    <button class="btn sm" onclick="ui.date=addDaysK(ui.date,-1);render()" aria-label="اليوم اللي قبله">‹</button>
    ${dk !== tk ? `<button class="btn sm" onclick="ui.date=todayK();render()">ارجع للنهارده</button>` : ""}
    <span class="spacer"></span>${isAdmin() ? `<button class="btn primary sm" onclick="openTask(null,{date:'${dk}',repeat:'once'})">+ مهمة</button>` : ""}</div>
  <div class="strip"><span class="st-prog"><b class="num">${doneN}</b><span class="muted">/${due.length}</span> خلصت<span class="st-bar"><i style="width:${pct}%"></i></span></span>
    ${reviewCount() ? `<a href="#" class="st-chip amb" onclick="go('review');return false">${reviewCount()} مستني مراجعتك ←</a>` : ""}
    ${overdue.length ? `<span class="st-chip bad">${overdue.length} متأخرة</span>` : ""}</div>`;
  if (returned.length) h += `<div class="remind" style="border-inline-start-color:var(--danger)"><span class="rm-ic">↩︎</span><div><div class="rm-t">زياد رجّعلك ${returned.length} ${returned.length === 1 ? "تاسك" : "تاسكات"} للتعديل</div><div class="small">${returned.map(t => `<a href="#" onclick="openSubmit('${t.id}','${returnedDay(t)}');return false">${esc(t.title)}</a>`).join("، ")}</div></div></div>`;
  if (!clients.length && isAdmin()) return h + `<div class="card empty">مفيش عملاء لسه. روح على Clients وضيف أول عميل.</div>`;
  if (!groups.size) return h + `<div class="card empty">${isAdmin() ? "مفيش مهام في اليوم ده 🎉" : "مفيش تاسكات عليك في اليوم ده 🎉"}</div>`;
  for (const [kind, label, per] of [["monthlyReport","الريبورت الشهري", `عن ${monthLabel(ymAdd(ymOf(dk),-1))}`],["weeklyReport","الريبورت الأسبوعي","عن الأسبوع ده"]]) {
    const ts = due.filter(t => t.kind === kind), pend = ts.filter(t => !isDone(t.id, dk)); if (!ts.length) continue;
    const names = pend.map(t => { const c = clientById(t.clientId); return c ? `<a href="#" onclick="openDayCard('${c.id}');return false">${esc(c.name)}</a>` : "عام"; });
    h += pend.length ? `<div class="remind"><span class="rm-ic">📄</span><div><div class="rm-t">النهارده يوم ${label} <span class="muted small">${per}</span></div><div class="small">لسه لازم يتعمل لـ ${pend.length} ${pend.length === 1 ? "عميل" : "عملاء"}: ${names.join("، ")}</div></div></div>`
      : `<div class="remind ok"><span class="rm-ic">✓</span><div><div class="rm-t">${label} خلص لكل العملاء</div></div></div>`;
  }
  const info = [...groups.entries()].map(([cid, ts]) => {
    const c = cid === "_" ? null : clientById(cid), od = overdue.filter(t => (t.clientId || "_") === cid);
    const dn = ts.filter(t => isDone(t.id, dk)).length, pending = ts.filter(t => !isDone(t.id, dk));
    const waiting = ts.filter(t => stateOf(t, dk) === "submitted").length;
    const al = c && dk === tk ? clientAlerts(c) : [];
    const team = [...new Set(ts.map(t => t.assigneeId).filter(x => x && x !== me.id))];
    return { cid, c, ts, od, dn, pending, waiting, al, team, all: !pending.length && !od.length };
  }).sort((a,b) => { if (a.cid === "_") return 1; if (b.cid === "_") return -1; if (a.all !== b.all) return a.all ? 1 : -1; const rk = y => y.pending.filter(t => /Report$/.test(t.kind||"")).length + y.od.length + y.al.length + y.waiting; if (rk(a) !== rk(b)) return rk(b) - rk(a); return (a.c?.name||"").localeCompare(b.c?.name||"","ar"); });
  h += `<div class="tgrid">${info.map(x => {
    const total = x.ts.length, p = total ? Math.round(x.dn/total*100) : 100, next = x.od[0] || x.pending[0];
    return `<button class="tcard${x.all ? " done" : ""}" onclick="openDayCard('${x.cid}')">
      <div class="tc-top">${x.c ? clientLogo(x.c, 28) : ""}<span class="tc-name">${x.c ? esc(x.c.name) : "مهام عامة"}</span>${x.c ? `<span class="chip grey">${x.c.type === "store" ? "متجر" : "ليدز"}</span>` : ""}<span class="spacer"></span>
        ${x.all ? `<span class="chip ok">خلص ✓</span>` : `<span class="tc-count num">${x.dn}<span class="muted">/${total}</span></span>`}</div>
      <div class="tc-bar"><i style="width:${p}%"></i></div>
      <div class="row" style="gap:4px">${x.c ? `<span class="tc-plats">${plats(x.c).map(pp => badge(pp.name)).join("")}</span>` : ""}<span class="spacer"></span>${x.team.map(pid => avatar(pid, 22)).join("")}</div>
      ${x.c && quickKpi(x.c) ? `<div class="tc-kpi">${quickKpi(x.c)}</div>` : ""}
      ${x.c && bestYesterday(x.c) && bestYesterday(x.c).best ? `<div class="tc-best">🏆 <b>${esc(bestYesterday(x.c).best.name)}</b> أرخص منصة امبارح · ${bestYesterday(x.c).R.unit} <span class="num">${fmt2(bestYesterday(x.c).best.cost)}</span></div>` : ""}
      <div class="tc-flags">${x.pending.some(t => t.kind === "monthlyReport") ? `<span class="chip rp">📄 الريبورت الشهري</span>` : ""}${x.pending.some(t => t.kind === "weeklyReport") ? `<span class="chip rp">📄 الريبورت الأسبوعي</span>` : ""}${x.waiting ? `<span class="chip amb">${isAdmin() ? `${x.waiting} مستني مراجعتك` : `${x.waiting} عند زياد للمراجعة`}</span>` : ""}${x.od.length ? `<span class="chip warn">${x.od.length} متأخرة</span>` : ""}${x.al.length ? `<span class="chip warn">⚠️ ${x.al.length} تنبيه</span>` : ""}</div>
      <div class="tc-next">${next ? `<span class="muted">الجاي:</span> ${esc(next.title)}${isAdmin() && next.assigneeId && next.assigneeId !== me.id ? ` <span class="muted">· ${esc(personName(next.assigneeId))}</span>` : ""}` : `<span class="muted">مفيش حاجة فاضلة</span>`}</div>
    </button>`;
  }).join("")}</div>`;
  return h;
}
function returnedDay(t){ const s = Object.values(ST).find(s => s.task_id === t.id && s.state === "returned"); return s ? s.day : todayK(); }
function taskRow(t, dk, cid){
  const st = stOf(t, dk), state = st ? st.state : null, mine = isMine(t), c = t.clientId ? clientById(t.clientId) : null;
  const closed = state === "done" || state === "approved";
  let action = "", stateChip = "";
  if (state === "submitted") stateChip = `<span class="chip amb">${isAdmin() ? "مستني مراجعتك" : "اتسلّم · مستني المراجعة"}</span>`;
  if (state === "approved") stateChip = `<span class="chip ok">اتوافق عليه ✓</span>`;
  if (state === "returned") stateChip = `<span class="chip warn">اترجع للتعديل</span>`;
  if (mine && t.kind === "metrics" && c) action = `<button class="btn xs primary" onclick="openEntry('${c.id}','${addDaysK(dk,-1)}','${t.id}','${dk}')">✍️ سجّل الأرقام</button>`;
  if (mine && t.kind === "meeting" && c && isAdmin()) action = `<button class="btn xs primary" onclick="openMeeting('${c.id}','${t.id}','${dk}')">📅 حدد الميعاد</button>`;
  if (mine && t.needsReview && !isAdmin() && !closed && state !== "submitted") action = `<button class="btn xs primary" onclick="openSubmit('${t.id}','${dk}')">${state === "returned" ? "سلّم تاني" : "سلّم"}</button>`;
  if (isAdmin() && state === "submitted") action = `<button class="btn xs primary" onclick="openReviewItem('${t.id}','${dk}')">راجع</button>`;
  const canTick = mine && !(t.needsReview && !isAdmin());
  const box = canTick ? `<input type="checkbox" ${closed ? "checked" : ""} onchange="toggleDone('${t.id}','${dk}'${cid ? `,'${cid}'` : ""})" aria-label="خلصت">` : `<span class="tbox ${closed ? "on" : state === "submitted" ? "half" : ""}"></span>`;
  return `<div class="task ${closed ? "done" : ""}">${box}
    <div class="t"><div class="title">${esc(t.title)} ${stateChip}${isAdmin() && t.createdBy && t.createdBy !== me.id && t.createdBy === t.assigneeId ? ` <span class="chip grey" title="التاسك ده سجّله بنفسه">سجّلها ${esc(String(personName(t.createdBy)).split(" ")[0])}</span>` : ""}</div>
      <div class="meta">${isAdmin() && t.assigneeId && t.assigneeId !== me.id ? `${avatar(t.assigneeId, 16)} ${esc(personName(t.assigneeId))} · ` : ""}${t.time ? esc(t.time) + " · " : ""}${esc(repeatText(t))}${t.note ? " · " + esc(t.note) : ""}</div>
      ${t.brief ? `<div class="brief">${briefHtml(t.brief)}</div>` : ""}
      ${state === "returned" && st.review_note ? `<div class="brief bad">↩︎ ${esc(st.review_note)}</div>` : ""}</div>
    ${action}${isAdmin() ? `<button class="btn ghost sm" onclick="openTask('${t.id}')">تعديل</button>` : ""}</div>`;
}
function openDayCard(cid){
  const dk = ui.date, tk = todayK(), c = cid === "_" ? null : clientById(cid), VT = visibleTasks();
  const ts = VT.filter(t => isDueOn(t, dk) && (t.clientId || "_") === cid);
  const od = dk === tk ? overdueOnce(tk).filter(t => VT.includes(t) && (t.clientId || "_") === cid) : [];
  const al = c && dk === tk ? clientAlerts(c) : [];
  const dn = ts.filter(t => isDone(t.id, dk)).length;
  const mineFirst = list => list.slice().sort((a,b) => (isMine(b) - isMine(a)));
  openModal(`<div class="row" style="margin-bottom:4px"><h2 style="margin:0">${c ? esc(c.name) : "مهام عامة"}</h2>${c ? `<span class="chip grey">${c.type === "store" ? "متجر" : "ليدز"}</span>` : ""}<span class="spacer"></span><span class="num small muted">${dn}/${ts.length}</span></div>
    <div class="small muted" style="margin-bottom:10px">${fmtDate(fromKey(dk))}</div>
    ${c ? fileChips(c) : ""}
    ${al.map(a => `<div class="alert">⚠️ ${a}</div>`).join("")}
    ${c && bestYesterday(c) ? adviceBox(c, [{ label:"امبارح", adv: bestYesterday(c) }]) : ""}
    ${od.length ? `<div class="small" style="color:var(--danger);font-weight:700;margin:8px 0 2px">متأخرة من أيام فاتت</div>${od.map(t => taskRow(t, t.date, cid)).join("")}` : ""}
    ${ts.length ? `<div class="small muted" style="font-weight:700;margin:10px 0 2px">مهام اليوم</div>${mineFirst(ts).map(t => taskRow(t, dk, cid)).join("")}` : ""}
    <div class="actions">${c && isAdmin() ? `<button class="btn sm" onclick="openDataReceived('${c.id}')">📥 العميل بعت داتا</button>` : ""}${c ? `<button class="btn sm" onclick="closeModal();go('client','${c.id}')">صفحة العميل ←</button>` : ""}${isAdmin() ? `<button class="btn sm" onclick="openTask(null,{date:'${dk}',repeat:'once'${c ? `,clientId:'${c.id}'` : ""}})">+ مهمة</button>` : ""}<span class="spacer"></span><button class="btn" onclick="closeModal()">قفل</button></div>`);
}

/* ================= Submit (member) ================= */
let SUB = {};
function openSubmit(tid, dk){
  const t = tasks.find(x => x.id === tid); if (!t) return; const c = clientById(t.clientId), st = stOf(t, dk);
  SUB = { tid, dk, file: null };
  openModal(`<h2>تسليم: ${esc(t.title)}</h2><div class="small muted" style="margin:-6px 0 10px">${c ? esc(c.name) + " · " : ""}${fmtDate(fromKey(dk))}</div>
    ${t.brief ? `<div class="brief" style="margin-bottom:10px"><b>البريف:</b> ${briefHtml(t.brief)}</div>` : ""}
    ${st && st.state === "returned" && st.review_note ? `<div class="brief bad" style="margin-bottom:10px">↩︎ تعليق زياد: ${esc(st.review_note)}</div>` : ""}
    <label class="f">لينك (درايف، فيديو، تصميم…)</label><input class="inp" id="sbLink" dir="ltr" placeholder="https://" value="${esc(st && st.link || "")}">
    <label class="f">أو ارفع ملف (لحد 50 ميجا)</label><input type="file" id="sbFile" class="inp" onchange="SUB.file=this.files[0]||null">
    ${st && st.file_name ? `<div class="tiny muted" style="margin-top:4px">الملف اللي اتسلّم قبل كده: ${esc(st.file_name)}</div>` : ""}
    <label class="f">ملاحظة لزياد (اختياري)</label><textarea class="inp" id="sbNote">${esc(st && st.state !== "returned" ? st.note || "" : "")}</textarea>
    <div id="sbErr" class="small" style="color:var(--danger);margin-top:6px"></div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" id="sbBtn" onclick="doSubmit()">ابعت لزياد</button></div>`);
}
async function doSubmit(){
  const link = $("#sbLink").value.trim(), note = $("#sbNote").value.trim(), f = SUB.file;
  if (!link && !f && !note) { $("#sbErr").textContent = "حط لينك أو ملف أو ملاحظة على الأقل"; return; }
  if (f && f.size > 50*1024*1024) { $("#sbErr").textContent = "الملف أكبر من 50 ميجا. ارفعه على الدرايف وحط اللينك."; return; }
  $("#sbBtn").disabled = true; $("#sbBtn").textContent = f ? "⏳ بيرفع الملف…" : "⏳ بيبعت…";
  try {
    const prev = ST[SUB.tid + "|" + SUB.dk];
    let file_path = prev && prev.file_path || null, file_name = prev && prev.file_name || null;
    if (f) {
      const safe = f.name.replace(/[^\w.\-]+/g, "_").slice(-80);
      file_path = `${me.id}/${SUB.tid}/${Date.now()}_${safe}`; file_name = f.name;
      const { error } = await sb.storage.from("deliveries").upload(file_path, f, { upsert: false, contentType: f.type || undefined });
      if (error) throw error;
    }
    const row = { task_id: SUB.tid, day: SUB.dk, state: "submitted", by_user: me.id, link: link || null, note: note || null, file_path, file_name, review_note: null, updated_at: new Date().toISOString() };
    await q(sb.from("task_status").upsert(row), "submit"); ST[SUB.tid + "|" + SUB.dk] = row;
    closeModal(); render(); toast("اتسلّم ✓ — زياد هيشوفه في المراجعة");
  } catch(e){ $("#sbErr").textContent = "ماتبعتش: " + (e.message || e); $("#sbBtn").disabled = false; $("#sbBtn").textContent = "ابعت لزياد"; }
}

/* ================= Review (admin) ================= */
function pendingSubs(){ return Object.values(ST).filter(s => s.state === "submitted").map(s => ({ s, t: tasks.find(x => x.id === s.task_id) })).filter(x => x.t).sort((a,b) => (b.s.updated_at||"").localeCompare(a.s.updated_at||"")); }
let unreviewed = [];
async function loadUnreviewed(){ if (!isAdmin()) return; try { const rows = await q(sb.from("metrics").select("client_id,d,p,dep,s,ca,ms,ld,ins,o,entered_by").eq("reviewed", false).order("d", { ascending:false }).limit(500), "unrev"); unreviewed = rows; } catch(e){ unreviewed = []; } render(); }
function unreviewedGroups(){ const g = new Map(); for (const r of unreviewed) { const k = r.client_id + "|" + r.d + "|" + r.entered_by; if (!g.has(k)) g.set(k, { cid:r.client_id, d:r.d, by:r.entered_by, rows:[] }); g.get(k).rows.push(r); } return [...g.values()]; }
const reviewCount = () => pendingSubs().length + unreviewedGroups().length;
function viewReview(){
  const subs = pendingSubs(), mg = unreviewedGroups();
  let h = pageHead("Review", "التسليمات والأرقام اللي مستنية رأيك", `<button class="btn sm" onclick="refreshAll()">↻ تحديث</button>`);
  if (!subs.length && !mg.length) return h + `<div class="card empty">مفيش حاجة مستنية مراجعتك ✓</div>`;
  if (subs.length) h += `<div class="section-title" style="margin-top:0"><h3>تسليمات (${subs.length})</h3></div>` + subs.map(({ s, t }) => { const c = clientById(t.clientId); return `<div class="card rv">
      <div class="row">${avatar(s.by_user, 30)}<div style="flex:1;min-width:0"><div><b>${esc(personName(s.by_user))}</b> سلّم <b>${esc(t.title)}</b>${c ? ` · ${esc(c.name)}` : ""}</div><div class="tiny muted">${fmtDate(fromKey(s.day))} · ${s.updated_at ? timeAgo(s.updated_at) : ""}</div></div></div>
      ${s.note ? `<div class="brief" style="margin-top:8px">${esc(s.note)}</div>` : ""}
      <div class="row" style="margin-top:10px">${s.link ? `<a class="link" href="${esc(normUrl(s.link))}" target="_blank" rel="noopener">🔗 افتح اللينك</a>` : ""}${s.file_path ? `<button class="btn xs" onclick="openFile('${esc(s.file_path)}')">📎 ${esc(s.file_name || "الملف")}</button>` : ""}<span class="spacer"></span>
        <button class="btn sm danger" onclick="openReturn('${t.id}','${s.day}')">↩︎ رجّع بتعليق</button><button class="btn sm primary" onclick="approve('${t.id}','${s.day}')">✓ موافق</button></div></div>`; }).join("");
  if (mg.length) h += `<div class="section-title"><h3>أرقام سجّلها الفريق (${mg.length})</h3></div>` + mg.map(g => { const c = clientById(g.cid); const a = agg(g.rows.map(r => ({ ...r, in: r.ins }))); return `<div class="card rv"><div class="row">${avatar(g.by, 30)}<div style="flex:1"><div><b>${esc(personName(g.by))}</b> سجّل أرقام <b>${[...new Set(g.rows.map(r => r.p))].map(esc).join(" و ")}</b>${c ? ` · ${esc(c.name)}` : ""}</div><div class="tiny muted">${fmtDate(fromKey(g.d))} · صرف <span class="num">${fmt(a.s)}</span>${a.conv ? ` · ${fmt(a.conv)} تحويل · CPA <span class="num">${fmt2(a.cpl)}</span>` : ""}${a.o ? ` · ${fmt(a.o)} أوردر` : ""}</div></div>
      <button class="btn sm" onclick="closeModal();go('client','${g.cid}')">افتح</button><button class="btn sm primary" onclick="markReviewed('${g.cid}','${g.d}','${g.by}')">✓ تمام</button></div></div>`; }).join("");
  return h;
}
function timeAgo(iso){ const m = Math.round((Date.now() - new Date(iso)) / 60000); if (m < 1) return "دلوقتي"; if (m < 60) return `من ${m} دقيقة`; const hh = Math.round(m/60); if (hh < 24) return `من ${hh} ساعة`; return `من ${Math.round(hh/24)} يوم`; }
async function openFile(path){ try { const { data, error } = await sb.storage.from("deliveries").createSignedUrl(path, 3600); if (error) throw error; window.open(data.signedUrl, "_blank", "noopener"); } catch(e){ toast("مقدرش يفتح الملف"); } }
function openReviewItem(tid, dk){ go("review"); closeModal(); }
async function approve(tid, dk){ const key = tid + "|" + dk; try { await q(sb.from("task_status").update({ state:"approved", updated_at:new Date().toISOString() }).eq("task_id", tid).eq("day", dk), "approve"); ST[key] = { ...ST[key], state:"approved" }; toast("اتوافق عليه ✓ — اتحفظ في Deliveries بتاعة العميل"); DELIV = {}; } catch(e){ toast("ماتحفظش"); } render(); }
function openReturn(tid, dk){ const t = tasks.find(x => x.id === tid);
  openModal(`<h2>رجّع "${esc(t.title)}"</h2><label class="f">التعليق اللي هيوصله</label><textarea class="inp" id="rtNote" autofocus placeholder="مثلاً: خلّي الخط أكبر والسعر واضح"></textarea>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="doReturn('${tid}','${dk}')">رجّعه</button></div>`); }
async function doReturn(tid, dk){ const note = $("#rtNote").value.trim(); if (!note) { toast("اكتب التعليق"); return; } const key = tid + "|" + dk;
  try { await q(sb.from("task_status").update({ state:"returned", review_note:note, updated_at:new Date().toISOString() }).eq("task_id", tid).eq("day", dk), "return"); ST[key] = { ...ST[key], state:"returned", review_note:note }; closeModal(); toast("اترجع ✓"); } catch(e){ toast("ماتحفظش"); } render(); }
async function markReviewed(cid, d, by){ try { await q(sb.from("metrics").update({ reviewed:true }).eq("client_id", cid).eq("d", d).eq("entered_by", by), "rev"); unreviewed = unreviewed.filter(r => !(r.client_id === cid && r.d === d && r.entered_by === by)); toast("تمام ✓"); } catch(e){ toast("ماتحفظش"); } render(); }

/* ================= Team (admin) ================= */
function viewTeam(){
  const team = profiles.filter(p => p.id !== me.id);
  let h = `<div class="row" style="margin-bottom:12px"><h2>الفريق والصلاحيات</h2><span class="small muted">${team.length} عضو</span><span class="spacer"></span><button class="btn primary sm" onclick="openInvite()">+ ضيف عضو</button></div>`;
  if (!team.length) return h + `<div class="card empty">لسه مفيش حد في الفريق. دوس "ضيف عضو"، واعمله يوزر وباسورد تبعتهمله.</div>`;
  h += `<p class="small muted" style="margin:-4px 0 12px">تحت كل واحد: هو شغال على أنهي عملاء، وبيعمل إيه ويشوف إيه في كل عميل. أي علامة تغيّرها بتتحفظ على طول.</p>`;
  h += `<div class="card" style="padding:4px 16px">${team.map(p => { const cs = members.filter(m => m.user_id === p.id); return `<div class="tm-block"><div class="trow" style="border:0">${avatar(p.id, 34)}<div style="flex:1;min-width:0"><div><b>${esc(p.name || p.email)}</b> <span class="chip grey">${esc(p.job || "—")}</span>${!p.active ? ` <span class="chip warn">متوقف</span>` : ""}</div>
      <div class="tiny muted" dir="ltr">${esc(p.email || "")}</div>
      </div><button class="btn sm primary" onclick="openTask(null,{assigneeId:'${p.id}'})">+ تاسك ليه</button><button class="btn sm" onclick="openMember('${p.id}')">✏️ الاسم والعملاء والباسورد</button></div>
      <div class="perm-list">${cs.length ? cs.map(m => { const c = clientById(m.client_id); return c ? permRow(m, c, "client") : ""; }).join("") : `<div class="small muted" style="padding:6px 0 12px">مش مسنود على أي عميل. دوس «الاسم والعملاء» واختارله عملاء.</div>`}</div>`; }).join("")}</div>`;

  return h;
}
function genPass(){ const a = "abcdefghjkmnpqrstuvwxyz", A = "ABCDEFGHJKLMNPQRSTUVWXYZ", d = "23456789"; const pick = (set, n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), x => set[x % set.length]).join(""); return pick(A,1) + pick(a,4) + pick(d,3); }
function openInvite(){
  openModal(`<h2>ضيف عضو للفريق</h2><p class="small muted">هتعمله يوزر وباسورد، وتبعتهمله على الواتساب. يقدر يغيّر الباسورد بعد ما يدخل.</p>
    <div class="two"><div><label class="f">الاسم</label><input class="inp" id="ivName" autofocus placeholder="أحمد محمد"></div>
      <div><label class="f">الشغلانة</label><select class="inp" id="ivJob">${JOBS.map(j => `<option>${j}</option>`).join("")}</select></div>
      <div><label class="f">اليوزر (حروف إنجليزي وأرقام)</label><input class="inp" id="ivUser" dir="ltr" placeholder="ahmed" autocomplete="off"></div>
      <div><label class="f">الباسورد</label><div class="row" style="gap:6px;flex-wrap:nowrap"><input class="inp" id="ivPass" dir="ltr" value="${genPass()}" autocomplete="off"><button class="btn sm" type="button" onclick="$('#ivPass').value=genPass()" title="باسورد جديد">↻</button></div></div></div>
    <div id="ivErr" class="small" style="color:var(--danger);margin-top:6px"></div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" id="ivBtn" onclick="doInvite()">اعمل الحساب</button></div>`);
}
async function callInvite(body){ const { data, error } = await sb.functions.invoke("invite-member", { body }); if (error) { let msg = error.message; try { const j = await error.context.json(); msg = j.error || msg; } catch(_){} throw new Error(msg); } if (data && data.error) throw new Error(data.error); return data; }
const ERR_AR = { username_taken:"اليوزر ده مستخدم قبل كده، اختار غيره", bad_username:"اليوزر لازم 3 حروف على الأقل، إنجليزي وأرقام بس من غير مسافات", short_password:"الباسورد لازم 8 حروف على الأقل", not_admin:"الحساب ده مش أدمن" };
async function doInvite(){
  const name = $("#ivName").value.trim(), username = $("#ivUser").value.trim().toLowerCase(), password = $("#ivPass").value.trim(), job = $("#ivJob").value;
  if (!name) { $("#ivErr").textContent = "اكتب الاسم"; return; }
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) { $("#ivErr").textContent = ERR_AR.bad_username; return; }
  if (password.length < 8) { $("#ivErr").textContent = ERR_AR.short_password; return; }
  $("#ivBtn").disabled = true; $("#ivBtn").textContent = "⏳ بيعمل الحساب…";
  try { const r = await callInvite({ action:"create", username, password, name, job }); await loadAll(); render(); showCreds(name, username, password, r && r.id); }
  catch(e){ $("#ivErr").textContent = ERR_AR[e.message] || ("ماتعملش: " + e.message); $("#ivBtn").disabled = false; $("#ivBtn").textContent = "اعمل الحساب"; }
}
function credsText(name, username, password){ return `أهلاً ${name} 👋\nده حسابك على سيستم الشغل:\n\nاللينك: ${location.origin + location.pathname}\nاليوزر: ${username}\nالباسورد: ${password}\n\nتقدر تغيّر الباسورد من علامة ⚙︎ فوق بعد ما تدخل.`; }
function showCreds(name, username, password, pid){
  const txt = credsText(name, username, password);
  openModal(`<h2>الحساب جاهز ✓</h2><p class="small muted">ابعت الرسالة دي لـ ${esc(name)} على الواتساب. الباسورد مش هيظهر تاني، فانسخه دلوقتي.</p>
    <textarea class="inp" id="crTxt" style="min-height:190px;font-family:var(--font-ar)" readonly>${esc(txt)}</textarea>
    <div class="actions">${pid ? `<button class="btn sm" onclick="openMember('${pid}')">امسكه على عملاء ←</button>` : ""}<span class="spacer"></span><button class="btn" onclick="closeModal()">قفل</button><button class="btn primary" onclick="copyText(document.getElementById('crTxt').value)">📋 انسخ الرسالة</button></div>`);
}
async function copyText(t){ try { await navigator.clipboard.writeText(t); toast("اتنسخ ✓"); } catch(e){ const el = $("#crTxt"); if (el) { el.select(); document.execCommand && document.execCommand("copy"); toast("اتنسخ ✓"); } } }
function openSetPass(pid){ const p = profileById(pid);
  openModal(`<h2>باسورد جديد لـ ${esc(p.name || p.email)}</h2><p class="small muted">الباسورد القديم هيتلغي، وهتبعتله الجديد.</p>
    <div class="row" style="gap:6px;flex-wrap:nowrap"><input class="inp" id="spPass" dir="ltr" value="${genPass()}"><button class="btn sm" onclick="$('#spPass').value=genPass()">↻</button></div>
    <div id="spErr" class="small" style="color:var(--danger);margin-top:6px"></div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="openMember('${pid}')">رجوع</button><button class="btn primary" id="spBtn" onclick="doSetPass('${pid}')">غيّر الباسورد</button></div>`); }
async function doSetPass(pid){ const p = profileById(pid), pass = $("#spPass").value.trim(); if (pass.length < 8) { $("#spErr").textContent = ERR_AR.short_password; return; }
  $("#spBtn").disabled = true; try { await callInvite({ action:"set_password", id:pid, password:pass }); showCreds(p.name || p.email, p.email, pass, null); } catch(e){ $("#spErr").textContent = ERR_AR[e.message] || e.message; $("#spBtn").disabled = false; } }
let MF = {};
function openMember(pid){
  const p = profileById(pid); if (!p) return;
  MF = { pid, rows: clients.map(c => { const m = members.find(x => x.client_id === c.id && x.user_id === pid); return { cid:c.id, on:!!m, platforms: m ? m.platforms.slice() : [], see: m ? m.see_numbers : false, files: m ? !!m.see_files : false }; }) };
  openModal(`<div class="row">${avatar(pid, 36)}<h2 style="margin:0">${esc(p.name || p.email)}</h2><span class="spacer"></span><span class="tiny muted" dir="ltr">يوزر: ${esc(p.email || "")}</span></div>
    <div class="two"><div><label class="f">الاسم</label><input class="inp" id="mfName" value="${esc(p.name || "")}"></div><div><label class="f">الشغلانة</label><select class="inp" id="mfJob">${JOBS.map(j => `<option ${p.job === j ? "selected" : ""}>${j}</option>`).join("")}</select></div></div>
    <label class="check"><input type="checkbox" id="mfActive" ${p.active ? "checked" : ""}> شغال (لو شلت العلامة مش هيقدر يشوف أي حاجة)</label>
    <div class="section"><h3>العملاء اللي شغال عليهم</h3><p class="tiny muted" style="margin:4px 0 8px">المنصات: اللي يقدر يسجّل أرقامها (للـ Media Buyer). "يشوف نتايج العميل كلها": المبيعات والتوتال وكل المنصات، في Total. "الملفات": يشوف لينكات وملفات العميل ويرفع ملفات.</p>
    ${clients.map((c, i) => `<div class="mrow"><label class="check" style="margin:0;min-width:150px"><input type="checkbox" ${MF.rows[i].on ? "checked" : ""} onchange="MF.rows[${i}].on=this.checked;this.closest('.mrow').classList.toggle('off',!this.checked)"> <b>${esc(c.name)}</b></label>
      <div class="mrow-opts">${plats(c).map(pp => `<label class="pchk"><input type="checkbox" ${MF.rows[i].platforms.includes(pp.name) ? "checked" : ""} onchange="MF.rows[${i}].platforms=this.checked?[...MF.rows[${i}].platforms,'${jsq(pp.name)}']:MF.rows[${i}].platforms.filter(x=>x!=='${jsq(pp.name)}')">${badge(pp.name)}</label>`).join("")}
      <label class="check" style="margin:0"><input type="checkbox" ${MF.rows[i].see ? "checked" : ""} onchange="MF.rows[${i}].see=this.checked"> يشوف نتايج العميل كلها</label><label class="check" style="margin:0"><input type="checkbox" ${MF.rows[i].files ? "checked" : ""} onchange="MF.rows[${i}].files=this.checked"> الملفات</label></div></div>`).join("") || `<div class="small muted">مفيش عملاء لسه.</div>`}</div>
    <div class="section"><h3>صلاحيات زيادة</h3><p class="tiny muted" style="margin:4px 0 8px">قراية بس، مش هيقدر يضيف أو يعدّل أو يمسح.</p>
      <label class="check"><input type="checkbox" id="mfVisa" ${GR[pid] && GR[pid].visa ? "checked" : ""}> Visa: يشوف كروت العملاء اللي شغال عليهم (هيحتاج كلمة سر الفيزا منك)</label>
      <label class="check"><input type="checkbox" id="mfLib" ${GR[pid] && GR[pid].library ? "checked" : ""}> Library: يشوف تاب الـ Sheets</label>
      <label class="check"><input type="checkbox" id="mfToday" ${GR[pid] && GR[pid].today ? "checked" : ""}> Today: يسجّل بنفسه التاسكات اللي عملها في اليوم، وتظهرلك في Today باسمه</label></div>
    <div class="actions"><button class="btn danger sm" onclick="removeMember('${pid}')">شيله من الفريق</button><button class="btn sm" onclick="openSetPass('${pid}')">🔑 غيّر الباسورد</button><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveMember()">حفظ</button></div>`, true);
  document.querySelectorAll(".mrow").forEach((el, i) => el.classList.toggle("off", !MF.rows[i].on));
}
async function saveMember(){
  try {
    await q(sb.from("profiles").update({ name: $("#mfName").value.trim(), job: $("#mfJob").value, active: $("#mfActive").checked }).eq("id", MF.pid), "member");
    const keep = MF.rows.filter(r => r.on).map(r => ({ client_id:r.cid, user_id:MF.pid, platforms:r.platforms, see_numbers:r.see, see_files:r.files }));
    const drop = MF.rows.filter(r => !r.on).map(r => r.cid);
    if (drop.length) await q(sb.from("client_members").delete().eq("user_id", MF.pid).in("client_id", drop), "drop");
    if (keep.length) await q(sb.from("client_members").upsert(keep), "keep");
    await q(sb.from("member_grants").upsert({ user_id:MF.pid, visa: $("#mfVisa").checked, library: $("#mfLib").checked, today: $("#mfToday").checked, updated_at: new Date().toISOString() }), "grants");
    await loadAll(); closeModal(); render(); toast("اتحفظ ✓");
  } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
function removeMember(pid){ const p = profileById(pid);
  openModal(`<h2>تشيل ${esc(p.name || p.email)} من الفريق؟</h2><p>حسابه هيتمسح، والتاسكات اللي عليه هتفضل من غير حد مسنود عليها.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="openMember('${pid}')">رجوع</button><button class="btn primary" style="background:var(--danger);border-color:var(--danger)" onclick="doRemove('${pid}')">شيله</button></div>`); }
async function doRemove(pid){ try { await callInvite({ action:"remove", id:pid }); await loadAll(); closeModal(); render(); toast("اتشال"); } catch(e){ toast("ماتشالش: " + e.message); } }

/* ================= Clients ================= */
function viewClients(){
  const qx = ui.q.trim().toLowerCase();
  const list = clients.filter(c => !qx || c.name.toLowerCase().includes(qx)).sort((a,b) => (a.is_test - b.is_test) || (a.status === "paused") - (b.status === "paused") || a.name.localeCompare(b.name,"ar"));
  let h = pageHead("Clients", isAdmin() ? `${clients.length} عميل` : "العملاء اللي شغال عليهم") + `<div class="row" style="margin-bottom:12px"><input class="search" placeholder="دوّر على عميل…" value="${esc(ui.q)}" oninput="ui.q=this.value;render();const s=document.querySelector('.search');s.focus();s.setSelectionRange(s.value.length,s.value.length)">${isAdmin() ? `<button class="btn primary sm" onclick="openSettings()">+ عميل جديد</button>` : ""}</div>`;
  if (!list.length) return h + `<div class="card empty">${isAdmin() ? "مفيش عملاء." : "زياد لسه مامسكّكش على أي عميل."}</div>`;
  const ym = ymOf(todayK());
  for (const c of list) if (canSeeNumbers(c.id) && !Mload[c.id]) loadMetrics(c.id);
  h += `<div class="grid">${list.map(c => { const a = M[c.id] && canSeeNumbers(c.id) ? agg(monthRows(c.id, ym)) : null, al = clientAlerts(c).length, team = members.filter(m => m.client_id === c.id).map(m => m.user_id);
    return `<div class="card client" onclick="go('client','${c.id}')">
      <div class="row">${clientLogo(c, 34)}<div class="name">${esc(c.name)}</div><span class="spacer"></span>${isAdmin() ? clientPayBadge(c) : ""}${c.status === "paused" ? `<span class="chip grey">متوقف</span>` : ""}<span class="chip grey">${c.type === "store" ? "🛒 متجر" : "📞 ليدز"}</span></div>
      <div class="row" style="gap:4px">${plats(c).map(p => badge(p.name)).join("")}<span class="spacer"></span>${isAdmin() ? team.map(pid => avatar(pid, 22)).join("") : ""}</div>
      ${a && (a.s || a.sl) ? `<div class="small">${MONTHS[+ym.slice(5)-1]}: صرف <b class="num">${fmt(a.s)}</b> · ${c.type === "store" ? `ROAS <b class="num">${fmt2(a.roas)}</b>` : `تحويلات <b class="num">${fmt(a.conv)}</b> · CPA <b class="num">${fmt2(a.cpl)}</b>`}</div>` : canSeeNumbers(c.id) ? `<div class="small muted">مفيش أرقام الشهر ده لسه</div>` : `<div class="small muted">${myPlatforms(c).length ? "بتسجّل أرقام: " + myPlatforms(c).map(esc).join("، ") : "تاسكات بس"}</div>`}
      ${al ? `<div class="small" style="color:var(--warn)">⚠️ ${al} تنبيه</div>` : ""}</div>`; }).join("")}</div>`;
  return h;
}
function viewClient(){
  const c = clientById(ui.clientId); if (!c) { ui.tab = "clients"; return viewClients(); }
  const tk = todayK(), ym = ui.month, see = canSeeNumbers(c.id), mp = myPlatforms(c);
  if (!Mload[c.id]) loadMetrics(c.id);
  let h = `<div class="row" style="margin-bottom:10px"><button class="btn sm" onclick="go('clients')">→ العملاء</button>${clientLogo(c, 40, isAdmin())}<h2 style="font-size:21px">${esc(c.name)}</h2><span class="chip grey">${c.type === "store" ? "🛒 متجر" : "📞 ليدز"}</span><span class="spacer"></span>
    ${(isAdmin() || mp.length) ? `<button class="btn sm primary" onclick="openEntry('${c.id}','${addDaysK(tk,-1)}')">✍️ سجّل أرقام</button>` : ""}
    ${isAdmin() ? `<button class="btn sm" onclick="openDataReceived('${c.id}')">📥 العميل بعت داتا</button><button class="btn sm" onclick="go('settings');ui.stab='clients';ui.sClient='${c.id}';render()">${ico("settings")} Settings</button>` : ""}</div>
  <div class="row" style="gap:6px;margin-bottom:10px">${plats(c).map(p => `<span class="chip grey pname" style="padding:3px 10px 3px 6px">${badge(p.name)} ${esc(p.name)}${p.cur !== c.currency ? ` <span class="tiny">(${p.cur})</span>` : ""}</span>`).join("")}${(c.depts||[]).length ? `<span class="tiny muted" style="margin-right:6px">الأقسام: ${c.depts.map(esc).join("، ")}</span>` : ""}</div>
  ${fileChips(c)}
  ${isAdmin() ? clientTeamLine(c) : ""}`;
  return h + clientBody(c, ym, see, mp);
}

/* ================= Entry ================= */
let E = {};
async function openEntry(cid, d, taskId, taskDay){
  const c = clientById(cid); if (!c) return;
  await loadMetrics(cid);
  E = { cid, d, taskId, taskDay }; renderEntry();
}
function renderEntry(){
  const c = clientById(E.cid), d = E.d, ex = (M[c.id]||[]).filter(r => r.d === d), rate = c.usdRate || c.usd_rate || 1;
  const allowed = myPlatforms(c), P = plats(c).filter(p => allowed.includes(p.name)), admin = isAdmin();
  const get = (p, dep, f) => { const r = ex.find(x => x.p === p && (x.dep||"") === (dep||"")); return r && r[f] ? r[f] : ""; };
  const sIn = (p, dep) => { const v = get(p.name, dep, "s"), fx = p.cur && p.cur !== c.currency, rt = rateFor(c, p.cur) || 1; return `<input class="inp n" data-p="${esc(p.name)}" data-dep="${esc(dep)}" data-f="s" data-rate="${fx ? rt : 1}" type="number" step="0.01" min="0" value="${v && fx ? r2(v/rt) : v}" placeholder="${fx ? esc(p.cur) : ""}">`; };
  let body;
  if (!P.length && !admin) body = `<div class="note">مفيش منصات مسموحلك تسجّلها للعميل ده.</div>`;
  else if (c.type === "store") {
    body = `<h3 style="margin-bottom:4px">١- الإعلانات</h3><table class="t entry"><thead><tr><th>المنصة</th><th>الصرف</th><th>الأوردرات <span class="tiny muted">(حسب المنصة)</span></th></tr></thead><tbody>
      ${P.map(p => `<tr><td>${pname(p.name)} ${p.cur && p.cur !== c.currency ? `<span class="tiny muted">(الصرف بالـ ${esc(p.cur)}${rateFor(c, p.cur) ? ` · 1 = ${fmt2(rateFor(c, p.cur))} ${esc(c.currency)}` : ""})</span>` : ""}</td><td>${sIn(p,"")}</td><td><input class="inp n" data-p="${esc(p.name)}" data-dep="" data-f="o" type="number" min="0" value="${get(p.name,"","o")}"></td></tr>`).join("")}</tbody></table>
      ${admin ? `<div class="section"><h3>٢- المتجر ${c.store_platform ? `(${esc(c.store_platform)})` : "(زد / سلة)"}</h3><div class="two">
        <div><label class="f">الـ Value — المبيعات (${esc(c.currency)})</label><input class="inp" data-p="_store" data-f="sl" type="number" step="0.01" min="0" value="${get("_store","","sl")}"></div>
        <div><label class="f">أوردرات المتجر الفعلية <span class="tiny">(اختياري)</span></label><input class="inp" data-p="_store" data-f="o" type="number" min="0" value="${get("_store","","o")}"></div></div>
        <div class="tiny muted" style="margin-top:6px">لو سبت أوردرات المتجر فاضية، السيستم هيحسب الأوردرات من مجموع أوردرات المنصات.</div></div>` : ""}`;
  } else {
    const D = (c.depts||[]).length ? c.depts : [""];
    body = `<div class="tscroll" style="border:0"><table class="t entry"><thead><tr><th>${D[0] ? "القسم" : ""}</th><th>صرف</th><th>مكالمات</th><th>رسائل</th><th>Leads</th></tr></thead><tbody>
      ${P.map(p => `<tr class="ph"><td colspan="5">${pname(p.name)} ${p.cur && p.cur !== c.currency ? `<span class="tiny muted">(الصرف بالـ ${esc(p.cur)}${rateFor(c, p.cur) ? ` · 1 = ${fmt2(rateFor(c, p.cur))} ${esc(c.currency)}` : ""})</span>` : ""}</td></tr>` + D.map(dep => `<tr><td class="small">${esc(dep)}</td><td>${sIn(p, dep)}</td>
          <td><input class="inp n" data-p="${esc(p.name)}" data-dep="${esc(dep)}" data-f="ca" type="number" min="0" value="${get(p.name,dep,"ca")}"></td>
          <td><input class="inp n" data-p="${esc(p.name)}" data-dep="${esc(dep)}" data-f="ms" type="number" min="0" value="${get(p.name,dep,"ms")}"></td>
          <td><input class="inp n" data-p="${esc(p.name)}" data-dep="${esc(dep)}" data-f="ld" type="number" min="0" value="${get(p.name,dep,"ld")}"></td></tr>`).join("")).join("")}</tbody></table></div>
      ${admin ? `<div class="section"><h3 style="margin-bottom:6px">الحجوزات الفعلية <span class="tiny muted">(لو العميل بعتها)</span></h3><div class="row">
        ${D.map(dep => `<div><div class="tiny muted">${esc(dep || "الحجوزات")}</div><input class="inp n" data-p="_bk" data-dep="${esc(dep)}" data-f="bk" type="number" min="0" value="${get("_bk",dep,"bk")}"></div>`).join("")}
        <div><div class="tiny muted">قيمة الحجوزات (${esc(c.currency)})</div><input class="inp n" data-p="_bk" data-dep="${esc(D[0])}" data-f="bv" type="number" step="0.01" min="0" value="${get("_bk",D[0],"bv")}"></div></div></div>` : ""}`;
  }
  openModal(`<div class="row"><h2 style="margin:0">أرقام ${esc(c.name)}</h2><span class="spacer"></span>
      <button class="btn sm" onclick="E.d=addDaysK(E.d,1);renderEntry()" aria-label="اليوم اللي بعده">›</button><input type="date" class="inp" style="width:auto" value="${d}" onchange="E.d=this.value;renderEntry()"><button class="btn sm" onclick="E.d=addDaysK(E.d,-1);renderEntry()" aria-label="اليوم اللي قبله">‹</button></div>
    <div class="small muted" style="margin:6px 0 10px">${fmtDate(fromKey(d))} · العملة ${esc(c.currency)}${!admin ? " · زياد هيراجع الأرقام دي" : ""}</div>
    ${body}<div id="enErr" class="small" style="color:var(--danger)"></div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" id="enBtn" onclick="saveEntry()">حفظ</button></div>`, true);
}
async function saveEntry(){
  const c = clientById(E.cid), rate = c.usd_rate || 1, map = {}, admin = isAdmin();
  document.querySelectorAll("#modal [data-f]").forEach(inp => {
    const v = parseFloat(inp.value); if (!isFinite(v) || v <= 0) return;
    const p = inp.dataset.p, dep = inp.dataset.dep || "", f = inp.dataset.f, k = p + "|" + dep;
    map[k] = map[k] || { client_id:c.id, d:E.d, p, dep, entered_by:me.id, reviewed: admin || me.job === "Media Buyer", updated_at:new Date().toISOString() };
    map[k][f === "in" ? "ins" : f] = inp.dataset.rate && +inp.dataset.rate !== 1 ? Math.round(v * +inp.dataset.rate * 10000) / 10000 : v;
  });
  const editable = admin ? null : myPlatforms(c);
  $("#enBtn").disabled = true;
  try {
    let del = sb.from("metrics").delete().eq("client_id", c.id).eq("d", E.d);
    if (editable) del = del.in("p", editable);
    await q(del, "del");
    const rows = Object.values(map);
    if (rows.length) await q(sb.from("metrics").insert(rows), "ins");
    if (E.taskId) await setDone(E.taskId, E.taskDay, true);
    await loadMetrics(c.id, true); if (admin) loadUnreviewed();
    closeModal(); render(); toast(admin ? "اتحفظ ✓" : "اتحفظ ✓ — زياد هيراجعه");
  } catch(e){ const m = String(e.message || e); $("#enErr").textContent = /duplicate key/i.test(m) ? "اليوم ده فيه أرقام متسجلة لنفس المنصة. اعمل refresh للصفحة وافتح الفورم تاني، هتلاقي الأرقام القديمة تعدّل عليها." : /row-level security/i.test(m) ? "مش مسموحلك تسجّل أرقام المنصة دي. كلّم زياد." : "ماتحفظش: " + m; $("#enBtn").disabled = false; }
}
async function saveSalesTarget(cid, ym){
  const c = clientById(cid), v = parseFloat($("#stVal").value), val = isFinite(v) && v > 0 ? v : 0;
  const tg = Object.assign({}, c.targets || {}); tg.salesMonths = Object.assign({}, tg.salesMonths || {});
  if ($("#stDef").checked) { tg.sales = val || undefined; delete tg.salesMonths[ym]; } else tg.salesMonths[ym] = val;
  try { await q(sb.from("clients").update({ targets: tg }).eq("id", cid), "target"); c.targets = tg; closeModal(); render(); toast("اتحفظ ✓"); } catch(e){ toast("ماتحفظش"); }
}

/* ================= Client settings (admin) ================= */
let F = {};
function openSettings(id){
  const c = id ? clientById(id) : null;
  F = { rates: Object.assign({}, c && c.usd_rate ? { USD: +c.usd_rate } : {}, (c && c.cur_rates) || {}), id, type: c?.type || "leads", platforms: c ? JSON.parse(JSON.stringify(plats(c))) : [{name:"Meta",cur:"SAR"},{name:"TikTok",cur:"SAR"},{name:"Snapchat",cur:"SAR"}], depts: c ? (c.depts||[]).slice() : [], links: c ? JSON.parse(JSON.stringify(c.links||[])) : [], currency: c?.currency || "SAR" };
  const tg = c?.targets || {};
  openModal(`<h2>${c ? "إعدادات " + esc(c.name) : "عميل جديد"}</h2>
    <div class="two">
      <div><label class="f">اسم العميل</label><input class="inp" id="sName" value="${esc(c?.name||"")}" autofocus></div>
      <div><label class="f">نوع العميل</label><select class="inp" id="sType" onchange="F.type=this.value;drawSettingsDyn()"><option value="leads" ${F.type==="leads"?"selected":""}>📞 ليدز</option><option value="store" ${F.type==="store"?"selected":""}>🛒 متجر</option></select></div>
      <div><label class="f">عملة الحساب</label><select class="inp" id="sCur" onchange="F.currency=this.value;drawSettingsDyn()">${["SAR","USD","EGP","AED","KWD","QAR"].map(x => `<option ${F.currency===x?"selected":""}>${x}</option>`).join("")}</select></div>
      <div></div></div>
    <div id="sDyn"></div>
    <div class="section"><h3>التارجت <span class="tiny muted">(كله اختياري)</span></h3><div class="two">
      <div class="only-store"><label class="f">تارجت المبيعات الشهري</label><input class="inp" id="tSales" type="number" value="${tg.sales ?? ""}"></div>
      <div class="only-store"><label class="f">منصة المتجر</label><select class="inp" id="sStore"><option value="">—</option>${["سلة","زد","Shopify","WordPress"].map(x => `<option ${c?.store_platform===x?"selected":""}>${x}</option>`).join("")}</select></div>
      <div class="only-leads"><label class="f">أقصى تكلفة تحويل (CPA)</label><input class="inp" id="tCpl" type="number" step="0.01" value="${tg.cpl ?? ""}"></div>
      <div class="only-store"><label class="f">أقل ROAS (Breakeven)</label><input class="inp" id="tRoas" type="number" step="0.01" value="${tg.minRoas ?? ""}"></div>
      <div class="only-store"><label class="f">أقصى CPP</label><input class="inp" id="tCpp" type="number" step="0.01" value="${tg.maxCpp ?? ""}"></div></div></div>
    <div class="section"><h3>اللينكات</h3><p class="small muted" style="margin:4px 0 0">اللينكات بقت في «ملفات العميل» في صفحة العميل: تضيفها وتعدّل أسماءها من هناك، والفريق كمان.</p><div id="sLinks" hidden></div></div>
    <div class="section"><label class="f" style="margin-top:0">ملاحظات (انت بس اللي بتشوفها)</label><textarea class="inp" id="sNotes">${esc(c?.notes||"")}</textarea>
      <label class="f">الحالة</label><select class="inp" id="sStatus"><option value="active">شغال</option><option value="paused" ${c?.status==="paused"?"selected":""}>متوقف مؤقتاً</option></select>
      ${!c ? `<label class="check"><input type="checkbox" id="sDefaults" checked> ضيف المهام الأساسية</label>` : ""}</div>
    <div class="actions">${c ? `<button class="btn danger" onclick="deleteClient('${c.id}')">مسح العميل</button>` : ""}<span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveSettings()">حفظ</button></div>`, true);
  drawSettingsDyn(); drawLinks();
}
function drawSettingsDyn(){
  $("#sDyn").innerHTML = `<div class="section"><h3>المنصات</h3>
    ${F.platforms.map((p,i) => `<div class="lrow">${badge(p.name)}<input class="inp" style="max-width:220px" value="${esc(p.name)}" oninput="F.platforms[${i}].name=this.value"><select class="inp" style="max-width:160px;min-width:150px" onchange="F.platforms[${i}].cur=this.value;drawSettingsDyn()" title="عملة الصرف على المنصة دي">${CURS.map(x => `<option value="${x}" ${(p.cur || F.currency) === x ? "selected" : ""}>${x}${x === F.currency ? " (الحساب)" : ""}</option>`).join("")}</select><button class="btn ghost sm" onclick="F.platforms.splice(${i},1);drawSettingsDyn()" aria-label="شيل">✕</button></div>`).join("")}
    <div class="row" style="gap:4px;margin-top:4px">${PLATFORM_PRESETS.filter(n => !F.platforms.some(p => p.name.toLowerCase() === n.toLowerCase())).map(n => `<button class="btn xs" onclick="F.platforms.push({name:'${n}',cur:F.currency});drawSettingsDyn()">${badge(n)} ${n}</button>`).join("")}<button class="btn xs" onclick="F.platforms.push({name:'',cur:F.currency});drawSettingsDyn()">+ منصة تانية</button></div></div>${ratesBlock()}
  ${F.type === "leads" ? `<div class="section"><h3>الأقسام</h3>${F.depts.map((d,i) => `<div class="lrow"><input class="inp" style="max-width:260px" value="${esc(d)}" oninput="F.depts[${i}]=this.value"><button class="btn ghost sm" onclick="F.depts.splice(${i},1);drawSettingsDyn()" aria-label="شيل">✕</button></div>`).join("")}<button class="btn xs" onclick="F.depts.push('');drawSettingsDyn()">+ قسم</button></div>` : ""}`;
  document.querySelectorAll("#modal .only-leads").forEach(x => x.style.display = F.type === "leads" ? "" : "none");
  document.querySelectorAll("#modal .only-store").forEach(x => x.style.display = F.type === "store" ? "" : "none");
}
function drawLinks(){ $("#sLinks").innerHTML = F.links.map((l,i) => `<div class="lrow"><input class="inp" style="max-width:160px" value="${esc(l.label)}" placeholder="الاسم" oninput="F.links[${i}].label=this.value"><input class="inp" value="${esc(l.url)}" placeholder="اللينك" dir="ltr" oninput="F.links[${i}].url=this.value"><button class="btn ghost sm" onclick="F.links.splice(${i},1);drawLinks()" aria-label="شيل">✕</button></div>`).join(""); }
async function saveSettings(){
  const name = $("#sName").value.trim(); if (!name) { toast("اكتب اسم العميل"); return; }
  const pn = sel => { const v = parseFloat($(sel)?.value); return isFinite(v) && v > 0 ? v : undefined; };
  const old = F.id ? clientById(F.id) : null;
  const curNow = $("#sCur").value, need = [...new Set(F.platforms.filter(p => p.name.trim()).map(p => p.cur || curNow))].filter(x => x !== curNow);
  const missing = need.filter(x => !(+F.rates[x] > 0)); if (missing.length) { toast(`حط سعر ${missing.join(" و ")} بالـ ${curNow}`); return; }
  const rates = {}; need.forEach(x => rates[x] = +F.rates[x]);
  const data = { name, type: F.type, currency: curNow, usd_rate: rates.USD || (old && old.usd_rate) || 3.75, cur_rates: rates,
    platforms: F.platforms.map(p => ({ name: p.name.trim(), cur: p.cur || F.currency })).filter(p => p.name),
    depts: F.type === "leads" ? F.depts.map(d => d.trim()).filter(Boolean) : [],
    targets: F.type === "store" ? { sales: pn("#tSales"), salesMonths: (old && old.targets && old.targets.salesMonths) || {}, minRoas: pn("#tRoas"), maxCpp: pn("#tCpp") } : { cpl: pn("#tCpl") },
    store_platform: F.type === "store" ? $("#sStore").value : null,
    notes: $("#sNotes").value, status: $("#sStatus").value };
  try {
    if (F.id) { await q(sb.from("clients").update(data).eq("id", F.id), "upd"); Object.assign(old, data); }
    else {
      const [row] = await q(sb.from("clients").insert(data).select(), "new"); clients.push(row);
      if ($("#sDefaults")?.checked) { const rows = DEFAULT_TASKS.map(d => taskToDb({ ...d, clientId: row.id })); const ins = await q(sb.from("tasks").insert(rows).select(), "deftasks"); tasks.push(...ins.map(mapTask)); }
      F.id = row.id;
    }
    closeModal(); go("client", F.id); toast("اتحفظ ✓");
  } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
function deleteClient(id){ const c = clientById(id); openModal(`<h2>مسح ${esc(c.name)}؟</h2><p>العميل ومهامه وأرقامه هيتمسحوا من السيستم.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="openSettings('${id}')">رجوع</button><button class="btn primary" style="background:var(--danger);border-color:var(--danger)" onclick="confirmDelete('${id}')">امسح</button></div>`); }
async function confirmDelete(id){ try { await q(sb.from("clients").delete().eq("id", id), "del"); clients = clients.filter(c => c.id !== id); tasks = tasks.filter(t => t.clientId !== id); closeModal(); go("clients"); toast("اتمسح"); } catch(e){ toast("ماتمسحش"); } }

/* ================= Task form (admin) ================= */
let formDays = [];
function openTask(id, preset){
  const t = id ? tasks.find(x => x.id === id) : Object.assign({ repeat: preset && preset.assigneeId ? "once" : "daily", days:[], monthDay:1, every:2, date: todayK() }, preset||{});
  const presetJob = !id && t.assigneeId ? ((profileById(t.assigneeId)||{}).job || "") : "";
  formDays = (t.days||[]).slice();
  const team = profiles.filter(p => p.id !== me.id && p.active);
  openModal(`<h2>${id ? "تعديل مهمة" : "مهمة جديدة"}</h2>
    <label class="f">المهمة</label><input class="inp" id="tTitle" value="${esc(t.title||"")}" autofocus>
    <div class="two"><div><label class="f">العميل</label><select class="inp" id="tClient"><option value="">— مهمة عامة —</option>${clients.map(c => `<option value="${c.id}" ${t.clientId===c.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></div>
      <div><label class="f">مسنودة على</label><select class="inp" id="tAssignee" onchange="document.getElementById('tReview').checked=!!this.value && this.selectedOptions[0].dataset.job!=='Media Buyer'"><option value="">انت</option>${team.map(p => `<option value="${p.id}" data-job="${esc(p.job||"")}" ${t.assigneeId===p.id?"selected":""}>${esc(p.name || p.email)} · ${esc(p.job||"")}</option>`).join("")}</select></div></div>
    <label class="check"><input type="checkbox" id="tReview" ${t.needsReview || (!id && t.assigneeId && presetJob !== "Media Buyer") ? "checked" : ""}> محتاجة تسليم ومراجعة (العضو يدوس "سلّم" ويحط لينك أو ملف)</label>
    <label class="f">البريف / التفاصيل (اختياري)</label><textarea class="inp" id="tBrief" placeholder="مثلاً: فيديو 15 ثانية عمودي، الخصم 5% باين في أول 3 ثواني">${esc(t.brief||"")}</textarea>
    <label class="f">بتتكرر إمتى؟</label><select class="inp" id="tRepeat" onchange="repeatFields()">${Object.entries(REPEAT_LABEL).map(([k,v]) => `<option value="${k}" ${t.repeat===k?"selected":""}>${v}</option>`).join("")}</select><div id="tRF"></div>
    <div class="two"><div><label class="f">الوقت (اختياري)</label><input class="inp" id="tTime" value="${esc(t.time||"")}"></div><div><label class="f">ملاحظة (اختياري)</label><input class="inp" id="tNote" value="${esc(t.note||"")}"></div></div>
    ${id ? `<label class="check"><input type="checkbox" id="tPaused" ${t.paused?"checked":""}> وقّف المهمة دي مؤقتاً</label>` : ""}
    <div class="actions">${id ? `<button class="btn danger" onclick="deleteTask('${id}')">مسح</button>` : ""}<span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveTask('${id||""}')">حفظ</button></div>`);
  openTask._t = t; repeatFields();
}
function repeatFields(){
  const r = $("#tRepeat").value, t = openTask._t, box = $("#tRF");
  if (r === "days" || r === "weekly") box.innerHTML = `<label class="f">${r==="weekly"?"يوم الأسبوع":"الأيام"}</label><div class="daypick">${DAY_ORDER.map(d => `<button type="button" class="${formDays.includes(d)?"on":""}" onclick="toggleDay(${d},this,'${r}')">${DAYS[d]}</button>`).join("")}</div>`;
  else if (r === "monthly") box.innerHTML = `<label class="f">يوم كام في الشهر؟</label><input class="inp" id="tMonthDay" type="number" min="1" max="31" value="${t.monthDay||1}">`;
  else if (r === "once") box.innerHTML = `<label class="f">التاريخ</label><input class="inp" id="tDate" type="date" value="${t.date||todayK()}">`;
  else if (r === "interval") box.innerHTML = `<label class="f">كل كام يوم؟</label><input class="inp" id="tEvery" type="number" min="2" max="30" value="${t.every||2}">`;
  else box.innerHTML = `<label class="check"><input type="checkbox" id="tSkipFri" ${t.skipFriday?"checked":""}> ما عدا الجمعة</label>`;
}
function toggleDay(d, el, r){ if (r === "weekly") { formDays = [d]; el.parentNode.querySelectorAll("button").forEach(b => b.classList.remove("on")); el.classList.add("on"); return; } const i = formDays.indexOf(d); if (i>=0) formDays.splice(i,1); else formDays.push(d); el.classList.toggle("on"); }
async function saveTask(id){
  const title = $("#tTitle").value.trim(); if (!title) { toast("اكتب اسم المهمة"); return; }
  const repeat = $("#tRepeat").value; if ((repeat === "days" || repeat === "weekly") && !formDays.length) { toast("اختار يوم"); return; }
  const base = id ? tasks.find(t => t.id === id) : {};
  const t = Object.assign({}, base, { title, clientId: $("#tClient").value || null, assigneeId: $("#tAssignee").value || null, needsReview: $("#tReview").checked, brief: $("#tBrief").value.trim(), repeat, time: $("#tTime").value.trim(), note: $("#tNote").value.trim(),
    days: (repeat==="days"||repeat==="weekly") ? formDays.slice() : [], monthDay: repeat==="monthly" ? Math.max(1, Math.min(31, parseInt($("#tMonthDay").value)||1)) : null,
    every: repeat==="interval" ? Math.max(2, parseInt($("#tEvery").value)||2) : null, date: repeat==="once" ? $("#tDate").value : null,
    skipFriday: repeat==="daily" ? !!$("#tSkipFri")?.checked : false, paused: id ? !!$("#tPaused")?.checked : false });
  try {
    if (id) { await q(sb.from("tasks").update(taskToDb(t)).eq("id", id), "task"); Object.assign(base, t); }
    else { const [row] = await q(sb.from("tasks").insert({ ...taskToDb(t), created_by: me.id }).select(), "task"); tasks.push(mapTask(row)); }
    if (t.assigneeId && t.clientId && !members.some(m => m.client_id === t.clientId && m.user_id === t.assigneeId)) {
      try { await q(sb.from("client_members").insert({ client_id:t.clientId, user_id:t.assigneeId, platforms:[], see_numbers:false, see_files:false }), "automember"); await loadAll(); } catch(e){}
    }
    closeModal(); render(); toast(t.assigneeId ? `اتحفظت ✓ — هتظهر عند ${String(personName(t.assigneeId)).split(" ")[0]}` : "اتحفظت ✓");
  } catch(e){ toast("ماتحفظتش: " + (e.message || e)); }
}
async function deleteTask(id){ try { await q(sb.from("tasks").delete().eq("id", id), "deltask"); tasks = tasks.filter(t => t.id !== id); closeModal(); render(); toast("اتمسحت"); } catch(e){ toast("ماتمسحتش"); } }
function openDataReceived(cid){ const c = clientById(cid);
  openModal(`<h2>📥 ${esc(c.name)} بعت داتا جديدة</h2><label class="f">إيه اللي بعته؟ (اختياري)</label><input class="inp" id="drNote" autofocus>
    <label class="f">هتراجعها إمتى؟</label><select class="inp" id="drWhen"><option value="0">النهارده</option><option value="1">بكرة</option></select>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveDataReceived('${cid}')">اعمل تاسك</button></div>`); }
async function saveDataReceived(cid){ const t = { clientId: cid, title: "راجع الداتا الجديدة اللي العميل بعتها", repeat: "once", date: addDaysK(todayK(), +$("#drWhen").value), note: $("#drNote").value.trim(), kind: "data" };
  try { const [row] = await q(sb.from("tasks").insert({ ...taskToDb(t), created_by: me.id }).select(), "data"); tasks.push(mapTask(row)); closeModal(); render(); toast("اتعمل التاسك ✓"); } catch(e){ toast("ماتعملش"); } }
function openMeeting(cid, taskId, dk){ const c = clientById(cid);
  openModal(`<h2>📅 ميتينج الريبورت الشهري — ${esc(c.name)}</h2><div class="two"><div><label class="f">اليوم</label><input class="inp" type="date" id="mtDate" value="${dk}"></div><div><label class="f">الساعة</label><input class="inp" id="mtTime" placeholder="مثلاً: 8 بالليل"></div></div>
    <div class="row" style="margin-top:8px"><button class="btn xs" onclick="$('#mtDate').value='${dk}'">يوم التقرير</button><button class="btn xs" onclick="$('#mtDate').value='${addDaysK(dk,1)}'">تاني يوم</button></div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveMeeting('${cid}','${taskId}','${dk}')">حفظ</button></div>`); }
async function saveMeeting(cid, taskId, dk){ const t = { clientId: cid, title: "ميتينج الريبورت الشهري", repeat: "once", date: $("#mtDate").value || dk, time: $("#mtTime").value.trim(), kind: "meetingEvent" };
  try { const [row] = await q(sb.from("tasks").insert({ ...taskToDb(t), created_by: me.id }).select(), "meet"); tasks.push(mapTask(row)); await setDone(taskId, dk, true); closeModal(); render(); toast("الميعاد اتحط ✓"); } catch(e){ toast("ماتحفظش"); } }

/* ================= Modals ================= */
function openModal(html, wide){ const m = $("#modal"); m.className = "modal" + (wide ? " wide" : ""); m.innerHTML = html; $("#modalBg").classList.add("show"); const f = m.querySelector("[autofocus]"); if (f) f.focus(); }
function closeModal(){ $("#modalBg").classList.remove("show"); }

/* ================= Account ================= */
function openAccount(){
  openModal(`<h2>حسابك</h2><div class="row">${avatar(me.id, 40)}<div><b>${esc(me.name || "")}</b><div class="tiny muted" dir="ltr">${esc(me.email || "")}</div></div></div>
    <label class="f">اسمك</label><input class="inp" id="acName" value="${esc(me.name||"")}">
    <label class="f">باسورد جديد (اختياري)</label><input class="inp" id="acPass" type="password" autocomplete="new-password" placeholder="8 حروف على الأقل">
    <div class="actions"><button class="btn danger sm" onclick="signOut()">تسجيل خروج</button><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveAccount()">حفظ</button></div>`);
}
async function saveAccount(){ const name = $("#acName").value.trim(), pass = $("#acPass").value;
  try { if (name && name !== me.name) { await q(sb.from("profiles").update({ name }).eq("id", me.id), "name"); me.name = name; const p = profileById(me.id); if (p) p.name = name; }
    if (pass) { if (pass.length < 8) { toast("الباسورد لازم 8 حروف على الأقل"); return; } const { error } = await sb.auth.updateUser({ password: pass }); if (error) throw error; }
    closeModal(); render(); toast("اتحفظ ✓"); } catch(e){ toast("ماتحفظش: " + (e.message || e)); } }
async function signOut(){ await sb.auth.signOut(); location.reload(); }

/* ================= Auth screens ================= */
function authScreen(mode, msg){
  document.body.classList.add("auth");
  const titles = { login:"تسجيل الدخول", signup:"إنشاء حساب الأدمن", forgot:"نسيت الباسورد", setpass:"اعمل باسورد لحسابك" };
  $("#app").innerHTML = `<div class="authbox">
    <div class="brand" style="margin-bottom:22px"><svg width="34" height="34" viewBox="0 0 48 48" aria-hidden="true"><rect class="zm-ink" x="0" y="28" width="12" height="20" rx="2"/><rect class="zm-brand" x="18" y="16" width="12" height="32" rx="2"/><rect class="zm-signal" x="36" y="0" width="12" height="12" rx="2"/><rect class="zm-brand" x="36" y="15" width="12" height="33" rx="2"/></svg><span class="nm" style="font-size:22px">زياد إبراهيم</span><span class="sub">· سيستم الشغل</span></div>
    <h2 style="margin-bottom:4px">${titles[mode]}</h2>
    ${mode === "setpass" ? `<p class="small muted">اعمل باسورد جديد تدخل بيه بعد كده.</p>` : mode === "signup" ? `<p class="small muted">أول حساب بيتعمل بيبقى الأدمن (زياد). أعضاء الفريق بيدخلوا باليوزر والباسورد اللي زياد بيعملهوملهم.</p>` : mode === "forgot" ? `<p class="small muted">ده للأدمن بس. لو انت في الفريق ونسيت الباسورد، كلّم زياد يعملك واحد جديد.</p>` : ""}
    ${mode !== "setpass" ? `<label class="f">${mode === "login" ? "اليوزر أو الإيميل" : "الإيميل"}</label><input class="inp" id="auEmail" type="${mode === "login" ? "text" : "email"}" dir="ltr" autocomplete="username" autocapitalize="none">` : ""}
    ${mode === "signup" ? `<label class="f">اسمك</label><input class="inp" id="auName">` : ""}
    ${mode !== "forgot" ? `<label class="f">الباسورد</label><input class="inp" id="auPass" type="password" dir="ltr" autocomplete="${mode === "login" ? "current-password" : "new-password"}">` : ""}
    <div id="auMsg" class="small" style="margin-top:10px;color:${msg && msg.ok ? "var(--ok)" : "var(--danger)"}">${msg ? esc(msg.t) : ""}</div>
    <button class="btn primary" style="width:100%;margin-top:14px;height:42px" id="auBtn" onclick="authSubmit('${mode}')">${{ login:"دخول", signup:"اعمل الحساب", forgot:"ابعتلي لينك", setpass:"احفظ الباسورد وادخل" }[mode]}</button>
    <div class="row small" style="margin-top:14px;justify-content:center;gap:16px">
      ${mode === "login" ? `<a href="#" onclick="authScreen('forgot');return false" title="للأدمن. أعضاء الفريق يكلموا زياد">نسيت الباسورد؟</a>` : mode !== "setpass" ? `<a href="#" onclick="authScreen('login');return false">رجوع لتسجيل الدخول</a>` : ""}
    </div></div>`;
  const f = $("#auEmail") || $("#auPass"); if (f) f.focus();
  document.querySelectorAll(".authbox input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") authSubmit(mode); }));
}
async function authSubmit(mode){
  const email = ($("#auEmail")||{}).value?.trim(), pass = ($("#auPass")||{}).value, btn = $("#auBtn"), msg = t => { $("#auMsg").style.color = "var(--danger)"; $("#auMsg").textContent = t; };
  btn.disabled = true;
  try {
    if (mode === "login") { const login = email && !email.includes("@") ? email.toLowerCase() + "@team.ziad-system.app" : email; const { error } = await sb.auth.signInWithPassword({ email: login, password: pass }); if (error) throw new Error(/invalid/i.test(error.message) ? "اليوزر أو الباسورد غلط" : error.message); btn.textContent = "⏳ بيفتح…"; await boot(); return; }
    else if (mode === "signup") { if (!pass || pass.length < 8) throw new Error("الباسورد لازم 8 حروف على الأقل"); const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name: $("#auName").value.trim() }, emailRedirectTo: location.origin + location.pathname } }); if (error) throw error; if (!data.session) { $("#auMsg").style.color = "var(--ok)"; $("#auMsg").textContent = "اتبعتلك إيميل تأكيد. دوس على اللينك اللي فيه وبعدين ادخل."; btn.disabled = false; return; } }
    else if (mode === "forgot") { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); if (error) throw error; $("#auMsg").style.color = "var(--ok)"; $("#auMsg").textContent = "لو الإيميل متسجل، هيوصلك لينك تعمل منه باسورد جديد."; btn.disabled = false; return; }
    else if (mode === "setpass") { if (!pass || pass.length < 8) throw new Error("الباسورد لازم 8 حروف على الأقل"); const { error } = await sb.auth.updateUser({ password: pass }); if (error) throw error; history.replaceState(null, "", location.pathname); needPass = false; await boot(); }
  } catch(e){ msg(e.message || String(e)); btn.disabled = false; }
}

/* ================= Boot ================= */
let needPass = /type=(invite|recovery)/.test(location.hash);
let booting = false;
async function boot(){
  if (booting) return; booting = true;
  try { await bootInner(); } finally { booting = false; }
}
async function bootInner(){
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { authScreen("login"); return; }
  if (needPass) { authScreen("setpass"); return; }
  me = { id: session.user.id, email: session.user.email };
  document.body.classList.remove("auth");
  $("#app").innerHTML = SHELL2;
  try { await loadAll(); } catch(e){ $("#view").innerHTML = `<div class="alert">مقدرش يحمّل الداتا: ${esc(e.message || e)}</div>`; return; }
  if (!me.active) { $("#view").innerHTML = `<div class="card empty">حسابك متوقف. كلّم زياد.</div>`; return; }
  render();
  for (const c of clients) if (canSeeNumbers(c.id) || myPlatforms(c).length) loadMetrics(c.id);
  loadUnreviewed();
  try {
    sb.channel("live").on("postgres_changes", { event: "*", schema: "public", table: "task_status" }, () => refreshStatus())
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => refreshAll(true)).subscribe();
  } catch(e){}
}
let rsT = null;
function refreshStatus(){ clearTimeout(rsT); rsT = setTimeout(async () => { try { const s = await q(sb.from("task_status").select("*").gte("day", addDaysK(todayK(), -120)), "st"); ST = {}; for (const r of s) ST[r.task_id + "|" + r.day] = r; render(); } catch(e){} }, 400); }
async function refreshAll(silent){ try { await loadAll(); loadUnreviewed(); render(); if (!silent) toast("اتحدث ✓"); } catch(e){} }
window.addEventListener("focus", () => { if (me && me.role) refreshStatus(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
let lastDay = todayK();
setInterval(() => { const k = todayK(); if (k !== lastDay) { if (ui.date === lastDay) ui.date = k; lastDay = k; render(); } }, 60000);

function start(){
  if (!window.supabase) { document.getElementById("app").innerHTML = `<div class="authbox"><h2>مقدرش يحمّل السيستم</h2><p class="small muted">اتأكد من النت وجرب تاني.</p></div>`; return; }
  sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") { needPass = true; authScreen("setpass"); } if (ev === "SIGNED_OUT") { me = null; authScreen("login"); } if (ev === "SIGNED_IN" && !me && !needPass && document.body.classList.contains("auth")) setTimeout(boot, 0); });
  boot();
  checkVersion(); setInterval(checkVersion, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkVersion(); });
  window.addEventListener("focus", checkVersion);
}

/* ================= Auto update (beats GitHub Pages cache) ================= */
let pendingVersion = null;
async function checkVersion(){
  const cur = window.__APP_VERSION; if (!cur || cur === "dev") return;
  try {
    const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
    const j = await r.json(); if (!j.v || j.v === cur) return;
    applyUpdate(j.v);
  } catch(e){}
}
function applyUpdate(v){
  let tried = ""; try { tried = sessionStorage.getItem("upd_" + v) || ""; } catch(e){}
  if (tried) return; // already reloaded once for this version; CDN may still be catching up
  const busy = ($("#modalBg") && $("#modalBg").classList.contains("show")) || (typeof CPtimer !== "undefined" && CPtimer) || (document.activeElement && document.activeElement.closest && document.activeElement.closest(".cp-ed"));
  if (busy) { pendingVersion = v; showUpdateBar(); return; }
  try { sessionStorage.setItem("upd_" + v, "1"); } catch(e){}
  location.replace(location.pathname + "?v=" + encodeURIComponent(v) + location.hash);
}
function showUpdateBar(){
  if (document.getElementById("updBar")) return;
  const d = document.createElement("div"); d.id = "updBar";
  d.style.cssText = "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:9999;background:var(--accent);color:#fff;padding:10px 16px;border-radius:var(--radius);display:flex;gap:12px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.25);font-size:14px";
  d.innerHTML = `فيه نسخة جديدة من السيستم <button class="btn xs" onclick="applyUpdate(pendingVersion)">حدّث دلوقتي</button>`;
  document.body.appendChild(d);
}
const _closeModal0 = closeModal;
closeModal = function(){ _closeModal0(); if (pendingVersion) setTimeout(() => applyUpdate(pendingVersion), 300); };

/* ================= Platform comparison (best platform) ================= */
function platformRank(c, rows){
  const ad = adRows(rows), isStore = c.type === "store";
  const list = platformsInUse(c, ad).map(n => { const a = agg(ad.filter(r => r.p === n)); const res = isStore ? a.po : a.conv; return { name:n, s:a.s, res, cost: res ? a.s / res : null, a }; }).filter(x => x.s > 0 || x.res > 0);
  const ranked = list.filter(x => x.cost != null && x.s > 0).sort((a,b) => a.cost - b.cost);
  const total = list.reduce((t,x) => t + x.s, 0);
  const n = ranked.length, near = (a, b) => Math.abs(a - b) <= Math.max(a, b) * 0.02; // within 2% = same price
  const allSame = n > 1 && near(ranked[0].cost, ranked[n-1].cost);
  const lows = n > 1 && !allSame ? ranked.filter(x => near(x.cost, ranked[0].cost)) : [];
  const highs = n > 1 && !allSame ? ranked.filter(x => near(x.cost, ranked[n-1].cost)) : [];
  return { list, ranked, total, lows, highs, allSame, best: lows.length === 1 ? lows[0] : null, worst: highs.length === 1 ? highs[0] : null, unit: isStore ? "CPP" : "CPA", resName: isStore ? "أوردر" : "تحويل" };
}
function platformAdvice(c, rows, when){
  const R = platformRank(c, rows), cu = cur(c), zero = R.list.filter(x => x.s > 0 && !x.res);
  const res0 = R.resName === "أوردر" ? "أوردرات" : "تحويلات";
  const names = L => L.map(x => `<b>${esc(x.name)}</b>`).join(" و ");
  let t = "";
  if (R.allSame) t = `كل المنصات ${when} نفس الـ ${R.unit} تقريبًا: <b class="num">${fmt2(R.ranked[0].cost)}</b> ${cu}`;
  else if (R.lows.length) {
    const lo = R.lows[0], hi = R.highs[0], one = R.lows.length === 1;
    t = one ? `${names(R.lows)} أرخص منصة ${when}: ${R.unit} <b class="num">${fmt2(lo.cost)}</b> ${cu} (${fmt(lo.res)} ${R.resName})`
            : `${names(R.lows)} الأرخص ${when}، بنفس الـ ${R.unit} تقريبًا: <b class="num">${fmt2(lo.cost)}</b> ${cu}`;
    if (hi && hi.cost > lo.cost * 1.3) {
      const x = hi.cost / lo.cost, many = R.highs.length > 1;
      t += ` · ${names(R.highs)} ${many ? "الأغلى" : "الأغلى"}: ${R.unit} <b class="num">${fmt2(hi.cost)}</b> ${cu} (${x >= 2 ? `أغلى ${fmt(x,1)} مرة` : `أغلى بـ ${fmt((x-1)*100)}%`})`;
      const hiSpend = R.highs.reduce((a, h) => a + h.s, 0);
      if (hiSpend / R.total >= 0.15) t += `. فكّر تنقل جزء من ميزانية ${R.highs.map(h => esc(h.name)).join(" و ")} لـ ${R.lows.map(l => esc(l.name)).join(" أو ")}.`;
    }
  }
  if (zero.length) t += `${t ? " · " : ""}${names(zero)} صرفت ${fmt(zero.reduce((s,z) => s + z.s, 0))} ${cu} من غير ${res0}.`;
  if (!t) return null;
  const tg = c.targets || {}, T = c.type === "store" ? tg.maxCpp : tg.cpl;
  const lo = R.lows[0], hi = R.highs[0], ratio = lo && hi ? hi.cost / lo.cost : 1;
  const hiShare = R.highs.reduce((a, h) => a + h.s, 0) / (R.total || 1);
  let level = "good";
  if (zero.length || (T && ((hi && hi.cost > T && hiShare >= 0.1) || (lo && lo.cost > T) || (R.allSame && R.ranked[0].cost > T))) || (ratio >= 2.5 && hiShare >= 0.15)) level = "bad";
  else if (ratio >= 1.3 || (T && hi && hi.cost > T)) level = "warn";
  return { html: t, best: R.best, worst: R.worst, R, level, lows: R.lows, highs: R.highs, ratio, zero, T, suggest: hi && ratio >= 1.3 && hiShare >= 0.15 };
}
function adviceBox(c, items){
  items = items.filter(x => x.adv); if (!items.length) return "";
  const rank = { good:0, warn:1, bad:2 }, top = items.reduce((m, x) => rank[x.adv.level] > rank[m] ? x.adv.level : m, "good");
  const cu = cur(c);
  const plat = x => `<span class="adv-p">${badge(x.name)}${esc(x.name)}</span>`;
  const row = ({ label, adv: a }) => { const R = a.R, unit = R.unit, rn = R.resName;
    let b = "";
    if (R.allSame) b += `<div class="adv-line"><span class="adv-k ${a.level === "bad" ? "bad" : "ok"}">نفس السعر</span>${R.ranked.map(plat).join("")}<span class="adv-v">${money(unit, R.ranked[0].cost, cu)}</span></div>`;
    else if (a.lows.length) {
      const lo = a.lows[0];
      b += `<div class="adv-line"><span class="adv-k ok">الأرخص</span>${a.lows.map(plat).join("")}<span class="adv-v">${money(unit, lo.cost, cu)}${a.lows.length === 1 ? `<span class="sep">·</span><bdi><b class="num">${fmt(lo.res)}</b> ${rn}</bdi>` : ""}</span></div>`;
      if (a.highs.length && a.ratio >= 1.3) { const hi = a.highs[0];
        b += `<div class="adv-line"><span class="adv-k ${a.ratio >= 2.5 ? "bad" : "warn"}">الأغلى</span>${a.highs.map(plat).join("")}<span class="adv-v">${money(unit, hi.cost, cu)}<span class="sep">·</span><bdi><b>${a.ratio >= 2 ? `أغلى ${fmt(a.ratio,1)} مرة` : `أغلى بـ ${fmt((a.ratio-1)*100)}%`}</b></bdi></span></div>`; }
    }
    if (a.zero.length) b += `<div class="adv-line"><span class="adv-k bad">من غير نتيجة</span>${a.zero.map(plat).join("")}<span class="adv-v">صرفت ${money("", a.zero.reduce((s2,z) => s2 + z.s, 0), cu, 0)} من غير ${rn === "أوردر" ? "أوردرات" : "تحويلات"}</span></div>`;
    if (a.T && a.lows[0] && a.lows[0].cost > a.T) b += `<div class="adv-tip bad">حتى أرخص منصة فوق التارجت (${money(unit, a.T, cu)})</div>`;
    else if (a.T && a.highs[0] && a.highs[0].cost > a.T) b += `<div class="adv-tip">${a.highs.map(h => esc(h.name)).join(" و ")} فوق التارجت (${money(unit, a.T, cu)})</div>`;
    if (a.suggest) b += `<div class="adv-tip">← فكّر تنقل جزء من ميزانية <b>${a.highs.map(h => esc(h.name)).join(" و ")}</b> لـ <b>${a.lows.map(l => esc(l.name)).join(" أو ")}</b></div>`;
    return `<div class="adv-row lv-${a.level}"><div class="adv-when"><span class="adv-dot"></span>${label}</div><div class="adv-body">${b}</div></div>`; };
  return `<div class="adv-box lv-${top}">${items.map(row).join("")}</div>`;
}
function bestYesterday(c){ if (!M[c.id] || !canSeeNumbers(c.id)) return null; const y = addDaysK(todayK(), -1); return platformAdvice(c, M[c.id].filter(r => r.d === y), "امبارح"); }
function platformCards(c, rows){
  const R = platformRank(c, rows); if (!R.list.length) return "";
  const cu = cur(c), order = R.list.slice().sort((a,b) => (a.cost == null) - (b.cost == null) || (a.cost ?? 0) - (b.cost ?? 0) || b.s - a.s);
  return `<div class="pgrid">${order.map(x => { const isB = R.lows.includes(x), isW = R.highs.includes(x);
    return `<div class="pcard${isB ? " best" : ""}${isW ? " worst" : ""}">
      <div class="pc-top">${badge(x.name)}<b>${esc(x.name)}</b><span class="spacer"></span>${isB ? `<span class="chip ok">الأرخص</span>` : isW ? `<span class="chip warn">الأغلى</span>` : ""}</div>
      ${isAdmin() && !window.__noOwner && platformOwner(c, x.name) ? `<div class="pc-own">${avatar(platformOwner(c, x.name), 16)} ${esc(String(personName(platformOwner(c, x.name))).split(" ")[0])}</div>` : ""}
      <div class="pc-main"><span class="pc-l">${R.unit}</span><span class="pc-v num">${x.cost != null ? fmt2(x.cost) : x.s ? "مفيش " + R.resName : "—"}</span>${x.cost != null ? `<span class="pc-u">${cu}</span>` : ""}</div>
      <div class="pc-kv"><div><span>الصرف</span><b class="num">${fmt(x.s)}</b></div><div><span>${R.resName === "أوردر" ? "أوردرات" : "تحويلات"}</span><b class="num">${fmt(x.res)}</b></div><div><span>من الصرف</span><b class="num">${R.total ? fmt(x.s/R.total*100) : 0}%</b></div></div>
    </div>`; }).join("")}</div>`;
}
function dayDetail(c, d, dr){
  const date = fmtDate(fromKey(d));
  if (!dr.length) return `<div class="det"><div class="row"><h3>${date}</h3></div><div class="small muted" style="margin-top:4px">لسه مفيش أرقام لليوم ده.</div><button class="btn primary sm" style="margin-top:10px" onclick="openEntry('${c.id}','${d}')">✍️ سجّل أرقام اليوم ده</button></div>`;
  const ad = adRows(dr), a = agg(c.type === "store" ? dr : ad), adv = platformAdvice(c, dr, "في اليوم ده");
  let h = `<div class="det"><div class="row"><h3>تفاصيل ${date}</h3><span class="spacer"></span><button class="btn sm" onclick="openEntry('${c.id}','${d}')">✏️ تعديل الأرقام</button></div>`;
  if (c.type === "store" && window.__slice) h += `<div class="kv"><div>الصرف<b>${fmt(a.s)} ${cur(c)}</b></div><div>الأوردرات (حسب المنصات)<b>${fmt(a.po)}</b></div><div>CPP<b>${a.po ? fmt2(a.s/a.po) + " " + cur(c) : "—"}</b></div></div>`;
  else if (c.type === "store") h += `<div class="kv"><div>الصرف<b>${fmt(a.s)} ${cur(c)}</b></div><div>المبيعات<b>${fmt(a.sl)} ${cur(c)}</b></div><div>ROAS<b>${a.sl ? fmt2(a.roas) : "—"}</b></div><div>الأوردرات<b>${fmt(a.o)}</b></div><div>CPP<b>${a.cpp != null ? fmt2(a.cpp) + " " + cur(c) : "—"}</b></div><div>AOV<b>${a.aov != null ? fmt(a.aov) + " " + cur(c) : "—"}</b></div></div>`;
  else { const bk = agg(dr.filter(r => r.p === "_bk")); h += `<div class="kv"><div>الصرف<b>${fmt(a.s)} ${cur(c)}</b></div><div>التحويلات<b>${fmt(a.conv)}</b></div><div>تكلفة التحويل<b>${a.cpl != null ? fmt2(a.cpl) + " " + cur(c) : "—"}</b></div><div>ليدز / رسائل / مكالمات<b>${fmt(a.ld)} / ${fmt(a.ms)} / ${fmt(a.ca)}</b></div>${bk.bk ? `<div>حجوزات فعلية<b>${fmt(bk.bk)}</b></div>` : ""}</div>`; }
  if (adv) h += adviceBox(c, [{ label:"اليوم ده", adv }]);
  h += `<div class="small muted" style="margin:14px 0 8px">المنصات في اليوم ده</div>` + platformCards(c, dr);
  if (c.type !== "store") { const D = deptsInUse(c, ad); if (D.length) { const DS = D.map(dp => ({ name:dp, color:"var(--accent)", ...agg(ad.filter(r => r.dep === dp)) })).filter(x => x.s > 0 || x.conv > 0); if (DS.length) h += `<div class="small muted" style="margin-top:14px">حسب القسم</div>` + bars(DS.sort((x,y) => y.s - x.s), a.s, c, x => ` · <b>${fmt(x.conv)}</b> تحويل · CPA <b>${x.cpl != null ? fmt2(x.cpl) : "—"}</b>`); } }
  return h + `</div>`;
}
function weekAdvice(c){
  if (!M[c.id]) return ""; const t = todayK(), rows = M[c.id].filter(r => r.d >= addDaysK(t,-7) && r.d <= addDaysK(t,-1));
  return adviceBox(c, [{ label:"امبارح", adv: bestYesterday(c) }, { label:"آخر 7 أيام", adv: platformAdvice(c, rows, "آخر 7 أيام") }]);
}

/* ================= Team results on client dashboard ================= */
function platformOwner(c, p){ const m = members.find(m => m.client_id === c.id && (m.platforms||[]).includes(p)); return m ? m.user_id : null; }
function teamSlices(c){
  const ms = members.filter(m => m.client_id === c.id && (m.platforms||[]).length);
  if (!ms.length) return [];
  const taken = new Set(ms.flatMap(m => m.platforms));
  const mine = plats(c).map(p => p.name).filter(p => !taken.has(p));
  const out = ms.map(m => ({ id:m.user_id, name:personName(m.user_id), platforms:m.platforms }));
  if (mine.length) out.unshift({ id:me.id, name:"انت", platforms:mine, self:true });
  return out;
}
const sliceRows = (rows, sl) => adRows(rows).filter(r => sl.platforms.includes(r.p));
function teamBlock(c, ym, rows, prev){
  const S = teamSlices(c); if (!S.length) return "";
  const store = c.type === "store", cu = cur(c), total = agg(adRows(rows)).s;
  const L = S.map(sl => { const R = sliceRows(rows, sl), x = agg(R), px = agg(sliceRows(prev, sl));
    const res = store ? x.po : x.conv, cost = res ? x.s / res : null, pres = store ? px.po : px.conv, pcost = pres ? px.s / pres : null;
    const byDays = new Set(R.filter(r => r.by === sl.id).map(r => r.d)), last = R.filter(r => r.by === sl.id).map(r => r.d).sort().pop();
    const pend = R.filter(r => r.reviewed === false).length;
    return { ...sl, x, res, cost, pcost, byDays:byDays.size, last, pend }; });
  const ranked = L.filter(l => l.cost != null), best = ranked.length > 1 ? ranked.reduce((a,b) => b.cost < a.cost ? b : a) : null;
  const unit = store ? "CPP" : "CPA", resName = store ? "أوردر" : "تحويل", sel = (ui.pf||{})[c.id] || "";
  let h = `<div class="section-title" style="margin-bottom:0"><h3>نتايج الفريق</h3><span class="tiny muted">كل واحد على المنصات اللي ماسكها، الشهر ده</span><span class="spacer"></span>
    <span class="tiny muted">الداشبورد تعرض:</span><div class="seg"><button class="${!sel?"on":""}" onclick="setPf('${c.id}','')">الكل</button>${S.map(s => `<button class="${sel===s.id?"on":""}" onclick="setPf('${c.id}','${s.id}')">${esc(s.self ? "انت" : String(s.name).split(" ")[0])}</button>`).join("")}</div></div>
  <div class="pgrid" style="margin-bottom:16px">${L.map(l => { const isB = best && best.id === l.id;
    const dl = l.cost != null && l.pcost ? (l.cost - l.pcost) / l.pcost * 100 : null;
    return `<div class="pcard tm${isB ? " best" : ""}${sel === l.id ? " sel" : ""}" onclick="setPf('${c.id}','${sel === l.id ? "" : l.id}')" style="cursor:pointer">
      <div class="pc-top">${avatar(l.id, 26)}<b>${esc(l.name)}</b><span class="spacer"></span>${isB ? `<span class="chip ok">🏆 أرخص ${unit}</span>` : ""}</div>
      <div class="tiny muted" style="margin:2px 0 8px">${l.platforms.map(p => `<span class="pname" style="margin-left:8px">${badge(p)} ${esc(p)}</span>`).join("")}</div>
      <div class="pc-main"><span class="pc-l">${unit}</span><span class="pc-v num">${l.cost != null ? fmt2(l.cost) : l.x.s ? "مفيش " + resName : "—"}</span>${l.cost != null ? `<span class="pc-u">${cu}</span>` : ""}</div>
      ${dl != null ? `<div class="d ${dl <= 0 ? "up" : "down"}" style="font-size:12px">${dl <= 0 ? "▼" : "▲"} ${fmt(Math.abs(dl))}% عن الشهر اللي فات</div>` : ""}
      <div class="pc-kv"><div><span>الصرف</span><b class="num">${fmt(l.x.s)}</b></div><div><span>${store ? "أوردرات" : "تحويلات"}</span><b class="num">${fmt(l.res)}</b></div><div><span>من الصرف</span><b class="num">${total ? fmt(l.x.s/total*100) : 0}%</b></div></div>
      <div class="tiny muted" style="margin-top:8px">${l.self ? "" : l.byDays ? `سجّل ${fmt(l.byDays)} يوم الشهر ده · آخر مرة ${fmtDate(fromKey(l.last))}` : "لسه ماسجّلش أرقام الشهر ده"}${l.pend ? ` · <span style="color:var(--warn)">${l.pend} محتاجة مراجعة</span>` : ""}</div>
    </div>`; }).join("")}</div>`;
  return h;
}
function setPf(cid, pid){ ui.pf = ui.pf || {}; if (pid) ui.pf[cid] = pid; else delete ui.pf[cid]; ui.selDay = null; saveUi(); render(); }
function personDash(c, ym, rows, prev, sl, opt){
  opt = opt || {};
  const R = sliceRows(rows, sl), PR = sliceRows(prev, sl), x = agg(R), px = agg(PR), store = c.type === "store", cu = cur(c);
  const total = agg(adRows(rows)).s, res = store ? x.po : x.conv, pres = store ? px.po : px.conv, cost = res ? x.s/res : null, pcost = pres ? px.s/pres : null;
  let h = `<div class="stats">`; h += `
    <div class="stat"><div class="l">الصرف${opt.noShare ? "" : ` · ${total ? fmt(x.s/total*100) : 0}% من صرف العميل`}</div><div class="n">${fmt(x.s)} <span class="small muted">${cu}</span></div>${deltaHtml(x.s, px.s, true)}</div>
    <div class="stat"><div class="l">${store ? "الأوردرات (حسب المنصات)" : `التحويلات · ليدز ${fmt(x.ld)} · رسائل ${fmt(x.ms)} · مكالمات ${fmt(x.ca)}`}</div><div class="n">${fmt(res)}</div>${deltaHtml(res, pres, true)}</div>
    <div class="stat"><div class="l">${store ? "CPP" : "تكلفة التحويل"}</div><div class="n">${cost != null ? `<span class="hl">${fmt2(cost)}</span>` : "—"} <span class="small muted">${cu}</span></div>${deltaHtml(cost, pcost, false)}</div></div>`;
  h += `<div class="section-title" style="margin-bottom:8px"><h3>المنصات في الشهر</h3></div>` + (window.__noOwner = true, platformCards(c, R)); window.__noOwner = false;
  const key = store ? "metricS" : "metricL", keep = ui[key];
  if (store && (!ui[key] || ui[key] === "roas" || ui[key] === "sl")) ui[key] = "cpp";
  window.__slicePl = sl.platforms; window.__slice = true; window.__noOwner = true; try { if (!opt.noCal) h += calendar(c, ym, R); } finally { window.__slice = false; window.__noOwner = false; } ui[key] = keep;
  return h;
}


/* ================= Member client view ================= */
function memberClientView(c, ym, see, mp){
  const myT = tasks.filter(t => t.clientId === c.id && t.assigneeId === me.id);
  const tasksHtml = `<div class="section-title"><h3>تاسكاتك على العميل ده (${myT.length})</h3></div><div class="card">${myT.map(t => `<div class="task"><div class="t"><div class="title">${esc(t.title)}</div><div class="meta">${esc(repeatText(t))}</div></div></div>`).join("") || `<div class="small muted">مفيش.</div>`}</div>`;
  if (!see && !mp.length) return filesBlock(c) + tasksHtml;
  let h = `<div class="row" style="margin:6px 0 12px"><div class="monthnav"><button class="btn sm" onclick="ui.month=ymAdd(ui.month,1);ui.selDay=null;saveUi();render()" aria-label="الشهر اللي بعده">›</button><div class="m">${monthLabel(ym)}</div><button class="btn sm" onclick="ui.month=ymAdd(ui.month,-1);ui.selDay=null;saveUi();render()" aria-label="الشهر اللي قبله">‹</button></div><span class="spacer"></span><button class="btn xs" onclick="loadMetrics('${c.id}',true)">↻ تحديث</button></div>`;
  if (!M[c.id]) return h + `<div class="card empty">بيحمّل الأرقام…</div>`;
  const rows = monthRows(c.id, ym), prev = monthRows(c.id, ymAdd(ym,-1));
  if (!ui.selDay || !ui.selDay.startsWith(ym)) { const dd = rows.map(r => r.d).sort(); ui.selDay = dd.length ? dd[dd.length-1] : null; }
  if (mp.length) {
    const sl = { id:me.id, name:me.name || "انت", platforms:mp };
    if (!sliceRows(rows, sl).length) h += `<div class="section-title" style="margin-top:4px"><h3>${avatar(me.id, 24)} نتايجك</h3></div><div class="card small muted">لسه مفيش أرقام لـ ${mp.map(esc).join(" و ")} في ${monthLabel(ym)}. سجّلها من زرار "سجّل أرقام" فوق.</div>`;
    else h += personDash(c, ym, rows, prev, sl, { member:true, see, noCal:see });
  }
  if (see) {
    const adm = profiles.find(p => p.role === "admin");
    h += `<div class="section-title" style="margin-top:26px;padding-top:18px;border-top:1px solid var(--line)"><h3>${adm ? avatar(adm.id, 24) : ""} نتايج العميل كلها</h3><span class="tiny muted">من داشبورد ${esc(adm ? (adm.name || "زياد") : "زياد")}: كل المنصات والمبيعات والتوتال</span></div>`;
    const a = agg(rows);
    let full = c.type === "store" ? storeDash2(c, ym, rows, a, agg(prev)) : leadsDash2(c, ym, rows, agg(adRows(rows)), agg(adRows(prev)));
    if (mp.length) full = full.replace('<span class="hl">', '<span>');
    full = full.replace(/<button class="btn xs ghost" style="padding:0 4px" onclick="openSalesTarget\([^)]*\)">[^<]*<\/button>/g, "");
    h += full;
  }
  return h + filesBlock(c) + tasksHtml;
}

/* ================= Client files ================= */
const FILES = {};
async function loadFiles(cid){ try { FILES[cid] = await q(sb.from("client_files").select("*").eq("client_id", cid).order("created_at", { ascending:false }), "files"); } catch(e){ FILES[cid] = []; } render(); }
const fileIcon = n => { const e = String(n).split(".").pop().toLowerCase(); return /^(png|jpe?g|gif|webp|svg|heic)$/.test(e) ? "🖼️" : /^(mp4|mov|avi|webm|mkv)$/.test(e) ? "🎬" : e === "pdf" ? "📕" : /^(xlsx?|csv)$/.test(e) ? "📊" : /^(docx?|txt)$/.test(e) ? "📄" : /^(pptx?|key)$/.test(e) ? "📽️" : /^(zip|rar|7z)$/.test(e) ? "🗜️" : "📎"; };
const fsize = b => !b ? "" : b > 1048576 ? fmt(b/1048576, 1) + " MB" : fmt(Math.max(1, b/1024)) + " KB";
function filesBlock(c){
  if (!canFiles(c.id)) return "";
  if (!(c.id in FILES)) { FILES[c.id] = null; loadFiles(c.id); }
  const L = FILES[c.id];
  let h = `<div class="section-title"><h3>ملفات العميل${L && L.length ? ` (${L.length})` : ""}</h3><span class="tiny muted">لينكات درايف واسم كل ملف. أي حد على العميل يقدر يضيف ويعدّل، والتعديل بيتحفظ لوحده.</span></div>`;
  if (L === null) return h + `<div class="card empty">بيحمّل…</div>`;
  const row = f => `<div class="flink">
      <span class="fl-ic">${f.url ? "🔗" : fileIcon(f.name)}</span>
      <input class="inp fl-name" value="${esc(f.name)}" placeholder="اسم الملف (مثلاً: لوجو المتجر)" onchange="editFile('${f.id}','name',this)">
      ${f.url != null || !f.path ? `<input class="inp fl-url" dir="ltr" value="${esc(f.url || "")}" placeholder="https://drive.google.com/..." onchange="editFile('${f.id}','url',this)">` : `<span class="fl-url tiny muted">ملف مرفوع</span>`}
      ${f.url ? `<a class="btn xs" href="${esc(normUrl(f.url))}" target="_blank" rel="noopener">افتح ↗</a>` : f.path ? `<button class="btn xs" onclick="openClientFile('${f.id}')">⬇️ تحميل</button>` : ""}
      ${isAdmin() || f.uploaded_by === me.id ? `<button class="btn xs ghost" onclick="delFile('${f.id}')" aria-label="امسح">🗑</button>` : `<span style="width:30px"></span>`}
      <span class="fl-who tiny muted">${avatar(f.updated_by || f.uploaded_by, 16)} ${esc(personName(f.updated_by || f.uploaded_by))}${(f.updated_at || f.created_at) ? " · " + fmtDate(new Date(f.updated_at || f.created_at)) : ""}${f.updated_by ? " (آخر تعديل)" : ""}</span>
    </div>`;
  return h + `<div class="card" style="padding:10px 16px">${L.map(row).join("") || `<div class="small muted" style="padding:4px 0 10px">مفيش ملفات لسه. حط لينك الدرايف واسمه تحت.</div>`}
    <div class="flink fl-new"><span class="fl-ic">➕</span>
      <input class="inp fl-name" id="nfName_${c.id}" placeholder="اسم الملف (مثلاً: صور المنتجات)">
      <input class="inp fl-url" id="nfUrl_${c.id}" dir="ltr" placeholder="حط لينك الدرايف هنا" onkeydown="if(event.key==='Enter')addFileLink('${c.id}')">
      <button class="btn xs primary" onclick="addFileLink('${c.id}')">ضيف</button></div></div>`;
}
async function addFileLink(cid){
  const n = $("#nfName_" + cid), u = $("#nfUrl_" + cid), url = u.value.trim(); let name = n.value.trim();
  if (!url) { u.focus(); return toast("حط اللينك الأول"); }
  if (!name) name = /drive\.google|docs\.google/.test(url) ? "ملف درايف" : "لينك";
  try { await q(sb.from("client_files").insert({ client_id:cid, name, url, uploaded_by:me.id }), "addlink"); toast("اتضاف ✓"); loadFiles(cid); }
  catch(e){ toast("ماتضافش: " + (e.message || e)); }
}
async function editFile(id, field, el){
  const f = Object.values(FILES).flat().find(x => x && x.id === id); if (!f) return;
  const v = el.value.trim(); if (field === "name" && !v) { el.value = f.name; return; }
  const patch = { [field]: v, updated_by: me.id, updated_at: new Date().toISOString() };
  try { await q(sb.from("client_files").update(patch).eq("id", id), "editfile"); Object.assign(f, patch); toast("اتحفظ ✓"); render(); }
  catch(e){ el.value = f[field] || ""; toast("ماتحفظش: " + (e.message || e)); }
}
async function uploadFiles(cid, input){
  const fs = [...(input.files || [])]; if (!fs.length) return;
  let ok = 0;
  for (const f of fs) {
    toast(`بيرفع ${f.name}…`);
    const ext = (f.name.includes(".") ? f.name.split(".").pop() : "bin").replace(/[^a-z0-9]/gi, "").slice(0, 8) || "bin";
    const path = `${cid}/${crypto.randomUUID()}.${ext}`;
    try {
      const { error } = await sb.storage.from("client-files").upload(path, f, { contentType: f.type || undefined });
      if (error) throw error;
      await q(sb.from("client_files").insert({ client_id:cid, name:f.name, path, size:f.size, uploaded_by:me.id }), "fileins");
      ok++;
    } catch(e){ toast(`${f.name} ماترفعش: ${/exceeded|too large|413/i.test(String(e.message)) ? "الملف كبير أوي (الحد 50 ميجا)" : e.message}`); }
  }
  input.value = ""; if (ok) toast(`اترفع ${ok} ${ok === 1 ? "ملف" : "ملفات"} ✓`);
  loadFiles(cid);
}
async function openClientFile(id){
  const f = Object.values(FILES).flat().find(x => x && x.id === id); if (!f) return;
  const { data, error } = await sb.storage.from("client-files").createSignedUrl(f.path, 120, { download: f.name });
  if (error) return toast("مش عارف أفتحه: " + error.message);
  const a = document.createElement("a"); a.href = data.signedUrl; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
}
function delFile(id){ const f = Object.values(FILES).flat().find(x => x && x.id === id); if (!f) return;
  openModal(`<h2>تمسح «${esc(f.name)}»؟</h2><p class="small muted">هيتمسح من عند الكل.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا</button><button class="btn primary" style="background:var(--danger);border-color:var(--danger)" onclick="doDelFile('${id}')">امسح</button></div>`); }
async function doDelFile(id){ const f = Object.values(FILES).flat().find(x => x && x.id === id); if (!f) return;
  try { await sb.storage.from("client-files").remove([f.path]); await q(sb.from("client_files").delete().eq("id", id), "filedel"); closeModal(); toast("اتمسح"); loadFiles(f.client_id); } catch(e){ toast("ماتمسحش: " + e.message); } }


/* ================= Inline permissions ================= */
const PERM_HELP = { plat:"المنصات اللي يسجّل أرقامها", nums:"يشوف نتايج العميل كلها (المبيعات والتوتال وكل المنصات)", files:"يشوف لينكات وملفات العميل ويرفع ملفات" };
function permRow(m, c, label){
  const head = label === "client" ? `<b>${esc(c.name)}</b>` : `${avatar(m.user_id, 22)} <b>${esc(personName(m.user_id))}</b> <span class="tiny muted">${esc((profileById(m.user_id)||{}).job || "")}</span>`;
  const P = plats(c);
  return `<div class="perm">
    <div class="perm-h">${head}</div>
    <div class="perm-o">
      ${P.length && (((profileById(m.user_id)||{}).job === "Media Buyer") || (m.platforms||[]).length) ? `<span class="perm-g" title="${PERM_HELP.plat}"><span class="tiny muted">يسجّل أرقام:</span>${P.map(pp => { const on = (m.platforms||[]).includes(pp.name); return `<button class="ptog${on ? " on" : ""}" title="${esc(pp.name)}" onclick="togPerm('${c.id}','${m.user_id}','plat','${jsq(pp.name)}')">${badge(pp.name)}</button>`; }).join("")}</span>` : ""}
      <label class="perm-c" title="${PERM_HELP.nums}"><input type="checkbox" ${m.see_numbers ? "checked" : ""} onchange="togPerm('${c.id}','${m.user_id}','see_numbers')"> يشوف نتايج العميل كلها</label>
      <label class="perm-c" title="${PERM_HELP.files}"><input type="checkbox" ${m.see_files ? "checked" : ""} onchange="togPerm('${c.id}','${m.user_id}','see_files')"> الملفات</label>
      <label class="perm-c" title="الميديا بلان والحملات">الخطة: <select class="inp sm" style="width:auto;padding:2px 6px" onchange="togPerm('${c.id}','${m.user_id}','plan_access',this.value)">${[["none","مقفولة"],["view","يشوفها"],["edit","يعدّل فيها"]].map(([k,l]) => `<option value="${k}" ${(m.plan_access || "none") === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      ${label !== "client" ? `<button class="btn xs ghost" title="شيله من العميل ده" onclick="unassign('${c.id}','${m.user_id}')">✕</button>` : ""}
    </div></div>`;
}
async function togPerm(cid, uid, what, val){
  const m = members.find(x => x.client_id === cid && x.user_id === uid); if (!m) return;
  const patch = {};
  if (what === "plan_access") patch.plan_access = val;
  else if (what === "plat") { const ps = (m.platforms||[]).includes(val) ? m.platforms.filter(x => x !== val) : [...(m.platforms||[]), val]; patch.platforms = ps; }
  else patch[what] = !m[what];
  const old = { ...m }; Object.assign(m, patch); render();
  try { await q(sb.from("client_members").update(patch).eq("client_id", cid).eq("user_id", uid), "perm"); toast("اتحفظ ✓"); }
  catch(e){ Object.assign(m, old); render(); toast("ماتحفظش: " + (e.message || e)); }
}
async function assign(cid, sel){
  const uid = sel.value; if (!uid) return;
  try { await q(sb.from("client_members").upsert({ client_id:cid, user_id:uid, platforms:[], see_numbers:false, see_files:false }), "assign"); await loadAll(); render(); toast("اتضاف ✓ — اختار هو يعمل إيه"); }
  catch(e){ toast("ماتضافش: " + (e.message || e)); }
}
async function unassign(cid, uid){
  try { await q(sb.from("client_members").delete().eq("client_id", cid).eq("user_id", uid), "unassign"); await loadAll(); render(); toast("اتشال من العميل"); }
  catch(e){ toast("ماتشالش: " + (e.message || e)); }
}
function clientTeamCard(c){
  const ms = members.filter(m => m.client_id === c.id), free = profiles.filter(p => p.id !== me.id && p.active && !ms.some(m => m.user_id === p.id));
  return `<div class="card perm-card" style="margin-bottom:12px"><div class="row" style="margin-bottom:${ms.length ? 6 : 0}px"><h3 style="margin:0;font-size:15px">الفريق على العميل ده</h3><span class="tiny muted">مين شغال، وبيعمل إيه ويشوف إيه. التغيير بيتحفظ على طول.</span><span class="spacer"></span>
    ${free.length ? `<select class="inp" style="width:auto;padding:4px 8px;font-size:13px" onchange="assign('${c.id}', this)"><option value="">+ ضيف حد من الفريق</option>${free.map(p => `<option value="${p.id}">${esc(p.name || p.email)} · ${esc(p.job || "")}</option>`).join("")}</select>` : ""}</div>
    ${ms.length ? ms.map(m => permRow(m, c, "member")).join("") : `<div class="small muted" style="margin-top:6px">انت بس اللي شغال عليه.</div>`}</div>`;
}

function fileChips(c){
  if (!canFiles(c.id)) return "";
  if (!(c.id in FILES)) { FILES[c.id] = null; loadFiles(c.id); }
  const L = (FILES[c.id] || []).filter(f => f.url);
  if (!L.length) return "";
  return `<div class="links" style="margin-bottom:10px">${L.slice(0, 8).map(f => `<a class="link" href="${esc(normUrl(f.url))}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${esc(f.name)}</a>`).join("")}${L.length > 8 ? `<span class="tiny muted">+${L.length - 8}</span>` : ""}</div>`;
}


/* ================= Settings ================= */
function clientTeamLine(c){
  const ms = members.filter(m => m.client_id === c.id);
  return `<div class="row small muted" style="gap:8px;margin-bottom:12px">الفريق: ${ms.length ? ms.map(m => `<span class="pname">${avatar(m.user_id, 22)} ${esc(String(personName(m.user_id)).split(" ")[0])}${m.platforms.length ? ` <span class="tiny">(${m.platforms.map(esc).join("، ")})</span>` : ""}</span>`).join("") : "انت بس"}
    <a href="#" class="tiny" onclick="go('settings');ui.stab='clients';ui.sClient='${c.id}';render();return false">الصلاحيات ←</a></div>`;
}
function viewSettings(){
  const tabs = isAdmin() ? [["team","Team & Permissions"],["clients","Clients"],["sync","Backup & Sheets"],["account","Account"]] : [["account","Account"]];
  if (!tabs.some(t => t[0] === ui.stab)) ui.stab = tabs[0][0];
  let h = pageHead("Settings", isAdmin() ? "الفريق والصلاحيات، وإعدادات كل عميل، وحسابك" : "حسابك") +
    `<div class="stabs">${tabs.map(([k,l]) => `<button class="${ui.stab === k ? "on" : ""}" onclick="ui.stab='${k}';saveUi();render()">${l}</button>`).join("")}</div>`;
  if (ui.stab === "team") h += viewTeam();
  else if (ui.stab === "clients") h += settingsClients();
  else if (ui.stab === "sync") h += settingsSync();
  else h += settingsAccount();
  return h;
}
function settingsClients(){
  const list = clients.slice().sort((a,b) => (a.is_test - b.is_test) || (a.status === "paused") - (b.status === "paused") || a.name.localeCompare(b.name, "ar"));
  let h = `<div class="row" style="margin-bottom:12px"><h2>العملاء</h2><span class="small muted">العملة، والمنصات، والتارجت، ومين شغال على كل عميل</span><span class="spacer"></span><button class="btn primary sm" onclick="openSettings()">+ عميل جديد</button></div>`;
  h += list.map(c => { const open = ui.sClient === c.id, ms = members.filter(m => m.client_id === c.id);
    return `<div class="card scl${open ? " open" : ""}" id="scl_${c.id}">
      <div class="scl-h" onclick="ui.sClient=${open ? "null" : `'${c.id}'`};render()">
        ${clientLogo(c, 30)}<b>${esc(c.name)}</b>
        <span class="chip grey">${c.type === "store" ? "متجر" : "ليدز"}</span><span class="chip grey">${esc(c.currency || "SAR")}</span>
        ${c.status === "paused" ? `<span class="chip warn">متوقف</span>` : ""}
        <span class="scl-p">${plats(c).map(p => badge(p.name)).join("")}</span>
        <span class="spacer"></span>
        <span class="scl-av">${ms.map(m => avatar(m.user_id, 22)).join("")}</span>
        <span class="tiny muted">${open ? "▲" : "▼"}</span></div>
      ${open ? `<div class="scl-b">
        <div class="kvs">
          <div><span>العملة</span><b>${esc(c.currency || "SAR")}${Object.entries(c.cur_rates || {}).filter(([k]) => plats(c).some(p => p.cur === k)).map(([k, v]) => ` · 1 ${esc(k)} = ${fmt2(v)}`).join("")}</b></div>
          <div><span>المنصات</span><b>${plats(c).map(p => esc(p.name) + (p.cur !== c.currency ? ` (${esc(p.cur)})` : "")).join("، ") || "—"}</b></div>
          ${c.type === "store" ? `<div><span>التارجت</span><b>${[c.targets?.sales ? "مبيعات " + fmt(c.targets.sales) : "", c.targets?.minRoas ? "ROAS " + fmt2(c.targets.minRoas) : "", c.targets?.maxCpp ? "CPP " + fmt2(c.targets.maxCpp) : ""].filter(Boolean).join(" · ") || "—"}</b></div>` : `<div><span>الأقسام</span><b>${(c.depts||[]).map(esc).join("، ") || "—"}</b></div><div><span>التارجت</span><b>${c.targets?.cpl ? "CPA " + fmt2(c.targets.cpl) : "—"}</b></div>`}
        </div>
        <div class="row" style="margin:12px 0 4px;gap:10px">${clientLogo(c, 56, true)}<div><b>لوجو العميل</b><div class="row" style="gap:6px;margin-top:4px"><button class="btn xs" onclick="pickClientLogo('${c.id}')">${c.logo_url ? "غيّر اللوجو" : "+ ارفع لوجو"}</button>${c.logo_url ? `<button class="btn xs ghost" onclick="removeLogo('${c.id}')">شيله</button>` : ""}</div></div></div>
        <div class="row" style="margin:10px 0 4px"><button class="btn sm primary" onclick="openSettings('${c.id}')">✏️ عدّل العميل (العملة، المنصات، التارجت…)</button><button class="btn sm" onclick="go('client','${c.id}')">افتح الداشبورد</button><span class="spacer"></span><span class="tiny muted">الحالة:</span> <span class="seg-pick">${[["active","شغال"],["paused","متوقف"]].map(([k, l]) => `<label><input type="radio" name="cst_${c.id}" ${(c.status === "paused" ? "paused" : "active") === k ? "checked" : ""} onchange="setClientStatus('${c.id}','${k}')"><span>${l}</span></label>`).join("")}</span></div>
        ${billingLine(c)}
        ${c.type === "leads" ? leadSheetEditor(c) : ""}
        ${clientTeamCard(c)}
      </div>` : ""}
    </div>`; }).join("");
  return h;
}
function settingsAccount(){
  return `<div class="card" style="max-width:520px">
    <div class="row" style="margin-bottom:6px">${avatar(me.id, 44)}<div><b>${esc(me.name || "")}</b><div class="tiny muted" dir="ltr">${esc(me.email || "")}</div></div></div>
    <label class="f">اسمك</label><input class="inp" id="acName" value="${esc(me.name||"")}">
    <label class="f">باسورد جديد (اختياري)</label><input class="inp" id="acPass" type="password" autocomplete="new-password" placeholder="8 حروف على الأقل">
    <div class="actions"><button class="btn danger sm" onclick="signOut()">تسجيل خروج</button><span class="spacer"></span><button class="btn primary" onclick="saveAccount()">حفظ</button></div></div>`;
}


/* ================= Client page: side views (Total / each person / files / tasks) ================= */
function clientViews(c, see, mp){
  const R = [], O = [];
  if (isAdmin()) {
    R.push({ k:"total", l:"Total", sub:"العميل كله" });
    for (const sl of teamSlices(c)) R.push({ k:sl.id, l: sl.self ? "انت" : String(sl.name).split(" ")[0], sub: sl.platforms.join("، "), sl, av:sl.id });
  } else {
    if (mp.length) R.push({ k:"me", l:"نتايجي", sub: mp.join("، "), sl:{ id:me.id, name:me.name || "انت", platforms:mp, self:true }, av:me.id });
    if (see) R.push({ k:"total", l:"Total", sub:"العميل كله" });
  }
  if (canFiles(c.id)) O.push({ k:"files", l:"Files", sub:"لينكات وملفات العميل" });
  if (can("visa")) O.push({ k:"visa", l:"Visa", sub: isAdmin() ? "بيانات الكروت · ليك انت بس" : "كروت العميل · قراية بس" });
  if (isAdmin()) O.push({ k:"access", l:"Access", sub:"إيميلات وباسووردات · ليك انت بس" });
  O.push({ k:"notes", l:"Notes", sub: isAdmin() ? "التأخيرات والمشاكل بالتاريخ" : "ملاحظاتك على العميل" });
  O.push({ k:"deliv", l:"Deliveries", sub: isAdmin() ? "التسليمات اللي اتعملت" : "تسليماتك على العميل" });
  O.push({ k:"tasks", l:"Tasks", sub: isAdmin() ? "كل مهام العميل" : "تاسكاتك على العميل" });
  const P = [];
  if (canPlan(c.id)) { P.push({ k:"strat", l:"Strategy", sub:"المنافسين · السوشيال · الأكونتات · Avatar · الكلمات" }); P.push({ k:"mplan", l:"Media plan", sub:"الميزانية والحملات" }); P.push({ k:"camps", l:"Campaigns", sub:"Search · PMax" }); }
  return { R, O, P };
}
function sliceMetric(c, sl, ym){
  if (!M[c.id]) return "";
  const x = agg(sl ? sliceRows(monthRows(c.id, ym), sl) : adRows(monthRows(c.id, ym)));
  if (c.type === "store" && !sl) { const a = agg(monthRows(c.id, ym)); return a.sl ? `ROAS ${fmt2(a.roas)}` : ""; }
  const res = c.type === "store" ? x.po : x.conv; return res ? `${c.type === "store" ? "CPP" : "CPA"} ${fmt2(x.s/res)}` : "";
}
function clientBody(c, ym, see, mp){
  const { R, O, P } = clientViews(c, see, mp), all = [...R, ...P, ...O];
  ui.cv = ui.cv || {};
  let k = ui.cv[c.id]; if (!all.some(v => v.k === k)) k = (R[0] || O[0]).k;
  const v = all.find(x => x.k === k);
  const item = x => `<button class="${x.k === k ? "on" : ""}" onclick="ui.cv=ui.cv||{};ui.cv['${c.id}']='${x.k}';ui.selDay=null;saveUi();render()">
      ${x.av ? avatar(x.av, 22) : `<span class="cv-ic">${x.k === "total" ? "Σ" : x.k === "files" ? "⌗" : x.k === "deliv" ? "↗" : x.k === "mplan" ? "▤" : x.k === "camps" ? "◎" : x.k === "strat" ? "◈" : x.k === "notes" ? "✎" : x.k === "visa" ? "▭" : x.k === "access" ? "⚿" : "✓"}</span>`}
      <span class="cv-t"><b>${esc(x.l)}</b><span>${esc(x.sub)}</span></span>
      ${R.includes(x) ? `<span class="cv-m">${sliceMetric(c, x.sl, ym)}</span>` : ""}</button>`;
  const nav = `<nav class="cnav">${R.length ? `<div class="cnav-l">Results</div>${R.map(item).join("")}` : ""}${P.length ? `<div class="cnav-l">Plan</div>${P.map(item).join("")}` : ""}<div class="cnav-l">Client</div>${O.map(item).join("")}</nav>`;
  return `<div class="cvw">${nav}<div class="cvbody">${clientPanel(c, ym, v, see, mp)}</div></div>`;
}
function pickDay(v){ if (!v) return; ui.month = v.slice(0,7); ui.selDay = v; saveUi(); render(); const c = clientById(ui.clientId); if (c) { const v2 = (ui.cv || {})[c.id]; openDay(c.id, v, v2 && v2 !== "total" ? 1 : 0); } }
function monthNav(c, ym){ return `<div class="row" style="margin:0 0 12px"><label class="daypick-btn" title="اختار يوم">📅 ${ui.selDay && ui.selDay.startsWith(ym) ? fmtDate(fromKey(ui.selDay)) : "اختار يوم"}<input type="date" value="${ui.selDay || ""}" max="${todayK()}" onclick="try{this.showPicker()}catch(e){}" onchange="pickDay(this.value)"></label><div class="monthnav"><button class="btn sm" onclick="ui.month=ymAdd(ui.month,1);ui.selDay=null;saveUi();render()" aria-label="الشهر اللي بعده">›</button><div class="m">${monthLabel(ym)}</div><button class="btn sm" onclick="ui.month=ymAdd(ui.month,-1);ui.selDay=null;saveUi();render()" aria-label="الشهر اللي قبله">‹</button></div><span class="spacer"></span><button class="btn xs" onclick="loadMetrics('${c.id}',true)">↻ تحديث</button></div>`; }
function sliceAdvice(c, sl){
  if (!M[c.id] || sl.platforms.length < 2) return "";
  const t = todayK(), r7 = sliceRows(M[c.id].filter(r => r.d >= addDaysK(t,-7) && r.d <= addDaysK(t,-1)), sl), ry = sliceRows(M[c.id].filter(r => r.d === addDaysK(t,-1)), sl);
  return adviceBox(c, [{ label:"امبارح", adv: platformAdvice(c, ry, "امبارح") }, { label:"آخر 7 أيام", adv: platformAdvice(c, r7, "آخر 7 أيام") }]);
}
function clientPanel(c, ym, v, see, mp){
  const head = (t, sub, av) => `<div class="cv-head">${av ? avatar(av, 30) : ""}<div><h2>${t}</h2>${sub ? `<div class="ph-sub">${sub}</div>` : ""}</div></div>`;
  if (v.k === "files") return head("Files", "لينكات درايف وملفات العميل، وأي حد على العميل يقدر يضيف ويعدّل") + filesBlock(c).replace(/^<div class="section-title">[\s\S]*?<\/div>/, "");
  if (v.k === "strat") return strategyView(c);
  if (v.k === "mplan") return mediaPlanView(c);
  if (v.k === "camps") return campaignsView(c);
  if (v.k === "notes") return clientNotesView(c);
  if (v.k === "visa") return can("visa") ? visaView(c) : "";
  if (v.k === "access") return isAdmin() ? accessView(c) : "";
  if (v.k === "deliv") return head("Deliveries", "كل اللي اتسلّم على العميل ده: اللينكات والملفات، مين سلّمها وإمتى") + delivBlock(c);
  if (v.k === "tasks") {
    const ct = isAdmin() ? tasks.filter(t => t.clientId === c.id) : tasks.filter(t => t.clientId === c.id && t.assigneeId === me.id);
    let h = head("Tasks", isAdmin() ? `${ct.length} مهمة على العميل ده` : "التاسكات المسنودة عليك") + (isAdmin() ? `<div class="row" style="margin-bottom:10px"><span class="spacer"></span><button class="btn sm primary" onclick="openTask(null,{clientId:'${c.id}'})">+ مهمة</button></div>` : "");
    h += `<div class="card">${ct.map(t => `<div class="task"><div class="t"><div class="title">${esc(t.title)} ${t.paused ? `<span class="chip grey">متوقفة</span>` : ""}</div><div class="meta">${isAdmin() ? (t.assigneeId && t.assigneeId !== me.id ? `${avatar(t.assigneeId, 16)} ${esc(personName(t.assigneeId))} · ` : "انت · ") : ""}${esc(repeatText(t))}${t.needsReview ? " · محتاجة مراجعة" : ""}</div></div>${isAdmin() ? `<button class="btn ghost sm" onclick="openTask('${t.id}')">تعديل</button>` : ""}</div>`).join("") || `<div class="small muted">مفيش مهام.</div>`}</div>`;
    if (c.notes && isAdmin()) h += `<div class="section-title"><h3>ملاحظات</h3></div><div class="card small" style="white-space:pre-wrap">${esc(c.notes)}</div>`;
    return h;
  }
  if (!M[c.id]) return monthNav(c, ym) + `<div class="card empty">بيحمّل الأرقام…</div>`;
  const rows = monthRows(c.id, ym), prev = monthRows(c.id, ymAdd(ym,-1));
  if (!ui.selDay || !ui.selDay.startsWith(ym)) { const dd = rows.map(r => r.d).sort(); ui.selDay = dd.length ? dd[dd.length-1] : null; }
  const isCurMonth = ym === ymOf(addDaysK(todayK(), -1));
  if (v.k === "total") {
    let h = head("Total", `نتايج العميل كلها: كل المنصات${c.type === "store" ? " والمبيعات" : ""}`);
    if (isAdmin()) h += clientAlerts(c).map(x => `<div class="alert">⚠️ ${x}</div>`).join("");
    h += monthNav(c, ym);
    if (isCurMonth) h += weekAdvice(c);
    const a = agg(rows);
    let full = c.type === "store" ? storeDash2(c, ym, rows, a, agg(prev)) : leadsDash2(c, ym, rows, agg(adRows(rows)), agg(adRows(prev)));
    if (!isAdmin()) full = full.replace(/<button class="btn xs ghost" style="padding:0 4px" onclick="openSalesTarget\([^)]*\)">[^<]*<\/button>/g, "");
    return h + full;
  }
  const sl = v.sl;
  let h = head(esc(sl.self ? (isAdmin() ? "نتايجك انت" : "نتايجي") : sl.name), `${sl.platforms.map(esc).join("، ")} بس${c.type === "store" && (isAdmin() || !see) ? " · المبيعات والـ ROAS في Total" : ""}`, sl.id);
  h += monthNav(c, ym);
  if (!sliceRows(rows, sl).length) return h + `<div class="card small muted">لسه مفيش أرقام لـ ${sl.platforms.map(esc).join(" و ")} في ${monthLabel(ym)}.${(isAdmin() || mp.length) ? ` سجّلها من زرار "سجّل أرقام" فوق.` : ""}</div>`;
  if (!isAdmin() && see) h += clientOverview(c, ym, rows, prev);
  if (isCurMonth) h += alertsHtml(sliceAlerts(c, sl)) + sliceAdvice(c, sl);
  if (isAdmin() && !sl.self) { const pend = sliceRows(rows, sl).filter(r => r.reviewed === false).length, byD = new Set(sliceRows(rows, sl).filter(r => r.by === sl.id).map(r => r.d)).size;
    h += `<div class="small muted" style="margin:-4px 0 10px">${byD ? `سجّل ${daysAr(byD)} في ${monthLabel(ym)}` : "لسه ماسجّلش أرقام الشهر ده"}${pend ? ` · <span style="color:var(--warn)">فيه أرقام مستنية مراجعتك</span>` : ""}</div>`; }
  return h + personDash(c, ym, rows, prev, sl, { noShare: !isAdmin() && !see });
}

const _metricDefs0 = metricDefs;
metricDefs = function(c, ad, rows){ const d = _metricDefs0(c, ad, rows); if (window.__slice && c.type === "store") { delete d.roas; delete d.sl; } return d; };

const _deltaHtml0 = deltaHtml;
deltaHtml = function(cur, prev, goodUp){ if (cur == null || prev == null || !prev) return ""; return _deltaHtml0(cur, prev, goodUp); };

const daysAr = n => n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${n} أيام` : `${n} يوم`;


/* ================= Deliveries archive per client ================= */
let DELIV = {};
async function loadDeliv(cid){
  const ids = tasks.filter(t => t.clientId === cid).map(t => t.id);
  if (!ids.length) { DELIV[cid] = []; return render(); }
  try { DELIV[cid] = await q(sb.from("task_status").select("*").in("task_id", ids).in("state", ["approved","submitted","returned"]).order("updated_at", { ascending:false }), "deliv"); }
  catch(e){ DELIV[cid] = []; }
  render();
}
function delivBlock(c){
  if (!(c.id in DELIV)) { DELIV[c.id] = null; loadDeliv(c.id); }
  const L = DELIV[c.id];
  if (L === null) return `<div class="card empty">بيحمّل…</div>`;
  const rows = L.filter(s => s.link || s.file_path || s.note);
  if (!rows.length) return `<div class="card small muted">لسه مفيش تسليمات على العميل ده. لما حد يسلّم تاسك هتلاقيه هنا، ولما تعتمده بيفضل محفوظ.</div>`;
  const ui2 = ui.dv = ui.dv || "all", f = ui2 === "all" ? rows : rows.filter(s => s.state === ui2);
  const cnt = st => rows.filter(s => s.state === st).length;
  const tag = st => st === "approved" ? `<span class="chip ok">اتعتمد</span>` : st === "submitted" ? `<span class="chip amb">مستني مراجعة</span>` : `<span class="chip warn">اترجع للتعديل</span>`;
  let h = `<div class="seg" style="margin-bottom:12px">${[["all",`الكل (${rows.length})`],["approved",`اتعتمد (${cnt("approved")})`],["submitted",`مستني (${cnt("submitted")})`],["returned",`اترجع (${cnt("returned")})`]].map(([k,l]) => `<button class="${ui2===k?"on":""}" onclick="ui.dv='${k}';render()">${l}</button>`).join("")}</div>`;
  h += `<div class="card" style="padding:4px 16px">${f.map(s => { const t = tasks.find(x => x.id === s.task_id) || {};
    return `<div class="dlv">
      <div class="row" style="gap:8px">${avatar(s.by_user, 24)}<b>${esc(t.title || "تاسك")}</b>${tag(s.state)}<span class="spacer"></span><span class="tiny muted">${esc(personName(s.by_user))} · ${fmtDate(fromKey(String(s.day).slice(0,10)))}</span></div>
      ${s.note ? `<div class="small" style="margin:6px 0 0;white-space:pre-wrap">${esc(s.note)}</div>` : ""}
      ${s.review_note && s.state === "returned" ? `<div class="small" style="margin-top:6px;color:var(--warn)">تعليقك: ${esc(s.review_note)}</div>` : ""}
      <div class="row" style="margin-top:8px;gap:8px">${s.link ? `<a class="btn xs" href="${esc(normUrl(s.link))}" target="_blank" rel="noopener">🔗 افتح اللينك</a><span class="tiny muted dlv-url" dir="ltr">${esc(s.link)}</span>` : ""}${s.file_path ? `<button class="btn xs" onclick="openFile('${esc(s.file_path)}')">📎 ${esc(s.file_name || "الملف")}</button>` : ""}
      ${isAdmin() && s.state === "submitted" ? `<span class="spacer"></span><button class="btn xs primary" onclick="approve('${s.task_id}','${String(s.day).slice(0,10)}')">✓ اعتمد</button>` : ""}</div>
    </div>`; }).join("") || `<div class="small muted" style="padding:12px 0">مفيش حاجة هنا.</div>`}</div>`;
  return h;
}


/* ================= My Tasks (team members) ================= */
function myTaskCard(t, dk, extra){
  const st = stOf(t, dk), state = st ? st.state : null, c = t.clientId ? clientById(t.clientId) : null;
  const closed = state === "done" || state === "approved";
  let action = "";
  if (t.kind === "metrics" && c && !closed) action = `<button class="btn sm primary" onclick="openEntry('${c.id}','${addDaysK(dk,-1)}','${t.id}','${dk}')">✍️ سجّل الأرقام</button>`;
  else if (t.needsReview && !closed && state !== "submitted") action = `<button class="btn sm primary" onclick="openSubmit('${t.id}','${dk}')">${state === "returned" ? "↩︎ سلّم تاني" : "سلّم ↑"}</button>`;
  else if (!t.needsReview) action = `<button class="btn sm ${closed ? "" : "primary"}" onclick="toggleDone('${t.id}','${dk}')">${closed ? "↺ رجّعها" : "✓ خلصت"}</button>`;
  if (can("today") && !isAdmin() && t.createdBy === me.id) action += `<button class="btn sm ghost" onclick="openSelfTask('${t.id}')">تعديل</button>`;
  const tag = state === "submitted" ? `<span class="chip amb">مستني مراجعة زياد</span>` : state === "approved" ? `<span class="chip ok">اتعتمد ✓</span>` : state === "done" ? `<span class="chip ok">خلصت ✓</span>` : state === "returned" ? `<span class="chip warn">اترجعتلك</span>` : "";
  return `<div class="mt${closed ? " done" : ""}${state === "returned" ? " ret" : ""}">
    <div class="mt-main">
      <div class="mt-top">${c ? `<span class="mt-client"><span class="cdot ${c.type}"></span>${esc(c.name)}</span>` : `<span class="mt-client">عام</span>`}${extra ? `<span class="tiny muted">${extra}</span>` : ""}${tag}</div>
      <div class="mt-title">${esc(t.title)}</div>
      ${t.brief ? `<div class="mt-brief">${briefHtml(t.brief)}</div>` : ""}
      ${state === "returned" && st.review_note ? `<div class="mt-note">↩︎ تعليق زياد: ${esc(st.review_note)}</div>` : ""}
      ${(t.time || t.note) ? `<div class="tiny muted" style="margin-top:4px">${[t.time, t.note].filter(Boolean).map(esc).join(" · ")}</div>` : ""}
    </div>
    <div class="mt-act">${action}</div></div>`;
}
function viewMyTasks(){
  const tk = todayK(), dk = ui.date, VT = visibleTasks();
  const due = VT.filter(t => isDueOn(t, dk));
  const overdue = dk === tk ? overdueOnce(tk).filter(t => VT.includes(t)) : [];
  const returned = VT.filter(t => Object.values(ST).some(s => s.task_id === t.id && s.state === "returned"));
  const stateIn = t => stateOf(t, dk);
  const todo = due.filter(t => !isDone(t.id, dk) && stateIn(t) !== "returned" && !returned.includes(t));
  const waiting = due.filter(t => stateIn(t) === "submitted");
  const done = due.filter(t => stateIn(t) === "done" || stateIn(t) === "approved");
  const doneN = due.filter(t => isDone(t.id, dk)).length, pct = due.length ? Math.round(doneN / due.length * 100) : 0;
  const rel = dk === tk ? "النهارده" : dk === addDaysK(tk,1) ? "بكرة" : dk === addDaysK(tk,-1) ? "امبارح" : "";
  let h = pageHead("My Tasks", `أهلاً ${esc(String(me.name || "").split(" ")[0])} 👋`, can("today") ? `<button class="btn primary sm" onclick="openSelfTask()">+ سجّل تاسك عملته</button>` : "");
  h += `<div class="mt-bar">
    <div class="daynav"><button class="btn xs" onclick="ui.date=addDaysK(ui.date,1);render()" aria-label="اليوم اللي بعده">›</button><b>${rel ? rel + " · " : ""}${fmtDate(fromKey(dk))}</b><button class="btn xs" onclick="ui.date=addDaysK(ui.date,-1);render()" aria-label="اليوم اللي قبله">‹</button>${dk !== tk ? `<button class="btn xs ghost" onclick="ui.date=todayK();render()">النهارده</button>` : ""}</div>
    <span class="spacer"></span>
    ${due.length ? `<span class="st-prog"><b class="num">${doneN}</b><span class="muted">/${due.length}</span> خلصت<span class="st-bar"><i style="width:${pct}%"></i></span></span>` : ""}</div>`;
  const sec = (title, list, opt) => list.length ? `<div class="mt-sec"><div class="mt-h">${title} <span class="muted num">${list.length}</span></div>${list.map(t => myTaskCard(t, opt && opt.day ? opt.day(t) : dk, opt && opt.extra ? opt.extra(t) : "")).join("")}</div>` : "";
  h += sec("↩︎ اترجعتلك للتعديل", returned, { day: t => returnedDay(t) });
  h += sec("⚠️ متأخرة", overdue.filter(t => !returned.includes(t)), { day: t => t.date, extra: t => `كانت يوم ${fmtDate(fromKey(t.date))}` });
  h += sec(dk === tk ? "المطلوب النهارده" : "المطلوب في اليوم ده", todo);
  if (!todo.length && !returned.length && !overdue.length) h += `<div class="mt-empty">${due.length ? "خلّصت كل اللي عليك في اليوم ده 🎉" : "مفيش تاسكات عليك في اليوم ده"}</div>`;
  h += sec("مستني مراجعة زياد", waiting);
  h += sec("خلصت", done);
  // upcoming 7 days
  if (dk === tk) {
    const up = [];
    for (let i = 1; i <= 7; i++) { const d2 = addDaysK(tk, i); for (const t of VT) if (isDueOn(t, d2) && t.repeat !== "daily") up.push({ t, d2 }); }
    if (up.length) h += `<div class="mt-sec"><div class="mt-h">الجاي في الأسبوع ده <span class="muted num">${up.length}</span></div><div class="card" style="padding:4px 14px">${up.slice(0, 12).map(({ t, d2 }) => { const c = clientById(t.clientId); return `<div class="up-row"><span class="up-d">${d2 === addDaysK(tk,1) ? "بكرة" : fmtDate(fromKey(d2)).replace(/^\S+\s/, "")}</span><span class="up-t">${esc(t.title)}</span>${c ? `<span class="mt-client"><span class="cdot ${c.type}"></span>${esc(c.name)}</span>` : ""}</div>`; }).join("")}</div></div>`;
  }
  return h;
}


/* ================= Bidi: keep Latin/numbers readable inside Arabic ================= */
// "CPP 75 ر.س" as one readable unit: [unit][number][currency], each isolated
function money(unit, v, cu, dec){
  const n = dec === 0 ? fmt(v) : fmt2(v);
  return `<bdi class="money" dir="rtl">${unit ? `<bdi class="mu">${unit}</bdi> ` : ""}<bdi><b class="num">${n}</b></bdi> <bdi class="mc">${cu}</bdi></bdi>`;
}
const LATIN_RUN = /[A-Za-z0-9$€£][A-Za-z0-9.,%×:+\-\/_@#&$€£]*(?:[  ]+(?:[&+\-–|·][  ]+)?[A-Za-z0-9$€£][A-Za-z0-9.,%×:+\-\/_@#&$€£]*)*/g;
const BIDI_SKIP = new Set(["SCRIPT","STYLE","TEXTAREA","INPUT","SELECT","OPTION","BDI","SVG","CODE","PRE"]);
function isolateLatin(root){
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode(n){
    if (!/[A-Za-z0-9]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
    for (let p = n.parentNode; p && p !== root; p = p.parentNode) { if (BIDI_SKIP.has(p.nodeName.toUpperCase()) || (p.classList && (p.classList.contains("pb") || p.classList.contains("nob")))) return NodeFilter.FILTER_REJECT; if (p.getAttribute && p.getAttribute("dir") === "ltr") return NodeFilter.FILTER_REJECT; }
    return NodeFilter.FILTER_ACCEPT; } });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; LATIN_RUN.lastIndex = 0; if (!LATIN_RUN.test(t)) continue; LATIN_RUN.lastIndex = 0;
    // whole text node is Latin -> isolate the parent element instead of splitting
    const frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = LATIN_RUN.exec(t))) { if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index))); const b = document.createElement("bdi"); b.dir = "ltr"; b.textContent = m[0]; frag.appendChild(b); last = m.index + m[0].length; }
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    n.parentNode.replaceChild(frag, n);
  }
}
const _render0 = render;
render = function(){ _render0(); try { isolateLatin(document.getElementById("view")); isolateLatin(document.getElementById("tabs")); } catch(e){} };
const _openModal0 = openModal;
openModal = function(html, wide){ _openModal0(html, wide); try { isolateLatin(document.getElementById("modal")); } catch(e){} };


/* ================= Lead sheet block on leads dashboards ================= */
function leadSheetBlock(c, ls){
  if (!c.leadSheet) return "";
  const meta = c.lead_meta || {}, cu = cur(c);
  const sync = meta.last_sync ? `آخر قراية للشيت: ${fmtDate(new Date(meta.last_sync))} ${new Date(meta.last_sync).toLocaleTimeString("ar-EG", { hour:"numeric", minute:"2-digit" })}` : "الشيت لسه ماتقراش";
  let h = `<div class="section-title"><h3>من شيت الليدز</h3><span class="tiny muted">${sync}${meta.partial ? " · قراية تجريبية لحد ما السكريبت يشتغل" : ""}</span><span class="spacer"></span><a class="btn xs" href="${esc(normUrl(c.leadSheet.url))}" target="_blank" rel="noopener">افتح الشيت ↗</a></div>`;
  if (!ls) return h + `<div class="card empty">بيحمّل…</div>`;
  if (ls.empty) return h + `<div class="card small muted">مفيش ليدز في الشيت في الشهر ده.</div>`;
  const ym = ls.rows[0].d.slice(0,7), M0 = adRows(monthRows(c.id, ym)), A = agg(M0);
  const n = ls.n, b = ls.b, rate = n ? b / n * 100 : 0;
  h += `<div class="stats">
    <div class="stat"><div class="l">ليدز في الشيت</div><div class="n">${fmt(n)}</div>${A.conv ? `<div class="d muted">المنصات قالت ${fmt(A.conv)} تحويل</div>` : ""}</div>
    <div class="stat"><div class="l">حجوزات (من حالة الاتصال)</div><div class="n">${fmt(b)}</div><div class="d muted">${fmt(rate,1)}% من الليدز</div></div>
    <div class="stat"><div class="l">تكلفة الليد الحقيقية</div><div class="n">${A.s && n ? `${fmt2(A.s / n)} <span class="small muted">${cu}</span>` : "—"}</div><div class="d muted">الصرف ÷ ليدز الشيت</div></div>
    <div class="stat"><div class="l">تكلفة الحجز</div><div class="n">${A.s && b ? `${fmt2(A.s / b)} <span class="small muted">${cu}</span>` : "—"}</div><div class="d muted">الصرف ÷ الحجوزات</div></div></div>`;
  const grp = (key, list) => { const m = new Map(); for (const r of ls.rows) { const k = r[key] || "—"; const x = m.get(k) || { k, n:0, b:0 }; x.n += r.leads; x.b += r.booked; m.set(k, x); } return [...m.values()].sort((a2, b2) => b2.n - a2.n); };
  const spendOf = (key, k) => agg(M0.filter(r => (key === "p" ? r.p : r.dep) === k)).s;
  const table = (key, title) => { const G = grp(key); if (G.length < 1) return "";
    return `<div class="small muted" style="margin:14px 0 6px">${title}</div><div class="tscroll"><table class="t"><thead><tr><th>${key === "p" ? "المنصة" : "القسم"}</th><th>ليدز الشيت</th><th>حجوزات</th><th>نسبة الحجز</th><th>الصرف</th><th>تكلفة الليد</th><th>تكلفة الحجز</th></tr></thead><tbody>${G.map(x => { const sp = x.k === "—" ? 0 : spendOf(key, x.k);
      return `<tr><td>${key === "p" && x.k !== "—" ? pname(x.k) : esc(x.k === "—" ? "مش معروف" : x.k)}</td><td>${fmt(x.n)}</td><td>${fmt(x.b)}</td><td>${x.n ? fmt(x.b / x.n * 100, 1) + "%" : "—"}</td><td>${sp ? fmt(sp) : "—"}</td><td>${sp && x.n ? fmt2(sp / x.n) : "—"}</td><td>${sp && x.b ? fmt2(sp / x.b) : "—"}</td></tr>`; }).join("")}</tbody></table></div>`; };
  h += `<div class="card">${table("p", "حسب المنصة")}${table("dep", "حسب القسم")}<div class="tiny muted" style="margin-top:10px">الحجز = أي ليد مكتوب في حالة الاتصال بتاعته «حجز». الصرف من الأرقام المتسجلة في السيستم.</div></div>`;
  return h;
}


/* ================= Lead sheet settings + sync status ================= */
const BACKUP_SHEET = "https://docs.google.com/spreadsheets/d/14RWLxzTDLvRGDl-I94iph64yBl2OS39N74M8LVYzaf8/edit";
function leadSheetEditor(c){
  const ls = c.lead_sheet || {}, meta = c.lead_meta || {}, over = ls.tabs || {}, P = plats(c).map(p => p.name), D = c.depts || [];
  const tabs = meta.tabs || [];
  let h = `<div class="lsh"><div class="row" style="margin-bottom:6px"><h4 style="margin:0">شيت الليدز</h4><span class="tiny muted">السيستم بيقراه كل ساعة ويحسب الليدز والحجوزات لكل يوم</span></div>
    <div class="row" style="gap:8px"><input class="inp" id="lsUrl_${c.id}" dir="ltr" style="flex:1;min-width:240px" value="${esc(ls.url || "")}" placeholder="https://docs.google.com/spreadsheets/d/..."><button class="btn sm primary" onclick="saveLeadUrl('${c.id}')">حفظ اللينك</button>${ls.url ? `<a class="btn sm" href="${esc(normUrl(ls.url))}" target="_blank" rel="noopener">افتح ↗</a>` : ""}</div>`;
  if (!ls.url) return h + `</div>`;
  if (!tabs.length) return h + `<div class="small muted" style="margin-top:8px">لسه ماتقراش. هيتقري أول ما السكريبت يشتغل (شوف Backup & Sheets).</div></div>`;
  h += `<div class="small muted" style="margin:12px 0 6px">التابات اللي في الشيت: السيستم بيخمّن المنصة والقسم من اسم التاب واسم الكامبين. لو غلط عدّله هنا، وهيتطبق في القراية الجاية.</div>
    <div class="tscroll"><table class="t lsh-t"><thead><tr><th>التاب</th><th>المنصة</th><th>القسم</th><th>ليدز</th><th>حجوزات</th><th>اتجاهله</th></tr></thead><tbody>${tabs.map(t => { const o = over[t.name] || {}, n = jsq(t.name);
      return `<tr class="${o.skip ? "off" : ""}"><td><b>${esc(t.name)}</b></td>
        <td><select class="inp sm" onchange="saveLeadTab('${c.id}','${n}','p',this.value)"><option value="">تلقائي${t.p && !o.p ? ` (${esc(t.p)})` : ""}</option>${P.map(p => `<option ${o.p === p ? "selected" : ""}>${esc(p)}</option>`).join("")}</select></td>
        <td><select class="inp sm" onchange="saveLeadTab('${c.id}','${n}','dep',this.value)"><option value="">تلقائي (من الكامبين)</option>${D.map(d => `<option ${o.dep === d ? "selected" : ""}>${esc(d)}</option>`).join("")}</select></td>
        <td class="num">${fmt(t.leads || 0)}</td><td class="num">${fmt(t.booked || 0)}</td>
        <td><input type="checkbox" ${o.skip ? "checked" : ""} onchange="saveLeadTab('${c.id}','${n}','skip',this.checked)"></td></tr>`; }).join("")}</tbody></table></div></div>`;
  return h;
}
async function saveLeadUrl(cid){
  const c = clientById(cid), url = $("#lsUrl_" + cid).value.trim();
  if (url && !/docs\.google\.com\/spreadsheets\/d\//.test(url)) return toast("ده مش لينك جوجل شيت");
  const ls = Object.assign({}, c.lead_sheet || {}, { url, tabs: (c.lead_sheet && c.lead_sheet.tabs) || {} });
  try { await q(sb.from("clients").update({ lead_sheet: url ? ls : null }).eq("id", cid), "lsurl"); c.lead_sheet = url ? ls : null; c.leadSheet = url ? ls : null; toast("اتحفظ ✓ — هيتقري في خلال ساعة"); render(); }
  catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function saveLeadTab(cid, tab, field, val){
  const c = clientById(cid), ls = JSON.parse(JSON.stringify(c.lead_sheet || {})); ls.tabs = ls.tabs || {};
  const o = ls.tabs[tab] = ls.tabs[tab] || {}; if (val === "" || val === false) delete o[field]; else o[field] = val;
  if (!Object.keys(o).length) delete ls.tabs[tab];
  try { await q(sb.from("clients").update({ lead_sheet: ls }).eq("id", cid), "lstab"); c.lead_sheet = ls; c.leadSheet = ls; toast("اتحفظ ✓ — هيتطبق في القراية الجاية"); render(); }
  catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
function settingsSync(){
  const L = clients.filter(c => c.type === "leads");
  return `<div class="card" style="margin-bottom:14px"><div class="row"><h2 style="font-size:17px">النسخة الاحتياطية</h2><span class="spacer"></span><a class="btn sm primary" href="${BACKUP_SHEET}" target="_blank" rel="noopener">افتح الشيت ↗</a></div>
      <p class="small muted" style="margin:8px 0 0">كل الأرقام اللي بتتسجل في السيستم بتنزل كل ساعة في شيت «Zyad System — Backup» على الدرايف بتاعك: تاب «الأرقام» فيه كل رقم، وتاب «ملخص يومي» فيه توتال كل عميل في كل يوم، وتاب «حالة المزامنة» فيه آخر مرة اتحدّث.</p></div>
    <div class="card"><h2 style="font-size:17px;margin-bottom:8px">شيتات الليدز</h2>
      ${L.map(c => { const m = c.lead_meta || {}; return `<div class="trow"><span class="cdot leads"></span><div style="flex:1"><b>${esc(c.name)}</b><div class="tiny muted">${c.leadSheet ? (m.last_sync ? `آخر قراية: ${fmtDate(new Date(m.last_sync))} · ${(m.tabs||[]).length} تاب · ${fmt((m.tabs||[]).reduce((a,t) => a + (t.leads||0), 0))} ليد${m.partial ? " (تجريبي)" : ""}` : "لسه ماتقراش") : "مفيش شيت ليدز متحدد"}</div></div><button class="btn sm" onclick="ui.stab='clients';ui.sClient='${c.id}';render()">${c.leadSheet ? "التابات والإعدادات" : "حط لينك الشيت"}</button></div>`; }).join("") || `<div class="small muted">مفيش عملاء ليدز.</div>`}
    </div>`;
}


/* ================= Calendar v2: every cell shows all key numbers ================= */
function calendar(c, ym, rows){
  const store = c.type === "store", slice = !!window.__slice;
  const defs = metricDefs(c, adRows(rows), rows);
  const mainK = store ? (slice ? "cpp" : "roas") : "cpl", D = defs[mainK] || defs[Object.keys(defs)[0]];
  const days = daysOfMonth(ym), tk = todayK(), cu = cur(c);
  const off = (fromKey(days[0]).getDay() + 1) % 7;
  const mname = MONTHS[+ym.slice(5)-1];
  const K = v => v >= 10000 ? fmt(v/1000, 1) + "K" : fmt(v);
  const line = (l, v, main) => `<div class="cl${main ? " mn" : ""}"><span>${l}</span><b class="num">${v}</b></div>`;
  let h = `<div class="section-title"><h3>الشهر يوم بيوم</h3><span class="tiny muted">دوس على أي يوم تشوف تفاصيله</span></div>
  <div class="tiny muted" style="margin:-4px 0 10px">لون المربع على ${store ? (slice ? "الـ CPP" : "الـ ROAS") : "تكلفة التحويل"}: ${D.lg}</div>
  <div class="cal calh">${["سبت","أحد","اثنين","تلات","أربع","خميس","جمعة"].map(x => `<div>${x}</div>`).join("")}</div>
  <div class="cal cal2">${"<div></div>".repeat(off)}`;
  for (const d of days) {
    const dr = rows.filter(r => r.d === d), x = agg(store ? dr : adRows(dr)); if (!store) x.bk = agg(dr.filter(r => r.p === "_bk")).bk;
    const dn = `${fromKey(d).getDate()} ${mname}`, sel = ui.selDay === d ? " sel" : "";
    if (d > tk) { h += `<div class="cd fut"><span class="dn">${dn}</span></div>`; continue; }
    if (!dr.length) { h += `<div class="cd e${sel}" onclick="openDay('${c.id}','${d}',${slice ? 1 : 0})"><span class="dn">${dn}</span><span class="ml">لسه ماتسجلش</span><span class="mv">+ سجّل</span></div>`; continue; }
    let body;
    if (store && slice) body = line("الصرف", fmt(x.s)) + line("أوردرات", fmt(x.po)) + line("CPP", x.po ? fmt2(x.s / x.po) : "—", true);
    else if (store) body = line("الصرف", fmt(x.s)) + line("المبيعات", x.sl ? K(x.sl) : "—") + line("ROAS", x.sl && x.s ? fmt2(x.roas) : "—", true) + line("أوردرات", fmt(x.o)) + line("CPP", x.cpp != null ? fmt2(x.cpp) : "—");
    else body = line("الصرف", fmt(x.s)) + line("تحويلات", fmt(x.conv)) + line("CPA", x.conv ? fmt2(x.cpl) : x.s ? "مفيش" : "—", true) + (x.bk ? line("حجوزات", fmt(x.bk)) : "");
    h += `<div class="cd c2 ${D.cls(x)}${sel}" onclick="openDay('${c.id}','${d}',${slice ? 1 : 0})"><span class="dn">${dn}</span><div class="cls">${body}</div></div>`;
  }
  h += `</div><div class="tiny muted" style="margin-top:6px">الأرقام بالـ ${cu}.</div>`;
  if (slice) window.__calSlicePl = (window.__slicePl || []).slice();
  return h;
}
function openDay(cid, d, isSlice){
  const c = clientById(cid); if (!c || !M[cid]) return;
  ui.selDay = d;
  let dr = M[cid].filter(r => r.d === d);
  const pl = isSlice ? (window.__calSlicePl || []) : null;
  if (pl) dr = adRows(dr).filter(r => pl.includes(r.p));
  window.__slice = !!pl; window.__noOwner = !!pl;
  let html; try { html = dayDetail(c, d, dr); } finally { window.__slice = false; window.__noOwner = false; }
  openModal(`<div class="row" style="margin-bottom:-6px"><span class="spacer"></span><button class="btn ghost sm" onclick="closeModal()" aria-label="اقفل">✕</button></div>` + html.replace('<div class="det">', '<div class="det inmodal">'), true);
  document.querySelectorAll(".cd.sel").forEach(e => e.classList.remove("sel"));
}

/* ================= Alerts for one person's platforms ================= */
function sliceAlerts(c, sl){
  const out = []; if (!M[c.id]) return out;
  const t = todayK(), y = addDaysK(t,-1), f3 = addDaysK(t,-3), store = c.type === "store", tg = c.targets || {};
  const all = sliceRows(M[c.id], sl), r3 = all.filter(r => r.d >= f3 && r.d <= y), ym = ymOf(y), mon = all.filter(r => r.d.startsWith(ym));
  const res = x => store ? x.po : x.conv, unit = store ? "CPP" : "تكلفة التحويل", T = store ? tg.maxCpp : tg.cpl;
  const missing = sl.platforms.filter(p => !all.some(r => r.d === y && r.p === p));
  if (missing.length && all.length) out.push({ lv:"warn", t:`مسجلتش أرقام امبارح (${fmtShort(y)}) لـ ${missing.map(esc).join(" و ")}` });
  for (const p of sl.platforms) {
    const a = agg(r3.filter(r => r.p === p)), m = agg(mon.filter(r => r.p === p)), rn = res(a), rm = res(m);
    if (a.s > 0 && !rn) out.push({ lv:"bad", t:`<b>${esc(p)}</b> صرفت ${money("", a.s, cur(c), 0)} آخر 3 أيام من غير ولا ${store ? "أوردر" : "تحويل"}` });
    else if (rn && rm) { const c3 = a.s / rn, cm = m.s / rm;
      if (T && c3 > T) out.push({ lv:"bad", t:`<b>${esc(p)}</b>: ${unit} آخر 3 أيام ${money("", c3, cur(c))} فوق التارجت (${fmt2(T)})` });
      else if (c3 > cm * 1.3) out.push({ lv:"warn", t:`<b>${esc(p)}</b>: ${unit} آخر 3 أيام ${money("", c3, cur(c))}، أغلى من متوسط الشهر (${fmt2(cm)}) بـ ${fmt((c3/cm - 1) * 100)}%` });
      else if (c3 < cm * 0.8) out.push({ lv:"good", t:`<b>${esc(p)}</b>: ${unit} آخر 3 أيام ${money("", c3, cur(c))}، أرخص من متوسط الشهر (${fmt2(cm)}) بـ ${fmt((1 - c3/cm) * 100)}% 👌` }); }
  }
  return out;
}
function alertsHtml(list){ return list.map(a => `<div class="alert lv-${a.lv}">${a.lv === "good" ? "✓" : "⚠️"} ${a.t}</div>`).join(""); }

/* ================= Member account: logout only ================= */
const _settingsAccount0 = settingsAccount;
const photoRow = () => `<div class="row" style="gap:14px;margin-bottom:14px"><button class="photo-btn" onclick="pickMyPhoto()" title="غيّر الصورة">${avatar(me.id, 72)}<span>📷</span></button><div><b style="font-size:16px">${esc(me.name || "")}</b><div class="tiny muted">${esc(isAdmin() ? "Admin" : (me.job || ""))}</div><div class="row" style="gap:6px;margin-top:8px"><button class="btn xs" onclick="pickMyPhoto()">${me.avatar_url ? "غيّر الصورة" : "+ حط صورة"}</button>${me.avatar_url ? `<button class="btn xs ghost" onclick="removeMyPhoto()">شيلها</button>` : ""}</div></div></div>`;
settingsAccount = function(){
  if (isAdmin()) return _settingsAccount0().replace(/<div class="row" style="margin-bottom:6px">[\s\S]*?<\/div><\/div><\/div>/, "").replace('<div class="card" style="max-width:520px">', '<div class="card" style="max-width:520px">' + photoRow());
  return `<div class="card" style="max-width:520px">${photoRow()}<div class="row"><span class="spacer"></span><button class="btn danger sm" onclick="signOut()">تسجيل خروج</button></div>
    <p class="small muted" style="margin:12px 0 0">لو محتاج تغيّر الباسورد أو الاسم، كلّم زياد.</p></div>`;
};


/* ================= Photos & logos ================= */
const _avatar0 = avatar;
avatar = function(pid, size){
  const p = profileById(pid);
  if (p && p.avatar_url) { const z = size || 26; return `<img class="av avimg" src="${esc(p.avatar_url)}" alt="${esc(p.name || "")}" title="${esc(p.name || p.email || "")}" style="width:${z}px;height:${z}px" loading="lazy">`; }
  return _avatar0(pid, size);
};
function clientLogo(c, size, editable){
  const z = size || 32, ed = editable ? ` onclick="event.stopPropagation();pickClientLogo('${c.id}')" title="غيّر اللوجو" style="width:${z}px;height:${z}px;cursor:pointer"` : ` style="width:${z}px;height:${z}px"`;
  if (c.logo_url) return `<span class="clogo"${ed}><img src="${esc(c.logo_url)}" alt="${esc(c.name)}" loading="lazy"></span>`;
  const ch = String(c.name || "?").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 1) || "?";
  return `<span class="clogo ph ${c.type}"${ed}>${editable && z >= 36 ? `<span class="clogo-add">+ لوجو</span>` : esc(ch)}</span>`;
}
function pickImage(cb){ const i = document.createElement("input"); i.type = "file"; i.accept = "image/png,image/jpeg,image/webp"; i.onchange = () => { const f = i.files && i.files[0]; if (f) cb(f); }; i.click(); }
function pickClientLogo(cid){ pickImage(f => openCropper(f, { kind:"logo", title:"لوجو العميل", onDone: (blob, small) => uploadImage(blob, `clients/${cid}`, "png", url => saveLogo(cid, url, small)) })); }
function pickMyPhoto(){ pickImage(f => openCropper(f, { kind:"avatar", title:"صورتك", onDone: blob => uploadImage(blob, `users/${me.id}`, "jpg", url => saveMyPhoto(url)) })); }
async function uploadImage(blob, folder, ext, done){
  const path = `${folder}/${Date.now()}.${ext}`;
  toast("بيرفع الصورة…");
  const { error } = await sb.storage.from("avatars").upload(path, blob, { contentType: ext === "png" ? "image/png" : "image/jpeg", upsert: false, cacheControl: "31536000" });
  if (error) return toast("ماترفعتش: " + error.message);
  const { data } = sb.storage.from("avatars").getPublicUrl(path);
  done(data.publicUrl);
}
async function saveLogo(cid, url, small){ try { await q(sb.from("clients").update({ logo_url: url, logo_data: small || null }).eq("id", cid), "logo"); const c = clientById(cid); if (c) c.logo_url = url; closeModal(); toast("اتحفظ اللوجو ✓"); render(); } catch(e){ toast("ماتحفظش: " + (e.message || e)); } }
async function saveMyPhoto(url){ try { await q(sb.from("profiles").update({ avatar_url: url }).eq("id", me.id), "photo"); me.avatar_url = url; const p = profileById(me.id); if (p) p.avatar_url = url; closeModal(); toast("اتحفظت الصورة ✓"); render(); } catch(e){ toast("ماتحفظتش: " + (e.message || e)); } }
async function removeLogo(cid){ try { await q(sb.from("clients").update({ logo_url: null, logo_data: null }).eq("id", cid), "logo"); const c = clientById(cid); if (c) c.logo_url = null; render(); toast("اتشال"); } catch(e){ toast("ماتشالش"); } }
async function removeMyPhoto(){ try { await q(sb.from("profiles").update({ avatar_url: null }).eq("id", me.id), "photo"); me.avatar_url = null; const p = profileById(me.id); if (p) p.avatar_url = null; render(); toast("اتشالت"); } catch(e){ toast("ماتشالتش"); } }

/* cropper: drag to move, slider/wheel to zoom; logos can show the whole image with a background */
let CR = null;
function openCropper(file, opt){
  if (file.size > 15 * 1024 * 1024) return toast("الصورة كبيرة أوي");
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const V = 280, logo = opt.kind === "logo";
    const cover = Math.max(V / img.width, V / img.height), contain = Math.min(V / img.width, V / img.height);
    CR = { img, opt, V, logo, min: logo ? contain * 0.6 : cover, max: cover * 4, s: logo ? contain * 0.9 : cover, x: 0, y: 0, bg: logo ? "#ffffff" : null };
    openModal(`<h2>${esc(opt.title)}</h2><p class="small muted" style="margin:4px 0 12px">اسحب الصورة عشان تحرّكها، وكبّر أو صغّر من الشريط.${logo ? " اللوجو بيبان كامل جوه المربع." : ""}</p>
      <div class="crop-wrap"><canvas id="crCv" width="${V * 2}" height="${V * 2}" class="crop-cv ${logo ? "sq" : "circ"}" style="width:${V}px;height:${V}px"></canvas></div>
      <div class="row" style="margin-top:12px;gap:10px"><span class="tiny muted">صغّر</span><input type="range" id="crZoom" min="0" max="1000" value="${Math.round((CR.s - CR.min) / (CR.max - CR.min) * 1000)}" style="flex:1" oninput="crZoom(this.value)"><span class="tiny muted">كبّر</span></div>
      ${logo ? `<div class="row" style="margin-top:10px;gap:6px"><span class="tiny muted">الخلفية:</span>${[["#ffffff","أبيض"],["#0e1418","غامق"],["transparent","شفافة"]].map(([v,l]) => `<button class="btn xs crbg" data-bg="${v}" onclick="crBg('${v}')">${l}</button>`).join("")}<span class="spacer"></span><button class="btn xs" onclick="crFit()">اللوجو كامل</button></div>` : ""}
      <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="crSave()">احفظ</button></div>`);
    const cv = $("#crCv"); let drag = null;
    cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, ox: CR.x, oy: CR.y }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (!drag) return; CR.x = drag.ox + (e.clientX - drag.x); CR.y = drag.oy + (e.clientY - drag.y); crClamp(); crDraw(); });
    cv.addEventListener("pointerup", () => drag = null);
    cv.addEventListener("wheel", e => { e.preventDefault(); const r = $("#crZoom"); r.value = Math.max(0, Math.min(1000, +r.value - e.deltaY)); crZoom(r.value); }, { passive:false });
    crDraw(); crMarkBg();
  };
  img.onerror = () => toast("مقدرش يفتح الصورة");
  img.src = url;
}
function crZoom(v){ CR.s = CR.min + (CR.max - CR.min) * (+v / 1000); crClamp(); crDraw(); }
function crBg(v){ CR.bg = v; crDraw(); crMarkBg(); }
function crMarkBg(){ document.querySelectorAll(".crbg").forEach(b => b.classList.toggle("primary", b.dataset.bg === CR.bg)); }
function crFit(){ CR.s = Math.min(CR.V / CR.img.width, CR.V / CR.img.height) * 0.9; CR.x = 0; CR.y = 0; const r = $("#crZoom"); if (r) r.value = Math.round((CR.s - CR.min) / (CR.max - CR.min) * 1000); crDraw(); }
function crClamp(){
  const w = CR.img.width * CR.s, h = CR.img.height * CR.s, V = CR.V;
  if (!CR.logo) { const mx = Math.max(0, (w - V) / 2), my = Math.max(0, (h - V) / 2); CR.x = Math.max(-mx, Math.min(mx, CR.x)); CR.y = Math.max(-my, Math.min(my, CR.y)); }
  else { const mx = Math.abs(w - V) / 2 + V * 0.3, my = Math.abs(h - V) / 2 + V * 0.3; CR.x = Math.max(-mx, Math.min(mx, CR.x)); CR.y = Math.max(-my, Math.min(my, CR.y)); }
}
function crPaint(ctx, size){
  const k = size / CR.V; ctx.clearRect(0, 0, size, size);
  if (CR.bg && CR.bg !== "transparent") { ctx.fillStyle = CR.bg; ctx.fillRect(0, 0, size, size); }
  const w = CR.img.width * CR.s * k, h = CR.img.height * CR.s * k;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(CR.img, (size - w) / 2 + CR.x * k, (size - h) / 2 + CR.y * k, w, h);
}
function crDraw(){ const cv = $("#crCv"); if (!cv) return; const ctx = cv.getContext("2d"); crPaint(ctx, cv.width);
  if (CR.bg === "transparent") { cv.style.backgroundImage = "repeating-conic-gradient(#ddd 0 25%, #fff 0 50%)"; cv.style.backgroundSize = "16px 16px"; } else cv.style.backgroundImage = ""; }
function crSave(){
  const out = document.createElement("canvas"), size = CR.logo ? 512 : 400; out.width = out.height = size;
  crPaint(out.getContext("2d"), size);
  let small = null; if (CR.logo) { const sm = document.createElement("canvas"); sm.width = sm.height = 256; crPaint(sm.getContext("2d"), 256); small = sm.toDataURL("image/png"); }
  out.toBlob(b => { if (!b) return toast("ماتحفظتش"); CR.opt.onDone(b, small); }, CR.logo ? "image/png" : "image/jpeg", 0.9);
}


/* ================= Finance (admin only) ================= */
let FIN = null, FINload = null;
const CUR_AR = { SAR:"ر.س", EGP:"ج.م", USD:"$" }, CUR_NAME = { SAR:"ريال", EGP:"جنيه", USD:"دولار" };
const SCHED = { start:"مقدم أول الشهر", end:"آخر الشهر", half:"نص أول الشهر ونص آخره" };
const PART = { full:"دفعة كاملة", first:"النص الأول", second:"النص التاني" };
async function loadFinance(force){
  if (!isAdmin()) return; if (FINload && !force) return FINload;
  FINload = (async () => { try { const [b, p, st] = await Promise.all([q(sb.from("client_billing").select("*"), "billing"), q(sb.from("payments").select("*").order("ym"), "payments"), q(sb.from("app_settings").select("*").eq("k", "fx"), "fx").catch(() => [])]);
    FIN = { billing: Object.fromEntries(b.map(x => [x.client_id, x])), pay: p, fx: (st[0] && st[0].v) || {} }; } catch(e){ FIN = { billing:{}, pay:[], err: e.message }; } render(); })();
  return FINload;
}
const lastDayOf = ym => daysOfMonth(ym).length;
const dueKey = (ym, day) => `${ym}-${String(Math.min(day || lastDayOf(ym), lastDayOf(ym))).padStart(2,"0")}`;
function expectedParts(b, ym){
  if (!b || !b.active || ym < b.active_from || !(+b.fee > 0)) return [];
  const f = +b.fee, end = b.end_day || 0;
  if (b.schedule === "half") return [{ part:"first", amount: Math.round(f / 2 * 100) / 100, due: dueKey(ym, b.start_day) }, { part:"second", amount: Math.round(f / 2 * 100) / 100, due: dueKey(ym, end) }];
  return [{ part:"full", amount: f, due: b.schedule === "end" ? dueKey(ym, end) : dueKey(ym, b.start_day) }];
}
function monthParts(c, ym){
  const b = FIN.billing[c.id], exp = expectedParts(b, ym), stored = FIN.pay.filter(p => p.client_id === c.id && p.ym === ym);
  const out = exp.map(e => { const s2 = stored.find(p => p.part === e.part); return { cid:c.id, ym, part:e.part, amount: s2 ? +s2.amount : e.amount, currency: s2 ? s2.currency : b.currency, due: (s2 && s2.due_date) || e.due, paid: !!(s2 && s2.paid), paid_date: s2 && s2.paid_date, skipped: !!(s2 && s2.skipped), note: s2 && s2.note }; });
  for (const s2 of stored) if (!out.some(o => o.part === s2.part)) out.push({ cid:c.id, ym, part:s2.part, amount:+s2.amount, currency:s2.currency, due:s2.due_date, paid:s2.paid, paid_date:s2.paid_date, skipped:s2.skipped, note:s2.note });
  return out.sort((a, b2) => ["full","first","second"].indexOf(a.part) - ["full","first","second"].indexOf(b2.part));
}
function partStatus(p){
  const tk = todayK();
  if (p.skipped) return { k:"skip", t:"مش هيتحصل", cls:"grey" };
  if (p.paid) { const late = p.paid_date && p.due && p.paid_date > p.due ? daysBetween(p.due, p.paid_date) : 0;
    return { k:"paid", t: late ? `اتحصل متأخر ${daysAr(late)}` : "اتحصل في ميعاده", cls: late ? "amb" : "ok", late }; }
  if (p.due && p.due < tk) return { k:"late", t:`متأخر ${daysAr(daysBetween(p.due, tk))}`, cls:"bad" };
  if (p.due && p.due === tk) return { k:"due", t:"مستحق النهارده", cls:"amb" };
  return { k:"soon", t: p.due ? `مستحق ${fmtShort(p.due)}` : "مستحق", cls:"grey" };
}
const curAmt = (v, c3) => money("", v, CUR_AR[c3] || c3, (+v % 1) ? undefined : 0);
function sumByCur(list){ const o = {}; for (const p of list) o[p.currency] = (o[p.currency] || 0) + (+p.amount || 0); return o; }
const curList = o => Object.keys(o).length ? Object.entries(o).map(([k, v]) => curAmt(v, k)).join(" · ") : "—";

function viewFinance(){
  if (!FIN) { loadFinance(); return pageHead("Finance", "التحصيل من العملاء") + `<div class="card empty">بيحمّل…</div>`; }
  const ym = ui.finM || ymOf(todayK());
  const live = clients.filter(c => !c.is_test), withB = live.filter(c => FIN.billing[c.id] && FIN.billing[c.id].active), noB = live.filter(c => !FIN.billing[c.id]);
  const all = withB.flatMap(c => monthParts(c, ym)), real = all.filter(p => !p.skipped);
  const exp = sumByCur(real), got = sumByCur(real.filter(p => p.paid)), left = sumByCur(real.filter(p => !p.paid)), late = real.filter(p => partStatus(p).k === "late");
  let h = pageHead("Finance", "مين دفع، ومين لسه، وليك كام", `<button class="btn sm" onclick="copyFinanceSummary('${ym}')">📋 انسخ ملخص الشهر</button>`);
  h += `<div class="row" style="margin-bottom:14px"><div class="monthnav"><button class="btn sm" onclick="ui.finM=ymAdd('${ym}',1);saveUi();render()" aria-label="الشهر اللي بعده">›</button><div class="m">${monthLabel(ym)}</div><button class="btn sm" onclick="ui.finM=ymAdd('${ym}',-1);saveUi();render()" aria-label="الشهر اللي قبله">‹</button></div>${ym !== ymOf(todayK()) ? `<button class="btn xs ghost" onclick="ui.finM=null;saveUi();render()">الشهر ده</button>` : ""}</div>`;
  h += finSummary(real, late);
  h += `<div class="section-title"><h3>العملاء</h3><span class="tiny muted">الأخضر دفع، والأحمر متأخر، والرمادي لسه ميعاده ماجاش</span></div>`;
  h += withB.length ? `<div class="fin-list">${withB.map(c => finClientRow(c, ym)).join("")}</div>` : `<div class="card small muted">لسه مفيش عميل متحدد له تحصيل. اختار عميل من تحت وحدد المبلغ ونظام الدفع.</div>`;
  const paused = live.filter(c => FIN.billing[c.id] && !FIN.billing[c.id].active);
  if (noB.length || paused.length) h += `<div class="section-title"><h3>عملاء مالهمش تحصيل شغال</h3></div><div class="card" style="padding:4px 16px">${[...noB, ...paused].map(c => `<div class="trow">${clientLogo(c, 26)}<b style="flex:1">${esc(c.name)}</b>${FIN.billing[c.id] ? `<span class="chip grey">متوقف</span>` : ""}<button class="btn xs primary" onclick="openBilling('${c.id}')">${FIN.billing[c.id] ? "عدّل" : "+ حدد التحصيل"}</button></div>`).join("")}</div>`;
  h += finYear(ym.slice(0,4), withB);
  return h;
}
function finPart(p){
  const st = partStatus(p), args = `'${p.cid}','${p.ym}','${p.part}'`;
  return `<div class="fin-p st-${st.k}">
    <div class="fin-p-top"><span class="tiny muted">${PART[p.part]}</span><span class="chip ${st.cls}">${st.t}</span></div>
    <div class="fin-amt">${curAmt(p.amount, p.currency)}</div>
    <div class="tiny muted">${p.due ? `ميعاده ${fmtDate(fromKey(p.due))}` : ""}${p.paid && p.paid_date ? ` · اتحصل ${fmtShort(p.paid_date)}` : ""}${p.note ? ` · ${esc(p.note)}` : ""}</div>
    <div class="row" style="gap:6px;margin-top:8px">${p.skipped ? `<button class="btn xs" onclick="setSkip(${args},false)">رجّعها</button>` : p.paid ? `<button class="btn xs ghost" onclick="unpay(${args})">↺ مااتحصلش</button>` : `<button class="btn xs primary" onclick="openPay(${args})">✓ اتحصل</button>`}<button class="btn xs ghost" onclick="openPartEdit(${args})">تعديل</button></div></div>`;
}
function finYear(y, withB){
  const rows = [];
  for (let m = 1; m <= 12; m++) { const ym = `${y}-${String(m).padStart(2,"0")}`; if (ym > ymOf(todayK())) break;
    const real = withB.flatMap(c => monthParts(c, ym)).filter(p => !p.skipped); if (!real.length) continue;
    rows.push(`<tr><td>${monthLabel(ym)}</td><td>${curList(sumByCur(real))}</td><td>${curList(sumByCur(real.filter(p => p.paid)))}</td><td>${real.some(p => !p.paid) ? curList(sumByCur(real.filter(p => !p.paid))) : "✓"}</td></tr>`); }
  if (!rows.length) return "";
  return `<div class="section-title"><h3>السنة دي (${y})</h3></div><div class="tscroll"><table class="t"><thead><tr><th>الشهر</th><th>المفروض</th><th>اتحصل</th><th>فاضل</th></tr></thead><tbody>${rows.reverse().join("")}</tbody></table></div>`;
}
async function upsertPay(cid, ym, part, patch){
  const p = monthParts(clientById(cid), ym).find(x => x.part === part) || { amount:0, currency:"SAR", due:null };
  const row = Object.assign({ client_id:cid, ym, part, amount:p.amount, currency:p.currency, due_date:p.due, paid:p.paid || false, paid_date:p.paid_date || null, skipped:p.skipped || false, note:p.note || null, updated_at:new Date().toISOString() }, patch);
  try { await q(sb.from("payments").upsert(row, { onConflict:"client_id,ym,part" }), "pay"); const i = FIN.pay.findIndex(x => x.client_id === cid && x.ym === ym && x.part === part); if (i >= 0) FIN.pay[i] = Object.assign(FIN.pay[i], row); else FIN.pay.push(row); closeModal(); render(); return true; }
  catch(e){ toast("ماتحفظش: " + (e.message || e)); return false; }
}
function openPay(cid, ym, part){
  const c = clientById(cid), p = monthParts(c, ym).find(x => x.part === part);
  openModal(`<h2>اتحصل من ${esc(c.name)}</h2><p class="small muted" style="margin:4px 0 0">${PART[part]} · ${monthLabel(ym)}</p>
    <div class="two"><div><label class="f">المبلغ اللي وصل</label><input class="inp" id="pyAmt" type="number" step="0.01" value="${p.amount}"></div>
      <div><label class="f">العملة</label><select class="inp" id="pyCur">${Object.keys(CUR_AR).map(k => `<option value="${k}" ${p.currency === k ? "selected" : ""}>${CUR_NAME[k]} (${CUR_AR[k]})</option>`).join("")}</select></div></div>
    <label class="f">وصل يوم</label><input class="inp" id="pyDate" type="date" value="${todayK()}" max="${todayK()}">
    <label class="f">ملاحظة (اختياري)</label><input class="inp" id="pyNote" placeholder="مثلاً: تحويل بنكي، فودافون كاش" value="${esc(p.note || "")}">
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="doPay('${cid}','${ym}','${part}')">✓ اتحصل</button></div>`);
}
async function doPay(cid, ym, part){ const amt = parseFloat($("#pyAmt").value); if (!(amt >= 0)) return toast("اكتب المبلغ");
  if (await upsertPay(cid, ym, part, { paid:true, amount:amt, currency:$("#pyCur").value, paid_date:$("#pyDate").value || todayK(), note:$("#pyNote").value.trim() || null, skipped:false })) toast("اتسجل ✓"); }
async function unpay(cid, ym, part){ if (await upsertPay(cid, ym, part, { paid:false, paid_date:null })) toast("اترجعت لمستني"); }
async function setSkip(cid, ym, part, v){ if (await upsertPay(cid, ym, part, { skipped:v, paid:false, paid_date:null })) toast(v ? "اتعلمت إنها مش هتتحصل" : "رجعت"); }
function openPartEdit(cid, ym, part){
  const c = clientById(cid), p = monthParts(c, ym).find(x => x.part === part);
  openModal(`<h2>${PART[part]} · ${esc(c.name)} · ${monthLabel(ym)}</h2><p class="small muted" style="margin:4px 0 0">التعديل هنا للشهر ده بس، زي خصم أو تأجيل ميعاد.</p>
    <div class="two"><div><label class="f">المبلغ</label><input class="inp" id="peAmt" type="number" step="0.01" value="${p.amount}"></div>
      <div><label class="f">العملة</label><select class="inp" id="peCur">${Object.keys(CUR_AR).map(k => `<option value="${k}" ${p.currency === k ? "selected" : ""}>${CUR_NAME[k]} (${CUR_AR[k]})</option>`).join("")}</select></div></div>
    <label class="f">الميعاد</label><input class="inp" id="peDue" type="date" value="${p.due || ""}">
    <label class="f">ملاحظة</label><input class="inp" id="peNote" value="${esc(p.note || "")}">
    <label class="check"><input type="checkbox" id="peSkip" ${p.skipped ? "checked" : ""}> مش هيتحصل الشهر ده (إجازة، العميل وقف…)</label>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="doPartEdit('${cid}','${ym}','${part}')">حفظ</button></div>`);
}
async function doPartEdit(cid, ym, part){ const sk = $("#peSkip").checked;
  if (await upsertPay(cid, ym, part, { amount: parseFloat($("#peAmt").value) || 0, currency:$("#peCur").value, due_date:$("#peDue").value || null, note:$("#peNote").value.trim() || null, skipped:sk, ...(sk ? { paid:false, paid_date:null } : {}) })) toast("اتحفظ ✓"); }
function openBilling(cid){
  if (!FIN) { loadFinance().then(() => openBilling(cid)); return; }
  const c = clientById(cid), b = FIN.billing[cid] || { fee:"", currency: c.currency === "EGP" ? "EGP" : "SAR", schedule:"start", start_day:1, end_day:0, active_from: ymOf(todayK()), active:true };
  openModal(`<h2>تحصيل ${esc(c.name)}</h2>
    <div class="two"><div><label class="f">المبلغ في الشهر</label><input class="inp" id="bFee" type="number" step="0.01" value="${b.fee}" placeholder="مثلاً 5000" autofocus></div>
      <div><label class="f">العملة</label><select class="inp" id="bCur">${Object.keys(CUR_AR).map(k => `<option value="${k}" ${b.currency === k ? "selected" : ""}>${CUR_NAME[k]} (${CUR_AR[k]})</option>`).join("")}</select></div></div>
    <label class="f">بيدفع إمتى؟</label>
    <div class="sched">${Object.entries(SCHED).map(([k, l]) => `<label class="sched-o"><input type="radio" name="bSch" value="${k}" ${b.schedule === k ? "checked" : ""} onchange="schedFields()"><b>${l}</b><span class="tiny muted">${k === "start" ? "دفعة واحدة كاملة في أول الشهر" : k === "end" ? "دفعة واحدة كاملة في آخر الشهر" : "دفعتين: كل نص بيتعلّم لوحده اتحصل ولا لا"}</span></label>`).join("")}</div>
    <div class="two" id="bDays"></div>
    <div class="two"><div><label class="f">التحصيل بيبدأ من شهر</label><input class="inp" id="bFrom" type="month" value="${b.active_from}"></div><div><label class="f">ملاحظة</label><input class="inp" id="bNote" value="${esc(b.note || "")}" placeholder="مثلاً: بيحوّل على حساب البنك"></div></div>
    <label class="check"><input type="checkbox" id="bActive" ${b.active ? "checked" : ""}> التحصيل شغال (شيل العلامة لو العميل وقف)</label>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveBilling('${cid}')">حفظ</button></div>`);
  openBilling._b = b; schedFields();
}
function schedFields(){ const b = openBilling._b, sch = (document.querySelector('input[name="bSch"]:checked') || {}).value || "start";
  const sd = `<div><label class="f">${sch === "half" ? "ميعاد النص الأول (يوم كام)" : "يوم كام في الشهر"}</label><input class="inp" id="bStart" type="number" min="1" max="28" value="${b.start_day || 1}"></div>`;
  const ed = `<div><label class="f">${sch === "half" ? "ميعاد النص التاني" : "يوم كام"}</label><select class="inp" id="bEnd"><option value="0">آخر يوم في الشهر</option>${Array.from({ length:28 }, (_, i) => i + 1).map(d => `<option value="${d}" ${+b.end_day === d ? "selected" : ""}>يوم ${d}</option>`).join("")}</select></div>`;
  $("#bDays").innerHTML = sch === "start" ? sd : sch === "end" ? ed : sd + ed; }
async function saveBilling(cid){
  const fee = parseFloat($("#bFee").value); if (!(fee > 0)) return toast("اكتب المبلغ");
  const sch = (document.querySelector('input[name="bSch"]:checked') || {}).value || "start";
  const row = { client_id:cid, fee, currency:$("#bCur").value, schedule:sch, start_day: Math.max(1, Math.min(28, parseInt(($("#bStart") || {}).value) || 1)), end_day: parseInt(($("#bEnd") || {}).value) || 0, active_from: $("#bFrom").value || ymOf(todayK()), active:$("#bActive").checked, note:$("#bNote").value.trim() || null, updated_at:new Date().toISOString() };
  try { await q(sb.from("client_billing").upsert(row), "billing"); FIN.billing[cid] = row; closeModal(); render(); toast("اتحفظ ✓"); } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
function billingLine(c){
  if (!FIN) { loadFinance(); return ""; }
  const b = FIN.billing[c.id];
  return `<div class="row lsh" style="gap:10px"><b>التحصيل</b><span class="small muted" style="flex:1">${b ? `${curAmt(b.fee, b.currency)} في الشهر · ${SCHED[b.schedule]}${b.active ? "" : " · متوقف"}` : "مش متحدد"}</span><button class="btn xs" onclick="openBilling('${c.id}')">${b ? "عدّل" : "+ حدد التحصيل"}</button></div>`;
}
function copyFinanceSummary(ym){
  const live = clients.filter(c => !c.is_test && FIN.billing[c.id] && FIN.billing[c.id].active);
  const all = live.flatMap(c => monthParts(c, ym)).filter(p => !p.skipped);
  const plain = o => Object.keys(o).length ? Object.entries(o).map(([k, v]) => `${fmt(v)} ${CUR_AR[k]}`).join(" + ") : "0";
  const fx = FIN.fx || {}, rt = k => k === "EGP" ? 1 : +fx[k] || 0, okFx = all.every(p => rt(p.currency));
  const eg = list => fmt(list.reduce((a, p) => a + (+p.amount || 0) * rt(p.currency), 0));
  const lines = [`💰 تحصيل ${monthLabel(ym)}`, ``, `المفروض: ${plain(sumByCur(all))}`, `✅ اتحصل: ${plain(sumByCur(all.filter(p => p.paid)))}`, `⏳ فاضل: ${plain(sumByCur(all.filter(p => !p.paid)))}`];
  if (okFx && all.length) lines.push(``, `بالمصري: اتحصل ${eg(all.filter(p => p.paid))} ج.م من ${eg(all)} ج.م · فاضل ${eg(all.filter(p => !p.paid))} ج.م`);
  lines.push(``);
  const paidL = all.filter(p => p.paid), lateL = all.filter(p => partStatus(p).k === "late"), soonL = all.filter(p => !p.paid && partStatus(p).k !== "late");
  const nm = p => `${clientById(p.cid).name}${p.part !== "full" ? ` (${PART[p.part]})` : ""}: ${fmt(p.amount)} ${CUR_AR[p.currency]}`;
  if (lateL.length) lines.push(`🔴 متأخر:`, ...lateL.map(p => `- ${nm(p)} · ${partStatus(p).t}`), ``);
  if (soonL.length) lines.push(`🕐 لسه مستحق:`, ...soonL.map(p => `- ${nm(p)} · ميعاده ${fmtShort(p.due)}`), ``);
  if (paidL.length) lines.push(`✅ اتحصل:`, ...paidL.map(p => `- ${nm(p)}${p.paid_date ? ` · ${fmtShort(p.paid_date)}` : ""}`));
  const txt = lines.join("\n").trim();
  openModal(`<h2>ملخص تحصيل ${monthLabel(ym)}</h2><p class="small muted" style="margin:4px 0 8px">اتنسخ. تقدر تلصقه في الواتساب أو أي مكان.</p><textarea class="inp" id="crTxt" style="min-height:260px;font-size:14px" readonly>${esc(txt)}</textarea><div class="actions"><span class="spacer"></span><button class="btn" onclick="copyText(document.getElementById('crTxt').value)">📋 انسخ تاني</button><button class="btn primary" onclick="closeModal()">تمام</button></div>`);
  copyText(txt);
}

const payAr = n => n === 0 ? "ولا دفعة" : n === 1 ? "دفعة واحدة" : n === 2 ? "دفعتين" : n <= 10 ? `${n} دفعات` : `${n} دفعة`;


/* finance summary: one row per currency + total in EGP */
function finSummary(real, late){
  const curs = ["SAR","USD","EGP"].filter(k => real.some(p => p.currency === k));
  const sumK = (list, k) => list.filter(p => p.currency === k).reduce((a, p) => a + (+p.amount || 0), 0);
  const got = real.filter(p => p.paid), left = real.filter(p => !p.paid);
  let h = `<div class="fin-sum"><div class="fs-row fs-head"><span>العملة</span><span>المفروض</span><span>اتحصل</span><span>فاضل</span><span>متأخر</span></div>`;
  h += curs.map(k => { const e = sumK(real, k), g = sumK(got, k), l = sumK(left, k), lt = sumK(late, k);
    return `<div class="fs-row"><span class="fs-cur"><span class="fs-sym">${CUR_AR[k]}</span>${CUR_NAME[k]}</span><span>${curAmt(e, k)}</span><span class="ok">${g ? curAmt(g, k) : "—"}</span><span>${l ? curAmt(l, k) : "✓"}</span><span class="${lt ? "bad" : "muted"}">${lt ? curAmt(lt, k) : "مفيش"}</span></div>`; }).join("") || `<div class="fs-row"><span class="muted">مفيش دفعات في الشهر ده</span></div>`;
  const fx = FIN.fx || {}, rate = k => k === "EGP" ? 1 : +fx[k] || 0, missing = curs.filter(k => !rate(k));
  const egp = list => list.reduce((a, p) => a + (+p.amount || 0) * rate(p.currency), 0);
  h += `<div class="fs-row fs-total"><span class="fs-cur"><span class="fs-sym">ج.م</span>التوتال بالمصري</span>${missing.length ? `<span style="grid-column:2 / -1" class="small">حط سعر ${missing.map(k => CUR_NAME[k]).join(" و ")} بالجنيه تحت عشان يحسب التوتال</span>` : `<span>${curAmt(egp(real), "EGP")}</span><span class="ok">${curAmt(egp(got), "EGP")}</span><span>${curAmt(egp(left), "EGP")}</span><span class="${late.length ? "bad" : "muted"}">${late.length ? curAmt(egp(late), "EGP") : "مفيش"}</span>`}</div>`;
  h += `<div class="fs-fx"><span class="tiny muted">سعر التحويل:</span>${["SAR","USD"].map(k => `<label class="fx-in">1 ${CUR_NAME[k]} = <input class="inp" type="number" step="0.01" min="0" value="${fx[k] || ""}" placeholder="؟" onchange="saveFx('${k}', this.value)"> جنيه</label>`).join("")}${fx.updated ? `<span class="tiny muted">اتحدّث ${fmtShort(fx.updated)}</span>` : ""}</div></div>`;
  return h;
}
async function saveFx(k, v){
  const fx = Object.assign({}, FIN.fx || {}); const n = parseFloat(v); if (n > 0) fx[k] = n; else delete fx[k]; fx.updated = todayK();
  try { await q(sb.from("app_settings").upsert({ k:"fx", v:fx, updated_at:new Date().toISOString() }), "fx"); FIN.fx = fx; render(); toast("اتحفظ السعر ✓"); }
  catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}


/* one line per client: fee + status of each installment */
function clientPayState(c, ym){
  if (!FIN || !FIN.billing[c.id] || !FIN.billing[c.id].active) return null;
  const parts = monthParts(c, ym).filter(p => !p.skipped); if (!parts.length) return { k:"none", parts };
  const st = parts.map(partStatus);
  const k = st.every(x => x.k === "paid") ? "paid" : st.some(x => x.k === "late") ? "late" : st.some(x => x.k === "paid") ? "part" : st.some(x => x.k === "due") ? "due" : "soon";
  return { k, parts, st };
}
const PAY_LABEL = { paid:"دفع ✓", late:"متأخر", part:"دفع جزء", due:"مستحق النهارده", soon:"لسه ميعاده ماجاش", none:"مفيش الشهر ده" };
function finClientRow(c, ym){
  const b = FIN.billing[c.id], ps = clientPayState(c, ym) || { k:"none", parts:[] };
  const pills = ps.parts.map(p => { const st = partStatus(p), args = `'${c.id}','${ym}','${p.part}'`;
    return `<div class="fl-pill st-${st.k}">
      <div class="fl-pill-t">${p.part === "full" ? "" : `<span class="tiny">${PART[p.part]}</span>`}<b class="num">${curAmt(p.amount, p.currency)}</b></div>
      <div class="tiny">${st.k === "paid" ? `اتحصل ${fmtShort(p.paid_date || p.due)}${st.late ? ` · متأخر ${daysAr(st.late)}` : ""}` : st.t}</div>
      <div class="fl-act">${st.k === "skip" ? `<button class="btn xs" onclick="setSkip(${args},false)">رجّعها</button>` : p.paid ? `<button class="btn xs ghost" title="رجّعها مااتحصلتش" onclick="unpay(${args})">↺</button>` : `<button class="btn xs primary" onclick="openPay(${args})">✓ اتحصل</button>`}<button class="btn xs ghost" title="تعديل الشهر ده" onclick="openPartEdit(${args})">✎</button></div></div>`; }).join("");
  return `<div class="fl-row pay-${ps.k}">
    <div class="fl-client">${clientLogo(c, 34)}<div style="min-width:0"><b>${esc(c.name)}</b><div class="tiny muted">${SCHED[b.schedule]}</div></div></div>
    <div class="fl-fee"><span class="tiny muted">في الشهر</span><b class="num">${curAmt(b.fee, b.currency)}</b></div>
    <div class="fl-state"><span class="pay-badge pb-${ps.k}">${PAY_LABEL[ps.k]}</span></div>
    <div class="fl-pills">${pills || `<span class="tiny muted">${ym < b.active_from ? `التحصيل بيبدأ ${monthLabel(b.active_from)}` : "مفيش تحصيل الشهر ده"}</span>`}</div>
    <button class="btn xs ghost" title="إعداد التحصيل" onclick="openBilling('${c.id}')">⚙︎</button></div>`;
}

function clientPayBadge(c){
  if (!FIN) { loadFinance(); return ""; }
  const b = FIN.billing[c.id]; if (!b || !b.active) return "";
  const ps = clientPayState(c, ymOf(todayK())) || { k:"none" };
  return `<span class="pay-badge pb-${ps.k}" title="تحصيل الشهر ده" onclick="event.stopPropagation();go('finance')">${curAmt(b.fee, b.currency)} · ${PAY_LABEL[ps.k]}</span>`;
}


/* ================= Per-platform currencies ================= */
const CURS = ["SAR","USD","EGP","AED","KWD","QAR","EUR"];
const CUR_LABEL = { SAR:"ريال سعودي", USD:"دولار", EGP:"جنيه مصري", AED:"درهم إماراتي", KWD:"دينار كويتي", QAR:"ريال قطري", EUR:"يورو" };
function ratesBlock(){
  const need = [...new Set(F.platforms.filter(p => p.name.trim()).map(p => p.cur || F.currency))].filter(x => x !== F.currency);
  if (need.includes("USD") && !(+F.rates.USD > 0) && F.currency === "SAR") F.rates.USD = 3.75;
  if (!need.length) return `<div class="tiny muted" style="margin-top:6px">كل المنصات بتصرف بالـ ${F.currency}، فمش محتاج سعر تحويل.</div>`;
  return `<div class="rates-box"><div class="small" style="margin-bottom:6px"><b>أسعار التحويل</b> <span class="tiny muted">الصرف بيتكتب بعملة المنصة، والسيستم بيحوّله لـ ${F.currency} بالسعر ده</span></div>
    ${need.map(x => `<label class="fx-in">1 ${CUR_LABEL[x] || x} (${x}) = <input class="inp" type="number" step="0.0001" min="0" value="${F.rates[x] || ""}" placeholder="؟" oninput="F.rates['${x}']=parseFloat(this.value)||0"> ${F.currency}</label>`).join("")}</div>`;
}
function rateFor(c, cur){
  if (!cur || cur === c.currency) return 1;
  const r = (c.cur_rates || {})[cur]; if (+r > 0) return +r;
  if (cur === "USD" && +c.usd_rate > 0) return +c.usd_rate;
  return null;
}


/* ================= Media plan ================= */
const canPlan = cid => isAdmin() || ["view","edit"].includes((myMembership(cid) || {}).plan_access);
const canEditPlan = cid => isAdmin() || (myMembership(cid) || {}).plan_access === "edit";
let PLAN = {}, PLANload = {};
const planKey = (cid, ym) => cid + "|" + ym;
async function loadPlan(cid, ym, force){
  const k = planKey(cid, ym); if (PLANload[k] && !force) return PLANload[k];
  PLANload[k] = (async () => { try {
    const [items, meta] = await Promise.all([q(sb.from("plan_items").select("*").eq("client_id", cid).eq("ym", ym).order("sort").order("updated_at"), "plan"), q(sb.from("plan_meta").select("*").eq("client_id", cid).eq("ym", ym), "planm")]);
    PLAN[k] = { items, meta: meta[0] || { client_id:cid, ym, budgets:{}, notes:"", ideas:"" } };
  } catch(e){ PLAN[k] = { items:[], meta:{ client_id:cid, ym, budgets:{} }, err: e.message }; } render(); })();
  return PLANload[k];
}
const PSTATUS = { planned:["مخططة","amb"], live:["شغالة","ok"], paused:["متوقفة","grey"], done:["خلصت","grey"] };
const FUNNEL = ["Top of funnel","Middle of funnel","Bottom of funnel"];
const FUNNEL_AR = { "Top of funnel":"Top · وعي", "Middle of funnel":"Middle · اهتمام", "Bottom of funnel":"Bottom · ريتارجت" };
const OBJECTIVES = { Meta:["Sales","Website conversions","Leads","Traffic","Engagement","Awareness"], TikTok:["Website conversions","Spark ads","Smart+","Leads","Traffic","Video views"], Snapchat:["Website conversions","Leads","Traffic","Awareness"], Google:["Search","Performance Max","Shopping","Demand Gen","YouTube","Display"], X:["Website conversions","Traffic","Engagement"] };
function mediaPlanView(c){
  const ym = ui.planM || ymOf(todayK()), k = planKey(c.id, ym), edit = canEditPlan(c.id), cu = cur(c);
  const nav = `<div class="row" style="margin:0 0 14px"><div class="monthnav"><button class="btn sm" onclick="ui.planM=ymAdd('${ym}',1);saveUi();render()" aria-label="الشهر اللي بعده">›</button><div class="m">${monthLabel(ym)}</div><button class="btn sm" onclick="ui.planM=ymAdd('${ym}',-1);saveUi();render()" aria-label="الشهر اللي قبله">‹</button></div>${ym !== ymOf(todayK()) ? `<button class="btn xs ghost" onclick="ui.planM=null;saveUi();render()">الشهر ده</button>` : ""}<span class="spacer"></span><button class="btn sm" onclick="exportPlanPdf('${c.id}','${ym}')" title="PDF بهويتك فيه خريطة الحملات">⬇ PDF</button>${edit ? `<button class="btn sm primary" onclick="openPlanItem('${c.id}','${ym}')">+ حملة</button>` : ""}</div>`;
  let h = `<div class="cv-head"><div><h2>Media plan</h2><div class="ph-sub">الميزانية والحملات لكل منصة${edit ? "" : " · للعرض بس"}</div></div></div>` + nav;
  if (!(k in PLAN)) { loadPlan(c.id, ym); if (!M[c.id]) loadMetrics(c.id); return h + `<div class="card empty">بيحمّل…</div>`; }
  const P0 = PLAN[k], items = P0.items, budgets = P0.meta.budgets || {};
  const platsAll = [...new Set([...plats(c).map(p => p.name), ...items.map(i => i.platform).filter(Boolean)])];
  const used = platsAll.filter(p => items.some(i => i.platform === p) || +budgets[p] > 0);
  const spentOf = p => M[c.id] ? agg(monthRows(c.id, ym).filter(r => r.p === p)).s : 0;
  const budOf = p => +budgets[p] > 0 ? +budgets[p] : 0, dayOf = p => items.filter(i => i.platform === p).reduce((a, i) => a + dailyOf(i), 0);
  const days = daysOfMonth(ym).length, tk = todayK(), elapsed = ym < ymOf(tk) ? 1 : ym > ymOf(tk) ? 0 : (+tk.slice(8) - 1) / days;
  if (!items.length && !Object.keys(budgets).length) {
    const prev = ymAdd(ym, -1);
    return h + `<div class="mp-empty"><h3>لسه مفيش خطة لـ ${monthLabel(ym)}</h3><p class="small muted">الخطة بتتعمل في خطوتين: تحط ميزانية كل منصة، وتحت كل منصة تضيف الحملات (الهدف، والفانل، والأوديانس، والستراكشر).</p>
      ${edit ? `<div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn primary" onclick="openPlanItem('${c.id}','${ym}')">+ أضف أول حملة</button><button class="btn" onclick="copyPlan('${c.id}','${prev}','${ym}')">انسخ خطة ${monthLabel(prev)}</button></div>` : ""}</div>`;
  }
  const totB = used.reduce((a, p) => a + budOf(p), 0), totS = used.reduce((a, p) => a + spentOf(p), 0);
  h += `<div class="mp-sum"><div><span class="tiny muted">ميزانية الشهر</span><b class="num">${money("", totB, cu, 0)}</b></div><div><span class="tiny muted" title="مجموع الصرف اليومي للحملات">الصرف اليومي</span><b class="num">${money("", used.reduce((a, p) => a + dayOf(p), 0), cu, 0)}</b></div><div><span class="tiny muted">اتصرف لحد دلوقتي</span><b class="num">${money("", totS, cu, 0)}</b></div><div><span class="tiny muted">فاضل</span><b class="num">${money("", Math.max(0, totB - totS), cu, 0)}</b></div><div><span class="tiny muted">الشهر عدّى</span><b class="num">${fmt(elapsed * 100)}%</b></div></div>`;
  for (const p of used) {
    const b = budOf(p), sp = spentOf(p), pct = b ? sp / b : 0, list = items.filter(i => i.platform === p);
    const lv = !b ? "grey" : pct > 1 ? "bad" : pct > elapsed + 0.15 ? "amb" : "ok";
    const msg = !b ? "اكتب ميزانية الشهر علشان تشوف الصرف ماشي إزاي" : pct > 1 ? `عدّى الميزانية بـ ${money("", sp - b, cu, 0)}` : pct > elapsed + 0.15 ? `بيصرف أسرع من الخطة (${fmt(pct * 100)}% والشهر ${fmt(elapsed * 100)}%)` : `ماشي مع الخطة (${fmt(pct * 100)}%)`;
    h += `<div class="mp-plat"><div class="mp-ph">${badge(p)}<b>${esc(p)}</b><span class="tiny muted">${list.length ? `${list.length} ${list.length === 1 ? "حملة" : list.length === 2 ? "حملتين" : "حملات"}` : "مفيش حملات"}</span><span class="spacer"></span>
        <span class="mp-bud"><span class="tiny muted">اليوم</span> <b class="num">${dayOf(p) ? money("", dayOf(p), cu, 0) : "—"}</b> <span class="tiny muted" style="margin-inline:8px 4px">·</span>${edit ? `<button class="btn xs ghost" onclick="editPlatBudget('${c.id}','${ym}','${jsq(p)}')" title="اكتب ميزانية ${esc(p)} للشهر">` : "<span>"}<span class="tiny muted">الشهر</span> <b class="num">${b ? money("", b, cu, 0) : "—"}</b>${edit ? " ✎</button>" : "</span>"}</span></div>
      <div class="mp-bar"><i class="lv-${lv}" style="width:${Math.min(100, pct * 100)}%"></i><s style="inset-inline-start:${elapsed * 100}%" title="النهارده"></s></div>
      <div class="tiny mp-msg lv-${lv}">اتصرف ${money("", sp, cu, 0)} · ${msg}</div>
      <div class="mp-items">${list.map(i => planCard(c, i, edit)).join("")}${edit ? `<button class="mp-add" onclick="openPlanItem('${c.id}','${ym}',null,'${jsq(p)}')">+ حملة على ${esc(p)}</button>` : ""}</div></div>`;
  }
  h += `<div class="mp-notes"><div><label class="f" style="margin-top:0">ملاحظات الخطة</label><textarea class="inp" ${edit ? "" : "readonly"} placeholder="مثلاً: سناب خطة بديلة لو تيك توك ماجابش نتيجة" onchange="savePlanMeta('${c.id}','${ym}','notes',this.value)">${esc(P0.meta.notes || "")}</textarea></div>
    <div><label class="f" style="margin-top:0">أفكار</label><textarea class="inp" ${edit ? "" : "readonly"} placeholder="مثلاً: عروض الجمعة البيضاء، كارتات لعملاء الواتساب" onchange="savePlanMeta('${c.id}','${ym}','ideas',this.value)">${esc(P0.meta.ideas || "")}</textarea></div></div>`;
  return h;
}
function planCard(c, i, edit){
  const [sl, sc] = PSTATUS[i.status] || PSTATUS.planned, open = (ui.mpOpen || {})[i.id];
  const title = i.name || [i.objective, i.funnel && FUNNEL_AR[i.funnel] ? FUNNEL_AR[i.funnel].split(" · ")[0] : i.funnel].filter(Boolean).join(" · ") || "حملة";
  const chips = [i.objective, i.funnel ? (FUNNEL_AR[i.funnel] || i.funnel) : "", i.ad_format, budTxt(i, i.ym, cur(c))].filter(Boolean);
  const field = (l, v, ltr) => v ? `<div class="mp-f"><span>${l}</span><div dir="auto" style="text-align:right">${ltr && /^https?:/.test(v) ? `<a href="${esc(normUrl(v))}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v)}</div></div>` : "";
  return `<div class="mp-card${open ? " open" : ""}">
    <div class="mp-ch" onclick="ui.mpOpen=ui.mpOpen||{};ui.mpOpen['${i.id}']=!ui.mpOpen['${i.id}'];render()">
      <div style="flex:1;min-width:0"><b dir="auto" style="display:block;text-align:right">${esc(title)}</b><div class="mp-chips">${chips.map(x => `<span dir="auto">${x}</span>`).join("")}</div></div>
      ${edit ? `<select class="mp-st st-${sc}" onclick="event.stopPropagation()" onchange="setPlanStatus('${i.id}','${c.id}','${i.ym}',this.value)">${Object.entries(PSTATUS).map(([k, [l]]) => `<option value="${k}" ${i.status === k ? "selected" : ""}>${l}</option>`).join("")}</select>` : `<span class="chip ${sc}">${sl}</span>`}
      <span class="tiny muted">${open ? "▲" : "▼"}</span></div>
    ${open ? `<div class="mp-body">${field("الهدف", i.goal)}${field("الأوديانس", i.audience)}${field("الستراكشر", i.structure)}${planLinks(i).filter(l => l.url).map((l, n, a) => field(l.label || (a.length > 1 ? `لاندنج بيدج ${n + 1}` : "اللاندنج بيدج"), l.url, true)).join("")}${field("ملاحظات", i.notes)}${(i.extra || []).map(x => field(x.label || "خانة", x.value)).join("")}
      ${!(i.goal || i.audience || i.structure || planLinks(i).some(l => l.url) || i.notes || (i.extra || []).length) ? `<div class="small muted">مفيش تفاصيل لسه.</div>` : ""}
      ${edit ? `<div class="row" style="gap:6px;margin-top:10px"><button class="btn xs" onclick="openPlanItem('${c.id}','${i.ym}','${i.id}')">✏️ تعديل</button><button class="btn xs ghost" onclick="dupPlanItem('${c.id}','${i.ym}','${i.id}')">⧉ نسخة</button><span class="spacer"></span><button class="btn xs ghost" onclick="delPlanItem('${c.id}','${i.ym}','${i.id}')">🗑 مسح</button></div>` : ""}</div>` : ""}
  </div>`;
}
function openPlanItem(cid, ym, id, plat){
  const c = clientById(cid), P0 = PLAN[planKey(cid, ym)] || { items:[] }, i = id ? P0.items.find(x => x.id === id) : { platform: plat || (plats(c)[0] || {}).name || "", status:"planned" };
  const pl = [...new Set([...plats(c).map(p => p.name), i.platform].filter(Boolean))];
  const dl = (id2, list) => `<datalist id="${id2}">${list.map(x => `<option value="${esc(x)}">`).join("")}</datalist>`;
  openModal(`<h2>${id ? "تعديل حملة" : "حملة جديدة"} · ${monthLabel(ym)}</h2>
    <div class="mp-form">
      <div class="two"><div><label class="f">المنصة</label><select class="inp" id="piP" onchange="document.getElementById('piObj').setAttribute('list','obj_'+this.value)">${pl.map(p => `<option ${i.platform === p ? "selected" : ""}>${esc(p)}</option>`).join("")}</select></div>
        <div><label class="f">اسم الحملة <span class="tiny muted">(اختياري)</span></label><input class="inp" id="piName" dir="auto" value="${esc(i.name || "")}" placeholder="مثلاً: Retarget عروض الجمعة"></div></div>
      <div class="two"><div><label class="f">الهدف</label><input class="inp" id="piGoal" dir="auto" value="${esc(i.goal || "")}" placeholder="مثلاً: Sales" list="goals">${dl("goals", ["Sales","Leads","Awareness","Traffic","App installs"])}</div>
        <div><label class="f">Objective / نوع الحملة</label><input class="inp" id="piObj" dir="auto" value="${esc(i.objective || "")}" placeholder="اختار أو اكتب" list="obj_${esc(i.platform)}">${Object.entries(OBJECTIVES).map(([k, v]) => dl("obj_" + k, v)).join("")}</div></div>
      <label class="f">مكانها في الفانل</label>
      <div class="seg-pick">${FUNNEL.map(f => `<label><input type="radio" name="piF" value="${f}" ${i.funnel === f ? "checked" : ""}><span>${FUNNEL_AR[f]}</span></label>`).join("")}<label><input type="radio" name="piF" value="" ${!i.funnel ? "checked" : ""}><span>مش محدد</span></label></div>
      <div class="two"><div><label class="f">نوع الإعلان / الكرييتف</label><input class="inp" id="piFmt" dir="auto" value="${esc(i.ad_format || "")}" placeholder="مثلاً: Single ad · Video" list="fmts">${dl("fmts", ["Single ad · Video","Single ad · Image","Carousel","Collection","UGC video","Spark ads","Story"])}</div>
        <div><label class="f">الصرف اليومي <span class="tiny muted">(${esc(cur(c))}، اختياري)</span></label><input class="inp" id="piBud" type="number" min="0" step="1" value="${i.budget ?? ""}" placeholder="مثلاً 300"></div></div>
      <label class="f">الأوديانس</label><textarea class="inp" id="piAud" dir="auto" rows="4" placeholder="Ad group 1: Broad · All genders · 24-47&#10;Location: جدة، مكة، الرياض&#10;Ad group 2: Retarget">${esc(i.audience || "")}</textarea>
      <label class="f">الستراكشر</label><textarea class="inp" id="piStr" dir="auto" rows="3" placeholder="1 campaign&#10;2 ad sets: interest + broad&#10;1 ad لكل واحد">${esc(i.structure || "")}</textarea>
      <label class="f">اللاندنج بيدج</label><div id="piLinks" class="dyn">${planLinks(i).map(linkRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('piLinks', linkRow({}))">+ لاندنج بيدج تانية</button>
      <label class="f">ملاحظات</label><textarea class="inp" id="piNotes" dir="auto" rows="2" placeholder="أي حاجة تانية">${esc(i.notes || "")}</textarea>
      <div id="piExtra" class="dyn">${(i.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('piExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
      <label class="f">الحالة</label><div class="seg-pick">${Object.entries(PSTATUS).map(([k, [l]]) => `<label><input type="radio" name="piS" value="${k}" ${(i.status || "planned") === k ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="savePlanItem('${cid}','${ym}','${id || ""}')">حفظ</button></div>`, true);
}
async function savePlanItem(cid, ym, id){
  const v = sel => ($(sel) ? $(sel).value.trim() : "") || null, rv = n => (document.querySelector(`input[name="${n}"]:checked`) || {}).value || null;
  const row = { client_id:cid, ym, platform: $("#piP").value, name: v("#piName"), goal: v("#piGoal"), objective: v("#piObj"), funnel: rv("piF"), ad_format: v("#piFmt"), budget: $("#piBud").value === "" ? null : +$("#piBud").value, budget_type: "daily", audience: v("#piAud"), structure: v("#piStr"), links: dynRead("piLinks", ["label","url"]).filter(x => x.url), landing_url: (dynRead("piLinks", ["label","url"]).find(x => x.url) || {}).url || null, extra: dynRead("piExtra", ["label","value"]).filter(x => x.value || x.label), notes: v("#piNotes"), status: rv("piS") || "planned", updated_at: new Date().toISOString() };
  try {
    if (id) await q(sb.from("plan_items").update(row).eq("id", id), "planupd");
    else { row.sort = ((PLAN[planKey(cid, ym)] || { items:[] }).items.length); await q(sb.from("plan_items").insert(row), "planins"); }
    closeModal(); toast("اتحفظت ✓"); await loadPlan(cid, ym, true);
  } catch(e){ toast("ماتحفظتش: " + (e.message || e)); }
}
async function setPlanStatus(id, cid, ym, st){ try { await q(sb.from("plan_items").update({ status: st, updated_at: new Date().toISOString() }).eq("id", id), "planst"); const it = PLAN[planKey(cid, ym)].items.find(x => x.id === id); if (it) it.status = st; render(); toast("اتحفظ ✓"); } catch(e){ toast("ماتحفظش"); } }
async function dupPlanItem(cid, ym, id){ const it = PLAN[planKey(cid, ym)].items.find(x => x.id === id); if (!it) return; const { id:_, created_by, updated_at, ...rest } = it;
  try { await q(sb.from("plan_items").insert({ ...rest, name: (it.name || "حملة") + " (نسخة)", status:"planned" }), "plandup"); toast("اتعملت نسخة ✓"); await loadPlan(cid, ym, true); } catch(e){ toast("ماتعملتش"); } }
function delPlanItem(cid, ym, id){ openModal(`<h2>تمسح الحملة دي من الخطة؟</h2><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا</button><button class="btn danger" onclick="doDelPlanItem('${cid}','${ym}','${id}')">امسح</button></div>`); }
async function doDelPlanItem(cid, ym, id){ try { await q(sb.from("plan_items").delete().eq("id", id), "plandel"); closeModal(); toast("اتمسحت"); await loadPlan(cid, ym, true); } catch(e){ toast("ماتمسحتش"); } }
async function savePlanMeta(cid, ym, field, val){
  const P0 = PLAN[planKey(cid, ym)]; const meta = Object.assign({}, P0.meta, { [field]: val, updated_at: new Date().toISOString() });
  try { await q(sb.from("plan_meta").upsert({ client_id:cid, ym, budgets: meta.budgets || {}, notes: meta.notes || null, ideas: meta.ideas || null, updated_at: meta.updated_at }), "planmeta"); P0.meta = meta; toast("اتحفظ ✓"); } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
function editPlatBudget(cid, ym, p){
  const P0 = PLAN[planKey(cid, ym)], cur0 = (P0.meta.budgets || {})[p] || "", c = clientById(cid);
  openModal(`<h2>ميزانية ${esc(p)} · ${monthLabel(ym)}</h2><p class="small muted" style="margin:4px 0 0">ده توتال المنصة للشهر، مش مربوط بالصرف اليومي بتاع الحملات.</p>
    <label class="f">ميزانية الشهر (${esc(cur(c))})</label><input class="inp" id="bdM" type="number" min="0" step="1" value="${cur0}" autofocus placeholder="التوتال اللي هيتصرف على ${esc(p)} الشهر ده">
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="savePlatBudget('${cid}','${ym}','${jsq(p)}')">حفظ</button></div>`);
}
async function savePlatBudget(cid, ym, p){ const P0 = PLAN[planKey(cid, ym)], v = $("#bdM").value, b = Object.assign({}, P0.meta.budgets || {}); if (v === "" || !(+v > 0)) delete b[p]; else b[p] = +v;
  P0.meta.budgets = b; closeModal(); await savePlanMeta(cid, ym, "budgets", b); render(); }
async function copyPlan(cid, from, to){
  try { const items = await q(sb.from("plan_items").select("*").eq("client_id", cid).eq("ym", from), "plancp"); const meta = await q(sb.from("plan_meta").select("*").eq("client_id", cid).eq("ym", from), "plancpm");
    if (!items.length && !meta.length) return toast(`مفيش خطة في ${monthLabel(from)}`);
    if (items.length) await q(sb.from("plan_items").insert(items.map(({ id, created_by, updated_at, ...r }) => ({ ...r, ym: to, status: r.status === "done" ? "planned" : r.status }))), "plancpi");
    if (meta[0]) await q(sb.from("plan_meta").upsert({ client_id:cid, ym:to, budgets: meta[0].budgets || {}, notes: meta[0].notes, ideas: meta[0].ideas }), "plancpmm");
    toast(`اتنسخت خطة ${monthLabel(from)} ✓`); await loadPlan(cid, to, true);
  } catch(e){ toast("ماتنسختش: " + (e.message || e)); }
}

/* dynamic rows: add as many fields as you want, rename freely */
const planLinks = i => (i.links && i.links.length) ? i.links : [{ label:"", url: i.landing_url || "" }];
const linkRow = l => `<div class="dyn-row"><input class="inp dyn-k" data-k="label" dir="auto" value="${esc(l.label || "")}" placeholder="الاسم (مثلاً: صفحة العروض)"><input class="inp" data-k="url" dir="ltr" value="${esc(l.url || "")}" placeholder="https://"><button type="button" class="btn xs ghost" title="امسح" onclick="this.parentNode.remove()">✕</button></div>`;
const extraRow = x => `<div class="dyn-row ex"><input class="inp dyn-k" data-k="label" dir="auto" value="${esc(x.label || "")}" placeholder="اسم الخانة (مثلاً: الكوبون)"><textarea class="inp" data-k="value" dir="auto" rows="2" placeholder="اكتب هنا">${esc(x.value || "")}</textarea><button type="button" class="btn xs ghost" title="امسح الخانة" onclick="this.parentNode.remove()">✕</button></div>`;
function dynAdd(id, html, focus){ const w = document.getElementById(id); w.insertAdjacentHTML("beforeend", html); const r = w.lastElementChild; const f = r.querySelector(focus ? "[data-k=label]" : "[data-k=url]") || r.querySelector("input"); f && f.focus(); }
function dynRead(id, keys){ const w = document.getElementById(id); if (!w) return []; return [...w.children].map(r => Object.fromEntries(keys.map(k => [k, ((r.querySelector(`[data-k="${k}"]`) || {}).value || "").trim()]))); }

/* ================= Campaigns (Search + PMax) ================= */
let CPN = {}, CPload = {}, CPedit = null, CPtimer = null;
const gp = (o, p) => p.split(".").reduce((a, k) => a == null ? a : a[k], o);
function sp(o, p, v){ const ks = p.split("."); let a = o; for (let i = 0; i < ks.length - 1; i++) { const k = ks[i]; if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; a = a[k]; } a[ks[ks.length - 1]] = v; }
const TRACK_DEFAULT = ["Google tag / GA4 متركّب على الموقع","Conversion actions متعرّفة (Purchase / Lead)","Primary conversion goal متظبط صح","Enhanced conversions","Auto-tagging شغال","Final URL suffix / UTM","GA4 مربوط بـ Google Ads","Call tracking (لو فيه مكالمات)"];
const BIDDING = ["Maximize conversions","Maximize conversion value","Target CPA","Target ROAS","Maximize clicks","Manual CPC"];
const SNIP_H = ["Amenities","Brands","Courses","Degree programs","Destinations","Featured hotels","Insurance coverage","Models","Neighborhoods","Service catalog","Shows","Styles","Types"];
const newGroup = n => ({ name: "Ad group " + n, kw:"", neg:"", url:"", path1:"", path2:"", h: Array.from({ length:15 }, () => ({ t:"", pin:"" })), d: Array.from({ length:4 }, () => ({ t:"", pin:"" })), extra:[] });
const newSearch = () => ({ settings:{ budget:"", bidding:"Maximize conversions", target:"", locations:"", loc_opt:"Presence", languages:"Arabic, English", partners:false, display:false, schedule:"", start:"", end:"", url:"", extra:[] }, groups:[newGroup(1)], neg:"", sitelinks:[], callouts:[], snippets:[], phone:"", ext_extra:[], track: TRACK_DEFAULT.map(t => ({ t, done:false })), launch:"", tests:[], optim:"", extra:[] });
const CTAS = ["Automated","Shop now","Buy now","Order now","Learn more","Get quote","Sign up","Contact us","Book now","Apply now","Subscribe","Download","See more"];
const newAG = n => ({ name: "Asset group " + n, url:"", biz:"", cta:"Automated", h: Array.from({ length:15 }, () => ({ t:"" })), lh: Array.from({ length:5 }, () => ({ t:"" })), d: Array.from({ length:5 }, () => ({ t:"" })), images:"", videos:"", themes:"", signals:"", extra:[] });
const newPmax = () => ({ settings:{ budget:"", bidding:"Maximize conversion value", target:"", goal:"Purchases", locations:"", loc_opt:"Presence", languages:"Arabic, English", start:"", end:"", url:"", url_exp:false, merchant:false, extra:[] }, groups:[newAG(1)], sitelinks:[], callouts:[], snippets:[], phone:"", ext_extra:[], track: TRACK_DEFAULT.map(t => ({ t, done:false })), launch:"", tests:[], optim:"", extra:[] });
const lines = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean);

async function loadCamps(cid, force){
  if (CPload[cid] && !force) return CPload[cid];
  CPload[cid] = (async () => { try { CPN[cid] = await q(sb.from("plan_campaigns").select("*").eq("client_id", cid).order("sort").order("updated_at"), "camps"); } catch(e){ CPN[cid] = []; toast("مقدرتش أجيب الحملات: " + (e.message || e)); } render(); })();
  return CPload[cid];
}
function parseKw(txt){ return String(txt || "").split(/\n/).map(x => x.trim().replace(/^-\s*/, "")).filter(Boolean).map(x => /^\[.*\]$/.test(x) ? { t: x.slice(1, -1).trim(), m:"Exact" } : /^".*"$/.test(x) ? { t: x.slice(1, -1).trim(), m:"Phrase" } : { t: x, m:"Broad" }).filter(k => k.t); }
const filled = a => (a || []).filter(x => (x.t || "").trim());
function cpQA(c){
  const d = c.data || {}, out = [], st = d.settings || {}, bad = t => out.push({ lv:"bad", t }), warn = t => out.push({ lv:"warn", t });
  if (!+st.budget) warn("مفيش ميزانية يومية متحددة");
  if (c.kind === "pmax") pmaxQA(d, bad, warn); else
  (d.groups || []).forEach((g, i) => {
    const n = `«${g.name || "Ad group " + (i + 1)}»`, H = filled(g.h), D = filled(g.d), kw = parseKw(g.kw);
    if (!kw.length) bad(`${n} مفيهوش كلمات بحث`);
    if (H.length < 3) bad(`${n} محتاج 3 عناوين على الأقل (فيه ${H.length})`); else if (H.length < 10) warn(`${n} فيه ${H.length} عناوين بس. Google بيفضّل 10 أو أكتر عشان الـ Ad strength`);
    if (D.length < 2) bad(`${n} محتاج وصفين على الأقل (فيه ${D.length})`);
    const longH = H.filter(x => x.t.length > 30).length, longD = D.filter(x => x.t.length > 90).length;
    if (longH) bad(`${n}: ${longH} عنوان أطول من 30 حرف`);
    if (longD) bad(`${n}: ${longD} وصف أطول من 90 حرف`);
    if ((g.path1 || "").length > 15 || (g.path2 || "").length > 15) bad(`${n}: الـ Path أطول من 15 حرف`);
    const seen = {}, dup = H.filter(x => { const k = x.t.trim().toLowerCase(); if (seen[k]) return true; seen[k] = 1; }); if (dup.length) warn(`${n}: فيه عناوين متكررة`);
    if (!(g.url || st.url)) bad(`${n} مفيهوش Final URL`);
  });
  const sl = d.sitelinks || [];
  if (sl.some(x => (x.t || "").length > 25 || (x.d1 || "").length > 35 || (x.d2 || "").length > 35)) bad("فيه Sitelink أطول من المسموح (25 للنص، 35 للوصف)");
  if (sl.length < 4) warn(`الـ Sitelinks ${sl.length} بس. يفضّل 4 على الأقل`);
  const co = (d.callouts || []).filter(x => (x || "").trim());
  if (co.some(x => x.length > 25)) bad("فيه Callout أطول من 25 حرف");
  if (co.length < 4) warn(`الـ Callouts ${co.length} بس. يفضّل 4 على الأقل`);
  if ((d.snippets || []).some(s => String(s.v || "").split("\n").some(x => x.trim().length > 25))) bad("فيه قيمة في الـ Snippets أطول من 25 حرف");
  return out;
}
function pmaxQA(d, bad, warn){
  const st = d.settings || {};
  (d.groups || []).forEach((g, i) => {
    const n = `«${g.name || "Asset group " + (i + 1)}»`, H = filled(g.h), L = filled(g.lh), D = filled(g.d);
    if (H.length < 3) bad(`${n} محتاج 3 عناوين على الأقل (فيه ${H.length})`); else if (H.length < 11) warn(`${n} فيه ${H.length} عناوين. يفضّل 11 أو أكتر`);
    if (!H.some(x => x.t.length <= 15)) warn(`${n}: يفضّل عنوان واحد على الأقل 15 حرف أو أقل`);
    if (L.length < 1) bad(`${n} محتاج عنوان طويل واحد على الأقل`);
    if (D.length < 2) bad(`${n} محتاج وصفين على الأقل (فيه ${D.length})`);
    if (D.length && !D.some(x => x.t.length <= 60)) bad(`${n}: لازم وصف واحد على الأقل 60 حرف أو أقل`);
    const lH = H.filter(x => x.t.length > 30).length, lL = L.filter(x => x.t.length > 90).length, lD = D.filter(x => x.t.length > 90).length;
    if (lH) bad(`${n}: ${lH} عنوان أطول من 30 حرف`); if (lL) bad(`${n}: ${lL} عنوان طويل أطول من 90 حرف`); if (lD) bad(`${n}: ${lD} وصف أطول من 90 حرف`);
    if ((g.biz || "").length > 25) bad(`${n}: اسم البيزنس أطول من 25 حرف`);
    if (!(g.url || st.url)) bad(`${n} مفيهوش Final URL`);
    if (!lines(g.images).length) warn(`${n}: مفيش صور متسجلة`);
    if (!lines(g.themes).length) warn(`${n}: مفيش Search themes`);
    if (lines(g.themes).length > 50) bad(`${n}: الـ Search themes أكتر من 50`);
  });
}
function campaignsView(c){
  const edit = canEditPlan(c.id);
  if (!(c.id in CPN)) { loadCamps(c.id); return `<div class="cv-head"><div><h2>Campaigns</h2></div></div><div class="card empty">بيحمّل…</div>`; }
  const open = ui.cpOpen && CPN[c.id].find(x => x.id === ui.cpOpen);
  if (open) return campaignEditor(c, open, edit);
  CPedit = null;
  const list = CPN[c.id];
  let h = `<div class="cv-head"><div><h2>Campaigns</h2><div class="ph-sub">ستراكشر الحملات بالتفصيل${edit ? "" : " · للعرض بس"}</div></div>${edit ? `<div class="row" style="gap:6px"><button class="btn sm primary" onclick="newCamp('${c.id}','search')">+ حملة Search</button><button class="btn sm primary" onclick="newCamp('${c.id}','pmax')">+ Performance Max</button></div>` : ""}</div>`;
  if (!list.length) return h + `<div class="mp-empty"><h3>لسه مفيش حملات</h3><p class="small muted">كل حملة Search فيها: الإعدادات، والـ Ad groups بالكلمات والإعلانات، والـ Extensions، والتراكينج. السيستم بيعد الحروف وبيقولك لو فيه حاجة ناقصة، وفي الآخر تنزّلها ملف لـ Google Ads Editor.</p>${edit ? `<button class="btn primary" onclick="newCamp('${c.id}','search')">+ أول حملة Search</button> <button class="btn" onclick="newCamp('${c.id}','pmax')">+ أول Performance Max</button>` : ""}</div>`;
  h += `<div class="cp-list">` + list.map(x => {
    const d = x.data || {}, G = d.groups || [], kw = x.kind === "pmax" ? 0 : G.reduce((a, g) => a + parseKw(g.kw).length, 0), qa = cpQA(x), nb = qa.filter(z => z.lv === "bad").length, nw = qa.length - nb, [sl, sc] = PSTATUS[x.status] || PSTATUS.planned;
    return `<button class="cp-row" onclick="ui.cpOpen='${x.id}';ui.cpTab=ui.cpTab||'groups';render();window.scrollTo(0,0)">
      <span class="cp-kind">${x.kind === "pmax" ? "PMax" : "Search"}</span>
      <span class="cp-nm"><b dir="auto">${esc(x.name || "حملة")}</b><span class="tiny muted">${x.kind === "pmax" ? `${G.length} asset group${G.length === 1 ? "" : "s"} · ${G.reduce((a, g) => a + lines(g.themes).length, 0)} search themes` : `${G.length} ad group${G.length === 1 ? "" : "s"} · ${kw} keyword${kw === 1 ? "" : "s"}`}${+((d.settings || {}).budget) ? " · " + money("", d.settings.budget, cur(c), 0) + " يومي" : ""}</span></span>
      <span class="chip ${nb ? "warn" : nw ? "amb" : "ok"}">${nb ? `${nb} لازم تتصلّح` : nw ? `${nw} ملاحظات` : "جاهزة ✓"}</span>
      <span class="chip ${sc}">${sl}</span></button>`;
  }).join("") + `</div>`;
  return h;
}
async function newCamp(cid, kind){
  const c = clientById(cid), n = (CPN[cid] || []).filter(x => x.kind === kind).length + 1;
  try { const r = await q(sb.from("plan_campaigns").insert({ client_id:cid, kind, name: `${c.name} · ${kind === "pmax" ? "PMax" : "Search"} ${n}`, data: kind === "pmax" ? newPmax() : newSearch(), sort: (CPN[cid] || []).length }).select(), "campins");
    await loadCamps(cid, true); const row = (r && r[0]) || CPN[cid][CPN[cid].length - 1]; ui.cpOpen = row.id; ui.cpTab = "settings"; render(); toast("اتعملت ✓ ابدأ من الإعدادات");
  } catch(e){ toast("ماتعملتش: " + (e.message || e)); }
}
/* input builders: everything bound by data-p path, saves automatically */
function cpIn(p, o){ o = o || {}; const v = String(gp(CPedit.data, p) ?? ""), lim = o.lim;
  return `<div class="cpi${lim ? " lim" : ""}"><input class="inp" ${o.type ? `type="${o.type}"` : ""} dir="${o.dir || "auto"}" data-p="${p}" ${lim ? `data-lim="${lim}"` : ""} value="${esc(v)}" placeholder="${esc(o.ph || "")}" ${o.list ? `list="${o.list}"` : ""} oninput="cpSet(this)">${lim ? `<span class="cc${v.length > lim ? " over" : ""}">${v.length}/${lim}</span>` : ""}</div>`; }
function cpTa(p, o){ o = o || {}; const v = String(gp(CPedit.data, p) ?? "");
  return `<textarea class="inp" dir="${o.dir || "auto"}" rows="${o.rows || 3}" data-p="${p}" placeholder="${esc(o.ph || "")}" oninput="cpSet(this)">${esc(v)}</textarea>`; }
const cpF = (label, inner, hint) => `<div class="cpf"><label class="f">${label}</label>${inner}${hint ? `<div class="tiny muted" style="margin-top:3px">${hint}</div>` : ""}</div>`;
function cpExtra(p){ const arr = gp(CPedit.data, p) || [];
  return `${arr.map((x, i) => `<div class="dyn-row ex"><input class="inp dyn-k" dir="auto" data-p="${p}.${i}.label" value="${esc(x.label || "")}" placeholder="اسم الخانة" oninput="cpSet(this)"><textarea class="inp" dir="auto" rows="2" data-p="${p}.${i}.value" placeholder="اكتب هنا" oninput="cpSet(this)">${esc(x.value || "")}</textarea><button type="button" class="btn xs ghost" title="امسح الخانة" onclick="cpDel('${p}',${i})">✕</button></div>`).join("")}
    <button type="button" class="dyn-add" onclick="cpAdd('${p}',{label:'',value:''})">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>`; }
function cpSet(el){
  const c = CPedit; if (!c) return; const p = el.dataset.p, v = el.type === "checkbox" ? el.checked : el.value;
  if (p === "@name") c.name = v; else if (p === "@status") c.status = v; else sp(c.data, p, v);
  const lim = +el.dataset.lim, cc = el.parentNode.querySelector(".cc"); if (lim && cc) { cc.textContent = `${v.length}/${lim}`; cc.classList.toggle("over", v.length > lim); }
  cpLive(); cpQueue();
}
function cpAdd(p, tpl){ const a = gp(CPedit.data, p) || []; a.push(JSON.parse(JSON.stringify(tpl))); sp(CPedit.data, p, a); cpQueue(); render(); }
function cpDel(p, i){ const a = gp(CPedit.data, p) || []; a.splice(i, 1); cpQueue(); render(); }
function cpQueue(){ const ind = $("#cpSaved"); if (ind) { ind.textContent = "بيتحفظ…"; ind.className = "tiny muted"; } clearTimeout(CPtimer); CPtimer = setTimeout(cpFlush, 700); }
async function cpFlush(){
  clearTimeout(CPtimer); CPtimer = null; const c = CPedit; if (!c) return;
  try { c.updated_at = new Date().toISOString(); await q(sb.from("plan_campaigns").update({ name: c.name, status: c.status, data: c.data, updated_at: c.updated_at }).eq("id", c.id), "campsave"); const ind = $("#cpSaved"); if (ind) { ind.textContent = "اتحفظ ✓"; ind.className = "tiny lv-ok"; } }
  catch(e){ const ind = $("#cpSaved"); if (ind) { ind.textContent = "ماتحفظش! جرّب تاني"; ind.className = "tiny lv-bad"; } toast("ماتحفظش: " + (e.message || e)); }
}
async function cpClose(){ if (CPtimer) await cpFlush(); ui.cpOpen = null; CPedit = null; render(); window.scrollTo(0,0); }
function cpLive(){ document.querySelectorAll("[data-live]").forEach(n => { n.innerHTML = cpFrag(n.dataset.live); isolateLatin && isolateLatin(n); }); }
function cpFrag(k){
  const c = CPedit; if (!c) return ""; const d = c.data;
  if (k === "qa") { const qa = cpQA(c); return qa.length ? `<details ${qa.some(x => x.lv === "bad") ? "open" : ""}><summary><b>${qa.filter(x => x.lv === "bad").length ? `${qa.filter(x => x.lv === "bad").length} حاجة لازم تتصلّح` : "مفيش أخطاء"}</b>${qa.filter(x => x.lv === "warn").length ? ` · ${qa.filter(x => x.lv === "warn").length} ملاحظات` : ""} <span class="tiny muted">(اضغط للتفاصيل)</span></summary><ul>${qa.map(x => `<li class="lv-${x.lv}">${esc(x.t)}</li>`).join("")}</ul></details>` : `<b class="lv-ok">✓ الحملة جاهزة، مفيش أخطاء</b>`; }
  if (k.startsWith("kw:")) { const kw = parseKw(d.groups[+k.slice(3)].kw), n = m => kw.filter(x => x.m === m).length; return `${kw.length} كلمة · Exact ${n("Exact")} · Phrase ${n("Phrase")} · Broad ${n("Broad")}`; }
  if (k.startsWith("prev:")) {
    const g = d.groups[+k.slice(5)], url = g.url || d.settings.url || "", dom = (url.replace(/^https?:\/\//, "").split("/")[0] || "example.com");
    const H = filled(g.h), D = filled(g.d), pick = (arr, n) => { const out = [], used = new Set(); for (let pos = 1; pos <= n; pos++) { const p = arr.find(x => +x.pin === pos && !used.has(x)); if (p) { out.push(p); used.add(p); } else { const f = arr.find(x => !x.pin && !used.has(x)); if (f) { out.push(f); used.add(f); } } } return out.map(x => x.t); };
    const hs = pick(H, 3), ds = pick(D, 2);
    return `<div class="gad-s">Sponsored</div><div class="gad-u" dir="ltr">${esc(dom)}${g.path1 ? " › " + esc(g.path1) : ""}${g.path2 ? " › " + esc(g.path2) : ""}</div><div class="gad-h" dir="auto">${hs.length ? hs.map(esc).join(" | ") : "العنوان 1 | العنوان 2 | العنوان 3"}</div><div class="gad-d" dir="auto">${ds.length ? ds.map(esc).join(" ") : "الوصف هيظهر هنا"}</div>`;
  }
  return "";
}
function campaignEditor(c, x, edit){
  const PM = x.kind === "pmax", base = PM ? newPmax : newSearch;
  CPedit = x; const d = x.data = Object.assign(base(), x.data || {}); d.settings = Object.assign(base().settings, d.settings || {});
  if (PM) d.groups = d.groups.map((g, i) => Object.assign(newAG(i + 1), g));
  const tab = ui.cpTab || "groups", TABS = [["settings","الإعدادات"],["groups", PM ? "Asset groups" : "Ad groups"],["ext","Extensions"],["track","Tracking & launch"],["test","Testing & optimization"]];
  let h = `<div class="cp-ed">
    <div class="row" style="gap:8px;margin-bottom:10px"><button class="btn sm ghost" onclick="cpClose()">→ كل الحملات</button><span class="spacer"></span><span id="cpSaved" class="tiny muted">${edit ? "كل حاجة بتتحفظ لوحدها" : "للعرض بس"}</span>
      <button class="btn sm" onclick="cpExport('${c.id}')" title="ملف تفتحه في Google Ads Editor">⬇ Google Ads Editor</button>
      ${edit ? `<button class="btn sm ghost" onclick="cpDup('${c.id}')">⧉ نسخة</button><button class="btn sm ghost" onclick="cpAskDel('${c.id}')">🗑</button>` : ""}</div>
    <fieldset class="cp-fs" ${edit ? "" : "disabled"}>
    <div class="cp-top"><span class="cp-kind">${PM ? "PMax" : "Search"}</span><input class="inp cp-name" dir="auto" data-p="@name" value="${esc(x.name || "")}" placeholder="اسم الحملة" oninput="cpSet(this)">
      <select class="mp-st st-${(PSTATUS[x.status] || PSTATUS.planned)[1]}" data-p="@status" onchange="cpSet(this);this.className='mp-st st-'+({planned:'amb',live:'ok'}[this.value]||'grey')">${Object.entries(PSTATUS).map(([k, [l]]) => `<option value="${k}" ${x.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    </fieldset>
    <div class="cp-qa" data-live="qa">${cpFrag("qa")}</div>
    <div class="cp-tabs">${TABS.map(([k, l]) => `<button class="${tab === k ? "on" : ""}" onclick="ui.cpTab='${k}';render()">${l}</button>`).join("")}</div>
    <fieldset class="cp-fs" ${edit ? "" : "disabled"}>`;
  if (PM && (tab === "settings" || tab === "groups")) h += pmaxTab(c, d, tab);
  else if (tab === "settings") {
    h += `<datalist id="dlBid">${BIDDING.map(b => `<option value="${b}">`).join("")}</datalist><div class="cp-card"><div class="cp-grid">
      ${cpF(`الميزانية اليومية (${esc(cur(c))})`, cpIn("settings.budget", { type:"number", dir:"ltr", ph:"مثلاً 300" }))}
      ${cpF("Bidding strategy", cpIn("settings.bidding", { list:"dlBid", dir:"ltr", ph:"اختار أو اكتب" }))}
      ${cpF("Target CPA / ROAS", cpIn("settings.target", { dir:"ltr", ph:"لو فيه، مثلاً 45 أو 400%" }))}
      ${cpF("Final URL الأساسي", cpIn("settings.url", { dir:"ltr", ph:"https://" }), "أي Ad group من غير لينك بياخد ده")}
      ${cpF("الأماكن", cpIn("settings.locations", { ph:"مثلاً: الرياض، جدة، مكة" }))}
      ${cpF("Location option", `<select class="inp" data-p="settings.loc_opt" onchange="cpSet(this)">${[["Presence","Presence · الناس اللي موجودة في المكان (المفضّل)"],["Presence or interest","Presence or interest · موجودة أو مهتمة"]].map(([k, l]) => `<option value="${k}" ${d.settings.loc_opt === k ? "selected" : ""}>${l}</option>`).join("")}</select>`)}
      ${cpF("اللغات", cpIn("settings.languages", { ph:"Arabic, English" }))}
      ${cpF("مواعيد الإعلانات", cpIn("settings.schedule", { ph:"مثلاً: كل يوم 10ص – 2ص" }))}
      ${cpF("تاريخ البداية", cpIn("settings.start", { type:"date", dir:"ltr" }))}
      ${cpF("تاريخ النهاية", cpIn("settings.end", { type:"date", dir:"ltr" }), "سيبه فاضي لو مفتوحة")}
      </div>
      <label class="f">Networks</label><div class="row" style="gap:14px"><label class="perm-c"><input type="checkbox" checked disabled> Google Search</label><label class="perm-c"><input type="checkbox" data-p="settings.partners" ${d.settings.partners ? "checked" : ""} onchange="cpSet(this)"> Search partners</label><label class="perm-c"><input type="checkbox" data-p="settings.display" ${d.settings.display ? "checked" : ""} onchange="cpSet(this)"> Display Network</label></div>
      ${cpF("Negative keywords على مستوى الحملة", cpTa("neg", { dir:"ltr", rows:4, ph:"كلمة في كل سطر\n[مجاني]\n\"وظائف\"\nمستعمل" }), "سطر لكل كلمة · [ ] = Exact · \" \" = Phrase · من غيرهم = Broad")}
      ${cpExtra("settings.extra")}</div>`;
  }
  else if (tab === "groups") {
    const og = ui.cpG == null ? 0 : ui.cpG;
    d.groups.forEach((g, gi) => {
      const open = og === gi, H = filled(g.h), D = filled(g.d);
      h += `<div class="cp-card cp-g${open ? " open" : ""}"><div class="cp-gh" onclick="ui.cpG=${open ? -1 : gi};render()"><b dir="auto">${esc(g.name || "Ad group " + (gi + 1))}</b><span class="tiny muted">${parseKw(g.kw).length} كلمة · ${H.length}/15 عنوان · ${D.length}/4 وصف</span><span class="spacer"></span><span class="tiny muted">${open ? "▲" : "▼"}</span></div>`;
      if (!open) { h += `</div>`; return; }
      const pinSel = (p, max) => `<select class="pin" data-p="${p}" onchange="cpSet(this);cpLive()" title="تثبيت المكان">${["", ...Array.from({ length:max }, (_, i) => String(i + 1))].map(v => `<option value="${v}" ${String(gp(d, p) || "") === v ? "selected" : ""}>${v ? "📌 " + v : "—"}</option>`).join("")}</select>`;
      h += `<div class="cp-gb"><div class="cp-grid">${cpF("اسم الـ Ad group", cpIn(`groups.${gi}.name`, { ph:"مثلاً: عيون · ليزك" }))}${cpF("Final URL", cpIn(`groups.${gi}.url`, { dir:"ltr", ph: d.settings.url || "https://" }), d.settings.url ? "لو فاضي بياخد لينك الحملة" : "")}
        ${cpF("Path 1", cpIn(`groups.${gi}.path1`, { lim:15, dir:"auto", ph:"مثلاً: عروض" }))}${cpF("Path 2", cpIn(`groups.${gi}.path2`, { lim:15, dir:"auto", ph:"مثلاً: ليزك" }))}</div>
        <div class="cp-two"><div>${cpF("الكلمات (Keywords)", cpTa(`groups.${gi}.kw`, { rows:9, ph:"كلمة في كل سطر\n[عملية ليزك]\n\"سعر الليزك\"\nليزك جدة" }), `<span data-live="kw:${gi}">${cpFrag("kw:" + gi)}</span><br>[ ] = Exact · " " = Phrase · من غيرهم = Broad`)}
          ${cpF("Negative keywords للـ Ad group ده", cpTa(`groups.${gi}.neg`, { rows:3, ph:"اختياري" }))}</div>
          <div><label class="f">شكل الإعلان على Google <span class="tiny muted">(تقريبي)</span></label><div class="gad" data-live="prev:${gi}">${cpFrag("prev:" + gi)}</div></div></div>
        <label class="f">العناوين (Headlines) · لحد 15 · كل واحد 30 حرف</label><div class="cp-hl">${g.h.map((x, i) => `<div class="cp-li"><span class="n">${i + 1}</span>${cpIn(`groups.${gi}.h.${i}.t`, { lim:30, ph: i < 3 ? "مطلوب" : "" })}${pinSel(`groups.${gi}.h.${i}.pin`, 3)}</div>`).join("")}</div>
        <label class="f">الوصف (Descriptions) · لحد 4 · كل واحد 90 حرف</label><div class="cp-hl one">${g.d.map((x, i) => `<div class="cp-li"><span class="n">${i + 1}</span>${cpIn(`groups.${gi}.d.${i}.t`, { lim:90, ph: i < 2 ? "مطلوب" : "" })}${pinSel(`groups.${gi}.d.${i}.pin`, 2)}</div>`).join("")}</div>
        <div class="tiny muted" style="margin-top:4px">📌 التثبيت بيخلّي العنوان يظهر دايماً في مكان معيّن. استخدمه بس لو لازم، لأنه بيقلل الـ Ad strength.</div>
        ${cpExtra(`groups.${gi}.extra`)}
        <div class="row" style="gap:6px;margin-top:12px"><button class="btn xs ghost" onclick="cpDupGroup(${gi})">⧉ نسخة من الـ Ad group</button><span class="spacer"></span>${d.groups.length > 1 ? `<button class="btn xs ghost" onclick="cpDelGroup(${gi})">🗑 امسح الـ Ad group</button>` : ""}</div></div></div>`;
    });
    h += `<button class="mp-add" style="width:100%" onclick="CPedit.data.groups.push(newGroup(CPedit.data.groups.length+1));ui.cpG=CPedit.data.groups.length-1;cpQueue();render()">+ Ad group جديد</button>`;
  }
  if (tab === "ext") {
    h += `<div class="cp-card"><h3 class="cp-h">Sitelinks <span class="tiny muted">· النص 25 حرف · كل وصف 35 · يفضّل 4 أو أكتر</span></h3>
      ${d.sitelinks.map((x, i) => `<div class="cp-sl"><div class="cp-grid">${cpF("النص", cpIn(`sitelinks.${i}.t`, { lim:25 }))}${cpF("اللينك", cpIn(`sitelinks.${i}.url`, { dir:"ltr", ph:"https://" }))}${cpF("وصف 1", cpIn(`sitelinks.${i}.d1`, { lim:35 }))}${cpF("وصف 2", cpIn(`sitelinks.${i}.d2`, { lim:35 }))}</div><button class="btn xs ghost cp-x" title="امسح" onclick="cpDel('sitelinks',${i})">✕</button></div>`).join("")}
      <button class="dyn-add" onclick="cpAdd('sitelinks',{t:'',url:'',d1:'',d2:''})">+ Sitelink</button></div>
    <div class="cp-card"><h3 class="cp-h">Callouts <span class="tiny muted">· 25 حرف · يفضّل 4 أو أكتر</span></h3><div class="cp-hl">
      ${d.callouts.map((x, i) => `<div class="cp-li">${cpIn(`callouts.${i}`, { lim:25, ph:"مثلاً: توصيل مجاني" })}<button class="btn xs ghost" onclick="cpDel('callouts',${i})">✕</button></div>`).join("")}</div>
      <button class="dyn-add" onclick="cpAdd('callouts','')">+ Callout</button></div>
    <div class="cp-card"><h3 class="cp-h">Structured snippets <span class="tiny muted">· كل قيمة 25 حرف</span></h3>
      ${d.snippets.map((x, i) => `<div class="cp-sl"><div class="cp-grid">${cpF("النوع (Header)", `<select class="inp" data-p="snippets.${i}.h" onchange="cpSet(this)">${SNIP_H.map(o => `<option ${x.h === o ? "selected" : ""}>${o}</option>`).join("")}</select>`)}${cpF("القيم", cpTa(`snippets.${i}.v`, { rows:3, ph:"قيمة في كل سطر (3 على الأقل)" }))}</div><button class="btn xs ghost cp-x" onclick="cpDel('snippets',${i})">✕</button></div>`).join("")}
      <button class="dyn-add" onclick="cpAdd('snippets',{h:'Service catalog',v:''})">+ Snippet</button></div>
    <div class="cp-card">${cpF("رقم التليفون (Call)", cpIn("phone", { dir:"ltr", ph:"+966…" }))}${cpExtra("ext_extra")}</div>`;
  }
  if (tab === "track") {
    const done = d.track.filter(t => t.done).length;
    h += `<div class="cp-card"><h3 class="cp-h">Tracking checklist <span class="tiny muted">· ${done}/${d.track.length} اتعمل</span></h3>
      ${d.track.map((t, i) => `<div class="cp-chk"><input type="checkbox" data-p="track.${i}.done" ${t.done ? "checked" : ""} onchange="cpSet(this);render()"><input class="inp ghost-in${t.done ? " done" : ""}" dir="auto" data-p="track.${i}.t" value="${esc(t.t)}" oninput="cpSet(this)"><button class="btn xs ghost" onclick="cpDel('track',${i})">✕</button></div>`).join("")}
      <button class="dyn-add" onclick="cpAdd('track',{t:'',done:false})">+ بند جديد</button></div>
    <div class="cp-card">${cpF("خطة الإطلاق", cpTa("launch", { rows:6, ph:"مثلاً:\nأول أسبوع Maximize clicks لحد ما نجمع داتا\nبعد 30 conversion نحوّل Maximize conversions\nبعدها Target CPA على متوسط آخر أسبوعين" }))}${cpExtra("extra")}</div>`;
  }
  if (tab === "test") {
    h += `<div class="cp-card"><h3 class="cp-h">خطة الاختبار</h3>
      ${d.tests.map((t, i) => `<div class="cp-sl"><div class="cp-grid three">${cpF("هنختبر إيه", cpIn(`tests.${i}.what`, { ph:"مثلاً: عنوان بالسعر vs عنوان بالعرض" }))}${cpF("متوقعين إيه", cpIn(`tests.${i}.exp`, { ph:"CTR أعلى" }))}${cpF("النتيجة", cpIn(`tests.${i}.res`, { ph:"تتكتب بعد الاختبار" }))}</div><button class="btn xs ghost cp-x" onclick="cpDel('tests',${i})">✕</button></div>`).join("")}
      <button class="dyn-add" onclick="cpAdd('tests',{what:'',exp:'',res:''})">+ اختبار</button></div>
    <div class="cp-card">${cpF("خطة الأوبتيمايز", cpTa("optim", { rows:7, ph:"مثلاً:\nكل يوم: Search terms ونضيف negatives\nكل أسبوع: نوقف الكلمات اللي صرفت من غير تحويل\nكل أسبوعين: نغيّر أضعف العناوين" }))}</div>`;
  }
  return h + `</fieldset></div>`;
}
function pmaxTab(c, d, tab){
  let h = "";
  if (tab === "settings") {
    h += `<datalist id="dlBid">${BIDDING.map(b => `<option value="${b}">`).join("")}</datalist><div class="cp-card"><div class="cp-grid">
      ${cpF(`الميزانية اليومية (${esc(cur(c))})`, cpIn("settings.budget", { type:"number", dir:"ltr", ph:"مثلاً 300" }))}
      ${cpF("Conversion goal", cpIn("settings.goal", { ph:"مثلاً: Purchases" }))}
      ${cpF("Bidding strategy", cpIn("settings.bidding", { list:"dlBid", dir:"ltr", ph:"اختار أو اكتب" }))}
      ${cpF("Target CPA / ROAS", cpIn("settings.target", { dir:"ltr", ph:"لو فيه، مثلاً 400%" }))}
      ${cpF("Final URL الأساسي", cpIn("settings.url", { dir:"ltr", ph:"https://" }), "أي Asset group من غير لينك بياخد ده")}
      ${cpF("الأماكن", cpIn("settings.locations", { ph:"مثلاً: السعودية" }))}
      ${cpF("Location option", `<select class="inp" data-p="settings.loc_opt" onchange="cpSet(this)">${[["Presence","Presence · الناس اللي موجودة في المكان (المفضّل)"],["Presence or interest","Presence or interest · موجودة أو مهتمة"]].map(([k, l]) => `<option value="${k}" ${d.settings.loc_opt === k ? "selected" : ""}>${l}</option>`).join("")}</select>`)}
      ${cpF("اللغات", cpIn("settings.languages", { ph:"Arabic, English" }))}
      ${cpF("تاريخ البداية", cpIn("settings.start", { type:"date", dir:"ltr" }))}
      ${cpF("تاريخ النهاية", cpIn("settings.end", { type:"date", dir:"ltr" }), "سيبه فاضي لو مفتوحة")}
      </div>
      <div class="row" style="gap:14px;margin-top:6px"><label class="perm-c"><input type="checkbox" data-p="settings.url_exp" ${d.settings.url_exp ? "checked" : ""} onchange="cpSet(this)"> Final URL expansion</label><label class="perm-c"><input type="checkbox" data-p="settings.merchant" ${d.settings.merchant ? "checked" : ""} onchange="cpSet(this)"> منتجات Merchant Center</label></div>
      ${cpExtra("settings.extra")}</div>`;
  }
  if (tab === "groups") {
    const og = ui.cpG == null ? 0 : ui.cpG;
    d.groups.forEach((g, gi) => {
      const open = og === gi, H = filled(g.h), L = filled(g.lh), D = filled(g.d);
      h += `<div class="cp-card cp-g${open ? " open" : ""}"><div class="cp-gh" onclick="ui.cpG=${open ? -1 : gi};render()"><b dir="auto">${esc(g.name || "Asset group " + (gi + 1))}</b><span class="tiny muted">${H.length}/15 عنوان · ${L.length}/5 طويل · ${D.length}/5 وصف · ${lines(g.images).length} صورة · ${lines(g.themes).length} theme</span><span class="spacer"></span><span class="tiny muted">${open ? "▲" : "▼"}</span></div>`;
      if (!open) { h += `</div>`; return; }
      h += `<div class="cp-gb"><div class="cp-grid">${cpF("اسم الـ Asset group", cpIn(`groups.${gi}.name`, { ph:"مثلاً: أكواد يلا لودو" }))}${cpF("Final URL", cpIn(`groups.${gi}.url`, { dir:"ltr", ph: d.settings.url || "https://" }), d.settings.url ? "لو فاضي بياخد لينك الحملة" : "")}
        ${cpF("اسم البيزنس", cpIn(`groups.${gi}.biz`, { lim:25 }))}${cpF("Call to action", `<select class="inp" data-p="groups.${gi}.cta" onchange="cpSet(this)">${CTAS.map(o => `<option ${g.cta === o ? "selected" : ""}>${o}</option>`).join("")}</select>`)}</div>
        <label class="f">العناوين (Headlines) · لحد 15 · كل واحد 30 حرف · واحد على الأقل 15 أو أقل</label><div class="cp-hl">${g.h.map((x, i) => `<div class="cp-li"><span class="n">${i + 1}</span>${cpIn(`groups.${gi}.h.${i}.t`, { lim:30, ph: i < 3 ? "مطلوب" : "" })}</div>`).join("")}</div>
        <label class="f">العناوين الطويلة (Long headlines) · لحد 5 · كل واحد 90 حرف</label><div class="cp-hl one">${g.lh.map((x, i) => `<div class="cp-li"><span class="n">${i + 1}</span>${cpIn(`groups.${gi}.lh.${i}.t`, { lim:90, ph: i < 1 ? "مطلوب" : "" })}</div>`).join("")}</div>
        <label class="f">الوصف (Descriptions) · لحد 5 · كل واحد 90 حرف · واحد على الأقل 60 أو أقل</label><div class="cp-hl one">${g.d.map((x, i) => `<div class="cp-li"><span class="n">${i + 1}</span>${cpIn(`groups.${gi}.d.${i}.t`, { lim: i === 0 ? 60 : 90, ph: i < 2 ? "مطلوب" : "" })}</div>`).join("")}</div>
        <div class="cp-two"><div>${cpF("الصور", cpTa(`groups.${gi}.images`, { rows:6, ph:"صورة في كل سطر: الاسم أو اللينك والمقاس\nمثلاً: Artboard 6 · Square + Landscape" }), `${lines(g.images).length} صورة`)}</div>
          <div>${cpF("الفيديوهات", cpTa(`groups.${gi}.videos`, { rows:6, dir:"auto", ph:"لينك يوتيوب في كل سطر" }))}</div></div>
        <div class="cp-two"><div>${cpF("Search themes", cpTa(`groups.${gi}.themes`, { rows:8, ph:"كلمة في كل سطر · لحد 50" }), `${lines(g.themes).length}/50`)}</div>
          <div>${cpF("Audience signals", cpTa(`groups.${gi}.signals`, { rows:8, ph:"سيجنال في كل سطر\nمثلاً: All converters · Website visitors" }))}</div></div>
        ${cpExtra(`groups.${gi}.extra`)}
        <div class="row" style="gap:6px;margin-top:12px"><button class="btn xs ghost" onclick="cpDupGroup(${gi})">⧉ نسخة من الـ Asset group</button><span class="spacer"></span>${d.groups.length > 1 ? `<button class="btn xs ghost" onclick="cpDelGroup(${gi})">🗑 امسح الـ Asset group</button>` : ""}</div></div></div>`;
    });
    h += `<button class="mp-add" style="width:100%" onclick="CPedit.data.groups.push(newAG(CPedit.data.groups.length+1));ui.cpG=CPedit.data.groups.length-1;cpQueue();render()">+ Asset group جديد</button>`;
  }
  return h;
}
function cpDupGroup(gi){ const g = JSON.parse(JSON.stringify(CPedit.data.groups[gi])); g.name = (g.name || "Ad group") + " (نسخة)"; CPedit.data.groups.splice(gi + 1, 0, g); ui.cpG = gi + 1; cpQueue(); render(); }
function cpDelGroup(gi){ openModal(`<h2>تمسح «${esc(CPedit.data.groups[gi].name || "")}»؟</h2><p class="small muted">هتتمسح الكلمات والإعلانات اللي فيه.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا</button><button class="btn danger" onclick="CPedit.data.groups.splice(${gi},1);ui.cpG=0;closeModal();cpQueue();render()">امسح</button></div>`); }
async function cpDup(cid){ if (CPtimer) await cpFlush(); const x = CPedit;
  try { await q(sb.from("plan_campaigns").insert({ client_id:cid, kind:x.kind, name:(x.name || "") + " (نسخة)", status:"planned", data:x.data, sort:(CPN[cid] || []).length }), "campdup"); ui.cpOpen = null; CPedit = null; await loadCamps(cid, true); toast("اتعملت نسخة ✓"); } catch(e){ toast("ماتعملتش"); } }
function cpAskDel(cid){ openModal(`<h2>تمسح الحملة «${esc(CPedit.name || "")}»؟</h2><p class="small muted">كل الـ Ad groups والإعلانات والإكستنشنز اللي فيها هتتمسح، ومش هينفع ترجعها.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا</button><button class="btn danger" onclick="cpDoDel('${cid}')">امسح</button></div>`); }
async function cpDoDel(cid){ clearTimeout(CPtimer); CPtimer = null; try { await q(sb.from("plan_campaigns").delete().eq("id", CPedit.id), "campdel"); closeModal(); ui.cpOpen = null; CPedit = null; await loadCamps(cid, true); toast("اتمسحت"); } catch(e){ toast("ماتمسحتش"); } }
function cpExport(cid){
  if (CPedit && CPedit.kind === "pmax") return pmaxExport();
  const x = CPedit, d = x.data, st = d.settings, C = x.name || "Campaign", rows = [];
  rows.push({ "Campaign":C, "Campaign Type":"Search", "Campaign Status":"Paused", "Budget": st.budget || "", "Budget type":"Daily", "Bid Strategy Type": st.bidding || "", "Networks": ["Google search", st.partners ? "Search Partners" : "", st.display ? "Display Network" : ""].filter(Boolean).join(";"), "Languages": String(st.languages || "").split(/[,،;]/).map(x => x.trim()).filter(Boolean).join(";"), "Start Date": st.start || "", "End Date": st.end || "" });
  parseKw(d.neg).forEach(k => rows.push({ "Campaign":C, "Keyword":k.t, "Criterion Type":"Negative " + k.m }));
  d.groups.forEach(g => { const A = g.name || "Ad group";
    rows.push({ "Campaign":C, "Ad Group":A, "Ad Group Status":"Enabled" });
    parseKw(g.kw).forEach(k => rows.push({ "Campaign":C, "Ad Group":A, "Keyword":k.t, "Criterion Type":k.m }));
    parseKw(g.neg).forEach(k => rows.push({ "Campaign":C, "Ad Group":A, "Keyword":k.t, "Criterion Type":"Negative " + k.m }));
    const H = filled(g.h), D = filled(g.d); if (!H.length && !D.length) return;
    const ad = { "Campaign":C, "Ad Group":A, "Ad type":"Responsive search ad", "Final URL": g.url || st.url || "", "Path 1": g.path1 || "", "Path 2": g.path2 || "" };
    H.forEach((h, i) => { ad[`Headline ${i + 1}`] = h.t; if (h.pin) ad[`Headline ${i + 1} position`] = h.pin; });
    D.forEach((h, i) => { ad[`Description ${i + 1}`] = h.t; if (h.pin) ad[`Description ${i + 1} position`] = h.pin; });
    rows.push(ad);
  });
  const cols = ["Campaign","Campaign Type","Campaign Status","Budget","Budget type","Bid Strategy Type","Networks","Languages","Start Date","End Date","Ad Group","Ad Group Status","Keyword","Criterion Type","Ad type","Final URL","Path 1","Path 2"];
  for (let i = 1; i <= 15; i++) cols.push(`Headline ${i}`, `Headline ${i} position`); for (let i = 1; i <= 4; i++) cols.push(`Description ${i}`, `Description ${i} position`);
  const cell = v => { v = String(v ?? ""); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const csv = "﻿" + [cols.join(","), ...rows.map(r => cols.map(k => cell(r[k])).join(","))].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8" })); a.download = C.replace(/[\\/:*?"<>|]/g, "-") + ".csv"; document.body.appendChild(a); a.click(); a.remove();
  toast("نزل الملف ✓ افتحه من Google Ads Editor ← Import");
}
function pmaxExport(){
  const x = CPedit, d = x.data, st = d.settings, C = x.name || "Campaign", rows = [];
  rows.push({ "Campaign":C, "Campaign Type":"Performance Max", "Campaign Status":"Paused", "Budget": st.budget || "", "Budget type":"Daily", "Bid Strategy Type": st.bidding || "", "Languages": String(st.languages || "").split(/[,،;]/).map(x => x.trim()).filter(Boolean).join(";"), "Start Date": st.start || "", "End Date": st.end || "" });
  d.groups.forEach(g => { const r = { "Campaign":C, "Asset Group": g.name || "Asset group", "Asset Group Status":"Enabled", "Final URL": g.url || st.url || "", "Business name": g.biz || "", "Call to action": g.cta && g.cta !== "Automated" ? g.cta : "" };
    filled(g.h).forEach((h, i) => r[`Headline ${i + 1}`] = h.t); filled(g.lh).forEach((h, i) => r[`Long headline ${i + 1}`] = h.t); filled(g.d).forEach((h, i) => r[`Description ${i + 1}`] = h.t);
    rows.push(r); lines(g.themes).forEach(t => rows.push({ "Campaign":C, "Asset Group": g.name || "Asset group", "Search theme": t })); });
  const cols = ["Campaign","Campaign Type","Campaign Status","Budget","Budget type","Bid Strategy Type","Languages","Start Date","End Date","Asset Group","Asset Group Status","Final URL","Business name","Call to action","Search theme"];
  for (let i = 1; i <= 15; i++) cols.push(`Headline ${i}`); for (let i = 1; i <= 5; i++) cols.push(`Long headline ${i}`); for (let i = 1; i <= 5; i++) cols.push(`Description ${i}`);
  const cell = v => { v = String(v ?? ""); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const csv = "\ufeff" + [cols.join(","), ...rows.map(r => cols.map(k => cell(r[k])).join(","))].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8" })); a.download = C.replace(/[\\/:*?"<>|]/g, "-") + ".csv"; document.body.appendChild(a); a.click(); a.remove();
  toast("نزل الملف ✓ افتحه من Google Ads Editor ← Import");
}
/* keep focus + cursor when the page re-renders while typing */
(function(){ const _r = render; render = function(){ const a = document.activeElement, p = a && a.dataset && a.dataset.p, s = p && a.selectionStart, e = p && a.selectionEnd, y = window.scrollY;
  _r.apply(this, arguments);
  if (p) { const n = document.querySelector(`[data-p="${p}"]`); if (n && n !== a) { n.focus({ preventScroll:true }); try { n.setSelectionRange(s, e); } catch(_){} window.scrollTo(0, y); } } }; })();

function verLabel(){ const v = String(window.__APP_VERSION || ""); if (!/^\d{14}$/.test(v)) return ""; const d = new Date(Date.UTC(+v.slice(0,4), +v.slice(4,6) - 1, +v.slice(6,8), +v.slice(8,10), +v.slice(10,12)));
  return `<span class="tiny muted" style="opacity:.6;font-size:10.5px">نسخة ${d.getDate()}/${d.getMonth() + 1} · ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}</span>`; }


/* ================= Side notes (timestamped client log for reports) ================= */
const NKINDS = { client_delay:["تأخير من العميل","amb","مثلاً: مش بيرد من الصبح · اتأخر في شحن الفيزا · الكرييتف لسه مجاش"], account:["مشكلة أكونت","bad","مثلاً: أكونت سناب اتحظر · الإعلانات اترفضت"], payment:["دفع / فيزا","bad","مثلاً: الفيزا اترفضت والحملات وقفت"], site:["الموقع / التراكينج","blue","مثلاً: الموقع واقع · البيكسل مش بيسجل"], action:["أكشن اتعمل","ok","مثلاً: زوّدت ميزانية جوجل 20% · نزّلت كرييتف جديد"], note:["ملاحظة","grey","اكتب أي حاجة"] };
const NISSUE = k => ["client_delay","account","payment","site"].includes(k);
let NOTES = null, NOTESload = null;
async function loadNotes(force){
  if (NOTESload && !force) return NOTESload;
  NOTESload = (async () => { try { const since = new Date(Date.now() - 400 * 864e5).toISOString(); NOTES = await q(sb.from("client_notes").select("*").gte("at", since).order("at", { ascending:false }).limit(2000), "notes"); } catch(e){ NOTES = []; toast("مقدرتش أجيب النوتس: " + (e.message || e)); } render(); })();
  return NOTESload;
}
const nDayK = iso => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const nTime = iso => { const d = new Date(iso); let h = d.getHours(), m = String(d.getMinutes()).padStart(2,"0"); const ap = h < 12 ? "ص" : "م"; h = h % 12 || 12; return `${h}:${m} ${ap}`; };
const nDayLabel = k => { const tk = todayK(); return k === tk ? "النهارده" : k === addDaysK(tk, -1) ? "امبارح" : fmtDate(fromKey(k)) + (k.slice(0,4) !== tk.slice(0,4) ? " " + k.slice(0,4) : ""); };
function nDur(a, b){ const ms = new Date(b) - new Date(a), hrs = Math.round(ms / 36e5); if (hrs < 1) return "أقل من ساعة"; if (hrs < 24) return hrs === 1 ? "ساعة" : hrs === 2 ? "ساعتين" : `${hrs} ساعات`; return daysAr(Math.round(hrs / 24)); }
function noteForm(fixedCid){
  const cl = clients.filter(c => c.status !== "archived"), sel = fixedCid || ui.noteCid || (cl[0] || {}).id, k = ui.noteKind || "client_delay";
  if (!cl.length) return "";
  return `<div class="nform">
    ${fixedCid ? "" : `<select class="inp sm" id="nfC" onchange="ui.noteCid=this.value">${cl.map(c => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>`}
    <div class="nkinds">${Object.entries(NKINDS).map(([kk, [l, col]]) => `<button type="button" class="nk ${col}${kk === k ? " on" : ""}" onclick="ui.noteKind='${kk}';document.querySelectorAll('.nk').forEach(b=>b.classList.remove('on'));this.classList.add('on');document.getElementById('nfB').placeholder=NKINDS['${kk}'][2]">${l}</button>`).join("")}</div>
    <textarea class="inp" id="nfB" dir="auto" rows="2" placeholder="${esc(NKINDS[k][2])}" oninput="ui.noteDraft=this.value" onkeydown="if(event.key==='Enter'&&(event.metaKey||event.ctrlKey)){addNote('${fixedCid || ""}')}">${esc(ui.noteDraft || "")}</textarea>
    <div class="row" style="gap:6px"><span class="tiny muted" id="nfT">${ui.noteAt ? "" : "هتتسجل بالوقت دلوقتي"}</span>${ui.noteAt ? `<input class="inp sm" type="datetime-local" id="nfAt" value="${ui.noteAt}" onchange="ui.noteAt=this.value" style="width:auto">` : `<a href="#" class="tiny" onclick="ui.noteAt=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);render();return false">وقت تاني؟</a>`}<span class="spacer"></span><button class="btn sm primary" onclick="addNote('${fixedCid || ""}')">سجّل</button></div></div>`;
}
async function addNote(fixedCid){
  const body = ($("#nfB").value || "").trim(); if (!body) { $("#nfB").focus(); return toast("اكتب الملاحظة الأول"); }
  const cid = fixedCid || ($("#nfC") || {}).value; if (!cid) return toast("اختار العميل");
  const at = ui.noteAt ? new Date(ui.noteAt).toISOString() : new Date().toISOString();
  try { await q(sb.from("client_notes").insert({ client_id: cid, kind: ui.noteKind || "client_delay", body, at }), "noteins"); ui.noteAt = null; ui.noteDraft = ""; $("#nfB").value = ""; toast("اتسجلت ✓"); await loadNotes(true); }
  catch(e){ toast("ماتسجلتش: " + (e.message || e)); }
}
function noteItem(n, showClient){
  const [l, col] = NKINDS[n.kind] || NKINDS.note, c = clientById(n.client_id), mine = isAdmin() || n.created_by === me.id;
  const res = NISSUE(n.kind) ? (n.resolved_at ? `<span class="tiny lv-ok">✓ اتحلّت بعد ${nDur(n.at, n.resolved_at)}</span>` : (mine ? `<button class="btn xs ghost" onclick="resolveNote('${n.id}')">اتحلّت؟</button>` : `<span class="tiny lv-amb">لسه مفتوحة</span>`)) : "";
  return `<div class="nitem k-${col}"><div class="nmeta"><span class="num tiny">${nTime(n.at)}</span>${showClient && c ? `<a href="#" class="ncl" onclick="go('client','${c.id}');ui.cv=ui.cv||{};ui.cv['${c.id}']='notes';render();return false">${clientLogo(c, 16)} ${esc(c.name)}</a>` : ""}<span class="nkc ${col}">${l}</span>${isAdmin() && n.created_by && n.created_by !== me.id ? `<span class="tiny muted">· ${esc(personName(n.created_by))}</span>` : ""}<span class="spacer"></span>${mine ? `<button class="nx" title="تعديل" onclick="editNote('${n.id}')">✎</button>` : ""}</div>
    <div class="nbody" dir="auto">${esc(n.body)}</div>${res ? `<div style="margin-top:4px">${res}</div>` : ""}</div>`;
}
function noteFeed(list, showClient, emptyTxt){
  if (!list.length) return `<div class="small muted" style="padding:14px 4px">${emptyTxt || "مفيش نوتس لسه."}</div>`;
  const by = new Map(); list.slice().sort((a, b) => new Date(b.at) - new Date(a.at)).forEach(n => { const k = nDayK(n.at); if (!by.has(k)) by.set(k, []); by.get(k).push(n); });
  return [...by.entries()].map(([k, ns]) => `<div class="nday"><div class="ndh">${nDayLabel(k)} <span class="muted num">· ${k.slice(8)}/${k.slice(5,7)}</span></div>${ns.map(n => noteItem(n, showClient)).join("")}</div>`).join("");
}
function notesSide(){
  if (NOTES === null) { loadNotes(); return `<div class="nside"><h3>Side notes</h3><div class="small muted">بيحمّل…</div></div>`; }
  const open = NOTES.filter(n => NISSUE(n.kind) && !n.resolved_at).sort((a, b) => new Date(b.at) - new Date(a.at)), recent = NOTES.filter(n => new Date(n.at) > Date.now() - 14 * 864e5);
  return `<div class="nside"><div class="row"><h3 style="margin:0">Side notes</h3><span class="spacer"></span>${open.length ? `<span class="chip warn">${open.length} مفتوحة</span>` : ""}</div>
    <div class="tiny muted" style="margin:2px 0 10px">اللي بيحصل مع كل عميل بالوقت والتاريخ، علشان يبان في الريبورت.</div>
    ${noteForm()}
    ${open.length ? `<div class="nopen"><div class="ndh">لسه مفتوحة</div>${open.map(n => noteItem(n, true)).join("")}</div>` : ""}
    <div class="nfeed">${noteFeed(recent.filter(n => !open.includes(n)), true, "مفيش نوتس في آخر أسبوعين.")}</div></div>`;
}
function clientNotesView(c){
  const ym = ui.noteM || ymOf(todayK());
  let h = `<div class="cv-head"><div><h2>Notes</h2><div class="ph-sub">التأخيرات والمشاكل واللي اتعمل، بالتاريخ والوقت</div></div></div>`;
  if (NOTES === null) { loadNotes(); return h + `<div class="card empty">بيحمّل…</div>`; }
  const all = NOTES.filter(n => n.client_id === c.id), list = all.filter(n => nDayK(n.at).slice(0,7) === ym), f = ui.noteF || "";
  const shown = f ? list.filter(n => n.kind === f) : list;
  const cnt = k => list.filter(n => n.kind === k).length;
  const issues = list.filter(n => NISSUE(n.kind)), openN = all.filter(n => NISSUE(n.kind) && !n.resolved_at);
  h += `<div class="row" style="margin:0 0 12px"><div class="monthnav"><button class="btn sm" onclick="ui.noteM=ymAdd('${ym}',1);render()" aria-label="الشهر اللي بعده">›</button><div class="m">${monthLabel(ym)}</div><button class="btn sm" onclick="ui.noteM=ymAdd('${ym}',-1);render()" aria-label="الشهر اللي قبله">‹</button></div>${ym !== ymOf(todayK()) ? `<button class="btn xs ghost" onclick="ui.noteM=null;render()">الشهر ده</button>` : ""}<span class="spacer"></span><button class="btn sm" onclick="copyNotes('${c.id}','${ym}')">⧉ انسخ ملخص الشهر</button></div>`;
  if (list.length) h += `<div class="nsum">${Object.entries(NKINDS).filter(([k]) => cnt(k)).map(([k, [l, col]]) => `<button class="nfilt ${col}${f === k ? " on" : ""}" onclick="ui.noteF=ui.noteF==='${k}'?'':'${k}';render()"><b class="num">${cnt(k)}</b> ${l}</button>`).join("")}${f ? `<button class="btn xs ghost" onclick="ui.noteF='';render()">اعرض الكل</button>` : ""}</div>`;
  if (issues.length) { const dur = issues.filter(n => n.resolved_at).reduce((a, n) => a + (new Date(n.resolved_at) - new Date(n.at)), 0); h += `<div class="tiny muted" style="margin:-4px 0 10px">${issues.length} مشكلة/تأخير الشهر ده${dur ? ` · اللي اتحلّ منهم أخد ${nDur(0, dur)} في المجموع` : ""}${openN.length ? ` · <b class="lv-amb">${openN.length} لسه مفتوحة</b>` : ""}</div>`; }
  h += `<div class="cv-notes"><div class="cp-card">${noteForm(c.id)}</div><div>${noteFeed(shown, false, `مفيش نوتس في ${monthLabel(ym)}.`)}</div></div>`;
  return h;
}
async function resolveNote(id){ try { await q(sb.from("client_notes").update({ resolved_at: new Date().toISOString() }).eq("id", id), "noteres"); toast("تمام ✓ اتسجّل إنها اتحلّت"); await loadNotes(true); } catch(e){ toast("ماتسجلش"); } }
function editNote(id){
  const n = NOTES.find(x => x.id === id); if (!n) return; const loc = iso => iso ? new Date(new Date(iso) - new Date(iso).getTimezoneOffset() * 6e4).toISOString().slice(0,16) : "";
  openModal(`<h2>تعديل النوت</h2>
    <label class="f">النوع</label><select class="inp" id="neK">${Object.entries(NKINDS).map(([k, [l]]) => `<option value="${k}" ${n.kind === k ? "selected" : ""}>${l}</option>`).join("")}</select>
    <label class="f">الملاحظة</label><textarea class="inp" id="neB" dir="auto" rows="3">${esc(n.body)}</textarea>
    <div class="two"><div><label class="f">حصلت إمتى</label><input class="inp" type="datetime-local" id="neAt" value="${loc(n.at)}"></div><div><label class="f">اتحلّت إمتى <span class="tiny muted">(فاضية = لسه)</span></label><input class="inp" type="datetime-local" id="neR" value="${loc(n.resolved_at)}"></div></div>
    <div class="actions"><button class="btn ghost danger" onclick="delNote('${id}')">🗑 امسح</button><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveNoteEdit('${id}')">حفظ</button></div>`);
}
async function saveNoteEdit(id){ const b = $("#neB").value.trim(); if (!b) return toast("الملاحظة فاضية");
  try { await q(sb.from("client_notes").update({ kind: $("#neK").value, body: b, at: $("#neAt").value ? new Date($("#neAt").value).toISOString() : undefined, resolved_at: $("#neR").value ? new Date($("#neR").value).toISOString() : null }).eq("id", id), "noteupd"); closeModal(); toast("اتحفظ ✓"); await loadNotes(true); } catch(e){ toast("ماتحفظش: " + (e.message || e)); } }
async function delNote(id){ if (!confirm2("تمسح النوت دي؟")) return; try { await q(sb.from("client_notes").delete().eq("id", id), "notedel"); closeModal(); toast("اتمسحت"); await loadNotes(true); } catch(e){ toast("ماتمسحتش"); } }
function confirm2(t){ return window.confirm(t); }
function copyNotes(cid, ym){
  const c = clientById(cid), list = (NOTES || []).filter(n => n.client_id === cid && nDayK(n.at).slice(0,7) === ym).slice().reverse();
  if (!list.length) return toast("مفيش نوتس في الشهر ده");
  const lines = list.map(n => { const k = nDayK(n.at); return `• ${+k.slice(8)}/${+k.slice(5,7)} ${nTime(n.at)} — [${NKINDS[n.kind][0]}] ${n.body}${NISSUE(n.kind) ? (n.resolved_at ? ` (اتحلّت بعد ${nDur(n.at, n.resolved_at)})` : " (لسه مفتوحة)") : ""}`; });
  const txt = `ملاحظات ${c.name} — ${monthLabel(ym)}\n` + lines.join("\n");
  navigator.clipboard.writeText(txt).then(() => toast("اتنسخ ✓"), () => toast("مقدرتش أنسخ"));
}
/* Today page: notes on the side */
(function(){ const _vt = viewToday; viewToday = function(){ const h = _vt.apply(this, arguments); return `<div class="today-wrap"><div class="tw-main">${h}</div><aside class="tw-side">${notesSide()}</aside></div>`; }; })();

async function setClientStatus(cid, st){ const c = clientById(cid); try { await q(sb.from("clients").update({ status: st }).eq("id", cid), "cstatus"); c.status = st; toast(st === "paused" ? `${c.name} بقى متوقف` : `${c.name} رجع شغال ✓`); render(); } catch(e){ toast("ماتغيّرتش: " + (e.message || e)); render(); } }

/* ===== Media plan → branded PDF (print) with a campaign tree per platform ===== */
const ZMARK = (sz, dark) => `<svg width="${sz}" height="${sz}" viewBox="0 0 48 48"><rect fill="${dark ? "#eef1ec" : "#111a1f"}" x="0" y="28" width="12" height="20" rx="2"/><rect fill="${dark ? "#3fc1a9" : "#0b5d57"}" x="18" y="16" width="12" height="32" rx="2"/><rect fill="#c8f04a" x="36" y="0" width="12" height="12" rx="2"/><rect fill="${dark ? "#3fc1a9" : "#0b5d57"}" x="36" y="15" width="12" height="33" rx="2"/></svg>`;
const ZLOCK = dark => `<div class="lock">${ZMARK(30, dark)}<div><b>زياد إبراهيم</b><span>Performance Media Buyer</span></div></div>`;
const FUN_ORDER = { "Top of funnel":0, "Middle of funnel":1, "Bottom of funnel":2 };
async function exportPlanPdf(cid, ym){
  const c = clientById(cid), k = planKey(cid, ym); if (!(k in PLAN)) await loadPlan(cid, ym);
  const P0 = PLAN[k], items = P0.items.slice(), budgets = P0.meta.budgets || {}, cu = cur(c);
  if (!items.length && !Object.keys(budgets).length) return toast("الخطة فاضية، ضيف حملات الأول");
  const win = window.open("", "_blank"); if (!win) return toast("المتصفح منع الصفحة، اسمح بالـ Pop-ups للسيستم");
  const E = x => esc(x == null ? "" : String(x)), N = v => (+v || 0).toLocaleString("en-US", { maximumFractionDigits:0 });
  const M = v => `<span class="num">${N(v)}</span> <span class="cu">${E(cu === "SAR" ? "ر.س" : cu === "EGP" ? "ج.م" : cu)}</span>`;
  const platsL = [...new Set([...plats(c).map(p => p.name), ...items.map(i => i.platform)])].filter(p => items.some(i => i.platform === p) || +budgets[p] > 0);
  const budOf = p => +budgets[p] > 0 ? +budgets[p] : 0, dayOf = p => items.filter(i => i.platform === p).reduce((a, i) => a + dailyOf(i), 0);
  const MB = i => +i.budget ? `${M(i.budget)} <span class="bt">يومي</span>` : "", totD = platsL.reduce((a, p) => a + dayOf(p), 0);
  const tot = platsL.reduce((a, p) => a + budOf(p), 0), pct = p => tot ? Math.round(budOf(p) / tot * 100) : 0;
  const byP = p => items.filter(i => i.platform === p).sort((a, b) => (FUN_ORDER[a.funnel] ?? 3) - (FUN_ORDER[b.funnel] ?? 3) || (a.sort || 0) - (b.sort || 0));
  const logo = c.logo_url ? `<img class="clogo" src="${E(c.logo_url)}">` : `<div class="clogo ph">${E((c.name || "?").slice(0,1))}</div>`;
  const pcol = p => { const v = PCOLOR(p); return v.startsWith("var") ? "#111a1f" : v; };
  const pb = p => `<span class="pb" style="background:${pcol(p)}">${E((BADGE[String(p).toLowerCase().replace(/\s+/g,"")] || [0, String(p).charAt(0)])[1])}</span>`;
  const title = i => i.name || [i.objective, i.funnel ? (FUNNEL_AR[i.funnel] || i.funnel).split(" · ")[0] : ""].filter(Boolean).join(" · ") || "حملة";
  const fun = f => f ? `<span class="fun f${FUN_ORDER[f] ?? 3}">${E(FUNNEL_AR[f] || f)}</span>` : "";
  const per = monthLabel(ym); let pg = 0; const foot = () => `<div class="foot">${ZLOCK(false)}<span>${E(c.name)} · ${E(per)} · <span class="num">${++pg}</span></span></div>`;
  const head = (n, sec, t) => `<div class="hd"><div><div class="eb">${String(n).padStart(2,"0")} / ${sec}</div><h1>${t}</h1></div>${logo}</div>`;
  // cover
  let html = `<section class="pg dark"><div class="cv">${logo}<div class="eb">MEDIA PLAN</div><h1 class="big">خطة الميديا</h1><div class="sub">${E(c.name)} · ${E(per)}</div><div class="sub2">${E(c.type === "store" ? "متجر إلكتروني" : "ليدز وحجوزات")} · ${platsL.map(E).join(" · ")}</div></div><div class="cvf">${ZLOCK(true)}<span>إعداد: زياد إبراهيم — Performance Media Buyer</span></div></section>`;
  // summary
  html += `<section class="pg">${head(1, "Summary", "ملخص الخطة")}<div class="tiles"><div class="tile hl"><span>ميزانية الشهر</span><b>${M(tot)}</b></div><div class="tile"><span>الصرف اليومي (مجموع الحملات)</span><b>${M(totD)}</b></div><div class="tile"><span>المنصات · الحملات</span><b class="num">${platsL.length} · ${items.length}</b></div><div class="tile"><span>شغالة / مخططة</span><b class="num">${items.filter(i => i.status === "live").length} / ${items.filter(i => i.status === "planned").length}</b></div></div>
    <div class="card"><div class="ct">توزيع الميزانية على المنصات</div><div class="split">${platsL.map(p => `<i style="width:${pct(p)}%;background:${pcol(p)}"></i>`).join("")}</div>
      <table class="tb"><tr><th>المنصة</th><th>الشهر</th><th>اليوم</th><th>النسبة</th><th>الحملات</th><th>الفانل</th></tr>${platsL.map(p => `<tr><td>${pb(p)} ${E(p)}</td><td>${budOf(p) ? M(budOf(p)) : "—"}</td><td>${dayOf(p) ? M(dayOf(p)) : "—"}</td><td class="num">${pct(p)}%</td><td class="num">${byP(p).length}</td><td>${[...new Set(byP(p).map(i => i.funnel).filter(Boolean))].map(fun).join(" ")}</td></tr>`).join("")}</table></div>${foot()}</section>`;
  // tree
  html += `<section class="pg">${head(2, "Structure", "خريطة الحملات")}<div class="tree"><div class="root">${logo}<div><b>${E(c.name)}</b><span><bdi>${M(tot)} شهري</bdi> · <bdi>${M(totD)} يومي</bdi></span></div></div><div class="br" style="--n:${platsL.length}">${platsL.map(p => `<div class="col"><div class="pn" style="border-color:${pcol(p)}">${pb(p)}<div><b>${E(p)}</b><span><bdi>${budOf(p) ? M(budOf(p)) : "—"} شهري</bdi>${tot ? ` · <bdi class="num">${pct(p)}%</bdi>` : ""}</span><span><bdi>${dayOf(p) ? M(dayOf(p)) : "—"} يومي</bdi></span></div></div><div class="kids">${byP(p).map(i => `<div class="cn"><b dir="auto">${E(title(i))}</b><div class="meta">${fun(i.funnel)}${i.objective ? `<span dir="auto">${E(i.objective)}</span>` : ""}</div>${i.ad_format ? `<div class="sm" dir="auto">${E(i.ad_format)}</div>` : ""}${+i.budget ? `<div class="sm">${MB(i)}</div>` : ""}</div>`).join("") || `<div class="cn empty">مفيش حملات</div>`}</div></div>`).join("")}</div></div>${foot()}</section>`;
  // detail per platform
  let n = 3;
  for (const p of platsL) {
    const list = byP(p); if (!list.length) continue;
    html += `<section class="pg">${head(n++, E(p), `${pb(p)} ${E(p)} <span class="hb"><bdi>${budOf(p) ? M(budOf(p)) : "—"} شهري</bdi> · <bdi>${dayOf(p) ? M(dayOf(p)) : "—"} يومي</bdi></span>`)}<div class="grid">${list.map(i => {
      const row = (l, v, ltr) => v ? `<div class="fr"><span>${l}</span><div ${ltr ? 'dir="ltr" class="ltr"' : 'dir="auto"'}>${E(v)}</div></div>` : "";
      return `<div class="card camp"><div class="ch"><b dir="auto">${E(title(i))}</b>${+i.budget ? `<span class="cb">${MB(i)}</span>` : ""}</div><div class="meta">${fun(i.funnel)}${i.goal ? `<span>الهدف: ${E(i.goal)}</span>` : ""}${i.objective ? `<span>${E(i.objective)}</span>` : ""}${i.ad_format ? `<span>${E(i.ad_format)}</span>` : ""}</div>
        ${row("الأوديانس", i.audience)}${row("الستراكشر", i.structure)}${planLinks(i).filter(l => l.url).map((l, x, a) => row(l.label || (a.length > 1 ? `لاندنج ${x + 1}` : "اللاندنج"), l.url, true)).join("")}${(i.extra || []).map(x => row(E(x.label || "—"), x.value)).join("")}${row("ملاحظات", i.notes)}</div>`;
    }).join("")}</div>${foot()}</section>`;
  }
  if (P0.meta.notes || P0.meta.ideas) html += `<section class="pg">${head(n++, "Notes", "ملاحظات وأفكار")}<div class="two">${P0.meta.notes ? `<div class="card"><div class="ct">ملاحظات الخطة</div><div class="pre" dir="auto">${E(P0.meta.notes)}</div></div>` : ""}${P0.meta.ideas ? `<div class="card"><div class="ct">أفكار</div><div class="pre" dir="auto">${E(P0.meta.ideas)}</div></div>` : ""}</div>${foot()}</section>`;
  const css = `@page{size:A4 landscape;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#888;font-family:Tajawal,sans-serif;color:#111a1f}.num,.eb,.cu{font-family:'IBM Plex Mono',monospace}
.pg{width:297mm;height:210mm;background:#f5f4ef;margin:0 auto 10px;padding:14mm 16mm 22mm;position:relative;overflow:hidden;page-break-after:always;display:flex;flex-direction:column}
.pg.dark{background:#0e1418;color:#eef1ec;justify-content:space-between}
@media print{body{background:none}.pg{margin:0}}
.lock{display:flex;align-items:center;gap:8px}.lock b{display:block;font-size:14px}.lock span{font-size:10px;color:#535e67;letter-spacing:.04em}.dark .lock span{color:#9aa6a0}
.cv{margin-top:18mm}.cv .clogo{width:30mm;height:30mm;margin-bottom:10mm}.cv .eb{color:#3fc1a9;font-size:14px;letter-spacing:.2em}.big{font-size:64px;margin:4px 0 8px;line-height:1.1}.sub{font-size:26px;font-weight:700}.sub2{font-size:16px;color:#9aa6a0;margin-top:6px}
.cvf{display:flex;flex-direction:row-reverse;justify-content:space-between;align-items:center;font-size:13px;color:#9aa6a0}
.hd{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8mm}.hd .eb{color:#0b5d57;font-size:12px;letter-spacing:.12em}.hd h1{font-size:32px;margin:2px 0 0;display:flex;align-items:center;gap:10px}.hb{font-size:18px;color:#535e67;font-weight:500;margin-inline-start:8px}
.clogo{width:18mm;height:18mm;border-radius:10px;object-fit:contain;background:#fff;border:1px solid #d6d4cb;padding:4px}.clogo.ph{display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;color:#0b5d57}
.foot{position:absolute;bottom:8mm;left:16mm;right:16mm;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#535e67;flex-direction:row-reverse}
.bt{font-size:.85em;font-weight:500}.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:10px}.tile{background:#fff;border:1px solid #d6d4cb;border-radius:12px;padding:14px 16px}.tile span{font-size:13px;color:#535e67;display:block}.tile b{font-size:30px;display:block;margin-top:4px}.tile.hl b{background:#c8f04a;display:inline-block;padding:0 8px;border-radius:6px;white-space:nowrap}
.card{background:#fff;border:1px solid #d6d4cb;border-radius:12px;padding:14px 16px}.ct{font-weight:700;margin-bottom:10px}
.split{display:flex;height:14px;border-radius:99px;overflow:hidden;margin-bottom:12px;background:#eee}
.tb{width:100%;border-collapse:collapse;font-size:14px}.tb th{text-align:right;color:#535e67;font-weight:500;font-size:12px;border-bottom:1px solid #d6d4cb;padding:6px}.tb td{padding:8px 6px;border-bottom:1px solid #eeede7}
.pb{display:inline-flex;width:22px;height:22px;border-radius:6px;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:800;font-family:'IBM Plex Mono',monospace;vertical-align:middle}
.fun{font-size:11px;padding:2px 8px;border-radius:99px;white-space:nowrap}.fun.f0{background:#dcebe7;color:#0b5d57}.fun.f1{background:#fff1cc;color:#8a6100}.fun.f2{background:#fbe0dd;color:#a5281b}.fun.f3{background:#eee;color:#535e67}
.tree{flex:1;display:flex;flex-direction:column;align-items:center}
.root{display:flex;align-items:center;gap:10px;background:#0e1418;color:#eef1ec;border-radius:12px;padding:10px 18px}.root .clogo{width:12mm;height:12mm}.root b{display:block;font-size:18px}.root span{font-size:13px;color:#9aa6a0}
.br{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:10px;width:100%;margin-top:22px;position:relative}
.br::before{content:"";position:absolute;top:-12px;left:calc(50% / var(--n));right:calc(50% / var(--n));border-top:2px solid #0b5d57}
.root{position:relative}.root::after{content:"";position:absolute;bottom:-12px;left:50%;height:12px;border-left:2px solid #0b5d57}
.col{display:flex;flex-direction:column;align-items:stretch;position:relative}.col::before{content:"";position:absolute;top:-12px;left:50%;height:12px;border-left:2px solid #0b5d57}
.pn{display:flex;align-items:center;gap:8px;background:#fff;border:2px solid;border-radius:10px;padding:8px 10px}.pn b{display:block;font-size:15px}.pn>div>span{display:block;font-size:11.5px;color:#535e67}
.kids{position:relative;margin-top:10px;padding-inline-start:14px;display:flex;flex-direction:column;gap:7px}.kids::before{content:"";position:absolute;top:-10px;bottom:16px;inset-inline-start:4px;border-inline-start:2px solid #b9c8c4}
.cn{position:relative;background:#fff;border:1px solid #d6d4cb;border-radius:9px;padding:7px 9px;font-size:12.5px}.cn::before{content:"";position:absolute;top:14px;inset-inline-start:-10px;width:10px;border-top:2px solid #b9c8c4}.cn b{display:block;font-size:13px;margin-bottom:3px}.cn .meta{display:flex;flex-wrap:wrap;gap:4px;align-items:center;color:#535e67;font-size:11px}.cn .sm{color:#535e67;font-size:11px;margin-top:2px}.cn.empty{color:#999}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start}.camp{page-break-inside:avoid}
.ch{display:flex;justify-content:space-between;align-items:center;gap:8px}.ch b{font-size:16px}.cb{background:#c8f04a;border-radius:6px;padding:1px 8px;font-size:13px;font-weight:700}
.camp .meta{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 4px;font-size:11.5px;color:#535e67}.camp .meta span:not(.fun){background:#f5f4ef;border-radius:99px;padding:2px 8px}
.fr{display:grid;grid-template-columns:22mm 1fr;gap:8px;padding:5px 0;border-top:1px dashed #e3e1d8;font-size:12.5px}.fr>span{color:#535e67;font-size:11.5px}.fr>div{white-space:pre-wrap;word-break:break-word;text-align:right}.fr .ltr{font-family:'IBM Plex Mono',monospace;font-size:11px;color:#0b5d57;text-align:left}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pre{white-space:pre-wrap;font-size:14px;line-height:1.7}
.bar{position:fixed;top:10px;left:10px;z-index:9;display:flex;gap:6px}.bar button{font:inherit;padding:8px 14px;border-radius:8px;border:0;background:#0b5d57;color:#fff;cursor:pointer}@media print{.bar{display:none}}`;
  win.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Media plan — ${E(c.name)} — ${E(per)}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;600&display=swap" rel="stylesheet"><style>${css}</style></head><body><div class="bar"><button onclick="print()">⬇ حفظ PDF</button></div>${html}<script>(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>setTimeout(()=>print(),400))<\/script></body></html>`);
  win.document.close();
}

/* budgets: every campaign budget is monthly or daily; platform budgets are stored monthly */
const dim = ym => new Date(+ym.slice(0,4), +ym.slice(5,7), 0).getDate();
const dailyOf = i => +i.budget || 0;
function budTxt(i, ym, cu){ return +i.budget ? `${money("", i.budget, cu, 0)} يومي` : ""; }
function _bdSync(src, ym){ const d = dim(ym), m = $("#bdM"), dd = $("#bdD"); if (src === "m") dd.value = m.value === "" ? "" : Math.round(+m.value / d); else m.value = dd.value === "" ? "" : Math.round(+dd.value * d); }
function piBudHint(ym){ const v = +$("#piBud").value, t = (document.querySelector('input[name="piBT"]:checked') || {}).value, d = dim(ym), h = $("#piBudH"); if (!h) return;
  h.textContent = !v ? "" : t === "daily" ? `يعني حوالي ${fmt(v * d)} في الشهر (${d} يوم)` : `يعني حوالي ${fmt(v / d)} في اليوم (${d} يوم)`; }


/* ================= Visa vault (admin only, encrypted in the browser with Zyad's passphrase) ================= */
let VAULT, VKEY = null, VLOCKT = null, CARDS = {}, VSHOW = {};
const b64 = u8 => btoa(String.fromCharCode(...new Uint8Array(u8))), ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function vDerive(pass, salt){ const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name:"PBKDF2", salt: ub64(salt), iterations: 250000, hash:"SHA-256" }, base, { name:"AES-GCM", length:256 }, false, ["encrypt","decrypt"]); }
async function vEnc(key, obj){ const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name:"AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj))); return { iv: b64(iv), ct: b64(ct) }; }
async function vDec(key, e){ const pt = await crypto.subtle.decrypt({ name:"AES-GCM", iv: ub64(e.iv) }, key, ub64(e.ct)); return JSON.parse(new TextDecoder().decode(pt)); }
async function loadVault(){ try { const r = await q(sb.from("app_settings").select("*").eq("k", "card_vault"), "vault"); VAULT = r[0] ? r[0].v : null; } catch(e){ VAULT = null; toast("مقدرتش أفتح الخزنة: " + (e.message || e)); } render(); }
async function loadCards(cid, force){ if (CARDS[cid] && !force) return; try { const rows = await q(sb.from("client_cards").select("*").eq("client_id", cid).order("created_at"), "cards"); CARDS[cid] = rows.map(r => ({ ...r, dec: null })); if (VKEY) await decCards(cid); } catch(e){ CARDS[cid] = []; toast("مقدرتش أجيب الكروت: " + (e.message || e)); } render(); }
async function decCards(cid){ for (const r of CARDS[cid] || []) { try { r.dec = await vDec(VKEY, r.enc); } catch(e){ r.dec = { err:true }; } } }
function vTouch(){ clearTimeout(VLOCKT); VLOCKT = setTimeout(() => vLock(true), 15 * 60 * 1000); }
function vLock(auto){ VKEY = null; VSHOW = {}; Object.values(CARDS).forEach(l => l.forEach(r => r.dec = null)); Object.values(ACC).forEach(l => l.forEach(r => r.dec = null)); ASHOW = {}; clearTimeout(VLOCKT); render(); if (auto) toast("الفيزا اتقفلت لوحدها بعد 15 دقيقة 🔒"); }
function visaView(c){
  let h = `<div class="cv-head"><div><h2>Visa</h2><div class="ph-sub">${isAdmin() ? "كروت العميل · ليك انت بس، والفريق مش بيشوفها إلا اللي إنت مدّيله الصلاحية" : "كروت العميل · قراية ونسخ بس"}</div></div>${VKEY ? `<div class="row" style="gap:6px"><button class="btn sm ghost" onclick="vLock()">🔒 اقفل</button>${isAdmin() ? `<button class="btn sm primary" onclick="openCard('${c.id}')">+ فيزا</button>` : ""}</div>` : ""}</div>`;
  if (VAULT === undefined) { loadVault(); return h + `<div class="card empty">بيحمّل…</div>`; }
  if (!VAULT && !isAdmin()) return h + `<div class="card empty">زياد لسه ماعملش كلمة سر للفيزا.</div>`;
  if (!VAULT) return h + `<div class="vbox"><h3>اعمل كلمة سر للفيزا</h3><p class="small muted">بيانات الكروت بتتشفّر بكلمة السر دي قبل ما تتحفظ، فحتى لو حد وصل للسيرفر مش هيقدر يقراها. خليها غير باسورد السيستم واحفظها عندك، <b>لو نسيتها الكروت المتسجلة مش هترجع</b> وهتحتاج تدخلها تاني.</p>
    <label class="f">كلمة السر (8 حروف على الأقل)</label><input class="inp" type="password" id="vp1" autocomplete="new-password">
    <label class="f">اكتبها تاني</label><input class="inp" type="password" id="vp2" autocomplete="new-password" onkeydown="if(event.key==='Enter')vSetup()">
    <button class="btn primary" style="margin-top:12px" onclick="vSetup()">احفظ كلمة السر</button></div>`;
  if (!VKEY) return h + `<div class="vbox"><h3>🔒 الفيزا مقفولة</h3><p class="small muted">اكتب كلمة سر الفيزا علشان تشوف الكروت. بتتقفل لوحدها بعد 15 دقيقة أو لما تقفل الصفحة.</p>
    <input class="inp" type="password" id="vpU" autocomplete="current-password" placeholder="كلمة سر الفيزا" onkeydown="if(event.key==='Enter')vUnlock('${c.id}')"><div class="row" style="margin-top:10px;gap:8px"><button class="btn primary" onclick="vUnlock('${c.id}')">افتح</button><span class="spacer"></span>${isAdmin() ? "" : "<span class=\"tiny muted\">كلمة السر خدها من زياد</span>"}<a href="#" class="tiny muted" style="${isAdmin() ? "" : "display:none"}" onclick="vForgot();return false">نسيت كلمة السر؟</a></div>
    ${CARDS[c.id] && CARDS[c.id].length ? `<div class="tiny muted" style="margin-top:12px">${CARDS[c.id].length} ${CARDS[c.id].length === 1 ? "كارت" : "كروت"} متسجلة: ${CARDS[c.id].map(r => `${esc(r.label || "فيزا")} •••• ${esc(r.last4 || "")}`).join(" · ")}</div>` : ""}</div>`;
  if (!CARDS[c.id]) { loadCards(c.id); return h + `<div class="card empty">بيحمّل…</div>`; }
  vTouch();
  const list = CARDS[c.id];
  if (!list.length && !isAdmin()) return h + `<div class="card empty">مفيش كروت متسجلة للعميل ده.</div>`;
  if (!list.length) return h + `<div class="mp-empty"><h3>مفيش كروت لسه</h3><p class="small muted">ضيف فيزا العميل: الاسم على الكارت، والرقم، وتاريخ الانتهاء، والـ CVV.</p><button class="btn primary" onclick="openCard('${c.id}')">+ أضف فيزا</button></div>`;
  return h + `<div class="vgrid">${list.map(r => visaCard(c, r)).join("")}</div><div class="tiny muted" style="margin-top:10px">🔒 كل البيانات متشفّرة بكلمة سر الفيزا.${isAdmin() ? ` <a href="#" onclick="vChangePass('${c.id}');return false">غيّر كلمة السر</a>` : ""}</div>`;
}
function visaCard(c, r){
  const d = r.dec || {}, sh = VSHOW[r.id], num = String(d.number || "").replace(/\D/g, "");
  if (d.err) return `<div class="vcard"><b>${esc(r.label || "فيزا")}</b><div class="small">مقدرتش أفك الكارت ده بكلمة السر دي.</div></div>`;
  const grp = n => n.replace(/(.{4})/g, "$1 ").trim(), masked = "•••• •••• •••• " + (r.last4 || num.slice(-4));
  const cp = (v, l) => `<button class="vcp" title="انسخ ${l}" onclick="event.stopPropagation();vCopy('${btoa(unescape(encodeURIComponent(v || "")))}','${l}')">⧉</button>`;
  return `<div class="vwrap"><div class="vcard">
      <div class="vrow"><span class="vlab" dir="auto">${esc(r.label || "فيزا")}</span><span class="vbrand">${/^4/.test(num) ? "VISA" : /^(5[1-5]|2[2-7])/.test(num) ? "Mastercard" : /^3[47]/.test(num) ? "AMEX" : "CARD"}</span></div>
      <div class="vnum" dir="ltr">${sh ? grp(num) : masked} ${cp(num, "الرقم")}</div>
      <div class="vrow2" dir="ltr"><div><span>CARD HOLDER</span><b>${esc(d.name || "—")} ${d.name ? cp(d.name, "الاسم") : ""}</b></div><div><span>EXPIRES</span><b>${esc(d.exp || "—")} ${d.exp ? cp(d.exp, "التاريخ") : ""}</b></div><div><span>CVV</span><b>${sh ? esc(d.cvv || "—") : "•••"} ${d.cvv ? cp(d.cvv, "الـ CVV") : ""}</b></div></div>
    </div>
    ${d.note ? `<div class="small muted" dir="auto" style="margin:6px 2px 0">${esc(d.note)}</div>` : ""}
    <div class="row" style="gap:6px;margin-top:8px"><button class="btn xs" onclick="VSHOW['${r.id}']=!VSHOW['${r.id}'];render()">${sh ? "🙈 اخفي" : "👁 اظهر"}</button>${isAdmin() ? `<button class="btn xs ghost" onclick="openCard('${c.id}','${r.id}')">✏️ تعديل</button><span class="spacer"></span><button class="btn xs ghost" onclick="delCard('${c.id}','${r.id}')">🗑</button>` : ""}</div></div>`;
}
function vCopy(b, l){ const v = decodeURIComponent(escape(atob(b))); navigator.clipboard.writeText(v).then(() => { toast(`اتنسخ ${l} ✓`); }, () => toast("مقدرتش أنسخ")); vTouch(); }
async function vSetup(){
  const a = $("#vp1").value, b = $("#vp2").value; if (a.length < 8) return toast("كلمة السر لازم 8 حروف على الأقل"); if (a !== b) return toast("الكلمتين مش زي بعض");
  const salt = b64(crypto.getRandomValues(new Uint8Array(16))), key = await vDerive(a, salt), check = await vEnc(key, { ok:"zyad-vault" });
  try { await q(sb.from("app_settings").upsert({ k:"card_vault", v:{ salt, check }, updated_at: new Date().toISOString() }), "vset"); VAULT = { salt, check }; VKEY = key; toast("اتعملت ✓ الفيزا مفتوحة دلوقتي"); render(); } catch(e){ toast("ماتحفظتش: " + (e.message || e)); }
}
async function vUnlock(cid){
  const p = $("#vpU").value; if (!p) return; try { const key = await vDerive(p, VAULT.salt); await vDec(key, VAULT.check); VKEY = key; for (const k in CARDS) await decCards(k); for (const k in ACC) await decAcc(k); vTouch(); render(); }
  catch(e){ toast("كلمة السر غلط"); $("#vpU").value = ""; $("#vpU").focus(); }
}
function vForgot(){ openModal(`<h2>نسيت كلمة سر الفيزا؟</h2><p class="small">مفيش طريقة ترجّعها، لأن الكروت متشفّرة بيها ومحدش غيرك يعرفها. تقدر تعمل كلمة سر جديدة، بس <b>كل الكروت والـ Access المتسجلين عند كل العملاء هيتمسحوا</b> وهتحتاج تدخلها تاني.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا، هفتكرها</button><button class="btn danger" onclick="vReset()">امسح الكروت واعمل كلمة جديدة</button></div>`); }
async function vReset(){ try { await q(sb.from("client_cards").delete().not("id", "is", null), "vrc"); await q(sb.from("client_access").delete().not("id", "is", null), "vra"); ACC = {}; await q(sb.from("app_settings").delete().eq("k", "card_vault"), "vrv"); VAULT = null; VKEY = null; CARDS = {}; closeModal(); toast("اتمسحت، اعمل كلمة سر جديدة"); render(); } catch(e){ toast("ماتمسحتش: " + (e.message || e)); } }
function vChangePass(cid){ openModal(`<h2>غيّر كلمة سر الفيزا</h2><label class="f">كلمة السر الجديدة</label><input class="inp" type="password" id="vn1" autocomplete="new-password"><label class="f">اكتبها تاني</label><input class="inp" type="password" id="vn2" autocomplete="new-password"><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="vDoChange()">غيّر</button></div>`); }
async function vDoChange(){
  const a = $("#vn1").value, b = $("#vn2").value; if (a.length < 8) return toast("8 حروف على الأقل"); if (a !== b) return toast("الكلمتين مش زي بعض");
  try { const all = await q(sb.from("client_cards").select("*"), "vall"); const plain = []; for (const r of all) plain.push([r, await vDec(VKEY, r.enc)]);
    const salt = b64(crypto.getRandomValues(new Uint8Array(16))), key = await vDerive(a, salt);
    for (const [r, d] of plain) await q(sb.from("client_cards").update({ enc: await vEnc(key, d), updated_at: new Date().toISOString() }).eq("id", r.id), "vre");
    const allA = await q(sb.from("client_access").select("*"), "aall"); const plainA = []; for (const r of allA) plainA.push([r, await vDec(VKEY, r.enc)]);
    for (const [r, d] of plainA) await q(sb.from("client_access").update({ enc: await vEnc(key, d), updated_at: new Date().toISOString() }).eq("id", r.id), "are");
    await q(sb.from("app_settings").upsert({ k:"card_vault", v:{ salt, check: await vEnc(key, { ok:"zyad-vault" }) }, updated_at: new Date().toISOString() }), "vset2");
    VAULT = { salt }; VKEY = key; await loadVault(); CARDS = {}; ACC = {}; closeModal(); toast("اتغيّرت ✓"); render();
  } catch(e){ toast("ماتغيّرتش: " + (e.message || e)); }
}
function openCard(cid, id){
  const r = id ? CARDS[cid].find(x => x.id === id) : null, d = (r && r.dec) || {};
  openModal(`<h2>${id ? "تعديل الفيزا" : "فيزا جديدة"} · ${esc(clientById(cid).name)}</h2>
    <label class="f">اسمها عندك <span class="tiny muted">(اختياري)</span></label><input class="inp" id="vcL" dir="auto" value="${esc((r && r.label) || "")}" placeholder="مثلاً: فيزا سناب · الراجحي">
    <label class="f">الاسم على الكارت</label><input class="inp" id="vcN" dir="ltr" value="${esc(d.name || "")}" placeholder="MOHAMMED A ALI" autocomplete="off" style="text-transform:uppercase">
    <label class="f">رقم الكارت</label><input class="inp" id="vcR" dir="ltr" inputmode="numeric" value="${esc(String(d.number || "").replace(/(\d{4})(?=\d)/g, "$1 "))}" placeholder="0000 0000 0000 0000" autocomplete="off" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,19).replace(/(\\d{4})(?=\\d)/g,'$1 ')">
    <div class="two"><div><label class="f">تاريخ الانتهاء</label><input class="inp" id="vcE" dir="ltr" inputmode="numeric" value="${esc(d.exp || "")}" placeholder="MM/YY" autocomplete="off" oninput="let v=this.value.replace(/\\D/g,'').slice(0,4);this.value=v.length>2?v.slice(0,2)+'/'+v.slice(2):v"></div>
      <div><label class="f">CVV</label><input class="inp" id="vcC" dir="ltr" inputmode="numeric" type="password" value="${esc(d.cvv || "")}" placeholder="•••" autocomplete="off" oninput="this.value=this.value.replace(/\\D/g,'').slice(0,4)"></div></div>
    <label class="f">ملاحظة <span class="tiny muted">(اختياري)</span></label><input class="inp" id="vcT" dir="auto" value="${esc(d.note || "")}" placeholder="مثلاً: عليها أكونت سناب وتيك توك">
    <p class="tiny muted" style="margin:8px 0 0">🔒 بيتشفّر بكلمة سر الفيزا قبل ما يتحفظ.</p>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveCard('${cid}','${id || ""}')">حفظ</button></div>`);
}
async function saveCard(cid, id){
  if (!VKEY) { closeModal(); return toast("الفيزا اتقفلت، افتحها تاني"); }
  const num = $("#vcR").value.replace(/\D/g, ""), exp = $("#vcE").value.trim(), cvv = $("#vcC").value.trim();
  if (num.length < 12) return toast("رقم الكارت ناقص");
  if (exp && !/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) return toast("التاريخ لازم يبقى MM/YY");
  const d = { name: $("#vcN").value.trim().toUpperCase(), number: num, exp, cvv, note: $("#vcT").value.trim() };
  const row = { client_id: cid, label: $("#vcL").value.trim() || null, last4: num.slice(-4), enc: await vEnc(VKEY, d), updated_at: new Date().toISOString() };
  try { if (id) await q(sb.from("client_cards").update(row).eq("id", id), "cupd"); else await q(sb.from("client_cards").insert(row), "cins"); closeModal(); toast("اتحفظت ✓"); await loadCards(cid, true); } catch(e){ toast("ماتحفظتش: " + (e.message || e)); }
}
function delCard(cid, id){ openModal(`<h2>تمسح الفيزا دي؟</h2><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا</button><button class="btn danger" onclick="doDelCard('${cid}','${id}')">امسح</button></div>`); }
async function doDelCard(cid, id){ try { await q(sb.from("client_cards").delete().eq("id", id), "cdel"); closeModal(); toast("اتمسحت"); await loadCards(cid, true); } catch(e){ toast("ماتمسحتش"); } }

/* ================= Access vault (admin only): logins per client, encrypted with the same Visa passphrase ================= */
let ACC = {}, ASHOW = {}, AFORM = null;
const ACC_K = {
  salla:  { l:"سلة", ic:"🛒", sub:"دخول لوحة تحكم سلة", u:"الإيميل أو رقم الجوال", url:"https://s.salla.sa/login" },
  social: { l:"منصات السوشيال والإعلانات", ic:"📱", sub:"Meta · TikTok · Snapchat · Google…", u:"الإيميل أو اليوزر" },
  email:  { l:"إيميلات", ic:"✉️", sub:"إيميل وباسوورد", u:"الإيميل" },
  other:  { l:"حاجات تانية", ic:"🔑", sub:"أي حاجة ليها دخول", u:"الإيميل أو اليوزر" }
};
const ACC_PLAT = ["Meta (Facebook / Instagram)", "Instagram", "TikTok", "Snapchat", "X (Twitter)", "YouTube", "Google Ads", "Google Merchant Center", "Google Analytics", "LinkedIn", "Pinterest", "Shopify", "Zid", "Other"];
async function loadAcc(cid, force){ if (ACC[cid] && !force) return; try { const rows = await q(sb.from("client_access").select("*").eq("client_id", cid).order("sort").order("created_at"), "acc"); ACC[cid] = rows.map(r => ({ ...r, dec: null })); if (VKEY) await decAcc(cid); } catch(e){ ACC[cid] = []; toast("مقدرتش أجيب الـ Access: " + (e.message || e)); } render(); }
async function decAcc(cid){ for (const r of ACC[cid] || []) { try { r.dec = await vDec(VKEY, r.enc); } catch(e){ r.dec = { err:true }; } } }
function accTitle(r){ const d = r.dec || {}; return r.kind === "salla" ? "سلة" + (r.label ? " · " + r.label : "") : r.kind === "social" ? (d.plat === "Other" ? (d.name || "منصة") : (d.plat || "منصة")) + (r.label ? " · " + r.label : "") : (r.kind === "email" ? (r.label || d.user || "إيميل") : (d.name || r.label || "دخول")); }
function accessView(c){
  const add = k => `openAcc('${c.id}',null,'${k}')`;
  let h = `<div class="cv-head"><div><h2>Access</h2><div class="ph-sub">دخول سلة والمنصات والإيميلات · ليك انت بس، الفريق مش بيشوفها</div></div>${VKEY ? `<div class="row" style="gap:6px"><button class="btn sm ghost" onclick="vLock()">🔒 اقفل</button><button class="btn sm primary" onclick="${add("social")}">+ Access</button></div>` : ""}</div>`;
  if (VAULT === undefined) { loadVault(); return h + `<div class="card empty">بيحمّل…</div>`; }
  if (!VAULT) return h + `<div class="vbox"><h3>اعمل كلمة سر للخزنة</h3><p class="small muted">الإيميلات والباسووردات بتتشفّر بكلمة السر دي قبل ما تتحفظ (نفس كلمة سر الفيزا). خليها غير باسورد السيستم واحفظها عندك، <b>لو نسيتها البيانات مش هترجع</b>.</p>
    <label class="f">كلمة السر (8 حروف على الأقل)</label><input class="inp" type="password" id="vp1" autocomplete="new-password">
    <label class="f">اكتبها تاني</label><input class="inp" type="password" id="vp2" autocomplete="new-password" onkeydown="if(event.key==='Enter')vSetup()">
    <button class="btn primary" style="margin-top:12px" onclick="vSetup()">احفظ كلمة السر</button></div>`;
  if (!ACC[c.id]) { loadAcc(c.id); return h + `<div class="card empty">بيحمّل…</div>`; }
  const list = ACC[c.id];
  if (!VKEY) return h + `<div class="vbox"><h3>🔒 الـ Access مقفول</h3><p class="small muted">اكتب كلمة سر الفيزا (نفس الخزنة) علشان تشوف الإيميلات والباسووردات. بيتقفل لوحده بعد 15 دقيقة.</p>
    <input class="inp" type="password" id="vpU" autocomplete="current-password" placeholder="كلمة سر الخزنة" onkeydown="if(event.key==='Enter')vUnlock('${c.id}')"><div class="row" style="margin-top:10px;gap:8px"><button class="btn primary" onclick="vUnlock('${c.id}')">افتح</button><span class="spacer"></span><a href="#" class="tiny muted" onclick="vForgot();return false">نسيت كلمة السر؟</a></div>
    ${list.length ? `<div class="tiny muted" style="margin-top:12px">${list.length} دخول متسجل</div>` : ""}</div>`;
  vTouch();
  const quick = `<div class="acc-quick">${Object.entries(ACC_K).map(([k, t]) => `<button class="acc-q" onclick="${add(k)}"><span>${t.ic}</span><b>+ ${k === "salla" ? "دخول سلة" : k === "social" ? "منصة سوشيال" : k === "email" ? "إيميل وباسوورد" : "حاجة تانية"}</b><small>${t.sub}</small></button>`).join("")}</div>`;
  if (!list.length) return h + `<div class="mp-empty"><h3>مفيش Access لسه</h3><p class="small muted">ضيف دخول سلة، وحسابات المنصات، وإيميلات العميل. كله بيتشفّر قبل ما يتحفظ.</p></div>` + quick;
  let body = "";
  for (const [k, t] of Object.entries(ACC_K)) { const g = list.filter(r => (ACC_K[r.kind] ? r.kind : "other") === k); if (!g.length) continue;
    body += `<div class="acc-sec"><div class="acc-sh">${t.ic} ${t.l} <span class="tiny muted">${g.length}</span><span class="spacer"></span><button class="btn xs ghost" onclick="${add(k)}">+ ضيف</button></div><div class="acc-grid">${g.map(r => accCard(c, r)).join("")}</div></div>`; }
  return h + body + quick + `<div class="tiny muted" style="margin-top:10px">🔒 كل البيانات متشفّرة بكلمة سر الخزنة (نفس الفيزا).</div>`;
}
function accCard(c, r){
  const d = r.dec || {}, sh = ASHOW[r.id];
  if (d.err) return `<div class="acc-card"><b>${esc(r.label || "دخول")}</b><div class="small">مقدرتش أفك ده بكلمة السر دي.</div></div>`;
  const cp = (v, l) => v ? `<button class="vcp acc-cp" title="انسخ ${l}" onclick="event.stopPropagation();vCopy('${btoa(unescape(encodeURIComponent(v)))}','${l}')">⧉</button>` : "";
  const line = (l, v, secret) => v ? `<div class="acc-l"><span class="acc-lb">${esc(l)}</span><span class="acc-v" dir="ltr">${secret && !sh ? "••••••••" : esc(v)}</span>${cp(v, l)}</div>` : "";
  const url = d.url || (r.kind === "salla" ? ACC_K.salla.url : "");
  return `<div class="acc-card">
    <div class="acc-top"><b dir="auto">${esc(accTitle(r))}</b>${url ? `<a class="btn xs" href="${esc(/^https?:/i.test(url) ? url : "https://" + url)}" target="_blank" rel="noopener">افتح ↗</a>` : ""}</div>
    ${line(ACC_K[r.kind] ? ACC_K[r.kind].u : "اليوزر", d.user)}
    ${line("الباسوورد", d.pass, true)}
    ${(d.extra || []).map(x => line(x.label || "خانة", x.value, x.secret)).join("")}
    ${d.note ? `<div class="small muted" dir="auto" style="margin-top:6px;white-space:pre-wrap">${esc(d.note)}</div>` : ""}
    <div class="row" style="gap:6px;margin-top:10px">${d.pass || (d.extra || []).some(x => x.secret) ? `<button class="btn xs" onclick="ASHOW['${r.id}']=!ASHOW['${r.id}'];render()">${sh ? "🙈 اخفي" : "👁 اظهر"}</button>` : ""}<button class="btn xs ghost" onclick="openAcc('${c.id}','${r.id}')">✏️ تعديل</button><span class="spacer"></span><button class="btn xs ghost" onclick="delAcc('${c.id}','${r.id}')">🗑</button></div></div>`;
}
function openAcc(cid, id, kind){
  const r = id ? ACC[cid].find(x => x.id === id) : null, d = (r && r.dec) || {};
  AFORM = { cid, id, kind: r ? r.kind : (kind || "social"), extra: JSON.parse(JSON.stringify(d.extra || [])) };
  const k = AFORM.kind;
  openModal(`<h2>${id ? "تعديل" : "Access جديد"} · ${esc(clientById(cid).name)}</h2>
    <label class="f">النوع</label><select class="inp" id="acK" onchange="accKind(this.value)">${Object.entries(ACC_K).map(([kk, t]) => `<option value="${kk}" ${kk === k ? "selected" : ""}>${t.ic} ${kk === "salla" ? "سلة" : kk === "social" ? "منصة سوشيال / إعلانات" : kk === "email" ? "إيميل" : "حاجة تانية"}</option>`).join("")}</select>
    <div id="acPlatW" style="display:${k === "social" ? "block" : "none"}"><label class="f">المنصة</label><select class="inp" id="acP" onchange="$('#acNW').style.display=this.value==='Other'?'block':'none'">${ACC_PLAT.map(p => `<option ${p === (d.plat || "Meta (Facebook / Instagram)") ? "selected" : ""}>${p}</option>`).join("")}</select></div>
    <div id="acNW" style="display:${k === "other" || (k === "social" && d.plat === "Other") ? "block" : "none"}"><label class="f">اسمها</label><input class="inp" id="acN" dir="auto" value="${esc(d.name || "")}" placeholder="مثلاً: Shopify · هوستنجر · Canva"></div>
    <label class="f">اسمها عندك <span class="tiny muted">(اختياري)</span></label><input class="inp" id="acL" dir="auto" value="${esc((r && r.label) || "")}" placeholder="مثلاً: أكونت الإعلانات · إيميل المتجر">
    <label class="f" id="acUL">${esc((ACC_K[k] || ACC_K.other).u)}</label><input class="inp" id="acU" dir="ltr" value="${esc(d.user || "")}" autocomplete="off">
    <label class="f">الباسوورد</label><div class="row" style="gap:6px"><input class="inp" id="acW" dir="ltr" type="password" value="${esc(d.pass || "")}" autocomplete="new-password" style="flex:1"><button class="btn sm" type="button" onclick="const i=$('#acW');i.type=i.type==='password'?'text':'password'">👁</button></div>
    <label class="f">لينك الدخول <span class="tiny muted">(اختياري)</span></label><input class="inp" id="acR" dir="ltr" value="${esc(d.url || "")}" placeholder="${k === "salla" ? ACC_K.salla.url : "https://"}">
    <div id="acX"></div><button class="btn xs ghost" style="margin-top:8px" onclick="accXRead();AFORM.extra.push({label:'',value:'',secret:false});accXDraw()">+ خانة جديدة</button>
    <label class="f">ملاحظة <span class="tiny muted">(اختياري)</span></label><textarea class="inp" id="acT" dir="auto" rows="2" placeholder="مثلاً: الكود بيجي على جوال العميل · Business Manager ID">${esc(d.note || "")}</textarea>
    <p class="tiny muted" style="margin:8px 0 0">🔒 بيتشفّر بكلمة سر الخزنة قبل ما يتحفظ.</p>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveAcc()">حفظ</button></div>`);
  accXDraw();
}
function accKind(k){ AFORM.kind = k; $("#acPlatW").style.display = k === "social" ? "block" : "none"; $("#acNW").style.display = k === "other" || (k === "social" && $("#acP").value === "Other") ? "block" : "none"; $("#acUL").textContent = (ACC_K[k] || ACC_K.other).u; }
function accXDraw(){ $("#acX").innerHTML = AFORM.extra.map((x, i) => `<div class="row acc-xr" style="gap:6px;margin-top:8px"><input class="inp" data-x="l" dir="auto" value="${esc(x.label)}" placeholder="اسم الخانة (مثلاً: كود 2FA)" style="flex:1"><input class="inp" data-x="v" dir="ltr" type="${x.secret ? "password" : "text"}" value="${esc(x.value)}" placeholder="القيمة" style="flex:1.3"><label class="tiny" title="سرّية"><input type="checkbox" data-x="s" ${x.secret ? "checked" : ""}> سرّية</label><button class="btn xs ghost" onclick="accXRead();AFORM.extra.splice(${i},1);accXDraw()">✕</button></div>`).join(""); }
function accXRead(){ AFORM.extra = [...document.querySelectorAll("#acX .acc-xr")].map(el => ({ label: el.querySelector('[data-x=l]').value.trim(), value: el.querySelector('[data-x=v]').value, secret: el.querySelector('[data-x=s]').checked })); }
async function saveAcc(){
  if (!VKEY) { closeModal(); return toast("الخزنة اتقفلت، افتحها تاني"); }
  accXRead(); const { cid, id } = AFORM, kind = $("#acK").value;
  const d = { plat: kind === "social" ? $("#acP").value : "", name: $("#acN").value.trim(), user: $("#acU").value.trim(), pass: $("#acW").value, url: $("#acR").value.trim(), note: $("#acT").value.trim(), extra: AFORM.extra.filter(x => x.label || x.value) };
  if (kind === "other" && !d.name) return toast("اكتب اسمها");
  if (!d.user && !d.pass && !d.extra.length) return toast("اكتب الإيميل/اليوزر أو الباسوورد");
  const row = { client_id: cid, kind, label: $("#acL").value.trim() || null, enc: await vEnc(VKEY, d), updated_at: new Date().toISOString() };
  try { if (id) await q(sb.from("client_access").update(row).eq("id", id), "aupd"); else await q(sb.from("client_access").insert(row), "ains"); closeModal(); toast("اتحفظ ✓"); await loadAcc(cid, true); } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
function delAcc(cid, id){ openModal(`<h2>تمسح الدخول ده؟</h2><p class="small muted">مش هيرجع تاني.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا</button><button class="btn danger" onclick="doDelAcc('${cid}','${id}')">امسح</button></div>`); }
async function doDelAcc(cid, id){ try { await q(sb.from("client_access").delete().eq("id", id), "adel"); closeModal(); toast("اتمسح"); await loadAcc(cid, true); } catch(e){ toast("ماتمسحش"); } }

/* overview strip for team members who can see the whole client (e.g. CMO following with Zyad) */
function clientOverview(c, ym, rows, prev){
  const a = agg(rows), p = agg(prev || []), cu = cur(c), store = c.type === "store";
  const box = (l, v, d) => `<div><span class="tiny muted">${l}</span><b class="num">${v}</b>${d || ""}</div>`;
  const cells = store
    ? [box("المبيعات", a.sl ? money("", a.sl, cu, 0) : "—", deltaHtml(a.sl, p.sl, false)), box("الصرف", money("", a.s, cu, 0), deltaHtml(a.s, p.s, true)), box("ROAS", a.sl && a.s ? `<span class="hl">${fmt2(a.roas)}</span>` : "—", deltaHtml(a.roas, p.roas, false)), box("الأوردرات", fmt(a.o || a.po || 0))]
    : (() => { const ad = agg(adRows(rows)), pd = agg(adRows(prev || [])); return [box("الصرف", money("", ad.s, cu, 0), deltaHtml(ad.s, pd.s, true)), box("التحويلات", fmt(ad.conv), deltaHtml(ad.conv, pd.conv, false)), box("تكلفة التحويل", ad.cpl != null ? money("", ad.cpl, cu, 2) : "—", deltaHtml(ad.cpl, pd.cpl, true))]; })();
  return `<div class="ovw"><div class="ovw-h"><b>العميل كله · ${monthLabel(ym)}</b><a href="#" class="tiny" onclick="ui.cv=ui.cv||{};ui.cv['${c.id}']='total';render();window.scrollTo(0,0);return false">التفاصيل في Total ←</a></div><div class="ovw-g" style="grid-template-columns:repeat(${cells.length},1fr)">${cells.join("")}</div></div>`;
}

/* ================= Strategy: store + competitors analysis, Customer Avatar ================= */
let STR = {}, STRload = {};
async function loadStrat(cid, force){
  if (STRload[cid] && !force) return STRload[cid];
  STRload[cid] = (async () => { try { STR[cid] = await q(sb.from("strategy_items").select("*").eq("client_id", cid).order("sort").order("updated_at"), "strat"); } catch(e){ STR[cid] = []; toast("مقدرتش أجيب الاستراتيجي: " + (e.message || e)); } render(); })();
  return STRload[cid];
}
const strOf = (cid, kind) => (STR[cid] || []).filter(x => x.kind === kind);
const ST_RATE = { good:["كويس","ok"], mid:["متوسط","amb"], bad:["ضعيف","bad"] };
const ST_PRICE = { low:["رخيص"], avg:["متوسط"], high:["غالي"] };
const ST_CMP = { less:["أرخص مننا","bad"], same:["نفس سعرنا","grey"], more:["أغلى مننا","ok"] };
const ST_PLAT = ["Salla","Zid","Shopify","WordPress","برمجة خاصة"];
const ST_PAY = ["دفع أونلاين","الدفع عند الاستلام","Apple Pay","STC Pay","تحويل بنكي"];
const ST_INST = ["Tabby","Tamara","مفيش تقسيط"];
/* every field of a store, in order; used by the cards, the compare table and the form */
const ST_F = [
  { k:"platform", l:"المنصة" }, { k:"products", l:"بيبيع إيه" },
  { k:"speed", l:"سرعة الموقع", t:"rate" }, { k:"uiux", l:"UI & UX", t:"rate" },
  { k:"best", l:"البيست سيلر" }, { k:"best_url", l:"لينك البيست سيلر", t:"url" },
  { k:"img", l:"صور المنتجات", t:"rate" }, { k:"desc", l:"وصف المنتج", t:"rate" },
  { k:"price", l:"مستوى الأسعار", t:"price" }, { k:"cmp", l:"سعره مقارنة بينا", t:"cmp" },
  { k:"offers", l:"العروض" }, { k:"strengths", l:"نقط القوة" }, { k:"weak", l:"نقط الضعف" },
  { k:"pay", l:"طرق الدفع", t:"list" }, { k:"inst", l:"التقسيط", t:"list" }
];
const ST_AV = [
  { k:"age", l:"السن", ph:"مثلاً 20 - 40" }, { k:"gender", l:"النوع", t:"seg", o:["ذكر","أنثى","الاتنين"] },
  { k:"family", l:"وضعه في الأسرة", ph:"مثلاً أحد الأبناء أو زوج" }, { k:"region", l:"المنطقة", ph:"مثلاً الرياض، جدة، مكة، الدمام" },
  { k:"income", l:"مستوى الدخل", t:"seg", o:["منخفض","متوسط","متوسط لمرتفع","مرتفع"] }, { k:"living", l:"مستوى المعيشة", ph:"مثلاً متوسط وبيدوّر على العروض" },
  { k:"job", l:"الوظيفة", ph:"مثلاً طالب جامعي أو موظف" }, { k:"marital", l:"الحالة الاجتماعية", t:"seg", o:["أعزب","متجوز","الاتنين"] },
  { k:"why", l:"ليه بيشتري", t:"area", ph:"إيه اللي بيخليه يشتري المنتج" }, { k:"pains", l:"مشاكله ومخاوفه", t:"area", ph:"إيه اللي ممكن يخليه مايشتريش" },
  { k:"where", l:"موجود فين", t:"list", o:["Snapchat","TikTok","Instagram","X","YouTube","Google"] }
];

function strategyView(c){
  const edit = canEditPlan(c.id), tab = ["avatar","social","ads","kw","design","motion","shoot","offer"].includes(ui.stTab) ? ui.stTab : "store";
  const tb = (k, l) => `<button class="${tab === k ? "on" : ""}" onclick="ui.stTab='${k}';saveUi();render()">${l}</button>`;
  let h = `<div class="cv-head"><div><h2>Strategy</h2><div class="ph-sub">تحليل المتجر والمنافسين والسوشيال وأكونتات الإعلانات والعميل المستهدف وبحث الكلمات وأفكار التصميم والموشن والتصوير والعروض${edit ? "" : " · للعرض بس"}</div></div><button class="btn sm" onclick="openStratExport('${c.id}')" title="كل الاستراتيجي في ملف PDF بهويتك، صفحات عرضية زي البريزنتيشن">⬇ Export PDF</button></div>
    <div class="st-tabs">${tb("store", "المتجر والمنافسين")}${tb("social", "Social Media")}${tb("ads", "Advertising Account Analysis")}${tb("avatar", "Customer Avatar")}${tb("kw", "KW research")}${tb("design", "Design ideas")}${tb("motion", "Motion ideas")}${tb("shoot", "Shooting ideas")}${tb("offer", "Offers ideas")}</div>`;
  if (!(c.id in STR)) { loadStrat(c.id); return h + `<div class="card empty">بيحمّل…</div>`; }
  return h + (tab === "ads" ? adView(c, edit) : tab === "offer" ? ofView(c, edit) : tab === "shoot" ? shView(c, edit) : tab === "motion" ? moView(c, edit) : tab === "design" ? diView(c, edit) : tab === "kw" ? kwView(c, edit) : tab === "avatar" ? stAvatars(c, edit) : tab === "social" ? stSocial(c, edit) : stStores(c, edit));
}
/* ---- stores ---- */
const stSorted = cid => { const L = strOf(cid, "store"); return [...L.filter(x => x.data.self), ...L.filter(x => !x.data.self)]; };
function stVal(f, d, short){
  const v = d[f.k];
  if (v == null || v === "" || (Array.isArray(v) && !v.length)) return "";
  if (f.t === "rate") { const r = ST_RATE[v]; return r ? `<span class="chip ${r[1]}">${r[0]}</span>` : esc(v); }
  if (f.t === "price") return esc((ST_PRICE[v] || [v])[0]);
  if (f.t === "cmp") { const r = ST_CMP[v]; return r ? `<span class="chip ${r[1]}">${r[0]}</span>` : esc(v); }
  if (f.t === "list") return v.map(x => `<span class="st-tag">${esc(x)}</span>`).join("");
  if (f.t === "url") return `<a href="${esc(normUrl(v))}" target="_blank" rel="noopener" dir="ltr">${short ? "فتح ↗" : esc(v)}</a>`;
  return `<span dir="auto">${esc(v)}</span>`;
}
function stStores(c, edit){
  const L = stSorted(c.id), self = L.find(x => x.data.self), mode = ui.stMode === "table" ? "table" : "cards";
  const note = strOf(c.id, "store_note")[0], text = (note && note.data.text) || "";
  if (!L.length) return `<div class="mp-empty"><h3>لسه ماحللتش المتجر ولا المنافسين</h3><p class="small muted">ابدأ بمتجر ${esc(c.name)}، وبعدين ضيف المنافسين واحد واحد. هتقدر تقارنهم كلهم في جدول واحد.</p>
    ${edit ? `<div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn primary" onclick="openStore('${c.id}',null,1)">+ ابدأ بمتجر ${esc(c.name)}</button><button class="btn" onclick="openStore('${c.id}')">+ منافس</button></div>` : ""}</div>`;
  let h = `<div class="row" style="margin:0 0 12px;gap:6px"><div class="st-seg"><button class="${mode === "cards" ? "on" : ""}" onclick="ui.stMode='cards';saveUi();render()">كروت</button><button class="${mode === "table" ? "on" : ""}" onclick="ui.stMode='table';saveUi();render()">جدول مقارنة</button></div>
    <span class="tiny muted">${L.length - (self ? 1 : 0)} ${L.length - (self ? 1 : 0) === 1 ? "منافس" : "منافسين"}</span><span class="spacer"></span>
    ${edit && !self ? `<button class="btn sm" onclick="openStore('${c.id}',null,1)">+ متجر ${esc(c.name)}</button>` : ""}${edit ? `<button class="btn sm primary" onclick="openStore('${c.id}')">+ منافس</button>` : ""}</div>`;
  if (mode === "table") {
    h += `<div class="st-tbl"><table><thead><tr><th></th>${L.map(x => `<th class="${x.data.self ? "me" : ""}"><b dir="auto">${esc(x.data.name || "—")}</b>${x.data.self ? `<span class="st-me">متجرنا</span>` : ""}${x.data.url ? `<a href="${esc(normUrl(x.data.url))}" target="_blank" rel="noopener" class="tiny">الموقع ↗</a>` : ""}</th>`).join("")}</tr></thead><tbody>
      ${ST_F.filter(f => L.some(x => stVal(f, x.data))).map(f => `<tr><th>${f.l}</th>${L.map(x => `<td class="${x.data.self ? "me" : ""}">${f.k === "cmp" && x.data.self ? `<span class="muted">—</span>` : stVal(f, x.data, 1) || `<span class="muted">—</span>`}</td>`).join("")}</tr>`).join("")}
      ${[...new Set(L.flatMap(x => (x.data.extra || []).map(e => e.label).filter(Boolean)))].map(lb => `<tr><th dir="auto">${esc(lb)}</th>${L.map(x => { const e = (x.data.extra || []).find(e => e.label === lb); return `<td class="${x.data.self ? "me" : ""}">${e && e.value ? `<span dir="auto">${esc(e.value)}</span>` : `<span class="muted">—</span>`}</td>`; }).join("")}</tr>`).join("")}
      ${ST_SOC.filter(p => L.some(x => stSocOf(x.data, p.k))).map(p => `<tr><th><span class="soc-ic ${p.k}">${p.s}</span> ${p.l}</th>${L.map(x => `<td class="${x.data.self ? "me" : ""}">${stSocMini(stSocOf(x.data, p.k))}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div>`;
  } else {
    h += `<div class="st-grid">${L.map(x => stCard(c, x, edit)).join("")}${edit ? `<button class="st-addc" onclick="openStore('${c.id}')">+ منافس جديد</button>` : ""}</div>`;
  }
  h += `<div class="st-sum"><label class="f" style="margin-top:0">الخلاصة والفرص <span class="tiny muted">(إيه اللي طلعنا بيه من التحليل)</span></label>
    <textarea class="inp" dir="auto" rows="4" ${edit ? "" : "readonly"} placeholder="مثلاً: معظم المنافسين مفيش عندهم دفع عند الاستلام، وده نقطة قوة لينا نركز عليها في الإعلانات" onchange="saveStratNote('${c.id}',this.value)">${esc(text)}</textarea></div>`;
  return h;
}
function stCard(c, x, edit){
  const d = x.data, row = f => { const v = f.k === "cmp" && d.self ? "" : stVal(f, d); return v ? `<div class="st-f"><span>${f.l}</span><div>${v}</div></div>` : ""; };
  const rates = ["speed","uiux","img","desc"].map(k => ST_F.find(f => f.k === k)).filter(f => d[f.k]);
  const body = ST_F.filter(f => !["platform","speed","uiux","img","desc","cmp"].includes(f.k)).map(row).join("") + (d.extra || []).filter(e => e.value).map(e => `<div class="st-f"><span dir="auto">${esc(e.label || "خانة")}</span><div dir="auto">${esc(e.value)}</div></div>`).join("");
  return `<div class="st-card${d.self ? " me" : ""}">
    <div class="st-ch"><div style="flex:1;min-width:0"><b dir="auto">${esc(d.name || "—")}</b>${d.self ? `<span class="st-me">متجرنا</span>` : ""}
      <div class="tiny muted">${[d.platform ? `<bdi>${esc(d.platform)}</bdi>` : "", d.url ? `<a href="${esc(normUrl(d.url))}" target="_blank" rel="noopener" dir="ltr">${esc(String(d.url).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>` : ""].filter(Boolean).join(" · ")}</div></div>
      ${!d.self && ST_CMP[d.cmp] ? `<span class="chip ${ST_CMP[d.cmp][1]}">${ST_CMP[d.cmp][0]}</span>` : ""}</div>
    ${rates.length ? `<div class="st-rates">${rates.map(f => `<span><i>${f.l}</i>${stVal(f, d)}</span>`).join("")}</div>` : ""}
    <div class="st-body">${body || `<div class="small muted">مفيش تفاصيل لسه.</div>`}</div>
    ${stSocStrip(d)}
    ${edit ? `<div class="row st-act"><button class="btn xs" onclick="openStore('${c.id}','${x.id}')">✏️ تعديل</button><button class="btn xs" onclick="openSocial('${c.id}','${x.id}')">📱 السوشيال</button><span class="spacer"></span><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑 مسح</button></div>` : ""}</div>`;
}
const stRateInp = (k, v) => `<div class="seg-pick">${Object.entries(ST_RATE).map(([o, [l]]) => `<label><input type="radio" name="sf_${k}" value="${o}" ${v === o ? "checked" : ""}><span>${l}</span></label>`).join("")}<label><input type="radio" name="sf_${k}" value="" ${!v ? "checked" : ""}><span>مش متقيّم</span></label></div>`;
const stPickInp = (k, map, v) => `<div class="seg-pick">${Object.entries(map).map(([o, [l]]) => `<label><input type="radio" name="sf_${k}" value="${esc(o)}" ${v === o ? "checked" : ""}><span>${l}</span></label>`).join("")}<label><input type="radio" name="sf_${k}" value="" ${!v ? "checked" : ""}><span>مش محدد</span></label></div>`;
const stListInp = (k, opts, v) => { v = v || []; return `<div class="seg-pick">${[...new Set([...opts, ...v])].map(o => `<label><input type="checkbox" name="sf_${k}" value="${esc(o)}" ${v.includes(o) ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div>`; };
function openStore(cid, id, self){
  const c = clientById(cid), x = id ? strOf(cid, "store").find(s => s.id === id) : null;
  const d = x ? x.data : self ? { self:true, name: c.name, url: ((c.links || []).find(l => /^https?:|\./.test(l.url || "")) || {}).url || "" } : {};
  const isSelf = !!d.self, inp = (k, ph, ltr) => `<input class="inp" id="sf_${k}" dir="${ltr ? "ltr" : "auto"}" value="${esc(d[k] || "")}" placeholder="${ph || ""}">`, area = (k, ph) => `<textarea class="inp" id="sf_${k}" dir="auto" rows="2" placeholder="${ph || ""}">${esc(d[k] || "")}</textarea>`;
  openModal(`<h2>${x ? "تعديل" : "إضافة"} ${isSelf ? "متجرنا" : "منافس"}</h2>
    <div class="mp-form st-form">
      <div class="st-sec">الأساسيات</div>
      <div class="two"><div><label class="f">الاسم</label>${inp("name", isSelf ? "" : "مثلاً GNM")}</div><div><label class="f">لينك الموقع</label>${inp("url", "https://", 1)}</div></div>
      <label class="f">المنصة</label><input class="inp" id="sf_platform" dir="auto" list="stPlats" value="${esc(d.platform || "")}" placeholder="اختار أو اكتب"><datalist id="stPlats">${ST_PLAT.map(p => `<option value="${p}">`).join("")}</datalist>
      <label class="f">بيبيع إيه</label>${area("products", "مثلاً: تجميعات بي سي، شاشات، إكسسوارات ألعاب")}
      <div class="st-sec">الموقع</div>
      <div class="two"><div><label class="f">السرعة</label>${stRateInp("speed", d.speed)}</div><div><label class="f">UI & UX</label>${stRateInp("uiux", d.uiux)}</div></div>
      <div class="st-sec">المنتجات والأسعار</div>
      <div class="two"><div><label class="f">البيست سيلر</label>${inp("best", "اسم المنتج")}</div><div><label class="f">لينكه</label>${inp("best_url", "https://", 1)}</div></div>
      <div class="two"><div><label class="f">صور المنتجات</label>${stRateInp("img", d.img)}</div><div><label class="f">وصف المنتج</label>${stRateInp("desc", d.desc)}</div></div>
      <label class="f">مستوى الأسعار</label>${stPickInp("price", ST_PRICE, d.price)}
      ${isSelf ? "" : `<label class="f">سعره مقارنة بينا</label>${stPickInp("cmp", ST_CMP, d.cmp)}`}
      <div class="st-sec">العروض والمميزات</div>
      <label class="f">العروض</label>${area("offers", "مثلاً: خصومات على بعض المنتجات، شحن مجاني، اشتري تجميعة وخد شاشة")}
      <div class="two"><div><label class="f">نقط القوة</label>${area("strengths", "مثلاً: خدمة ما بعد البيع ممتازة")}</div><div><label class="f">نقط الضعف</label>${area("weak", "مثلاً: الموقع بطيء")}</div></div>
      <div class="st-sec">الدفع</div>
      <label class="f">طرق الدفع</label>${stListInp("pay", ST_PAY, d.pay)}
      <label class="f">التقسيط</label>${stListInp("inst", ST_INST, d.inst)}
      <div id="sfExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('sfExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveStore('${cid}','${id || ""}',${isSelf ? 1 : 0})">حفظ</button></div>`, true);
}
async function saveStore(cid, id, self){
  const g = k => ($("#sf_" + k) ? $("#sf_" + k).value.trim() : ""), r = k => (document.querySelector(`input[name="sf_${k}"]:checked`) || {}).value || "", cb = k => [...document.querySelectorAll(`input[name="sf_${k}"]:checked`)].map(i => i.value);
  const d = { self: !!self, name: g("name"), url: g("url"), platform: g("platform"), products: g("products"), speed: r("speed"), uiux: r("uiux"), best: g("best"), best_url: g("best_url"), img: r("img"), desc: r("desc"), price: r("price"), cmp: self ? "" : r("cmp"), offers: g("offers"), strengths: g("strengths"), weak: g("weak"), pay: cb("pay"), inst: cb("inst"), extra: dynRead("sfExtra", ["label","value"]).filter(x => x.label || x.value) };
  if (!d.name) return toast("اكتب اسم المتجر");
  const old = id ? ((strOf(cid, "store").find(s => s.id === id) || {}).data || {}) : {};
  await stSave(cid, id, "store", { ...old, ...d });
}
/* ---- avatars ---- */
function stAvatars(c, edit){
  const L = strOf(c.id, "avatar");
  if (!L.length) return `<div class="mp-empty"><h3>مين العميل اللي بنكلّمه؟</h3><p class="small muted">اعمل بروفايل للعميل المستهدف: سنه، ومنطقته، ودخله، وليه بيشتري. ممكن تعمل أكتر من واحد لو في أكتر من نوع عميل.</p>
    ${edit ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" onclick="openAvatar('${c.id}')">+ أول Avatar</button></div>` : ""}</div>`;
  return `<div class="st-grid">${L.map(x => { const d = x.data;
    const rows = ST_AV.map(f => { const v = d[f.k]; if (!v || (Array.isArray(v) && !v.length)) return ""; return `<div class="st-f"><span>${f.l}</span><div>${Array.isArray(v) ? v.map(t => `<span class="st-tag">${esc(t)}</span>`).join("") : `<span dir="auto">${esc(v)}</span>`}</div></div>`; }).join("") + (d.extra || []).filter(e => e.value).map(e => `<div class="st-f"><span dir="auto">${esc(e.label || "خانة")}</span><div dir="auto">${esc(e.value)}</div></div>`).join("");
    return `<div class="st-card"><div class="st-ch"><span class="st-av">${esc((d.name || "؟").trim().charAt(0))}</span><div style="flex:1;min-width:0"><b dir="auto">${esc(d.name || "Avatar")}</b><div class="tiny muted">${[d.gender, d.age, d.region].filter(Boolean).map(esc).join(" · ")}</div></div></div>
      <div class="st-body">${rows || `<div class="small muted">مفيش تفاصيل لسه.</div>`}</div>
      ${edit ? `<div class="row st-act"><button class="btn xs" onclick="openAvatar('${c.id}','${x.id}')">✏️ تعديل</button><button class="btn xs ghost" onclick="dupStrat('${c.id}','${x.id}')">⧉ نسخة</button><span class="spacer"></span><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑 مسح</button></div>` : ""}</div>`; }).join("")}
    ${edit ? `<button class="st-addc" onclick="openAvatar('${c.id}')">+ Avatar تاني</button>` : ""}</div>`;
}
function openAvatar(cid, id){
  const x = id ? strOf(cid, "avatar").find(s => s.id === id) : null, d = x ? x.data : {};
  const fld = f => f.t === "seg" ? `<div class="seg-pick">${f.o.map(o => `<label><input type="radio" name="sf_${f.k}" value="${o}" ${d[f.k] === o ? "checked" : ""}><span>${o}</span></label>`).join("")}<label><input type="radio" name="sf_${f.k}" value="" ${!d[f.k] ? "checked" : ""}><span>مش محدد</span></label></div>`
    : f.t === "list" ? stListInp(f.k, f.o, d[f.k]) : f.t === "area" ? `<textarea class="inp" id="sf_${f.k}" dir="auto" rows="2" placeholder="${f.ph || ""}">${esc(d[f.k] || "")}</textarea>` : `<input class="inp" id="sf_${f.k}" dir="auto" value="${esc(d[f.k] || "")}" placeholder="${f.ph || ""}">`;
  const half = ST_AV.filter(f => !f.t || f.t === "seg"), rest = ST_AV.filter(f => f.t === "area" || f.t === "list");
  let pairs = ""; for (let i = 0; i < half.length; i += 2) pairs += `<div class="two">${half.slice(i, i + 2).map(f => `<div><label class="f">${f.l}</label>${fld(f)}</div>`).join("")}</div>`;
  openModal(`<h2>${x ? "تعديل" : ""} Customer Avatar</h2>
    <div class="mp-form st-form">
      <label class="f">الاسم <span class="tiny muted">(اسم تتخيله للعميل، مثلاً بدر)</span></label><input class="inp" id="sf_name" dir="auto" value="${esc(d.name || "")}" placeholder="مثلاً بدر" autofocus>
      ${pairs}${rest.map(f => `<label class="f">${f.l}</label>${fld(f)}`).join("")}
      <div id="sfExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('sfExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveAvatar('${cid}','${id || ""}')">حفظ</button></div>`, true);
}
async function saveAvatar(cid, id){
  const d = { name: ($("#sf_name").value || "").trim() };
  for (const f of ST_AV) d[f.k] = f.t === "seg" ? ((document.querySelector(`input[name="sf_${f.k}"]:checked`) || {}).value || "") : f.t === "list" ? [...document.querySelectorAll(`input[name="sf_${f.k}"]:checked`)].map(i => i.value) : ($("#sf_" + f.k).value || "").trim();
  d.extra = dynRead("sfExtra", ["label","value"]).filter(x => x.label || x.value);
  await stSave(cid, id, "avatar", d);
}
/* ---- shared save / delete ---- */
async function stSave(cid, id, kind, data){
  try {
    if (id) await q(sb.from("strategy_items").update({ data, updated_at: new Date().toISOString() }).eq("id", id), "stupd");
    else await q(sb.from("strategy_items").insert({ client_id:cid, kind, data, sort: strOf(cid, kind).length }), "stins");
    closeModal(); toast("اتحفظ ✓"); await loadStrat(cid, true);
  } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function saveStratNote(cid, text, kind){
  kind = kind || "store_note"; const n = strOf(cid, kind)[0];
  try {
    if (n) { await q(sb.from("strategy_items").update({ data:{ text }, updated_at: new Date().toISOString() }).eq("id", n.id), "stnote"); n.data = { text }; }
    else { await q(sb.from("strategy_items").insert({ client_id:cid, kind, data:{ text } }), "stnotei"); await loadStrat(cid, true); }
    toast("اتحفظ ✓");
  } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function dupStrat(cid, id){ const x = (STR[cid] || []).find(s => s.id === id); if (!x) return; const data = JSON.parse(JSON.stringify(x.data)); data.name = (data.name || "") + " (نسخة)"; data.self = false; await stSave(cid, "", x.kind, data); }
function delStrat(cid, id){ const x = (STR[cid] || []).find(s => s.id === id); if (!x) return;
  openModal(`<h2>تمسح «${esc(x.data.name || "ده")}»؟</h2><p class="small muted">مش هينفع ترجّعه تاني.</p><div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">لا</button><button class="btn danger" onclick="doDelStrat('${cid}','${id}')">امسح</button></div>`); }
async function doDelStrat(cid, id){ try { await q(sb.from("strategy_items").delete().eq("id", id), "stdel"); closeModal(); toast("اتمسح"); await loadStrat(cid, true); } catch(e){ toast("ماتمسحش"); } }

/* ---- social media analysis (session 2): stored inside each store row as data.social = { ig:{has,url,fol,eng,media[],pct,note}, ... } ---- */
const ST_SOC = [ { k:"ig", l:"Instagram", s:"IG" }, { k:"tt", l:"TikTok", s:"TT" }, { k:"snap", l:"Snapchat", s:"SC" }, { k:"x", l:"X", s:"X" }, { k:"yt", l:"YouTube", s:"YT" } ];
const ST_ENG = { high:["عالي","ok"], mid:["متوسط","amb"], low:["ضعيف","bad"] };
const ST_MEDIA = ["UGC","Testimonial","Motion Video","Designs","Reels","Stories","تصوير منتجات","مسابقات"];
const stSocOf = (d, k) => { const v = ((d || {}).social || {})[k]; return v && (v.has === false || v.has === true || v.url || v.fol || v.eng || (v.media || []).length || v.pct || v.note) ? v : null; };
/* "26.5K" / "17,942" / "1.2م" -> number, for totals and the "highest" badge */
function stNum(v){ let t = String(v || "").trim().toLowerCase().replace(/[,،\s]/g, "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)); if (!t) return 0;
  const m = t.match(/^([\d.]+)(k|ك|الف|ألف|m|م|مليون)?/); if (!m) return 0; let n = parseFloat(m[1]) || 0;
  if (m[2]) n *= /k|ك|الف|ألف/.test(m[2]) ? 1e3 : 1e6; return Math.round(n); }
const stFmt = n => !n ? "" : n >= 1e6 ? (+(n / 1e6).toFixed(1)) + "M" : n >= 1e3 ? (+(n / 1e3).toFixed(1)) + "K" : String(n);
const stFol = v => { const n = stNum(v.fol); return n ? stFmt(n) : esc(v.fol || ""); };
/* tiny cell used in the store compare table */
function stSocMini(v){
  if (!v) return `<span class="muted">—</span>`;
  if (v.has === false) return `<span class="muted small">مش موجود</span>`;
  const e = ST_ENG[v.eng];
  return `<div class="soc-mini">${v.fol ? `<b dir="ltr">${stFol(v)}</b>` : ""}${e ? `<span class="chip ${e[1]}">${e[0]}</span>` : ""}${v.url ? `<a href="${esc(normUrl(v.url))}" target="_blank" rel="noopener" class="tiny">↗</a>` : ""}</div>${(v.media || []).length ? `<div class="tiny muted" dir="auto">${v.media.map(esc).join(" · ")}</div>` : ""}`;
}
/* strip of platform pills on each store card */
function stSocStrip(d){
  const L = ST_SOC.map(p => [p, stSocOf(d, p.k)]).filter(([, v]) => v);
  if (!L.length) return "";
  return `<div class="soc-strip">${L.map(([p, v]) => { const inner = `<span class="soc-ic ${p.k}">${p.s}</span>${v.has === false ? `<span class="muted">مش موجود</span>` : v.fol ? `<b dir="ltr">${stFol(v)}</b>` : ""}`;
    return v.url && v.has !== false ? `<a class="soc-pill" href="${esc(normUrl(v.url))}" target="_blank" rel="noopener" title="${p.l}">${inner}</a>` : `<span class="soc-pill${v.has === false ? " off" : ""}" title="${p.l}">${inner}</span>`; }).join("")}</div>`;
}
/* the Social Media tab: stores across, platforms down */
function stSocial(c, edit){
  const L = stSorted(c.id), note = strOf(c.id, "social_note")[0], text = (note && note.data.text) || "";
  if (!L.length) return `<div class="mp-empty"><h3>ضيف المتجر والمنافسين الأول</h3><p class="small muted">السوشيال بيتسجّل لكل متجر من اللي في تاب «المتجر والمنافسين». ضيفهم هناك وارجع هنا.</p>
    <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" onclick="ui.stTab='store';saveUi();render()">روح للمتجر والمنافسين</button></div></div>`;
  const best = {}; ST_SOC.forEach(p => { let m = 0, id = null; L.forEach(x => { const v = stSocOf(x.data, p.k); const n = v && v.has !== false ? stNum(v.fol) : 0; if (n > m) { m = n; id = x.id; } }); best[p.k] = id; });
  const cell = (x, p) => { const v = stSocOf(x.data, p.k), cls = x.data.self ? "me" : "", click = edit ? ` onclick="openSocial('${c.id}','${x.id}','${p.k}')" style="cursor:pointer" title="اضغط للتعديل"` : "";
    if (!v) return `<td class="${cls}"${click}>${edit ? `<span class="soc-add">+ ضيف</span>` : `<span class="muted">—</span>`}</td>`;
    if (v.has === false) return `<td class="${cls}"${click}><span class="muted small">مش موجود على ${p.l}</span></td>`;
    const e = ST_ENG[v.eng];
    return `<td class="${cls}"${click}><div class="soc-cell">
      <div class="soc-top">${v.fol ? `<b dir="ltr">${stFol(v)}</b><span class="tiny muted">متابع</span>` : `<span class="tiny muted">المتابعين مش متسجلين</span>`}${best[p.k] === x.id && L.length > 1 ? `<span class="soc-best">الأعلى</span>` : ""}</div>
      ${e ? `<div><span class="tiny muted">التفاعل</span> <span class="chip ${e[1]}">${e[0]}</span></div>` : ""}
      ${(v.media || []).length ? `<div>${v.media.map(t => `<span class="st-tag">${esc(t)}</span>`).join("")}${v.pct ? ` <span class="tiny muted">${esc(v.pct)}%</span>` : ""}</div>` : v.pct ? `<div class="tiny muted">${esc(v.pct)}%</div>` : ""}
      ${v.note ? `<div class="small" dir="auto">${esc(v.note)}</div>` : ""}
      ${v.url ? `<a href="${esc(normUrl(v.url))}" target="_blank" rel="noopener" class="tiny" onclick="event.stopPropagation()">افتح الحساب ↗</a>` : ""}</div></td>`; };
  const extras = [...new Set(L.flatMap(x => (x.data.social_extra || []).map(e => e.label).filter(Boolean)))];
  const tot = x => ST_SOC.reduce((a, p) => { const v = stSocOf(x.data, p.k); return a + (v && v.has !== false ? stNum(v.fol) : 0); }, 0);
  let h = `<p class="small muted" style="margin:0 0 10px">لكل متجر: الحساب على كل منصة، المتابعين، التفاعل ونوع المحتوى.${edit ? " اضغط على أي خانة عشان تعدّلها." : ""}</p>
    <div class="st-tbl soc-tbl"><table><thead><tr><th></th>${L.map(x => `<th class="${x.data.self ? "me" : ""}"><b dir="auto">${esc(x.data.name || "—")}</b>${x.data.self ? `<span class="st-me">متجرنا</span>` : ""}${edit ? `<button class="btn xs" style="margin-top:4px" onclick="openSocial('${c.id}','${x.id}')">✏️ تعديل</button>` : ""}</th>`).join("")}</tr></thead><tbody>
    ${ST_SOC.map(p => `<tr><th><span class="soc-ic ${p.k}">${p.s}</span> ${p.l}</th>${L.map(x => cell(x, p)).join("")}</tr>`).join("")}
    ${extras.map(lb => `<tr><th dir="auto">${esc(lb)}</th>${L.map(x => { const e = (x.data.social_extra || []).find(e => e.label === lb); return `<td class="${x.data.self ? "me" : ""}">${e && e.value ? `<span dir="auto">${esc(e.value)}</span>` : `<span class="muted">—</span>`}</td>`; }).join("")}</tr>`).join("")}
    <tr class="soc-tot"><th>إجمالي المتابعين</th>${L.map(x => { const n = tot(x); return `<td class="${x.data.self ? "me" : ""}">${n ? `<b dir="ltr">${stFmt(n)}</b>` : `<span class="muted">—</span>`}</td>`; }).join("")}</tr>
    </tbody></table></div>
    <div class="st-sum"><label class="f" style="margin-top:0">خلاصة السوشيال <span class="tiny muted">(إيه اللي شغال عند المنافسين وإيه الفرصة لينا)</span></label>
    <textarea class="inp" dir="auto" rows="4" ${edit ? "" : "readonly"} placeholder="مثلاً: أغلب المنافسين بيكسبوا بفيديوهات UGC على تيك توك، ومحدش شغال كويس على سناب" onchange="saveStratNote('${c.id}',this.value,'social_note')">${esc(text)}</textarea></div>`;
  return h;
}
function openSocial(cid, id, focus){
  const x = strOf(cid, "store").find(s => s.id === id); if (!x) return;
  const S = x.data.social || {};
  const sec = p => { const v = S[p.k] || {}; let has = v.has === false ? "no" : (v.has || v.url || v.fol || v.eng || (v.media || []).length || v.note) ? "yes" : ""; if (!has && p.k === focus) has = "yes";
    const custom = (v.media || []).filter(m => !ST_MEDIA.includes(m));
    return `<div class="soc-sec${has === "yes" ? "" : " off"}${has === "no" ? " no" : ""}" id="ss_${p.k}">
      <div class="soc-sh"><span class="soc-ic ${p.k}">${p.s}</span><b>${p.l}</b><span class="spacer"></span>
        <div class="seg-pick">${[["yes","موجود"],["no","مش موجود"],["","مش متشيّك"]].map(([o, l]) => `<label><input type="radio" name="sh_${p.k}" value="${o}" ${has === o ? "checked" : ""} onchange="const b=this.closest('.soc-sec');b.classList.toggle('off',this.value!=='yes');b.classList.toggle('no',this.value==='no')"><span>${l}</span></label>`).join("")}</div></div>
      <div class="soc-fields">
        <div class="two"><div><label class="f">لينك الحساب</label><input class="inp" id="su_${p.k}" dir="ltr" value="${esc(v.url || "")}" placeholder="https://" oninput="if(this.value){const r=document.querySelector('input[name=sh_${p.k}][value=yes]');r.checked=true;r.dispatchEvent(new Event('change'))}"></div>
          <div><label class="f">المتابعين</label><input class="inp" id="sfo_${p.k}" dir="ltr" value="${esc(v.fol || "")}" placeholder="26.5K"></div></div>
        <label class="f">التفاعل</label>${stPickInp("se_" + p.k, ST_ENG, v.eng).replace(/name="sf_se_/g, 'name="se_')}
        <label class="f">نوع المحتوى</label>${stListInp("sm_" + p.k, ST_MEDIA, (v.media || []).filter(m => ST_MEDIA.includes(m))).replace(/name="sf_sm_/g, 'name="sm_')}
        <div class="two"><div><label class="f">نوع تاني <span class="tiny muted">(افصل بفاصلة)</span></label><input class="inp" id="smo_${p.k}" dir="auto" value="${esc(custom.join("، "))}" placeholder="مثلاً كوميكس"></div>
          <div><label class="f">النسبة % <span class="tiny muted">(نسبة النوع ده من المحتوى)</span></label><input class="inp" id="sp_${p.k}" type="number" min="0" max="100" dir="ltr" value="${esc(v.pct || "")}" placeholder="50"></div></div>
        <label class="f">ملاحظة سريعة</label><textarea class="inp" id="sn_${p.k}" dir="auto" rows="2" placeholder="مثلاً: فيديوهات قليلة بس التفاعل عالي">${esc(v.note || "")}</textarea>
      </div></div>`; };
  openModal(`<h2>السوشيال: <bdi>${esc(x.data.name || "")}</bdi></h2>
    <p class="small muted" style="margin:-4px 0 8px">اختار «موجود» للمنصة تفتحلك خاناتها. املا اللي تعرفه بس.</p>
    <div class="mp-form st-form">${ST_SOC.map(sec).join("")}
      <div id="ssExtra" class="dyn" style="margin-top:10px">${(x.data.social_extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('ssExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveSocial('${cid}','${id}')">حفظ</button></div>`, true);
  if (focus) setTimeout(() => { const el = document.getElementById("ss_" + focus); if (el) { el.scrollIntoView({ block:"start" }); const i = el.querySelector("#su_" + focus); i && i.focus(); } }, 30);
}
async function saveSocial(cid, id){
  const x = strOf(cid, "store").find(s => s.id === id); if (!x) return;
  const g = k => ($("#" + k) ? $("#" + k).value.trim() : ""), social = {};
  for (const p of ST_SOC) {
    const h = (document.querySelector(`input[name="sh_${p.k}"]:checked`) || {}).value || "";
    if (h === "no") { social[p.k] = { has:false }; continue; }
    const media = [...document.querySelectorAll(`input[name="sm_${p.k}"]:checked`)].map(i => i.value).concat(g("smo_" + p.k).split(/[,،]/).map(t => t.trim()).filter(Boolean));
    const v = { url: g("su_" + p.k), fol: g("sfo_" + p.k), eng: (document.querySelector(`input[name="se_${p.k}"]:checked`) || {}).value || "", media, pct: g("sp_" + p.k), note: g("sn_" + p.k) };
    if (h === "yes" || v.url || v.fol || v.eng || media.length || v.pct || v.note) social[p.k] = { has:true, ...v };
  }
  await stSave(cid, id, "store", { ...x.data, social, social_extra: dynRead("ssExtra", ["label","value"]).filter(e => e.label || e.value) });
}

/* ---- KW research (session 3): one strategy_items row per keyword group, kind "kw_group",
   data = { name, kws:[{t,vol,comp,low,high,is,m3,yoy}], note, extra, sent:[{camp,cname,group,n,at}] }; summary note kind "kw_note" ---- */
const KW_COMP = { low:["Low","ok"], medium:["Medium","amb"], high:["High","bad"] };
const KW_COLS = [ { k:"vol", l:"البحث/شهر", ph:"2,400" }, { k:"comp", l:"المنافسة" }, { k:"low", l:"أقل Bid", ph:"0.48" }, { k:"high", l:"أعلى Bid", ph:"1.97" }, { k:"is", l:"Impr. share", ph:"18%" }, { k:"m3", l:"آخر 3 شهور", ph:"+21%" }, { k:"yoy", l:"YoY", ph:"+21%" } ];
const KW_MT = [ ["Exact","[كلمة]"], ["Phrase","\"كلمة\""], ["Broad","كلمة"] ];
function kwComp(v){ const t = String(v || "").trim().toLowerCase(); if (!t) return "";
  if (/high|عال|مرتفع|كبير/.test(t)) return "high"; if (/med|متوسط/.test(t)) return "medium"; if (/low|منخفض|قليل|ضعيف/.test(t)) return "low"; return t; }
const kwDig = v => String(v == null ? "" : v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫]/g, ".").replace(/[−–]/g, "-");
const kwPct = v => { const t = kwDig(v).trim(); return !t ? "" : /^[+-]?[\d.]+$/.test(t) ? t + "%" : t; };
function kwChg(v){ const t = kwPct(v); if (!t) return `<span class="muted">—</span>`; const n = parseFloat(t.replace(/[^\d.+-]/g, ""));
  return `<span class="kw-chg ${n > 0 ? "up" : n < 0 ? "down" : ""}" dir="ltr">${n > 0 && !/^\+/.test(t) ? "+" : ""}${esc(t)}</span>`; }
const kwBid = v => { const t = kwDig(v).trim().replace(/^(SAR|ر\.?س\.?|EGP|USD|\$)\s*/i, ""); return t; };
const kwVol = k => stNum(kwDig(k.vol));
const kwSum = L => L.reduce((a, k) => a + kwVol(k), 0);
const kwGroups = cid => strOf(cid, "kw_group");

function kwView(c, edit){
  const G = kwGroups(c.id), note = strOf(c.id, "kw_note")[0], text = (note && note.data.text) || "", cu = cur(c) || "ر.س";
  if (!G.length) return `<div class="mp-empty"><h3>لسه مفيش كلمات</h3><p class="small muted">اعمل مجموعات كلمات (كل مجموعة = Ad group بعدين): الكلمة، متوسط البحث، المنافسة، الـ Bid، والتغيير. تقدر تلصقها علطول من الشيت أو من Keyword Planner، ولما تخلص ابعت أي مجموعة لـ Ad group في حملة Search بضغطة.</p>
    ${edit ? `<div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn primary" onclick="openKwPaste('${c.id}')">📋 الصق كلمات</button><button class="btn" onclick="openKw('${c.id}')">+ مجموعة بإيدك</button></div>` : ""}</div>`;
  const all = G.flatMap(g => g.data.kws || []);
  let h = `<div class="row" style="margin:0 0 12px;gap:8px;flex-wrap:wrap"><div class="kw-stats"><span><b>${G.length}</b> ${G.length === 1 ? "مجموعة" : "مجموعات"}</span><span><b>${all.length}</b> كلمة</span><span><b dir="ltr">${stFmt(kwSum(all)) || "—"}</b> بحث/شهر</span></div><span class="spacer"></span>
    ${edit ? `<button class="btn sm" onclick="openKwSend('${c.id}','*')">🚀 ابعت الكل لحملة</button><button class="btn sm" onclick="openKwPaste('${c.id}')">📋 الصق كلمات</button><button class="btn sm primary" onclick="openKw('${c.id}')">+ مجموعة</button>` : ""}</div>`;
  h += G.map(x => { const d = x.data, K = d.kws || [], max = Math.max(1, ...K.map(kwVol));
    const sent = (d.sent || []).slice(-2).map(s => `<span class="kw-sent" title="${esc(new Date(s.at).toLocaleString("ar-EG"))}">✓ اتبعتت لـ <bdi>${esc(s.cname || "حملة")}</bdi> › <bdi>${esc(s.group || "")}</bdi></span>`).join("");
    return `<div class="kw-card"><div class="kw-ch"><div style="flex:1;min-width:0"><b dir="auto">${esc(d.name || "مجموعة")}</b>
        <div class="tiny muted">${K.length} كلمة${kwSum(K) ? ` · <bdi dir="ltr">${stFmt(kwSum(K))}</bdi> بحث/شهر` : ""}</div>${sent ? `<div class="kw-sents">${sent}</div>` : ""}</div>
      ${edit ? `<div class="row" style="gap:6px"><button class="btn xs primary" onclick="openKwSend('${c.id}','${x.id}')">🚀 ابعت لـ Ad group</button><button class="btn xs" onclick="openKw('${c.id}','${x.id}')">✏️ تعديل</button><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑</button></div>` : ""}</div>
      ${K.length ? `<div class="kw-tbl"><table><thead><tr><th>الكلمة</th>${KW_COLS.map(f => `<th>${f.k === "low" || f.k === "high" ? f.l + ` <span class="tiny muted">(${cu})</span>` : f.l}</th>`).join("")}</tr></thead><tbody>
        ${K.map(k => { const cm = KW_COMP[kwComp(k.comp)], v = kwVol(k);
          return `<tr><td dir="auto" class="kw-t">${esc(k.t)}</td>
            <td>${v ? `<div class="kw-vol"><b dir="ltr">${v.toLocaleString("en-US")}</b><i style="width:${Math.round(v / max * 100)}%"></i></div>` : k.vol ? `<span dir="auto">${esc(k.vol)}</span>` : `<span class="muted">—</span>`}</td>
            <td>${cm ? `<span class="chip ${cm[1]}">${cm[0]}</span>` : k.comp ? esc(k.comp) : `<span class="muted">—</span>`}</td>
            <td dir="ltr">${kwBid(k.low) ? esc(kwBid(k.low)) : `<span class="muted">—</span>`}</td><td dir="ltr">${kwBid(k.high) ? esc(kwBid(k.high)) : `<span class="muted">—</span>`}</td>
            <td dir="ltr">${kwPct(k.is) ? esc(kwPct(k.is)) : `<span class="muted">—</span>`}</td><td>${kwChg(k.m3)}</td><td>${kwChg(k.yoy)}</td></tr>`; }).join("")}
        </tbody></table></div>` : `<div class="small muted">مفيش كلمات في المجموعة دي لسه.</div>`}
      ${d.note ? `<div class="small" dir="auto" style="white-space:pre-wrap"><span class="muted">ملاحظة: </span>${esc(d.note)}</div>` : ""}
      ${(d.extra || []).filter(e => e.value).map(e => `<div class="small" dir="auto"><span class="muted">${esc(e.label || "خانة")}: </span>${esc(e.value)}</div>`).join("")}</div>`; }).join("");
  h += `<div class="st-sum"><label class="f" style="margin-top:0">خلاصة الكلمات <span class="tiny muted">(أهم الكلمات وإيه اللي هنركز عليه)</span></label>
    <textarea class="inp" dir="auto" rows="3" ${edit ? "" : "readonly"} placeholder="مثلاً: «شحن ايتونز» أعلى بحث والمنافسة عالية، نبدأ بـ Exact على الكلمات الصغيرة" onchange="saveStratNote('${c.id}',this.value,'kw_note')">${esc(text)}</textarea></div>`;
  return h;
}

/* paste parser: Google Sheets / Keyword Planner rows (tab separated, quoted cells allowed). Empty lines split groups. */
function kwParse(txt){
  const rows = []; let row = [], cell = "", qd = false, s = String(txt || "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < s.length; i++) { const ch = s[i];
    if (qd) { if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') qd = false; else cell += ch; continue; }
    if (ch === '"' && cell === "") { qd = true; continue; }
    if (ch === "\t") { row.push(cell); cell = ""; continue; }
    if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; continue; }
    cell += ch; }
  row.push(cell); rows.push(row);
  let map = ["t","vol","comp","low","high","is","m3","yoy"];
  const first = rows.findIndex(r => r.some(x => x.trim()));
  if (first >= 0 && rows[first].some(x => /^(keyword|kw|الكلمة|الكلمات|كلمة)/i.test(x.trim()))) {
    map = rows[first].map(hd => { const t = hd.trim().toLowerCase();
      if (/^(keyword|kw|الكلم|كلمة)/.test(t)) return "t"; if (/avg|average|monthly|متوسط|average number/.test(t)) return "vol";
      if (/indexed/.test(t)) return ""; if (/compet|منافس/.test(t)) return "comp"; if (/low|أقل|اقل/.test(t)) return "low"; if (/high|أعلى|اعلى/.test(t)) return "high";
      if (/impression|ظهور/.test(t)) return "is"; if (/three|3|ثلاث|تلات|manuth|month change/.test(t)) return "m3"; if (/yoy|year|سنوي/.test(t)) return "yoy"; return ""; });
    rows.splice(first, 1);
  }
  const groups = []; let cur_ = [];
  for (const r of rows) {
    if (!r.some(x => x.trim())) { if (cur_.length) { groups.push(cur_); cur_ = []; } continue; }
    const k = {}; r.forEach((v, i) => { const f = map[i]; if (!f || k[f]) return; v = v.trim(); if (f !== "t" && /\n/.test(v)) return; k[f] = f === "t" ? v.split("\n")[0].trim() : v; });
    if (k.comp) k.comp = kwComp(k.comp) || k.comp;
    if (k.t && k.t.length > 1) cur_.push(k);
  }
  if (cur_.length) groups.push(cur_);
  return groups;
}
function openKwPaste(cid){
  openModal(`<h2>📋 الصق كلمات</h2>
    <p class="small muted" style="margin:-4px 0 8px">انسخ الصفوف من الشيت أو من Keyword Planner والصقها هنا. الترتيب: الكلمة، متوسط البحث، المنافسة، أقل Bid، أعلى Bid، Impression share، تغيير 3 شهور، YoY. لو في سطر عناوين فوق، السيستم بيفهمه لوحده.<br><b>سيب سطر فاضي بين كل مجموعة</b> عشان تتعمل مجموعة لوحدها.</p>
    <textarea class="inp" id="kwPaste" dir="auto" rows="12" placeholder="شحن لودو	2,400	High	0.48	1.97	18%	21%	21%&#10;شحن لودو عن طريق الايدي&#10;&#10;شحن ايتونز&#10;بطاقة ايتونز" oninput="kwPasteInfo()" autofocus></textarea>
    <div id="kwPasteInfo" class="small muted" style="margin-top:6px">الصق وهتشوف هنا هيتعمل كام مجموعة.</div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveKwPaste('${cid}')">اعمل المجموعات</button></div>`, true);
}
function kwPasteInfo(){ const G = kwParse($("#kwPaste").value), n = G.reduce((a, g) => a + g.length, 0), el = $("#kwPasteInfo");
  el.innerHTML = n ? `هيتعمل <b>${G.length}</b> ${G.length === 1 ? "مجموعة" : "مجموعات"} · <b>${n}</b> كلمة: ${G.map(g => `<span class="st-tag" dir="auto">${esc(g[0].t)} (${g.length})</span>`).join("")}` : "الصق وهتشوف هنا هيتعمل كام مجموعة."; }
async function saveKwPaste(cid){
  const G = kwParse($("#kwPaste").value); if (!G.length) return toast("مفيش كلمات اتلصقت");
  const base = kwGroups(cid).length;
  try { await q(sb.from("strategy_items").insert(G.map((kws, i) => ({ client_id:cid, kind:"kw_group", data:{ name: kws[0].t, kws }, sort: base + i }))), "kwins");
    closeModal(); toast(`اتعمل ${G.length} ${G.length === 1 ? "مجموعة" : "مجموعات"} ✓`); await loadStrat(cid, true); } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
const kwRowInp = (k = {}) => `<tr class="kw-r"><td><input class="inp" data-k="t" dir="auto" value="${esc(k.t || "")}" placeholder="الكلمة"></td>
  ${KW_COLS.map(f => f.k === "comp" ? `<td><select class="inp" data-k="comp"><option value="">—</option>${Object.entries(KW_COMP).map(([o, [l]]) => `<option value="${o}" ${kwComp(k.comp) === o ? "selected" : ""}>${l}</option>`).join("")}</select></td>` : `<td><input class="inp" data-k="${f.k}" dir="ltr" value="${esc(k[f.k] || "")}"></td>`).join("")}
  <td><button type="button" class="btn xs ghost" title="امسح الكلمة" onclick="this.closest('tr').remove()">✕</button></td></tr>`;
function openKw(cid, id){
  const x = id ? kwGroups(cid).find(s => s.id === id) : null, d = x ? x.data : {}, K = (d.kws || []).length ? d.kws : [{}, {}, {}];
  openModal(`<h2>${x ? "تعديل مجموعة" : "مجموعة كلمات جديدة"}</h2>
    <div class="mp-form st-form">
      <label class="f">اسم المجموعة <span class="tiny muted">(هيبقى اسم الـ Ad group لما تبعتها)</span></label><input class="inp" id="kw_name" dir="auto" value="${esc(d.name || "")}" placeholder="مثلاً: شحن ايتونز" autofocus>
      <label class="f">الكلمات</label>
      <div class="kw-edit"><table><thead><tr><th>الكلمة</th>${KW_COLS.map(f => `<th>${f.l}</th>`).join("")}<th></th></tr></thead><tbody id="kwRows">${K.map(kwRowInp).join("")}</tbody></table></div>
      <button type="button" class="dyn-add" onclick="document.getElementById('kwRows').insertAdjacentHTML('beforeend',kwRowInp());document.querySelector('#kwRows tr:last-child input').focus()">+ كلمة</button>
      <details class="kw-pd"><summary class="small">📋 الصق كذا كلمة مرة واحدة</summary>
        <textarea class="inp" id="kwAddPaste" dir="auto" rows="4" placeholder="الصق صفوف من الشيت أو Keyword Planner"></textarea>
        <button type="button" class="btn xs" style="margin-top:6px" onclick="kwAddPasted()">ضيفهم للجدول</button></details>
      <label class="f">ملاحظة</label><textarea class="inp" id="kw_note" dir="auto" rows="2" placeholder="مثلاً: نبدأ بالـ Exact بس">${esc(d.note || "")}</textarea>
      <div id="kwExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('kwExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveKw('${cid}','${id || ""}')">حفظ</button></div>`, true);
}
const kwReadRows = () => [...document.querySelectorAll("#kwRows tr.kw-r")].map(tr => Object.fromEntries([...tr.querySelectorAll("[data-k]")].map(i => [i.dataset.k, i.value.trim()])));
function kwAddPasted(){ const L = kwParse($("#kwAddPaste").value).flat(); if (!L.length) return toast("مفيش كلمات");
  const tb = document.getElementById("kwRows"); [...tb.querySelectorAll("tr.kw-r")].forEach(tr => { if (![...tr.querySelectorAll("input")].some(i => i.value.trim())) tr.remove(); });
  tb.insertAdjacentHTML("beforeend", L.map(kwRowInp).join("")); $("#kwAddPaste").value = ""; toast(`اتضاف ${L.length} كلمة`); }
async function saveKw(cid, id){
  const kws = kwReadRows().filter(k => k.t), name = ($("#kw_name").value || "").trim() || (kws[0] || {}).t || "";
  if (!name) return toast("اكتب اسم المجموعة أو كلمة واحدة على الأقل");
  const old = id ? ((kwGroups(cid).find(s => s.id === id) || {}).data || {}) : {};
  await stSave(cid, id, "kw_group", { ...old, name, kws, note: ($("#kw_note").value || "").trim(), extra: dynRead("kwExtra", ["label","value"]).filter(e => e.label || e.value) });
}

/* ---- send keyword groups to a Search campaign ad group ---- */
const kwLine = (t, m) => m === "Exact" ? `[${t}]` : m === "Phrase" ? `"${t}"` : t;
const kwNorm = t => String(t || "").trim().replace(/\s+/g, " ").toLowerCase();
async function openKwSend(cid, id){
  await loadCamps(cid); const S = (CPN[cid] || []).filter(x => x.kind !== "pmax"), all = id === "*";
  const G = all ? kwGroups(cid).filter(g => (g.data.kws || []).length) : kwGroups(cid).filter(g => g.id === id);
  if (!G.length) return toast("مفيش كلمات تتبعت");
  const mt = ui.kwMt || ["Exact","Phrase"], camp = S.find(x => x.id === ui.kwCamp) ? ui.kwCamp : (S[0] || {}).id || "new";
  openModal(`<h2>🚀 ابعت ${all ? "كل المجموعات" : `«<bdi>${esc(G[0].data.name || "")}</bdi>»`} لحملة Search</h2>
    <div class="mp-form st-form">
      <label class="f">الحملة</label><select class="inp" id="ks_camp" onchange="kwSendGroups('${cid}','${id}')">${S.map(x => `<option value="${x.id}" ${x.id === camp ? "selected" : ""}>${esc(x.name || "حملة")}</option>`).join("")}<option value="new" ${camp === "new" ? "selected" : ""}>+ حملة Search جديدة</option></select>
      <div id="ks_groups"></div>
      <label class="f">نوع المطابقة (Match type) <span class="tiny muted">(تقدر تختار أكتر من واحد)</span></label>
      <div class="seg-pick">${KW_MT.map(([m, ex]) => `<label><input type="checkbox" name="ks_mt" value="${m}" ${mt.includes(m) ? "checked" : ""}><span>${m} <small dir="ltr" style="opacity:.75">${esc(ex)}</small></span></label>`).join("")}</div>
      ${all ? "" : `<label class="f">الكلمات <span class="tiny muted">(شيل العلامة من اللي مش عايزها)</span></label><div class="kw-pick">${(G[0].data.kws || []).map((k, i) => `<label><input type="checkbox" name="ks_kw" value="${i}" checked><span dir="auto">${esc(k.t)}</span>${kwVol(k) ? `<i dir="ltr">${stFmt(kwVol(k))}</i>` : ""}</label>`).join("")}</div>`}
      <p class="tiny muted" style="margin-top:8px">الكلمات بتتضاف تحت الكلمات اللي في الـ Ad group، ومن غير تكرار.</p>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="doKwSend('${cid}','${id}')">ابعت</button></div>`, true);
  kwSendGroups(cid, id);
}
function kwSendGroups(cid, id){
  const camp = $("#ks_camp").value, x = (CPN[cid] || []).find(c => c.id === camp), AG = x ? ((x.data || {}).groups || []) : [], el = $("#ks_groups");
  if (id === "*") { const G = kwGroups(cid).filter(g => (g.data.kws || []).length);
    el.innerHTML = `<div class="small muted" style="margin-top:10px">كل مجموعة هتروح لـ Ad group بنفس اسمها${x ? "، ولو مش موجود هيتعمل جديد" : ""}:</div><div style="margin-top:4px">${G.map(g => { const ex = AG.some(a => kwNorm(a.name) === kwNorm(g.data.name)); return `<span class="st-tag" dir="auto">${esc(g.data.name)} ${ex ? "→ موجود" : "· جديد"}</span>`; }).join("")}</div>`; return; }
  const g = kwGroups(cid).find(s => s.id === id), same = AG.findIndex(a => kwNorm(a.name) === kwNorm(g.data.name));
  el.innerHTML = `<label class="f">الـ Ad group</label><select class="inp" id="ks_ag">${AG.map((a, i) => `<option value="${i}" ${i === same ? "selected" : ""}>${esc(a.name || "Ad group " + (i + 1))} (${parseKw(a.kw).length} كلمة)</option>`).join("")}<option value="new" ${same < 0 ? "selected" : ""}>+ Ad group جديد باسم «${esc(g.data.name || "")}»</option></select>`;
}
async function doKwSend(cid, id){
  const mt = [...document.querySelectorAll('input[name="ks_mt"]:checked')].map(i => i.value); if (!mt.length) return toast("اختار نوع مطابقة واحد على الأقل");
  ui.kwMt = mt; const camp = $("#ks_camp").value; ui.kwCamp = camp; saveUi();
  const all = id === "*", G = all ? kwGroups(cid).filter(g => (g.data.kws || []).length) : kwGroups(cid).filter(g => g.id === id);
  const pick = all ? null : [...document.querySelectorAll('input[name="ks_kw"]:checked')].map(i => +i.value);
  if (pick && !pick.length) return toast("اختار كلمة واحدة على الأقل");
  const c = clientById(cid); let x = (CPN[cid] || []).find(z => z.id === camp), data = x ? JSON.parse(JSON.stringify(x.data || {})) : newSearch();
  data.groups = data.groups || [];
  const fresh = data.groups.length === 1 && !parseKw(data.groups[0].kw).length && /^Ad group \d+$/.test(data.groups[0].name || "") && !filled(data.groups[0].h).length;
  let added = 0, lastGi = 0; const log = [];
  G.forEach(g => {
    const kws = (g.data.kws || []).filter((k, i) => !pick || pick.includes(i));
    let gi = all ? data.groups.findIndex(a => kwNorm(a.name) === kwNorm(g.data.name)) : ($("#ks_ag").value === "new" ? -1 : +$("#ks_ag").value);
    if (gi < 0) { if (fresh && !log.length) { gi = 0; data.groups[0].name = g.data.name || data.groups[0].name; } else { data.groups.push(Object.assign(newGroup(data.groups.length + 1), { name: g.data.name || "Ad group " + (data.groups.length + 1) })); gi = data.groups.length - 1; } }
    const ag = data.groups[gi], have = new Set(parseKw(ag.kw).map(k => k.m + "|" + kwNorm(k.t))), lines = [];
    kws.forEach(k => mt.forEach(m => { const key = m + "|" + kwNorm(k.t); if (!have.has(key)) { have.add(key); lines.push(kwLine(k.t.trim(), m)); } }));
    ag.kw = [String(ag.kw || "").replace(/\s+$/, ""), ...lines].filter(Boolean).join("\n");
    added += lines.length; lastGi = gi; log.push({ g, group: ag.name, n: lines.length });
  });
  try {
    if (!x) { const n = (CPN[cid] || []).filter(z => z.kind !== "pmax").length + 1, name = `${c.name} · Search ${n}`;
      const r = await q(sb.from("plan_campaigns").insert({ client_id:cid, kind:"search", name, data, sort:(CPN[cid] || []).length }).select(), "kwcamp"); x = (r && r[0]) || { name }; }
    else await q(sb.from("plan_campaigns").update({ data, updated_at: new Date().toISOString() }).eq("id", x.id), "kwcampu");
    const at = new Date().toISOString();
    for (const l of log) { const sent = [...(l.g.data.sent || []), { camp: x.id, cname: x.name, group: l.group, n: l.n, at }].slice(-5);
      await q(sb.from("strategy_items").update({ data: { ...l.g.data, sent }, updated_at: at }).eq("id", l.g.id), "kwsent"); }
    await loadCamps(cid, true); await loadStrat(cid, true);
    openModal(`<h2>اتبعت ✓</h2><p>${added ? `اتضاف <b>${added}</b> كلمة لحملة «<bdi>${esc(x.name || "")}</bdi>»` : "الكلمات دي كانت موجودة قبل كده، ماتضافش حاجة جديدة"}.</p>
      ${log.length > 1 ? `<div>${log.map(l => `<span class="st-tag" dir="auto">${esc(l.group)}: ${l.n}</span>`).join("")}</div>` : ""}
      <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">تمام</button>${x.id ? `<button class="btn primary" onclick="closeModal();ui.cv=ui.cv||{};ui.cv['${cid}']='camps';ui.cpOpen='${x.id}';ui.cpTab='groups';ui.cpG=${lastGi};saveUi();render();window.scrollTo(0,0)">افتح الحملة</button>` : ""}</div>`);
  } catch(e){ toast("ماتبعتش: " + (e.message || e)); }
}

/* ---- Design ideas (session 4): one strategy_items row per idea, kind "design_idea",
   data = { title, lp, angle, insp:[{url,img}], tagline, copy, sizes[], plats[], note, extra[], task:{id,to,at,due} }
   Images are uploaded (resized) to the public "ideas" bucket under <client_id>/. Admin turns an idea into a designer task. ---- */
const DI_SIZES = [ ["1:1","1080×1080"], ["4:5","1080×1350"], ["9:16","1080×1920"], ["16:9","1920×1080"], ["1.91:1","1200×628"] ];
const DI_PLATS = ["Meta (FB/IG)","Snapchat","TikTok","Google","X"];
const DI_ANGLES = ["عرض / خصم","مشكلة وحل","Social proof / آراء العملاء","مقارنة","ميزة في المنتج","مناسبة / موسم","Lifestyle","منتج جديد"];
const diIdeas = cid => strOf(cid, "design_idea");
const isImgUrl = u => /\.(png|jpe?g|webp|gif|avif)(\?|#|$)/i.test(u || "") || /\/storage\/v1\/object\/public\/ideas\//.test(u || "") || /^data:image\//.test(u || "");
/* latest status of a designer task: new / sent / submitted / returned / approved */
function diStatus(d, who){
  if (!d.task || !d.task.id) return { k:"new", l:"فكرة", c:"grey" };
  const t = tasks.find(x => x.id === d.task.id);
  if (!t && isAdmin()) return { k:"gone", l:"التاسك اتمسح", c:"grey" };
  const S = Object.values(ST).filter(s => s.task_id === d.task.id).sort((a, b) => String(b.updated_at || "").localeCompare(String(a.updated_at || "")))[0];
  const st = S ? S.state : "";
  if (st === "approved" || st === "done") return { k:"approved", l:"اتعتمدت ✓", c:"ok", s:S };
  if (st === "submitted") return { k:"submitted", l: isAdmin() ? "اتسلّمت · راجعها" : "اتسلّمت", c:"amb", s:S };
  if (st === "returned") return { k:"returned", l:"اترجعت للتعديل", c:"warn", s:S };
  return { k:"sent", l:"عند " + (who || "الديزاينر"), c:"rp" };
}
function diView(c, edit){
  const L = diIdeas(c.id), f = ui.diF || "all";
  if (!L.length) return `<div class="mp-empty"><h3>لسه مفيش أفكار تصميم</h3><p class="small muted">سجّل كل فكرة: الأنجل، اللاندينج، الإلهام (لينك أو صورة)، النص اللي على التصميم، الـ Ad copy، المقاسات والمنصات. ولما تجهز، حوّلها لتاسك للديزاينر بضغطة والبريف بيتكتب لوحده.</p>
    ${edit ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" onclick="openIdea('${c.id}')">+ أول فكرة</button></div>` : ""}</div>`;
  const S = L.map(x => [x, diStatus(x.data)]), cnt = k => S.filter(([, s]) => k === "all" || s.k === k || (k === "sent" && s.k === "returned")).length;
  const fb = (k, l) => cnt(k) || k === "all" ? `<button class="${f === k ? "on" : ""}" onclick="ui.diF='${k}';saveUi();render()">${l} <span class="tiny">${cnt(k)}</span></button>` : "";
  const shown = S.filter(([, s]) => f === "all" || s.k === f || (f === "sent" && s.k === "returned"));
  const fresh = S.filter(([, s]) => s.k === "new").length;
  let h = `<div class="row" style="margin:0 0 12px;gap:8px;flex-wrap:wrap"><div class="st-seg di-f">${fb("all","الكل")}${fb("new","أفكار")}${fb("sent","عند الديزاينر")}${fb("submitted","اتسلّمت")}${fb("approved","اتعتمدت")}</div><span class="spacer"></span>
    ${isAdmin() && fresh > 1 ? `<button class="btn sm" onclick="openIdeaTask('${c.id}','*')">🎨 ابعت الأفكار الجديدة (${fresh}) للديزاينر</button>` : ""}${edit ? `<button class="btn sm primary" onclick="openIdea('${c.id}')">+ فكرة</button>` : ""}</div>`;
  h += `<div class="st-grid">${shown.map(([x, s]) => diCard(c, x, s, edit)).join("") || `<div class="small muted">مفيش أفكار في الحالة دي.</div>`}${edit && f === "all" ? `<button class="st-addc" onclick="openIdea('${c.id}')">+ فكرة جديدة</button>` : ""}</div>`;
  return h;
}
function diCard(c, x, s, edit){
  const d = x.data, imgs = (d.insp || []).filter(i => i.img || isImgUrl(i.url)), links = (d.insp || []).filter(i => !(i.img || isImgUrl(i.url)));
  const row = (l, v) => v ? `<div class="st-f"><span>${l}</span><div>${v}</div></div>` : "";
  const sz = (d.sizes || []).map(z => `<span class="st-tag" dir="ltr">${esc(z)}</span>`).join(""), pl = (d.plats || []).map(p => `<span class="st-tag"><bdi>${esc(p)}</bdi></span>`).join("");
  const due = d.task && d.task.due ? ` · تسليم ${esc(fmtDate(fromKey(d.task.due)))}` : "";
  const dl = s.s && (s.s.link || s.s.file_path) ? (s.s.link ? `<a class="btn xs" href="${esc(normUrl(s.s.link))}" target="_blank" rel="noopener">👀 شوف التسليم</a>` : isAdmin() ? `<button class="btn xs" onclick="openFile('${esc(s.s.file_path)}')">👀 شوف التسليم</button>` : "") : "";
  return `<div class="st-card di-card">
    ${imgs.length ? `<div class="di-imgs n${Math.min(imgs.length, 3)}">${imgs.slice(0, 3).map(i => `<a href="${esc(i.url)}" target="_blank" rel="noopener"><img src="${esc(i.url)}" loading="lazy" alt=""></a>`).join("")}${imgs.length > 3 ? `<span class="di-more">+${imgs.length - 3}</span>` : ""}</div>` : ""}
    <div class="st-ch"><div style="flex:1;min-width:0"><b dir="auto">${esc(d.title || "فكرة")}</b>${d.angle ? `<div class="tiny muted" dir="auto">${esc(d.angle)}</div>` : ""}</div><span class="chip ${s.c}">${s.l}</span></div>
    ${d.task && d.task.to ? `<div class="tiny muted">${avatar(d.task.to, 16)} ${esc(personName(d.task.to))}${due}</div>` : ""}
    ${s.k === "returned" && s.s.review_note ? `<div class="brief bad" style="margin:0">↩︎ ${esc(s.s.review_note)}</div>` : ""}
    ${d.tagline ? `<div class="di-tag" dir="auto">${esc(d.tagline)}</div>` : ""}
    <div class="st-body">
      ${row("Ad copy", d.copy ? `<span dir="auto" class="di-copy">${esc(d.copy)}</span>` : "")}
      ${row("المقاسات", sz)}${row("المنصات", pl)}
      ${row("اللاندينج", d.lp ? `<a href="${esc(normUrl(d.lp))}" target="_blank" rel="noopener" dir="ltr">${esc(String(d.lp).replace(/^https?:\/\/(www\.)?/, "").slice(0, 48))}</a>` : "")}
      ${row("الإلهام", links.map(i => `<a href="${esc(normUrl(i.url))}" target="_blank" rel="noopener" dir="ltr" class="di-lnk">${esc(String(i.url).replace(/^https?:\/\/(www\.)?/, "").slice(0, 40))}</a>`).join(""))}
      ${row("ملاحظات", d.note ? `<span dir="auto">${esc(d.note)}</span>` : "")}
      ${(d.extra || []).filter(e => e.value).map(e => row(`<span dir="auto">${esc(e.label || "خانة")}</span>`, `<span dir="auto">${esc(e.value)}</span>`)).join("")}
    </div>
    ${edit || dl ? `<div class="row st-act">${isAdmin() ? (s.k === "new" || s.k === "gone" ? `<button class="btn xs primary" onclick="openIdeaTask('${c.id}','${x.id}')">🎨 حوّلها لتاسك</button>` : s.k === "submitted" ? `<button class="btn xs primary" onclick="openReviewItem('${d.task.id}','${s.s.day}')">راجع</button>` : "") : ""}${dl}
      ${edit ? `<button class="btn xs" onclick="openIdea('${c.id}','${x.id}')">✏️ تعديل</button><button class="btn xs ghost" onclick="dupIdea('${c.id}','${x.id}')" title="نسخة">⧉</button><span class="spacer"></span><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑</button>` : ""}</div>` : ""}</div>`;
}
/* ---- idea form ---- */
let DI_INSP = [];
const diChecks = (name, opts, v, ltr) => { v = v || []; return `<div class="seg-pick">${[...new Set([...opts.map(o => Array.isArray(o) ? o[0] : o), ...v])].map(o => { const sub = (opts.find(z => Array.isArray(z) && z[0] === o) || [])[1];
  return `<label><input type="checkbox" name="${name}" value="${esc(o)}" ${v.includes(o) ? "checked" : ""}><span${ltr ? ' dir="ltr"' : ""}><bdi>${esc(o)}</bdi>${sub ? ` <small style="opacity:.7">${sub}</small>` : ""}</span></label>`; }).join("")}</div>`; };
function diInspHtml(){
  return DI_INSP.map((i, n) => `<div class="di-ins">${i.img || isImgUrl(i.url) ? `<img src="${esc(i.url)}" alt="">` : `<span class="di-ins-l">🔗</span>`}<a href="${esc(normUrl(i.url))}" target="_blank" rel="noopener" dir="ltr">${esc(String(i.url).replace(/^https?:\/\/(www\.)?/, "").slice(0, 50))}</a><button type="button" class="btn xs ghost" onclick="DI_INSP.splice(${n},1);$('#diInsp').innerHTML=diInspHtml()">✕</button></div>`).join("") || `<div class="tiny muted">مفيش لسه. الصق لينك (Pinterest، Behance، إعلان منافس…) أو ارفع صورة أو الصق صورة علطول (Ctrl/⌘ + V).</div>`;
}
function openIdea(cid, id){
  const x = id ? diIdeas(cid).find(s => s.id === id) : null, d = x ? x.data : {};
  DI_INSP = JSON.parse(JSON.stringify(d.insp || []));
  const extraS = (d.sizes || []).filter(z => !DI_SIZES.some(o => o[0] === z)), extraP = (d.plats || []).filter(p => !DI_PLATS.includes(p));
  openModal(`<h2>${x ? "تعديل فكرة" : "فكرة تصميم جديدة"}</h2>
    <div class="mp-form st-form" onpaste="diPaste(event,'${cid}')">
      <div class="two"><div><label class="f">اسم الفكرة</label><input class="inp" id="di_title" dir="auto" value="${esc(d.title || "")}" placeholder="مثلاً: عرض اليوم الوطني" autofocus></div>
        <div><label class="f">الأنجل</label><input class="inp" id="di_angle" dir="auto" list="diAngles" value="${esc(d.angle || "")}" placeholder="اختار أو اكتب"><datalist id="diAngles">${DI_ANGLES.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div></div>
      <label class="f">اللاندينج بيدج <span class="tiny muted">(الإعلان هيودّي على فين)</span></label><input class="inp" id="di_lp" dir="ltr" value="${esc(d.lp || "")}" placeholder="https://">
      <label class="f">الإلهام / الريفرنس <span class="tiny muted">(لينك أو صورة، أكتر من واحد عادي)</span></label>
      <div id="diInsp" class="di-insl">${diInspHtml()}</div>
      <div class="row" style="gap:6px;margin-top:6px"><input class="inp" id="di_iurl" dir="ltr" placeholder="الصق لينك واضغط Enter" style="flex:1" onkeydown="if(event.key==='Enter'){event.preventDefault();diAddUrl()}"><button type="button" class="btn sm" onclick="diAddUrl()">+ لينك</button>
        <label class="btn sm" style="cursor:pointer">📷 صورة<input type="file" accept="image/*" multiple hidden onchange="diUpload('${cid}',this.files);this.value=''"></label></div>
      <div id="diUp" class="tiny muted"></div>
      <label class="f">النص اللي على التصميم <span class="tiny muted">(Tagline / Headline)</span></label><textarea class="inp" id="di_tagline" dir="auto" rows="2" placeholder="مثلاً: خصم 30% لحد الأحد بس">${esc(d.tagline || "")}</textarea>
      <label class="f">Ad copy <span class="tiny muted">(الكابشن اللي هينزل مع الإعلان)</span></label><textarea class="inp" id="di_copy" dir="auto" rows="3" placeholder="مثلاً: جهّز سيت أب أحلامك بأقل سعر في المملكة 🔥 الشحن مجاني والدفع عند الاستلام">${esc(d.copy || "")}</textarea>
      <label class="f">المقاسات</label>${diChecks("di_size", DI_SIZES, (d.sizes || []).filter(z => !extraS.includes(z)), 1)}
      <input class="inp" id="di_size_o" dir="auto" value="${esc(extraS.join("، "))}" placeholder="مقاس تاني؟ اكتبه (افصل بفاصلة)" style="margin-top:6px">
      <label class="f">المنصات</label>${diChecks("di_plat", DI_PLATS, (d.plats || []).filter(p => !extraP.includes(p)))}
      <input class="inp" id="di_plat_o" dir="auto" value="${esc(extraP.join("، "))}" placeholder="منصة تانية؟ (افصل بفاصلة)" style="margin-top:6px">
      <label class="f">ملاحظات للديزاينر</label><textarea class="inp" id="di_note" dir="auto" rows="2" placeholder="مثلاً: استخدم ألوان البراند، والمنتج يبقى في النص">${esc(d.note || "")}</textarea>
      <div id="diExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('diExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button>${isAdmin() && !(d.task && d.task.id) ? `<button class="btn" onclick="saveIdea('${cid}','${id || ""}',1)">حفظ وحوّلها لتاسك 🎨</button>` : ""}<button class="btn primary" onclick="saveIdea('${cid}','${id || ""}')">حفظ</button></div>`, true);
}
function diAddUrl(){ const i = $("#di_iurl"), u = i.value.trim(); if (!u) return; DI_INSP.push({ url: u }); i.value = ""; $("#diInsp").innerHTML = diInspHtml(); i.focus(); }
/* resize in the browser (max 1600px) then upload to the public "ideas" bucket */
function diShrink(file){ return new Promise(res => { if (!/^image\//.test(file.type) || /gif|svg/.test(file.type)) return res(file);
  const img = new Image(), u = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)); if (k === 1 && file.size < 1.5e6) { URL.revokeObjectURL(u); return res(file); }
    const cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(u); cv.toBlob(b => res(b || file), "image/jpeg", .85); }; img.onerror = () => res(file); img.src = u; }); }
async function diUpload(cid, files){
  files = [...(files || [])].filter(f => /^image\//.test(f.type)); if (!files.length) return;
  const box = $("#diUp"); let ok = 0;
  for (const f of files) { box && (box.textContent = `بيرفع ${ok + 1} من ${files.length}…`);
    try { const b = await diShrink(f), ext = b.type === "image/jpeg" ? "jpg" : (f.name.split(".").pop() || "png").toLowerCase(), path = `${cid}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from("ideas").upload(path, b, { contentType: b.type || f.type, cacheControl: "31536000" }); if (error) throw error;
      DI_INSP.push({ url: sb.storage.from("ideas").getPublicUrl(path).data.publicUrl, img: true }); ok++; if ($("#diInsp")) $("#diInsp").innerHTML = diInspHtml();
    } catch(e){ toast("الصورة مارفعتش: " + (e.message || e)); } }
  box && (box.textContent = ok ? `اترفع ${ok} ✓` : "");
}
function diPaste(e, cid){ const fs = [...((e.clipboardData || {}).items || [])].filter(i => i.kind === "file" && /^image\//.test(i.type)).map(i => i.getAsFile()); if (!fs.length) return; e.preventDefault(); diUpload(cid, fs); }
function diRead(){
  const g = k => ($("#di_" + k) ? $("#di_" + k).value.trim() : ""), cb = n => [...document.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value), sp = k => g(k).split(/[,،]/).map(t => t.trim()).filter(Boolean);
  const u = g("iurl"); if (u) DI_INSP.push({ url: u });
  return { title: g("title"), angle: g("angle"), lp: g("lp"), insp: DI_INSP.slice(), tagline: g("tagline"), copy: g("copy"), sizes: [...cb("di_size"), ...sp("size_o")], plats: [...cb("di_plat"), ...sp("plat_o")], note: g("note"), extra: dynRead("diExtra", ["label","value"]).filter(e => e.label || e.value) };
}
async function saveIdea(cid, id, thenTask){
  const d = diRead(); if (!d.title) d.title = d.tagline.split("\n")[0].slice(0, 40) || d.angle;
  if (!d.title) return toast("اكتب اسم الفكرة");
  const old = id ? ((diIdeas(cid).find(s => s.id === id) || {}).data || {}) : {};
  if (!thenTask) return stSave(cid, id, "design_idea", { ...old, ...d });
  try { let nid = id;
    if (id) await q(sb.from("strategy_items").update({ data: { ...old, ...d }, updated_at: new Date().toISOString() }).eq("id", id), "diupd");
    else { const r = await q(sb.from("strategy_items").insert({ client_id:cid, kind:"design_idea", data:d, sort: diIdeas(cid).length }).select(), "diins"); nid = r[0].id; }
    await loadStrat(cid, true); openIdeaTask(cid, nid);
  } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function dupIdea(cid, id){ const x = diIdeas(cid).find(s => s.id === id); if (!x) return; const d = JSON.parse(JSON.stringify(x.data)); delete d.task; d.title = (d.title || "") + " (نسخة)"; await stSave(cid, "", "design_idea", d); }
/* ---- idea -> designer task ---- */
function diBrief(d){
  const L = [];
  if (d.angle) L.push("الأنجل: " + d.angle);
  if (d.tagline) L.push("النص على التصميم:\n" + d.tagline);
  if (d.copy) L.push("Ad copy:\n" + d.copy);
  if ((d.sizes || []).length) L.push("المقاسات: " + d.sizes.join(" · "));
  if ((d.plats || []).length) L.push("المنصات: " + d.plats.join(" · "));
  if (d.lp) L.push("اللاندينج: " + normUrl(d.lp));
  if ((d.insp || []).length) L.push("الإلهام:\n" + d.insp.map(i => normUrl(i.url)).join("\n"));
  if (d.note) L.push("ملاحظات: " + d.note);
  (d.extra || []).filter(e => e.value).forEach(e => L.push((e.label || "خانة") + ": " + e.value));
  return L.join("\n\n");
}
/* idea kinds that can become tasks (design ideas, motion ideas) */
const IDEA_K = {
  design_idea: { list: cid => diIdeas(cid), brief: d => diBrief(d), pre: "تصميم: ", tk: "design", who: /design|ديزا|مصمم|تصميم/i, icon: "🎨", role: "الديزاينر", uiTo: "diTo" },
  motion_idea: { list: cid => moIdeas(cid), brief: d => moBrief(d), pre: "موشن: ", tk: "motion", who: /motion|موشن|edit|مونتا|فيديو|video/i, icon: "🎬", role: "الموشن ديزاينر", uiTo: "moTo" },
  shoot_idea: { list: cid => shIdeas(cid), brief: d => shBrief(d), pre: "تصوير: ", tk: "shoot", who: /تصوير|مصور|مصوّر|photo|shoot|camera|كاميرا|ugc|content|كونتنت|creator/i, icon: "📸", role: "المصوّر", uiTo: "shTo" }
};
function openIdeaTask(cid, id, k){
  if (!isAdmin()) return;
  const K = IDEA_K[k || "design_idea"], all = id === "*", L = all ? K.list(cid).filter(x => diStatus(x.data).k === "new") : K.list(cid).filter(x => x.id === id);
  if (!L.length) return toast("مفيش أفكار جديدة");
  const team = profiles.filter(p => p.active && p.id !== me.id), isDes = p => K.who.test(p.job || "");
  const pick = team.find(p => p.id === ui[K.uiTo]) ? ui[K.uiTo] : (team.find(isDes) || {}).id || "";
  const sorted = [...team.filter(isDes), ...team.filter(p => !isDes(p))];
  openModal(`<h2>${K.icon} ${all ? `ابعت ${L.length} أفكار لـ${K.role}` : `حوّل «<bdi>${esc(L[0].data.title || "")}</bdi>» لتاسك`}</h2>
    <div class="mp-form st-form">
      <div class="two"><div><label class="f">مسنودة على</label><select class="inp" id="dt_to">${sorted.map(p => `<option value="${p.id}" ${p.id === pick ? "selected" : ""}>${esc(p.name || p.email)} · ${esc(p.job || "")}</option>`).join("")}${sorted.length ? "" : `<option value="">مفيش أعضاء في الفريق</option>`}</select></div>
        <div><label class="f">التسليم يوم</label><input class="inp" type="date" id="dt_due" value="${addDaysK(todayK(), 2)}"></div></div>
      <div class="row" style="gap:6px;margin-top:6px">${[["النهارده",0],["بكرة",1],["بعد يومين",2],["بعد أسبوع",7]].map(([l, n]) => `<button type="button" class="btn xs" onclick="$('#dt_due').value='${addDaysK(todayK(), n)}'">${l}</button>`).join("")}</div>
      ${all ? `<label class="f">الأفكار <span class="tiny muted">(كل فكرة هتبقى تاسك لوحدها)</span></label><div class="kw-pick">${L.map(x => `<label><input type="checkbox" name="dt_ids" value="${x.id}" checked><span dir="auto">${esc(x.data.title || "فكرة")}</span>${(x.data.sizes || []).length ? `<i dir="ltr">${esc(x.data.sizes.join(" · "))}</i>` : ""}</label>`).join("")}</div>`
        : `<label class="f">اسم التاسك</label><input class="inp" id="dt_title" dir="auto" value="${esc(K.pre + (L[0].data.title || ""))}">
      <label class="f">البريف <span class="tiny muted">(اتكتب لوحده من الفكرة، تقدر تعدّل فيه)</span></label><textarea class="inp" id="dt_brief" dir="auto" rows="9">${esc(K.brief(L[0].data))}</textarea>`}
      <p class="tiny muted" style="margin-top:8px">التاسك هيظهر عند ${K.role} في «My Tasks»، يسلّم عليه لينك أو ملف، وانت تراجعه من Review. حالة الفكرة هنا بتتحدّث لوحدها.</p>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="doIdeaTask('${cid}','${id}','${k || "design_idea"}')">ابعت لـ${K.role}</button></div>`, true);
}
async function doIdeaTask(cid, id, k){
  const K = IDEA_K[k || "design_idea"], to = $("#dt_to").value, due = $("#dt_due").value || todayK(); if (!to) return toast("اختار مين هيعمل التاسك");
  ui[K.uiTo] = to; saveUi();
  const all = id === "*", ids = all ? [...document.querySelectorAll('input[name="dt_ids"]:checked')].map(i => i.value) : [id];
  if (!ids.length) return toast("اختار فكرة واحدة على الأقل");
  const L = ids.map(i => K.list(cid).find(x => x.id === i)).filter(Boolean);
  const rows = L.map(x => taskToDb({ clientId: cid, assigneeId: to, title: all ? K.pre + (x.data.title || "") : ($("#dt_title").value.trim() || K.pre + (x.data.title || "")), brief: all ? K.brief(x.data) : $("#dt_brief").value.trim(), repeat: "once", date: due, needsReview: true, kind: K.tk }));
  try {
    const ins = await q(sb.from("tasks").insert(rows.map(r => ({ ...r, created_by: me.id }))).select(), "ditask"); tasks.push(...ins.map(mapTask));
    const at = new Date().toISOString();
    for (let n = 0; n < L.length; n++) await q(sb.from("strategy_items").update({ data: { ...L[n].data, task: { id: ins[n].id, to, at, due } }, updated_at: at }).eq("id", L[n].id), "ditlink");
    if (!members.some(m => m.client_id === cid && m.user_id === to)) { try { await q(sb.from("client_members").insert({ client_id:cid, user_id:to, platforms:[], see_numbers:false, see_files:false }), "automember"); await loadAll(); } catch(e){} }
    closeModal(); await loadStrat(cid, true); toast(`اتبعت ${L.length === 1 ? "التاسك" : L.length + " تاسكات"} ✓ — هتظهر عند ${String(personName(to)).split(" ")[0]}`);
  } catch(e){ toast("ماتبعتش: " + (e.message || e)); }
}
/* brief text with clickable links + image previews (used in every task view) */
function briefHtml(s){
  return String(s || "").split(/(https?:\/\/[^\s<>"']+)/g).map((p, i) => { if (!(i % 2)) return esc(p);
    if (isImgUrl(p)) return `<a href="${esc(p)}" target="_blank" rel="noopener" class="br-img"><img src="${esc(p)}" loading="lazy" alt=""></a>`;
    return `<a href="${esc(p)}" target="_blank" rel="noopener" dir="ltr">${esc(p.replace(/^https?:\/\/(www\.)?/, "").slice(0, 50))}${p.replace(/^https?:\/\/(www\.)?/, "").length > 50 ? "…" : ""}</a>`; }).join("");
}

/* ---- Motion ideas (session 5): one strategy_items row per idea, kind "motion_idea",
   data = { title, type, idea, insp:[{url,img}], edits, ost, music, vo:"yes"|"no", vo_text, cta, dur, sizes[], plats[], note, extra[], task:{id,to,at,due} }
   Reuses the Design ideas helpers (DI_INSP, diUpload, diPaste, diStatus, IDEA_K). Admin turns an idea into a motion task (kind "motion"). ---- */
const MO_TYPES = ["Motion graphics","Product video","UGC edit","Reels / Short","Testimonial","Unboxing","Slideshow / صور متحركة","Before / After"];
const MO_SIZES = [ ["9:16","Reels/Stories"], ["1:1","Feed"], ["4:5","Feed"], ["16:9","YouTube"] ];
const MO_DURS = ["6s","10s","15s","20s","30s","45s","60s"];
const MO_CTAS = ["اطلب دلوقتي","تسوّق الآن","الشحن مجاني · اطلب الآن","كلمنا واتساب","احجز مكانك","العرض لفترة محدودة"];
const moIdeas = cid => strOf(cid, "motion_idea");
const moIsVid = u => /tiktok\.com|instagram\.com\/(reel|p)\/|youtu\.?be|snapchat\.com|facebook\.com\/.*(videos|reel)|fb\.watch|vimeo\.com|\.(mp4|mov|webm)(\?|$)/i.test(u || "");
function moView(c, edit){
  const L = moIdeas(c.id), f = ui.moF || "all", who = "الموشن";
  if (!L.length) return `<div class="mp-empty"><h3>لسه مفيش أفكار موشن</h3><p class="small muted">سجّل كل فيديو: نوعه، الفكرة، الريفرنس، الإيديت المطلوب، النص اللي على الشاشة، المزيكا، الفويس أوفر، والـ CTA في الآخر. ولما تجهز، حوّلها لتاسك للموشن ديزاينر بضغطة والبريف بيتكتب لوحده.</p>
    ${edit ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" onclick="openMotion('${c.id}')">+ أول فكرة</button></div>` : ""}</div>`;
  const S = L.map(x => [x, diStatus(x.data, who)]), cnt = k => S.filter(([, s]) => k === "all" || s.k === k || (k === "sent" && s.k === "returned")).length;
  const fb = (k, l) => cnt(k) || k === "all" ? `<button class="${f === k ? "on" : ""}" onclick="ui.moF='${k}';saveUi();render()">${l} <span class="tiny">${cnt(k)}</span></button>` : "";
  const shown = S.filter(([, s]) => f === "all" || s.k === f || (f === "sent" && s.k === "returned"));
  const fresh = S.filter(([, s]) => s.k === "new").length;
  let h = `<div class="row" style="margin:0 0 12px;gap:8px;flex-wrap:wrap"><div class="st-seg di-f">${fb("all","الكل")}${fb("new","أفكار")}${fb("sent","عند الموشن")}${fb("submitted","اتسلّمت")}${fb("approved","اتعتمدت")}</div><span class="spacer"></span>
    ${isAdmin() && fresh > 1 ? `<button class="btn sm" onclick="openIdeaTask('${c.id}','*','motion_idea')">🎬 ابعت الأفكار الجديدة (${fresh}) للموشن</button>` : ""}${edit ? `<button class="btn sm primary" onclick="openMotion('${c.id}')">+ فكرة</button>` : ""}</div>`;
  h += `<div class="st-grid">${shown.map(([x, s]) => moCard(c, x, s, edit)).join("") || `<div class="small muted">مفيش أفكار في الحالة دي.</div>`}${edit && f === "all" ? `<button class="st-addc" onclick="openMotion('${c.id}')">+ فكرة جديدة</button>` : ""}</div>`;
  return h;
}
function moCard(c, x, s, edit){
  const d = x.data, imgs = (d.insp || []).filter(i => i.img || isImgUrl(i.url)), links = (d.insp || []).filter(i => !(i.img || isImgUrl(i.url)));
  const row = (l, v) => v ? `<div class="st-f"><span>${l}</span><div>${v}</div></div>` : "";
  const tx = v => v ? `<span dir="auto" style="white-space:pre-wrap">${esc(v)}</span>` : "";
  const fmt = [d.dur ? `<span class="st-tag" dir="ltr">⏱ ${esc(d.dur)}</span>` : "", ...(d.sizes || []).map(z => `<span class="st-tag" dir="ltr">${esc(z)}</span>`)].join("");
  const pl = (d.plats || []).map(p => `<span class="st-tag"><bdi>${esc(p)}</bdi></span>`).join("");
  const vo = d.vo === "yes" ? `<span class="chip ok">🎙 AI voice-over</span>${d.vo_text ? `<div class="tiny" dir="auto" style="white-space:pre-wrap;margin-top:4px">${esc(d.vo_text)}</div>` : ""}` : d.vo === "no" ? `<span class="tiny muted">من غير فويس أوفر</span>` : "";
  const due = d.task && d.task.due ? ` · تسليم ${esc(fmtDate(fromKey(d.task.due)))}` : "";
  const dl = s.s && (s.s.link || s.s.file_path) ? (s.s.link ? `<a class="btn xs" href="${esc(normUrl(s.s.link))}" target="_blank" rel="noopener">👀 شوف التسليم</a>` : isAdmin() ? `<button class="btn xs" onclick="openFile('${esc(s.s.file_path)}')">👀 شوف التسليم</button>` : "") : "";
  return `<div class="st-card di-card">
    ${imgs.length ? `<div class="di-imgs n${Math.min(imgs.length, 3)}">${imgs.slice(0, 3).map(i => `<a href="${esc(i.url)}" target="_blank" rel="noopener"><img src="${esc(i.url)}" loading="lazy" alt=""></a>`).join("")}${imgs.length > 3 ? `<span class="di-more">+${imgs.length - 3}</span>` : ""}</div>` : ""}
    <div class="st-ch"><div style="flex:1;min-width:0"><b dir="auto">${esc(d.title || "فكرة")}</b>${d.type ? `<div class="tiny muted" dir="auto">🎬 ${esc(d.type)}</div>` : ""}</div><span class="chip ${s.c}">${s.l}</span></div>
    ${d.task && d.task.to ? `<div class="tiny muted">${avatar(d.task.to, 16)} ${esc(personName(d.task.to))}${due}</div>` : ""}
    ${s.k === "returned" && s.s.review_note ? `<div class="brief bad" style="margin:0">↩︎ ${esc(s.s.review_note)}</div>` : ""}
    ${d.idea ? `<div class="small di-copy" dir="auto" style="white-space:pre-wrap">${esc(d.idea)}</div>` : ""}
    ${d.ost ? `<div class="di-tag" dir="auto">${esc(d.ost)}</div>` : ""}
    <div class="st-body">
      ${row("الإيديت", tx(d.edits))}${row("المزيكا", d.music ? (/^https?:\/\//i.test(d.music) ? `<a href="${esc(d.music)}" target="_blank" rel="noopener" dir="ltr">🎵 ${esc(d.music.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40))}</a>` : tx(d.music)) : "")}
      ${row("الفويس", vo)}${row("CTA الآخر", d.cta ? `<b dir="auto">${esc(d.cta)}</b>` : "")}
      ${row("المدة والمقاس", fmt)}${row("المنصات", pl)}
      ${row("الريفرنس", links.map(i => `<a href="${esc(normUrl(i.url))}" target="_blank" rel="noopener" dir="ltr" class="di-lnk">${moIsVid(i.url) ? "▶ " : ""}${esc(String(i.url).replace(/^https?:\/\/(www\.)?/, "").slice(0, 40))}</a>`).join(""))}
      ${row("ملاحظات", tx(d.note))}
      ${(d.extra || []).filter(e => e.value).map(e => row(`<span dir="auto">${esc(e.label || "خانة")}</span>`, tx(e.value))).join("")}
    </div>
    ${edit || dl ? `<div class="row st-act">${isAdmin() ? (s.k === "new" || s.k === "gone" ? `<button class="btn xs primary" onclick="openIdeaTask('${c.id}','${x.id}','motion_idea')">🎬 حوّلها لتاسك</button>` : s.k === "submitted" ? `<button class="btn xs primary" onclick="openReviewItem('${d.task.id}','${s.s.day}')">راجع</button>` : "") : ""}${dl}
      ${edit ? `<button class="btn xs" onclick="openMotion('${c.id}','${x.id}')">✏️ تعديل</button><button class="btn xs ghost" onclick="dupMotion('${c.id}','${x.id}')" title="نسخة">⧉</button><span class="spacer"></span><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑</button>` : ""}</div>` : ""}</div>`;
}
function openMotion(cid, id){
  const x = id ? moIdeas(cid).find(s => s.id === id) : null, d = x ? x.data : {};
  DI_INSP = JSON.parse(JSON.stringify(d.insp || []));
  const extraS = (d.sizes || []).filter(z => !MO_SIZES.some(o => o[0] === z)), extraP = (d.plats || []).filter(p => !DI_PLATS.includes(p));
  const vo = d.vo || "";
  openModal(`<h2>${x ? "تعديل فكرة موشن" : "فكرة موشن جديدة"}</h2>
    <div class="mp-form st-form" onpaste="diPaste(event,'${cid}')">
      <div class="two"><div><label class="f">اسم الفكرة</label><input class="inp" id="mo_title" dir="auto" value="${esc(d.title || "")}" placeholder="مثلاً: فيديو عرض اليوم الوطني" autofocus></div>
        <div><label class="f">نوع الفيديو</label><input class="inp" id="mo_type" dir="auto" list="moTypes" value="${esc(d.type || "")}" placeholder="اختار أو اكتب"><datalist id="moTypes">${MO_TYPES.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div></div>
      <label class="f">فكرة الفيديو <span class="tiny muted">(الفيديو هيحكي إيه، مشهد مشهد لو تحب)</span></label><textarea class="inp" id="mo_idea" dir="auto" rows="3" placeholder="مثلاً: يبدأ بمشكلة السلك المتلخبط، وبعدين المنتج بيحلها، وفي الآخر العرض">${esc(d.idea || "")}</textarea>
      <label class="f">الريفرنس <span class="tiny muted">(لينك فيديو TikTok / Reels / YouTube أو صورة، أكتر من واحد عادي)</span></label>
      <div id="diInsp" class="di-insl">${diInspHtml()}</div>
      <div class="row" style="gap:6px;margin-top:6px"><input class="inp" id="di_iurl" dir="ltr" placeholder="الصق لينك واضغط Enter" style="flex:1" onkeydown="if(event.key==='Enter'){event.preventDefault();diAddUrl()}"><button type="button" class="btn sm" onclick="diAddUrl()">+ لينك</button>
        <label class="btn sm" style="cursor:pointer">📷 صورة<input type="file" accept="image/*" multiple hidden onchange="diUpload('${cid}',this.files);this.value=''"></label></div>
      <div id="diUp" class="tiny muted"></div>
      <label class="f">الإيديت المطلوب <span class="tiny muted">(القطعات، الترانزيشن، السرعة، الإفكتس…)</span></label><textarea class="inp" id="mo_edits" dir="auto" rows="2" placeholder="مثلاً: قطعات سريعة على الإيقاع، زووم على المنتج، سبتايتل">${esc(d.edits || "")}</textarea>
      <label class="f">النص اللي على الشاشة <span class="tiny muted">(On-screen text)</span></label><textarea class="inp" id="mo_ost" dir="auto" rows="2" placeholder="مثلاً: خصم 30% · لحد الأحد بس">${esc(d.ost || "")}</textarea>
      <label class="f">المزيكا <span class="tiny muted">(لينك أو نوعها)</span></label><input class="inp" id="mo_music" dir="auto" value="${esc(d.music || "")}" placeholder="مثلاً: تريند TikTok هادي، أو لينك التراك">
      <label class="f">AI voice-over</label>
      <div class="st-seg" id="mo_vo">${[["yes","أيوه 🎙"],["no","لأ"]].map(([k, l]) => `<button type="button" data-v="${k}" class="${vo === k ? "on" : ""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===this&&!b.classList.contains('on')));$('#mo_vot').style.display=this.classList.contains('on')&&'${k}'==='yes'?'':'none'">${l}</button>`).join("")}</div>
      <div id="mo_vot" style="${vo === "yes" ? "" : "display:none"}"><label class="f">نص الفويس أوفر <span class="tiny muted">(اختياري)</span></label><textarea class="inp" id="mo_vo_text" dir="auto" rows="2" placeholder="الكلام اللي هيتقال">${esc(d.vo_text || "")}</textarea></div>
      <label class="f">CTA في الآخر <span class="tiny muted">(Outro)</span></label><input class="inp" id="mo_cta" dir="auto" list="moCtas" value="${esc(d.cta || "")}" placeholder="اختار أو اكتب"><datalist id="moCtas">${MO_CTAS.map(a => `<option value="${esc(a)}">`).join("")}</datalist>
      <div class="two"><div><label class="f">المدة</label><input class="inp" id="mo_dur" dir="ltr" list="moDurs" value="${esc(d.dur || "")}" placeholder="15s"><datalist id="moDurs">${MO_DURS.map(a => `<option value="${a}">`).join("")}</datalist></div><div></div></div>
      <label class="f">المقاسات</label>${diChecks("mo_size", MO_SIZES, (d.sizes || []).filter(z => !extraS.includes(z)), 1)}
      <input class="inp" id="mo_size_o" dir="auto" value="${esc(extraS.join("، "))}" placeholder="مقاس تاني؟ اكتبه (افصل بفاصلة)" style="margin-top:6px">
      <label class="f">المنصات</label>${diChecks("mo_plat", DI_PLATS, (d.plats || []).filter(p => !extraP.includes(p)))}
      <input class="inp" id="mo_plat_o" dir="auto" value="${esc(extraP.join("، "))}" placeholder="منصة تانية؟ (افصل بفاصلة)" style="margin-top:6px">
      <label class="f">ملاحظات</label><textarea class="inp" id="mo_note" dir="auto" rows="2" placeholder="مثلاً: اللوجو في الأول والآخر، وألوان البراند">${esc(d.note || "")}</textarea>
      <div id="moExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('moExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button>${isAdmin() && !(d.task && d.task.id) ? `<button class="btn" onclick="saveMotion('${cid}','${id || ""}',1)">حفظ وحوّلها لتاسك 🎬</button>` : ""}<button class="btn primary" onclick="saveMotion('${cid}','${id || ""}')">حفظ</button></div>`, true);
}
function moRead(){
  const g = k => ($("#mo_" + k) ? $("#mo_" + k).value.trim() : ""), cb = n => [...document.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value), sp = k => g(k).split(/[,،]/).map(t => t.trim()).filter(Boolean);
  const u = $("#di_iurl") ? $("#di_iurl").value.trim() : ""; if (u) DI_INSP.push({ url: u });
  const vb = document.querySelector("#mo_vo button.on"), vo = vb ? vb.dataset.v : "";
  return { title: g("title"), type: g("type"), idea: g("idea"), insp: DI_INSP.slice(), edits: g("edits"), ost: g("ost"), music: g("music"), vo, vo_text: vo === "yes" ? g("vo_text") : "", cta: g("cta"), dur: g("dur"),
    sizes: [...cb("mo_size"), ...sp("size_o")], plats: [...cb("mo_plat"), ...sp("plat_o")], note: g("note"), extra: dynRead("moExtra", ["label","value"]).filter(e => e.label || e.value) };
}
async function saveMotion(cid, id, thenTask){
  const d = moRead(); if (!d.title) d.title = (d.idea || d.ost).split("\n")[0].slice(0, 40) || d.type;
  if (!d.title) return toast("اكتب اسم الفكرة");
  const old = id ? ((moIdeas(cid).find(s => s.id === id) || {}).data || {}) : {};
  if (!thenTask) return stSave(cid, id, "motion_idea", { ...old, ...d });
  try { let nid = id;
    if (id) await q(sb.from("strategy_items").update({ data: { ...old, ...d }, updated_at: new Date().toISOString() }).eq("id", id), "moupd");
    else { const r = await q(sb.from("strategy_items").insert({ client_id:cid, kind:"motion_idea", data:d, sort: moIdeas(cid).length }).select(), "moins"); nid = r[0].id; }
    await loadStrat(cid, true); openIdeaTask(cid, nid, "motion_idea");
  } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function dupMotion(cid, id){ const x = moIdeas(cid).find(s => s.id === id); if (!x) return; const d = JSON.parse(JSON.stringify(x.data)); delete d.task; d.title = (d.title || "") + " (نسخة)"; await stSave(cid, "", "motion_idea", d); }
function moBrief(d){
  const L = [];
  if (d.type) L.push("نوع الفيديو: " + d.type);
  if (d.idea) L.push("الفكرة:\n" + d.idea);
  if ((d.insp || []).length) L.push("الريفرنس:\n" + d.insp.map(i => normUrl(i.url)).join("\n"));
  if (d.edits) L.push("الإيديت المطلوب:\n" + d.edits);
  if (d.ost) L.push("النص على الشاشة:\n" + d.ost);
  if (d.music) L.push("المزيكا: " + d.music);
  if (d.vo === "yes") L.push("AI voice-over: أيوه" + (d.vo_text ? "\n" + d.vo_text : "")); else if (d.vo === "no") L.push("AI voice-over: لأ");
  if (d.cta) L.push("CTA في الآخر: " + d.cta);
  const f = [d.dur, ...(d.sizes || [])].filter(Boolean); if (f.length) L.push("المدة والمقاسات: " + f.join(" · "));
  if ((d.plats || []).length) L.push("المنصات: " + d.plats.join(" · "));
  if (d.note) L.push("ملاحظات: " + d.note);
  (d.extra || []).filter(e => e.value).forEach(e => L.push((e.label || "خانة") + ": " + e.value));
  return L.join("\n\n");
}

/* ---- Shooting ideas (session 6): one strategy_items row per idea, kind "shoot_idea",
   data = { title, type, idea, insp:[{url,img}], hook, scenes:[{shot,say,sec}], script, cta, dur, loc, cast, props, sizes[], plats[], note, extra[], task:{id,to,at,due} }
   Script = scene list (shot + what is said + seconds) and/or free text. Reuses the Design ideas helpers (DI_INSP, diUpload, diPaste, diStatus, IDEA_K).
   Admin turns an idea into a shoot task (kind "shoot"). ---- */
const SH_TYPES = ["Product shoot","UGC","Talking head / حد بيتكلم","Lifestyle","Unboxing","Testimonial / رأي عميل","Before / After","Behind the scenes","Street interview"];
const shIdeas = cid => strOf(cid, "shoot_idea");
const shSecs = d => (d.scenes || []).reduce((a, x) => a + (parseFloat(x.sec) || 0), 0);
const sceneRow = x => `<div class="dyn-row sh-sc"><span class="sh-n"></span><textarea class="inp" data-k="shot" dir="auto" rows="2" placeholder="اللقطة: بنشوف إيه؟ (مثلاً: لقطة قريبة على المنتج في الإيد)">${esc(x.shot || "")}</textarea><textarea class="inp" data-k="say" dir="auto" rows="2" placeholder="الكلام / النص اللي هيتقال">${esc(x.say || "")}</textarea><input class="inp sh-sec" data-k="sec" dir="ltr" inputmode="decimal" value="${esc(x.sec || "")}" placeholder="ث" title="المدة بالثواني" oninput="shTot()"><button type="button" class="btn xs ghost" title="امسح المشهد" onclick="this.parentNode.remove();shTot()">✕</button></div>`;
function shTot(){ const t = dynRead("shScenes", ["sec"]).reduce((a, x) => a + (parseFloat(x.sec) || 0), 0), e = $("#shTot"); if (e) e.textContent = t ? `مجموع المشاهد: ${t} ثانية` : ""; }
function shView(c, edit){
  const L = shIdeas(c.id), f = ui.shF || "all", who = "المصوّر";
  if (!L.length) return `<div class="mp-empty"><h3>لسه مفيش أفكار تصوير</h3><p class="small muted">سجّل كل فيديو هيتصوّر: الفكرة، الريفرنس، الـ Hook، السكريبت مشهد مشهد، المدة، مكان التصوير، مين هيظهر، والمنتجات والحاجات المطلوبة. ولما تجهز، حوّلها لتاسك للمصوّر بضغطة والبريف بيتكتب لوحده.</p>
    ${edit ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" onclick="openShoot('${c.id}')">+ أول فكرة</button></div>` : ""}</div>`;
  const S = L.map(x => [x, diStatus(x.data, who)]), cnt = k => S.filter(([, s]) => k === "all" || s.k === k || (k === "sent" && s.k === "returned")).length;
  const fb = (k, l) => cnt(k) || k === "all" ? `<button class="${f === k ? "on" : ""}" onclick="ui.shF='${k}';saveUi();render()">${l} <span class="tiny">${cnt(k)}</span></button>` : "";
  const shown = S.filter(([, s]) => f === "all" || s.k === f || (f === "sent" && s.k === "returned"));
  const fresh = S.filter(([, s]) => s.k === "new").length;
  let h = `<div class="row" style="margin:0 0 12px;gap:8px;flex-wrap:wrap"><div class="st-seg di-f">${fb("all","الكل")}${fb("new","أفكار")}${fb("sent","عند المصوّر")}${fb("submitted","اتسلّمت")}${fb("approved","اتعتمدت")}</div><span class="spacer"></span>
    ${isAdmin() && fresh > 1 ? `<button class="btn sm" onclick="openIdeaTask('${c.id}','*','shoot_idea')">📸 ابعت الأفكار الجديدة (${fresh}) للمصوّر</button>` : ""}${edit ? `<button class="btn sm primary" onclick="openShoot('${c.id}')">+ فكرة</button>` : ""}</div>`;
  h += `<div class="st-grid">${shown.map(([x, s]) => shCard(c, x, s, edit)).join("") || `<div class="small muted">مفيش أفكار في الحالة دي.</div>`}${edit && f === "all" ? `<button class="st-addc" onclick="openShoot('${c.id}')">+ فكرة جديدة</button>` : ""}</div>`;
  return h;
}
function shCard(c, x, s, edit){
  const d = x.data, imgs = (d.insp || []).filter(i => i.img || isImgUrl(i.url)), links = (d.insp || []).filter(i => !(i.img || isImgUrl(i.url)));
  const row = (l, v) => v ? `<div class="st-f"><span>${l}</span><div>${v}</div></div>` : "";
  const tx = v => v ? `<span dir="auto" style="white-space:pre-wrap">${esc(v)}</span>` : "";
  const sc = (d.scenes || []).filter(z => z.shot || z.say), tot = shSecs(d);
  const fmt = [d.dur ? `<span class="st-tag" dir="ltr">⏱ ${esc(d.dur)}</span>` : "", ...(d.sizes || []).map(z => `<span class="st-tag" dir="ltr">${esc(z)}</span>`)].join("");
  const pl = (d.plats || []).map(p => `<span class="st-tag"><bdi>${esc(p)}</bdi></span>`).join("");
  const due = d.task && d.task.due ? ` · تسليم ${esc(fmtDate(fromKey(d.task.due)))}` : "";
  const dl = s.s && (s.s.link || s.s.file_path) ? (s.s.link ? `<a class="btn xs" href="${esc(normUrl(s.s.link))}" target="_blank" rel="noopener">👀 شوف التسليم</a>` : isAdmin() ? `<button class="btn xs" onclick="openFile('${esc(s.s.file_path)}')">👀 شوف التسليم</button>` : "") : "";
  const scH = sc.length ? `<details class="sh-scr"><summary>📝 السكريبت · ${sc.length} ${sc.length > 2 && sc.length < 11 ? "مشاهد" : "مشهد"}${tot ? ` · ${tot} ث` : ""}</summary><ol>${sc.map(z => `<li><div dir="auto">${esc(z.shot || "")}</div>${z.say ? `<div class="sh-say" dir="auto">🗣 ${esc(z.say)}</div>` : ""}${z.sec ? `<span class="sh-t" dir="ltr">${esc(z.sec)}s</span>` : ""}</li>`).join("")}</ol></details>` : "";
  return `<div class="st-card di-card">
    ${imgs.length ? `<div class="di-imgs n${Math.min(imgs.length, 3)}">${imgs.slice(0, 3).map(i => `<a href="${esc(i.url)}" target="_blank" rel="noopener"><img src="${esc(i.url)}" loading="lazy" alt=""></a>`).join("")}${imgs.length > 3 ? `<span class="di-more">+${imgs.length - 3}</span>` : ""}</div>` : ""}
    <div class="st-ch"><div style="flex:1;min-width:0"><b dir="auto">${esc(d.title || "فكرة")}</b>${d.type ? `<div class="tiny muted" dir="auto">📸 ${esc(d.type)}</div>` : ""}</div><span class="chip ${s.c}">${s.l}</span></div>
    ${d.task && d.task.to ? `<div class="tiny muted">${avatar(d.task.to, 16)} ${esc(personName(d.task.to))}${due}</div>` : ""}
    ${s.k === "returned" && s.s.review_note ? `<div class="brief bad" style="margin:0">↩︎ ${esc(s.s.review_note)}</div>` : ""}
    ${d.hook ? `<div class="di-tag" dir="auto">🪝 ${esc(d.hook)}</div>` : ""}
    ${d.idea ? `<div class="small di-copy" dir="auto" style="white-space:pre-wrap">${esc(d.idea)}</div>` : ""}
    ${scH}
    <div class="st-body">
      ${row("السكريبت", sc.length ? "" : tx(d.script))}${sc.length && d.script ? row("ملاحظات السكريبت", tx(d.script)) : ""}
      ${row("CTA الآخر", d.cta ? `<b dir="auto">${esc(d.cta)}</b>` : "")}
      ${row("المدة والمقاس", fmt)}${row("المنصات", pl)}
      ${row("المكان", tx(d.loc))}${row("مين هيظهر", tx(d.cast))}${row("المطلوب", tx(d.props))}
      ${row("الريفرنس", links.map(i => `<a href="${esc(normUrl(i.url))}" target="_blank" rel="noopener" dir="ltr" class="di-lnk">${moIsVid(i.url) ? "▶ " : ""}${esc(String(i.url).replace(/^https?:\/\/(www\.)?/, "").slice(0, 40))}</a>`).join(""))}
      ${row("ملاحظات", tx(d.note))}
      ${(d.extra || []).filter(e => e.value).map(e => row(`<span dir="auto">${esc(e.label || "خانة")}</span>`, tx(e.value))).join("")}
    </div>
    ${edit || dl ? `<div class="row st-act">${isAdmin() ? (s.k === "new" || s.k === "gone" ? `<button class="btn xs primary" onclick="openIdeaTask('${c.id}','${x.id}','shoot_idea')">📸 حوّلها لتاسك</button>` : s.k === "submitted" ? `<button class="btn xs primary" onclick="openReviewItem('${d.task.id}','${s.s.day}')">راجع</button>` : "") : ""}${dl}
      ${edit ? `<button class="btn xs" onclick="openShoot('${c.id}','${x.id}')">✏️ تعديل</button><button class="btn xs ghost" onclick="dupShoot('${c.id}','${x.id}')" title="نسخة">⧉</button><span class="spacer"></span><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑</button>` : ""}</div>` : ""}</div>`;
}
function openShoot(cid, id){
  const x = id ? shIdeas(cid).find(s => s.id === id) : null, d = x ? x.data : {};
  DI_INSP = JSON.parse(JSON.stringify(d.insp || []));
  const extraS = (d.sizes || []).filter(z => !MO_SIZES.some(o => o[0] === z)), extraP = (d.plats || []).filter(p => !DI_PLATS.includes(p));
  const sc = (d.scenes || []).length ? d.scenes : [{}, {}, {}];
  openModal(`<h2>${x ? "تعديل فكرة تصوير" : "فكرة تصوير جديدة"}</h2>
    <div class="mp-form st-form" onpaste="diPaste(event,'${cid}')">
      <div class="two"><div><label class="f">اسم الفكرة</label><input class="inp" id="sh_title" dir="auto" value="${esc(d.title || "")}" placeholder="مثلاً: عميل بيجرّب المنتج لأول مرة" autofocus></div>
        <div><label class="f">نوع التصوير</label><input class="inp" id="sh_type" dir="auto" list="shTypes" value="${esc(d.type || "")}" placeholder="اختار أو اكتب"><datalist id="shTypes">${SH_TYPES.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div></div>
      <label class="f">الفكرة <span class="tiny muted">(الفيديو بيحكي إيه باختصار)</span></label><textarea class="inp" id="sh_idea" dir="auto" rows="2" placeholder="مثلاً: بنت بتفتح الأوردر وبتوري المنتج وبتقول رأيها بصراحة">${esc(d.idea || "")}</textarea>
      <label class="f">الريفرنس <span class="tiny muted">(لينك فيديو TikTok / Reels / YouTube أو صورة، أكتر من واحد عادي)</span></label>
      <div id="diInsp" class="di-insl">${diInspHtml()}</div>
      <div class="row" style="gap:6px;margin-top:6px"><input class="inp" id="di_iurl" dir="ltr" placeholder="الصق لينك واضغط Enter" style="flex:1" onkeydown="if(event.key==='Enter'){event.preventDefault();diAddUrl()}"><button type="button" class="btn sm" onclick="diAddUrl()">+ لينك</button>
        <label class="btn sm" style="cursor:pointer">📷 صورة<input type="file" accept="image/*" multiple hidden onchange="diUpload('${cid}',this.files);this.value=''"></label></div>
      <div id="diUp" class="tiny muted"></div>
      <label class="f">الـ Hook <span class="tiny muted">(أول 3 ثواني: الجملة أو اللقطة اللي توقف السكرول)</span></label><input class="inp" id="sh_hook" dir="auto" value="${esc(d.hook || "")}" placeholder="مثلاً: «أنا كنت فاكرة إن ده نصب… لحد ما جربته»">
      <label class="f">السكريبت مشهد مشهد <span class="tiny muted">(اللقطة · الكلام · المدة بالثواني)</span></label>
      <div id="shScenes" class="dyn sh-list">${sc.map(sceneRow).join("")}</div>
      <div class="row" style="gap:8px;margin-top:4px"><button type="button" class="dyn-add" style="margin:0" onclick="dynAdd('shScenes', sceneRow({}));shTot()">+ مشهد</button><span class="spacer"></span><span id="shTot" class="tiny muted"></span></div>
      <label class="f">سكريبت كامل أو ملاحظات عليه <span class="tiny muted">(اختياري، لو حابب تكتبه نص واحد)</span></label><textarea class="inp" id="sh_script" dir="auto" rows="3" placeholder="الصق السكريبت هنا لو مكتوب جاهز">${esc(d.script || "")}</textarea>
      <div class="two"><div><label class="f">CTA في الآخر</label><input class="inp" id="sh_cta" dir="auto" list="moCtas" value="${esc(d.cta || "")}" placeholder="اختار أو اكتب"><datalist id="moCtas">${MO_CTAS.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div>
        <div><label class="f">المدة</label><input class="inp" id="sh_dur" dir="ltr" list="moDurs" value="${esc(d.dur || "")}" placeholder="30s"><datalist id="moDurs">${MO_DURS.map(a => `<option value="${a}">`).join("")}</datalist></div></div>
      <div class="two"><div><label class="f">مكان التصوير</label><input class="inp" id="sh_loc" dir="auto" value="${esc(d.loc || "")}" placeholder="مثلاً: مطبخ بيت، عربية، استوديو"></div>
        <div><label class="f">مين هيظهر</label><input class="inp" id="sh_cast" dir="auto" value="${esc(d.cast || "")}" placeholder="مثلاً: بنت سعودية 25 سنة، أو إيد بس"></div></div>
      <label class="f">المنتجات والحاجات المطلوبة <span class="tiny muted">(Props)</span></label><input class="inp" id="sh_props" dir="auto" value="${esc(d.props || "")}" placeholder="مثلاً: العلبة الجديدة، كوباية قهوة، رينج لايت">
      <label class="f">المقاسات</label>${diChecks("sh_size", MO_SIZES, (d.sizes || []).filter(z => !extraS.includes(z)), 1)}
      <input class="inp" id="sh_size_o" dir="auto" value="${esc(extraS.join("، "))}" placeholder="مقاس تاني؟ اكتبه (افصل بفاصلة)" style="margin-top:6px">
      <label class="f">المنصات</label>${diChecks("sh_plat", DI_PLATS, (d.plats || []).filter(p => !extraP.includes(p)))}
      <input class="inp" id="sh_plat_o" dir="auto" value="${esc(extraP.join("، "))}" placeholder="منصة تانية؟ (افصل بفاصلة)" style="margin-top:6px">
      <label class="f">ملاحظات للمصوّر</label><textarea class="inp" id="sh_note" dir="auto" rows="2" placeholder="مثلاً: صوّر رأسي، إضاءة طبيعية، وخد لقطات B-roll زيادة">${esc(d.note || "")}</textarea>
      <div id="shExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('shExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button>${isAdmin() && !(d.task && d.task.id) ? `<button class="btn" onclick="saveShoot('${cid}','${id || ""}',1)">حفظ وحوّلها لتاسك 📸</button>` : ""}<button class="btn primary" onclick="saveShoot('${cid}','${id || ""}')">حفظ</button></div>`, true);
  shTot();
}
function shRead(){
  const g = k => ($("#sh_" + k) ? $("#sh_" + k).value.trim() : ""), cb = n => [...document.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value), sp = k => g(k).split(/[,،]/).map(t => t.trim()).filter(Boolean);
  const u = $("#di_iurl") ? $("#di_iurl").value.trim() : ""; if (u) DI_INSP.push({ url: u });
  return { title: g("title"), type: g("type"), idea: g("idea"), insp: DI_INSP.slice(), hook: g("hook"), scenes: dynRead("shScenes", ["shot","say","sec"]).filter(z => z.shot || z.say), script: g("script"), cta: g("cta"), dur: g("dur"),
    loc: g("loc"), cast: g("cast"), props: g("props"), sizes: [...cb("sh_size"), ...sp("size_o")], plats: [...cb("sh_plat"), ...sp("plat_o")], note: g("note"), extra: dynRead("shExtra", ["label","value"]).filter(e => e.label || e.value) };
}
async function saveShoot(cid, id, thenTask){
  const d = shRead(); if (!d.dur && shSecs(d)) d.dur = shSecs(d) + "s";
  if (!d.title) d.title = (d.idea || d.hook).split("\n")[0].slice(0, 40) || d.type;
  if (!d.title) return toast("اكتب اسم الفكرة");
  const old = id ? ((shIdeas(cid).find(s => s.id === id) || {}).data || {}) : {};
  if (!thenTask) return stSave(cid, id, "shoot_idea", { ...old, ...d });
  try { let nid = id;
    if (id) await q(sb.from("strategy_items").update({ data: { ...old, ...d }, updated_at: new Date().toISOString() }).eq("id", id), "shupd");
    else { const r = await q(sb.from("strategy_items").insert({ client_id:cid, kind:"shoot_idea", data:d, sort: shIdeas(cid).length }).select(), "shins"); nid = r[0].id; }
    await loadStrat(cid, true); openIdeaTask(cid, nid, "shoot_idea");
  } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function dupShoot(cid, id){ const x = shIdeas(cid).find(s => s.id === id); if (!x) return; const d = JSON.parse(JSON.stringify(x.data)); delete d.task; d.title = (d.title || "") + " (نسخة)"; await stSave(cid, "", "shoot_idea", d); }
function shBrief(d){
  const L = [], sc = (d.scenes || []).filter(z => z.shot || z.say);
  if (d.type) L.push("نوع التصوير: " + d.type);
  if (d.idea) L.push("الفكرة:\n" + d.idea);
  if ((d.insp || []).length) L.push("الريفرنس:\n" + d.insp.map(i => normUrl(i.url)).join("\n"));
  if (d.hook) L.push("الـ Hook (أول 3 ثواني): " + d.hook);
  if (sc.length) L.push("السكريبت:\n" + sc.map((z, n) => `${n + 1}) ${z.shot || "—"}${z.sec ? ` (${z.sec} ث)` : ""}${z.say ? `\n   الكلام: ${z.say}` : ""}`).join("\n"));
  if (d.script) L.push((sc.length ? "ملاحظات السكريبت:\n" : "السكريبت:\n") + d.script);
  if (d.cta) L.push("CTA في الآخر: " + d.cta);
  const f = [d.dur, ...(d.sizes || [])].filter(Boolean); if (f.length) L.push("المدة والمقاسات: " + f.join(" · "));
  if ((d.plats || []).length) L.push("المنصات: " + d.plats.join(" · "));
  if (d.loc) L.push("مكان التصوير: " + d.loc);
  if (d.cast) L.push("مين هيظهر: " + d.cast);
  if (d.props) L.push("المطلوب: " + d.props);
  if (d.note) L.push("ملاحظات: " + d.note);
  (d.extra || []).filter(e => e.value).forEach(e => L.push((e.label || "خانة") + ": " + e.value));
  return L.join("\n\n");
}

/* ---- Offers ideas (session 7): one strategy_items row per offer, kind "offer_idea",
   data = { title, type, value, products, occ, from, to, code, cond, why, plats[], status, note, extra[], di }
   status is set by hand: idea / sent (to the client) / ok (approved) / live / done / no. No finance data here (product prices only). ---- */
const OF_ST = [ ["idea","فكرة","grey"], ["sent","اتبعتت للعميل","rp"], ["ok","العميل وافق","amb"], ["live","شغّال","ok"], ["done","خلص","grey"], ["no","اترفض","bad"] ];
const OF_TYPES = ["خصم نسبة %","خصم مبلغ","اشتري 1 وخد 1","اشتري 2 والتالت مجاناً","باندل / تجميعة بسعر أقل","هدية مع الطلب","شحن مجاني","كوبون","سعر خاص لفترة محدودة","عرض أول طلب","عرض على الكمية"];
const OF_OCC = ["رمضان","عيد الفطر","عيد الأضحى","اليوم الوطني السعودي","يوم التأسيس","الجمعة البيضاء / Black Friday","11.11","12.12","نزول الرواتب","العودة للمدارس","يوم الأم","الشتاء","الصيف","افتتاح / منتج جديد"];
const ofIdeas = cid => strOf(cid, "offer_idea");
const ofSt = k => OF_ST.find(s => s[0] === k) || OF_ST[0];
/* "شغّال دلوقتي" / "يبدأ بعد 5 أيام" / "خلص" from the dates */
function ofWhen(d){
  const t = todayK(); if (!d.from && !d.to) return "";
  if (d.to && d.to < t) return `<span class="chip grey">الفترة خلصت</span>`;
  if (d.from && d.from > t) { const n = daysBetween(t, d.from); return `<span class="chip amb">يبدأ ${n === 1 ? "بكرة" : `بعد ${n} ${n > 2 && n < 11 ? "أيام" : "يوم"}`}</span>`; }
  if (d.to) { const n = daysBetween(t, d.to); return `<span class="chip ok">${n === 0 ? "آخر يوم النهارده" : `فاضل ${n} ${n > 2 && n < 11 ? "أيام" : "يوم"}`}</span>`; }
  return `<span class="chip ok">بدأ</span>`;
}
const ofDates = d => d.from || d.to ? `<span dir="auto">${d.from ? fmtShort(d.from) : "…"} ← ${d.to ? fmtShort(d.to) : "…"}</span>` : "";
function ofView(c, edit){
  const L = ofIdeas(c.id), f = ui.ofF || "all";
  if (!L.length) return `<div class="mp-empty"><h3>لسه مفيش أفكار عروض</h3><p class="small muted">سجّل كل عرض بتفكر فيه للعميل: نوعه وقيمته، على أنهي منتجات، المناسبة والفترة، والكوبون والشروط. وتابع حالته: فكرة ← اتبعتت للعميل ← وافق ← شغّال ← خلص. ولما يتوافق عليه، اعمل منه فكرة تصميم بضغطة.</p>
    ${edit ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" onclick="openOffer('${c.id}')">+ أول عرض</button></div>` : ""}</div>`;
  const S = [...L].sort((a, b) => (a.data.from || "9999").localeCompare(b.data.from || "9999"));
  const cnt = k => S.filter(x => k === "all" || (x.data.status || "idea") === k).length;
  const fb = (k, l) => cnt(k) || k === "all" ? `<button class="${f === k ? "on" : ""}" onclick="ui.ofF='${k}';saveUi();render()">${l} <span class="tiny">${cnt(k)}</span></button>` : "";
  const shown = S.filter(x => f === "all" || (x.data.status || "idea") === f);
  let h = `<div class="row" style="margin:0 0 12px;gap:8px;flex-wrap:wrap"><div class="st-seg di-f">${fb("all","الكل")}${OF_ST.map(s => fb(s[0], s[1])).join("")}</div><span class="spacer"></span>
    ${edit ? `<button class="btn sm primary" onclick="openOffer('${c.id}')">+ عرض</button>` : ""}</div>`;
  h += `<div class="st-grid">${shown.map(x => ofCard(c, x, edit)).join("") || `<div class="small muted">مفيش عروض في الحالة دي.</div>`}${edit && f === "all" ? `<button class="st-addc" onclick="openOffer('${c.id}')">+ عرض جديد</button>` : ""}</div>`;
  const note = strOf(c.id, "offer_note")[0], text = (note && note.data.text) || "";
  if (edit || text) h += `<div class="st-sum"><label class="f" style="margin-top:0">ملاحظات عامة على العروض <span class="tiny muted">(إيه اللي اشتغل قبل كده، وإيه اللي العميل مش بيحب يعمله)</span></label>
    <textarea class="inp" dir="auto" rows="3" ${edit ? "" : "readonly"} placeholder="مثلاً: العميل مش بيحب الخصم أكتر من 20%، والشحن المجاني اشتغل أحسن من الخصم في رمضان اللي فات" onchange="saveStratNote('${c.id}',this.value,'offer_note')">${esc(text)}</textarea></div>`;
  return h;
}
function ofCard(c, x, edit){
  const d = x.data, s = ofSt(d.status);
  const row = (l, v) => v ? `<div class="st-f"><span>${l}</span><div>${v}</div></div>` : "";
  const tx = v => v ? `<span dir="auto" style="white-space:pre-wrap">${esc(v)}</span>` : "";
  const di = d.di && diIdeas(c.id).find(z => z.id === d.di);
  const tags = [d.type ? `<span class="st-tag" dir="auto">${esc(d.type)}</span>` : "", d.value ? `<span class="st-tag" dir="auto"><b>${esc(d.value)}</b></span>` : ""].join("");
  return `<div class="st-card di-card of-card">
    <div class="st-ch"><div style="flex:1;min-width:0"><b dir="auto">${esc(d.title || "عرض")}</b>${d.occ ? `<div class="tiny muted" dir="auto">🗓 ${esc(d.occ)}</div>` : ""}</div>
      ${edit ? `<select class="of-st chip ${s[2]}" title="غيّر الحالة" onchange="ofSetSt('${c.id}','${x.id}',this.value)">${OF_ST.map(o => `<option value="${o[0]}" ${o[0] === s[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>` : `<span class="chip ${s[2]}">${s[1]}</span>`}</div>
    ${tags ? `<div class="row" style="gap:4px">${tags}</div>` : ""}
    ${d.from || d.to ? `<div class="row small" style="gap:6px">📅 ${ofDates(d)} ${s[0] === "done" || s[0] === "no" ? "" : ofWhen(d)}</div>` : ""}
    ${d.why ? `<div class="small di-copy" dir="auto" style="white-space:pre-wrap">${esc(d.why)}</div>` : ""}
    <div class="st-body">
      ${row("المنتجات", tx(d.products))}
      ${row("الكوبون", d.code ? `<b class="of-code" dir="ltr">${esc(d.code)}</b>` : "")}
      ${row("الشروط", tx(d.cond))}
      ${row("المنصات", (d.plats || []).map(p => `<span class="st-tag"><bdi>${esc(p)}</bdi></span>`).join(""))}
      ${row("ملاحظات", tx(d.note))}
      ${(d.extra || []).filter(e => e.value).map(e => row(`<span dir="auto">${esc(e.label || "خانة")}</span>`, tx(e.value))).join("")}
      ${di ? row("التصميم", `<a href="#" onclick="ui.stTab='design';saveUi();render();return false">🎨 ${esc(di.data.title || "فكرة التصميم")} · ${diStatus(di.data).l}</a>`) : ""}
    </div>
    ${edit ? `<div class="row st-act">${di ? "" : `<button class="btn xs primary" onclick="ofToDesign('${c.id}','${x.id}')" title="يعمل فكرة في تاب Design ideas فيها تفاصيل العرض">🎨 اعمل منه فكرة تصميم</button>`}
      <button class="btn xs" onclick="openOffer('${c.id}','${x.id}')">✏️ تعديل</button><button class="btn xs ghost" onclick="dupOffer('${c.id}','${x.id}')" title="نسخة">⧉</button><span class="spacer"></span><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑</button></div>` : ""}</div>`;
}
function openOffer(cid, id){
  const x = id ? ofIdeas(cid).find(s => s.id === id) : null, d = x ? x.data : {};
  const extraP = (d.plats || []).filter(p => !DI_PLATS.includes(p)), st = d.status || "idea";
  openModal(`<h2>${x ? "تعديل عرض" : "عرض جديد"}</h2>
    <div class="mp-form st-form">
      <label class="f">اسم العرض</label><input class="inp" id="of_title" dir="auto" value="${esc(d.title || "")}" placeholder="مثلاً: خصم 20% على كل العطور في اليوم الوطني" autofocus>
      <div class="two"><div><label class="f">نوع العرض</label><input class="inp" id="of_type" dir="auto" list="ofTypes" value="${esc(d.type || "")}" placeholder="اختار أو اكتب"><datalist id="ofTypes">${OF_TYPES.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div>
        <div><label class="f">قيمة العرض</label><input class="inp" id="of_value" dir="auto" value="${esc(d.value || "")}" placeholder="مثلاً: 20% أو 50 ر.س أو هدية عطر صغير"></div></div>
      <label class="f">على أنهي منتجات</label><textarea class="inp" id="of_products" dir="auto" rows="2" placeholder="مثلاً: كل المتجر، أو قسم العود، أو أسماء منتجات معينة">${esc(d.products || "")}</textarea>
      <label class="f">المناسبة</label><input class="inp" id="of_occ" dir="auto" list="ofOcc" value="${esc(d.occ || "")}" placeholder="اختار أو اكتب (اختياري)"><datalist id="ofOcc">${OF_OCC.map(a => `<option value="${esc(a)}">`).join("")}</datalist>
      <div class="two"><div><label class="f">من يوم</label><input class="inp" type="date" id="of_from" value="${esc(d.from || "")}"></div><div><label class="f">لحد يوم</label><input class="inp" type="date" id="of_to" value="${esc(d.to || "")}"></div></div>
      <div class="two"><div><label class="f">كود الكوبون</label><input class="inp" id="of_code" dir="ltr" value="${esc(d.code || "")}" placeholder="مثلاً NATIONAL20"></div>
        <div><label class="f">الشروط</label><input class="inp" id="of_cond" dir="auto" value="${esc(d.cond || "")}" placeholder="مثلاً: على الطلبات فوق 200 ر.س"></div></div>
      <label class="f">ليه العرض ده؟ <span class="tiny muted">(الفكرة أو الأنجل)</span></label><textarea class="inp" id="of_why" dir="auto" rows="2" placeholder="مثلاً: المنافسين كلهم عاملين خصم، فإحنا نعمل هدية بدل الخصم عشان نحافظ على السعر">${esc(d.why || "")}</textarea>
      <label class="f">هيتعلن فين</label>${diChecks("of_plat", DI_PLATS, (d.plats || []).filter(p => !extraP.includes(p)))}
      <input class="inp" id="of_plat_o" dir="auto" value="${esc(extraP.join("، "))}" placeholder="منصة تانية؟ (افصل بفاصلة)" style="margin-top:6px">
      <label class="f">الحالة</label><div class="seg-pick">${OF_ST.map(o => `<label><input type="radio" name="of_st" value="${o[0]}" ${o[0] === st ? "checked" : ""}><span>${o[1]}</span></label>`).join("")}</div>
      <label class="f">ملاحظات</label><textarea class="inp" id="of_note" dir="auto" rows="2" placeholder="أي حاجة تانية">${esc(d.note || "")}</textarea>
      <div id="ofExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('ofExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveOffer('${cid}','${id || ""}')">حفظ</button></div>`, true);
}
async function saveOffer(cid, id){
  const g = k => ($("#of_" + k) ? $("#of_" + k).value.trim() : "");
  const d = { title: g("title"), type: g("type"), value: g("value"), products: g("products"), occ: g("occ"), from: g("from"), to: g("to"), code: g("code"), cond: g("cond"), why: g("why"),
    plats: [...[...document.querySelectorAll('input[name="of_plat"]:checked')].map(i => i.value), ...g("plat_o").split(/[,،]/).map(t => t.trim()).filter(Boolean)],
    status: (document.querySelector('input[name="of_st"]:checked') || {}).value || "idea", note: g("note"), extra: dynRead("ofExtra", ["label","value"]).filter(e => e.label || e.value) };
  if (!d.title) d.title = [d.type, d.value, d.occ].filter(Boolean).join(" · ");
  if (!d.title) return toast("اكتب اسم العرض");
  if (d.from && d.to && d.to < d.from) return toast("يوم النهاية قبل يوم البداية");
  const old = id ? ((ofIdeas(cid).find(s => s.id === id) || {}).data || {}) : {};
  await stSave(cid, id, "offer_idea", { ...old, ...d });
}
async function ofSetSt(cid, id, v){
  const x = ofIdeas(cid).find(s => s.id === id); if (!x) return;
  try { await q(sb.from("strategy_items").update({ data: { ...x.data, status: v }, updated_at: new Date().toISOString() }).eq("id", id), "ofst"); x.data.status = v; toast("الحالة: " + ofSt(v)[1]); render(); }
  catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function dupOffer(cid, id){ const x = ofIdeas(cid).find(s => s.id === id); if (!x) return; const d = JSON.parse(JSON.stringify(x.data)); delete d.di; d.status = "idea"; d.title = (d.title || "") + " (نسخة)"; await stSave(cid, "", "offer_idea", d); }
/* makes a Design idea that carries the offer details, and links it back to the offer */
async function ofToDesign(cid, id){
  const x = ofIdeas(cid).find(s => s.id === id); if (!x) return; const d = x.data;
  const note = [d.products && "المنتجات: " + d.products, (d.from || d.to) && `الفترة: ${d.from ? fmtShort(d.from) : "…"} لحد ${d.to ? fmtShort(d.to) : "…"}`, d.code && "الكوبون: " + d.code, d.cond && "الشروط: " + d.cond].filter(Boolean).join("\n");
  const di = { title: "عرض: " + (d.title || ""), angle: DI_ANGLES[0], tagline: [d.value, d.type].filter(Boolean).join(" · ") || d.title, copy: d.why || "", plats: (d.plats || []).slice(), note, insp: [], sizes: [], from_offer: id };
  try {
    const r = await q(sb.from("strategy_items").insert({ client_id:cid, kind:"design_idea", data:di, sort: diIdeas(cid).length }).select(), "ofdi");
    await q(sb.from("strategy_items").update({ data: { ...d, di: r[0].id }, updated_at: new Date().toISOString() }).eq("id", id), "ofdil");
    await loadStrat(cid, true); toast("اتعملت فكرة تصميم ✓ عدّل فيها في Design ideas");
  } catch(e){ toast("ماتعملتش: " + (e.message || e)); }
}

/* ---- Advertising Account Analysis (24 Nov 2026): one strategy_items row per ad account the client ran before, kind "ad_account",
   data = { plat, acc, url, by, from, to, state, cur, goal, spend, res, rev, roas, cpa, cpm, ctr, cvr, freq, track, track_note,
            structure, best, worst, creative, aud, issues, rate, recs, files, note, extra[] }
   roas / cpa are worked out from spend + revenue / results when left empty. Summary note kind "ads_note". Ad spend only, no billing. ---- */
const AD_PLATS = [ ["Meta","FB/IG"], ["Google",""], ["TikTok",""], ["Snapchat",""], ["X",""], ["LinkedIn",""] ];
const AD_STATE = { on:["شغّال","ok"], off:["واقف","grey"], limit:["عليه قيود","amb"], ban:["مقفول / Banned","bad"] };
const AD_TRACK = { good:["سليم","ok"], part:["فيه مشاكل","amb"], none:["مفيش تتبع","bad"] };
const AD_GOALS = ["مشتريات","ليدز","رسايل واتساب","مكالمات","زيارات للموقع","تحميلات تطبيق","وصول / مشاهدات"];
const AD_BY = ["العميل نفسه","وكالة","فريلانسر","إحنا"];
const AD_CURS = ["SAR","EGP","USD","AED","KWD","QAR","BHD","IQD"];
const AD_N = [ { k:"spend", l:"الصرف", m:1 }, { k:"res", l:"النتايج" }, { k:"rev", l:"المبيعات (Revenue)", m:1 }, { k:"roas", l:"ROAS", x:1 }, { k:"cpa", l:"تكلفة النتيجة (CPA)", m:1 },
  { k:"cpm", l:"CPM", m:1 }, { k:"ctr", l:"CTR", p:1 }, { k:"cvr", l:"Conversion rate", p:1 }, { k:"freq", l:"Frequency" } ];
const AD_T = [ { k:"structure", l:"الهيكلة", ph:"مثلاً: 3 كامبينات Sales CBO + كامبين Retargeting، أهداف الكامبينات، ABO ولا CBO" },
  { k:"best", l:"إيه اللي اشتغل", ph:"أحسن كامبينات / أوديانس / كرييتفز وأرقامهم" }, { k:"worst", l:"إيه اللي ماشتغلش", ph:"الهدر، الكامبينات الخسرانة، الأخطاء" },
  { k:"creative", l:"الكرييتف", ph:"نوع الكرييتف اللي كان شغال: UGC، صور منتج، موشن… وإيه اللي جاب نتيجة" }, { k:"aud", l:"الأوديانس", ph:"Broad، Interests، Lookalike، Retargeting… وإيه اللي كسب" },
  { k:"issues", l:"مشاكل الحساب", ph:"رفض إعلانات، تقييد، مشاكل دفع، باند" }, { k:"recs", l:"التوصيات", ph:"هنكمل على إيه، وهنغيّر إيه، وأول حاجة هنعملها" } ];
const adAccs = cid => strOf(cid, "ad_account");
const adNum = v => { const t = String(v == null ? "" : v).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,،\s%x×]/gi, ""); const n = parseFloat(t); return isFinite(n) ? n : null; };
const adCu = (d, c) => { const k = d.cur || (c && c.currency) || "SAR"; return CUR_AR[k] || k; };
/* the number to show: typed value, or worked out (ROAS = rev / spend, CPA = spend / results) */
function adVal(d, k){
  const v = adNum(d[k]); if (v != null) return { v, auto:false };
  const s = adNum(d.spend), r = adNum(d.rev), n = adNum(d.res);
  if (k === "roas" && s && r != null) return { v: r / s, auto:true };
  if (k === "cpa" && s != null && n) return { v: s / n, auto:true };
  return null;
}
function adShow(d, f, c){
  const o = adVal(d, f.k); if (!o) return "";
  const n = o.v, txt = f.m ? money("", n, adCu(d, c), n % 1 ? 2 : 0) : f.x ? `<bdi dir="ltr"><b class="num">${fmt2(n)}x</b></bdi>` : f.p ? `<bdi dir="ltr"><b class="num">${+n.toFixed(2)}%</b></bdi>` : `<bdi dir="ltr"><b class="num">${n % 1 ? fmt2(n) : fmt(n)}</b></bdi>`;
  return txt + (o.auto ? ` <span class="tiny muted" title="محسوبة من الأرقام اللي فوق">(محسوبة)</span>` : "");
}
const adPer = d => d.from || d.to ? `<span dir="auto">${d.from ? fmtShort(d.from) : "…"} ← ${d.to ? fmtShort(d.to) : "…"}</span>` : "";
const adChip = (map, k) => map[k] ? `<span class="chip ${map[k][1]}">${map[k][0]}</span>` : "";
const adPIc = p => { const k = String(p || "").toLowerCase(); const s = /meta|face|insta/.test(k) ? ["mt","M"] : /google/.test(k) ? ["gg","G"] : /tik/.test(k) ? ["tt","TT"] : /snap/.test(k) ? ["snap","SC"] : /^x$|twitter/.test(k) ? ["x","X"] : /linked/.test(k) ? ["li","in"] : ["", (p || "?").slice(0, 2)]; return `<span class="soc-ic ${s[0]}">${esc(s[1])}</span>`; };
function adView(c, edit){
  const L = adAccs(c.id), mode = ui.adMode === "table" ? "table" : "cards";
  const note = strOf(c.id, "ads_note")[0], text = (note && note.data.text) || "";
  if (!L.length) return `<div class="mp-empty"><h3>لسه ماحللتش أكونتات الإعلانات</h3><p class="small muted">ضيف كل منصة العميل اتعلن عليها قبل كده (Meta، Google، TikTok، Snapchat…): الفترة، الصرف والنتايج، الـ ROAS والـ CPA، التتبع، الهيكلة، إيه اللي اشتغل وإيه اللي ماشتغلش، والتوصيات. وبعدين قارن المنصات في جدول واحد.</p>
    ${edit ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" onclick="openAdAcc('${c.id}')">+ أول منصة</button></div>` : ""}</div>`;
  /* totals: spend / revenue / results per currency */
  const T = {}; L.forEach(x => { const k = x.data.cur || c.currency || "SAR", t = T[k] = T[k] || { s:0, r:0, n:0, hs:0, hr:0 }; const s = adNum(x.data.spend), r = adNum(x.data.rev), n = adNum(x.data.res); if (s != null) { t.s += s; t.hs = 1; } if (r != null) { t.r += r; t.hr = 1; } if (n != null) t.n += n; });
  const tot = Object.entries(T).filter(([, t]) => t.hs || t.hr).map(([k, t]) => `<div class="ad-tot"><span class="tiny muted">إجمالي الصرف${Object.keys(T).length > 1 ? ` (${esc(k)})` : ""}</span><b>${t.hs ? money("", t.s, CUR_AR[k] || k, 0) : "—"}</b>${t.hr ? `<span class="tiny">مبيعات ${money("", t.r, CUR_AR[k] || k, 0)}${t.hs && t.s ? ` · ROAS <bdi dir="ltr"><b>${fmt2(t.r / t.s)}x</b></bdi>` : ""}</span>` : t.n ? `<span class="tiny">${fmt(t.n)} نتيجة${t.s ? ` · CPA ${money("", t.s / t.n, CUR_AR[k] || k, 2)}` : ""}</span>` : ""}</div>`).join("");
  let h = `<div class="row" style="margin:0 0 12px;gap:6px;flex-wrap:wrap"><div class="st-seg"><button class="${mode === "cards" ? "on" : ""}" onclick="ui.adMode='cards';saveUi();render()">كروت</button><button class="${mode === "table" ? "on" : ""}" onclick="ui.adMode='table';saveUi();render()">جدول مقارنة</button></div>
    <span class="tiny muted">${L.length} ${L.length === 1 ? "منصة" : L.length < 11 ? "منصات" : "منصة"}</span><span class="spacer"></span>${edit ? `<button class="btn sm primary" onclick="openAdAcc('${c.id}')">+ منصة</button>` : ""}</div>`;
  if (tot) h += `<div class="ad-tots">${tot}</div>`;
  if (mode === "table") {
    const cell = v => v || `<span class="muted">—</span>`;
    const rows = [
      ["الأكونت", x => x.data.acc ? `<span dir="auto">${esc(x.data.acc)}</span>` : ""], ["مين كان شغال", x => x.data.by ? `<span dir="auto">${esc(x.data.by)}</span>` : ""],
      ["الفترة", x => adPer(x.data)], ["الحالة", x => adChip(AD_STATE, x.data.state)], ["الهدف", x => x.data.goal ? `<span dir="auto">${esc(x.data.goal)}</span>` : ""],
      ...AD_N.map(f => [f.l, x => adShow(x.data, f, c)]), ["التتبع", x => adChip(AD_TRACK, x.data.track) + (x.data.track_note ? `<div class="tiny" dir="auto">${esc(x.data.track_note)}</div>` : "")],
      ["التقييم", x => adChip(ST_RATE, x.data.rate)], ...AD_T.map(f => [f.l, x => x.data[f.k] ? `<span dir="auto">${esc(x.data[f.k])}</span>` : ""])
    ];
    const lbs = [...new Set(L.flatMap(x => (x.data.extra || []).map(e => e.label).filter(Boolean)))];
    h += `<div class="st-tbl"><table><thead><tr><th></th>${L.map(x => `<th>${adPIc(x.data.plat)} <b dir="auto">${esc(x.data.plat || "—")}</b>${x.data.url ? ` <a href="${esc(normUrl(x.data.url))}" target="_blank" rel="noopener" class="tiny">فتح ↗</a>` : ""}</th>`).join("")}</tr></thead><tbody>
      ${rows.filter(([, fn]) => L.some(x => fn(x))).map(([l, fn]) => `<tr><th>${l}</th>${L.map(x => `<td>${cell(fn(x))}</td>`).join("")}</tr>`).join("")}
      ${lbs.map(lb => `<tr><th dir="auto">${esc(lb)}</th>${L.map(x => { const e = (x.data.extra || []).find(e => e.label === lb); return `<td>${e && e.value ? `<span dir="auto">${esc(e.value)}</span>` : `<span class="muted">—</span>`}</td>`; }).join("")}</tr>`).join("")}
      </tbody></table></div>`;
  } else {
    h += `<div class="st-grid">${L.map(x => adCard(c, x, edit)).join("")}${edit ? `<button class="st-addc" onclick="openAdAcc('${c.id}')">+ منصة جديدة</button>` : ""}</div>`;
  }
  if (edit || text) h += `<div class="st-sum"><label class="f" style="margin-top:0">الخلاصة <span class="tiny muted">(أحسن منصة، فين الهدر، وهنبدأ بإيه)</span></label>
    <textarea class="inp" dir="auto" rows="4" ${edit ? "" : "readonly"} placeholder="مثلاً: Snapchat كان أرخص CPA بس الـ ROAS ضعيف، وMeta الـ Pixel فيه مشكلة في حدث Purchase. نبدأ بإصلاح التتبع وبعدين نعيد تست الكرييتفز" onchange="saveStratNote('${c.id}',this.value,'ads_note')">${esc(text)}</textarea></div>`;
  return h;
}
function adCard(c, x, edit){
  const d = x.data, row = (l, v) => v ? `<div class="st-f"><span>${l}</span><div>${v}</div></div>` : "";
  const tx = v => v ? `<span dir="auto" style="white-space:pre-wrap">${esc(v)}</span>` : "";
  const nums = AD_N.map(f => [f, adShow(d, f, c)]).filter(([, v]) => v);
  const sub = [d.acc ? `<span dir="auto">${esc(d.acc)}</span>` : "", d.by ? `<span dir="auto">${esc(d.by)}</span>` : "", adPer(d)].filter(Boolean).join(" · ");
  return `<div class="st-card ad-card">
    <div class="st-ch"><div style="flex:1;min-width:0">${adPIc(d.plat)} <b dir="auto">${esc(d.plat || "منصة")}</b>${d.url ? ` <a href="${esc(normUrl(d.url))}" target="_blank" rel="noopener" class="tiny">فتح الأكونت ↗</a>` : ""}${sub ? `<div class="tiny muted">${sub}</div>` : ""}</div>
      <div class="row" style="gap:4px">${adChip(AD_STATE, d.state)}${d.rate && ST_RATE[d.rate] ? `<span class="chip ${ST_RATE[d.rate][1]}" title="تقييم الأكونت">${ST_RATE[d.rate][0]}</span>` : ""}</div></div>
    ${d.goal ? `<div class="row" style="gap:4px"><span class="st-tag" dir="auto">🎯 ${esc(d.goal)}</span></div>` : ""}
    ${nums.length ? `<div class="st-rates ad-nums">${nums.map(([f, v]) => `<span><i>${f.l}</i>${v}</span>`).join("")}</div>` : ""}
    <div class="st-body">
      ${row("التتبع", [adChip(AD_TRACK, d.track), tx(d.track_note)].filter(Boolean).join(" "))}
      ${AD_T.map(f => row(f.l, tx(d[f.k]))).join("")}
      ${row("ريبورت / سكرينات", d.files ? `<a href="${esc(normUrl(d.files))}" target="_blank" rel="noopener">فتح ↗</a>` : "")}
      ${row("ملاحظات", tx(d.note))}
      ${(d.extra || []).filter(e => e.value).map(e => row(`<span dir="auto">${esc(e.label || "خانة")}</span>`, tx(e.value))).join("")}
    </div>
    ${edit ? `<div class="row st-act"><button class="btn xs" onclick="openAdAcc('${c.id}','${x.id}')">✏️ تعديل</button><span class="spacer"></span><button class="btn xs ghost" onclick="delStrat('${c.id}','${x.id}')">🗑 مسح</button></div>` : ""}</div>`;
}
function openAdAcc(cid, id){
  const c = clientById(cid), x = id ? adAccs(cid).find(s => s.id === id) : null, d = x ? x.data : { cur: c.currency || "SAR" };
  const inp = (k, ph, ltr, list) => `<input class="inp" id="ad_${k}" dir="${ltr ? "ltr" : "auto"}" value="${esc(d[k] == null ? "" : d[k])}" placeholder="${ph || ""}"${list ? ` list="${list}"` : ""}>`;
  const num = (f) => `<div><label class="f">${f.l}${f.k === "roas" || f.k === "cpa" ? ` <span class="tiny muted">(سيبها فاضية تتحسب)</span>` : ""}</label><input class="inp" id="ad_${f.k}" dir="ltr" inputmode="decimal" value="${esc(d[f.k] == null ? "" : d[f.k])}" placeholder="${f.p ? "%" : f.x ? "x" : ""}"></div>`;
  const pick = (k, map) => `<div class="seg-pick">${Object.entries(map).map(([o, [l]]) => `<label><input type="radio" name="ad_${k}" value="${o}" ${d[k] === o ? "checked" : ""}><span>${l}</span></label>`).join("")}<label><input type="radio" name="ad_${k}" value="" ${!d[k] ? "checked" : ""}><span>مش محدد</span></label></div>`;
  const curs = [...new Set([...(d.cur ? [d.cur] : []), ...AD_CURS])];
  openModal(`<h2>${x ? "تعديل تحليل الأكونت" : "تحليل أكونت إعلانات"}</h2>
    <div class="mp-form st-form">
      <div class="st-sec">الأساسيات</div>
      <label class="f">المنصة</label><input class="inp" id="ad_plat" dir="auto" list="adPlats" value="${esc(d.plat || "")}" placeholder="اختار أو اكتب" autofocus><datalist id="adPlats">${AD_PLATS.map(p => `<option value="${esc(p[0])}">`).join("")}</datalist>
      <div class="two"><div><label class="f">اسم / ID الأكونت</label>${inp("acc", "مثلاً: Store Ads 2025 أو 123-456-7890")}</div><div><label class="f">لينك الأكونت</label>${inp("url", "https://…", 1)}</div></div>
      <div class="two"><div><label class="f">مين كان شغال عليه</label>${inp("by", "اختار أو اكتب اسم الوكالة", 0, "adBy")}<datalist id="adBy">${AD_BY.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div>
        <div><label class="f">الهدف</label>${inp("goal", "اختار أو اكتب", 0, "adGoals")}<datalist id="adGoals">${AD_GOALS.map(a => `<option value="${esc(a)}">`).join("")}</datalist></div></div>
      <div class="two"><div><label class="f">الفترة اللي حللتها: من</label><input class="inp" type="date" id="ad_from" value="${esc(d.from || "")}"></div><div><label class="f">لحد</label><input class="inp" type="date" id="ad_to" value="${esc(d.to || "")}"></div></div>
      <label class="f">حالة الأكونت</label>${pick("state", AD_STATE)}
      <div class="st-sec">الأرقام <span class="tiny muted" style="font-weight:400">(اكتب اللي موجود بس)</span></div>
      <label class="f">العملة</label><select class="inp" id="ad_cur">${curs.map(k => `<option value="${k}" ${k === (d.cur || c.currency || "SAR") ? "selected" : ""}>${k}${CUR_AR[k] ? " · " + CUR_AR[k] : ""}</option>`).join("")}</select>
      <div class="two">${num(AD_N[0])}${num(AD_N[1])}</div><div class="two">${num(AD_N[2])}${num(AD_N[3])}</div><div class="two">${num(AD_N[4])}${num(AD_N[5])}</div><div class="two">${num(AD_N[6])}${num(AD_N[7])}</div><div class="two">${num(AD_N[8])}<div></div></div>
      <div class="st-sec">التتبع</div>
      ${pick("track", AD_TRACK)}
      <textarea class="inp" id="ad_track_note" dir="auto" rows="2" placeholder="مثلاً: Pixel شغال بس مفيش Conversion API، وحدث Purchase بيتسجل مرتين" style="margin-top:6px">${esc(d.track_note || "")}</textarea>
      <div class="st-sec">التحليل</div>
      ${AD_T.map(f => `<label class="f">${f.l}</label><textarea class="inp" id="ad_${f.k}" dir="auto" rows="2" placeholder="${esc(f.ph)}">${esc(d[f.k] || "")}</textarea>`).join("")}
      <label class="f">تقييمك للأكونت</label>${pick("rate", ST_RATE)}
      <label class="f">لينك ريبورت أو سكرينات</label>${inp("files", "لينك Drive أو شيت", 1)}
      <label class="f">ملاحظات</label><textarea class="inp" id="ad_note" dir="auto" rows="2" placeholder="أي حاجة تانية">${esc(d.note || "")}</textarea>
      <div id="adExtra" class="dyn" style="margin-top:10px">${(d.extra || []).map(extraRow).join("")}</div>
      <button type="button" class="dyn-add" onclick="dynAdd('adExtra', extraRow({}), true)">+ خانة جديدة <span class="tiny muted">(تسمّيها زي ما تحب)</span></button>
    </div>
    <div class="actions"><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="saveAdAcc('${cid}','${id || ""}')">حفظ</button></div>`, true);
}
async function saveAdAcc(cid, id){
  const g = k => ($("#ad_" + k) ? $("#ad_" + k).value.trim() : ""), r = k => (document.querySelector(`input[name="ad_${k}"]:checked`) || {}).value || "";
  const d = { plat: g("plat"), acc: g("acc"), url: g("url"), by: g("by"), goal: g("goal"), from: g("from"), to: g("to"), state: r("state"), cur: g("cur"),
    track: r("track"), track_note: g("track_note"), rate: r("rate"), files: g("files"), note: g("note"), extra: dynRead("adExtra", ["label","value"]).filter(e => e.label || e.value) };
  for (const f of AD_N) { const v = g(f.k); if (v && adNum(v) == null) return toast(`«${f.l}» لازم يبقى رقم`); d[f.k] = v; }
  AD_T.forEach(f => d[f.k] = g(f.k));
  if (!d.plat) return toast("اختار المنصة");
  if (d.from && d.to && d.to < d.from) return toast("يوم النهاية قبل يوم البداية");
  const old = id ? ((adAccs(cid).find(s => s.id === id) || {}).data || {}) : {};
  await stSave(cid, id, "ad_account", { ...old, ...d });
}


/* ================= Library (Sheets + Creative library) =================
   table library_items: kind 'sheet' (admin only) | 'creative' (team can view + add own). */
let LIB = null, LIBload = null;
function loadLib(force){
  if (LIBload && !force) return LIBload;
  LIBload = (async () => { try { LIB = await q(sb.from("library_items").select("*").order("created_at", { ascending:false }).limit(3000), "lib"); } catch(e){ LIB = []; toast("مقدرتش أجيب المكتبة: " + (e.message || e)); } render(); })();
  return LIBload;
}
const libCanEdit = it => isAdmin() || (it.kind === "creative" && it.created_by === me.id);
function libSrc(u){
  const h = (String(u).match(/^https?:\/\/([^\/?#]+)/i) || [])[1] || ""; const d = h.replace(/^www\./, "").toLowerCase();
  const map = [["docs.google.com/spreadsheets","Google Sheets"],["tiktok","TikTok"],["instagram","Instagram"],["facebook.com/ads/library","Meta Ad Library"],["facebook","Facebook"],["fb.watch","Facebook"],["snapchat","Snapchat"],["youtu","YouTube"],["drive.google","Drive"],["docs.google","Google Docs"],["pinterest","Pinterest"],["behance","Behance"],["x.com","X"],["twitter","X"],["canva","Canva"],["figma","Figma"],["dropbox","Dropbox"]];
  const full = String(u).toLowerCase(); for (const [k, l] of map) if (full.includes(k)) return l; return d || "لينك";
}
function viewLibrary(){
  if (!LIB) { loadLib(); return pageHead("Library", "") + `<div class="card empty">بيحمّل…</div>`; }
  if (!can("library")) ui.libTab = "creative"; else if (!ui.libTab) ui.libTab = isAdmin() ? "sheet" : "creative";
  const k = ui.libTab, qs = (ui.libQ || "").trim().toLowerCase();
  const all = LIB.filter(x => x.kind === k);
  const niches = [...new Set(LIB.filter(x => x.kind === "creative" && x.niche).map(x => x.niche.trim()))].sort((a,b) => a.localeCompare(b, "ar"));
  if (ui.libNiche && !niches.includes(ui.libNiche)) ui.libNiche = "";
  const list = all.filter(x => (k !== "creative" || !ui.libNiche || (x.niche||"").trim() === ui.libNiche) && (!qs || [x.url, x.name, x.note, x.niche].join(" ").toLowerCase().includes(qs)));
  const tabs = can("library") ? `<div class="stabs"><button class="${k === "sheet" ? "on" : ""}" onclick="ui.libTab='sheet';ui.libQ='';render()">Sheets <span class="tiny muted">${LIB.filter(x => x.kind === "sheet").length}</span></button><button class="${k === "creative" ? "on" : ""}" onclick="ui.libTab='creative';ui.libQ='';render()">Creative library <span class="tiny muted">${LIB.filter(x => x.kind === "creative").length}</span></button></div>` : "";
  const add = k === "sheet" && !isAdmin() ? "" : k === "sheet"
    ? `<div class="lib-add"><input class="inp" id="lbU" placeholder="لينك الشيت" dir="ltr"><input class="inp" id="lbN" placeholder="ده إيه؟ (مثلاً: ستراكشر Search لعميل X)" dir="auto" onkeydown="if(event.key==='Enter')libAdd()"><button class="btn primary" onclick="libAdd()">+ ضيف</button></div>`
    : `<div class="lib-add c"><input class="inp" id="lbU" placeholder="لينك الكرييتف" dir="ltr"><input class="inp" id="lbN" placeholder="الاسم" dir="auto"><input class="inp" id="lbH" placeholder="النيتش (مثلاً: عطور)" dir="auto" list="lbNiches" value="${esc(ui.libNiche || "")}" onkeydown="if(event.key==='Enter')libAdd()"><datalist id="lbNiches">${niches.map(n => `<option value="${esc(n)}">`).join("")}</datalist><button class="btn primary" onclick="libAdd()">+ ضيف</button></div>`;
  const chips = k === "creative" && niches.length ? `<div class="lib-chips"><button class="${!ui.libNiche ? "on" : ""}" onclick="ui.libNiche='';render()">الكل <span>${all.length}</span></button>${niches.map(n => `<button class="${ui.libNiche === n ? "on" : ""}" onclick="ui.libNiche='${esc(jsq(n))}';render()">${esc(n)} <span>${all.filter(x => (x.niche||"").trim() === n).length}</span></button>`).join("")}</div>` : "";
  const row = it => `<div class="lib-row"><a class="lib-open" href="${esc(normUrl(it.url))}" target="_blank" rel="noopener">فتح ↗</a>
      <div class="lib-main">${k === "creative" ? `<b>${esc(it.name || "بدون اسم")}</b>${it.niche ? ` <span class="chip">${esc(it.niche)}</span>` : ""}` : `<b>${esc(it.note || "بدون وصف")}</b>`}
        <div class="tiny muted"><span class="lib-src">${esc(libSrc(normUrl(it.url)))}</span> · ${fmtShort(keyOf(new Date(it.created_at)))}</div></div>
      <button class="btn xs ghost" onclick="libCopy('${it.id}')" title="انسخ اللينك">نسخ</button>${libCanEdit(it) ? `<button class="btn xs ghost" onclick="libEdit('${it.id}')">تعديل</button>` : ""}</div>`;
  const empty = all.length ? `<div class="empty small">مفيش نتايج.</div>` : `<div class="empty small">${k === "sheet" ? "لسه مفيش شيتات. حط اللينك واكتب قدامه ده إيه." : "لسه مفيش كرييتفز. حط اللينك والاسم والنيتش."}</div>`;
  return pageHead("Library", k === "sheet" ? (isAdmin() ? "كل شيتاتك في مكان واحد. بتظهرلك إنت بس واللي مدّيله الصلاحية." : "شيتات زياد · قراية بس.") : "مكتبة كرييتفز للإلهام، متقسمة بالنيتش" + (isAdmin() ? ". الفريق بيشوفها ويقدر يضيف." : "."))
    + tabs + (add ? `<div class="card">${add}</div>` : "") + chips
    + `<div class="row" style="margin:14px 0 8px"><input class="search" placeholder="دوّر…" value="${esc(ui.libQ || "")}" oninput="ui.libQ=this.value;libRedraw()" id="lbQ"><span class="tiny muted">${list.length} من ${all.length}</span></div>`
    + `<div class="card lib-list">${list.map(row).join("") || empty}</div>`;
}
function libRedraw(){ const pos = $("#lbQ") ? $("#lbQ").selectionStart : null; render(); const i = $("#lbQ"); if (i) { i.focus(); if (pos != null) i.setSelectionRange(pos, pos); } }
async function libAdd(){
  const k = ui.libTab, url = ($("#lbU").value || "").trim(), n = ($("#lbN").value || "").trim(), h = $("#lbH") ? $("#lbH").value.trim() : "";
  if (!url) return toast("حط اللينك"); if (k === "sheet" && !n) return toast("اكتب الشيت ده إيه"); if (k === "creative" && !n) return toast("اكتب اسم الكرييتف"); if (k === "creative" && !h) return toast("اختار أو اكتب النيتش");
  const row = k === "sheet" ? { kind:k, url, note:n } : { kind:k, url, name:n, niche:h, created_by: me.id };
  try { await q(sb.from("library_items").insert(row), "libadd"); toast("اتضاف ✓"); await loadLib(true); } catch(e){ toast("ماتضافش: " + (e.message || e)); }
}
function libCopy(id){ const it = LIB.find(x => x.id === id); if (!it) return; try { navigator.clipboard.writeText(normUrl(it.url)); toast("اتنسخ ✓"); } catch(e){ toast("مقدرتش أنسخ"); } }
function libEdit(id){
  const it = LIB.find(x => x.id === id); if (!it) return; const cr = it.kind === "creative";
  const niches = [...new Set(LIB.filter(x => x.kind === "creative" && x.niche).map(x => x.niche.trim()))];
  openModal(`<h2>${cr ? "تعديل الكرييتف" : "تعديل الشيت"}</h2>
    <label class="f">اللينك</label><input class="inp" id="leU" dir="ltr" value="${esc(it.url)}">
    ${cr ? `<label class="f">الاسم</label><input class="inp" id="leN" dir="auto" value="${esc(it.name || "")}">
      <label class="f">النيتش</label><input class="inp" id="leH" dir="auto" list="leNiches" value="${esc(it.niche || "")}"><datalist id="leNiches">${niches.map(n => `<option value="${esc(n)}">`).join("")}</datalist>`
      : `<label class="f">ده إيه؟</label><input class="inp" id="leN" dir="auto" value="${esc(it.note || "")}">`}
    <div class="actions"><button class="btn ghost danger" onclick="libDel('${id}')">🗑 امسح</button><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="libSave('${id}')">حفظ</button></div>`);
}
async function libSave(id){
  const it = LIB.find(x => x.id === id), url = $("#leU").value.trim(), n = $("#leN").value.trim(); if (!url || !n) return toast("في خانة فاضية");
  const up = it.kind === "creative" ? { url, name:n, niche: $("#leH").value.trim() || null } : { url, note:n };
  try { await q(sb.from("library_items").update(up).eq("id", id), "libupd"); closeModal(); toast("اتحفظ ✓"); await loadLib(true); } catch(e){ toast("ماتحفظش: " + (e.message || e)); }
}
async function libDel(id){ if (!confirm2("تمسح اللينك ده من المكتبة؟")) return; try { await q(sb.from("library_items").delete().eq("id", id), "libdel"); closeModal(); toast("اتمسح"); await loadLib(true); } catch(e){ toast("ماتمسحش"); } }

/* ================= Strategy → branded PDF / presentation (25 Nov 2026) =================
   openStratExport(cid): pick the tabs to include; exportStratPdf(cid, keys): opens a print window with
   A4-landscape slides (same look as the Media plan PDF). Pages are chunked; any page that still overflows
   is shrunk to fit by the script inside the print window. No task / finance data goes in. */
const SX_SECS = [
  ["store", "المتجر والمنافسين", "Store & Competitors", cid => strOf(cid, "store").length],
  ["social", "Social Media", "Social Media", cid => strOf(cid, "store").filter(x => ST_SOC.some(p => stSocOf(x.data, p.k))).length],
  ["ads", "Advertising Account Analysis", "Ad Accounts", cid => strOf(cid, "ad_account").length],
  ["avatar", "Customer Avatar", "Customer Avatar", cid => strOf(cid, "avatar").length],
  ["kw", "KW research", "Keyword Research", cid => strOf(cid, "kw_group").length],
  ["design", "Design ideas", "Design Ideas", cid => strOf(cid, "design_idea").length],
  ["motion", "Motion ideas", "Motion Ideas", cid => strOf(cid, "motion_idea").length],
  ["shoot", "Shooting ideas", "Shooting Ideas", cid => strOf(cid, "shoot_idea").length],
  ["offer", "Offers ideas", "Offers Ideas", cid => strOf(cid, "offer_idea").length]
];
async function openStratExport(cid){
  if (!(cid in STR)) await loadStrat(cid);
  const L = SX_SECS.map(s => [s, s[3](cid)]);
  if (!L.some(([, n]) => n)) return toast("الاستراتيجي فاضي، ضيف حاجة الأول");
  openModal(`<h2>Export الاستراتيجي</h2><p class="small muted" style="margin:0 0 10px">هيطلع ملف بهويتك، صفحات عرضية زي البريزنتيشن. اختار التابات اللي عايزها، وبعدين اختار «Save as PDF» من نافذة الطباعة.</p>
    <div class="sx-list">${L.map(([s, n]) => `<label class="sx-it${n ? "" : " off"}"><input type="checkbox" name="sxSec" value="${s[0]}" ${n ? "checked" : "disabled"}><span>${s[1]}</span><span class="tiny muted">${n ? n : "فاضي"}</span></label>`).join("")}</div>
    <div class="row" style="margin-top:14px;gap:8px"><button class="btn sm ghost" onclick="document.querySelectorAll('input[name=sxSec]:not(:disabled)').forEach(i=>i.checked=!i.checked)">عكس الاختيار</button><span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" onclick="const k=[...document.querySelectorAll('input[name=sxSec]:checked')].map(i=>i.value);if(!k.length)return toast('اختار تاب واحد على الأقل');closeModal();exportStratPdf('${cid}',k)">⬇ اطلع PDF</button></div>`);
}
function exportStratPdf(cid, keys){
  const c = clientById(cid), win = window.open("", "_blank"); if (!win) return toast("المتصفح منع الصفحة، اسمح بالـ Pop-ups للسيستم");
  keys = keys || SX_SECS.filter(s => s[3](cid)).map(s => s[0]);
  const E = x => esc(x == null ? "" : String(x)), has = v => !(v == null || v === "" || (Array.isArray(v) && !v.length));
  const chunk = (a, n) => { const r = []; for (let i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; };
  const T = v => `<span dir="auto">${E(v)}</span>`, url = (v, s) => `<a href="${E(normUrl(v))}" dir="ltr">${E(s || String(v).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>`;
  const ch = (map, k) => map[k] ? `<span class="chip ${map[k][1]}">${map[k][0]}</span>` : "";
  const tags = a => (a || []).filter(Boolean).map(t => `<span class="tag">${E(t)}</span>`).join("");
  const row = (l, v, raw) => has(v) ? `<div class="fr"><span>${l}</span><div>${raw ? v : `<span class="pre" dir="auto">${E(v)}</span>`}</div></div>` : "";
  const extra = a => (a || []).filter(e => e && has(e.value)).map(e => row(E(e.label || "خانة"), e.value)).join("");
  const note = k => { const n = strOf(cid, k)[0]; return (n && n.data.text) || ""; };
  const logo = c.logo_url ? `<img class="clogo" src="${E(c.logo_url)}">` : `<div class="clogo ph">${E((c.name || "?").slice(0,1))}</div>`;
  const dt = new Date().toLocaleDateString("ar-EG", { day:"numeric", month:"long", year:"numeric" });
  let pg = 0, sn = 0, html = "";
  const toc = [];
  const page = (sec, t, body, cls) => { html += `<section class="pg${cls ? " " + cls : ""}"><div class="hd"><div><div class="eb">${String(sn).padStart(2,"0")} / ${sec}</div><h1>${t}</h1></div>${logo}</div><div class="bd">${body}</div><div class="foot">${ZLOCK(false)}<span>${E(c.name)} · Strategy · <span class="num">${++pg + 1}</span></span></div></section>`; };
  const divider = (en, ar, sub) => { sn++; toc.push([sn, ar, en]); html += `<section class="pg dark dv"><div><div class="eb">${String(sn).padStart(2,"0")}</div><h1 class="big">${ar}</h1><div class="sub2">${en}${sub ? " · " + sub : ""}</div></div><div class="cvf">${ZLOCK(true)}<span>${E(c.name)}</span></div></section>`; pg++; };
  const noteCard = (t, v) => v ? `<div class="card hlc"><div class="ct">${t}</div><div class="pre big2" dir="auto">${E(v)}</div></div>` : "";
  const ideaImgs = d => { const I = (d.insp || []).filter(i => i && (i.img || i.url)); const im = I.filter(i => i.img || isImgUrl(i.url)).slice(0, 4), ln = I.filter(i => !(i.img || isImgUrl(i.url)) && i.url);
    return (im.length ? `<div class="imgs">${im.map(i => `<img src="${E(i.img || i.url)}">`).join("")}</div>` : "") + (ln.length ? row("الإلهام", ln.map(i => url(i.url)).join("<br>"), 1) : ""); };
  const sizes = d => tags((d.sizes || []).map(s => String(s))), plats = d => tags(d.plats);
  const stores = stSorted(cid);
  const body = [];

  for (const k of keys) {
    if (k === "store" && stores.length) {
      divider("Store & Competitors", "المتجر والمنافسين", `${stores.length - (stores.some(x => x.data.self) ? 1 : 0)} منافس`);
      const short = ST_F.filter(f => ["platform","speed","uiux","img","desc","price","cmp","best","pay","inst"].includes(f.k));
      for (const S of chunk(stores, 5)) {
        const F = short.filter(f => S.some(x => stVal(f, x.data)));
        page("Store & Competitors", "مقارنة سريعة", `<table class="tb cmp"><thead><tr><th></th>${S.map(x => `<th class="${x.data.self ? "me" : ""}"><b dir="auto">${E(x.data.name || "—")}</b>${x.data.self ? ` <span class="me-b">متجرنا</span>` : ""}${x.data.url ? `<div class="u">${url(x.data.url)}</div>` : ""}</th>`).join("")}</tr></thead><tbody>${F.map(f => `<tr><th>${f.l}</th>${S.map(x => `<td class="${x.data.self ? "me" : ""}">${f.k === "cmp" && x.data.self ? "—" : f.t === "url" ? (x.data[f.k] ? url(x.data[f.k]) : "—") : stVal(f, x.data) || "—"}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      }
      const long = ST_F.filter(f => ["products","offers","strengths","weak"].includes(f.k));
      for (const S of chunk(stores.filter(x => long.some(f => has(x.data[f.k])) || (x.data.extra || []).some(e => has(e.value))), 3))
        page("Store & Competitors", "تحليل كل متجر", `<div class="g3">${S.map(x => `<div class="card${x.data.self ? " me" : ""}"><div class="ch"><b dir="auto">${E(x.data.name || "—")}</b>${x.data.self ? `<span class="me-b">متجرنا</span>` : ch(ST_CMP, x.data.cmp)}</div>${long.map(f => row(f.l, x.data[f.k])).join("")}${extra(x.data.extra)}</div>`).join("")}</div>`);
      if (note("store_note")) page("Store & Competitors", "الخلاصة والفرص", noteCard("إيه اللي طلعنا بيه من التحليل", note("store_note")));
    }
    if (k === "social") {
      const S0 = stores.filter(x => ST_SOC.some(p => stSocOf(x.data, p.k)));
      if (!S0.length) continue;
      divider("Social Media", "السوشيال ميديا", "المتجر والمنافسين على كل منصة");
      for (const S of chunk(S0, 5)) {
        const P = ST_SOC.filter(p => S.some(x => stSocOf(x.data, p.k)));
        const cell = (x, p) => { const v = stSocOf(x.data, p.k); if (!v) return "—"; if (v.has === false) return `<span class="mu">مش موجود</span>`;
          return `${v.fol ? `<b class="num" dir="ltr">${stFol(v)}</b> <span class="mu">متابع</span>` : ""}${ST_ENG[v.eng] ? `<div><span class="mu">التفاعل</span> ${ch(ST_ENG, v.eng)}</div>` : ""}${(v.media || []).length ? `<div>${tags(v.media)}${v.pct ? ` <span class="mu">${E(v.pct)}%</span>` : ""}</div>` : ""}${v.note ? `<div class="sm" dir="auto">${E(v.note)}</div>` : ""}${v.url ? `<div class="u">${url(v.url, "الحساب ↗")}</div>` : ""}`; };
        const tot = x => ST_SOC.reduce((a, p) => { const v = stSocOf(x.data, p.k); return a + (v && v.has !== false ? stNum(v.fol) : 0); }, 0);
        const ex = [...new Set(S.flatMap(x => (x.data.social_extra || []).map(e => e.label).filter(Boolean)))];
        page("Social Media", "الحسابات والمتابعين", `<table class="tb cmp"><thead><tr><th></th>${S.map(x => `<th class="${x.data.self ? "me" : ""}"><b dir="auto">${E(x.data.name || "—")}</b>${x.data.self ? ` <span class="me-b">متجرنا</span>` : ""}</th>`).join("")}</tr></thead><tbody>${P.map(p => `<tr><th><span class="soc ${p.k}">${p.s}</span> ${p.l}</th>${S.map(x => `<td class="${x.data.self ? "me" : ""}">${cell(x, p)}</td>`).join("")}</tr>`).join("")}${ex.map(lb => `<tr><th dir="auto">${E(lb)}</th>${S.map(x => { const e = (x.data.social_extra || []).find(e => e.label === lb); return `<td class="${x.data.self ? "me" : ""}">${e && e.value ? T(e.value) : "—"}</td>`; }).join("")}</tr>`).join("")}<tr class="tot"><th>إجمالي المتابعين</th>${S.map(x => `<td class="${x.data.self ? "me" : ""}"><b class="num" dir="ltr">${stFmt(tot(x)) || "—"}</b></td>`).join("")}</tr></tbody></table>`);
      }
      if (note("social_note")) page("Social Media", "الخلاصة", noteCard("ملاحظات السوشيال", note("social_note")));
    }
    if (k === "ads") {
      const A = strOf(cid, "ad_account"); if (!A.length) continue;
      divider("Ad Accounts", "تحليل أكونتات الإعلانات", `${A.length} ${A.length === 1 ? "أكونت" : "أكونتات"}`);
      const nv = (d, f) => { const o = adVal(d, f.k); if (!o) return "—"; const n = o.v; return (f.m ? `<b class="num">${(+n).toLocaleString("en-US", { maximumFractionDigits: n % 1 ? 2 : 0 })}</b> <span class="mu">${E(adCu(d, c))}</span>` : f.x ? `<b class="num" dir="ltr">${fmt2(n)}x</b>` : f.p ? `<b class="num" dir="ltr">${+n.toFixed(2)}%</b>` : `<b class="num">${n % 1 ? fmt2(n) : fmt(n)}</b>`) + (o.auto ? ` <span class="mu">(محسوبة)</span>` : ""); };
      const head = d => `${E(d.plat || "—")}${d.acc ? `<div class="mu" dir="auto">${E(d.acc)}</div>` : ""}`;
      for (const S of chunk(A, 5)) {
        const N = AD_N.filter(f => S.some(x => adVal(x.data, f.k)));
        page("Ad Accounts", "الأرقام جنب بعض", `<table class="tb cmp"><thead><tr><th></th>${S.map(x => `<th>${head(x.data)}</th>`).join("")}</tr></thead><tbody>
          <tr><th>الحالة</th>${S.map(x => `<td>${ch(AD_STATE, x.data.state) || "—"}</td>`).join("")}</tr>
          ${S.some(x => x.data.by) ? `<tr><th>كان شغال عليه</th>${S.map(x => `<td>${x.data.by ? T(x.data.by) : "—"}</td>`).join("")}</tr>` : ""}
          ${S.some(x => x.data.goal) ? `<tr><th>الهدف</th>${S.map(x => `<td>${x.data.goal ? T(x.data.goal) : "—"}</td>`).join("")}</tr>` : ""}
          ${S.some(x => x.data.from || x.data.to) ? `<tr><th>الفترة</th>${S.map(x => `<td>${adPer(x.data) || "—"}</td>`).join("")}</tr>` : ""}
          ${N.map(f => `<tr><th>${f.l}</th>${S.map(x => `<td>${nv(x.data, f)}</td>`).join("")}</tr>`).join("")}
          ${S.some(x => x.data.track) ? `<tr><th>التتبع</th>${S.map(x => `<td>${ch(AD_TRACK, x.data.track) || "—"}${x.data.track_note ? `<div class="sm" dir="auto">${E(x.data.track_note)}</div>` : ""}</td>`).join("")}</tr>` : ""}
          ${S.some(x => x.data.rate) ? `<tr><th>التقييم</th>${S.map(x => `<td>${x.data.rate ? T(x.data.rate) : "—"}</td>`).join("")}</tr>` : ""}</tbody></table>`);
      }
      for (const x of A) { const d = x.data, R = AD_T.filter(f => has(d[f.k]));
        if (!R.length && !(d.extra || []).some(e => has(e.value)) && !d.note && !d.files) continue;
        const half = Math.ceil(R.length / 2);
        page("Ad Accounts", `${adPIc(d.plat).replace(/soc-ic/, "soc")} ${E(d.plat || "أكونت")} <span class="hb">${d.acc ? E(d.acc) : ""}</span>`, `<div class="g2"><div class="card">${R.slice(0, half).map(f => row(f.l, d[f.k])).join("")}</div><div class="card">${R.slice(half).map(f => row(f.l, d[f.k])).join("")}${extra(d.extra)}${row("ملاحظات", d.note)}${d.files ? row("ريبورت / سكرينات", url(d.files), 1) : ""}</div></div>`);
      }
      if (note("ads_note")) page("Ad Accounts", "الخلاصة", noteCard("خلاصة تحليل الأكونتات", note("ads_note")));
    }
    if (k === "avatar") {
      const A = strOf(cid, "avatar"); if (!A.length) continue;
      divider("Customer Avatar", "العميل المستهدف", `${A.length} Avatar`);
      for (const S of chunk(A, 2)) page("Customer Avatar", "مين العميل اللي بنكلّمه", `<div class="g2">${S.map(x => { const d = x.data;
        return `<div class="card"><div class="ch"><span class="av">${E((d.name || "؟").trim().charAt(0))}</span><div style="flex:1"><b dir="auto">${E(d.name || "Avatar")}</b><div class="mu">${[d.gender, d.age, d.region].filter(Boolean).map(E).join(" · ")}</div></div></div>${ST_AV.map(f => has(d[f.k]) ? row(f.l, Array.isArray(d[f.k]) ? tags(d[f.k]) : d[f.k], Array.isArray(d[f.k])) : "").join("")}${extra(d.extra)}</div>`; }).join("")}</div>`);
    }
    if (k === "kw") {
      const G = kwGroups(cid); if (!G.length) continue;
      const all = G.flatMap(g => g.data.kws || []), cu = cur(c) || "SAR";
      divider("Keyword Research", "بحث الكلمات", `${G.length} مجموعة · ${all.length} كلمة · ${stFmt(kwSum(all)) || "—"} بحث/شهر`);
      const cols = KW_COLS.filter(f => all.some(k => has(k[f.k])));
      const blocks = G.flatMap(g => { const K = g.data.kws || []; const parts = chunk(K.length ? K : [null], 16);
        return parts.map((P, i) => ({ g, P, first: i === 0, n: P.filter(Boolean).length + 3 })); });
      let cur2 = [], load = 0; const pages = [];
      blocks.forEach(b => { if (load + b.n > 22 && cur2.length) { pages.push(cur2); cur2 = []; load = 0; } cur2.push(b); load += b.n; }); if (cur2.length) pages.push(cur2);
      for (const P of pages) page("Keyword Research", "مجموعات الكلمات", P.map(b => { const d = b.g.data, K = d.kws || [];
        return `<div class="kw"><div class="ch"><b dir="auto">${E(d.name || "مجموعة")}${b.first ? "" : " <span class='mu'>(تكملة)</span>"}</b><span class="mu">${K.length} كلمة${kwSum(K) ? ` · <bdi dir="ltr">${stFmt(kwSum(K))}</bdi> بحث/شهر` : ""}</span></div>${b.P.filter(Boolean).length ? `<table class="tb"><thead><tr><th>الكلمة</th>${cols.map(f => `<th>${f.l}${f.k === "low" || f.k === "high" ? ` <span class="mu">(${E(CUR_AR[cu] || cu)})</span>` : ""}</th>`).join("")}</tr></thead><tbody>${b.P.filter(Boolean).map(w => `<tr><td dir="auto"><b>${E(w.t)}</b></td>${cols.map(f => `<td>${f.k === "comp" ? (ch(KW_COMP, kwComp(w.comp)) || E(w.comp || "—")) : `<span class="num" dir="ltr">${E(w[f.k] || "—")}</span>`}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}${b.first && d.note ? `<div class="sm" dir="auto">${E(d.note)}</div>` : ""}</div>`; }).join(""));
      if (note("kw_note")) page("Keyword Research", "الخلاصة", noteCard("ملاحظات بحث الكلمات", note("kw_note")));
    }
    if (k === "design") {
      const A = diIdeas(cid); if (!A.length) continue;
      divider("Design Ideas", "أفكار التصميم", `${A.length} ${A.length === 1 ? "فكرة" : "أفكار"}`);
      for (const S of chunk(A, 3)) page("Design Ideas", "أفكار التصميم", `<div class="g3">${S.map(x => { const d = x.data;
        return `<div class="card idea"><div class="ch"><b dir="auto">${E(d.title || "فكرة")}</b></div>${d.angle ? `<div class="mu">${E(d.angle)}</div>` : ""}${d.tagline ? `<div class="tl" dir="auto">${E(d.tagline)}</div>` : ""}${row("Ad copy", d.copy)}${row("المقاسات", sizes(d), 1)}${row("المنصات", plats(d), 1)}${d.lp ? row("اللاندنج", url(d.lp, decodeURIComponent(String(d.lp)).replace(/^https?:\/\/(www\.)?/, "").slice(0, 60)), 1) : ""}${ideaImgs(d)}${row("ملاحظات", d.note)}${extra(d.extra)}</div>`; }).join("")}</div>`);
    }
    if (k === "motion") {
      const A = moIdeas(cid); if (!A.length) continue;
      divider("Motion Ideas", "أفكار الموشن والفيديو", `${A.length} ${A.length === 1 ? "فكرة" : "أفكار"}`);
      for (const S of chunk(A, 2)) page("Motion Ideas", "أفكار الموشن", `<div class="g2">${S.map(x => { const d = x.data;
        return `<div class="card idea"><div class="ch"><b dir="auto">${E(d.title || "فكرة")}</b>${d.dur ? `<span class="pill num">${E(d.dur)}</span>` : ""}</div>${d.type ? `<div class="mu">${E(d.type)}</div>` : ""}${row("الفكرة", d.idea)}${row("التعديلات", d.edits)}${row("النص على الشاشة", d.ost)}${row("المزيكا", d.music)}${row("Voice-over", d.vo === "yes" ? (d.vo_text || "أيوه") : d.vo === "no" ? "لأ" : "")}${row("CTA", d.cta)}${row("المقاسات", sizes(d), 1)}${row("المنصات", plats(d), 1)}${ideaImgs(d)}${row("ملاحظات", d.note)}${extra(d.extra)}</div>`; }).join("")}</div>`);
    }
    if (k === "shoot") {
      const A = shIdeas(cid); if (!A.length) continue;
      divider("Shooting Ideas", "أفكار التصوير والسكريبتات", `${A.length} ${A.length === 1 ? "فكرة" : "أفكار"}`);
      for (const S of chunk(A, 2)) page("Shooting Ideas", "أفكار التصوير", `<div class="g2">${S.map(x => { const d = x.data, sc = (d.scenes || []).filter(s => s && (s.shot || s.say || s.sec)), tt = sc.reduce((a, s) => a + (parseFloat(s.sec) || 0), 0);
        return `<div class="card idea"><div class="ch"><b dir="auto">${E(d.title || "فكرة")}</b>${d.dur || tt ? `<span class="pill num">${E(d.dur || tt + "s")}</span>` : ""}</div>${d.type ? `<div class="mu">${E(d.type)}</div>` : ""}${row("الفكرة", d.idea)}${row("الهوك", d.hook)}${sc.length ? `<table class="tb sc"><thead><tr><th>#</th><th>اللقطة</th><th>بيتقال إيه</th><th>ث</th></tr></thead><tbody>${sc.map((s, i) => `<tr><td class="num">${i + 1}</td><td dir="auto">${E(s.shot || "")}</td><td dir="auto">${E(s.say || "")}</td><td class="num">${E(s.sec || "")}</td></tr>`).join("")}</tbody></table>` : ""}${row("السكريبت", d.script)}${row("CTA", d.cta)}${row("المكان", d.loc)}${row("مين بيظهر", d.cast)}${row("الأدوات", d.props)}${row("المقاسات", sizes(d), 1)}${row("المنصات", plats(d), 1)}${ideaImgs(d)}${row("ملاحظات", d.note)}${extra(d.extra)}</div>`; }).join("")}</div>`);
    }
    if (k === "offer") {
      const A = strOf(cid, "offer_idea").slice().sort((a, b) => String(a.data.from || "9").localeCompare(String(b.data.from || "9"))); if (!A.length) continue;
      divider("Offers Ideas", "أفكار العروض", `${A.length} ${A.length === 1 ? "عرض" : "عروض"}`);
      for (const S of chunk(A, 10)) page("Offers Ideas", "العروض على بعض", `<table class="tb"><thead><tr><th>العرض</th><th>النوع</th><th>القيمة</th><th>المناسبة</th><th>الفترة</th><th>الحالة</th></tr></thead><tbody>${S.map(x => { const d = x.data, s = ofSt(d.status); return `<tr><td dir="auto"><b>${E(d.title || "—")}</b></td><td dir="auto">${E(d.type || "—")}</td><td dir="auto">${E(d.value || "—")}</td><td dir="auto">${E(d.occ || "—")}</td><td>${ofDates(d) || "—"}</td><td><span class="chip ${s[2]}">${s[1]}</span></td></tr>`; }).join("")}</tbody></table>`);
      for (const S of chunk(A.filter(x => ["products","code","cond","why","note"].some(f => has(x.data[f])) || (x.data.extra || []).some(e => has(e.value))), 3))
        page("Offers Ideas", "تفاصيل العروض", `<div class="g3">${S.map(x => { const d = x.data;
          return `<div class="card idea"><div class="ch"><b dir="auto">${E(d.title || "عرض")}</b>${d.value ? `<span class="pill">${E(d.value)}</span>` : ""}</div>${d.type ? `<div class="mu">${E(d.type)}${d.occ ? " · " + E(d.occ) : ""}</div>` : ""}${row("المنتجات", d.products)}${row("الكوبون", d.code)}${row("الشروط", d.cond)}${row("ليه العرض ده", d.why)}${row("المنصات", plats(d), 1)}${row("ملاحظات", d.note)}${extra(d.extra)}</div>`; }).join("")}</div>`);
      if (note("offer_note")) page("Offers Ideas", "ملاحظات عامة", noteCard("ملاحظات العروض", note("offer_note")));
    }
  }
  if (!toc.length) { win.close(); return toast("التابات اللي اخترتها فاضية"); }
  const cover = `<section class="pg dark"><div class="cv">${logo}<div class="eb">STRATEGY</div><h1 class="big">الاستراتيجية</h1><div class="sub">${E(c.name)}</div><div class="sub2">${E(dt)}</div></div><div class="cvf">${ZLOCK(true)}<span>إعداد: زياد إبراهيم — Performance Media Buyer</span></div></section>`;
  const tocPg = `<section class="pg"><div class="hd"><div><div class="eb">CONTENTS</div><h1>المحتوى</h1></div>${logo}</div><div class="bd"><div class="toc">${toc.map(([n, ar, en]) => `<div class="ti"><span class="num">${String(n).padStart(2,"0")}</span><b>${ar}</b><i>${en}</i></div>`).join("")}</div></div><div class="foot">${ZLOCK(false)}<span>${E(c.name)} · Strategy · <span class="num">1</span></span></div></section>`;
  const css = `@page{size:A4 landscape;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#888;font-family:Tajawal,sans-serif;color:#111a1f}.num,.eb{font-family:'IBM Plex Mono',monospace}
.pg{width:297mm;height:210mm;background:#f5f4ef;margin:0 auto 10px;padding:12mm 15mm 20mm;position:relative;overflow:hidden;page-break-after:always;break-after:page;display:flex;flex-direction:column}
.pg.dark{background:#0e1418;color:#eef1ec;justify-content:space-between;padding:14mm 16mm}
@media print{body{background:none}.pg{margin:0}}
.lock{display:flex;align-items:center;gap:8px}.lock b{display:block;font-size:14px}.lock span{font-size:10px;color:#535e67;letter-spacing:.04em}.dark .lock span{color:#9aa6a0}
.cv{margin-top:16mm}.cv .clogo{width:30mm;height:30mm;margin-bottom:10mm}.eb{color:#0b5d57;font-size:12px;letter-spacing:.14em}.dark .eb{color:#3fc1a9;font-size:14px;letter-spacing:.2em}.big{font-size:64px;margin:4px 0 8px;line-height:1.15}.sub{font-size:28px;font-weight:700}.sub2{font-size:17px;color:#9aa6a0;margin-top:6px}
.dv>div:first-child{margin-top:auto;margin-bottom:auto}.dv .eb{font-size:40px;color:#c8f04a}
.cvf{display:flex;flex-direction:row-reverse;justify-content:space-between;align-items:center;font-size:13px;color:#9aa6a0}
.hd{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6mm;flex:none}.hd h1{font-size:28px;margin:2px 0 0;display:flex;align-items:center;gap:10px}.hb{font-size:15px;color:#535e67;font-weight:500}
.bd{flex:1;min-height:0;overflow:hidden;font-size:calc(13px * var(--z,1))}.bd.fit{zoom:var(--z)}
.clogo{width:16mm;height:16mm;border-radius:10px;object-fit:contain;background:#fff;border:1px solid #d6d4cb;padding:4px}.clogo.ph{display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#0b5d57}
.foot{position:absolute;bottom:7mm;left:15mm;right:15mm;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#535e67;flex-direction:row-reverse}
.card{background:#fff;border:1px solid #d6d4cb;border-radius:12px;padding:12px 14px;break-inside:avoid}.card.me{border:2px solid #0b5d57}.ct{font-weight:700;margin-bottom:8px;font-size:15px}
.hlc{border-inline-start:6px solid #c8f04a}.big2{font-size:16px;line-height:1.85}
.ch{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px}.ch b{font-size:16px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;align-items:start}
.fr{display:grid;grid-template-columns:24mm 1fr;gap:8px;padding:5px 0;border-top:1px dashed #e3e1d8}.fr>span{color:#535e67;font-size:.88em}.fr>div{word-break:break-word;min-width:0}.pre{white-space:pre-wrap;line-height:1.65}
a{color:#0b5d57;text-decoration:none;word-break:break-all}.u{font-size:.85em;font-family:'IBM Plex Mono',monospace}
.mu{color:#535e67;font-size:.88em;font-weight:400}.sm{font-size:.88em;color:#33404a;margin-top:2px}
.tag,.st-tag{display:inline-block;background:#f0efe8;border:1px solid #e3e1d8;border-radius:99px;padding:0 8px;margin:1px 2px;font-size:.88em}
.pill{background:#c8f04a;border-radius:6px;padding:1px 8px;font-size:12px;font-weight:700;white-space:nowrap}.me-b{background:#0b5d57;color:#fff;border-radius:99px;padding:1px 8px;font-size:11px;font-weight:500}
.chip{display:inline-block;border-radius:99px;padding:1px 9px;font-size:.85em;white-space:nowrap}.chip.ok{background:#dcebe7;color:#0b5d57}.chip.amb{background:#fff1cc;color:#8a6100}.chip.bad,.chip.warn{background:#fbe0dd;color:#a5281b}.chip.grey{background:#eee;color:#535e67}.chip.rp{background:#e5e3f7;color:#4b3fa0}
.tb{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #d6d4cb}.tb th{text-align:right;color:#535e67;font-weight:500;font-size:.9em;border-bottom:1px solid #d6d4cb;padding:7px 8px;background:#fbfaf6;vertical-align:top}.tb td{padding:7px 8px;border-bottom:1px solid #eeede7;vertical-align:top}
.cmp thead th{color:#111a1f;font-size:1em}.cmp tbody th{width:30mm}.cmp td.me,.cmp th.me{background:#eef6f3}.tot td,.tot th{background:#f5f4ef;font-weight:700}
.soc{display:inline-flex;min-width:22px;height:20px;padding:0 4px;border-radius:6px;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:800;font-family:'IBM Plex Mono',monospace;background:#111a1f;vertical-align:middle}.soc.ig{background:#c13584}.soc.tt{background:#111}.soc.snap{background:#f7d600;color:#111}.soc.yt{background:#e00}.soc.mt{background:#1877f2}.soc.gg{background:#4285f4}.soc.li{background:#0a66c2}
.av{width:34px;height:34px;border-radius:50%;background:#0b5d57;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;flex:none}
.kw{margin-bottom:10px}.kw .tb{font-size:.92em}
.tl{background:#0e1418;color:#c8f04a;border-radius:8px;padding:8px 10px;font-weight:700;font-size:1.1em;margin:6px 0}
.imgs{display:flex;gap:6px;margin:6px 0;flex-wrap:wrap}.imgs img{height:24mm;max-width:40mm;object-fit:cover;border-radius:6px;border:1px solid #e3e1d8}
.sc{font-size:.88em;margin:6px 0}
.toc{display:grid;grid-template-columns:1fr 1fr;gap:10px 24px;margin-top:4mm}.ti{display:flex;align-items:baseline;gap:12px;border-bottom:1px solid #d6d4cb;padding:10px 0}.ti .num{color:#0b5d57;font-size:22px;font-weight:600}.ti b{font-size:20px}.ti i{font-style:normal;color:#535e67;font-size:13px;margin-inline-start:auto;font-family:'IBM Plex Mono',monospace}
.bar{position:fixed;top:10px;left:10px;z-index:9;display:flex;gap:6px}.bar button{font:inherit;padding:8px 14px;border-radius:8px;border:0;background:#0b5d57;color:#fff;cursor:pointer}@media print{.bar{display:none}}`;
  const fit = `function fit(){document.querySelectorAll('.bd').forEach(b=>{let z=1;b.style.setProperty('--z',1);while(b.scrollHeight>b.clientHeight+2&&z>.6){z-=.04;b.style.setProperty('--z',z.toFixed(2));}if(b.scrollHeight>b.clientHeight+2){b.classList.add('fit');}})}`;
  win.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>Strategy — ${E(c.name)}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=IBM+Plex+Mono:wght@400;600&display=swap" rel="stylesheet"><style>${css}</style></head><body><div class="bar"><button onclick="print()">⬇ حفظ PDF</button></div>${cover}${tocPg}${html}<script>${fit}
Promise.all([document.fonts?document.fonts.ready:0,...[...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r}))]).then(()=>{fit();setTimeout(()=>print(),500)})<\/script></body></html>`);
  win.document.close();
}


/* ================= Dark mode (5 Dec 2026): per-device choice for everyone (admin + team) ================= */
// stored in localStorage "zs-theme": "dark" | "light" | missing = follow the device. Applied early by a script in <head>.
function themeGet(){ try { const t = localStorage.getItem("zs-theme"); return t === "dark" || t === "light" ? t : "auto"; } catch(_) { return "auto"; } }
function themeIsDark(){ const t = themeGet(); return t === "dark" || (t === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
function themeSet(t){
  try { if (t === "auto") localStorage.removeItem("zs-theme"); else localStorage.setItem("zs-theme", t); } catch(_){}
  if (t === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  render();
}
function themeToggle(){ themeSet(themeIsDark() ? "light" : "dark"); }
function themeBtn(){ const d = themeIsDark(); return `<button class="thb" onclick="themeToggle()" title="${d ? "الوضع الفاتح" : "الوضع الداكن (Dark mode)"}" aria-label="${d ? "الوضع الفاتح" : "الوضع الداكن"}">${d ? "☀️" : "🌙"}</button>`; }
function themeCard(){ const t = themeGet(), b = (k, l) => `<button class="${t === k ? "on" : ""}" onclick="themeSet('${k}')">${l}</button>`;
  return `<div class="card" style="max-width:520px;margin-top:14px"><b>شكل السيستم</b><div class="tiny muted" style="margin:2px 0 10px">الاختيار ده على الجهاز ده بس.</div><div class="thseg">${b("light","☀️ فاتح")}${b("dark","🌙 داكن")}${b("auto","تلقائي زي الجهاز")}</div></div>`; }
{ const _sa = settingsAccount; settingsAccount = function(){ return _sa.apply(this, arguments) + themeCard(); }; }
if (window.matchMedia) { try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (themeGet() === "auto" && typeof me !== "undefined" && me) render(); }); } catch(_){} }


/* ================= Self-logged tasks (5 Dec 2026): members with the "today" grant log what they did ================= */
// one-off task assigned to himself (created_by = him), on one of his clients or general; shows in Zyad's Today with his avatar + "سجّلها <name>"
function openSelfTask(id){
  const t = id ? tasks.find(x => x.id === id) : null, dk = t ? t.date : ui.date;
  const mine = clients.filter(c => myMembership(c.id) && c.status !== "paused");
  const done = t ? isDone(t.id, t.date) : true;
  openModal(`<h2>${t ? "تعديل التاسك" : "سجّل تاسك عملته"}</h2>
    <label class="f">العميل</label><select class="inp" id="slC"><option value="">عام (مش لعميل)</option>${mine.map(c => `<option value="${c.id}" ${(t ? t.clientId : ui.slC) === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
    <label class="f">عملت إيه؟</label><input class="inp" id="slT" dir="auto" value="${esc(t ? t.title : "")}" placeholder="مثلاً: نزّلت 3 كرييتف جديد على تيك توك">
    <label class="f">تفاصيل <span class="tiny muted">(اختياري: لينكات، أرقام، ملاحظات)</span></label><textarea class="inp" id="slB" dir="auto" rows="4">${esc(t ? t.brief || "" : "")}</textarea>
    <div class="two"><div><label class="f">اليوم</label><input class="inp" type="date" id="slD" value="${dk}"></div>
      <div style="display:flex;align-items:flex-end"><label class="check" style="margin:0 0 8px"><input type="checkbox" id="slDone" ${done ? "checked" : ""}> خلصتها</label></div></div>
    <p class="tiny muted" style="margin:8px 0 0">هتظهر لزياد في Today باسمك.</p>
    <div class="actions">${t ? `<button class="btn ghost danger sm" onclick="delSelfTask('${t.id}')">🗑 امسح</button>` : ""}<span class="spacer"></span><button class="btn" onclick="closeModal()">إلغاء</button><button class="btn primary" id="slBtn" onclick="saveSelfTask('${id || ""}')">حفظ</button></div>`);
  setTimeout(() => { const i = $("#slT"); if (i) i.focus(); }, 50);
}
async function saveSelfTask(id){
  const title = $("#slT").value.trim(), date = $("#slD").value, cid = $("#slC").value || null, done = $("#slDone").checked;
  if (!title) return toast("اكتب عملت إيه"); if (!date) return toast("اختار اليوم");
  const old = id ? tasks.find(x => x.id === id) : null;
  const row = { client_id:cid, assignee_id:me.id, created_by:me.id, title, kind:null, repeat:"once", days:[], date, brief: $("#slB").value.trim() || null, needs_review:false, skip_friday:false, paused:false };
  $("#slBtn").disabled = true;
  try {
    let tid = id;
    if (id) { await q(sb.from("tasks").update(row).eq("id", id), "selfupd"); Object.assign(old, mapTask({ ...row, id, created:old.created })); if (old.date !== date || !done) await setDone(id, old.date, false); }
    else { const [r] = await q(sb.from("tasks").insert(row).select(), "selfins"); tasks.push(mapTask(r)); tid = r.id; }
    if (done) await setDone(tid, date, true);
    ui.slC = cid; ui.date = date; closeModal(); render(); toast("اتسجّلت ✓");
  } catch(e){ $("#slBtn").disabled = false; toast("ماتحفظتش: " + (e.message || e)); }
}
async function delSelfTask(id){ if (!confirm2("تمسح التاسك ده؟")) return;
  try { await q(sb.from("tasks").delete().eq("id", id), "selfdel"); tasks = tasks.filter(x => x.id !== id); closeModal(); render(); toast("اتمسحت"); } catch(e){ toast("ماتمسحتش: " + (e.message || e)); } }

const APP_SHELL = "<div class=\"wrap\"><header class=\"top\"><span class=\"brand\" aria-label=\"\u0632\u064a\u0627\u062f \u0625\u0628\u0631\u0627\u0647\u064a\u0645\"><svg width=\"28\" height=\"28\" viewBox=\"0 0 48 48\" aria-hidden=\"true\"><rect class=\"zm-ink\" x=\"0\" y=\"28\" width=\"12\" height=\"20\" rx=\"2\"/><rect class=\"zm-brand\" x=\"18\" y=\"16\" width=\"12\" height=\"32\" rx=\"2\"/><rect class=\"zm-signal\" x=\"36\" y=\"0\" width=\"12\" height=\"12\" rx=\"2\"/><rect class=\"zm-brand\" x=\"36\" y=\"15\" width=\"12\" height=\"33\" rx=\"2\"/></svg><span class=\"nm\">\u0632\u064a\u0627\u062f \u0625\u0628\u0631\u0627\u0647\u064a\u0645</span><span class=\"sub\">\u00b7 \u0633\u064a\u0633\u062a\u0645 \u0627\u0644\u0634\u063a\u0644</span></span><nav class=\"tabs\" id=\"tabs\"></nav><span class=\"spacer\"></span><div id=\"who\"></div></header><main id=\"view\"><div class=\"card empty\">\u0628\u064a\u062d\u0645\u0651\u0644\u2026</div></main></div>";
start();
