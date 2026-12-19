const $=s=>document.querySelector(s);
const APP_NAMES={VT:"Vault",UB:"Uneven Bars",BB:"Balance Beam",FX:"Floor"};
const FILES=["data/vault.json","data/uneven-bars.json","data/uneven-bars-casts.json","data/uneven-bars-giant-stalder.json","data/uneven-bars-pike-circles.json","data/uneven-bars-dismounts.json","data/balance-beam-mounts.json","data/balance-beam-leaps-jumps-hops.json","data/balance-beam-turns.json","data/balance-beam-holds-nonflight.json","data/balance-beam-acrobatic-flight.json","data/balance-beam-dismounts.json","data/floor-leaps-jumps-hops.json","data/floor-turns.json","data/floor-hand-support.json","data/floor-saltos-forward-sideward.json","data/floor-saltos-backward.json"];
let records=[];let currentId=null;function readLocal(key,fallback){try{const value=JSON.parse(localStorage.getItem(key)||"null");return value??fallback}catch{return fallback}}const storedFavorites=readLocal("figwag-favorites",[]);const favorites=new Set(Array.isArray(storedFavorites)?storedFavorites.filter(x=>typeof x==="string"):[]);const storedNotes=readLocal("figwag-notes",{});const notes=storedNotes&&typeof storedNotes==="object"&&!Array.isArray(storedNotes)?storedNotes:{};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function normalize(raw){return (raw.elements||[]).map(x=>({...x,app:raw.apparatus,group:raw.apparatus==="VT"?String(x.group):String(x.difficultyGroup||""),category:raw.apparatus==="VT"?"Vault group "+x.group:(x.categoryNumber+" · "+x.categoryName),verified:x.status==="verified"}))}
async function loadData(){
 try{
  const settled=await Promise.all(FILES.map(async f=>{try{const r=await fetch(f);if(!r.ok)throw Error(f+" "+r.status);return {file:f,data:await r.json()}}catch(error){return {file:f,error}}}));
  const loaded=settled.filter(x=>x.data).map(x=>x.data);
  records=loaded.flatMap(normalize).filter(x=>x.verified);
  if(!records.length)throw Error("No catalog data loaded");
  $("#dataStatus").textContent=records.length+" ZWERYFIKOWANYCH WPISÓW";
  const counts=Object.fromEntries(["VT","UB","BB","FX"].map(k=>[k,records.filter(x=>x.app===k).length])); const missing=settled.filter(x=>x.error).map(x=>x.file); const ignored=loaded.reduce((n,d)=>n+(d.elements||[]).filter(x=>x.status!=="verified").length,0); $("#dataNotice").textContent="Zweryfikowane rekordy: VT "+counts.VT+", UB "+counts.UB+", BB "+counts.BB+", FX "+counts.FX+". Katalogi są uzupełniane etapami; liczby oznaczają zaimportowane pozycje, nie pełną liczbę elementów FIG."+(ignored?" Pominięto niezweryfikowane wpisy: "+ignored+".":"")+(missing.length?" Pliki niedostępne: "+missing.join(", "):" Wszystkie pliki danych załadowano poprawnie.");
  render();
 }catch(e){$("#dataStatus").textContent="BŁĄD ŁADOWANIA";$("#dataNotice").textContent="Nie udało się załadować plików danych. Sprawdź połączenie lub publikację GitHub Pages.";$("#countLabel").textContent="Brak danych"}
}
function refreshFilters(){
 const app=$("#appFilter").value,subset=records.filter(x=>!app||APP_NAMES[x.app]===app);
 const groups=[...new Set(subset.map(x=>x.group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 const cats=[...new Set(subset.map(x=>x.category).filter(Boolean))].sort();
 const oldG=$("#groupFilter").value,oldC=$("#categoryFilter").value;
 $("#groupFilter").innerHTML='<option value="">Wszystkie grupy / trudności</option>'+groups.map(x=>'<option value="'+esc(x)+'">'+(app==="Vault"?"Grupa ":"Trudność ")+esc(x)+'</option>').join("");
 $("#categoryFilter").innerHTML='<option value="">Wszystkie kategorie</option>'+cats.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("");
 if(groups.includes(oldG))$("#groupFilter").value=oldG;if(cats.includes(oldC))$("#categoryFilter").value=oldC;
}
function render(){
 refreshFilters();const q=$("#search").value.trim().toLowerCase(),a=$("#appFilter").value,g=$("#groupFilter").value,c=$("#categoryFilter").value;
 const found=records.filter(x=>(!a||APP_NAMES[x.app]===a)&&(!g||x.group===g)&&(!c||x.category===c)&&(!$("#onlyFav")||!$("#onlyFav").checked||favorites.has(x.id))&&[x.id,x.catalogNumber,x.name,x.namePl||"",x.app,x.group,x.category,x.difficultyValue??""].join(" ").toLowerCase().includes(q));
 $("#countLabel").textContent=found.length+" elementów · wyłącznie zweryfikowane wpisy";
 $("#results").innerHTML=found.length?found.map(x=>'<button class="element" data-id="'+esc(x.id)+'"><span class="badge">'+esc(x.group||"—")+'</span><span class="eltext"><b>'+esc(x.name)+'</b>'+(x.namePl?'<span class="name-pl">'+esc(x.namePl)+'</span>':'')+'<small>'+esc(APP_NAMES[x.app])+' · '+esc(x.catalogNumber)+' · '+esc(x.category)+'</small></span><span class="value">'+(typeof x.difficultyValue==="number"?x.difficultyValue.toFixed(1):"—")+'</span></button>').join(""):'<p class="muted">Brak wyników.</p>';
 document.querySelectorAll(".element").forEach(b=>b.onclick=()=>showDetail(b.dataset.id));
}
function showDetail(id){
 const x=records.find(y=>y.id===id);if(!x)return;
 $("#detailApp").textContent=APP_NAMES[x.app].toUpperCase()+" · FIG WAG";
 $("#detailGroup").textContent=x.app==="VT"?"GROUP "+x.group:"DIFFICULTY "+x.group;
 $("#detailName").textContent=x.name;$("#detailNamePl").textContent=x.namePl||"";$("#detailDesc").textContent=x.category+" · Wartość trudności: "+(x.difficultyValue??"—");
  const detailNotes=[...(x.notes||[]),...(x.technicalCriteria||[])];$("#detailNotes").hidden=!detailNotes.length;$("#detailNotes").textContent=detailNotes.length?"Uwagi FIG / kryteria techniczne: "+detailNotes.join(" "):"";
 $("#detailSource").innerHTML='Źródło: Code of Points WAG 2025–2028, wyd. 1.1, s. '+esc(x.source?.page??"—")+' · <a href="'+esc(x.source?.url||"https://www.gymnastics.sport/site/rules/index.php")+'" target="_blank" rel="noopener">Otwórz dokument FIG ↗</a>';
 currentId=id;$("#favoriteToggle").textContent=favorites.has(id)?"★ Usuń z ulubionych":"☆ Dodaj do ulubionych";$("#coachNote").value=notes[id]||"";$("#detail").showModal();
}
["#search","#groupFilter","#categoryFilter"].forEach(s=>$(s).addEventListener("input",render));
$("#appFilter").addEventListener("change",()=>{$("#groupFilter").value="";$("#categoryFilter").value="";render()});
document.querySelectorAll("[data-app]").forEach(b=>b.onclick=()=>{$("#appFilter").value=b.dataset.app;$("#groupFilter").value="";$("#categoryFilter").value="";render();$("#library").scrollIntoView({behavior:"smooth"})});
$("#close").onclick=()=>$("#detail").close();$("#favoriteToggle").onclick=()=>{if(!currentId)return;if(favorites.has(currentId))favorites.delete(currentId);else favorites.add(currentId);try{localStorage.setItem("figwag-favorites",JSON.stringify([...favorites]))}catch{}$("#favoriteToggle").textContent=favorites.has(currentId)?"★ Usuń z ulubionych":"☆ Dodaj do ulubionych";render()};$("#coachNote").addEventListener("input",()=>{if(!currentId)return;const value=$("#coachNote").value;if(value.trim())notes[currentId]=value;else delete notes[currentId];try{localStorage.setItem("figwag-notes",JSON.stringify(notes))}catch{}});if($("#onlyFav"))$("#onlyFav").addEventListener("change",render);
function calc(){const d=Number($("#d").value)||0,e=Number($("#e").value)||0,n=Number($("#n").value)||0;$("#total").textContent=Math.max(0,d+e-n).toFixed(3)}
["#d","#e","#n"].forEach(s=>$(s).addEventListener("input",calc));calc();if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));loadData();