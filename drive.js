// Google-Anmeldung und Drive. Fotos: nur lesen (drive.readonly). Eigene Datendatei: lesen und schreiben (drive.file).
// drive.file gilt nur für Dateien, die die App selbst angelegt hat. An den Fotos kann sie nichts ändern.
// Dieselbe öffentliche Client-ID wie FitTrack: darum NIE google.accounts.oauth2.revoke aufrufen, das würde auch FitTrack trennen.
const CLIENT_ID = '153846550864-8pb6bdh4tgg74kqndo5aim9hod3h0vpn.apps.googleusercontent.com';
const SCOPES = ['https://www.googleapis.com/auth/drive.readonly', 'https://www.googleapis.com/auth/drive.file'];
const ORDNER = 'Kleiderschrank', DATEI = 'kleiderschrank-daten.json', API = 'https://www.googleapis.com/drive/v3/files', HOCH = 'https://www.googleapis.com/upload/drive/v3/files';
const SPEICHER = 'ks_zugang_v3';
let client = null, zugang = null, bis = 0, warten = null;
try { ({ zugang, bis } = JSON.parse(localStorage.getItem(SPEICHER)) || { zugang: null, bis: 0 }); } catch { /* kein Zugang */ }

export const verbunden = () => !!zugang && Date.now() < bis;
export function vergessen() { zugang = null; bis = 0; try { localStorage.removeItem(SPEICHER); } catch { /* egal */ } }
export const googleBereit = new Promise((ok, nein) => {
  const los = (n) => {
    if (!window.google?.accounts?.oauth2) return n > 150 ? nein(new Error('Google ist nicht erreichbar.')) : setTimeout(() => los(n + 1), 100);
    client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: SCOPES.join(' '), include_granted_scopes: false,
      callback: (r) => {
        const w = warten; warten = null;
        if (r.error) return w?.nein(new Error('Google hat den Zugriff verweigert.'));
        if (!google.accounts.oauth2.hasGrantedAllScopes(r, ...SCOPES)) return w?.nein(new Error('Bitte beide Häkchen bei Google setzen.'));
        zugang = r.access_token; bis = Date.now() + (Number(r.expires_in || 3600) - 60) * 1000;
        try { localStorage.setItem(SPEICHER, JSON.stringify({ zugang, bis })); } catch { /* gilt dann nur bis zum Schliessen */ }
        w?.ok();
      },
      error_callback: (e) => { const w = warten; warten = null; w?.nein(new Error(e.type === 'popup_closed' ? 'Anmeldung abgebrochen.' : e.type === 'popup_failed_to_open' ? 'Bitte Pop-ups für diese Seite erlauben.' : 'Anmeldung nicht möglich.')); },
    }); ok();
  }; los(0);
});
googleBereit.catch(() => {});
// Muss direkt aus einem Tipp heraus aufgerufen werden, sonst blockiert iOS das Google-Fenster.
export function anmelden() {
  if (!client) return Promise.reject(new Error('Google ist noch nicht bereit. Bitte nochmals tippen.'));
  warten?.nein(new Error('Anmeldung neu gestartet.'));
  return new Promise((ok, nein) => {
    const w = { ok: () => { clearTimeout(u); ok(); }, nein: (e) => { clearTimeout(u); nein(e); } }, u = setTimeout(() => { if (warten === w) warten = null; nein(new Error('Google hat nicht geantwortet.')); }, 120000);
    warten = w; client.requestAccessToken({ prompt: '' });
  });
}

async function anfrage(url, opt = {}) {
  if (!verbunden()) { vergessen(); throw new Error('Bitte neu mit Google verbinden.'); }
  let r; try { r = await fetch(url, { ...opt, headers: { ...opt.headers, Authorization: 'Bearer ' + zugang }, signal: AbortSignal.timeout(60000) }); } catch { throw new Error('Google Drive ist nicht erreichbar.'); }
  if (r.status === 401) { vergessen(); throw new Error('Bitte neu mit Google verbinden.'); }
  if (!r.ok) throw Object.assign(new Error('Google Drive meldet Fehler ' + r.status + '.'), { status: r.status });
  return r;
}
async function suche(q, felder, ordnung = 'name') {
  const l = []; let seite = '';
  do { const p = new URLSearchParams({ q, fields: `nextPageToken,files(${felder})`, orderBy: ordnung, pageSize: '200' }); if (seite) p.set('pageToken', seite); const d = await (await anfrage(API + '?' + p)).json(); l.push(...(d.files || [])); seite = d.nextPageToken; } while (seite);
  return l;
}
// Alle Fotos im Ordner «Kleiderschrank», auch in Unterordnern. null = Ordner fehlt.
export async function fotoListe() {
  let ebene = await suche(`name='${ORDNER}' and mimeType='application/vnd.google-apps.folder' and 'me' in owners and trashed=false`, 'id'); if (!ebene.length) return null;
  const fotos = new Map(), gesehen = new Set();
  while (ebene.length) {
    const neu = []; for (const o of ebene) gesehen.add(o.id);
    for (let i = 0; i < ebene.length; i += 20) for (const f of await suche(`(${ebene.slice(i, i + 20).map((o) => `'${o.id}' in parents`).join(' or ')}) and (mimeType contains 'image/' or mimeType='application/vnd.google-apps.folder') and trashed=false`, 'id,name,mimeType,createdTime,modifiedTime,md5Checksum'))
      if (f.mimeType.startsWith('image/')) fotos.set(f.id, { id: f.id, name: f.name, erstellt: f.createdTime, stand: f.md5Checksum || f.modifiedTime }); else if (!gesehen.has(f.id)) neu.push(f);
    ebene = neu;
  }
  return [...fotos.values()];
}
export const fotoLaden = async (id) => (await anfrage(`${API}/${id}?alt=media`)).blob();

// Datendatei im Hauptordner von Drive. Gibt es sie doppelt, zählt die älteste, die anderen werden mitgelesen.
export async function datenLesen() {
  const l = await suche(`name='${DATEI}' and 'me' in owners and trashed=false`, 'id', 'createdTime'), inhalt = [];
  for (const f of l) { const t = await (await anfrage(`${API}/${f.id}?alt=media`)).text(); let d; try { d = JSON.parse(t); } catch { throw new Error('Die Datei ' + DATEI + ' in Drive ist beschädigt.'); } if (d?.app !== 'kleiderschrank') throw new Error('Die Datei ' + DATEI + ' in Drive ist beschädigt.'); inhalt.push(d); }
  return { ids: l.map((f) => f.id), inhalt };
}
export async function datenSchreiben(ids, daten) {
  const text = JSON.stringify(daten);
  for (const id of ids) { try { await anfrage(`${HOCH}/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: text }); return; } catch (e) { if (e.status !== 403 && e.status !== 404) throw e; } }
  const g = 'ks' + Date.now(); await anfrage(`${HOCH}?uploadType=multipart&fields=id`, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${g}` }, body: `--${g}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: DATEI, mimeType: 'application/json' })}\r\n--${g}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${g}--` });
}
