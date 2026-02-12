// ===== SYSTÈME D'ACTIONS AUTOMATIQUES GÉNÉRIQUE =====
// Utilisable par tous les modules (Admissions, Planning, Tâches, etc.)

/**
 * Types d'actions disponibles
 */
export const ACTION_TYPES = {
  SEND_EMAIL: {
    id: 'send_email',
    label: 'Envoyer un email',
    icon: 'Mail',
    color: 'blue',
    fields: ['recipients', 'templateId', 'subject', 'attachments'],
    description: 'Envoie un email automatiquement',
  },
  SEND_WHATSAPP: {
    id: 'send_whatsapp',
    label: 'Envoyer WhatsApp',
    icon: 'MessageCircle',
    color: 'green',
    fields: ['recipients', 'templateId'],
    description: 'Envoie un message WhatsApp',
  },
  SEND_SMS: {
    id: 'send_sms',
    label: 'Envoyer SMS',
    icon: 'Smartphone',
    color: 'purple',
    fields: ['recipients', 'templateId'],
    description: 'Envoie un SMS',
  },
  SEND_DOCUMENT: {
    id: 'send_document',
    label: 'Envoyer document à signer',
    icon: 'FileSignature',
    color: 'indigo',
    fields: ['recipients', 'documentTemplateId', 'platform'],
    platforms: ['docuseal', 'docusign', 'pandadoc'],
    description: 'Envoie un document à signer électroniquement',
  },
  CREATE_TASK: {
    id: 'create_task',
    label: 'Créer une tâche',
    icon: 'CheckCircle',
    color: 'orange',
    fields: ['assignee', 'title', 'description', 'dueDate', 'priority'],
    description: 'Crée une tâche assignée à un membre de l\'équipe',
  },
  SCHEDULE_MEETING: {
    id: 'schedule_meeting',
    label: 'Planifier un rendez-vous',
    icon: 'CalendarDays',
    color: 'teal',
    fields: ['participants', 'title', 'duration', 'meetingType'],
    description: 'Planifie automatiquement un rendez-vous',
  },
  UPDATE_STATUS: {
    id: 'update_status',
    label: 'Changer le statut',
    icon: 'RefreshCw',
    color: 'gray',
    fields: ['newStatus'],
    description: 'Change le statut de l\'entité',
  },
  ADD_TAG: {
    id: 'add_tag',
    label: 'Ajouter un tag',
    icon: 'Tag',
    color: 'pink',
    fields: ['tags'],
    description: 'Ajoute un ou plusieurs tags',
  },
  NOTIFY_TEAM: {
    id: 'notify_team',
    label: 'Notifier l\'équipe',
    icon: 'Bell',
    color: 'yellow',
    fields: ['teamMembers', 'message', 'channel'],
    channels: ['email', 'slack', 'teams', 'in_app'],
    description: 'Envoie une notification à l\'équipe',
  },
  WEBHOOK: {
    id: 'webhook',
    label: 'Appeler webhook',
    icon: 'Link',
    color: 'cyan',
    fields: ['url', 'method', 'headers', 'payload'],
    description: 'Déclenche un webhook externe',
  },
  WAIT: {
    id: 'wait',
    label: 'Attendre',
    icon: 'Timer',
    color: 'slate',
    fields: ['duration', 'unit'],
    units: ['minutes', 'hours', 'days', 'weeks'],
    description: 'Pause l\'exécution pour une durée',
  },
  CONDITIONAL: {
    id: 'conditional',
    label: 'Condition',
    icon: 'GitBranch',
    color: 'violet',
    fields: ['condition', 'thenActions', 'elseActions'],
    description: 'Exécute des actions selon une condition',
  },
};

/**
 * Triggers (déclencheurs) disponibles
 */
export const TRIGGER_TYPES = {
  STATUS_CHANGE: {
    id: 'status_change',
    label: 'Changement de statut',
    icon: 'BarChart3',
    description: 'Se déclenche quand le statut change',
    config: ['fromStatus', 'toStatus'],
  },
  DATE_REACHED: {
    id: 'date_reached',
    label: 'Date atteinte',
    icon: 'Calendar',
    description: 'Se déclenche à une date spécifique',
    config: ['date', 'time'],
  },
  FIELD_UPDATED: {
    id: 'field_updated',
    label: 'Champ modifié',
    icon: 'Pencil',
    description: 'Se déclenche quand un champ est modifié',
    config: ['fieldName', 'condition'],
  },
  DOCUMENT_SIGNED: {
    id: 'document_signed',
    label: 'Document signé',
    icon: 'PenTool',
    description: 'Se déclenche quand un document est signé',
    config: ['documentId'],
  },
  PAYMENT_RECEIVED: {
    id: 'payment_received',
    label: 'Paiement reçu',
    icon: 'Wallet',
    description: 'Se déclenche quand un paiement est validé',
    config: ['amount', 'paymentType'],
  },
  FORM_SUBMITTED: {
    id: 'form_submitted',
    label: 'Formulaire soumis',
    icon: 'ClipboardList',
    description: 'Se déclenche à la soumission d\'un formulaire',
    config: ['formId'],
  },
  TIME_ELAPSED: {
    id: 'time_elapsed',
    label: 'Temps écoulé',
    icon: 'Clock',
    description: 'Se déclenche après un délai',
    config: ['duration', 'unit', 'since'],
  },
  MANUAL: {
    id: 'manual',
    label: 'Manuel',
    icon: 'MousePointerClick',
    description: 'Déclenchement manuel par un utilisateur',
    config: [],
  },
};

