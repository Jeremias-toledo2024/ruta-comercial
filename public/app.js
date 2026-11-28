"use strict";
const app=document.querySelector("#app"),nav=document.querySelector("#nav");
const pages=["Inicio","Indicadores","Clientes","Ranking","Herramientas"];let page="Inicio";
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const card=(label,text,detail="")=>'<div class="card"><div class="muted">'+esc(label)+'</div><h2>'+esc(text)+'</h2><small class="muted">'+esc(detail)+'</small></div>';
function draw(){nav.innerHTML=pages.map(x=>'<button data-page="'+x+'" class="'+(x===page?'active':'')+'">'+x+'</button>').join("");
let warning='<span class="tag">Base instalada · Datos comerciales aún no sincronizados</span>';
if(page==="Inicio"){app.innerHTML=warning+'<h2>Resumen de gestión</h2><div class="hero"><div>Avance de objetivos</div><h2>—</h2><div class="muted">PAV USH / RG por conectar de forma segura</div></div><div class="grid">'+card("Volumen","—","HL reales pendientes")+card("Objetivo PAV","—","Pendiente de sincronización")+card("BD","—","Pendiente de cálculo")+card("CCC","—","Pendiente de cálculo")+'</div><h3>Próximos pasos</h3><div class="card">Integrar los datos reales de ventas, objetivos y clientes en una fuente protegida del servidor. No se publicarán datos comerciales en GitHub.</div>'}
if(page==="Indicadores")app.innerHTML=warning+'<h2>Indicadores</h2><div class="grid">'+card("Avance","—")+card("Tendencia","—")+card("Media real","—")+card("Media necesaria","—")+'</div>';
if(page==="Clientes")app.innerHTML=warning+'<h2>Mi cartera</h2><div class="card">El maestro de clientes y la plana anual todavía no están conectados. No se muestran clientes ficticios.</div>';
if(page==="Ranking")app.innerHTML=warning+'<h2>Ranking comercial</h2><div class="card">Disponible cuando el servidor tenga datos reales validados por vendedor.</div>';
if(page==="Herramientas")app.innerHTML=warning+'<h2>Herramientas</h2><div class="grid">'+["Escalas","Markup","Valorizados","Focos Patagonia","Share cliente","Rutas"].map(x=>card(x,"Pendiente")).join("")+'</div>';
}
nav.addEventListener("click",e=>{let b=e.target.closest("[data-page]");if(b){page=b.dataset.page;draw()}});draw();