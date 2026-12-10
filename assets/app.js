(function () {
  "use strict";
  var C = window.PlannerFacebookCore;
  var KEY = "luduran.plannerPostsFacebook.v1";
  var $ = function (id) { return document.getElementById(id); };
  var esc = C.escapeHtml;
  var posts = [];
  try { posts = JSON.parse(localStorage.getItem(KEY) || "[]"); if (!Array.isArray(posts)) posts = []; } catch (e) { posts = []; }
  posts = posts.map(C.normalize).filter(function (p) { return C.validatePost(p).valid; });

  function options(el, values) { values.forEach(function (v) { var o=document.createElement("option"); o.value=v; o.textContent=v; el.appendChild(o); }); }
  options($("type"), C.TYPES); options($("status"), C.STATUSES);
  options($("filterType"), C.TYPES); options($("filterStatus"), C.STATUSES);
  var now = new Date();
  $("month").value = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0");
  $("date").value = $("month").value + "-" + String(now.getDate()).padStart(2,"0");

  function save() { localStorage.setItem(KEY, JSON.stringify(posts)); }
  function money(v) { return v == null ? "Não calculado" : v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); }
  function num(v) { return Number(v || 0).toLocaleString("pt-BR"); }
  function current() {
    return C.filterPosts(posts,{month:$("month").value,query:$("query").value,status:$("filterStatus").value,type:$("filterType").value});
  }
  function renderSummary(list) {
    var s=C.summary(list);
    var data=[[s.total,"posts no recorte"],[s.campaigns,"campanhas digitadas"],[s.ready,"checklists completos"],[s.published,"publicados manualmente"],[money(s.budget),"orçamento anotado"],[num(s.reach),"alcance anotado"],[num(s.clicks),"cliques anotados"],[num(s.messages),"mensagens anotadas"],[money(s.costPerClick),"custo por clique"]];
    $("summary").innerHTML=data.map(function(x){return '<div class="card"><b>'+esc(x[0])+'</b><span>'+esc(x[1])+'</span></div>';}).join("");
  }
  function renderCalendar(list) {
    var parts=($("month").value||"").split("-"), weeks=C.calendarMatrix(parts[0],parts[1]);
    if(!weeks.length){$("calendar").innerHTML="<p>Escolha um mês válido.</p>";return;}
    var byDate={}; list.forEach(function(p){(byDate[p.date]=byDate[p.date]||[]).push(p);});
    var html='<table><thead><tr>'+["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map(function(d){return "<th scope=\"col\">"+d+"</th>";}).join("")+"</tr></thead><tbody>";
    weeks.forEach(function(week){html+="<tr>";week.forEach(function(date){
      html+="<td>"+(date?'<span class="day">'+Number(date.slice(8))+"</span>"+(byDate[date]||[]).map(function(p){return '<span class="pill">'+esc((p.time?p.time+" ":"")+p.title)+"</span>";}).join(""):"")+"</td>";
    });html+="</tr>";});
    $("calendar").innerHTML=html+"</tbody></table>";
  }
  function line(label,value){return value===""||value==null?"":"<p><strong>"+esc(label)+":</strong> "+esc(value)+"</p>";}
  function renderList(list) {
    if(!list.length){$("list").innerHTML="<p>Nenhum post neste recorte. Eu deixo o calendário pronto para você começar pelo formulário acima.</p>";return;}
    $("list").innerHTML=list.map(function(p){
      var cpc=C.costPerClick(p);
      return '<article class="post"><p class="meta">'+esc(p.date.split("-").reverse().join("/"))+(p.time?" às "+esc(p.time):"")+" · "+esc(p.type)+" · "+esc(p.status)+"</p>"+
      "<h3>"+esc(p.title)+"</h3>"+
      line("Página ou negócio",p.page)+line("Campanha",p.campaign)+line("Data comemorativa",p.holiday)+
      line("Legenda",p.caption)+line("CTA",p.cta)+line("Público anotado",p.audience)+line("Autorização anotada",p.authorization)+
      (p.destination?'<p><strong>Link de destino:</strong> <a href="'+esc(p.destination)+'" target="_blank" rel="noopener noreferrer">'+esc(p.destination)+"</a></p>":"")+
      "<p><strong>Checklist:</strong> "+C.checklistProgress(p)+"/3"+(C.isReady(p)?" completo":" incompleto")+"</p>"+
      line("Orçamento de anúncio anotado",p.adBudget==null?"":money(p.adBudget))+
      line("Valor gasto anotado",p.adSpent==null?"":money(p.adSpent))+
      "<p><strong>Resultados anotados:</strong> alcance "+esc(p.reach==null?"não anotado":num(p.reach))+", cliques "+esc(p.clicks==null?"não anotados":num(p.clicks))+", mensagens "+esc(p.messages==null?"não anotadas":num(p.messages))+".</p>"+
      "<p><strong>Custo por clique:</strong> "+esc(cpc==null?"não calculado, porque faltam valores digitados":money(cpc))+"</p>"+
      line("Observações",p.notes)+
      '<div class="actions"><button type="button" data-edit="'+esc(p.id)+'">Editar</button><button type="button" class="secondary" data-delete="'+esc(p.id)+'">Excluir</button></div></article>';
    }).join("");
  }
  function render(){var list=current();renderSummary(list);renderCalendar(list);renderList(list);}
  function readForm(){
    return {id:$("id").value,date:$("date").value,time:$("time").value,title:$("title").value,page:$("page").value,
      campaign:$("campaign").value,holiday:$("holiday").value,type:$("type").value,status:$("status").value,
      caption:$("caption").value,cta:$("cta").value,destination:$("destination").value,audience:$("audience").value,
      authorization:$("authorization").value,adBudget:$("adBudget").value,adSpent:$("adSpent").value,
      reach:$("reach").value,clicks:$("clicks").value,messages:$("messages").value,notes:$("notes").value,
      checklist:{art:$("checkArt").checked,copy:$("checkCopy").checked,imageAuthorization:$("checkAuthorization").checked}};
  }
  function resetForm(){$("postForm").reset();$("id").value="";$("cancelEdit").hidden=true;$("saveButton").textContent="Salvar post";$("formError").textContent="";}
  $("postForm").addEventListener("submit",function(e){
    e.preventDefault();
    var result=C.validatePost(readForm());
    if(!result.valid){$("formError").textContent=result.errors.join(" ");return;}
    var p=result.post;
    if(p.id){posts=posts.map(function(x){return x.id===p.id?p:x;});}
    else{p.id=window.crypto&&crypto.randomUUID?crypto.randomUUID():String(Date.now());posts.push(p);}
    $("month").value=p.date.slice(0,7);save();resetForm();render();
  });
  $("cancelEdit").addEventListener("click",resetForm);
  $("list").addEventListener("click",function(e){
    var edit=e.target.getAttribute("data-edit"), del=e.target.getAttribute("data-delete");
    if(del && window.confirm("Excluir este post do planner?")){posts=posts.filter(function(p){return p.id!==del;});save();render();}
    if(edit){
      var p=posts.find(function(x){return x.id===edit;}); if(!p)return;
      ["id","date","time","title","page","campaign","holiday","type","status","caption","cta","destination","audience","authorization","notes"].forEach(function(k){$(k).value=p[k]||"";});
      ["adBudget","adSpent","reach","clicks","messages"].forEach(function(k){$(k).value=p[k]==null?"":p[k];});
      $("checkArt").checked=p.checklist.art;$("checkCopy").checked=p.checklist.copy;$("checkAuthorization").checked=p.checklist.imageAuthorization;
      $("cancelEdit").hidden=false;$("saveButton").textContent="Salvar edição";$("title").focus();
    }
  });
  ["month","query","filterStatus","filterType"].forEach(function(id){$(id).addEventListener("input",render);});
  $("exportCsv").addEventListener("click",function(){
    var blob=new Blob([C.toCSV(current())],{type:"text/csv;charset=utf-8"});
    var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="planner-de-posts-facebook.csv";a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);},500);
  });
  $("printPage").addEventListener("click",function(){window.print();});
  render();
})();
