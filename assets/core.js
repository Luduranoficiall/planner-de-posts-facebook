(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PlannerFacebookCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var TYPES = ["Foto", "Vídeo", "Reels", "Live planejada", "Evento", "Oferta", "Depoimento"];
  var STATUSES = ["Ideia", "Em produção", "Pronto para publicar", "Publicado manualmente", "Cancelado"];

  function text(v) { return String(v == null ? "" : v).trim(); }
  function numberOrNull(v) {
    if (v === "" || v == null) return null;
    var n = Number(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
  }
  function escapeHtml(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isValidDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(v));
    if (!m) return false;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
  }
  function isHttpUrl(v) {
    try { var u = new URL(text(v)); return u.protocol === "http:" || u.protocol === "https:"; }
    catch (e) { return false; }
  }
  function normalize(input) {
    input = input || {};
    return {
      id: text(input.id), date: text(input.date), time: text(input.time), title: text(input.title),
      page: text(input.page), campaign: text(input.campaign), holiday: text(input.holiday),
      type: text(input.type) || "Foto", caption: text(input.caption), cta: text(input.cta),
      destination: text(input.destination), audience: text(input.audience),
      authorization: text(input.authorization),
      adBudget: numberOrNull(input.adBudget), adSpent: numberOrNull(input.adSpent),
      reach: numberOrNull(input.reach), clicks: numberOrNull(input.clicks), messages: numberOrNull(input.messages),
      checklist: {
        art: !!(input.checklist && input.checklist.art),
        copy: !!(input.checklist && input.checklist.copy),
        imageAuthorization: !!(input.checklist && input.checklist.imageAuthorization)
      },
      status: text(input.status) || "Ideia", notes: text(input.notes)
    };
  }
  function validatePost(input) {
    var p = normalize(input), errors = [];
    if (!isValidDate(p.date)) errors.push("Informe uma data válida.");
    if (p.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)) errors.push("Informe um horário válido.");
    if (!p.title) errors.push("Informe o título do post.");
    if (TYPES.indexOf(p.type) < 0) errors.push("Escolha um tipo válido.");
    if (STATUSES.indexOf(p.status) < 0) errors.push("Escolha um status válido.");
    if (p.destination && !isHttpUrl(p.destination)) errors.push("O link de destino precisa começar com http:// ou https://.");
    if (p.type === "Depoimento" && !p.authorization) errors.push("Anote a autorização do depoimento antes de salvar.");
    ["adBudget", "adSpent", "reach", "clicks", "messages"].forEach(function (k) {
      if (p[k] !== null && (!Number.isFinite(p[k]) || p[k] < 0)) errors.push("Valores e resultados não podem ser negativos.");
    });
    ["reach", "clicks", "messages"].forEach(function (k) {
      if (p[k] !== null && Number.isFinite(p[k]) && !Number.isInteger(p[k])) errors.push("Alcance, cliques e mensagens precisam ser números inteiros.");
    });
    return { valid: errors.length === 0, errors: Array.from(new Set(errors)), post: p };
  }
  function createPost(input, id) {
    var r = validatePost(input);
    if (!r.valid) throw new Error(r.errors.join(" "));
    r.post.id = text(id) || r.post.id || String(Date.now());
    return r.post;
  }
  function checklistProgress(post) {
    var c = (post && post.checklist) || {};
    return [c.art, c.copy, c.imageAuthorization].filter(Boolean).length;
  }
  function isReady(post) { return checklistProgress(post) === 3; }
  function costPerClick(post) {
    if (!post || post.adSpent == null || post.clicks == null || post.adSpent < 0 || post.clicks <= 0) return null;
    return Math.round((post.adSpent / post.clicks) * 100) / 100;
  }
  function sortPosts(posts) {
    return (posts || []).slice().sort(function (a, b) {
      return (a.date + " " + (a.time || "99:99")).localeCompare(b.date + " " + (b.time || "99:99")) || a.title.localeCompare(b.title, "pt-BR");
    });
  }
  function filterPosts(posts, filters) {
    filters = filters || {};
    var q = text(filters.query).toLowerCase();
    return sortPosts(posts).filter(function (p) {
      var hay = [p.title, p.page, p.campaign, p.holiday, p.caption, p.cta, p.audience].join(" ").toLowerCase();
      return (!q || hay.indexOf(q) >= 0) &&
        (!filters.status || p.status === filters.status) &&
        (!filters.type || p.type === filters.type) &&
        (!filters.month || p.date.slice(0, 7) === filters.month);
    });
  }
  function summary(posts) {
    var s = { total: 0, ready: 0, published: 0, budget: 0, spent: 0, reach: 0, clicks: 0, messages: 0, campaigns: 0 };
    var campaigns = {};
    (posts || []).forEach(function (p) {
      s.total++;
      if (isReady(p)) s.ready++;
      if (p.status === "Publicado manualmente") s.published++;
      if (p.campaign) campaigns[p.campaign.toLowerCase()] = true;
      if (p.adBudget != null) s.budget += p.adBudget;
      if (p.adSpent != null) s.spent += p.adSpent;
      if (p.reach != null) s.reach += p.reach;
      if (p.clicks != null) s.clicks += p.clicks;
      if (p.messages != null) s.messages += p.messages;
    });
    s.campaigns = Object.keys(campaigns).length;
    s.budget = Math.round(s.budget * 100) / 100;
    s.spent = Math.round(s.spent * 100) / 100;
    s.costPerClick = s.clicks > 0 && (posts || []).some(function (p) { return p.adSpent != null; })
      ? Math.round((s.spent / s.clicks) * 100) / 100 : null;
    return s;
  }
  function calendarMatrix(year, month) {
    year = Number(year); month = Number(month);
    if (!Number.isInteger(year) || month < 1 || month > 12) return [];
    var first = new Date(Date.UTC(year, month - 1, 1));
    var days = new Date(Date.UTC(year, month, 0)).getUTCDate();
    var cells = [], i;
    for (i = 0; i < first.getUTCDay(); i++) cells.push(null);
    for (i = 1; i <= days; i++) {
      cells.push(year + "-" + String(month).padStart(2, "0") + "-" + String(i).padStart(2, "0"));
    }
    while (cells.length % 7) cells.push(null);
    var weeks = [];
    for (i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    return weeks;
  }
  function csvCell(v) {
    var s = v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function toCSV(posts) {
    var head = ["Data","Horário","Título","Página ou negócio","Campanha","Data comemorativa","Tipo","Legenda","CTA","Link de destino","Público anotado","Autorização anotada","Orçamento de anúncio anotado","Valor gasto anotado","Alcance anotado","Cliques anotados","Mensagens anotadas","Custo por clique calculado","Checklist","Status","Observações"];
    var lines = [head.map(csvCell).join(";")];
    sortPosts(posts).forEach(function (p) {
      lines.push([p.date,p.time,p.title,p.page,p.campaign,p.holiday,p.type,p.caption,p.cta,p.destination,p.audience,p.authorization,p.adBudget,p.adSpent,p.reach,p.clicks,p.messages,costPerClick(p),checklistProgress(p) + "/3",p.status,p.notes].map(csvCell).join(";"));
    });
    return "\ufeff" + lines.join("\r\n");
  }
  return { TYPES: TYPES, STATUSES: STATUSES, escapeHtml: escapeHtml, isValidDate: isValidDate, isHttpUrl: isHttpUrl,
    normalize: normalize, validatePost: validatePost, createPost: createPost, checklistProgress: checklistProgress,
    isReady: isReady, costPerClick: costPerClick, sortPosts: sortPosts, filterPosts: filterPosts,
    summary: summary, calendarMatrix: calendarMatrix, toCSV: toCSV };
});
