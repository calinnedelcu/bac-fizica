// Meniul cu cele două arii: zilele până la probă, seria comună, contul și semnele de carte.
// Aria A stă pe aceeași adresă, deci progresul ei se citește direct din browser. Aria C stă pe altă adresă:
// ce ai lucrat acolo se vede doar prin contul comun.

const PROBA = "2027-06-17"; // calendarul din OMEC 5.211/2026
const SESIUNE = "aria-a:cont"; // aceeași cheie ca în Aria A: intri o dată, ești intrat în amândouă
const PROGRES_A = "aria-a:progres:v1";
const COPIE = "bac-fizica:cont"; // ultimele date din cont, ca seria să apară imediat
const FILIERA = "aria-a:filiera";
const PANOU = "bac-fizica:panou"; // panoul era deschis când ai plecat spre Google: se redeschide la întoarcere
const ARIA_C = "https://bac-curent-continuu.vercel.app";

// Pașii din fiecare arie, după src/lib/nav.ts din cele două proiecte. „!” = nu se cere la tehnologic.
const FINAL = " la-bac capcane verifica";
const PASI_A = {
  miscarea: "viteza-si-acceleratia graficele-de-miscare caderea-si-aruncarea" + FINAL,
  "principiile-si-fortele": "principiile desenul-fortelor legea-lui-hooke corpuri-legate scripetele" + FINAL,
  "frecarea-si-planul-inclinat": "frecarea-la-alunecare planul-inclinat forta-oblica scripete-cu-frecare" + FINAL,
  "lucrul-mecanic-si-puterea": "lucrul-mecanic lucrul-greutatii-si-al-frecarii !lucrul-din-grafic puterea-si-randamentul" + FINAL,
  "energia-mecanica": "energia-cinetica energia-potentiala conservarea-energiei energia-cu-frecare" + FINAL,
  impulsul: "!impulsul-si-teorema-lui !conservarea-impulsului !la-bac !capcane !verifica",
};
const PASI_C = Object.fromEntries(
  ["curentul-electric", "legea-lui-ohm", "legile-lui-kirchhoff", "gruparea-rezistoarelor-si-generatoarelor", "aparate-si-scheme-speciale", "energia-si-puterea"].map((c) => [c, "inteleg bac capcane verifica"]),
);

const $ = (id) => document.getElementById(id);
const obiect = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const citeste = (cheie) => {
  try {
    return obiect(JSON.parse(localStorage.getItem(cheie)));
  } catch {
    return {};
  }
};
const areSesiune = () => {
  try {
    return Boolean(localStorage.getItem(SESIUNE));
  } catch {
    return false;
  }
};

/* ---------- zilele, după ora României ---------- */
const ziuaDeAzi = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const plus = (zi, n) => new Date(Date.parse(zi) + n * 864e5).toISOString().slice(0, 10);
const zile = (n) => (n === 1 ? "zi" : n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? "de zile" : "zile");
const pasi = (n) => (n === 1 ? "pas" : n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? "de pași" : "pași");

/** Aceeași regulă ca în Aria A și Aria C (src/lib/streak.ts): la 7 zile, o zi de rezervă; cel mult două. */
function serie(facute, azi) {
  const s = new Set([...facute].filter((z) => /^\d{4}-\d{2}-\d{2}$/.test(z) && z <= azi));
  const sarite = new Set();
  let acum = 0, record = 0, rezerve = 0;
  const inainte = () => {
    record = Math.max(record, ++acum);
    if (acum % 7 === 0 && rezerve < 2) rezerve++;
  };
  const prima = [...s].sort()[0];
  if (prima)
    for (let z = prima; z < azi; z = plus(z, 1)) {
      if (s.has(z)) inainte();
      else if (acum > 0 && rezerve > 0) {
        rezerve--;
        sarite.add(z);
      } else acum = 0;
    }
  if (s.has(azi)) inainte();
  return { acum, record, azi: s.has(azi), sarite };
}

function numara(harta, bifate, tehnologic) {
  let facuti = 0, total = 0;
  for (const [capitol, lista] of Object.entries(harta))
    for (const p of lista.split(" ")) {
      if (tehnologic && p[0] === "!") continue;
      total++;
      if (typeof obiect(obiect(bifate)[capitol])[p.replace("!", "")] === "number") facuti++;
    }
  return { facuti, total };
}
const uneste = (x, y) => {
  const out = { ...obiect(x) };
  for (const [c, p] of Object.entries(obiect(y))) out[c] = { ...obiect(out[c]), ...obiect(p) };
  return out;
};