/**
 * Conditions pour les actions conditionnelles
 */
export const CONDITION_OPERATORS = {
  EQUALS: { id: 'equals', label: 'Égal à', symbol: '=' },
  NOT_EQUALS: { id: 'not_equals', label: 'Différent de', symbol: '≠' },
  GREATER_THAN: { id: 'greater_than', label: 'Supérieur à', symbol: '>' },
  LESS_THAN: { id: 'less_than', label: 'Inférieur à', symbol: '<' },
  CONTAINS: { id: 'contains', label: 'Contient', symbol: '⊃' },
  NOT_CONTAINS: { id: 'not_contains', label: 'Ne contient pas', symbol: '⊅' },
  IS_EMPTY: { id: 'is_empty', label: 'Est vide', symbol: '∅' },
  IS_NOT_EMPTY: { id: 'is_not_empty', label: 'N\'est pas vide', symbol: '≠∅' },
};

/**
 * Variables contextuelles disponibles pour personnalisation
 */
export const CONTEXT_VARIABLES = {
  // Variables communes
  USER_FIRSTNAME: { key: '{firstName}', label: 'Prénom', example: 'Marie' },
  USER_LASTNAME: { key: '{lastName}', label: 'Nom', example: 'KOUASSI' },
  USER_EMAIL: { key: '{email}', label: 'Email', example: 'marie@example.com' },
  USER_PHONE: { key: '{phone}', label: 'Téléphone', example: '+225...' },

  // Variables de date
  TODAY: { key: '{today}', label: 'Date du jour', example: '22/12/2024' },
  NOW: { key: '{now}', label: 'Date et heure actuelles', example: '22/12/2024 16:30' },

  // Variables métier
  PROGRAM: { key: '{program}', label: 'Programme', example: 'Bachelor Info' },
  STATUS: { key: '{status}', label: 'Statut actuel', example: 'Qualifié' },
  ASSIGNEE: { key: '{assignee}', label: 'Responsable', example: 'Jean Dupont' },

  // Variables d'organisation
  COMPANY_NAME: { key: '{companyName}', label: 'Nom de l\'organisation', example: 'Epitech Africa' },
  COMPANY_EMAIL: { key: '{companyEmail}', label: 'Email organisation', example: 'contact@epitech.ci' },
  COMPANY_PHONE: { key: '{companyPhone}', label: 'Téléphone organisation', example: '+225...' },
};

/**
 * Classe pour gérer une action automatique
 */
export class AutomationAction {
  constructor(config) {
    this.id = config.id || `action_${Date.now()}`;
    this.type = config.type; // ACTION_TYPES
    this.enabled = config.enabled ?? true;
    this.name = config.name || ACTION_TYPES[config.type]?.label;
    this.delay = config.delay || 0; // Minutes de délai avant exécution
    this.config = config.config || {}; // Configuration spécifique à l'action
    this.order = config.order || 0;
  }

  /**
   * Valide la configuration de l'action
   */
  validate() {
    const actionType = ACTION_TYPES[this.type];
    if (!actionType) {
      return { valid: false, error: 'Type d\'action invalide' };
    }

    // Vérifier les champs requis
    const requiredFields = actionType.fields || [];
    for (const field of requiredFields) {
      if (!this.config[field] && field !== 'attachments') {
        return { valid: false, error: `Champ requis manquant: ${field}` };
      }
    }

    return { valid: true };
  }

  /**
   * Exécute l'action (simulation)
   */
  async execute(context) {
    if (!this.enabled) {
      return { success: false, message: 'Action désactivée' };
    }

    const validation = this.validate();
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Remplacer les variables contextuelles
    const processedConfig = this.replaceVariables(this.config, context);

    // Simulation d'exécution selon le type
    switch (this.type) {
      case 'send_email':
        return this.simulateSendEmail(processedConfig, context);
      case 'send_whatsapp':
        return this.simulateSendWhatsApp(processedConfig, context);
      case 'send_document':
        return this.simulateSendDocument(processedConfig, context);
      case 'create_task':
        return this.simulateCreateTask(processedConfig, context);
      default:
        return { success: true, message: `Action ${this.type} exécutée (simulation)` };
    }
  }

