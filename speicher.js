// Ablage auf dem Gerät (IndexedDB): Fotos und Vorschaubilder, damit die App sofort und auch ohne Anmeldung startet.
// Stores: fotos = Beschreibung und kleines Bild, pixel = freigestelltes Foto, bilder = Vorschau am Avatar.
let db = null; const ersatz = { fotos: new Map(), pixel: new Map(), bilder: new Map() };
export async function speicherOeffnen() {
  try {
    db = await new Promise((ok, nein) => {
      const r = indexedDB.open('kleiderschrank', 1);
      r.onupgradeneeded = () => { for (const n of Object.keys(ersatz)) r.result.createObjectStore(n); };
      r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); r.onblocked = () => nein(new Error('blockiert'));
    });
  } catch (e) { console.warn('Kein Gerätespeicher:', e); }
}
const tun = (store, art, f) => new Promise((ok, nein) => { const t = db.transaction(store, art), r = f(t.objectStore(store)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => nein(t.error); });
export const hole = async (s, k) => db ? tun(s, 'readonly', (o) => o.get(k)) : ersatz[s].get(k);
export const alle = async (s) => db ? tun(s, 'readonly', (o) => o.getAll()) : [...ersatz[s].values()];
export const schluessel = async (s) => db ? tun(s, 'readonly', (o) => o.getAllKeys()) : [...ersatz[s].keys()];
export const loesche = async (s, k) => db ? tun(s, 'readwrite', (o) => o.delete(k)) : ersatz[s].delete(k);
// Voller Speicher darf die App nicht anhalten: dann wird das Bild beim nächsten Mal neu geladen.
export async function lege(s, k, v) { if (!db) { ersatz[s].set(k, v); return; } try { await tun(s, 'readwrite', (o) => o.put(v, k)); } catch (e) { console.warn('Nicht abgelegt:', e); } }
