import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MessageTemplate from '../models/MessageTemplate.js';

dotenv.config();

// Templates WhatsApp existants (depuis Admissions.jsx)
const WHATSAPP_TEMPLATES = [
  {
    id: 'whatsapp_test_reminder',
    name: 'Relance - Test en attente',
    type: 'whatsapp',
    category: 'test',
    body: `Bonjour {firstName} 👋

Nous avons remarqué que vous n'avez pas encore complété vos tests d'admission pour {program}.

⏰ Date limite : {testDeadline}

Accédez aux tests ici : {testLink}

Besoin d'aide ? Répondez à ce message.

L'équipe Epitech Africa 🎓`,
    isDefault: true,
  },
  {
    id: 'whatsapp_interview_invitation',
    name: 'Invitation - Entretien',
    type: 'whatsapp',
    category: 'interview',
    body: `Bonjour {firstName} 👋

Félicitations ! Suite à vos résultats aux tests, nous vous invitons à un entretien :

📅 Date : {interviewDate}
🕐 Heure : {interviewTime}
📍 Lieu : {interviewLocation}

Merci de confirmer votre présence en répondant à ce message.

À bientôt ! 🎓
L'équipe Epitech Africa`,
    isDefault: true,
  },
  {
    id: 'whatsapp_interview_confirmation',
    name: 'Confirmation de RDV',
    type: 'whatsapp',
    category: 'interview',
    body: `Bonjour {firstName} 👋

Nous confirmons votre entretien demain :

📅 {interviewDate}
🕐 {interviewTime}
📍 {interviewLocation}

Documents à apporter :
✓ Pièce d'identité
✓ CV
✓ Relevés de notes

À demain ! 🎓`,
    isDefault: true,
  },
  {
    id: 'whatsapp_document_sent',
    name: 'Envoi de document',
    type: 'whatsapp',
    category: 'document',
    body: `Bonjour {firstName} 👋

Un document nécessite votre signature :

📄 {documentName}

Vous avez reçu un email avec le lien de signature.

Merci de signer dans les meilleurs délais.

L'équipe Epitech Africa 📧`,
    isDefault: true,
  },
  {
    id: 'whatsapp_email_reminder',
    name: 'Rappel email envoyé',
    type: 'whatsapp',
    category: 'general',
    body: `Bonjour {firstName} 👋

Nous venons de vous envoyer un email important concernant votre candidature.

📧 Vérifiez votre boîte email (et vos spams).

Besoin d'aide ? Répondez à ce message.

L'équipe Epitech Africa`,
    isDefault: true,
  },
  {
    id: 'whatsapp_info_request',
    name: 'Demande d\'informations',
    type: 'whatsapp',
    category: 'general',
    body: `Bonjour {firstName} 👋

Nous avons besoin d'informations complémentaires pour traiter votre candidature.

📋 {infoNeeded}

Merci de nous répondre dès que possible.

Cordialement,
L'équipe Epitech Africa 🎓`,
    isDefault: true,
  },
  {
    id: 'whatsapp_documentation',
    name: 'Envoi de documentation',
    type: 'whatsapp',
    category: 'admission',
    body: `Bonjour {firstName} 👋

Vous trouverez ci-joint la documentation demandée sur {program}.

📚 N'hésitez pas si vous avez des questions.

Vous pouvez aussi visiter notre site : www.epitech.africa

À bientôt ! 🎓
L'équipe Epitech Africa`,
    isDefault: true,
  },
  {
    id: 'whatsapp_payment_reminder',
    name: 'Rappel paiement',
    type: 'whatsapp',
    category: 'payment',
    body: `Bonjour {firstName} 👋

Rappel : Les frais d'inscription sont à régler avant le {paymentDeadline}.

💰 Montant : {amountDue}

Des facilités de paiement sont disponibles sur demande.

Pour toute question, répondez à ce message.

L'équipe Epitech Africa 📧`,
    isDefault: true,
  },
  {
    id: 'whatsapp_welcome',
    name: 'Bienvenue - Inscription validée',
    type: 'whatsapp',
    category: 'admission',
    body: `🎉 Félicitations {firstName} !

Votre inscription au programme {program} est confirmée !

📅 Rentrée : {startDate}
📍 Campus : {campusAddress}

Vous recevrez prochainement un email avec tous les détails.

Bienvenue dans la famille Epitech Africa ! 🎓✨`,
    isDefault: true,
  },
];

async function migrateTemplates() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log(`\n💬 Migrating ${WHATSAPP_TEMPLATES.length} WhatsApp templates...`);

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (const template of WHATSAPP_TEMPLATES) {
      try {
        const existing = await MessageTemplate.findOne({ id: template.id });

        if (existing) {
          console.log(`⏭️  Template "${template.id}" already exists - skipping`);
          skipped++;
          continue;
        }

        // Extract variables from body
        const variables = [];
        const regex = /\{(\w+)\}/g;
        let match;

        while ((match = regex.exec(template.body)) !== null) {
          if (!variables.includes(match[1])) {
            variables.push(match[1]);
          }
        }

        const newTemplate = new MessageTemplate({
          ...template,
          variables,
          active: true,
        });

        await newTemplate.save();
        console.log(`✅ Inserted template "${template.id}" (${variables.length} variables)`);
        inserted++;
      } catch (error) {
        console.error(`❌ Error migrating template "${template.id}":`, error.message);
      }
    }

    console.log(`\n📊 Migration Summary:`);
    console.log(`   ✅ Inserted: ${inserted}`);
    console.log(`   🔄 Updated: ${updated}`);
    console.log(`   ⏭️  Skipped: ${skipped}`);
    console.log(`   💬 Total: ${WHATSAPP_TEMPLATES.length}`);

    console.log('\n✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

migrateTemplates();
