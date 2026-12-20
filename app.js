const $=s=>document.querySelector(s);
const APP_NAMES={VT:"Vault",UB:"Uneven Bars",BB:"Balance Beam",FX:"Floor"};
const FILES=["data/vault.json","data/uneven-bars.json","data/uneven-bars-casts.json","data/uneven-bars-giant-stalder.json","data/uneven-bars-pike-circles.json","data/uneven-bars-dismounts.json","data/balance-beam-mounts.json","data/balance-beam-leaps-jumps-hops.json","data/balance-beam-turns.json","data/balance-beam-holds-nonflight.json","data/balance-beam-acrobatic-flight.json","data/balance-beam-dismounts.json","data/floor-leaps-jumps-hops.json","data/floor-turns.json","data/floor-hand-support.json","data/floor-saltos-forward-sideward.json","data/floor-saltos-backward.json"];
let records=[];let currentId=null;let visualAssets={};let visualReferences={};let activeVisualPhase=0;function readLocal(key,fallback){try{const value=JSON.parse(localStorage.getItem(key)||"null");return value??fallback}catch{return fallback}}const storedFavorites=readLocal("figwag-favorites",[]);const favorites=new Set(Array.isArray(storedFavorites)?storedFavorites.filter(x=>typeof x==="string"):[]);const storedNotes=readLocal("figwag-notes",{});const notes=storedNotes&&typeof storedNotes==="object"&&!Array.isArray(storedNotes)?storedNotes:{};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function normalize(raw){return (raw.elements||[]).map(x=>({...x,app:raw.apparatus,group:raw.apparatus==="VT"?String(x.group):String(x.difficultyGroup||""),category:raw.apparatus==="VT"?"Vault group "+x.group:(x.categoryNumber+" · "+x.categoryName),verified:x.status==="verified"}))}
async function loadData(){
 try{
  const settled=await Promise.all(FILES.map(async f=>{try{const r=await fetch(f);if(!r.ok)throw Error(f+" "+r.status);return {file:f,data:await r.json()}}catch(error){return {file:f,error}}}));
  const loaded=settled.filter(x=>x.data).map(x=>x.data);
  records=loaded.flatMap(normalize).filter(x=>x.verified);
  try{const visualResponse=await fetch("data/visuals.json");if(visualResponse.ok){const visualData=await visualResponse.json();visualAssets=visualData&&visualData.elements&&typeof visualData.elements==="object"?visualData.elements:{};visualReferences=visualData&&visualData.references&&typeof visualData.references==="object"?visualData.references:{}}}catch{visualAssets={};visualReferences={}}
  if(!records.length)throw Error("No catalog data loaded");
  $("#dataStatus").textContent="BAZA GOTOWA";
  const missing=settled.filter(x=>x.error); if(missing.length){$("#dataStatus").textContent="CZĘŚCIOWE DANE";$("#dataNotice").hidden=false;$("#dataNotice").textContent="Nie udało się wczytać części katalogu. Odśwież aplikację lub sprawdź połączenie.";}
  render();
 }catch(e){$("#dataStatus").textContent="BŁĄD ŁADOWANIA";$("#dataNotice").hidden=false;$("#dataNotice").textContent="Nie udało się załadować plików danych. Sprawdź połączenie lub publikację GitHub Pages.";$("#countLabel").textContent="Brak danych"}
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
 refreshFilters();const q=$("#search").value.trim().toLowerCase(),a=$("#appFilter").value,g=$("#groupFilter").value,c=$("#categoryFilter").value,onlyFav=$("#onlyFav")&&$("#onlyFav").checked;
 const matches=x=>(!a||APP_NAMES[x.app]===a)&&(!g||x.group===g)&&(!c||x.category===c)&&(!onlyFav||favorites.has(x.id))&&[x.id,x.catalogNumber,x.name,x.namePl||"",x.app,x.group,x.category,x.difficultyValue??""].join(" ").toLowerCase().includes(q);
 const found=records.filter(matches);
 const renderElements=items=>items.map(x=>'<button class="element" data-id="'+esc(x.id)+'"><span class="badge">'+esc(x.group||"—")+'</span><span class="eltext"><b>'+esc(x.name)+'</b>'+(x.namePl?'<span class="name-pl">'+esc(x.namePl)+'</span>':'')+'<small>'+esc(APP_NAMES[x.app])+' · '+esc(x.catalogNumber)+' · '+esc(x.category)+'</small></span><span class="element-media-mark" title="'+(visualAssets[x.id]?"Zweryfikowana animacja":visualReferences[x.id]?.provider==="fig-pdf"?"Oficjalny rysunek FIG":visualReferences[x.id]?.provider==="youtube"?"Materiał wideo":"Brak podglądu")+'" aria-label="'+(visualAssets[x.id]?"Zweryfikowana animacja":visualReferences[x.id]?.provider==="fig-pdf"?"Oficjalny rysunek FIG":visualReferences[x.id]?.provider==="youtube"?"Materiał wideo":"Brak podglądu")+'">'+(visualAssets[x.id]?"GIF":visualReferences[x.id]?.provider==="fig-pdf"?"FIG":visualReferences[x.id]?.provider==="youtube"?"▶":"·")+'</span><span class="value">'+(typeof x.difficultyValue==="number"?x.difficultyValue.toFixed(1):"—")+'</span></button>').join("");
 if(!q&&!a&&!g&&!c&&!onlyFav){
  const cards=[["VT","Vault","Skok"],["UB","Uneven Bars","Poręcze asymetryczne"],["BB","Balance Beam","Równoważnia"],["FX","Floor","Ćwiczenia wolne"]];
  $("#countLabel").textContent="Wybierz przyrząd, aby przejść do odpowiednich grup elementów.";
  $("#results").innerHTML='<div class="library-apparatus-grid">'+cards.map(([key,en,pl])=>{const list=records.filter(x=>x.app===key);return '<button class="library-apparatus" data-library-app="'+key+'"><span class="library-index">'+({VT:"01",UB:"02",BB:"03",FX:"04"}[key])+' / WAG</span><strong>'+pl+'</strong><small>'+en+'</small><span class="library-open">Przeglądaj grupy →</span></button>'}).join("")+'</div>';
  return;
 }
 if(!q&&a&&!g&&!c&&!onlyFav){
  const appKey=Object.keys(APP_NAMES).find(k=>APP_NAMES[k]===a);
  const categories=[...new Set(records.filter(x=>x.app===appKey).map(x=>x.category))].sort((x,y)=>x.localeCompare(y,"pl"));
  $("#countLabel").textContent=a+" · wybierz kategorię, aby rozwinąć elementy.";
  $("#results").innerHTML='<div class="library-back-row"><button class="library-back" data-library-back>← Wszystkie przyrządy</button></div><div class="library-category-list">'+categories.map(cat=>{const list=records.filter(x=>x.app===appKey&&x.category===cat);return '<button class="library-category" data-library-category="'+esc(cat)+'"><span><strong>'+esc(cat)+'</strong><small>'+list.length+' elementów</small></span><b>Otwórz →</b></button>'}).join("")+'</div>';
  return;
 }
 $("#countLabel").textContent=found.length+" elementów";
 const back=!q&&a?'<div class="library-back-row"><button class="library-back" data-library-back>← Wróć do kategorii</button></div>':"";
 $("#results").innerHTML=back+(found.length?renderElements(found):'<p class="muted">Brak wyników.</p>');
 document.querySelectorAll(".element").forEach(b=>b.onclick=()=>showDetail(b.dataset.id));
 document.querySelectorAll("[data-library-app]").forEach(b=>b.onclick=()=>{$("#appFilter").value=({VT:"Vault",UB:"Uneven Bars",BB:"Balance Beam",FX:"Floor"}[b.dataset.libraryApp]);$("#groupFilter").value="";$("#categoryFilter").value="";render()});
 document.querySelectorAll("[data-library-category]").forEach(b=>b.onclick=()=>{$("#categoryFilter").value=b.dataset.libraryCategory;render()});
 document.querySelectorAll("[data-library-back]").forEach(b=>b.onclick=()=>{if($("#categoryFilter").value){$("#categoryFilter").value="";render()}else{$("#appFilter").value="";$("#groupFilter").value="";render()}});
}
$("#results").addEventListener("click",event=>{
 const appCard=event.target.closest("[data-library-app]");if(appCard){$("#appFilter").value=({VT:"Vault",UB:"Uneven Bars",BB:"Balance Beam",FX:"Floor"}[appCard.dataset.libraryApp]);$("#groupFilter").value="";$("#categoryFilter").value="";render();return}
 const category=event.target.closest("[data-library-category]");if(category){$("#categoryFilter").value=category.dataset.libraryCategory;render();return}
 const back=event.target.closest("[data-library-back]");if(back){if($("#categoryFilter").value)$("#categoryFilter").value="";else{$("#appFilter").value="";$("#groupFilter").value=""}render()}
});
function renderVisualPhase(phases){const list=$("#detailMediaPhases");if(!Array.isArray(phases)||!phases.length){list.innerHTML="";$("#detailPhaseControls").hidden=true;return}activeVisualPhase=Math.max(0,Math.min(activeVisualPhase,phases.length-1));const p=phases[activeVisualPhase];list.innerHTML="<li class=\"is-active\"><b>ETAP "+(activeVisualPhase+1)+" / "+phases.length+" · "+esc(p.label)+"</b><span>"+esc(p.description)+"</span></li>";const video=$("#detailMediaVideo");if(video&&!video.hidden&&Number.isFinite(p.startSeconds)&&p.startSeconds>=0){try{video.currentTime=p.startSeconds}catch{}}$("#detailPhaseControls").hidden=false;$("#detailPhasePosition").textContent=(activeVisualPhase+1)+" / "+phases.length;$("#detailPhasePrev").disabled=activeVisualPhase===0;$("#detailPhaseNext").disabled=activeVisualPhase===phases.length-1}
$("#detailPhasePrev").addEventListener("click",()=>{const phases=visualAssets[currentId]?.phases;if(!Array.isArray(phases))return;activeVisualPhase=Math.max(0,activeVisualPhase-1);renderVisualPhase(phases)});
$("#detailPhaseNext").addEventListener("click",()=>{const phases=visualAssets[currentId]?.phases;if(!Array.isArray(phases))return;activeVisualPhase=Math.min(phases.length-1,activeVisualPhase+1);renderVisualPhase(phases)});
function showDetail(id){
 const x=records.find(y=>y.id===id);if(!x)return;
 $("#detailApp").textContent=APP_NAMES[x.app].toUpperCase()+" · FIG WAG";
 $("#detailGroup").textContent=x.app==="VT"?"GROUP "+x.group:"DIFFICULTY "+x.group;
 $("#detailName").textContent=x.name;$("#detailNamePl").textContent=x.namePl||"";$("#detailDesc").textContent=x.category+" · Wartość trudności: "+(x.difficultyValue??"—");
 const sourceUrl=x.source?.url||"https://www.gymnastics.sport/site/rules/index.php";const page=Number(x.source?.page);const safePdf=/^https:\/\/www\.gymnastics\.sport\/publicdir\/rules\/files\/.*\.pdf$/i.test(sourceUrl)&&Number.isInteger(page)&&page>0;const media=visualAssets[id];const safeMedia=media&&typeof media.src==="string"&&/^\.\/media\/visuals\/[a-zA-Z0-9._-]+\.(?:gif|webp|mp4|webm)$/i.test(media.src)&&["image","video"].includes(media.type)&&typeof media.alt==="string"&&media.alt.trim()&&media.verification?.status==="verified"&&Number.isInteger(media.verification.sourcePage)&&media.verification.sourcePage===page&&/^\d{4}-\d{2}-\d{2}$/.test(media.verification.checkedAt||"")&&Number.isFinite(Date.parse(media.verification.checkedAt+"T00:00:00Z"))&&new Date(media.verification.checkedAt+"T00:00:00Z").toISOString().slice(0,10)===media.verification.checkedAt&&typeof media.verification.notes==="string"&&media.verification.notes.trim()&&Array.isArray(media.phases)&&media.phases.length>=3&&media.phases.length<=8&&media.phases.every(p=>p&&typeof p.label==="string"&&p.label.trim()&&typeof p.description==="string"&&p.description.trim()&&(p.startSeconds===undefined||(typeof p.startSeconds==="number"&&Number.isFinite(p.startSeconds)&&p.startSeconds>=0)));$("#detailMedia").hidden=!safeMedia;$("#detailMediaImage").hidden=!(safeMedia&&media.type==="image");$("#detailMediaVideo").hidden=!(safeMedia&&media.type==="video");if(safeMedia){$("#detailVisual").hidden=false;$("#detailMediaLabel").textContent=media.label||"ANIMACJA ELEMENTU";activeVisualPhase=0;renderVisualPhase(media.phases);if(media.type==="image"){$("#detailMediaImage").src=media.src;$("#detailMediaImage").alt=media.alt;$("#detailMediaVideo").pause();$("#detailMediaVideo").removeAttribute("src");}else{$("#detailMediaVideo").src=media.src;$("#detailMediaVideo").setAttribute("aria-label",media.alt);$("#detailMediaImage").removeAttribute("src");}}else{activeVisualPhase=0;$("#detailMediaPhases").innerHTML="";$("#detailPhaseControls").hidden=true;$("#detailMediaImage").removeAttribute("src");$("#detailMediaVideo").pause();$("#detailMediaVideo").removeAttribute("src");}$("#detailVisual").hidden=!safePdf&&!safeMedia;$("#detailVisualStatus").textContent=safeMedia?"ANIMACJA ZWERYFIKOWANA":visualReferences[id]?.provider==="fig-pdf"?"RYSUNEK FIG":visualReferences[id]?.provider==="youtube"?"WIDEO DOSTĘPNE":"BRAK ANIMACJI";$("#detailVisualStatus").classList.toggle("is-verified",!!safeMedia||!!visualReferences[id]);$("#detailVisualMessage").textContent=safeMedia?"Materiał przypisany do elementu FIG.":(safePdf?"Rysunek FIG · otwórz stronę poniżej.":"Brak zweryfikowanej ilustracji.");$("#detailVisualPage").textContent=safePdf?"ŹRÓDŁO FIG · STRONA "+page:(safeMedia?"MATERIAŁ WŁASNY":"");if(safePdf){const pageUrl=sourceUrl+"#page="+page+"&view=FitH";$("#detailFigure").hidden=false;$("#detailFigure").src=pageUrl;$("#detailFigureLink").hidden=false;$("#detailFigureLink").href=pageUrl;}else{$("#detailFigure").removeAttribute("src");$("#detailFigure").hidden=true;$("#detailFigureLink").hidden=true;}$("#detailVideoLink").href="https://www.youtube.com/results?search_query="+encodeURIComponent((x.name||"")+" gymnastics WAG element "+(x.catalogNumber||""));const reference=visualReferences[id];const safeYoutube=reference&&reference.provider==="youtube"&&["exact-match","related-drill","general-reference"].includes(reference.kind)&&/^[A-Za-z0-9_-]{11}$/.test(reference.videoId||"")&&reference.url==="https://www.youtube.com/watch?v="+reference.videoId;const safeFigPdf=reference&&reference.provider==="fig-pdf"&&reference.kind==="official-illustration"&&typeof reference.url==="string"&&/^https:\/\/www\.fig-docs\.com\/website\/newsletters\/WAG\/[A-Za-z0-9_.-]+\.pdf#page=\d+$/.test(reference.url);const safeReference=(safeYoutube||safeFigPdf)&&typeof reference.title==="string"&&reference.title.trim()&&typeof reference.note==="string"&&reference.note.trim();$("#detailExternalVideo").hidden=!safeReference;if(safeReference){$("#detailExternalVideoTitle").textContent=(safeFigPdf?"ILUSTRACJA FIG · ":reference.kind==="exact-match"?"NAGRANIE ELEMENTU · ":reference.kind==="related-drill"?"ĆWICZENIE POWIĄZANE · NIE 1:1 · ":"MATERIAŁ KONTEKSTOWY · ")+reference.title;$("#detailExternalVideoNote").textContent=reference.note;$("#detailExternalVideoFrame").removeAttribute("src");$("#detailExternalVideoFrame").hidden=true;$("#detailExternalVideoPlaceholder").hidden=false;$("#detailExternalVideoLoad").textContent=safeFigPdf?"Pokaż ilustrację FIG":"Załaduj nagranie";$("#detailExternalVideoSource").textContent=safeFigPdf?"Otwórz oryginalny dokument FIG ↗":"Otwórz oryginalne nagranie ↗";$("#detailExternalVideoSource").href=reference.url;}else{$("#detailExternalVideoFrame").removeAttribute("src");$("#detailExternalVideoFrame").hidden=true;$("#detailExternalVideoPlaceholder").hidden=true;$("#detailExternalVideoSource").removeAttribute("href");}
  const detailNotes=[...(x.notes||[]),...(x.technicalCriteria||[])];$("#detailNotes").hidden=!detailNotes.length;$("#detailNotes").textContent=detailNotes.length?"Uwagi FIG / kryteria techniczne: "+detailNotes.join(" "):"";
 $("#detailSource").innerHTML='Źródło: Code of Points WAG 2025–2028, wyd. 1.1, s. '+esc(x.source?.page??"—")+' · <a href="'+esc(x.source?.url||"https://www.gymnastics.sport/site/rules/index.php")+'" target="_blank" rel="noopener">Otwórz dokument FIG ↗</a>';
 currentId=id;$("#favoriteToggle").textContent=favorites.has(id)?"★ Usuń z ulubionych":"☆ Dodaj do ulubionych";$("#coachNote").value=notes[id]||"";$("#detail").showModal();
}
["#search","#groupFilter","#categoryFilter"].forEach(s=>$(s).addEventListener("input",render));
$("#appFilter").addEventListener("change",()=>{$("#groupFilter").value="";$("#categoryFilter").value="";render()});
document.querySelectorAll("[data-app]").forEach(b=>b.onclick=()=>{$("#appFilter").value=b.dataset.app;$("#groupFilter").value="";$("#categoryFilter").value="";render();$("#library").scrollIntoView({behavior:"smooth"})});
$("#detailExternalVideoLoad").addEventListener("click",()=>{const ref=visualReferences[currentId];if(!ref)return;if(ref.provider==="youtube"&&/^[A-Za-z0-9_-]{11}$/.test(ref.videoId||""))$("#detailExternalVideoFrame").src="https://www.youtube-nocookie.com/embed/"+ref.videoId+"?rel=0";else if(ref.provider==="fig-pdf"&&typeof ref.url==="string"&&/^https:\/\/www\.fig-docs\.com\/website\/newsletters\/WAG\/[A-Za-z0-9_.-]+\.pdf#page=\d+$/.test(ref.url))$("#detailExternalVideoFrame").src=ref.url;else return;$("#detailExternalVideoFrame").hidden=false;$("#detailExternalVideoPlaceholder").hidden=true;});
$("#close").onclick=()=>$("#detail").close();$("#favoriteToggle").onclick=()=>{if(!currentId)return;if(favorites.has(currentId))favorites.delete(currentId);else favorites.add(currentId);try{localStorage.setItem("figwag-favorites",JSON.stringify([...favorites]))}catch{}$("#favoriteToggle").textContent=favorites.has(currentId)?"★ Usuń z ulubionych":"☆ Dodaj do ulubionych";render()};$("#coachNote").addEventListener("input",()=>{if(!currentId)return;const value=$("#coachNote").value;if(value.trim())notes[currentId]=value;else delete notes[currentId];try{localStorage.setItem("figwag-notes",JSON.stringify(notes))}catch{}});if($("#onlyFav"))$("#onlyFav").addEventListener("change",render);
// No E-score or deductions calculator: this application is scoped to D-score planning only.
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));loadData();

/* Routine builder: FIG WAG 2025-2028 planning aid */
const ROUTINE_KEY="figwag-routine-v1";
const CR_RULES={
 UB:[
  "Element lotny z drążka wysokiego na niski",
  "Element lotny na tym samym drążku",
  "Dwa różne chwyty (z wyłączeniem cast, wejścia i zeskoku)",
  "Element bez fazy lotu z obrotem co najmniej 360° (nie mount)"
 ],
 BB:[
  "Połączenie dwóch różnych elementów tanecznych; jeden ze szpagatem 180° lub rozkrokiem",
  "Obrót z grupy 3 lub wskazany w FIG roll/flair",
  "Seria akrobatyczna: min. 2 elementy lotne, w tym salto (elementy mogą być takie same)",
  "Elementy akrobatyczne w różnych kierunkach: przód/bok oraz tył"
 ],
 FX:[
  "Pasaż taneczny: 2 różne skoki/przeskoki połączone bezpośrednio lub pośrednio; jeden ze szpagatem 180° lub rozkrokiem",
  "Salto z obrotem wokół osi podłużnej min. 360°",
  "Salto podwójne",
  "Salto w tył i salto w przód (bez przerzutów wolnych/aerials), w tej samej lub różnych liniach akrobatycznych"
 ]
};
let routineItems=[],routineChecks={},routineConnections={};
const routineAppNames={UB:"Uneven Bars",BB:"Balance Beam",FX:"Floor",VT:"Vault"};
function routineRecords(){return records.filter(x=>x.app===$("#routineApp").value)}
function routineIsDismount(x){return x.app==="UB"?String(x.categoryNumber)==="6.000":x.app==="BB"?String(x.categoryNumber)==="6.000":false}
function routineType(x){
 // FIG turns are dance elements; BB dismounts belong to the acrobatic selection.
 if(x.elementType==="Dance"||x.elementType==="Turn")return "Dance";
 if(x.elementType==="Acro")return "Acro";
 if(x.app==="BB"&&x.elementType==="Dismount")return "Acro";
 if(x.app==="BB")return ["2.000","3.000"].includes(String(x.categoryNumber))?"Dance":["5.000","6.000"].includes(String(x.categoryNumber))?"Acro":"Unclassified";
 if(x.app==="FX")return ["1.000","2.000"].includes(String(x.categoryNumber))?"Dance": ["3.000","4.000","5.000"].includes(String(x.categoryNumber))?"Acro":"Unclassified";
 return "Unclassified";
}
function routineLoad(){
 const saved=readLocal(ROUTINE_KEY,null);if(!saved||typeof saved!=="object")return;
 $("#routineAthlete").value=saved.athlete||"";$("#routineCompetition").value=saved.competition||"";$("#routineDate").value=saved.date||"";$("#routineCategory").value=saved.category||"";$("#routineApp").value=saved.app||"UB";$("#routinePhase").value=saved.phase||"qualification";
 routineItems=Array.isArray(saved.items)?saved.items.filter(x=>x&&typeof x.id==="string").map(x=>({...x})): [];
 routineChecks=saved.checks&&typeof saved.checks==="object"?saved.checks:{};
 routineConnections=saved.connections&&typeof saved.connections==="object"?saved.connections:{};
}
function routineSave(silent=false){
 const data={athlete:$("#routineAthlete").value.trim(),competition:$("#routineCompetition").value.trim(),date:$("#routineDate").value,category:$("#routineCategory").value.trim(),app:$("#routineApp").value,phase:$("#routinePhase").value,items:routineItems,checks:routineChecks,connections:routineConnections};
 try{localStorage.setItem(ROUTINE_KEY,JSON.stringify(data));$("#routineSaved").textContent=silent?"Zapisano lokalnie.":"Układ zapisany na tym urządzeniu."}catch{$("#routineSaved").textContent="Nie udało się zapisać. Pamięć przeglądarki może być niedostępna."}
}
function routineRenderCandidates(){
 const q=$("#routineSearch").value.trim().toLowerCase(),app=$("#routineApp").value;
 const found=routineRecords().filter(x=>[x.id,x.catalogNumber,x.name,x.namePl||"",x.difficultyGroup||"",x.categoryName||""].join(" ").toLowerCase().includes(q)).slice(0,35);
 $("#routineCandidates").innerHTML=found.length?found.map(x=>{const alreadyAdded=routineItems.some(item=>item.id===x.id);return '<div class="routine-candidate"><span class="routine-candidate-text"><b><span class="candidate-number">'+esc(x.catalogNumber)+'</span>'+esc(x.namePl||x.name)+'</b><small>'+esc(x.name)+'</small></span><strong class="candidate-dv">DV '+(typeof x.difficultyValue==="number"?x.difficultyValue.toFixed(1):"—")+'</strong><button type="button" class="routine-preview" aria-label="Informacje i ilustracja elementu" title="Informacje i ilustracja" data-routine-preview="'+esc(x.id)+'">?</button><button type="button" class="routine-add" data-routine-add="'+esc(x.id)+'">'+(alreadyAdded?' + 0 DV':'+ Dodaj')+'</button></div>'}).join(""):'<p class="muted">Brak elementów w aktualnie zaimportowanej bazie.</p>';
 document.querySelectorAll("[data-routine-add]").forEach(b=>b.onclick=()=>routineAdd(b.dataset.routineAdd));
 document.querySelectorAll("[data-routine-preview]").forEach(b=>b.onclick=()=>showDetail(b.dataset.routinePreview));
}
function routineAdd(id){
 const x=records.find(r=>r.id===id);if(!x||x.app!==$("#routineApp").value)return;
 const repeated=routineItems.some(item=>item.id===x.id);
 routineItems.push({id:x.id,connection:false});
 $("#routineSaved").textContent=repeated?"Dodano powtórzenie. FIG nie przyzna drugiej wartości DV za ten sam element.":"Dodano element do układu.";
 routineRender();routineRenderCandidates();routineSave(true);
}
function routineMove(i,delta){const j=i+delta;if(j<0||j>=routineItems.length)return;[routineItems[i],routineItems[j]]=[routineItems[j],routineItems[i]];routineRender();routineSave(true)}
function routineRemove(i){routineItems.splice(i,1);routineRender();routineSave(true)}
function routineUbRootStatus(){
 const counts=new Map();
 return routineItems.map((it,index)=>{
  if(it.rootException)return {index,eligible:true,known:true,exception:true,ordinal:0,key:""};
  const entry=String(it.rootEntry||"").trim().toLocaleLowerCase("pl").replace(/\s+/g," ");
  const direction=it.rootDirection||"",grip=it.rootGrip||"";
  const known=Boolean(entry&&["forward","backward","none"].includes(direction)&&["regular","reverse","l-grip"].includes(grip));
  if(!known)return {index,eligible:true,known:false,exception:false,ordinal:null,key:""};
  const key=[entry,direction,grip].join("|"),ordinal=(counts.get(key)||0)+1;
  counts.set(key,ordinal);
  return {index,eligible:ordinal<=3,known:true,exception:false,ordinal,key};
 });
}
function routineCounted(){
 const app=$("#routineApp").value;
 const all=routineItems.map((it,index)=>({id:it.id,index,record:records.find(x=>x.id===it.id),dismount:Boolean(it.dismount)})).filter(x=>x.record);
 if(app==="VT"){
  const seen=new Set();return all.filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true;});
 }
 const score=x=>typeof x.record.difficultyValue==="number"?x.record.difficultyValue:-1;
 if(app==="UB"){
  const rootStatus=routineUbRootStatus(),seenIds=new Set(),eligible=[];
  all.forEach(x=>{
   const root=rootStatus[x.index];
   if(!root.eligible)return;
   if(seenIds.has(x.id))return;
   seenIds.add(x.id);eligible.push(x);
  });
  const dismounts=eligible.filter(x=>routineIsDismount(x.record));
  const dmt=dismounts.length?dismounts[dismounts.length-1]:null;
  const rest=eligible.filter(x=>!routineIsDismount(x.record)).sort((a,b)=>score(b)-score(a));
  return [...rest.slice(0,dmt?7:8),...(dmt?[dmt]:[])].sort((a,b)=>a.index-b.index);
 }
 const seen=new Set(),items=all.filter(x=>{if(seen.has(x.id))return false;seen.add(x.id);return true;});
 const isDmt=x=>app==="BB"?routineIsDismount(x.record):app==="FX"&&x.dismount&&routineType(x.record)==="Acro";
 const dmts=items.filter(isDmt),dmt=dmts.length?dmts[dmts.length-1]:null;
 const dance=items.filter(x=>routineType(x.record)==="Dance").sort((a,b)=>score(b)-score(a));
 const acro=items.filter(x=>routineType(x.record)==="Acro").sort((a,b)=>score(b)-score(a));
 const selectedDance=dance.slice(0,3);
 const selectedAcro=dmt&&(app==="BB"||app==="FX")&&routineType(dmt.record)==="Acro"
  ?[dmt,...acro.filter(x=>x.id!==dmt.id).slice(0,2)]
  :acro.slice(0,3);
 const selected=[...selectedDance,...selectedAcro];
 const optional=items.filter(x=>!selected.some(y=>y.id===x.id)).sort((a,b)=>score(b)-score(a)).slice(0,2);
 return [...selected,...optional].sort((a,b)=>a.index-b.index);
}
function routineRenderSequence(){
 const app=$("#routineApp").value;
 $("#routineCount").textContent=routineItems.length+" ELEMENTÓW";
 const seenInSequence=new Set(),rootStatus=app==="UB"?routineUbRootStatus():[];
 $("#routineSequence").innerHTML=routineItems.map((it,i)=>{
  const x=records.find(r=>r.id===it.id);if(!x)return "";
  const repeated=seenInSequence.has(it.id);seenInSequence.add(it.id);
  const dmt=app==="FX"&&it.dismount;
  const dmtButton=app==="FX"&&routineType(x)==="Acro"
   ?'<button data-dmt="'+i+'" aria-label="Oznacz jako zeskok" title="Oznacz jako zeskok">'+(dmt?"DMT":"D")+'</button>':"";
  return '<li class="routine-item"><span class="routine-number">'+(i+1)+'</span><div class="routine-item-main"><b>'+esc(x.namePl||x.name)+'</b><small>'+esc(x.catalogNumber)+' · '+esc(x.name)+' · '+(typeof x.difficultyValue==="number"?x.difficultyValue.toFixed(1):"brak DV")+'</small><small>'+esc(routineType(x)==="Unclassified"?"Rodzaj do ręcznej klasyfikacji":routineType(x))+(routineIsDismount(x)||dmt?" · ZESKOK":"")+(repeated?" · POWTÓRZENIE — 0 DV":"")+(app==="UB"&&rootStatus[i]&&!rootStatus[i].known?" · ROOT SKILL DO UZUPEŁNIENIA":app==="UB"&&rootStatus[i]&&!rootStatus[i].exception&&!rootStatus[i].eligible?" · ROOT SKILL "+rootStatus[i].ordinal+" — 0 DV/CR/CV":"")+'</small><button type="button" class="routine-preview inline-preview" aria-label="Informacje i ilustracja elementu" title="Informacje i ilustracja" data-routine-preview="'+esc(x.id)+'">?</button></div><div class="routine-item-actions"><button data-up="'+i+'" aria-label="Przesuń w górę">↑</button><button data-down="'+i+'" aria-label="Przesuń w dół">↓</button>'+dmtButton+'<button data-del="'+i+'" aria-label="Usuń">×</button></div>'+(app!=="VT"?'<details class="routine-item-details"><summary>Ustawienia FIG i połączenia</summary><div class="routine-item-details-content">':"")+(i<routineItems.length-1?(app==="FX"?'<label class="routine-link">Połączenie do następnego: <select data-fx-link="'+i+'"><option value="none" '+((it.fxLink||"none")==="none"?"selected":"")+'>brak / nieoznaczone</option><option value="direct" '+(it.fxLink==="direct"?"selected":"")+'>bezpośrednie</option><option value="indirect" '+(it.fxLink==="indirect"?"selected":"")+'>pośrednie (tylko akrobatyczne)</option></select></label>':'<label class="routine-link"><input type="checkbox" data-link="'+i+'" '+(it.connection?"checked":"")+'> Zaznacz połączenie bezpośrednie (plan)</label>'):"")+(app==="UB"?'<label class="routine-link">Cecha do CV: <select data-cv-feature="'+i+'"><option value="none" '+((it.cvFeature||"none")==="none"?"selected":"") +'>niepotwierdzona</option><option value="flight" '+(it.cvFeature==="flight"?"selected":"") +'>lot – rodzaj nieokreślony</option><option value="flight-same-bar" '+(it.cvFeature==="flight-same-bar"?"selected":"") +'>lot na tym samym drążku</option><option value="flight-LB-HB" '+(it.cvFeature==="flight-LB-HB"?"selected":"") +'>lot z dolnego na wysoki</option><option value="flight-HB-LB" '+(it.cvFeature==="flight-HB-LB"?"selected":"") +'>lot z wysokiego na dolny</option><option value="flight-other" '+(it.cvFeature==="flight-other"?"selected":"") +'>inny element lotny</option><option value="turn180" '+(it.cvFeature==="turn180"?"selected":"") +'>bez lotu: obrót min. 180°</option></select></label><label class="routine-link"><input type="checkbox" data-cv-hb="'+i+'" '+(it.onHighBar?"checked":"")+'> Element wykonywany na wysokim drążku (HB)</label><label class="routine-link">Wejście do root skill: <input type="text" data-root-entry="'+i+'" value="'+esc(it.rootEntry||"")+'" placeholder="np. wejście przez kołowy wymach" maxlength="60"></label><label class="routine-link">Kierunek obrotu: <select data-root-direction="'+i+'"><option value="">nieoznaczony</option><option value="forward" '+(it.rootDirection==="forward"?"selected":"")+'>w przód</option><option value="backward" '+(it.rootDirection==="backward"?"selected":"")+'>w tył</option><option value="none" '+(it.rootDirection==="none"?"selected":"")+'>bez obrotu / nie dotyczy</option></select></label><label class="routine-link">Chwyt: <select data-root-grip="'+i+'"><option value="">nieoznaczony</option><option value="regular" '+(it.rootGrip==="regular"?"selected":"")+'>nachwyt / regular</option><option value="reverse" '+(it.rootGrip==="reverse"?"selected":"")+'>podchwyt / reverse</option><option value="l-grip" '+(it.rootGrip==="l-grip"?"selected":"")+'>chwyt L</option></select></label><label class="routine-link"><input type="checkbox" data-root-exception="'+i+'" '+(it.rootException?"checked":"")+'> Wyjątek FIG: kip, giant lub cast do stania na rękach</label>':app==="BB"?'<label class="routine-link">Rodzaj BB: <select data-bb-kind="'+i+'"><option value="none">nieoznaczony</option><option value="acro-flight" '+(it.bbKind==="acro-flight"?"selected":"")+'>akrobatyczny lotny</option><option value="acro-nonflight" '+(it.bbKind==="acro-nonflight"?"selected":"")+'>akrobatyczny bez fazy lotu (nie hold)</option><option value="dance" '+(it.bbKind==="dance"?"selected":"")+'>taneczny</option><option value="turn" '+(it.bbKind==="turn"?"selected":"")+'>obrót na jednej nodze</option><option value="mixed" '+(it.bbKind==="mixed"?"selected":"")+'>mieszany</option><option value="mount" '+(it.bbKind==="mount"?"selected":"")+'>wejście (mount)</option></select></label><label class="routine-link"><input type="checkbox" data-bb-turn-tech="'+i+'" '+(it.bbTurnTech?"checked":"")+'> Przy obrocie: krok na przeciwną nogę, bez demi-plié</label><label class="routine-link"><input type="checkbox" data-bb-no-grasp="'+i+'" '+(it.bbNoGrasp?"checked":"")+'> Potwierdzono brak chwytu belki do następnego elementu</label><label class="routine-link">Kierunek: <select data-bb-dir="'+i+'"><option value="none">nieoznaczony</option><option value="forward" '+(it.bbDirection==="forward"?"selected":"")+'>w przód</option><option value="backward" '+(it.bbDirection==="backward"?"selected":"")+'>w tył</option></select></label><label class="routine-link"><input type="checkbox" data-bb-rebound="'+i+'" '+(it.bbRebound?"checked":"")+'> Potwierdzone odbicie (rebound)</label>':app==="FX"?'<label class="routine-link">Rola elementu FX: <select data-fx-role="'+i+'"><option value="none">nieoznaczona</option><option value="acro-salto" '+(it.fxRole==="acro-salto"?"selected":"")+'>salto (bez podporu rąk)</option><option value="acro-flight" '+(it.fxRole==="acro-flight"?"selected":"")+'>inny element akrobatyczny lotny bez podporu</option><option value="acro-prep" '+(it.fxRole==="acro-prep"?"selected":"")+'>element przygotowawczy / z podporą</option><option value="dance" '+(it.fxRole==="dance"?"selected":"")+'>element taneczny</option><option value="turn" '+(it.fxRole==="turn"?"selected":"")+'>obrót na jednej nodze</option></select></label><label class="routine-link"><input type="checkbox" data-fx-turn-tech="'+i+'" '+(it.fxTurnOppositeStep?"checked":"")+'> Przy obrocie: krok na przeciwną nogę, bez demi-plié</label><label class="routine-link">Linia akrobatyczna: <select data-fx-line="'+i+'"><option value="0">nieprzypisana</option><option value="1" '+(Number(it.fxLine)===1?"selected":"")+'>linia 1</option><option value="2" '+(Number(it.fxLine)===2?"selected":"")+'>linia 2</option><option value="3" '+(Number(it.fxLine)===3?"selected":"")+'>linia 3</option><option value="4" '+(Number(it.fxLine)===4?"selected":"")+'>linia 4</option></select></label>':"")+(app!=="VT"?"</div></details>":"")+'</li>';
 }).join("")||'<li class="muted">Nie dodano jeszcze elementów.</li>';
 document.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>routineMove(Number(b.dataset.up),-1));
 document.querySelectorAll("[data-down]").forEach(b=>b.onclick=()=>routineMove(Number(b.dataset.down),1));
 document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>routineRemove(Number(b.dataset.del)));
 document.querySelectorAll("[data-routine-preview]").forEach(b=>b.onclick=()=>showDetail(b.dataset.routinePreview));
 document.querySelectorAll("[data-dmt]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.dmt);routineItems.forEach((it,j)=>it.dismount=j===i?!it.dismount:false);routineRender();routineSave(true)});
 document.querySelectorAll("[data-link]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.link)].connection=b.checked;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-fx-link]").forEach(b=>b.onchange=()=>{const i=Number(b.dataset.fxLink);routineItems[i].fxLink=b.value;routineItems[i].connection=b.value==="direct";routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-fx-role]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.fxRole)].fxRole=b.value;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-fx-line]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.fxLine)].fxLine=Number(b.value)||null;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-fx-turn-tech]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.fxTurnTech)].fxTurnOppositeStep=b.checked;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-cv-feature]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.cvFeature)].cvFeature=b.value;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-cv-hb]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.cvHb)].onHighBar=b.checked;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-root-entry]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.rootEntry)].rootEntry=b.value;routineRenderSequence();routineRenderSummary();routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-root-direction]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.rootDirection)].rootDirection=b.value;routineRenderSequence();routineRenderSummary();routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-root-grip]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.rootGrip)].rootGrip=b.value;routineRenderSequence();routineRenderSummary();routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-root-exception]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.rootException)].rootException=b.checked;routineRenderSequence();routineRenderSummary();routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-bb-kind]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.bbKind)].bbKind=b.value;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-bb-dir]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.bbDir)].bbDirection=b.value;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-bb-rebound]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.bbRebound)].bbRebound=b.checked;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-bb-turn-tech]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.bbTurnTech)].bbTurnTech=b.checked;routineConnectionAudit();routineSave(true)});
 document.querySelectorAll("[data-bb-no-grasp]").forEach(b=>b.onchange=()=>{routineItems[Number(b.dataset.bbNoGrasp)].bbNoGrasp=b.checked;routineConnectionAudit();routineSave(true)});
 const hint=$("#routineVaultHint");hint.hidden=app!=="VT";if(app==="VT"){const two=$("#routinePhase").value!=="qualification";hint.textContent=two?"W tej fazie wymagane są dwa różne skoki; wynik to średnia z dwóch skoków. Dodaj dwa różne skoki.":"Kwalifikacje / wielobój: wykonuje się jeden skok. Wybierz jeden skok do planu."}
}
function routineRenderRequirements(){
 const app=$("#routineApp").value,checks=CR_RULES[app]||[];
 $("#routineRequirements").innerHTML=checks.length?checks.map((s,i)=>'<label class="routine-check"><input type="checkbox" data-cr="'+i+'" '+(routineChecks[app+"-"+i]?"checked":"")+ '> <span><b>CR '+(i+1)+' · 0,50</b><details class="cr-help"><summary>?</summary><small>'+esc(s)+'</small></details></span></label>').join(""):'<p class="notice">Brak wymagań CR na skoku.</p>';
 if(app==="FX")$("#routineRequirements").insertAdjacentHTML("afterbegin",'<details class="info-panel"><summary>? Zasada oznaczania DMT</summary><p class="notice">Oznacz element o najwyższej DV z ostatniej liczonej linii akrobatycznej. Zeskok wymaga co najmniej dwóch linii; aplikacja nie rozpoznaje ich automatycznie ani nie nalicza bonusu DMT.</p></details>');
 document.querySelectorAll("[data-cr]").forEach(b=>b.onchange=()=>{routineChecks[app+"-"+b.dataset.cr]=b.checked;routineRenderSummary();routineSave(true)});
}
function routineRenderSummary(){
 const app=$("#routineApp").value,items=routineItems.map(it=>({...records.find(x=>x.id===it.id),_routineDismount:Boolean(it.dismount)})).filter(x=>x.id);
 let dv=0,cr=0,valid=true,hasUnknownDV=false,status=[];
 const athlete=$("#routineAthlete").value.trim(),competition=$("#routineCompetition").value.trim(),date=$("#routineDate").value,category=$("#routineCategory").value.trim();
 const missingRecords=routineItems.filter(it=>!records.some(r=>r.id===it.id)).length;
 if(!athlete||!competition||!date||!category){valid=false;status.push("Uzupełnij wymagane dane startu: zawodniczka, zawody, data i klasa/kategoria.");}
 if(missingRecords){valid=false;status.push("Nie odnaleziono "+missingRecords+" elementów z wcześniej zapisanego układu w aktualnym katalogu. Usuń je i dodaj ponownie.");}
 if(app==="VT"){
  const needed=$("#routinePhase").value==="qualification"?1:2,distinct=new Set(items.map(x=>x.id));
  dv=items.slice(0,needed).reduce((s,x)=>s+(x.difficultyValue||0),0);
  if(items.length!==needed){valid=false;status.push("Plan skoku powinien zawierać "+needed+" skok(i).")}
  if(needed===2&&distinct.size<2){valid=false;status.push("W kwalifikacji do finału skoku i w finale wybierz dwa różne skoki.")}
  if(needed===2&&items.length>=2){const groups=items.slice(0,2).map(x=>String(x.group??""));if(!groups[0]||!groups[1]||groups[0]===groups[1]){valid=false;status.push("Dwa skoki muszą pochodzić z różnych grup skoków FIG. Wybrano grupy: "+(groups[0]||"brak")+" i "+(groups[1]||"brak")+".")}}
  if(needed===2&&items.length>=2)dv=items.slice(0,2).reduce((s,x)=>s+(x.difficultyValue||0),0)/2;
  status.push("Wartość pokazana jako "+(needed===2?"średnia dwóch skoków":"wartość jednego skoku")+".");
 }else{
  if(app==="UB"){const roots=routineUbRootStatus(),unknown=roots.filter((x,i)=>routineItems[i]&&records.some(r=>r.id===routineItems[i].id)&&!x.known).length,overflow=roots.filter(x=>x.known&&!x.exception&&!x.eligible).length;if(unknown){valid=false;status.push("Uzupełnij root skill dla "+unknown+" elementów UB: wejście, kierunek obrotu i chwyt albo zaznacz wyjątek FIG (kip, giant, cast do stania na rękach). Bez tego kontrola limitu trzech nie jest kompletna.");}if(overflow)status.push(overflow+" element(y) przekracza limit trzech z tego samego root skill i nie otrzymuje DV, CR ani CV.");}
  if(app==="FX")status.push("DMT oznacza ręcznie wskazany element o najwyższej DV z ostatniej liczonej linii akrobatycznej; aplikacja nie rozpoznaje samodzielnie linii ani liczby linii.");
  const counted=routineCounted();hasUnknownDV=counted.some(x=>typeof x.record.difficultyValue!=="number");const values=counted.map(x=>typeof x.record.difficultyValue==="number"?x.record.difficultyValue:0);dv=values.reduce((s,v)=>s+v,0);if(hasUnknownDV){valid=false;const unresolved=counted.filter(x=>typeof x.record.difficultyValue!=="number").map(x=>x.record.catalogNumber);status.push("Nie można podać pełnej sumy DV. FIG łączy wartości trudności tych elementów w komórce tabeli bez jednej przypisanej wartości: "+unresolved.join(", ")+". Wynik D pozostaje niekompletny — nie traktuj ich jako elementów o wartości 0,00.");}
  const dismountItems=app==="FX"?items.filter(x=>x._routineDismount&&routineType(x)==="Acro"):items.filter(x=>routineIsDismount(x));
  const dismount=dismountItems.length>0;
  if(counted.length<8){valid=false;status.push("Dodaj elementy do podglądu 8 liczonych trudności. Na BB/FX wymagany układ wyboru to 3 taneczne, 3 akrobatyczne i 2 dowolne.")}
  if(new Set(items.map(x=>x.id)).size<items.length)status.push("Powtórzenia tego samego elementu pozostają w kolejności układu, ale zgodnie z pkt 7.2.1 b FIG tylko pierwsze wystąpienie otrzymuje DV. Powtórzenie oznaczono jako 0 DV; ewentualne CV wymaga osobnej oceny reguł połączeń.");
  if(!dismount){valid=false;status.push(app==="FX"?"Oznacz element o najwyższej DV z ostatniej liczonej linii akrobatycznej jako DMT.":"Dodaj element zeskoku z kategorii 6.000.");}
  if((app==="UB"||app==="BB")&&dismountItems.length!==1){valid=false;status.push("W układzie na poręczach i równoważni powinien być dokładnie jeden zeskok z kategorii 6.000.");}
  if(app==="FX"&&dismountItems.length!==1){valid=false;status.push("Na wolnych ćwiczeniach oznacz dokładnie jeden element jako DMT. Wskaż najwyższą trudność z ostatniej liczonej linii akrobatycznej.");}
  if((app==="UB"||app==="BB")&&dismountItems.length===1){
   const dismountIndex=items.findIndex(x=>x.id===dismountItems[0].id);
   if(dismountIndex!==items.length-1){valid=false;status.push("Zeskok powinien być ostatnim elementem układu. Sprawdź kolejność.");}
  }
  if(app==="BB"||app==="FX"){
   const dance=counted.filter(x=>routineType(x.record)==="Dance").length,acro=counted.filter(x=>routineType(x.record)==="Acro").length;
   if(dance<3){valid=false;status.push("Wśród liczonych elementów muszą być min. 3 taneczne (rozpoznane: "+dance+").")}
   if(acro<3){valid=false;status.push("Wśród liczonych elementów muszą być min. 3 akrobatyczne (rozpoznane: "+acro+").")}
  }
  cr=CR_RULES[app].filter((_,i)=>routineChecks[app+"-"+i]).length;
  if(cr<4){valid=false;status.push("Potwierdź ręcznie wszystkie 4 wymagania kompozycyjne CR.")}
 }
 const links=routineItems.filter(x=>x.connection).length;
 const countedNumber=app==="VT"?items.length:routineCounted().length;
 const crValue=app==="VT"?0:cr*0.5,partialD=hasUnknownDV?null:dv+crValue;
 $("#routineDV").textContent=hasUnknownDV?"—":dv.toFixed(2);
 $("#routineCR").textContent=app==="VT"?"—":cr+" / 4";
 $("#routineCRValue").textContent=app==="VT"?"—":crValue.toFixed(2);
 $("#routinePartialD").textContent=partialD===null?"—":partialD.toFixed(2);
  $("#routineCountedNumber").textContent=app==="VT"?items.length+"/"+(($("#routinePhase").value==="qualification")?1:2):countedNumber+"/8";
 $("#routineStatus").innerHTML="<strong>"+(valid?"Wstępna kontrola zakończona":"Wymaga poprawy")+"</strong><details class=\"routine-status-details\"><summary>"+(status.length?"Pokaż "+status.length+" uwag":"Szczegóły obliczeń")+"</summary><ul>"+(status.length?status.map(m=>"<li>"+esc(m)+"</li>").join(""):"<li>Brak wykrytych problemów w sprawdzanych warunkach.</li>")+"<li>Elementy liczone do DV: "+countedNumber+(app==="VT"?" skok(i).":" / 8.")+"</li><li>Oznaczone połączenia: "+links+". CV i bonusy nie są doliczane do wyniku.</li></ul></details>";
}
function routineAuditMarkup(intro,messages){
 const results=messages.map(message=>{
  const candidate=message.includes("Kandydat");
  const warning=!candidate&&/(brak CV|nie spełnia|nie potwierdzono|brak dopasowania|uzupełnij|wymaga|przekracza limit)/i.test(message);
  const kind=candidate?"is-candidate":warning?"is-warning":"is-neutral";
  return '<p class="notice routine-audit-result '+kind+'">'+esc(message)+'</p>';
 }).join("");
 return '<details class="info-panel routine-audit-help"><summary>ⓘ Jak działa kontrola połączeń?</summary><p class="notice routine-audit-intro">' +esc(intro)+'</p></details>'+results;
}
function routineConnectionAudit(){
 const app=$("#routineApp").value,host=$("#routineConnectionAudit");if(!host)return;
 const items=routineItems.map((it,index)=>({it,index,record:records.find(x=>x.id===it.id)})).filter(x=>x.record),messages=[];
 if(app==="UB"){
  const rootStatus=routineUbRootStatus();
  const hasFlight=q=>String(q||"").startsWith("flight");
  const hasTurn=q=>q==="turn180";
  const hasFlightOrTurn=q=>hasFlight(q)||hasTurn(q);
  for(let i=0;i<items.length-1;i++){
   const a=items[i],b=items[i+1];if(!a.it.connection)continue;
   if(!rootStatus[a.index]?.known||!rootStatus[b.index]?.known){messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": uzupełnij root skill obu elementów, zanim ocenisz CV.");continue;}
   if(!rootStatus[a.index]?.eligible||!rootStatus[b.index]?.eligible){messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": co najmniej jeden element przekracza limit trzech z tego samego root skill — brak CV.");continue;}
   const rank=g=>/^[A-J]$/.test(String(g||""))?String(g).charCodeAt(0)-64:null;
   const va=rank(a.record.difficultyGroup),vb=rank(b.record.difficultyGroup);
   if(va===null||vb===null){messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": brak jednoznacznej litery trudności.");continue;}
   const qa=a.it.cvFeature||"none",qb=b.it.cvFeature||"none";
   if(va===4&&vb>=3&&(qa==="flight-same-bar"||qa==="flight-LB-HB")&&b.it.onHighBar&&(vb>4||hasFlightOrTurn(qb))){
    messages.push("Kandydat CV +0,20 · D w locie (ten sam drążek lub LB→HB) + C lub trudniejszy na HB, w tej kolejności. Potwierdź technikę, bezpośredniość i brak upadku.");
   }else if(va===5&&vb===5&&(hasFlight(qa)||hasFlight(qb))){
    messages.push("Kandydat CV +0,20 · E + E, co najmniej jeden element lotny. D-Jury musi potwierdzić bezpośredniość i wszystkie warunki FIG.");
   }else if(((va>=6&&vb>=4)||(vb>=6&&va>=4))&&hasFlight(qa)&&hasFlight(qb)){
    messages.push("Kandydat CV +0,20 · F + D lub trudniejsze, oba elementy lotne. D-Jury musi potwierdzić bezpośredniość i wszystkie warunki FIG.");
   }else if(va>=4&&vb>=4){
    if(hasFlightOrTurn(qa)&&hasFlightOrTurn(qb))messages.push("Kandydat CV +0,10 · D + D lub trudniejsze · elementy "+(a.index+1)+"–"+(b.index+1)+". Oba oznaczono jako lotne lub z obrotem ≥180°. D-Jury musi potwierdzić cechy, bezpośredniość, brak pustego/przejściowego wymachu i brak upadku.");
    else messages.push("D + D: próg wartości spełniony, ale brakuje wymaganej cechy. Dla obu elementów potwierdź lot lub obrót min. 180°.");
   }else if(va===4&&vb>=3&&(qa==="flight-same-bar"||qa==="flight-LB-HB")&&!b.it.onHighBar){
    messages.push("Możliwa formuła D + C lub trudniejszy: potwierdź, czy drugi element jest wykonywany na wysokim drążku (HB), oraz jego lot lub obrót ≥180°.");
   }else messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": nie spełnia wykrytych formuł na podstawie obecnych oznaczeń. Nie naliczam CV.");
  }
  if(!messages.length)messages.push("Zaznacz planowane połączenie bezpośrednie i określ cechy elementów. Samo oznaczenie nie przyznaje CV.");
   host.innerHTML=routineAuditMarkup("Poręcze: kontrola kandydatów według formuł FIG. Cechy i wykonywanie na HB są ręcznymi deklaracjami trenera, nie rozpoznaniem z filmu. Wynik nie jest dodawany do D. CV wymaga bezpośredniego połączenia, bez pustego lub pośredniego wymachu i bez upadku. Hop-grip change nie jest elementem lotnym.",messages);
 }else if(app==="BB"){
  const rank=g=>/^[A-J]$/.test(String(g||""))?String(g).charCodeAt(0)-64:null;
  for(let i=0;i<items.length-1;i++){
   const a=items[i],b=items[i+1];if(!a.it.connection)continue;
   const va=rank(a.record.difficultyGroup),vb=rank(b.record.difficultyGroup),ka=a.it.bbKind||"none",kb=b.it.bbKind||"none";
   if(!a.it.bbNoGrasp)messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": potwierdź brak chwytu belki; bez tego CV nie może zostać przyznane.");
   else if(ka==="acro-flight"&&kb==="acro-flight"&&!routineIsDismount(a.record)&&!routineIsDismount(b.record)&&a.it.bbRebound&&b.it.bbRebound){
    const backward=a.it.bbDirection==="backward"&&b.it.bbDirection==="backward",forward=a.it.bbDirection==="forward"&&b.it.bbDirection==="forward";
    let cv=0,formula="";
    if((va===3||va===4)&&vb>=4){cv=.20;formula="C/D + D lub trudniejsze";}
    else if(va>=3&&vb>=3){cv=.10;formula="C + C";}
    if(va===2&&vb===4&&backward){cv=.10;formula="B + D (oba w tył; ta kolejność)";}
    if(va===2&&vb===4&&forward){cv=.20;formula="B + D (oba w przód)";}
    if(va===2&&vb===5){cv=.10;formula="B + E";}
    if(va===2&&vb===6){cv=.20;formula="B + F";}
    if(cv)messages.push("Kandydat BB CV +"+cv.toFixed(2)+" · "+formula+". Potwierdź dwa elementy lotne, odbicie po każdym, bezpośredniość i brak upadku.");
    else messages.push("Połączenie akrobatyczne "+(a.index+1)+"–"+(b.index+1)+": brak dopasowania do wskazanych progów CV.");
   }else if(ka==="dance"&&kb==="dance"&&a.it.id!==b.it.id&&!routineIsDismount(a.record)&&!routineIsDismount(b.record)){
    if(va>=4&&vb>=4)messages.push("Kandydat BB CV +0,20 · D + D lub trudniejsze (taniec). Potwierdź różne elementy taneczne, bezpośredniość i brak upadku.");
    else if(va>=3&&vb>=3)messages.push("Kandydat BB CV +0,10 · C + C lub trudniejsze (taniec). Potwierdź różne elementy taneczne, bezpośredniość i brak upadku.");
    else messages.push("Połączenie taneczne: wartości nie spełniają progu C + C.");
   }else if(ka==="turn"&&kb==="turn"&&!routineIsDismount(a.record)&&!routineIsDismount(b.record)){
    const grades=[va,vb].sort((x,y)=>x-y);
    if(grades[0]===1&&grades[1]>=3&&a.it.bbTurnTech&&b.it.bbTurnTech)messages.push("Kandydat BB CV +0,10 · A + C (obroty). Potwierdź krok na przeciwną nogę i brak demi-plié przy obu obrotach.");
    else messages.push("Połączenie obrotów: wymaga A + C lub trudniejszych oraz potwierdzenia techniki obu obrotów.");
   }else if(((ka==="acro-flight"&&kb==="dance")||(ka==="dance"&&kb==="acro-flight"))&&!routineIsDismount(a.record)&&!routineIsDismount(b.record)){
    const acro=ka==="acro-flight"?va:vb,dance=ka==="dance"?va:vb;
    if(acro===2&&dance===4)messages.push("Kandydat BB CV +0,10 · B + D (mieszane). Potwierdź bezpośredniość, brak chwytu i brak upadku.");
    else messages.push("Połączenie mieszane: wymagane B akrobatyczne + D lub trudniejsze taneczne.");
   }else if(ka==="none"||kb==="none")messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": oznacz rodzaj obu elementów, aby sprawdzić CV/SB.");
   else messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": nie odpowiada obecnie obsługiwanej formule CV.");
  }
  for(let i=0;i<items.length-2;i++){
   const chain=items.slice(i,i+3);
   if(!chain[0].it.connection||!chain[1].it.connection)continue;
   const values=chain.map(x=>rank(x.record.difficultyGroup)),kinds=chain.map(x=>x.it.bbKind||"none");
   const eligibleKinds=kinds.every(k=>["acro-flight","acro-nonflight","dance","mixed","mount"].includes(k));
   const mountOrDismountOK=chain.every((x,j)=>!(x.it.bbKind==="mount"||routineIsDismount(x.record))||values[j]>=3);
   const noGrasp=chain.slice(0,-1).every(x=>x.it.bbNoGrasp);
   if(eligibleKinds&&values.every(v=>v!==null&&v>=2)&&Math.max(...values)>=3&&mountOrDismountOK&&noGrasp){
    messages.push("Kandydat SB +0,10 · seria 3 elementów B + B + C lub trudniejsza, w dowolnej kolejności. Potwierdź bezpośrednie połączenie, brak chwytu belki oraz minimum C dla wejścia/zeskoku. SB nie jest dodawany do D.");
   }else if(eligibleKinds&&values.every(v=>v!==null&&v>=2)&&Math.max(...values)>=3&&!noGrasp){
    messages.push("Seria "+(chain[0].index+1)+"–"+(chain[2].index+1)+": kandydat SB wymaga potwierdzenia braku chwytu belki w obu połączeniach.");
   }
  }
  if(!messages.length)messages.push("Oznacz rodzaje elementów, kierunki, odbicia, brak chwytu belki i połączenia bezpośrednie.");
   host.innerHTML=routineAuditMarkup("Równoważnia: audyt wybranych formuł CV akrobatycznego, tanecznego, mieszanego i obrotów oraz SB za serię 3+. Każde CV/SB wymaga połączenia bez chwytu belki; CV akrobatyczne wymaga dwóch elementów lotnych i odbicia. Oznaczenia trenera nie są rozpoznaniem z filmu. Wynik nie jest dodawany do D.",messages);
 }
 else if(app==="FX"){
  const rank=g=>/^[A-J]$/.test(String(g||""))?String(g).charCodeAt(0)-64:null;
  const directPair=(a,b)=>{
   const va=rank(a.record.difficultyGroup),vb=rank(b.record.difficultyGroup),ra=a.it.fxRole||"none",rb=b.it.fxRole||"none";
   if(["acro-salto","acro-flight"].includes(ra)&&["acro-salto","acro-flight"].includes(rb)){
    if((va===1&&vb===4)||(va===3&&vb===3))return "+0,10 · bezpośrednia akrobatyczna";
    if((va===1&&vb===5)||((va===2||va===3)&&vb===4))return "+0,20 · bezpośrednia akrobatyczna";
   }
   if(ra==="acro-salto"&&rb==="dance"&&((va===4&&vb===2)||(va===5&&vb===1)))return (va===4?"+0,10":"+0,20")+" · mieszana (salto, potem taniec)";
   if(ra==="turn"&&rb==="turn"&&va===4&&vb===2&&a.it.fxTurnOppositeStep&&b.it.fxTurnOppositeStep)return "+0,10 · połączenie obrotów (krok na przeciwną nogę, bez demi-plié)";
   return "";
  };
  for(let i=0;i<items.length-1;i++){
   const a=items[i],b=items[i+1],link=a.it.fxLink||"none";
   if(link==="direct"){
    const f=directPair(a,b);
    if(f)messages.push("Kandydat CV "+f+". Potwierdź technikę, bezpośredniość, kolejność i brak upadku; aplikacja nie przyznaje punktów.");
    else if((a.it.fxRole||"none")==="none"||(b.it.fxRole||"none")==="none")messages.push("Połączenie "+(a.index+1)+"–"+(b.index+1)+": oznacz role elementów.");
    else messages.push("Połączenie bezpośrednie "+(a.index+1)+"–"+(b.index+1)+": brak dopasowania do obsługiwanych formuł CV.");
   }
  }
  for(let i=0;i<items.length-2;i++){
   const a=items[i],b=items[i+1],c=items[i+2];
   if(a.it.fxLink!=="indirect"||b.it.fxLink!=="indirect")continue;
   const roles=[a.it.fxRole||"none",b.it.fxRole||"none",c.it.fxRole||"none"];
   const values=[a,b,c].map(x=>rank(x.record.difficultyGroup));
   let f="";
   if(roles[0]==="acro-salto"&&roles[1]==="acro-prep"&&roles[2]==="acro-salto"&&values[0]===2&&values[2]===4)f="+0,10 · pośrednia B + D";
   else if(roles[0]==="acro-salto"&&roles[1]==="acro-prep"&&roles[2]==="acro-salto"&&values[0]===3&&(values[2]===4||values[2]===5))f="+0,20 · pośrednia C + D/E";
   else if(roles[0]==="acro-prep"&&roles[1]==="acro-prep"&&roles[2]==="acro-salto"&&values[0]===1&&values[1]===1&&values[2]===4)f="+0,10 · pośrednia A + A + D";
   else if(roles[0]==="acro-prep"&&roles[1]==="acro-prep"&&roles[2]==="acro-salto"&&values[0]===1&&values[1]===1&&values[2]===5)f="+0,20 · pośrednia A + A + E";
   if(f)messages.push("Kandydat CV "+f+". Potwierdź lot i podporę elementów przygotowawczych, salto końcowe bez podporu, ciągłość serii i brak upadku.");
   else messages.push("Seria pośrednia "+(a.index+1)+"–"+(c.index+1)+": nie potwierdzono obsługiwanej formuły. Oznaczenia są deklaracją trenera.");
  }
  const lines=new Map();
  items.forEach(x=>{const n=Number(x.it.fxLine)||0;if(n>0){if(!lines.has(n))lines.set(n,[]);lines.get(n).push(x)}});
  let validLines=0;
  for(const [n,line] of lines){
   const flight=line.filter(x=>["acro-salto","acro-flight","acro-prep"].includes(x.it.fxRole));
   const hasSalto=line.some(x=>x.it.fxRole==="acro-salto");
   const connected=line.slice(0,-1).every(x=>x.it.fxLink==="direct"||x.it.fxLink==="indirect");
   const contiguous=line.every((x,j)=>j===0||x.index===line[j-1].index+1);
   if(flight.length>=2&&hasSalto&&connected&&contiguous)validLines++;
   else messages.push("Linia "+n+": nie potwierdzono minimum 2 elementów lotnych połączonych w serii, w tym salta.");
  }
  const lastAcro=items.filter(x=>["acro-salto","acro-flight","acro-prep"].includes(x.it.fxRole)).at(-1);
  const dmtMarked=Boolean(lastAcro&&lastAcro.it.dismount);
  if(validLines>2&&dmtMarked)messages.push("Kandydat DMT Bonus +0,20 · oznaczono "+validLines+" linie, a ostatni element akrobatyczny oznaczono jako zeskok. D-Jury musi potwierdzić rzeczywiste linie i prawidłowy zeskok. Bonus nie jest dodawany do D.");
  else if(validLines>2&&!dmtMarked)messages.push("Wykryto więcej niż 2 linie, ale ostatni element akrobatyczny nie jest oznaczony jako zeskok. Nie wskazuję kandydata DMT Bonus.");
  else messages.push("DMT Bonus: "+validLines+" oznaczone linie spełniające wstępną kontrolę; wymagane są więcej niż 2 i oznaczony zeskok. Bonus nie jest naliczany.");
  if(!messages.length)messages.push("Oznacz role elementów, rodzaj połączeń i numery linii akrobatycznych.");
   host.innerHTML=routineAuditMarkup("FX: analiza kandydatów CV bezpośredniego i pośredniego oraz DMT Bonus. Połączenia pośrednie są dopuszczone tylko w seriach akrobatycznych. Elementy salto do CV muszą być bez podporu rąk; elementy przygotowawcze mogą zawierać podporę. Role i numery linii są deklaracją trenera. Nic nie jest automatycznie dodawane do D.",messages);
 }
 else host.innerHTML="<p class=\"notice\">Skok nie ma CV/SB.</p>";
}
function routineRender(){routineRenderCandidates();routineRenderSequence();routineRenderRequirements();routineRenderSummary();routineConnectionAudit()}
function routineChangeApp(){routineItems=[];routineChecks={};routineConnections={};$("#routineSearch").value="";routineRender();routineSave(true)}
$("#routineApp").addEventListener("change",routineChangeApp);
$("#routinePhase").addEventListener("change",()=>{routineRenderSequence();routineRenderSummary();routineSave(true)});
$("#routineSearch").addEventListener("input",routineRenderCandidates);
$("#routineClear").onclick=()=>{if(!confirm("Wyczyścić aktualny układ?"))return;routineItems=[];routineChecks={};routineRender();routineSave(true)};
["#routineAthlete","#routineCompetition","#routineDate","#routineCategory"].forEach(s=>$(s).addEventListener("input",()=>{routineRenderSummary();routineSave(true)}));
$("#routineSave").onclick=()=>{const missing=["#routineAthlete","#routineCompetition","#routineDate","#routineCategory"].filter(s=>!$(s).value.trim());if(missing.length){$("#routineSaved").textContent="Nie można zapisać: uzupełnij zawodniczkę, zawody, datę i klasę/kategorię.";$(missing[0]).focus();return;}routineSave(false)};
routineLoad();routineRender();
/* Local backup and restore */
function downloadLocalBackup(){
 const backup={schemaVersion:1,exportedAt:new Date().toISOString(),favorites:[...favorites],notes,routine:readLocal(ROUTINE_KEY,null)};
 const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),link=document.createElement("a");
 link.href=url;link.download="fig-wag-backup-"+new Date().toISOString().slice(0,10)+".json";
 document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
 $("#backupStatus").textContent="Kopia danych została przygotowana do zapisania.";
}
function validateLocalBackup(data){
 if(!data||typeof data!=="object"||Array.isArray(data)||data.schemaVersion!==1)return "Nieobsługiwany format kopii.";
 if(!Array.isArray(data.favorites)||data.favorites.some(x=>typeof x!=="string"||x.length>100))return "Nieprawidłowa lista ulubionych.";
 if(!data.notes||typeof data.notes!=="object"||Array.isArray(data.notes)||Object.entries(data.notes).some(([k,v])=>!k||k.length>100||typeof v!=="string"||v.length>10000))return "Nieprawidłowe notatki.";
 if(data.routine!==null&&data.routine!==undefined){
  const r=data.routine;
  if(!r||typeof r!=="object"||Array.isArray(r)||!Array.isArray(r.items)||r.items.length>300||r.items.some(x=>!x||typeof x.id!=="string"||x.id.length>100))return "Nieprawidłowy zapis układu.";
  if(r.checks!==undefined&&(!r.checks||typeof r.checks!=="object"||Array.isArray(r.checks)))return "Nieprawidłowe potwierdzenia CR.";
 }
 return "";
}
$("#backupExport").addEventListener("click",downloadLocalBackup);
$("#backupImport").addEventListener("change",async event=>{
 const file=event.target.files?.[0];if(!file)return;
 try{
  if(file.size>1048576)throw Error("Plik kopii jest zbyt duży (limit 1 MB).");
  const data=JSON.parse(await file.text()),error=validateLocalBackup(data);if(error)throw Error(error);
  if(!confirm("Import zastąpi lokalne ulubione, notatki i zapisany układ. Kontynuować?"))return;
  localStorage.setItem("figwag-favorites",JSON.stringify(data.favorites));
  localStorage.setItem("figwag-notes",JSON.stringify(data.notes));
  if(data.routine===null||data.routine===undefined)localStorage.removeItem(ROUTINE_KEY);else localStorage.setItem(ROUTINE_KEY,JSON.stringify(data.routine));
  $("#backupStatus").textContent="Kopia przywrócona. Odświeżam aplikację…";location.reload();
 }catch(error){$("#backupStatus").textContent="Nie udało się przywrócić kopii: "+(error.message||"błąd pliku");}
 finally{event.target.value="";}
});

