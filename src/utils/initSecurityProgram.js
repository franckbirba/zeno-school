// Initialisation du programme Sécurité Numérique dans le store
import { securityProgramData } from '../data/securityProgramData';
import { useAppStore } from '../store/appStore';

export const initSecurityProgram = (store) => {
  console.log('🔐 Initialisation du programme Sécurité Numérique...');

  // Utiliser la fonction de mise à jour qui préserve les autres propriétés de l'état
  useAppStore.setState((state) => ({
    // 1. Ajouter le cursus
    cursus: [...state.cursus, securityProgramData.cursus],

    // 2. Ajouter les pédagogos
    pedagogicalTeam: [...state.pedagogicalTeam, ...securityProgramData.pedagogos],

    // 3. Ajouter les salles (sans écraser les salles existantes)
    rooms: [
      ...state.rooms.filter(r => !['ROOM-SN-A1', 'ROOM-SN-B1', 'ROOM-SN-B2'].includes(r.id)),
      ...securityProgramData.rooms
    ],

    // 4. Ajouter la promotion
    promotions: [...state.promotions, securityProgramData.promotion],

    // 5. Ajouter les étudiants (avec leurs IDs existants)
    students: [...state.students, ...securityProgramData.students],

    // 6. Ajouter les modules
    modules: [...state.modules, ...securityProgramData.modules],

    // 7. Ajouter les événements de planning manuels
    planningEvents: [...state.planningEvents, ...securityProgramData.planningEvents],
  }));

  console.log('✅ Initialisation du programme Sécurité Numérique terminée!');
  console.log('📊 Résumé:');
  console.log('  - Cursus: 1');
  console.log('  - Promotions: 1');
  console.log('  - Pédagogos: ' + securityProgramData.pedagogos.length);
  console.log('  - Salles: ' + securityProgramData.rooms.length);
  console.log('  - Étudiants: ' + securityProgramData.students.length);
  console.log('  - Modules: ' + securityProgramData.modules.length);
  console.log('  - Événements planning: ' + securityProgramData.planningEvents.length);
  console.log('⚠️  Pensez à lancer la planification depuis la page Promotions');
};
