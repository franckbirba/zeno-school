# Configuration DocuSeal - Guide Complet

## 🚀 Première Connexion à DocuSeal

### 1. Accéder à DocuSeal

Ouvrez votre navigateur et allez sur :
```
http://localhost:3000
```

### 2. Créer votre compte administrateur

Lors de la première visite, vous verrez un formulaire d'inscription :

- **Email** : Votre email admin (ex: admin@epitech.ci)
- **Password** : Choisissez un mot de passe fort
- **Name** : Votre nom complet

Cliquez sur **Sign Up** ou **Create Account**.

## 🔑 Récupérer votre API Key

### Étape 1 : Se connecter

Connectez-vous avec vos identifiants créés précédemment.

### Étape 2 : Accéder aux paramètres

Une fois connecté :

1. Cliquez sur votre **profil** (en haut à droite)
2. Sélectionnez **Settings** dans le menu déroulant

OU

1. Cliquez directement sur l'icône ⚙️ **Settings** dans la barre latérale

### Étape 3 : Accéder à l'API Key

⚠️ **Important** : Ne confondez pas "API and Embedding" (Pro) avec "API Key" (gratuit)

**Méthode 1 : Via l'interface Settings**

1. Dans DocuSeal, allez dans **Settings**
2. Cherchez la section **"API Key"** ou **"Developer"** (PAS "API and Embedding")
3. Vous devriez voir votre API Key déjà générée automatiquement

**Méthode 2 : Accès direct via URL**

Allez directement sur :
```
http://localhost:3000/settings/profile
```
Ou
```
http://localhost:3000/api_settings
```

**Méthode 3 : Via les variables d'environnement Docker**

Si l'interface ne montre pas l'API Key, vous pouvez la générer via la console Docker :

```bash
docker-compose exec docuseal rails console

# Dans la console Rails :
user = User.first
api_key = user.access_token.token
puts api_key
exit
```

### Étape 4 : Copier la clé

L'API Key est généralement :
- Affichée dans votre profil utilisateur
- Ou accessible via un bouton "Show API Key" / "Reveal"
- Format : `ey...` (token JWT) ou `dsk_...` selon la version

### Étape 5 : Format de la clé

⚠️ **Important** : DocuSeal open-source utilise un **Bearer Token** (pas une clé préfixée `dsk_`)

Format typique :
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJleHAiOjE3MzY3ODQwMDB9.xxxxxxxxxxxxxxxxxxxxx
```

C'est un **JWT token** qui sert d'API Key.

## 📝 Configuration dans l'Application Epitech

### Option 1 : Via l'interface web

1. Connectez-vous à l'application Epitech : http://localhost:8081
2. Allez dans **Paramètres** → **Intégrations**
3. Trouvez la section **DocuSeal**
4. Remplissez les champs :
   - **Base URL** : `http://localhost:3000` (pour accès depuis le navigateur)
     - OU `http://docuseal:3000` (pour accès depuis le conteneur Docker)
   - **API Key** : Collez la clé copiée précédemment
5. Cliquez sur **Enregistrer**

### Option 2 : Configuration manuelle dans le code

Si nécessaire, vous pouvez aussi configurer directement dans le code :

```javascript
// Dans src/services/integrations.js ou via le store
import { configureIntegrations } from './services/integrations';

configureIntegrations({
  docuseal: {
    baseUrl: 'http://localhost:3000',
    apiKey: 'dsk_votre_cle_ici',
  }
});
```

## ✅ Vérification de la Configuration

### Test 1 : Synchroniser les templates

1. Dans l'app Epitech, allez dans **CRM & Documents**
2. Cliquez sur l'onglet **Templates**
3. Cliquez sur **Sync Templates**
4. Si la configuration est correcte, vous verrez : "X templates synchronisés depuis DocuSeal"

### Test 2 : Créer un template de test

1. Allez sur DocuSeal : http://localhost:3000
2. Cliquez sur **Templates** ou **New Template**
3. Uploadez un PDF ou créez un template
4. Ajoutez des champs (nom, signature, etc.)
5. Sauvegardez le template
6. Retournez dans l'app Epitech
7. Cliquez sur **Sync Templates**
8. Votre nouveau template devrait apparaître !

## 🔧 Dépannage

### Erreur : "DocuSeal non configuré"

- Vérifiez que vous avez bien enregistré l'API Key dans **Paramètres** → **Intégrations**
- Vérifiez que la Base URL est correcte

### Erreur : "Network Error" ou "Failed to fetch"

- Vérifiez que DocuSeal est bien démarré : `docker-compose ps`
- Vérifiez que vous pouvez accéder à http://localhost:3000 dans votre navigateur
- Si vous êtes dans Docker, utilisez `http://docuseal:3000`
- Si vous êtes dans le navigateur, utilisez `http://localhost:3000`

### Erreur : "Unauthorized" ou "Invalid API Key"

- Votre API Key est peut-être incorrecte
- Regénérez une nouvelle clé dans DocuSeal
- Vérifiez qu'il n'y a pas d'espaces avant/après la clé

### Je ne trouve pas l'API Key dans l'interface

**Solution 1 : Récupérer via Docker CLI**

```bash
# Méthode rapide - Récupérer l'API Key via la console Rails
docker-compose exec docuseal rails runner "puts User.first.access_token.token"
```

Copiez le token affiché.

**Solution 2 : Créer un nouveau token via API**

```bash
# Se connecter et obtenir un token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "votre-email@example.com",
    "password": "votre-mot-de-passe"
  }'
```

**Solution 3 : Vérifier dans la base de données**

```bash
docker-compose exec postgres psql -U docuseal -d docuseal -c "SELECT token FROM access_tokens WHERE user_id = 1;"
```

### L'API Key vs API and Embedding

- **"API and Embedding"** (capture d'écran) = Fonctionnalité Pro pour iframe embedding
- **"API Key" / Bearer Token** = Gratuit, pour les appels REST API

Nous utilisons l'**API REST** (gratuite), pas l'embedding.

## 📚 Ressources

- **DocuSeal local** : http://localhost:3000
- **Application Epitech** : http://localhost:8081
- **Documentation DocuSeal API** : https://www.docuseal.co/docs/api
- **Logs Docker** : `docker-compose logs docuseal`

## 🎯 Prochaines Étapes

Une fois votre API Key configurée :

1. ✅ Créez vos templates de contrats sur DocuSeal
2. ✅ Synchronisez-les dans l'app Epitech
3. ✅ Importez vos étudiants comme contacts (bouton "Importer Étudiants")
4. ✅ Envoyez votre premier contrat en un clic !

## 🔒 Sécurité

- ⚠️ Ne partagez **JAMAIS** votre API Key publiquement
- 🔄 Régénérez une nouvelle clé si vous pensez qu'elle a été compromise
- 💾 Sauvegardez votre clé dans un gestionnaire de mots de passe sécurisé
- 🔐 En production, utilisez des variables d'environnement chiffrées
