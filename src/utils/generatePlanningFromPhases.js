// Fonction pour générer les événements de planning à partir des phases des modules
export const generatePlanningFromPhases = (promotion, modules, pedagogicalTeam, rooms) => {
  const generatedEvents = [];
  let eventCounter = Date.now();

  // Filtrer les modules de cette promotion et les trier par moduleOrder
  const promotionModules = modules
    .filter(m => m.promotions?.includes(promotion.id) || m.cursusId === promotion.cursusId)
    .sort((a, b) => {
      const orderA = a.moduleOrder ?? 999;
      const orderB = b.moduleOrder ?? 999;
      return orderA - orderB;
    });

  // Date de démarrage : utiliser la date de début de la promotion
  let currentDate = new Date(promotion.startDate);

  promotionModules.forEach(module => {
    if (!module.phases || module.phases.length === 0) return;

    // Récupérer les pédagogos assignés à ce module
    const modulePedagos = pedagogicalTeam.filter(p =>
      module.pedagogos?.includes(p.id)
    );

    module.phases.forEach((phase, phaseIndex) => {
      const { recurrence, recurrencePattern, hours } = phase;

      // Si la phase a une startDate explicite, l'utiliser, sinon utiliser currentDate
      let startDate;
      if (phase.startDate) {
        // Date explicite fournie (import JSON ou configuration manuelle)
        startDate = new Date(phase.startDate);
        // Mettre à jour currentDate pour ne pas perturber les phases suivantes sans date
        currentDate = new Date(startDate);
      } else {
        // Calcul automatique : utiliser la date courante (fin de la phase précédente + 1 jour)
        startDate = new Date(currentDate);
      }

      // Déterminer le nombre d'occurrences et les dates
      let occurrences = [];
      const baseDate = new Date(startDate);

      if (recurrence === 'once') {
        // Une seule occurrence
        occurrences.push(new Date(startDate));
      } else if (recurrence === 'daily') {
        // Récurrence quotidienne
        const numOccurrences = recurrencePattern?.occurrences || 1;
        const weekdays = recurrencePattern?.weekdays || [1, 2, 3, 4, 5]; // Par défaut lun-ven

        let currentDate = new Date(baseDate);
        let count = 0;

        while (count < numOccurrences) {
          const dayOfWeek = currentDate.getDay() === 0 ? 7 : currentDate.getDay(); // Convert Sunday from 0 to 7

          if (weekdays.includes(dayOfWeek)) {
            occurrences.push(new Date(currentDate));
            count++;
          }

          currentDate.setDate(currentDate.getDate() + 1);
        }
      } else if (recurrence === 'weekly') {
        // Récurrence hebdomadaire
        const numOccurrences = recurrencePattern?.occurrences || 1;
        const weekdays = recurrencePattern?.weekdays || [1]; // Par défaut lundi

        for (let i = 0; i < numOccurrences; i++) {
          const eventDate = new Date(baseDate);
          eventDate.setDate(eventDate.getDate() + (i * 7)); // Ajouter i semaines
          occurrences.push(eventDate);
        }
      } else if (recurrence === 'biweekly') {
        // Récurrence bi-hebdomadaire
        const numOccurrences = recurrencePattern?.occurrences || 1;

        for (let i = 0; i < numOccurrences; i++) {
          const eventDate = new Date(baseDate);
          eventDate.setDate(eventDate.getDate() + (i * 14)); // Ajouter i * 2 semaines
          occurrences.push(eventDate);
        }
      } else if (recurrence === 'monthly') {
        // Récurrence mensuelle
        const numOccurrences = recurrencePattern?.occurrences || 1;

        for (let i = 0; i < numOccurrences; i++) {
          const eventDate = new Date(baseDate);
          eventDate.setMonth(eventDate.getMonth() + i);
          occurrences.push(eventDate);
        }
      }

      // Créer un événement pour chaque occurrence
      occurrences.forEach((eventDate, idx) => {
        const dateStr = eventDate.toISOString().split('T')[0];

        // Déterminer les horaires (par défaut 09:00 - calcul basé sur hours)
        const startTime = '09:00';
        const endHour = 9 + Math.floor(hours);
        const endMinutes = Math.round((hours % 1) * 60);
        const endTime = `${String(endHour).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;

        // Sélectionner une salle (priorité au grand amphi pour cours/kickoff, autres salles pour TP)
        let roomId = null;
        if (phase.type === 'course' || phase.type === 'kickoff') {
          roomId = rooms.find(r => r.capacity >= 30)?.id || rooms[0]?.id;
        } else if (phase.type === 'defense') {
          roomId = rooms.find(r => r.capacity < 30)?.id || rooms[1]?.id;
        } else {
          roomId = rooms[0]?.id;
        }

        generatedEvents.push({
          id: `EVENT-${eventCounter++}`,
          title: `${phase.name}${occurrences.length > 1 ? ` (${idx + 1}/${occurrences.length})` : ''}`,
          type: phase.type,
          moduleId: module.id,
          moduleCode: module.code,
          promotionId: promotion.id,
          date: dateStr,
          startTime: startTime,
          endTime: endTime,
          duration: hours,
          roomId: phase.isPeriod ? null : roomId, // Pas de salle pour les périodes
          pedagogoIds: modulePedagos.map(p => p.id),
          instructor: modulePedagos.length > 0
            ? modulePedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ')
            : module.instructor || '',
          deliveryMode: phase.isPeriod ? 'online' : 'onsite',
          description: phase.description,
          status: 'confirmed',
          workMode: phase.workMode,
          defenseSlotDuration: phase.defenseSlotDuration || 0,
          isPeriod: phase.isPeriod || false, // Marquer comme période
        });
      });

      // Avancer currentDate pour la prochaine phase
      // Prendre la dernière occurrence et ajouter 1 jour (pour commencer le lendemain)
      if (occurrences.length > 0) {
        const lastOccurrence = occurrences[occurrences.length - 1];
        currentDate = new Date(lastOccurrence);
        currentDate.setDate(currentDate.getDate() + 1);

        // Skip weekends pour démarrer la prochaine phase un jour ouvré
        while (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
          currentDate.setDate(currentDate.getDate() + 1);
        }
      }
    });
  });

  return generatedEvents;
};
