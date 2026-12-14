// Reject stale snapshots instead of silently overwriting a newer browser save.
export function updateLocalSave(storage, key, expected, next) {
  if (storage.getItem(key) !== expected) return false;
  if (next === null) storage.removeItem(key);
  else storage.setItem(key, next);
  return true;
}
