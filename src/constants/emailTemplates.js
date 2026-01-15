export const EMAIL_TEMPLATES = [
  {
    id: 'welcome_preregistration',
    name: 'Bienvenue - Préinscription',
    subject: 'Bienvenue à Epitech Africa - Prochaines étapes',
    body: `Bonjour {firstName},

Nous sommes ravis de recevoir votre préinscription à Epitech Africa pour le programme {program}.

📋 Prochaines étapes :
1. Compléter les tests d'admission (lien envoyé séparément)
2. Passer un entretien avec notre équipe pédagogique
3. Finaliser votre dossier administratif

Notre équipe vous accompagne tout au long de ce processus. N'hésitez pas à nous contacter si vous avez des questions.

À bientôt,
L'équipe Epitech Africa
📧 admissions@epitech.africa
📞 +225 XX XX XX XX XX`,
  },
  {
    id: 'test_invitation',
    name: 'Invitation aux tests',
    subject: "Vos tests d'admission Epitech Africa",
    body: `Bonjour {firstName},

Merci pour votre candidature au programme {program} !

🎯 Il est temps de passer aux tests d'admission. Vous trouverez ci-dessous le lien pour accéder aux tests :

🔗 Lien d'accès : [À insérer dans le système]

📅 Date limite : {testDeadline}

Les tests comprennent :
• Test de logique (45 min)
• Test technique (60 min)
• Questionnaire de motivation (15 min)

💡 Conseils :
- Prévoyez 2 heures sans interruption
- Utilisez un ordinateur (pas de mobile)
- Assurez-vous d'une bonne connexion internet

Bonne chance !
L'équipe Epitech Africa`,
  },
  {
    id: 'test_reminder',
    name: 'Relance - Tests en attente',
    subject: "Rappel : Vos tests d'admission vous attendent",
    body: `Bonjour {firstName},

Nous avons remarqué que vous n'avez pas encore complété vos tests d'admission pour le programme {program}.

⏰ Date limite : {testDeadline}

Nous comprenons que vous puissiez être occupé(e). Si vous rencontrez des difficultés ou si vous avez besoin d'informations complémentaires, n'hésitez pas à nous contacter.

🔗 Lien d'accès aux tests : [À insérer]

Nous restons à votre disposition.

Cordialement,
L'équipe Epitech Africa`,
  },
  {
    id: 'test_success',
    name: 'Félicitations - Tests réussis',
    subject: '🎉 Félicitations ! Tests réussis',
    body: `Bonjour {firstName},

Excellente nouvelle ! Vous avez réussi les tests d'admission avec un score de {testScore}% 🎉

📊 Résultats :
• Test de logique : Validé ✓
• Test technique : Validé ✓
• Questionnaire motivation : Validé ✓

🎯 Prochaine étape :
Nous souhaitons vous rencontrer pour un entretien individuel. Êtes-vous disponible cette semaine ?

Merci de répondre à cet email avec vos disponibilités.

Bravo et à très bientôt !
L'équipe Epitech Africa`,
  },
  {
    id: 'interview_invitation',
    name: 'Invitation entretien',
    subject: "Invitation à votre entretien d'admission",
    body: `Bonjour {firstName},

Suite à vos excellents résultats aux tests, nous avons le plaisir de vous inviter à un entretien d'admission.

📅 Date : {interviewDate}
🕐 Heure : {interviewTime}
📍 Lieu : {interviewLocation}
⏱️ Durée : 45 minutes

🎯 Au programme :
• Présentation de votre parcours
• Discussion sur vos motivations
• Présentation du programme et du campus
• Questions / Réponses

💼 À préparer :
- CV à jour
- Relevés de notes
- Portfolio (si applicable)

Merci de confirmer votre présence en répondant à cet email.

À bientôt !
L'équipe Epitech Africa`,
  },
  {
    id: 'interview_reminder',
    name: 'Rappel entretien',
    subject: 'Rappel : Votre entretien demain',
    body: `Bonjour {firstName},

Nous vous rappelons votre entretien d'admission prévu demain :

📅 Date : {interviewDate}
🕐 Heure : {interviewTime}
📍 Lieu : {interviewLocation}

💡 Rappel des documents à apporter :
✓ Pièce d'identité
✓ CV
✓ Relevés de notes
✓ Portfolio (si applicable)

Nous avons hâte de vous rencontrer !

À demain,
L'équipe Epitech Africa`,
  },
  {
    id: 'admission_accepted',
    name: 'Admission acceptée',
    subject: '🎓 Félicitations ! Vous êtes admis(e) à Epitech Africa',
    body: `Bonjour {firstName},

C'est avec un immense plaisir que nous vous annonçons votre admission au programme {program} d'Epitech Africa ! 🎉

Vous avez démontré les qualités et le potentiel que nous recherchons. Nous sommes impatients de vous accueillir parmi nos étudiants.

📋 Prochaines étapes :
1. Signature du contrat d'étude (document ci-joint)
2. Règlement des frais d'inscription
3. Constitution du dossier administratif complet

💰 Informations financières :
• Frais d'inscription : {enrollmentFee}
• Modalités de paiement : [Détails]
• Aides disponibles : [Bourses/Facilités]

📅 Date limite pour confirmer : {confirmationDeadline}

Vous trouverez en pièce jointe :
- Votre lettre d'admission
- Le contrat d'étude
- Le guide de l'étudiant
- Le calendrier académique

Félicitations encore et bienvenue dans la famille Epitech !

Cordialement,
L'équipe Epitech Africa`,
  },
  {
    id: 'contract_signature',
    name: 'Signature du contrat',
    subject: "Contrat d'étude - Signature requise",
    body: `Bonjour {firstName},

Votre contrat d'étude pour le programme {program} est prêt pour signature.

🔗 Lien de signature électronique : [À insérer]

📄 Le contrat inclut :
• Conditions générales d'inscription
• Modalités pédagogiques
• Règlement intérieur
• Conditions financières

⏰ Merci de signer avant le : {signatureDeadline}

Une fois signé, vous recevrez une copie par email automatiquement.

Pour toute question, n'hésitez pas à nous contacter.

Cordialement,
L'équipe Epitech Africa`,
  },
  {
    id: 'payment_reminder',
    name: 'Rappel de paiement',
    subject: "Rappel : Frais d'inscription",
    body: `Bonjour {firstName},

Nous vous rappelons que les frais d'inscription pour le programme {program} sont à régler avant le {paymentDeadline}.

💰 Montant dû : {amountDue}

🏦 Modalités de paiement :
• Virement bancaire : [Coordonnées]
• Mobile Money : [Numéro]
• Paiement en ligne : [Lien]

📝 Référence à mentionner : {paymentReference}

Des facilités de paiement sont disponibles sur demande.

Cordialement,
L'équipe Epitech Africa`,
  },
  {
    id: 'enrollment_confirmed',
    name: 'Inscription confirmée',
    subject: '✅ Inscription confirmée - Bienvenue !',
    body: `Bonjour {firstName},

Votre inscription au programme {program} est maintenant complète ! 🎉

🎓 Informations importantes :

📅 Rentrée :
• Date : {startDate}
• Heure : {startTime}
• Lieu : {campusAddress}

📚 Première semaine :
• Jour 1 : Accueil et présentation
• Jour 2-3 : Séminaire d'intégration
• Jour 4-5 : Premiers cours

📦 À apporter :
✓ Ordinateur portable
✓ Fournitures de bureau
✓ Pièce d'identité

🔑 Accès :
• Identifiant : {studentId}
• Mot de passe temporaire : {temporaryPassword}
• Portail étudiant : [Lien]

Bienvenue dans la famille Epitech Africa ! Nous sommes impatients de commencer cette aventure avec vous.

À très bientôt,
L'équipe Epitech Africa`,
  },
  {
    id: 'document_signature',
    name: 'Signature de document',
    subject: "Document à signer - {documentName}",
    body: `Bonjour {firstName},

Un document nécessite votre signature électronique.

📄 Document : {documentName}
👤 Votre rôle : {signerRole}

🔗 Lien de signature : {signatureLink}

⏰ Merci de signer ce document dans les meilleurs délais.

📋 Instructions :
1. Cliquez sur le lien ci-dessus
2. Vérifiez les informations pré-remplies
3. Signez électroniquement le document
4. Vous recevrez une copie par email automatiquement

Pour toute question, n'hésitez pas à nous contacter.

Cordialement,
L'équipe Epitech Africa
📧 admissions@epitech.africa
📞 +225 XX XX XX XX XX`,
  },
  {
    id: 'admission_rejected',
    name: 'Candidature non retenue',
    subject: 'Suite de votre candidature',
    body: `Bonjour {firstName},

Nous vous remercions sincèrement pour l'intérêt que vous portez à Epitech Africa et pour le temps consacré à votre candidature au programme {program}.

Après étude approfondie de votre dossier, nous ne sommes malheureusement pas en mesure de donner une suite favorable à votre candidature pour cette session.

Cette décision ne remet pas en cause vos compétences. Le processus de sélection est très compétitif et nous ne pouvons retenir qu'un nombre limité de candidats.

🔄 Prochaines opportunités :
• Vous pouvez postuler à nouveau lors de la prochaine session
• D'autres programmes pourraient correspondre à votre profil
• Nous restons disponibles pour un entretien de feedback

Nous vous souhaitons beaucoup de succès dans vos projets futurs et espérons avoir l'opportunité de travailler ensemble dans le futur.

Cordialement,
L'équipe Epitech Africa`,
  },
];
