# Intégration DocuSeal avec le CRM

Ce document explique comment configurer DocuSeal pour utiliser les champs du CRM lors de la création de templates de documents.

## 1. Endpoint Backend Disponible

### GET `/api/contacts/fields`

Retourne la liste de tous les champs disponibles dans le modèle Contact.

**URL complète**: `http://localhost:3001/api/contacts/fields` (développement)
**URL production**: `https://votre-domaine.com/api/contacts/fields`

**Réponse exemple**:
```json
{
  "fields": [
    {
      "name": "firstName",
      "label": "Prénom",
      "type": "string",
      "category": "base"
    },
    {
      "name": "email",
      "label": "Email",
      "type": "email",
      "category": "base"
    }
    // ... 50+ autres champs
  ],
  "categories": {
    "base": "Informations de base",
    "personal": "Informations personnelles",
    "address": "Adresse",
    "professional": "Informations professionnelles",
    "guardian": "Représentant légal",
    "financial": "Représentant financier",
    "metadata": "Métadonnées"
  }
}
```

## 2. Configuration de DocuSeal

### Option A : Configuration via l'interface DocuSeal

1. **Accéder aux paramètres de DocuSeal**
   - Se connecter à votre instance DocuSeal
   - Aller dans `Settings` → `Integrations` → `Custom Fields`

2. **Ajouter l'endpoint CRM**
   - URL: `http://localhost:3001/api/contacts/fields`
   - Method: `GET`
   - Authentication: Aucune (ou ajoutez un token si nécessaire)

3. **Mapper les champs lors de la création d'un template**
   - Créer ou éditer un template PDF
   - Lors de l'ajout d'un champ, sélectionner "Import from CRM"
   - DocuSeal affichera la liste des champs disponibles
   - Sélectionner le champ souhaité (ex: `firstName`, `email`, etc.)

### Option B : Configuration via l'API DocuSeal

Si DocuSeal supporte la configuration par API :

```bash
curl -X POST https://docuseal.yourdomain.com/api/v1/integrations \
  -H "Authorization: Bearer YOUR_DOCUSEAL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "crm",
    "name": "Epitech CRM",
    "endpoint": "http://localhost:3001/api/contacts/fields",
    "method": "GET"
  }'
```

## 3. Utilisation lors de la création de templates

### Étape 1 : Upload du PDF
1. Uploader votre document PDF dans DocuSeal
2. Passer en mode "Edit Template"

### Étape 2 : Ajouter des champs
1. Cliquer sur "Add Field" ou glisser-déposer des champs
2. Pour chaque champ :
   - Choisir le type (Text, Email, Date, etc.)
   - Cliquer sur "Map to CRM Field"
   - Sélectionner le champ dans la liste (organisée par catégorie)
   - Exemple :
     * Champ "Nom" → mapper avec `lastName`
     * Champ "Email" → mapper avec `email`
     * Champ "Date de naissance" → mapper avec `birthDate`

### Étape 3 : Sauvegarder le template
1. Sauvegarder le template avec tous les mappings
2. Le template est maintenant prêt à être utilisé

## 4. Envoi de documents pré-remplis

Lorsque vous envoyez un document à un contact depuis le CRM :

```javascript
// Dans votre code frontend (CRM.jsx)
const sendDocumentToContact = async (contactId, templateId) => {
  // 1. Récupérer les données du contact
  const contact = await fetch(`/api/contacts/${contactId}`).then(r => r.json());

  // 2. Envoyer à DocuSeal avec les données pré-remplies
  await fetch('https://docuseal.yourdomain.com/api/v1/submissions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_DOCUSEAL_API_KEY',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      template_id: templateId,
      recipients: [{
        email: contact.email,
        fields: {
          firstName: contact.firstName,
          lastName: contact.lastName,
          email: contact.email,
          phone: contact.phone,
          birthDate: contact.birthDate,
          nationality: contact.nationality,
          // ... tous les autres champs mappés
        }
      }]
    })
  });
};
```

## 5. Champs disponibles

### Informations de base (base)
- `firstName` - Prénom
- `lastName` - Nom
- `email` - Email
- `phone` - Téléphone
- `alternatePhone` - Téléphone alternatif
- `whatsapp` - WhatsApp

### Informations personnelles (personal)
- `gender` - Genre
- `birthDate` - Date de naissance
- `birthPlace` - Lieu de naissance
- `nationality` - Nationalité
- `studentNumber` - Numéro étudiant
- `maritalStatus` - Situation matrimoniale

### Adresse (address)
- `address.street` - Rue
- `address.city` - Ville
- `address.country` - Pays
- `address.postalCode` - Code postal

### Informations professionnelles (professional)
- `company` - Entreprise
- `position` - Poste

### Représentant légal (guardian)
- `legalGuardian.firstName` - Prénom
- `legalGuardian.lastName` - Nom
- `legalGuardian.email` - Email
- `legalGuardian.phone` - Téléphone
- `legalGuardian.address.street` - Rue
- `legalGuardian.address.city` - Ville
- (et autres champs...)

### Représentant financier (financial)
- `financialGuardian.firstName` - Prénom
- `financialGuardian.lastName` - Nom
- `financialGuardian.email` - Email
- `financialGuardian.phone` - Téléphone
- (et autres champs...)

## 6. Sécurisation (Pour production)

### Ajouter une authentification à l'endpoint

Modifier `/server/src/routes/contacts.js` :

```javascript
// Ajouter un middleware d'authentification
const authenticateDocuSeal = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (apiKey === process.env.DOCUSEAL_API_KEY) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized' });
  }
};

// Protéger la route
router.get('/fields', authenticateDocuSeal, async (req, res) => {
  // ... code existant
});
```

Puis dans DocuSeal, ajouter le header :
```
X-API-Key: votre-clé-secrète
```

## 7. Troubleshooting

### L'endpoint ne répond pas
```bash
# Tester l'endpoint manuellement
curl http://localhost:3001/api/contacts/fields

# Vérifier que le serveur backend est démarré
lsof -i:3001
```

### Les champs ne s'affichent pas dans DocuSeal
1. Vérifier que l'URL est correcte
2. Vérifier les CORS si DocuSeal est sur un autre domaine
3. Regarder les logs de DocuSeal et du backend

### Ajouter CORS si nécessaire

Dans `/server/src/index.js` :

```javascript
app.use(cors({
  origin: 'https://your-docuseal-domain.com',
  credentials: true
}));
```

## 8. Prochaines étapes

1. ✅ Endpoint `/api/contacts/fields` créé
2. ⏳ Configurer DocuSeal pour utiliser cet endpoint
3. ⏳ Créer vos premiers templates avec mapping
4. ⏳ Tester l'envoi de documents pré-remplis
5. ⏳ Ajouter l'authentification pour la production
