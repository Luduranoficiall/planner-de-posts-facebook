"use strict";
const assert = require("assert");
const C = require("../assets/core.js");
let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok " + passed + " " + name); }
const base = { date:"2026-12-12", time:"09:30", title:"Oferta da loja", type:"Oferta", status:"Ideia" };

test("tipos locais completos", () => assert.deepStrictEqual(C.TYPES, ["Foto","Vídeo","Reels","Live planejada","Evento","Oferta","Depoimento"]));
test("data real válida", () => assert.strictEqual(C.isValidDate("2028-02-29"), true));
test("data impossível recusada", () => assert.strictEqual(C.isValidDate("2026-02-30"), false));
test("escape de HTML", () => assert.strictEqual(C.escapeHtml('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;"));
test("post mínimo válido", () => assert.strictEqual(C.validatePost(base).valid, true));
test("título obrigatório", () => assert.strictEqual(C.validatePost({...base,title:" "}).valid, false));
test("horário inválido recusado", () => assert.strictEqual(C.validatePost({...base,time:"25:00"}).valid, false));
test("link https aceito", () => assert.strictEqual(C.validatePost({...base,destination:"https://example.com/oferta"}).valid, true));
test("link javascript recusado", () => assert.strictEqual(C.validatePost({...base,destination:"javascript:alert(1)"}).valid, false));
test("depoimento exige autorização", () => assert.strictEqual(C.validatePost({...base,type:"Depoimento"}).valid, false));
test("depoimento autorizado aceito", () => assert.strictEqual(C.validatePost({...base,type:"Depoimento",authorization:"Autorização anotada pela cliente"}).valid, true));
test("valor negativo recusado", () => assert.strictEqual(C.validatePost({...base,adBudget:-1}).valid, false));
test("resultado fracionário recusado", () => assert.strictEqual(C.validatePost({...base,clicks:1.5}).valid, false));
test("vírgula decimal normalizada", () => assert.strictEqual(C.normalize({adBudget:"49,90"}).adBudget, 49.9));
test("checklist parcial", () => assert.strictEqual(C.checklistProgress({checklist:{art:true,copy:true}}), 2));
test("checklist completo", () => assert.strictEqual(C.isReady({checklist:{art:true,copy:true,imageAuthorization:true}}), true));
test("CPC só com gasto e cliques", () => assert.strictEqual(C.costPerClick({adBudget:100,clicks:20}), null));
test("CPC calculado dos valores digitados", () => assert.strictEqual(C.costPerClick({adSpent:50,clicks:20}), 2.5));
test("CPC sem cliques é nulo", () => assert.strictEqual(C.costPerClick({adSpent:50,clicks:0}), null));
test("ordenação por data e hora", () => {
  const a=C.createPost({...base,title:"Depois",time:"18:00"},"a"), b=C.createPost({...base,title:"Antes",time:"08:00"},"b");
  assert.deepStrictEqual(C.sortPosts([a,b]).map(p=>p.id),["b","a"]);
});
test("filtro por campanha e mês", () => {
  const a=C.createPost({...base,campaign:"Natal da loja"},"a"), b=C.createPost({...base,date:"2027-01-05",campaign:"Natal da loja"},"b");
  assert.deepStrictEqual(C.filterPosts([a,b],{month:"2026-12",query:"natal"}).map(p=>p.id),["a"]);
});
test("resumo honesto", () => {
  const a=C.createPost({...base,campaign:"Natal",adBudget:100,adSpent:40,reach:900,clicks:20,messages:3,checklist:{art:true,copy:true,imageAuthorization:true},status:"Publicado manualmente"},"a");
  assert.deepStrictEqual(C.summary([a]),{total:1,ready:1,published:1,budget:100,spent:40,reach:900,clicks:20,messages:3,campaigns:1,costPerClick:2});
});
test("calendário de dezembro de 2026", () => {
  const flat=C.calendarMatrix(2026,12).flat();
  assert.strictEqual(flat.filter(Boolean).length,31);
  assert.ok(flat.includes("2026-12-31"));
});
test("mês inválido sem calendário", () => assert.deepStrictEqual(C.calendarMatrix(2026,13),[]));
test("CSV com BOM e campos", () => {
  const csv=C.toCSV([C.createPost({...base,campaign:"Natal"},"a")]);
  assert.ok(csv.startsWith("\ufeff")); assert.ok(csv.includes("Orçamento de anúncio anotado")); assert.ok(csv.includes('"Natal"'));
});
test("CSV neutraliza fórmula", () => assert.ok(C.toCSV([C.createPost({...base,title:"=2+2"},"a")]).includes("\"'=2+2\"")));
test("createPost inválido lança erro", () => assert.throws(() => C.createPost({title:"x"})));
console.log(passed + "/" + passed + " testes aprovados");