/* ---------- ce se vede ---------- */
let cont = areSesiune() ? citeste(COPIE) : {}; // { nume, email, porecla, a: { steps, daily }, c: { steps, daily } }
let intrat = areSesiune();
let mesaj = "";

function deseneaza() {
  const azi = ziuaDeAzi();
  const ramase = Math.round((Date.parse(PROBA) - Date.parse(azi)) / 864e5);
  $("zile").textContent = ramase > 1 ? `${ramase} ${zile(ramase)} până la proba de fizică` : ramase === 1 ? "Proba e mâine. Succes!" : ramase === 0 ? "Proba e azi. Succes!" : "";

  const local = citeste(PROGRES_A), a = obiect(cont.a), c = obiect(cont.c);
  const zileA = new Set([...Object.keys(obiect(local.daily)), ...Object.keys(obiect(a.daily))]);
  const zileC = new Set(Object.keys(obiect(c.daily)));
  const s = serie([...zileA, ...zileC], azi);

  // sus, în dreapta
  const nume = intrat ? cont.nume || "" : "";
  const initiala = nume.trim().charAt(0).toUpperCase();
  $("sus").classList.toggle("aprins", s.azi);
  $("nr").textContent = s.acum;
  $("eu").hidden = !window.CONT;
  $("eu").classList.toggle("plin", Boolean(initiala));
  $("litera").textContent = initiala;
  $("sus").setAttribute("aria-label", `Seria ta: ${s.acum} ${zile(s.acum)} la rând.${intrat ? " Ești în cont." : ""} Deschide detaliile`);
  $("sus").hidden = false;

  // panoul
  $("panou").classList.toggle("aprins", s.azi);
  $("salut").textContent = nume;
  $("salut").hidden = !nume;
  $("mare").textContent = s.acum;
  $("unitate").textContent = `${zile(s.acum)} la rând`;
  $("record").textContent = s.record > 0 ? `Recordul tău: ${s.record} ${zile(s.record)}` : `Fă provocarea zilei la ${intrat ? "oricare arie" : "mecanică"} și becul se aprinde.`;
  const luni = plus(azi, -((new Date(Date.parse(azi)).getUTCDay() + 6) % 7));
  let rezerva = false;
  $("sapt").replaceChildren(
    ...["L", "Ma", "Mi", "J", "V", "S", "D"].map((n, i) => {
      const z = plus(luni, i), A = zileA.has(z), C = zileC.has(z), li = document.createElement("li");
      li.className = [A && "fa", C && "fc", z === azi && "azi", z > azi && "vine"].filter(Boolean).join(" ");
      li.innerHTML = `<i></i><span aria-hidden="true">${n}</span><span class="citit"></span>`;
      li.lastChild.textContent = `${["luni", "marți", "miercuri", "joi", "vineri", "sâmbătă", "duminică"][i]}: ${A && C ? "mecanică și curent" : A ? "mecanică" : C ? "curent" : z > azi ? "urmează" : z === azi ? "încă nu" : "nimic"}`;
      if (s.sarite.has(z)) rezerva = true;
      return li;
    }),
  );
  $("rezerva").hidden = !(rezerva && s.acum > 0);
  $("azi-a").classList.toggle("gata", zileA.has(azi));
  $("azi-c").classList.toggle("gata", zileC.has(azi));
  $("azi-c").hidden = !window.CONT; // fără conturi, zilele de la Aria C nu se pot vedea aici
  $("intrare").hidden = !window.CONT || intrat;
  $("setari").hidden = !intrat;
  $("adresa").textContent = cont.email ? `Ești intrat cu ${cont.email}` : "";
  // Aria C e pe altă adresă: „?intra” te trece acolo tot în cont.
  $("azi-c").href = ARIA_C + "/provocare" + (intrat ? "?intra" : "");
  document.querySelector(".carte.c").href = ARIA_C + (intrat ? "/azi?intra" : "/");
  $("mesaj").textContent = mesaj;
  $("mesaj").hidden = !mesaj;

  // semnele de carte
  let tehnologic = false;
  try {
    tehnologic = localStorage.getItem(FILIERA) === "tehnologic";
  } catch {}
  document.querySelector(`#filiera [value=${tehnologic ? "tehnologic" : "real"}]`).checked = true;
  semn("a", "Aria A: Mecanica", numara(PASI_A, uneste(local.steps, a.steps), tehnologic));
  semn("c", "Aria C: Curentul continuu", numara(PASI_C, c.steps));
}

function semn(k, titlu, { facuti, total }) {
  const p = $("semn-" + k);
  p.hidden = !facuti;
  p.firstChild.textContent = facuti;
  p.lastChild.textContent = `din ${total} ${pasi(total)}`;
  p.parentElement.setAttribute("aria-label", facuti ? `${titlu}. Ai făcut ${facuti} din ${total} ${pasi(total)}` : titlu);
}

