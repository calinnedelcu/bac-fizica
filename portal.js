// Zilele rămase până la proba de fizică din BAC 2027, după ora României (calendarul din OMEC 5.211/2026).
const azi = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
const zile = Math.round((Date.parse("2027-06-17") - Date.parse(azi)) / 864e5);
const text = zile > 1 ? `${zile} ${zile % 100 >= 20 || zile % 100 === 0 ? "de zile" : "zile"} până la proba de fizică` : zile === 1 ? "Proba e mâine. Succes!" : zile === 0 ? "Proba e azi. Succes!" : "";
document.getElementById("zile").textContent = text;
