'use strict';
// Kleiderschrank, Verbindungstest: Google-Anmeldung und Fotos aus Drive anzeigen, auf Handy und Laptop.
// Fotos werden von Hand in den Drive-Ordner gelegt. Die App kann nichts hinzufügen, ändern oder löschen (drive.readonly).
// drive.file reicht dafür nicht: Damit wären von Hand hochgeladene Dateien unsichtbar.

// Dieselbe öffentliche Client-ID wie FitTrack: gleiche Adresse (lebrongoku-prog.github.io).
// Darum NIE google.accounts.oauth2.revoke aufrufen, das würde auch FitTrack trennen.
const CLIENT_ID = '153846550864-8pb6bdh4tgg74kqndo5aim9hod3h0vpn.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const ORDNER = 'Kleiderschrank';
const API = 'https://www.googleapis.com/drive/v3/files';

const $ = (id) => document.getElementById(id);
let client = null, zugang = null, gueltigBis = 0, bildUrls = [], ladeNr = 0;

const melde = (t) => { $('meldung').textContent = t; };

// ── Anmeldung ──────────────────────────────────────────────
// Der Zugang gilt höchstens eine Stunde. sessionStorage: überlebt Neuladen, nicht das Schliessen.
function zeigeStand() {
  const da = !!zugang && Date.now() < gueltigBis;
  $('konto').textContent = da
    ? 'Angemeldet bis ' + new Date(gueltigBis).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })
    : 'Nicht angemeldet';
  $('anmelden').hidden = da;
  $('bereich').hidden = !da;
  return da;
}
function abgelaufen() {
  zugang = null; gueltigBis = 0;
  sessionStorage.removeItem('ks_zugang');
  zeigeStand();
}
function warteAufGoogle(versuche = 0) {
  if (window.google?.accounts?.oauth2) {
    client = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: SCOPE, include_granted_scopes: false,
      callback: (r) => {
        if (r.error) return melde('Google hat den Zugriff verweigert (' + r.error + ').');
        if (!google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) return melde('Bitte neu anmelden und den Drive-Zugriff erlauben.');
        zugang = r.access_token;
        gueltigBis = Date.now() + (Number(r.expires_in || 3600) - 60) * 1000;
        sessionStorage.setItem('ks_zugang', JSON.stringify({ zugang, gueltigBis }));
        zeigeStand(); laden();
      },
      error_callback: (e) => melde(e.type === 'popup_closed' ? 'Anmeldung abgebrochen.'
        : e.type === 'popup_failed_to_open' ? 'Das Google-Fenster wurde blockiert. Bitte Pop-ups erlauben.'
        : 'Anmeldung nicht möglich (' + e.type + ').'),
    });
    $('anmelden').disabled = false;
  } else if (versuche < 100) setTimeout(() => warteAufGoogle(versuche + 1), 100);
  else melde('Google ist nicht erreichbar. Bitte Verbindung prüfen und die Seite neu laden.');
}

// ── Drive ──────────────────────────────────────────────────
async function drive(url, opt = {}) {
  if (!zugang || Date.now() >= gueltigBis) { abgelaufen(); throw new Error('Die Anmeldung ist abgelaufen. Bitte neu anmelden.'); }
  let r;
  try {
    r = await fetch(url, { ...opt, headers: { ...opt.headers, Authorization: 'Bearer ' + zugang }, signal: AbortSignal.timeout(60000) });
  } catch { throw new Error('Google Drive ist nicht erreichbar.'); }
  if (r.status === 401) { abgelaufen(); throw new Error('Die Anmeldung ist abgelaufen. Bitte neu anmelden.'); }
  if (!r.ok) throw new Error('Google Drive meldet Fehler ' + r.status + '.');
  return r;
}
async function suche(q, felder) {
  const alle = []; let seite = '';
  do {
    const p = new URLSearchParams({ q, fields: 'nextPageToken,files(' + felder + ')', orderBy: 'name', pageSize: '100' });
    if (seite) p.set('pageToken', seite);
    const d = await (await drive(API + '?' + p)).json();
    alle.push(...(d.files || [])); seite = d.nextPageToken;
  } while (seite);
  return alle;
}

// ── Fotos ──────────────────────────────────────────────────
async function laden() {
  const nr = ++ladeNr;
  try {
    melde('Fotos werden geladen …');
    const ordner = await suche(`name='${ORDNER}' and mimeType='application/vnd.google-apps.folder' and 'me' in owners and trashed=false`, 'id');
    const dateien = ordner.length ? await suche(`(${ordner.map((o) => `'${o.id}' in parents`).join(' or ')}) and mimeType contains 'image/' and trashed=false`, 'id,name,createdTime') : [];
    if (nr !== ladeNr) return;
    bildUrls.forEach(URL.revokeObjectURL); bildUrls = [];
    $('leer').hidden = dateien.length > 0;
    $('fotos').replaceChildren(...dateien.map((d) => karte(d, nr)));
    if (!ordner.length) return melde('In deinem Drive gibt es noch keinen Ordner «' + ORDNER + '».');
    melde(dateien.length === 1 ? '1 Foto in deinem Drive.' : dateien.length + ' Fotos in deinem Drive.');
  } catch (e) { if (nr === ladeNr) melde(e.message); }
}
function karte(d, nr) {
  const li = document.createElement('li'), platz = document.createElement('div'), text = document.createElement('div');
  const name = document.createElement('strong'), info = document.createElement('span');
  platz.className = 'platz'; text.className = 'text';
  name.textContent = d.name;
  info.textContent = 'Hochgeladen ' + new Date(d.createdTime).toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' });
  text.append(name, info); li.append(platz, text);
  drive(API + '/' + d.id + '?alt=media').then((r) => r.blob()).then((b) => {
    if (nr !== ladeNr) return;
    const img = document.createElement('img'), url = URL.createObjectURL(b);
    bildUrls.push(url); img.alt = d.name;
    img.onload = () => platz.replaceWith(img);
    img.onerror = () => { platz.textContent = 'Dieses Bildformat kann der Browser nicht anzeigen.'; };
    img.src = url;
  }).catch((e) => { platz.textContent = 'Bild nicht geladen'; melde(e.message); });
  return li;
}

// ── Start ──────────────────────────────────────────────────
$('anmelden').onclick = () => { melde(''); client.requestAccessToken({ prompt: '' }); };
$('laden').onclick = laden;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && zugang && !zeigeStand()) { abgelaufen(); melde('Die Anmeldung ist abgelaufen. Bitte neu anmelden.'); }
});
try { ({ zugang, gueltigBis } = JSON.parse(sessionStorage.getItem('ks_zugang')) || { zugang: null, gueltigBis: 0 }); } catch { /* kein Zugang */ }
if (zeigeStand()) laden();
warteAufGoogle();