/* ---------- contul ---------- */
let promis;
/** Biblioteca se descarcă doar dacă ești intrat sau apeși „Intră cu Google”. */
const client = () =>
  (promis ??= new Promise((da, nu) => {
    const s = document.createElement("script");
    s.src = "vendor/supabase.js?v=10";
    s.onload = () => da(window.supabase.createClient(window.CONT.url, window.CONT.cheie, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true, storageKey: SESIUNE } }));
    s.onerror = () => {
      promis = undefined;
      s.remove();
      nu(new Error("biblioteca"));
    };
    document.head.append(s);
  }));

let adus = 0;
async function aduContul() {
  if (!window.CONT) {
    intrat = false;
    return;
  }
  const q = new URLSearchParams(location.search);
  const intors = q.has("code");
  if (q.has("error")) {
    mesaj = "Nu ai intrat în cont. Mai încearcă o dată.";
    history.replaceState(null, "", location.pathname);
  }
  if (!intors && !areSesiune()) {
    uita();
    return;
  }
  adus = Date.now();
  try {
    const sb = await client();
    const { data, error: eroare } = await sb.auth.getSession();
    if (intors) history.replaceState(null, "", location.pathname);
    if (!data.session) {
      // Fără internet sesiunea rămâne salvată și se încearcă data viitoare; altfel chiar a expirat.
      if (areSesiune() && eroare) throw eroare;
      if (intors) mesaj = "Nu ai intrat în cont. Mai încearcă o dată.";
      uita();
      return;
    }
    const u = data.session.user, m = obiect(u.user_metadata);
    const nume = String(m.full_name || m.name || u.email || "Contul tău");
    const rand = (tabel) => sb.from(tabel).select("steps:data->steps,daily:data->daily").eq("user_id", u.id).maybeSingle();
    const [a, c, p] = await Promise.all([rand("aria_a_progress"), rand("progress"), sb.rpc("sprint_profile")]);
    if (a.error || c.error) throw a.error || c.error;
    intrat = true;
    mesaj = "";
    const zileDin = (r) => Object.fromEntries(Object.keys(obiect(r.data?.daily)).map((z) => [z, 1]));
    if (!p.error) aratoPorecla(p.data);
    cont = { nume, email: u.email, a: { steps: obiect(a.data?.steps), daily: zileDin(a) }, c: { steps: obiect(c.data?.steps), daily: zileDin(c) } };
    try {
      localStorage.setItem(COPIE, JSON.stringify(cont));
    } catch {}
  } catch {
    intrat = areSesiune();
    mesaj = intrat ? "Nu am putut citi contul acum. Verifică internetul." : "Nu ai intrat în cont. Mai încearcă o dată.";
  }
}
function uita() {
  intrat = false;
  cont = {};
  try {
    localStorage.removeItem(COPIE);
  } catch {}
}
/** Pune în formular porecla din cont, dar nu peste ce scrii chiar acum. */
let salvata = null;
function aratoPorecla(p) {
  const scrii = salvata !== null && ($("nume-ales").value.trim() !== salvata.nume || $("public").checked !== salvata.public);
  salvata = { nume: p?.nickname ?? "", public: p?.public ?? true };
  if (scrii) return;
  $("nume-ales").value = salvata.nume;
  $("public").checked = salvata.public;
  raspunde();
}
function raspunde(eroare = "") {
  $("raspuns").classList.toggle("rau", Boolean(eroare));
  $("raspuns").textContent = eroare || (!salvata?.nume ? "Numele din contul Google nu apare nicăieri public." : salvata.public ? `Apari ca „${salvata.nume}”, la mecanică și la curent.` : "Nu apari în clasamente. Recordurile le vezi doar tu.");
}
const improspateaza = () => aduContul().then(deseneaza);

async function intraCuGoogle(cuPanou) {
  $("google").disabled = true;
  mesaj = "";
  try {
    if (cuPanou) sessionStorage.setItem(PANOU, cuPanou);
    const sb = await client();
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
    if (error) throw error;
  } catch {
    mesaj = "Nu am putut deschide intrarea cu Google. Verifică internetul.";
    deseneaza();
  }
  $("google").disabled = false;
}
$("google").onclick = () => intraCuGoogle("panou");

// Ieșirea trece prin cele două arii: fiecare își salvează întâi progresul din browser în cont, apoi te întorci aici.
$("iesire").onclick = () => {
  try {
    sessionStorage.setItem("aria-a:iesi", "1");
  } catch {}
  uita();
  location.href = "/bac-mecanica/cont/";
};

