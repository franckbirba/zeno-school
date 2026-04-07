import { useMemo, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';

// Module-level guard: once a fetch is initiated, never re-fetch in this session
const fetched = new Set();

/**
 * Shared hook that merges pedagogicalTeam + teachers + contacts into a single
 * deduplicated list of intervenants/staff for assignment purposes.
 *
 * Returns: Array<{ id, firstName, lastName, tag }>
 */
export function useAllIntervenants() {
  const {
    contacts, fetchContacts,
    pedagogicalTeam, fetchPedagogicalTeam,
    teachers, fetchTeachers,
  } = useApiStore();

  useEffect(() => {
    if (!fetched.has('contacts') && contacts.length === 0) {
      fetched.add('contacts');
      fetchContacts().catch(() => {});
    }
    if (!fetched.has('pedagogicalTeam') && pedagogicalTeam.length === 0) {
      fetched.add('pedagogicalTeam');
      fetchPedagogicalTeam().catch(() => {});
    }
    if (!fetched.has('teachers') && teachers.length === 0) {
      fetched.add('teachers');
      fetchTeachers().catch(() => {});
    }
  }, []);

  return useMemo(() => {
    // Normalize paginated responses to arrays
    const safeArray = (v) => Array.isArray(v) ? v : (v?.data && Array.isArray(v.data) ? v.data : []);
    const _pedagogicalTeam = safeArray(pedagogicalTeam);
    const _teachers = safeArray(teachers);
    const _contacts = safeArray(contacts);

    const map = new Map();
    for (const p of _pedagogicalTeam) {
      const pid = p._id || p.id;
      map.set(pid, { id: pid, firstName: p.firstName, lastName: p.lastName, tag: p.role || 'Equipe' });
    }
    for (const t of _teachers) {
      const tid = t._id || t.id;
      if (!map.has(tid)) {
        const contractLabel = { vacation: 'Vacataire', cdi: 'CDI', cdd: 'CDD', freelance: 'Freelance' };
        map.set(tid, { id: tid, firstName: t.firstName, lastName: t.lastName, tag: contractLabel[t.contractType] || 'Intervenant' });
      }
    }
    for (const c of _contacts) {
      const cid = c._id || c.id;
      if (!map.has(cid)) {
        const tag = c.type === 'partner' ? (c.company || 'Partenaire') : c.type === 'staff' ? 'Staff' : c.type || 'Contact';
        map.set(cid, { id: cid, firstName: c.firstName, lastName: c.lastName, tag });
      }
    }
    return Array.from(map.values());
  }, [pedagogicalTeam, teachers, contacts]);
}
