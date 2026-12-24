// Portalul nu salvează nimic. Citește din browser progresul de la Aria A (aceeași adresă de bază), ca să știe unde ai rămas.
const A = "https://calinnedelcu.github.io/bac-mecanica", C = "https://bac-curent-continuu.vercel.app";
const $ = (id) => document.getElementById(id);

/* ---------- zile până la probă ---------- */
const azi = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
const zile = Math.round((Date.parse("2027-06-17") - Date.parse(azi)) / 864e5);
if (zile > 1) $("zile").textContent = `Mai sunt ${zile} ${zile % 100 >= 20 || zile % 100 === 0 ? "de zile" : "zile"} până la proba de fizică, joi, 17 iunie 2027.`;
else if (zile === 1) $("zile").textContent = "Proba de fizică e mâine. Succes!";
else if (zile === 0) $("zile").textContent = "Proba de fizică e azi. Succes!";

/* ---------- unde ai rămas la Aria A ---------- */
try {
  const p = JSON.parse(localStorage.getItem("aria-a:progres:v1") || "null") || {};
  if (p.last && typeof p.last.label === "string" && /^\/(?!\/)/.test(p.last.href)) {
    $("continua-a").href = A + p.last.href.replace(/\/?$/, "/");
    $("continua-a").textContent = "Continuă lecția";
    $("ramas-a").textContent = "Ai rămas la: " + p.last.label;
  }
  const sim = Array.isArray(p.sims) && p.sims[p.sims.length - 1];
  if (sim && sim.max === 45 && sim.score >= 0 && sim.score <= 45) {
    $("pa").value = sim.score;
    $("din-sim").textContent = "Punctele de la aria A sunt din ultima ta simulare. Le poți schimba.";
  }
} catch {}

/* ---------- nota ---------- */
function nota() {
  const v = ["pa", "pc"].map((id) => {
    const el = $(id), n = Number(el.value), bun = el.value !== "" && Number.isInteger(n) && n >= 0 && n <= 45;
    el.setAttribute("aria-invalid", String(el.value !== "" && !bun));
    return bun ? n : null;
  });
  const gresit = ["pa", "pc"].some((id) => $(id).getAttribute("aria-invalid") === "true");
  const [a, c] = v.map((n) => n ?? 0), total = 10 + a + c;
  $("nota").textContent = gresit || v.every((n) => n === null) ? "–" : (total / 10).toLocaleString("ro-RO", { minimumFractionDigits: total % 10 ? 1 : 0 });
  $("calcul").textContent = gresit ? "Scrie numere întregi de la 0 la 45." : v.every((n) => n === null) ? "Scrie punctele de la cele două arii." : `${a} + ${c} + 10 din oficiu = ${total} de puncte`.replace(/ (\d) de puncte$/, " $1 puncte").replace(/ (1\d) de puncte$/, " $1 puncte");
  if (!gresit && v.some((n) => n === null) && !v.every((n) => n === null)) $("calcul").textContent += `, deocamdată fără aria ${v[0] === null ? "A" : "C"}`;
  $("ba").style.width = (gresit ? 0 : a) + "%";
  $("bc").style.width = (gresit ? 0 : c) + "%";
}
$("pa").oninput = $("pc").oninput = nota;
nota();

/* ---------- căutarea în ambele arii ---------- */
const simplu = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const surse = { a: { baza: A, date: null }, c: { baza: C, date: null } };
// Pe GitHub Pages adresele se termină cu „/”.
const adresa = (s, href) => s.baza + (s.baza === A ? href.replace(/^([^?#]*[^/?#])(?=[?#]|$)/, "$1/") : href);
let cerut = false;
function incarca() {
  if (cerut) return;
  cerut = true;
  for (const s of Object.values(surse)) {
    s.eroare = false;
    fetch(s.baza + "/cauta.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => (s.date = d.filter((x) => typeof x.title === "string" && /^\/(?!\/)/.test(x.href)).map((x) => ({ ...x, t: simplu(x.title), tot: simplu(`${x.title} ${x.sub || ""}`) }))))
      .catch(() => { s.eroare = true; cerut = false; })
      .finally(arata);
  }
}
function gaseste(date, q) {
  const cuvinte = simplu(q).split(/\s+/).filter(Boolean);
  return date
    .filter((x) => cuvinte.every((w) => x.tot.includes(w)))
    .map((x) => ({ x, p: (x.t.startsWith(cuvinte[0]) ? 0 : 2) + (cuvinte.every((w) => x.t.includes(w)) ? 0 : 4) + (x.kind === "Capitol" || x.kind === "Lecție" || x.kind === "Pagină" ? 0 : 1) }))
    .sort((m, n) => m.p - n.p)
    .slice(0, 6)
    .map((r) => r.x);
}
function arata() {
  const q = $("q").value.trim();
  $("rezultate").hidden = q.length < 2;
  if (q.length < 2) return void ($("anunt").textContent = "");
  const nr = [];
  for (const [k, s] of Object.entries(surse)) {
    const loc = $("rez-" + k);
    loc.replaceChildren();
    const spune = (t) => { const p = document.createElement("p"); p.className = "mic"; p.textContent = t; loc.append(p); };
    if (!s.date) { spune(s.eroare ? "Căutarea nu merge acum. Încearcă din nou." : "Se încarcă…"); continue; }
    const r = gaseste(s.date, q);
    nr.push(r.length);
    if (!r.length) spune("Nimic aici.");
    for (const x of r) {
      const a = document.createElement("a"), b = document.createElement("b"), d = document.createElement("span");
      a.href = adresa(s, x.href);
      b.textContent = x.title;
      d.textContent = [x.kind, x.sub].filter(Boolean).join(" · ");
      a.append(b, d);
      loc.append(a);
    }
  }
  if (nr.length === 2) $("anunt").textContent = `Rezultate: ${nr[0]} la aria A, ${nr[1]} la aria C.`;
}
$("q").onfocus = incarca;
$("q").oninput = () => { incarca(); arata(); };
$("cauta").onsubmit = (e) => { e.preventDefault(); document.querySelector("#rezultate:not([hidden]) a")?.focus(); };