/* ---------- setările ---------- */
const ERORI = {
  "porecla-lungime": "Porecla trebuie să aibă între 3 și 20 de caractere.",
  "porecla-caractere": "Folosește litere, cifre, spațiu, punct, _ sau -, și începe cu o literă sau o cifră.",
  "porecla-nepermisa": "Porecla asta nu e permisă. Alege alta.",
  "porecla-luata": "Porecla e deja luată. Alege alta.",
};
$("porecla").onsubmit = async (e) => {
  e.preventDefault();
  $("salveaza").disabled = true;
  try {
    const sb = await client();
    const { data, error } = await sb.rpc("sprint_set_profile", { p_nickname: $("nume-ales").value, p_public: $("public").checked });
    if (error) throw error;
    salvata = null;
    aratoPorecla(data);
  } catch (er) {
    raspunde(ERORI[er?.message] ?? "Nu am putut salva porecla. Verifică internetul.");
  }
  $("salveaza").disabled = false;
};
// Dacă ai deja poreclă, bifa se salvează pe loc.
$("public").onchange = () => salvata?.nume && $("porecla").requestSubmit();
$("filiera").onchange = (e) => {
  try {
    localStorage.setItem(FILIERA, e.target.value);
  } catch {}
  deseneaza();
};
const intreaba = (da) => {
  $("sigur").hidden = !da;
  $("sterge").parentElement.hidden = da;
  $(da ? "renunta" : "sterge").focus();
  if (da) $("sigur").scrollIntoView({ block: "nearest" });
};
$("sterge").onclick = () => intreaba(true);
$("renunta").onclick = () => intreaba(false);
$("da-sterge").onclick = async () => {
  $("da-sterge").disabled = true;
  try {
    const sb = await client();
    const { error } = await sb.rpc("delete_my_account");
    if (error) throw error;
    for (const k of [PROGRES_A, SESIUNE, COPIE, "aria-a:zile-sora"]) localStorage.removeItem(k);
    // Aria C își golește singură browserul: e pe altă adresă.
    location.href = ARIA_C + "/cont?iesi=sters";
  } catch {
    $("da-sterge").disabled = false;
    mesaj = "Nu am putut șterge contul. Verifică internetul și mai încearcă o dată.";
    deseneaza();
  }
};

/* ---------- panoul ---------- */
const panou = $("panou");
function deschide() {
  deseneaza();
  if (!panou.open) panou.showModal();
}
$("sus").onclick = deschide;
panou.onclick = (e) => {
  if (e.target === panou || e.target.closest(".inchide")) panou.close();
};

/* ---------- instalarea ca aplicație ---------- */
// Butonul apare doar când browserul chiar poate instala (Chrome, Edge) și dispare după aceea. Aplicația cuprinde meniul
// și Aria A (aceeași adresă); Aria C se deschide tot în ea, cu bara de adresă a browserului sus.
let invitatie = null;
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  invitatie = e;
  $("instaleaza").hidden = false;
});
addEventListener("appinstalled", () => ($("instaleaza").hidden = true));
$("instaleaza").onclick = async () => {
  $("instaleaza").hidden = true; // invitația merge o singură dată; dacă renunți, Chrome trimite alta mai târziu
  await invitatie?.prompt();
  invitatie = null;
};

deseneaza();
// Din Aria A și Aria C, cercul cu inițiala vine cu „?cont”: panoul se deschide la setări. „?intra”: ești în cont la
// Aria C; dacă aici nu ești încă, intri singur, cu același Google.
{
  const u = new URL(location.href), vreaCont = u.searchParams.has("cont"), vreaSaIntre = u.searchParams.has("intra");
  let redeschide = null; // „panou” sau „setari”
  try {
    if (u.searchParams.has("code")) redeschide = sessionStorage.getItem(PANOU);
    if (!vreaSaIntre) sessionStorage.removeItem(PANOU);
  } catch {}
  if (vreaCont || vreaSaIntre) {
    u.searchParams.delete("cont");
    u.searchParams.delete("intra");
    history.replaceState(null, "", u.pathname + u.search);
  }
  if (vreaSaIntre && window.CONT && !areSesiune()) intraCuGoogle(vreaCont ? "setari" : "");
  else {
    if (vreaCont || redeschide) {
      $("setari").open = vreaCont || redeschide === "setari";
      deschide();
    }
    improspateaza();
  }
}
// Când te întorci pe pagină (și cu „înapoi”), seria și semnele de carte se refac.
addEventListener("pageshow", (e) => e.persisted && improspateaza());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (Date.now() - adus > 30000) improspateaza();
  else deseneaza();
});
addEventListener("storage", deseneaza);
