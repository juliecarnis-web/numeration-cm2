// Coffre de l'espace enseignant : déchiffrement dans le navigateur (AES-GCM 256, clé dérivée du mot de passe par PBKDF2-SHA256).
// Les fichiers chiffrés sont produits par `npm run chiffrer` (tools/chiffrer.mjs) à partir du dossier prive/, jamais publié.
// Sans le mot de passe, public/prof/*.bin est illisible : le dépôt GitHub peut rester public.

const SESSION = 'cm2-numeration-prof';
let KEY = null;
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64s = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };

/** Fichiers chiffrés : sur le site, public/prof/ ; dans l'aperçu en un seul fichier, globalThis.__PROF. */
async function bin(name) {
  const inl = globalThis.__PROF?.[name];
  if (inl) return b64(inl);
  if (globalThis.__PROF && !inl) throw new Error('absent-apercu');
  const r = await fetch(`prof/${name}`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(r.status === 404 ? 'absent' : `http-${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
}
async function meta() {
  const inl = globalThis.__PROF?.['cle.json'];
  if (inl) return JSON.parse(inl);
  const r = await fetch('prof/cle.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('absent');
  return r.json();
}
const open = async (key, data) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.subarray(0, 12) }, key, data.subarray(12)));

export const unlocked = () => !!KEY;
const stores = () => { const out = []; try { out.push(sessionStorage); } catch { /* rien */ } try { out.push(localStorage); } catch { /* rien */ } return out; };
export function lock() { KEY = null; for (const st of stores()) { try { st.removeItem(SESSION); } catch { /* rien */ } } }

async function derive(password, m) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(m.salt), iterations: m.iter }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
}
const works = async (key, m) => { try { await open(key, b64(m.check)); return true; } catch { return false; } };

/** Essaie le mot de passe (et, s'il échoue, le même sans espace au début ou à la fin). Renvoie true s'il est bon.
 *  remember = true : la clé reste sur cet ordinateur (localStorage) ; sinon elle est oubliée à la fermeture de l'onglet.
 *  Lève 'absent' si le coffre n'a pas encore été créé. */
export async function unlock(password, remember = false) {
  const m = await meta();
  const tries = [...new Set([password, password.trim()])].filter(Boolean);
  for (const pw of tries) {
    const key = await derive(pw, m);
    if (!(await works(key, m))) continue;
    KEY = key;
    const raw = b64s(new Uint8Array(await crypto.subtle.exportKey('raw', key)));
    lock(); KEY = key;
    try { (remember ? localStorage : sessionStorage).setItem(SESSION, raw); } catch { /* navigation privée : on redemandera */ }
    return true;
  }
  return false;
}
/** Reprend la clé gardée (onglet, ou cet ordinateur si « rester connectée »). Une clé périmée (nouveau mot de passe) est effacée. */
export async function resume() {
  if (KEY) return true;
  for (const st of stores()) {
    let raw = null;
    try { raw = st.getItem(SESSION); } catch { /* rien */ }
    if (!raw) continue;
    try {
      const key = await crypto.subtle.importKey('raw', b64(raw), 'AES-GCM', false, ['decrypt']);
      if (await works(key, await meta())) { KEY = key; return true; }
    } catch { /* clé illisible */ }
    try { st.removeItem(SESSION); } catch { /* rien */ }
  }
  return false;
}
export const remembered = () => { try { return !!localStorage.getItem(SESSION); } catch { return false; } };
export async function readJson(name) { return JSON.parse(new TextDecoder().decode(await open(KEY, await bin(name)))); }
export async function readBlob(name, type) { return new Blob([await open(KEY, await bin(name))], { type }); }
