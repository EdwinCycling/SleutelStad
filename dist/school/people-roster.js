const collator = new Intl.Collator('nl', { sensitivity: 'base', numeric: true });
const searchable = text => String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('nl');

export function listPeople(people, {kind='student', term='', group='', role='', sort='az'}={}) {
  const tokens = searchable(term).trim().split(/\s+/).filter(Boolean);
  return people.filter(person => {
    const groups = person.groupIds ?? [];
    const name = searchable(person.name);
    const matchesKind = kind === 'student' ? person.role === 'student' : ['teacher','lead'].includes(person.role);
    return matchesKind && tokens.every(token => name.includes(token))
      && (!group || (group === ':none' ? groups.length === 0 : groups.includes(group)))
      && (kind === 'student' || !role || role === person.role);
  }).sort((a,b) => (sort === 'za' ? -1 : 1) * collator.compare(a.name,b.name) || collator.compare(a.id,b.id));
}
