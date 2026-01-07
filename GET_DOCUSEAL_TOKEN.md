# Récupérer votre API Token DocuSeal

## 🎯 Étape par étape

### 1. Accéder à la page API Token

Sur DocuSeal, allez dans :
```
http://localhost:3000/settings/api
```

OU

1. Cliquez sur votre profil (coin supérieur droit)
2. **Settings**
3. Dans le menu de gauche, cherchez **"API"** ou **"Developer"** ou **"API Token"**

### 2. Section "API Token" ou "Access Token"

Vous devriez voir :
- Un champ pour afficher le token (caché par défaut avec des `••••••`)
- Un bouton **"Show"** ou **"Reveal"** ou une icône 👁️
- Une demande de confirmation par mot de passe

### 3. Entrer votre mot de passe

1. Cliquez sur **"Show"** / **"Reveal"** / 👁️
2. Une popup vous demande votre **mot de passe**
3. Entrez le mot de passe que vous avez utilisé pour créer votre compte DocuSeal
4. Validez

### 4. Copier le token

Une fois révélé, le token s'affiche :
```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwic2NwIjoidXNlciIsImF1ZCI6bnVsbCwiaWF0IjoxNjk5OTk5OTk5LCJleHAiOm51bGwsImp0aSI6IjEyMzQ1Njc4OTAifQ.xxxxxxxxxxxxxxxxxxxxx
```

1. Cliquez sur le bouton **"Copy"** à côté du token
2. OU sélectionnez tout le texte et copiez-le manuellement (Ctrl+C / Cmd+C)

⚠️ **Important** :
- C'est un **JWT token** très long (plusieurs lignes)
- Copiez-le **entièrement**, du premier `ey` jusqu'à la fin
- Ne laissez pas d'espaces avant/après

### 5. Coller dans l'application Epitech

1. Allez sur http://localhost:8081
2. **Paramètres** → **Intégrations**
3. Section **DocuSeal** :
   - **Base URL** : `http://localhost:3000`
   - **API Key** : collez le token copié
4. Cliquez **Enregistrer**

### 6. Tester

1. Allez dans **CRM & Documents**
2. Onglet **Templates**
3. Cliquez **Sync Templates**
4. Si ça fonctionne : ✅ "X templates synchronisés"

---

## 🔧 Alternative : Récupération via Docker (si problème)

Si la méthode par l'interface ne fonctionne pas :

### Méthode 1 : Via la console Rails

```bash
docker-compose exec docuseal rails runner "puts User.first.access_token.token"
```

### Méthode 2 : Via la console interactive

```bash
docker-compose exec docuseal rails console
```

Puis dans la console :
```ruby
user = User.first
puts user.access_token.token
exit
```

### Méthode 3 : Via PostgreSQL

```bash
docker-compose exec postgres psql -U docuseal -d docuseal
```

Puis dans psql :
```sql
SELECT token FROM access_tokens WHERE user_id = 1;
\q
```

---

## ❓ FAQ

### Le token n'apparaît pas même après avoir entré le mot de passe

- Vérifiez que vous êtes bien sur la bonne page : `/settings/api`
- Rechargez la page (F5)
- Essayez avec un autre navigateur
- Utilisez la méthode Docker en alternative

### Le mot de passe est refusé

- Vérifiez que vous utilisez le bon mot de passe (celui de connexion DocuSeal)
- Essayez de vous déconnecter et reconnecter
- Réinitialisez votre mot de passe si nécessaire

### Le token est trop long / ne rentre pas

- C'est normal ! Les JWT tokens font plusieurs centaines de caractères
- Copiez-collez tout le texte d'un coup
- Ne le tapez pas manuellement

### Erreur "Invalid token" dans l'app Epitech

- Vérifiez qu'il n'y a pas d'espaces avant/après le token
- Assurez-vous d'avoir copié le token **entier**
- Vérifiez que la Base URL est bien `http://localhost:3000`
- Régénérez un nouveau token si besoin

---

## 🎉 C'est fait !

Une fois le token configuré, vous pouvez :
✅ Synchroniser vos templates depuis DocuSeal
✅ Envoyer des contrats en un clic
✅ Suivre les statuts de signature
✅ Gérer vos contacts et documents

Tout cela sans jamais quitter l'application Epitech !
