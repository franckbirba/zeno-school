import { useMemo, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';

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
    if (contacts.length === 0) fetchContacts().catch(() => {});
    if (pedagogicalTeam.length === 0) fetchPedagogicalTeam();
    if (teachers.length === 0) fetchTeachers();
  }, []);

  return useMemo(() => {
    const map = new Map();
    for (const p of pedagogicalTeam) {
      const pid = p._id || p.id;
      map.set(pid, { id: pid, firstName: p.firstName, lastName: p.lastName, tag: p.role || 'Equipe' });
    }
    for (const t of teachers) {
      const tid = t._id || t.id;
      if (!map.has(tid)) {
        const contractLabel = { vacation: 'Vacataire', cdi: 'CDI', cdd: 'CDD', freelance: 'Freelance' };
        map.set(tid, { id: tid, firstName: t.firstName, lastName: t.lastName, tag: contractLabel[t.contractType] || 'Intervenant' });
      }
    }
    for (const c of contacts) {
      const cid = c._id || c.id;
      if (!map.has(cid)) {
        const tag = c.type === 'partner' ? (c.company || 'Partenaire') : c.type === 'staff' ? 'Staff' : c.type || 'Contact';
        map.set(cid, { id: cid, firstName: c.firstName, lastName: c.lastName, tag });
      }
    }
    return Array.from(map.values());
  }, [pedagogicalTeam, teachers, contacts]);
}
