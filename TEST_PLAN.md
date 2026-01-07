# PLAN DE TESTS - Epitech School App

## Module 1: Admissions (Amélioré)

### Test 1.1: Analytics Dashboard
1. Ouvrir http://localhost:5173
2. Se connecter (admin@epitech.ci / demo123)
3. Aller dans "Admissions"
4. Cliquer sur le bouton violet "Analytics Dashboard" dans la sidebar
5. ✅ Vérifier l'affichage des 4 sections:
   - Taux de conversion par étape
   - Temps moyen par étape  
   - Performance par source
   - Prédictions sur 30 jours

### Test 1.2: Deadlines configurables
1. Dans Admissions > Cliquer "Templates de processus"
2. Éditer un processus existant
3. Pour chaque étape, vérifier la section "Deadline"
4. ✅ Configurer: valeur (48), unité (heures), type (soft)
5. Sauvegarder
6. Rouvrir pour vérifier la persistance

---

## Module 2: Projets Étudiants (Nouveau)

### Test 2.1: Liste des projets
1. Menu > Pédagogie > Projets Étudiants
2. ✅ Vérifier 4 projets affichés
3. Tester filtres (promotion, type, statut)
4. Vérifier search bar

### Test 2.2: Créer un projet
1. Cliquer "Créer un projet"
2. Remplir formulaire:
   - Nom: "Test Project"
   - Type: Équipe
   - Promotion: Tek1 2024-2025
   - Technologies: React, Node.js
   - Dates: 01/01/2025 - 30/06/2025
3. Assigner 2-3 étudiants
4. Ajouter 2 jalons
5. ✅ Sauvegarder et vérifier dans la liste

### Test 2.3: Vue détail projet
1. Cliquer "Voir" sur un projet
2. Parcourir les 4 onglets
3. Onglet Jalons: cocher un jalon comme complété
4. Onglet Évaluations: ajouter une évaluation
5. ✅ Vérifier calcul moyenne

### Test 2.4: Intégration profil étudiant
1. Menu > Étudiants
2. Cliquer sur un étudiant (ex: Konan Amani)
3. Onglet "Projets"
4. ✅ Vérifier liste des projets de l'étudiant

---

## Module 3: Achievements & Badges (Nouveau)

### Test 3.1: Leaderboard
1. Menu > Carrière > Achievements & Badges
2. Onglet "Leaderboard"
3. ✅ Vérifier classement par XP
4. Tester filtre par promotion

### Test 3.2: Enregistrer un achievement
1. Formulaire en haut de page
2. Sélectionner étudiant
3. Choisir badge: "Vainqueur Hackathon"
4. Type: HACKATHON
5. Titre: "Hackathon Orange 2025"
6. Description: "1ère place"
7. Date: aujourd'hui
8. ✅ Soumettre et vérifier dans leaderboard

### Test 3.3: Catalogue badges
1. Onglet "Catalogue Badges"
2. ✅ Vérifier 15 badges avec raretés
3. Vérifier compteur "X étudiants ont débloqué"

---

## Module 4: RH Enseignants (Nouveau)

### Test 4.1: Liste enseignants
1. Menu > Pédagogie > Enseignants / RH
2. ✅ Vérifier 8 enseignants
3. Tester basculement vue grille/tableau
4. Tester filtres (contrat, disponibilité)

### Test 4.2: Détail enseignant
1. Cliquer sur un enseignant
2. Parcourir les 6 onglets:
   - Informations générales
   - Spécialités
   - Interventions
   - Rémunération
   - Évaluations
   - Documents
3. ✅ Vérifier calcul heures × taux horaire

### Test 4.3: Créer enseignant
1. Bouton "Ajouter un enseignant"
2. Remplir formulaire
3. Ajouter 3-4 spécialités
4. Type contrat: Vacation
5. Taux horaire: 20000 FCFA
6. ✅ Sauvegarder et vérifier

---

## Tests de Non-régression

### NR1: Modules existants
- [ ] Dashboard fonctionne toujours
- [ ] Étudiants fonctionnent toujours
- [ ] Promotions fonctionnent toujours
- [ ] Notes/Présences fonctionnent

### NR2: Navigation
- [ ] Tous les menus sont cliquables
- [ ] Pas d'erreur 404
- [ ] Breadcrumbs corrects

### NR3: Performance
- [ ] Pas de lag notable
- [ ] HMR fonctionne
- [ ] Pas d'erreurs console

---

## Bugs connus

1. ⚠️ Affichage deadlines dans vue candidat: **À implémenter**
2. ⚠️ Relances automatiques: **Pas d'exécution auto (besoin scheduler)**
3. ⚠️ Onglet Achievements dans profil étudiant: **À implémenter**

---

**Date de création:** 05/01/2026  
**Version testée:** Tous modules multi-agents
