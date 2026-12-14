/** Local-only, session-selected fictional test profiles. No real authentication. */
export const ACTIVE_PROFILE_KEY = 'sleutelstad:local-test-profile:v1:active';
export const PROFILE_PREFIX = 'sleutelstad:local-test-profile:v1:';
export const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);
export function isLocalTestHost(hostname = globalThis.location?.hostname || '') {
  return LOCAL_HOSTS.has(String(hostname).toLowerCase().replace(/^\[|\]$/g, ''));
}
export function normalizeTestName(name) {
  const label = String(name ?? '').normalize('NFKC').trim().replace(/\s+/gu, ' ');
  if (!label || [...label].length > 24 || !/^[\p{L}\p{N}_ -]+$/u.test(label)) return null;
  return { label, normalized: label.toLocaleLowerCase('nl-NL') };
}
export function stableProfileId(name) {
  const item = normalizeTestName(name);
  if (!item) return null;
  const bytes = new TextEncoder().encode(item.normalized);
  return `p-${[...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('')}`;
}
const makeAdapter = (base, current, prefix) => ({
  getItem(key) { if (!current()) return null; return base.getItem(current().id === 'legacy' ? key : `${prefix}${current().id}:${encodeURIComponent(key)}`); },
  setItem(key, value) { if (!current()) throw new Error('Kies eerst een lokale testspeler.'); return base.setItem(current().id === 'legacy' ? key : `${prefix}${current().id}:${encodeURIComponent(key)}`, value); },
  removeItem(key) { if (!current()) return; return base.removeItem(current().id === 'legacy' ? key : `${prefix}${current().id}:${encodeURIComponent(key)}`); },
  keyFor(key) { return !current() ? null : current().id === 'legacy' ? key : `${prefix}${current().id}:${encodeURIComponent(key)}`; }
});
export function createLocalTestProfiles({hostname=globalThis.location?.hostname||'',local=globalThis.localStorage,session=globalThis.sessionStorage}={}) {
  const enabled=isLocalTestHost(hostname); let current=null;
  const read=()=>{if(!enabled)return null;try{const s=JSON.parse(session.getItem(ACTIVE_PROFILE_KEY)||'null');if(s?.id==='legacy'&&s.name==='Oude lokale voortgang')return s;if(s?.id===stableProfileId(s?.name))return s;}catch{}return null;};
  current=read();
  const storage=enabled?makeAdapter(local,()=>current,PROFILE_PREFIX):local;
  const scopedSession=enabled?makeAdapter(session,()=>current,`${PROFILE_PREFIX}tab:`):session;
  const selectName=name=>{const item=normalizeTestName(name);if(!item)return false;current={id:stableProfileId(item.label),name:item.label};session.setItem(ACTIVE_PROFILE_KEY,JSON.stringify(current));return true;};
  const selectLegacy=()=>{current={id:'legacy',name:'Oude lokale voortgang'};session.setItem(ACTIVE_PROFILE_KEY,JSON.stringify(current));};
  const clear=()=>{current=null;session.removeItem(ACTIVE_PROFILE_KEY);};
  const hasLegacyData=()=>{for(let i=0;i<local.length;i++){const k=local.key(i)||'';if(k==='sleutelstad:steenwerf:v1'||k==='sleutelstad:mijn-stad:active-time:v1'||k.startsWith('sleutelstad:mijn-stad:route:v1:')||k.startsWith('sleutelstad:kromme-erf:'))return true;}return false;};
  return {enabled,storage,sessionStorage:scopedSession,selectName,selectLegacy,clear,hasLegacyData,keyFor:key=>storage.keyFor?.(key)??key,get current(){return current;}};
}
export function restoreProfileWallet(profiles,{key,restore,grant,hostname=globalThis.location?.hostname||''}={}) {
  let wallet;try{wallet=restore(JSON.parse(profiles.storage.getItem(key)||'null'));}catch{wallet=restore(null);}
  if(profiles.enabled&&profiles.current&&profiles.current.id!=='legacy'&&grant(wallet,hostname))try{profiles.storage.setItem(key,JSON.stringify(wallet));}catch{wallet=restore(null);}
  return wallet;
}
