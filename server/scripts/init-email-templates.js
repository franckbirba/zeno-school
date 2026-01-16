import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import MessageTemplate from '../src/models/MessageTemplate.js';

const templates = [
  {
    id: 'candidate_application_submitted',
    name: 'Confirmation de soumission de candidature',
    type: 'email',
    category: 'admission',
    subject: 'Votre candidature à Epitech Africa a bien été reçue',
    body: `
      <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              border-radius: 10px 10px 0 0;
              text-align: center;
            }
            .content {
              background: #f9fafb;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .button {
              display: inline-block;
              padding: 12px 24px;
              background: #667eea;
              color: white;
              text-decoration: none;
              border-radius: 8px;
              margin: 20px 0;
            }
            .info-box {
              background: white;
              border-left: 4px solid #667eea;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              font-size: 12px;
              color: #6b7280;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin: 0; font-size: 24px;">🎉 Candidature reçue !</h1>
          </div>
          <div class="content">
            <p>Bonjour <strong>{{firstName}} {{lastName}}</strong>,</p>

            <p>Nous avons bien reçu votre dossier de candidature pour le programme <strong>{{program}}</strong> à Epitech Africa Abidjan.</p>

            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">✅ Votre candidature</h3>
              <ul style="margin: 10px 0; padding-left: 20px;">
                <li>Formulaire de préinscription complété</li>
                <li>Test d'anglais réalisé</li>
                <li>Test technique validé</li>
                <li>Documents administratifs soumis</li>
              </ul>
            </div>

            <h3>📅 Prochaines étapes</h3>
            <ol>
              <li><strong>Vérification du dossier</strong> - Notre équipe examine votre candidature (48-72h)</li>
              <li><strong>Entretien</strong> - Si votre profil correspond, nous vous contacterons pour planifier un entretien</li>
              <li><strong>Décision</strong> - Vous recevrez notre décision sous 1-2 semaines</li>
            </ol>

            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <strong>💡 Conseil :</strong> Préparez vos documents (CV, diplômes) et vérifiez régulièrement vos emails.
            </div>

            <p>Notre équipe d'admission vous contactera par email (<strong>{{email}}</strong>) pour la suite du processus.</p>

            <p>Si vous avez des questions, n'hésitez pas à nous contacter :</p>
            <ul>
              <li>📧 Email : <a href="mailto:admissions@epitech.africa">admissions@epitech.africa</a></li>
              <li>📱 WhatsApp : +225 XX XX XX XX XX</li>
            </ul>

            <p>Merci pour votre confiance et à très bientôt !</p>

            <p style="margin-top: 30px;">
              Cordialement,<br>
              <strong>L'équipe Epitech Africa</strong>
            </p>
          </div>

          <div class="footer">
            <p>Epitech Africa - Abidjan, Côte d'Ivoire</p>
            <p>© ${new Date().getFullYear()} Epitech Africa. Tous droits réservés.</p>
          </div>
        </body>
      </html>
    `,
    variables: ['firstName', 'lastName', 'program', 'email'],
    active: true,
    isDefault: true,
  },
];

async function initTemplates() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const template of templates) {
      const existing = await MessageTemplate.findOne({ id: template.id });

      if (existing) {
        console.log(`✓ Template "${template.name}" already exists`);
      } else {
        await MessageTemplate.create(template);
        console.log(`✓ Created template "${template.name}"`);
      }
    }

    console.log('\n✅ Email templates initialized successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing templates:', error);
    process.exit(1);
  }
}

initTemplates();