  /**
   * Remplace les variables dans la configuration
   */
  replaceVariables(config, context) {
    const processed = { ...config };

    for (const [key, value] of Object.entries(processed)) {
      if (typeof value === 'string') {
        let newValue = value;

        // Remplacer chaque variable
        for (const [varName, varConfig] of Object.entries(CONTEXT_VARIABLES)) {
          const varKey = varConfig.key;
          if (newValue.includes(varKey)) {
            const contextValue = context[varName.toLowerCase()] || varConfig.example;
            newValue = newValue.replace(new RegExp(varKey, 'g'), contextValue);
          }
        }

        processed[key] = newValue;
      }
    }

    return processed;
  }

  // Méthodes de simulation
  simulateSendEmail(config, context) {
    return { success: true, message: 'Email envoyé', sentAt: new Date().toISOString() };
  }

  simulateSendWhatsApp(config, context) {
    return { success: true, message: 'WhatsApp envoyé', sentAt: new Date().toISOString() };
  }

  simulateSendDocument(config, context) {
    return { success: true, message: 'Document envoyé', documentId: `DOC-${Date.now()}` };
  }

  simulateCreateTask(config, context) {
    return { success: true, message: 'Tâche créée', taskId: `TASK-${Date.now()}` };
  }
}

/**
 * Classe pour gérer un workflow d'automatisation complet
 */
export class AutomationWorkflow {
  constructor(config) {
    this.id = config.id || `workflow_${Date.now()}`;
    this.name = config.name;
    this.description = config.description;
    this.trigger = config.trigger; // TRIGGER_TYPES
    this.actions = (config.actions || []).map(a => new AutomationAction(a));
    this.enabled = config.enabled ?? true;
    this.createdAt = config.createdAt || new Date().toISOString();
    this.updatedAt = config.updatedAt || new Date().toISOString();
  }

  /**
   * Ajoute une action au workflow
   */
  addAction(actionConfig) {
    const action = new AutomationAction({
      ...actionConfig,
      order: this.actions.length,
    });
    this.actions.push(action);
    this.updatedAt = new Date().toISOString();
    return action;
  }

  /**
   * Supprime une action
   */
  removeAction(actionId) {
    this.actions = this.actions.filter(a => a.id !== actionId);
    this.reorderActions();
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Réordonne les actions
   */
  reorderActions() {
    this.actions.forEach((action, index) => {
      action.order = index;
    });
  }

  /**
   * Exécute le workflow
   */
  async execute(context) {
    if (!this.enabled) {
      return { success: false, message: 'Workflow désactivé' };
    }

    const results = [];

    // Trier les actions par ordre
    const sortedActions = [...this.actions].sort((a, b) => a.order - b.order);

    // Exécuter chaque action
    for (const action of sortedActions) {
      if (!action.enabled) {
        continue;
      }

      // Attendre le délai si défini
      if (action.delay > 0) {
        // En production, utiliser un système de queue/scheduler
      }

      const result = await action.execute(context);
      results.push({
        actionId: action.id,
        actionType: action.type,
        ...result,
      });

      // Arrêter si une action échoue
      if (!result.success) {
        console.error(`[WORKFLOW] Erreur action ${action.type}:`, result.error);
        break;
      }
    }

    return {
      success: results.every(r => r.success),
      results,
      executedAt: new Date().toISOString(),
    };
  }
}

/**
 * Utilitaires
 */
export const AutomationUtils = {
  /**
   * Crée un workflow vide
   */
  createEmptyWorkflow(name) {
    return new AutomationWorkflow({
      name,
      description: '',
      trigger: { type: 'status_change', config: {} },
      actions: [],
      enabled: true,
    });
  },

  /**
   * Valide un workflow complet
   */
  validateWorkflow(workflow) {
    const errors = [];

    if (!workflow.name) {
      errors.push('Le nom du workflow est requis');
    }

    if (!workflow.trigger || !workflow.trigger.type) {
      errors.push('Un déclencheur est requis');
    }

    if (!workflow.actions || workflow.actions.length === 0) {
      errors.push('Au moins une action est requise');
    }

    // Valider chaque action
    workflow.actions.forEach((action, index) => {
      const validation = action.validate();
      if (!validation.valid) {
        errors.push(`Action ${index + 1}: ${validation.error}`);
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  },

  /**
   * Exporte un workflow en JSON
   */
  exportWorkflow(workflow) {
    return JSON.stringify(workflow, null, 2);
  },

  /**
   * Importe un workflow depuis JSON
   */
  importWorkflow(json) {
    try {
      const data = JSON.parse(json);
      return new AutomationWorkflow(data);
    } catch (error) {
      throw new Error('Format JSON invalide');
    }
  },
};
