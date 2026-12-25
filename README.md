# BAC Fizică

Meniul comun pentru [Aria A: mecanică](https://calinnedelcu.github.io/bac-mecanica/) și [Aria C: curent continuu](https://bac-curent-continuu.vercel.app). Adresa: https://calinnedelcu.github.io/bac-fizica/

Pagină statică, fără pas de construire: `index.html`, `stil.css`, `portal.js` (zilele până la probă, seria comună, contul, semnele de carte), `config.js` (adresa și cheia publică Supabase; `null` = fără conturi). `vendor/supabase.js` e biblioteca Supabase (licență MIT), descărcată doar dacă ești în cont sau vrei să intri. Fonturile Fraunces și IBM Plex Sans au licența SIL Open Font License.

Contul celor două arii se vede și se schimbă doar aici: porecla, filiera, ieșirea și ștergerea. `?cont` deschide panoul la setări; `?intra` te trece în cont dacă vii din Aria C, unde ești deja intrat.

Se instalează ca aplicație din Chrome (`manifest.webmanifest`, iconițele din `pwa/`). `scope` e `/`, ca Aria A să se deschidă în aceeași fereastră; Aria C e pe altă adresă și apare cu bara browserului sus.
