# Format CSV Import Paiements

## Vue d'ensemble

Le module Finance supporte deux types d'import CSV:

1. **Import Soldes** - Pour importer l'état actuel des paiements (total payé, reste à payer)
2. **Import Transactions** - Pour importer l'historique détaillé des versements

---

## 1. Format Import Soldes (`payment-balances.csv`)

Format simplifié pour importer les soldes actuels des étudiants.

### Colonnes requises

| Colonne | Description | Exemple |
|---------|-------------|---------|
| `studentName` | Nom complet de l'étudiant | CODO Soraya |
| `program` | Programme (bachelor, msc, premsc, coding) | bachelor |
| `promotion` | Code ou nom de la promotion | PROMO 2025 |
| `academicYear` | Année académique | 2024-2025 |
| `scholarshipStatus` | Statut bourse | non_boursier, boursier_100, boursier_75, boursier_50, alternant |
| `totalDue` | Montant total dû (en FCFA) | 2650000 |
| `totalPaid` | Montant total payé | 2650000 |
| `balance` | Reste à payer (peut être négatif si trop-perçu) | 0 |

### Colonnes optionnelles

| Colonne | Description | Exemple |
|---------|-------------|---------|
| `studentEmail` | Email pour matching automatique | soraya.codo@epitech.eu |
| `studentMatricule` | Matricule étudiant | EPT-2025-001 |
| `scholarshipProvider` | Organisme de bourse | Sèmè City, Epitech Bénin |
| `pcOption` | Option PC portable | Modèle 1, Modèle 2, NON |
| `notes` | Commentaires | Soldé |

### Exemple

```csv
studentName,program,promotion,academicYear,scholarshipStatus,totalDue,totalPaid,balance,notes
"CODO Soraya",bachelor,PROMO 2025,2024-2025,non_boursier,2650000,2700000,-50000,Soldé
"MOUNIROU Fawaze",bachelor,PROMO 2025,2024-2025,non_boursier,2650000,2650000,0,
"AGBO Yoann",bachelor,PROMO 2026,2024-2025,boursier_100,0,0,0,Boursier Sèmè City
```

---

## 2. Format Import Transactions (`payment-transactions.csv`)

Format détaillé pour importer l'historique des versements.

### Colonnes requises

| Colonne | Description | Exemple |
|---------|-------------|---------|
| `studentName` | Nom complet de l'étudiant | CODO Soraya |
| `program` | Programme | bachelor |
| `promotion` | Promotion | PROMO 2025 |
| `paymentDate` | Date du versement (YYYY-MM-DD) | 2024-09-15 |
| `amount` | Montant du versement | 1350000 |
| `paymentMethod` | Mode de paiement | virement, especes, cheque, mobile |

### Colonnes optionnelles

| Colonne | Description | Exemple |
|---------|-------------|---------|
| `paymentNumber` | Numéro de versement (1-10) | 1 |
| `reference` | Référence de paiement | VIR-2024-0123 |
| `academicYear` | Année académique | 2024-2025 |
| `notes` | Commentaires | Frais inscription |

### Exemple

```csv
studentName,program,promotion,paymentDate,amount,paymentMethod,paymentNumber,reference,notes
"CODO Soraya",bachelor,PROMO 2025,2024-09-15,1350000,virement,1,VIR-2024-0123,Versement 1
"CODO Soraya",bachelor,PROMO 2025,2024-12-20,1350000,virement,2,VIR-2024-0456,Versement 2
"MOUNIROU Fawaze",bachelor,PROMO 2025,2024-09-10,325000,especes,1,,Acompte
```

---

## 3. Mapping des statuts de bourse

| Valeur fichier Excel | Valeur CSV |
|---------------------|------------|
| Non Boursier / Non boursier | non_boursier |
| Boursier Sèmè City 100% | boursier_100 |
| Boursier Sèmè City 75% | boursier_75 |
| Boursier Sèmè City 50% | boursier_50 |
| Boursier Epitech Bénin 100% | boursier_100 |
| Boursier Epitech Bénin 75% | boursier_75 |
| Boursier Epitech Bénin 50% | boursier_50 |
| Boursier 50% | boursier_50 |
| Alternant | alternant |
| Financé par XXX | sponsored |
| Abandon | abandoned |
| Inscrit | non_boursier |

---

## 4. Mapping des programmes

| Fichier source | Valeur CSV |
|----------------|------------|
| Etat de paiement des frais de Coding Academy.xlsx | coding |
| Etat de paiement des frais de scolarité de Bachelor.xlsx | bachelor |
| Etat de paiement des frais de scolarité de MSC.xlsx | msc |
| Etat de paiement des frais de scolarité de PRE MSC.xlsx | premsc |

---

## 5. Règles de matching étudiant

L'import essaie de matcher les étudiants dans cet ordre:

1. **Par matricule** (si fourni) - Match exact
2. **Par email** (si fourni) - Match exact
3. **Par nom complet + promotion** - Recherche fuzzy sur le nom

### Normalisation des noms

- Conversion en majuscules
- Suppression des accents
- Suppression des espaces multiples
- Gestion des formats "NOM Prénom" et "Prénom NOM"

---

## 6. Workflow d'import recommandé

### Import initial (historique complet)

1. Convertir les fichiers Excel en CSV avec le script `convert-payments-excel.js`
2. Vérifier le fichier CSV généré
3. Importer via l'interface Finance > Import

### Import régulier (nouveaux paiements)

1. Service compta exporte les nouveaux paiements au format transactions
2. Upload dans l'interface Finance > Import
3. Validation et réconciliation automatique

---

## 7. Gestion des erreurs

L'import génère un rapport avec:

- **Lignes importées** - Succès
- **Lignes ignorées** - Doublons détectés
- **Lignes en erreur** - Étudiant non trouvé, format invalide
- **Suggestions** - Matchs proches pour les étudiants non trouvés
