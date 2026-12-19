import fs from "node:fs";
import path from "node:path";

const fail = (message) => { console.error("DATA VALIDATION FAILED:", message); process.exitCode = 1; };
const app = fs.readFileSync("app.js", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
const filesMatch = app.match(/const FILES=(\[[\s\S]*?\]);/);
const assetsMatch = sw.match(/const ASSETS=(\[[\s\S]*?\]);/);
if (!filesMatch || !assetsMatch) {
  fail("Nie znaleziono list FILES lub ASSETS.");
  process.exit();
}
const files = JSON.parse(filesMatch[1]);
const assets = JSON.parse(assetsMatch[1]).filter(x => x.endsWith(".json")).map(x => x.replace(/^\.\//, "")).filter(x => x !== "data/visuals.json");
const sorted = a => [...a].sort();
if (JSON.stringify(sorted(files)) !== JSON.stringify(sorted(assets))) fail("app.js FILES i sw.js ASSETS nie zawierają tych samych plików JSON.");
const visualPath = "data/visuals.json";
let visualData = { schemaVersion: 3, elements: {}, references: {} };
if (!fs.existsSync(visualPath)) fail("Brak rejestru wizualizacji: " + visualPath);
else {
  try {
    visualData = JSON.parse(fs.readFileSync(visualPath, "utf8"));
    if (visualData.schemaVersion !== 3 || !visualData.elements || typeof visualData.elements !== "object" || Array.isArray(visualData.elements)) fail("Nieprawidłowa struktura data/visuals.json.");
    if (visualData.references !== undefined && (!visualData.references || typeof visualData.references !== "object" || Array.isArray(visualData.references))) fail("Nieprawidłowa struktura references w data/visuals.json.");
    for (const [id, ref] of Object.entries(visualData.references || {})) {
      if (!/^(VT|UB|BB|FX)-[A-Z0-9.]+$/.test(id) || !ref || ref.provider !== "youtube" || !/^[A-Za-z0-9_-]{11}$/.test(ref.videoId || "") || ref.url !== "https://www.youtube.com/watch?v=" + ref.videoId || typeof ref.title !== "string" || !ref.title.trim() || typeof ref.note !== "string" || !ref.note.trim()) fail("Nieprawidłowe źródło zewnętrznego nagrania: " + id);
    }
    for (const [id, media] of Object.entries(visualData.elements || {})) {
      if (!/^(VT|UB|BB|FX)-[A-Z0-9.]+$/.test(id)) fail("Nieprawidłowy identyfikator elementu wizualizacji: " + id);
      if (!media || !["image", "video"].includes(media.type) || typeof media.alt !== "string" || !media.alt.trim() || typeof media.src !== "string" || !/^\\.\\/media\\/visuals\\/[a-zA-Z0-9._-]+\\.(gif|webp|mp4|webm)$/i.test(media.src) || !media.verification || media.verification.status !== "verified" || !Number.isInteger(media.verification.sourcePage) || !/^\\d{4}-\\d{2}-\\d{2}$/.test(media.verification.checkedAt || "") || !Number.isFinite(Date.parse((media.verification.checkedAt || "") + "T00:00:00Z")) || new Date((media.verification.checkedAt || "") + "T00:00:00Z").toISOString().slice(0, 10) !== media.verification.checkedAt || typeof media.verification.notes !== "string" || !media.verification.notes.trim() || !Array.isArray(media.phases) || media.phases.length < 3 || media.phases.length > 8 || media.phases.some(p => !p || typeof p.label !== "string" || !p.label.trim() || typeof p.description !== "string" || !p.description.trim() || (p.startSeconds !== undefined && (typeof p.startSeconds !== "number" || !Number.isFinite(p.startSeconds) || p.startSeconds < 0)))) fail("Nieprawidłowy wpis wizualizacji lub brak danych weryfikacji FIG: " + id);
      else if (!fs.existsSync(media.src.replace(/^\\.\\//, ""))) fail("Brak pliku wizualizacji: " + media.src);
    }
  } catch (error) { fail("Niepoprawny rejestr wizualizacji: " + error.message); }
}
const ids = new Set();
const sourcePages = new Map();
const catalogNumbers = new Set();
const counts = { VT: 0, UB: 0, BB: 0, FX: 0 };
let total = 0;
for (const file of files) {
  const fullPath = path.resolve(file);
  if (!fs.existsSync(fullPath)) { fail("Brak pliku: " + file); continue; }
  let data;
  try { data = JSON.parse(fs.readFileSync(fullPath, "utf8")); }
  catch (error) { fail("Niepoprawny JSON " + file + ": " + error.message); continue; }
  if (!Array.isArray(data.elements) || !data.apparatus) { fail("Nieprawidłowa struktura katalogu: " + file); continue; }
  for (const item of data.elements) {
    total++;
    const apparatus = item.apparatus || data.apparatus;
    if (!counts.hasOwnProperty(apparatus)) fail(file + ": nieznany przyrząd " + apparatus);
    else counts[apparatus]++;
    if (!item.id || !item.catalogNumber || !item.name) fail(file + ": rekord bez id, numeru katalogowego lub nazwy.");
    if (!item.namePl || typeof item.namePl !== "string") fail((item.id || file) + ": brak polskiego objaśnienia.");
    const group = item.difficultyGroup;
    const simpleGroup = typeof group === "string" && /^[A-J]$/.test(group);
    const combinedGroup = typeof group === "string" && /^[A-J](?:[/][A-J])+$/.test(group);
    const conditionalGroup = typeof group === "string" && /conditional/i.test(group);
    // Vault records use numeric difficulty values, not letter groups.
    if (apparatus !== "VT" && !simpleGroup && !combinedGroup && !conditionalGroup) fail((item.id || file) + ": nieprawidłowa grupa trudności.");
    if (simpleGroup && item.difficultyValue !== null && item.difficultyValue !== undefined && Math.round(item.difficultyValue * 10) !== group.charCodeAt(0) - 64) fail(item.id + ": grupa i wartość trudności są niespójne.");
    if (conditionalGroup && item.difficultyValue !== null && item.difficultyValue !== undefined) fail(item.id + ": grupa warunkowa nie może mieć stałej wartości liczbowej.");
    if (combinedGroup && typeof item.difficultyValue === "number") {
      const allowedValues = group.split("/").map(letter => (letter.charCodeAt(0) - 64) / 10);
      const matchesAllowedGroup = allowedValues.some(value => Math.abs(item.difficultyValue - value) < 1e-9);
      if (!matchesAllowedGroup) fail(item.id + ": wartość trudności nie odpowiada żadnej literze grupy " + group + ".");
    }
    if (ids.has(item.id)) fail("Powtórzone id: " + item.id);
    ids.add(item.id);
    if (item.source && Number.isInteger(item.source.page)) sourcePages.set(item.id, item.source.page);
    const key = apparatus + ":" + item.catalogNumber;
    if (catalogNumbers.has(key)) fail("Powtórzony numer katalogowy: " + key);
    catalogNumbers.add(key);
    if (item.status !== "verified") fail(item.id + ": rekord nie ma statusu verified.");
    if (!item.source || !Number.isInteger(item.source.page) || item.source.page < 1 || !/^https:\/\//.test(item.source.url || "")) fail(item.id + ": niekompletne źródło (wymagane source.page i https source.url).");
    if (item.difficultyValue !== null && item.difficultyValue !== undefined && (typeof item.difficultyValue !== "number" || !Number.isFinite(item.difficultyValue))) fail(item.id + ": nieprawidłowa wartość trudności.");
  }
}
const visualData = JSON.parse(fs.readFileSync("data/visuals.json", "utf8"));
for (const [id, media] of Object.entries(visualData.elements || {})) {
  if (!ids.has(id)) fail("Wizualizacja przypisana do nieistniejącego elementu katalogu: " + id);
  else if (media?.verification?.sourcePage !== sourcePages.get(id)) fail("Strona źródłowa animacji nie zgadza się ze stroną FIG przypisaną do elementu: " + id);
  for (const id of Object.keys(visualData.references || {})) if (!ids.has(id)) fail("Nagranie referencyjne przypisane do nieistniejącego elementu katalogu: " + id);
const checkedAt = media?.verification?.checkedAt;
  if (typeof checkedAt === "string" && (!/^\d{4}-\d{2}-\d{2}$/.test(checkedAt) || !Number.isFinite(Date.parse(checkedAt + "T00:00:00Z")) || new Date(checkedAt + "T00:00:00Z").toISOString().slice(0, 10) !== checkedAt)) fail("Nieprawidłowa data weryfikacji animacji: " + id);
}

if (process.exitCode) process.exit(process.exitCode);
console.log("FIG WAG data validation passed");
console.log(JSON.stringify({ total, counts, files: files.length, uniqueIds: ids.size, uniqueCatalogNumbers: catalogNumbers.size }, null, 2));
