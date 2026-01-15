import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  listDocuSealTemplates,
  listDocuSealSubmissions,
  sendDocuSealContract,
  getDocuSealContractStatus,
} from '../services/integrations';
import apiService from '../services/apiService';

// ===== CRM STORE =====
// Gestion des contacts (étudiants, parents, partenaires, entreprises)
// et des documents (contrats, conventions, etc.)

// Compteurs pour garantir l'unicité des IDs lors d'imports massifs
let contactIdCounter = 0;
let documentIdCounter = 0;

export const useCrmStore = create(
  persist(
    (set, get) => ({
  // ===== STATE =====
  contacts: [],
  documents: [], // Tous les documents envoyés (contrats, conventions, etc.)
  templates: [], // Templates DocuSeal disponibles
  communications: [], // Historique des communications (emails, appels, etc.)

  // ===== CONTACTS =====

  addContact: (contactData) => {
    contactIdCounter++;
    const contact = {
      id: `CONTACT-${Date.now()}-${contactIdCounter}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      tags: [],
      notes: '',
      preferredName: '',

      // Baccalauréat / Diplôme
      bac: {
        type: '',
        series: '',
        specialty: '',
        number: '',
        year: '',
        nationality: '',
        highSchool: {
          name: '',
          city: '',
          country: ''
        }
      },

      // Études supérieures
      higherEducation: {
        hasStudies: false,
        program: '',
        diploma: '',
        university: {
          name: '',
          city: '',
          country: ''
        }
      },

      // Santé & Préférences
      allergies: '',
      sportsPreference: '',

      // Référents (structure complète)
      legalGuardian: {
        name: '',
        relation: '',
        job: '',
        phone: '',
        email: ''
      },
      financialGuardian: {
        name: '',
        relation: '',
        job: '',
        phone: '',
        email: ''
      },

      // Métadonnées Fillout
      fillout: {
        submissionId: '',
        lastUpdated: '',
        status: '',
        airtableRecordId: ''
      },

      ...contactData,
    };

    set(state => ({
      contacts: [...state.contacts, contact],
    }));

    return contact;
  },

  updateContact: (contactId, updates) => {
    const oldContact = get().contacts.find(c => c.id === contactId);

    set(state => ({
      contacts: state.contacts.map(c =>
        c.id === contactId
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c
      ),
    }));

    // Tracker les mises à jour importantes
    const importantFields = ['email', 'phone', 'program', 'type'];
    const changedFields = Object.keys(updates).filter(key =>
      importantFields.includes(key) && oldContact[key] !== updates[key]
    );

    if (changedFields.length > 0) {
      get().addCommunication({
        contactId,
        type: 'contact_updated',
        subject: 'Informations mises à jour',
        content: `Champs modifiés: ${changedFields.join(', ')}`,
        metadata: {
          changes: changedFields.reduce((acc, field) => {
            acc[field] = { old: oldContact[field], new: updates[field] };
            return acc;
          }, {}),
        },
      });
    }
  },

  deleteContact: (contactId) => {
    set(state => ({
      contacts: state.contacts.filter(c => c.id !== contactId),
    }));
  },

  getContactById: (contactId) => {
    return get().contacts.find(c => c.id === contactId);
  },

  getContactsByType: (type) => {
    return get().contacts.filter(c => c.type === type);
  },

  searchContacts: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().contacts.filter(c =>
      c.firstName?.toLowerCase().includes(lowerQuery) ||
      c.lastName?.toLowerCase().includes(lowerQuery) ||
      c.email?.toLowerCase().includes(lowerQuery) ||
      c.company?.toLowerCase().includes(lowerQuery) ||
      c.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  },

  // Load unified contacts from API (students + candidates + contacts)
  loadUnifiedContacts: async () => {
    try {
      console.log('📥 Loading unified contacts from API...');
      const response = await apiService.getUnifiedContacts();

      if (response && response.data) {
        // Transform API contacts to match CRM store format
        const transformedContacts = response.data.map(contact => ({
          id: contact._id || contact.id,
          firstName: contact.firstName,
          lastName: contact.lastName,
          preferredName: contact.preferredName || '',
          email: contact.email,
          phone: contact.phone,
          type: contact.type,
          status: contact.status,
          studentNumber: contact.studentNumber,
          company: contact.company || '',
          position: contact.position || '',
          address: contact.address || {},
          birthDate: contact.birthDate,
          birthPlace: contact.birthPlace,
          nationality: contact.nationality,
          gender: contact.gender,

          // Baccalauréat / Diplôme
          bac: contact.bac || {
            type: '',
            series: '',
            specialty: '',
            number: '',
            year: '',
            nationality: '',
            highSchool: {
              name: '',
              city: '',
              country: ''
            }
          },

          // Études supérieures
          higherEducation: contact.higherEducation || {
            hasStudies: false,
            program: '',
            diploma: '',
            university: {
              name: '',
              city: '',
              country: ''
            }
          },

          // Santé & Préférences
          allergies: contact.allergies || '',
          sportsPreference: contact.sportsPreference || '',

          // Référents
          legalGuardian: contact.legalGuardian || {
            name: '',
            relation: '',
            job: '',
            phone: '',
            email: ''
          },
          financialGuardian: contact.financialGuardian || {
            name: '',
            relation: '',
            job: '',
            phone: '',
            email: ''
          },

          // Métadonnées Fillout
          fillout: contact.fillout || {
            submissionId: '',
            lastUpdated: '',
            status: '',
            airtableRecordId: ''
          },

          tags: contact.tags || [contact.type].filter(Boolean),
          notes: contact.notes || '',
          source: contact.source,
          sourceId: contact.sourceId,
          linkedTo: contact.linkedTo || {},
          createdAt: contact.createdAt,
          updatedAt: contact.updatedAt,
        }));

        set({ contacts: transformedContacts });

        console.log(`✅ Loaded ${transformedContacts.length} unified contacts (${response.sources.students} students, ${response.sources.candidates} candidates, ${response.sources.contacts} contacts)`);

        return {
          total: transformedContacts.length,
          sources: response.sources,
        };
      }

      return { total: 0, sources: {} };
    } catch (error) {
      console.error('Error loading unified contacts:', error);
      throw error;
    }
  },

  // ===== TEMPLATES =====

  // Synchroniser les templates depuis DocuSeal
  syncTemplates: async () => {
    try {
      const docusealTemplates = await listDocuSealTemplates();

      console.log('Syncing templates to store:', docusealTemplates);

      set({
        templates: docusealTemplates.map(t => ({
          id: t.id,
          name: t.name,
          docusealId: t.id,
          createdAt: t.createdAt,
          schema: t.schema,
          fields: t.fields || [], // Les champs sont déjà extraits par listDocuSealTemplates
          submitters: t.submitters || [], // Récupérer les submitters du template
          source: 'docuseal',
        })),
      });

      console.log('Templates stored:', get().templates);

      return docusealTemplates.length;
    } catch (error) {
      console.error('Template sync error:', error);
      throw error;
    }
  },

  getTemplateById: (templateId) => {
    // Convertir en string et number pour comparaison flexible
    const templateIdStr = String(templateId);
    const templateIdNum = Number(templateId);

    // Chercher par id ou par docusealId (avec comparaison flexible)
    return get().templates.find(t =>
      String(t.id) === templateIdStr ||
      Number(t.id) === templateIdNum ||
      String(t.docusealId) === templateIdStr ||
      Number(t.docusealId) === templateIdNum
    );
  },

  // Mettre à jour la configuration d'un template
  updateTemplate: (templateId, updates) => {
    set((state) => ({
      templates: state.templates.map(t => {
        const templateIdStr = String(templateId);
        const isMatch = String(t.id) === templateIdStr ||
                       String(t.docusealId) === templateIdStr;

        if (isMatch) {
          console.log('[crmStore] Updating template:', t.id, 'with:', updates);
          return { ...t, ...updates, updatedAt: new Date().toISOString() };
        }
        return t;
      }),
    }));

    console.log('[crmStore] Template updated. New templates:', get().templates);
  },

  // ===== DOCUMENTS =====

  // Synchroniser les documents depuis DocuSeal
  syncDocumentsFromDocuSeal: async () => {
    try {
      const submissions = await listDocuSealSubmissions();

      console.log('Syncing documents from DocuSeal:', submissions);
      console.log('Current contacts:', get().contacts.length);
      console.log('Current templates:', get().templates.length);
      console.log('Current documents before sync:', get().documents.length);

      let importedCount = 0;
      let updatedCount = 0;

      // Synchroniser chaque submission avec nos documents locaux
      submissions.forEach(submission => {
        console.log('Processing submission:', submission);

        const existingDoc = get().documents.find(d => d.docusealSubmissionId === submission.id);
        const template = get().templates.find(t => t.docusealId === submission.templateId);

        console.log('Template found:', template);

        if (existingDoc) {
          // Mettre à jour le document existant
          console.log('Updating existing document:', existingDoc.id);
          get().updateDocument(existingDoc.id, {
            status: submission.status === 'completed' ? 'completed' :
                   submission.status === 'declined' ? 'declined' :
                   submission.viewedAt ? 'viewed' : 'sent',
            viewedAt: submission.viewedAt,
            signedAt: submission.completedAt,
            downloadUrl: submission.downloadUrl,
          });
          updatedCount++;
        } else {
          // Document envoyé depuis DocuSeal mais pas dans notre store
          // Le créer si on trouve le contact par email
          const contact = get().contacts.find(c => c.email === submission.email);

          console.log('Looking for contact with email:', submission.email);
          console.log('Contact found:', contact);

          if (contact && template) {
            documentIdCounter++;
            const document = {
              id: `DOC-${Date.now()}-${documentIdCounter}-${Math.random().toString(36).substr(2, 9)}`,
              contactId: contact.id,
              templateId: template.id,
              templateName: template.name,
              type: 'contract',
              status: submission.status === 'completed' ? 'completed' :
                     submission.status === 'declined' ? 'declined' :
                     submission.viewedAt ? 'viewed' : 'sent',
              docusealSubmissionId: submission.id,
              viewUrl: submission.submissionUrl,
              sentAt: submission.createdAt,
              sentBy: 'docuseal-sync',
              viewedAt: submission.viewedAt,
              signedAt: submission.completedAt,
              downloadUrl: submission.downloadUrl,
              customFields: {},
            };

            set(state => ({
              documents: [...state.documents, document],
            }));

            console.log('Document imported from DocuSeal:', document);
            importedCount++;
          } else {
            console.warn('Cannot import submission - missing contact or template:', {
              hasContact: !!contact,
              hasTemplate: !!template,
              email: submission.email,
              templateId: submission.templateId,
            });
          }
        }
      });

      console.log(`Documents sync complete: ${importedCount} imported, ${updatedCount} updated`);
      console.log('Current documents after sync:', get().documents.length);

      return submissions.length;
    } catch (error) {
      console.error('Documents sync error:', error);
      throw error;
    }
  },

  // Envoyer un document (contrat, convention, etc.)
  sendDocument: async (contactId, templateId, documentData = {}) => {
    try {
      const contact = get().getContactById(contactId);
      if (!contact) throw new Error('Contact not found');

      const template = get().getTemplateById(templateId);
      if (!template) {
        console.error('Template not found. Available templates:', get().templates);
        console.error('Requested templateId:', templateId);
        throw new Error(`Template not found: ${templateId}`);
      }

      // Auto-mapper les données du contact vers les champs du template
      const autoMappedFields = get().autoMapContactToFields(contact, template.fields || []);

      // Merger avec les customFields fournis (priorité aux customFields)
      const customFields = {
        ...autoMappedFields,
        ...documentData.customFields,
      };

      console.log('Template fields:', template.fields);
      console.log('Auto-mapped fields:', autoMappedFields);
      console.log('Final fields:', customFields);

      // Envoyer via DocuSeal avec les informations du template
      const docusealData = await sendDocuSealContract(
        contact,
        template.docusealId,
        customFields,
        template // Passer le template pour accéder aux submitters
      );

      // Envoyer les emails d'invitation si un template email est fourni
      if (documentData.emailTemplateId && docusealData.submitterUrls) {
        try {
          const { sendDocumentInvitationEmails } = await import('../services/integrations.js');
          await sendDocumentInvitationEmails(
            contact,
            docusealData.submitterUrls,
            template,
            documentData.emailTemplateId,
            documentData.emailOptions // Passer from/fromName
          );
          console.log('Document invitation emails sent successfully');
        } catch (emailError) {
          console.error('Error sending invitation emails:', emailError);
          // Ne pas bloquer l'envoi du document si l'email échoue
        }
      }

      // Créer le document dans notre store
      documentIdCounter++;
      const document = {
        id: `DOC-${Date.now()}-${documentIdCounter}`,
        contactId,
        templateId,
        templateName: template.name,
        type: documentData.type || 'contract',
        status: 'sent', // sent → viewed → signed → completed → declined
        docusealSubmissionId: docusealData.submissionId,
        viewUrl: docusealData.viewUrl,
        submitterUrls: docusealData.submitterUrls, // Stocker les URLs des submitters
        sentAt: new Date().toISOString(),
        sentBy: documentData.sentBy || 'system',
        customFields,
        emailTemplateId: documentData.emailTemplateId, // Stocker le template email utilisé
        ...documentData,
      };

      set(state => ({
        documents: [...state.documents, document],
      }));

      return document;
    } catch (error) {
      console.error('Send document error:', error);
      throw error;
    }
  },

  updateDocument: (documentId, updates) => {
    set(state => ({
      documents: state.documents.map(d =>
        d.id === documentId
          ? { ...d, ...updates, updatedAt: new Date().toISOString() }
          : d
      ),
    }));
  },

  // Synchroniser le statut d'un document depuis DocuSeal
  syncDocumentStatus: async (documentId) => {
    try {
      const document = get().documents.find(d => d.id === documentId);
      if (!document || !document.docusealSubmissionId) {
        throw new Error('Document not found');
      }

      const status = await getDocuSealContractStatus(document.docusealSubmissionId);

      const updates = {
        status: status.status,
        viewedAt: status.viewedAt,
        signedAt: status.signedAt,
        downloadUrl: status.downloadUrl,
      };

      get().updateDocument(documentId, updates);

      return updates;
    } catch (error) {
      console.error('Document sync error:', error);
      throw error;
    }
  },

  // Synchroniser tous les documents en attente
  syncAllPendingDocuments: async () => {
    const pendingDocs = get().documents.filter(
      d => d.status === 'sent' || d.status === 'viewed'
    );

    const results = await Promise.allSettled(
      pendingDocs.map(doc => get().syncDocumentStatus(doc.id))
    );

    const successCount = results.filter(r => r.status === 'fulfilled').length;
    return { total: pendingDocs.length, synced: successCount };
  },

  getDocumentsByContact: (contactId) => {
    return get().documents.filter(d => d.contactId === contactId);
  },

  getDocumentsByStatus: (status) => {
    return get().documents.filter(d => d.status === status);
  },

  getPendingDocuments: () => {
    return get().documents.filter(d =>
      d.status === 'sent' || d.status === 'viewed'
    );
  },

  // ===== COMMUNICATIONS =====

  addCommunication: (communicationData) => {
    const communication = {
      id: `COMM-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...communicationData,
    };

    set(state => ({
      communications: [...state.communications, communication],
    }));

    return communication;
  },

  updateCommunication: (communicationId, updates) => {
    set(state => ({
      communications: state.communications.map(c =>
        c.id === communicationId
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c
      ),
    }));
  },

  deleteCommunication: (communicationId) => {
    set(state => ({
      communications: state.communications.filter(c => c.id !== communicationId),
    }));
  },

  getCommunicationsByContact: (contactId) => {
    return get().communications
      .filter(c => c.contactId === contactId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  // Obtenir l'historique complet d'un contact (communications + documents + événements)
  getContactHistory: (contactId) => {
    const communications = get().communications.filter(c => c.contactId === contactId);
    const documents = get().documents.filter(d => d.contactId === contactId);
    const contact = get().contacts.find(c => c.id === contactId);

    const history = [];

    // Ajouter les communications
    communications.forEach(comm => {
      history.push({
        id: comm.id,
        type: comm.type || 'communication',
        date: comm.createdAt,
        title: comm.subject,
        description: comm.content,
        metadata: comm.metadata,
      });
    });

    // Ajouter les documents
    documents.forEach(doc => {
      // Document envoyé
      history.push({
        id: `${doc.id}-sent`,
        type: 'document_sent',
        date: doc.sentAt,
        title: `Document envoyé: ${doc.templateName}`,
        description: `Le document "${doc.templateName}" a été envoyé par email`,
        metadata: {
          documentId: doc.id,
          templateName: doc.templateName,
          status: doc.status,
          viewUrl: doc.viewUrl,
        },
      });

      // Document vu
      if (doc.viewedAt) {
        history.push({
          id: `${doc.id}-viewed`,
          type: 'document_viewed',
          date: doc.viewedAt,
          title: `Document consulté: ${doc.templateName}`,
          description: `Le contact a ouvert le document`,
          metadata: {
            documentId: doc.id,
            templateName: doc.templateName,
          },
        });
      }

      // Document signé
      if (doc.signedAt) {
        history.push({
          id: `${doc.id}-signed`,
          type: 'document_signed',
          date: doc.signedAt,
          title: `Document signé: ${doc.templateName}`,
          description: `Le document a été signé par toutes les parties`,
          metadata: {
            documentId: doc.id,
            templateName: doc.templateName,
            downloadUrl: doc.downloadUrl,
          },
        });
      }
    });

    // Ajouter la création du contact
    if (contact?.createdAt) {
      history.push({
        id: `${contactId}-created`,
        type: 'contact_created',
        date: contact.createdAt,
        title: 'Contact créé',
        description: `${contact.firstName} ${contact.lastName} a été ajouté au CRM`,
        metadata: {
          contactType: contact.type,
        },
      });
    }

    // Trier par date décroissante (plus récent en premier)
    return history.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  // ===== AUTO-MAPPING =====

  // Mapper automatiquement les données du contact vers les champs du template
  autoMapContactToFields: (contact, templateFields) => {
    const mappedFields = {};

    // Filtrer les champs qui ont un nom (ignorer les signatures sans nom)
    const namedFields = templateFields.filter(f => f.name && f.name.trim() !== '');

    // Mapping dictionary - correspondance entre noms de champs DocuSeal et données contact
    const fieldMapping = {
      // Noms communs
      'name': `${contact.firstName} ${contact.lastName}`,
      'full_name': `${contact.firstName} ${contact.lastName}`,
      'student_name': `${contact.firstName} ${contact.lastName}`,
      'nom': contact.lastName || '',
      'nom_prenom': `${contact.firstName} ${contact.lastName}`,
      'noms_prenoms': `${contact.lastName} ${contact.firstName}`,

      // Prénom
      'first_name': contact.firstName || '',
      'firstname': contact.firstName || '',
      'prenom': contact.firstName || '',
      'prenoms': contact.firstName || '',

      // Nom
      'last_name': contact.lastName || '',
      'lastname': contact.lastName || '',
      'nom_famille': contact.lastName || '',

      // Prénom préféré
      'preferred_name': contact.preferredName || contact.firstName || '',
      'prenom_prefere': contact.preferredName || contact.firstName || '',
      'surnom': contact.preferredName || '',

      // Email
      'email': contact.email || '',
      'student_email': contact.email || '',
      'mail': contact.email || '',
      'adresse_mail': contact.email || '',
      'adresse_mail_personnelle': contact.email || '',

      // Téléphone
      'phone': contact.phone || '',
      'telephone': contact.phone || '',
      'tel': contact.phone || '',
      'student_phone': contact.phone || '',
      'numero_telephone': contact.phone || '',
      'phone_1': contact.phone || '',
      'telephone_1': contact.phone || '',

      // Téléphone alternatif
      'alternate_phone': contact.alternatePhone || '',
      'phone_2': contact.alternatePhone || '',
      'telephone_2': contact.alternatePhone || '',
      'portable': contact.alternatePhone || '',
      'mobile': contact.alternatePhone || '',
      'telephone_alternatif': contact.alternatePhone || '',

      // WhatsApp
      'whatsapp': contact.whatsapp || contact.phone || '',
      'numero_whatsapp': contact.whatsapp || contact.phone || '',

      // Date de naissance
      'birth_date': contact.birthDate ? new Date(contact.birthDate).toLocaleDateString('fr-FR') : '',
      'date_naissance': contact.birthDate ? new Date(contact.birthDate).toLocaleDateString('fr-FR') : '',
      'date de naissance': contact.birthDate ? new Date(contact.birthDate).toLocaleDateString('fr-FR') : '',
      'dob': contact.birthDate ? new Date(contact.birthDate).toLocaleDateString('fr-FR') : '',
      'date_de_naissance': contact.birthDate ? new Date(contact.birthDate).toLocaleDateString('fr-FR') : '',

      // Lieu de naissance
      'birth_place': contact.birthPlace || '',
      'lieu_naissance': contact.birthPlace || '',

      // Nationalité
      'nationality': contact.nationality || '',
      'nationalite': contact.nationality || '',

      // Genre
      'gender': contact.gender || '',
      'genre': contact.gender || '',
      'sexe': contact.gender || '',

      // Adresse
      'address': contact.address?.street || '',
      'adresse': contact.address?.street || '',
      'adresse_residence': contact.address?.street || '',
      'city': contact.address?.city || '',
      'ville': contact.address?.city || '',
      'ville_residence': contact.address?.city || '',
      'country': contact.address?.country || '',
      'pays': contact.address?.country || '',
      'pays_residence': contact.address?.country || '',

      // Baccalauréat
      'bac_type': contact.bac?.type || '',
      'type_bac': contact.bac?.type || '',
      'diplome_bac': contact.bac?.type || '',
      'bac_series': contact.bac?.series || '',
      'serie_bac': contact.bac?.series || '',
      'bac_specialty': contact.bac?.specialty || '',
      'specialite_bac': contact.bac?.specialty || '',
      'bac_number': contact.bac?.number || '',
      'numero_table': contact.bac?.number || '',
      'numero_inscription_bac': contact.bac?.number || '',
      'bac_year': contact.bac?.year || '',
      'annee_obtention_bac': contact.bac?.year || '',
      'annee_bac': contact.bac?.year || '',
      'bac_nationality': contact.bac?.nationality || '',
      'nationalite_bac': contact.bac?.nationality || '',
      'high_school': contact.bac?.highSchool?.name || '',
      'lycee': contact.bac?.highSchool?.name || '',
      'nom_lycee': contact.bac?.highSchool?.name || '',
      'high_school_city': contact.bac?.highSchool?.city || '',
      'ville_lycee': contact.bac?.highSchool?.city || '',
      'high_school_country': contact.bac?.highSchool?.country || '',
      'pays_lycee': contact.bac?.highSchool?.country || '',

      // Études supérieures
      'has_university': contact.higherEducation?.hasStudies ? 'Oui' : 'Non',
      'etudes_superieures': contact.higherEducation?.hasStudies ? 'Oui' : 'Non',
      'university_program': contact.higherEducation?.program || '',
      'formation_universitaire': contact.higherEducation?.program || '',
      'denomination_formation': contact.higherEducation?.program || '',
      'university_diploma': contact.higherEducation?.diploma || '',
      'diplome_obtenu': contact.higherEducation?.diploma || '',
      'university': contact.higherEducation?.university?.name || '',
      'universite': contact.higherEducation?.university?.name || '',
      'nom_universite': contact.higherEducation?.university?.name || '',
      'university_city': contact.higherEducation?.university?.city || '',
      'ville_universite': contact.higherEducation?.university?.city || '',
      'university_country': contact.higherEducation?.university?.country || '',
      'pays_universite': contact.higherEducation?.university?.country || '',

      // Santé & Préférences
      'allergies': contact.allergies || '',
      'allergie': contact.allergies || '',
      'sports_preference': contact.sportsPreference || '',
      'sport': contact.sportsPreference || '',
      'activite_sportive': contact.sportsPreference || '',

      // Référent financier
      'financial_guardian_name': contact.financialGuardian?.name || '',
      'referent_financier': contact.financialGuardian?.name || '',
      'nom_referent_financier': contact.financialGuardian?.name || '',
      'financial_guardian_first_name': contact.financialGuardian?.firstName || '',
      'prenom_referent_financier': contact.financialGuardian?.firstName || '',
      'financial_guardian_last_name': contact.financialGuardian?.lastName || '',
      'nom_famille_referent_financier': contact.financialGuardian?.lastName || '',
      'financial_guardian_relation': contact.financialGuardian?.relation || '',
      'relation_referent_financier': contact.financialGuardian?.relation || '',
      'financial_guardian_job': contact.financialGuardian?.job || '',
      'emploi_referent_financier': contact.financialGuardian?.job || '',
      'fonction_referent_financier': contact.financialGuardian?.job || '',
      'financial_guardian_phone': contact.financialGuardian?.phone || '',
      'tel_referent_financier': contact.financialGuardian?.phone || '',
      'telephone_referent_financier': contact.financialGuardian?.phone || '',
      'financial_guardian_email': contact.financialGuardian?.email || '',
      'mail_referent_financier': contact.financialGuardian?.email || '',
      'email_referent_financier': contact.financialGuardian?.email || '',

      // Référent pédagogique / Tuteur légal
      'legal_guardian_name': contact.legalGuardian?.name || `${contact.legalGuardian?.firstName || ''} ${contact.legalGuardian?.lastName || ''}`.trim(),
      'referent_pedagogique': contact.legalGuardian?.name || `${contact.legalGuardian?.firstName || ''} ${contact.legalGuardian?.lastName || ''}`.trim(),
      'nom_referent_pedagogique': contact.legalGuardian?.name || `${contact.legalGuardian?.firstName || ''} ${contact.legalGuardian?.lastName || ''}`.trim(),
      'legal_guardian_first_name': contact.legalGuardian?.firstName || '',
      'prenom_referent_pedagogique': contact.legalGuardian?.firstName || '',
      'legal_guardian_last_name': contact.legalGuardian?.lastName || '',
      'nom_famille_referent_pedagogique': contact.legalGuardian?.lastName || '',
      'legal_guardian_relation': contact.legalGuardian?.relation || '',
      'relation_referent_pedagogique': contact.legalGuardian?.relation || '',
      'legal_guardian_job': contact.legalGuardian?.job || '',
      'emploi_referent_pedagogique': contact.legalGuardian?.job || '',
      'fonction_referent_pedagogique': contact.legalGuardian?.job || '',
      'legal_guardian_phone': contact.legalGuardian?.phone || '',
      'tel_referent_pedagogique': contact.legalGuardian?.phone || '',
      'telephone_referent_pedagogique': contact.legalGuardian?.phone || '',
      'legal_guardian_email': contact.legalGuardian?.email || '',
      'mail_referent_pedagogique': contact.legalGuardian?.email || '',
      'email_referent_pedagogique': contact.legalGuardian?.email || '',

      // Tuteur (alias pour référent pédagogique/légal)
      'nom_du_tuteur': contact.legalGuardian?.lastName || '',
      'prenom_du_tuteur': contact.legalGuardian?.firstName || '',
      'telephone_du_tuteur': contact.legalGuardian?.phone || '',
      'portable_du_tuteur': contact.legalGuardian?.whatsapp || contact.legalGuardian?.phone || '',
      'email_du_tuteur': contact.legalGuardian?.email || '',
      'adresse_du_tuteur': contact.legalGuardian?.address ? [
        contact.legalGuardian.address.street,
        contact.legalGuardian.address.city,
        contact.legalGuardian.address.postalCode,
        contact.legalGuardian.address.country
      ].filter(Boolean).join(', ') : '',

      // Programme
      'program': contact.program || '',
      'programme': contact.program || '',
      'formation': contact.program || '',

      // Type de contact
      'type': contact.type || 'student',

      // Entreprise (pour les contacts entreprise)
      'company': contact.company || '',
      'entreprise': contact.company || '',

      // Dates
      'date': new Date().toLocaleDateString('fr-FR'),
      'today': new Date().toLocaleDateString('fr-FR'),
      'date_du_jour': new Date().toLocaleDateString('fr-FR'),
      'date_signature': new Date().toLocaleDateString('fr-FR'),
      'academic_year': new Date().getFullYear(),
      'annee_academique': new Date().getFullYear(),
      'year': new Date().getFullYear(),
    };

    // Pour chaque champ du template (avec nom), essayer de le remplir
    if (Array.isArray(namedFields)) {
      namedFields.forEach(field => {
        const fieldName = field.name;
        const fieldNameLower = fieldName.toLowerCase();
        // Normaliser: remplacer les espaces/underscores/tirets par rien pour le matching
        const fieldNameNormalized = fieldNameLower.replace(/[\s_-]/g, '');

        // 1. Chercher une correspondance exacte (insensible à la casse)
        const exactMatch = Object.keys(fieldMapping).find(
          key => key.toLowerCase() === fieldNameLower
        );

        if (exactMatch) {
          mappedFields[fieldName] = fieldMapping[exactMatch];
          return;
        }

        // 2. Chercher une correspondance exacte normalisée (sans espaces/underscores)
        const normalizedMatch = Object.keys(fieldMapping).find(
          key => key.toLowerCase().replace(/[\s_-]/g, '') === fieldNameNormalized
        );

        if (normalizedMatch) {
          mappedFields[fieldName] = fieldMapping[normalizedMatch];
          return;
        }

        // 3. Chercher une correspondance partielle (la plus longue en priorité)
        const partialMatches = Object.keys(fieldMapping)
          .filter(key =>
            fieldNameLower.includes(key.toLowerCase()) ||
            key.toLowerCase().includes(fieldNameLower)
          )
          .sort((a, b) => b.length - a.length); // Trier par longueur décroissante

        if (partialMatches.length > 0) {
          mappedFields[fieldName] = fieldMapping[partialMatches[0]];
        }
      });
    }

    return mappedFields;
  },

  // ===== STATISTICS =====

  getCrmStats: () => {
    const contacts = get().contacts;
    const documents = get().documents;
    const communications = get().communications;

    const documentsByStatus = {
      sent: documents.filter(d => d.status === 'sent').length,
      viewed: documents.filter(d => d.status === 'viewed').length,
      signed: documents.filter(d => d.status === 'signed').length,
      completed: documents.filter(d => d.status === 'completed').length,
      declined: documents.filter(d => d.status === 'declined').length,
    };

    const contactsByType = {
      student: contacts.filter(c => c.type === 'student').length,
      parent: contacts.filter(c => c.type === 'parent').length,
      partner: contacts.filter(c => c.type === 'partner').length,
      company: contacts.filter(c => c.type === 'company').length,
      other: contacts.filter(c => !c.type || c.type === 'other').length,
    };

    return {
      totalContacts: contacts.length,
      totalDocuments: documents.length,
      totalCommunications: communications.length,
      pendingDocuments: documentsByStatus.sent + documentsByStatus.viewed,
      completionRate: documents.length > 0
        ? Math.round((documentsByStatus.completed / documents.length) * 100)
        : 0,
      documentsByStatus,
      contactsByType,
    };
  },

  // ===== BULK OPERATIONS =====

  // Envoyer le même document à plusieurs contacts
  bulkSendDocument: async (contactIds, templateId, documentData = {}) => {
    const results = await Promise.allSettled(
      contactIds.map(contactId =>
        get().sendDocument(contactId, templateId, documentData)
      )
    );

    const successful = results.filter(r => r.status === 'fulfilled').length;
    return { total: contactIds.length, sent: successful };
  },

  // Importer des contacts depuis les étudiants
  importStudentsAsContacts: (students) => {
    let importedCount = 0;
    let autoUpdatedCount = 0;
    const conflicts = [];

    students.forEach(student => {
      // Chercher un contact existant par email ET type
      const existing = get().contacts.find(c =>
        c.email === student.email && c.type === 'student'
      );

      if (existing) {
        // Détecter les champs à mettre à jour
        const updates = {};
        const fieldConflicts = [];

        const fieldsToCheck = [
          { key: 'firstName', label: 'Prénom' },
          { key: 'lastName', label: 'Nom' },
          { key: 'phone', label: 'Téléphone' },
          { key: 'program', label: 'Programme' },
        ];

        fieldsToCheck.forEach(({ key, label }) => {
          const existingValue = existing[key];
          const newValue = student[key];

          // Si le champ existe dans les nouvelles données
          if (newValue !== undefined && newValue !== null && newValue !== '') {
            // Si le champ était vide, mise à jour automatique
            if (!existingValue || existingValue === '') {
              updates[key] = newValue;
            }
            // Si les valeurs sont différentes, conflit
            else if (existingValue !== newValue) {
              fieldConflicts.push({
                field: key,
                label,
                oldValue: existingValue,
                newValue: newValue,
              });
            }
          }
        });

        // S'il y a des conflits, les enregistrer
        if (fieldConflicts.length > 0) {
          conflicts.push({
            contactId: existing.id,
            contactName: `${existing.firstName} ${existing.lastName}`,
            email: existing.email,
            type: 'student',
            conflicts: fieldConflicts,
            autoUpdates: updates,
          });
        }

        // Appliquer les mises à jour automatiques (champs vides seulement)
        if (Object.keys(updates).length > 0) {
          get().updateContact(existing.id, { ...updates, studentId: student.id });
          autoUpdatedCount++;
        }
      } else {
        // Vérifier une dernière fois avant d'ajouter (évite race conditions)
        const doubleCheck = get().contacts.find(c =>
          c.email === student.email && c.type === 'student'
        );

        if (!doubleCheck) {
          // Créer un nouveau contact uniquement s'il n'existe vraiment pas
          get().addContact({
            type: 'student',
            firstName: student.firstName,
            lastName: student.lastName,
            email: student.email,
            phone: student.phone,
            program: student.program,
            studentId: student.id,
            tags: ['student', student.program].filter(Boolean),
          });
          importedCount++;
        }
      }
    });

    console.log(`Import étudiants terminé: ${importedCount} nouveaux, ${autoUpdatedCount} mis à jour auto, ${conflicts.length} conflits`);
    return {
      imported: importedCount,
      autoUpdated: autoUpdatedCount,
      conflicts: conflicts
    };
  },

  // Importer des contacts depuis les candidats
  importCandidatesAsContacts: (candidates) => {
    let importedCount = 0;
    let autoUpdatedCount = 0;
    const conflicts = [];

    candidates.forEach(candidate => {
      // Chercher un contact existant par email ET type
      const existing = get().contacts.find(c =>
        c.email === candidate.email && c.type === 'candidate'
      );

      if (existing) {
        // Détecter les champs à mettre à jour
        const updates = {};
        const fieldConflicts = [];

        const fieldsToCheck = [
          { key: 'firstName', label: 'Prénom' },
          { key: 'lastName', label: 'Nom' },
          { key: 'phone', label: 'Téléphone' },
          { key: 'program', label: 'Programme' },
          { key: 'status', label: 'Statut' },
        ];

        fieldsToCheck.forEach(({ key, label }) => {
          const existingValue = existing[key];
          const newValue = candidate[key];

          // Si le champ existe dans les nouvelles données
          if (newValue !== undefined && newValue !== null && newValue !== '') {
            // Si le champ était vide, mise à jour automatique
            if (!existingValue || existingValue === '') {
              updates[key] = newValue;
            }
            // Si les valeurs sont différentes, conflit
            else if (existingValue !== newValue) {
              fieldConflicts.push({
                field: key,
                label,
                oldValue: existingValue,
                newValue: newValue,
              });
            }
          }
        });

        // S'il y a des conflits, les enregistrer
        if (fieldConflicts.length > 0) {
          conflicts.push({
            contactId: existing.id,
            contactName: `${existing.firstName} ${existing.lastName}`,
            email: existing.email,
            type: 'candidate',
            conflicts: fieldConflicts,
            autoUpdates: updates,
          });
        }

        // Appliquer les mises à jour automatiques (champs vides seulement)
        if (Object.keys(updates).length > 0) {
          get().updateContact(existing.id, { ...updates, candidateId: candidate.id });
          autoUpdatedCount++;
        }
      } else {
        // Vérifier une dernière fois avant d'ajouter (évite race conditions)
        const doubleCheck = get().contacts.find(c =>
          c.email === candidate.email && c.type === 'candidate'
        );

        if (!doubleCheck) {
          // Créer un nouveau contact uniquement s'il n'existe vraiment pas
          get().addContact({
            type: 'candidate',
            firstName: candidate.firstName,
            lastName: candidate.lastName,
            email: candidate.email,
            phone: candidate.phone,
            program: candidate.program,
            status: candidate.status,
            candidateId: candidate.id,
            tags: ['candidate', candidate.program, candidate.status].filter(Boolean),
          });
          importedCount++;
        }
      }
    });

    console.log(`Import candidats terminé: ${importedCount} nouveaux, ${autoUpdatedCount} mis à jour auto, ${conflicts.length} conflits`);
    return {
      imported: importedCount,
      autoUpdated: autoUpdatedCount,
      conflicts: conflicts
    };
  },
    }),
    {
      name: 'crm-storage',
      partialize: (state) => ({
        contacts: state.contacts,
        documents: state.documents,
        templates: state.templates,
        communications: state.communications,
      }),
    }
  )
);
