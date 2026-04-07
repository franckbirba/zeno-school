# Reponse Equipe Transformation — Audit Automatisation Zeno

> Pour chaque micro-tache des documents OptiPlan, cette reponse precise :
> - **Ce que Zeno fait deja** (CRM, pipelines, emails, WhatsApp, analytics, portails)
> - **Ce que Zeno peut absorber** (extensions a developper, avec effort estime)
> - **Ce qui reste externe** et comment ca se connecte a Zeno pour le tracking data
>
> **Important** : Les documents proposent HubSpot comme CRM — or Zeno EST le CRM/ERP en place.
> De meme, DocuSeal remplace PandaDoc/DocuSign, et les emails passent par Resend/Sarbacane (deja integres).

---

## Phase 1 — Acquisition (73 micro-taches)

### Canal 1 — Reseaux Sociaux

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 1.1 | Calendrier editorial mensuel | — | **Notion** (existant) | Pas de connexion necessaire |
| 1.2 | Creer visuels (posts, stories) | — | **Canva Pro** Brand Kit | Pas de connexion necessaire |
| 1.3 | Rediger captions et hashtags | — | **Claude API** / ChatGPT | Pas de connexion necessaire |
| 1.4 | Programmer les publications | — | **Metricool Pro** (existant) | CSV export → Zeno Social & SEO (deja en place) |
| 1.5 | Campagnes Meta Ads | — | **Meta Ads Manager** | UTM tags generes par Zeno UTM Builder → attribution dans Zeno |
| 1.6 | Moderer commentaires et DMs | — | **Metricool Inbox** | Pas de connexion necessaire |
| 1.7 | Transferer leads DMs → CRM | **Zeno = le CRM.** Creation candidat via `POST /api/candidates` | — | Direct. Pas besoin de Make ni HubSpot. Le staff saisit dans Zeno ou un webhook recoit le lead. |
| 1.8 | Analyser performances hebdo RS | **Deja dans Zeno.** Social & SEO dashboard avec KPIs reach/engagement/vues par plateforme, sparklines, evolution par semaine | — | Donnees Metricool importees dans Zeno |
| 1.9 | Rapport mensuel RS | **Deja dans Zeno.** Export CSV, top posts, evolution. Metricool auto-envoi en parallele | — | — |

### Canal 2 — Evenements & JDO

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| A1 | Fixer date, reserver lieu | **Zeno Events** — creation evenement, planning | Outlook Calendar pour invitations equipe | — |
| A2 | Creer evenement FB/Eventbrite | — | **Meta** / Eventbrite | UTM Zeno pour tracker les inscrits venant de ces canaux |
| A3 | Campagne ads invitations | — | **Meta Ads Manager** | UTM Zeno |
| A4 | Formulaire inscription + pre-qualification | **Portail Candidat Zeno** remplace Fillout. Formulaire de preinscription integre, directement dans le CRM. | — | Direct — le candidat est cree dans Zeno a la soumission |
| A5 | Emails/SMS rappel inscrits (J-7, J-3, J-1) | **Zeno envoie deja des emails** via Resend/Sarbacane + **WhatsApp** templates. Il manque le **moteur de triggers** (a developper, 2j). | — | Zeno declenche l'envoi sur changement de statut candidat |
| A6 | Supports de presentation | — | **Canva Pro** template master | — |
| A7 | Briefer ambassadeurs | — | **Notion** guide ambassadeur | — |
| A8 | Kit accueil (flyers, rollups) | — | **Canva Pro** + imprimeur | — |
| A9 | QR code inscription salle | **Zeno** — lien permanent vers le portail candidat | — | QR code pointe vers epitech.africa → formulaire Zeno |
| A10 | Formulaire collecte leads tablet | **Portail Candidat Zeno** en mode tablet/mobile | — | Direct dans Zeno |
| B1 | Check-in participants | **A developper dans Zeno** — check-in digital par QR code, MAJ statut "present" (1j) | — | Le candidat passe a "present JDO" dans le pipeline |
| B2 | Saisie walk-in sur place | **Portail Candidat Zeno** — meme formulaire que A10 | — | Direct |
| B3 | Presentation institutionnelle | — | **Canva** / PowerPoint | — |
| B4 | Temoignages etudiants | — | **Canva Video** / Capcut | — |
| B5 | Session Q&A | — | **Mentimeter** | Pas de connexion necessaire |
| B6 | Entretiens individuels post-pres | **Zeno** — fiche candidat consultable en live | — | Notes dans la fiche candidat Zeno |
| B7 | Distribution supports | — | QR code → landing page | — |
| B8 | Photos/videos pour RS | — | **Canva** + smartphone | — |
| C1 | Consolider contacts → CRM | **Automatique.** Si A4/A10 passent par Zeno, les contacts sont deja dans le CRM. | — | Tache eliminee |
| C2 | Email remerciement + lien dossier | **Zeno** — email template via Resend/Sarbacane. Necessite moteur de triggers (meme dev que A5). | — | Trigger : statut "present JDO" → email automatique |
| C3 | Relance SMS/WhatsApp J+3 | **Zeno WhatsApp** — envoi template. Necessite moteur de triggers. | — | Trigger : dossier non commence a J+3 → WhatsApp template |
| C4 | Appel leads chauds | **Zeno** — vue filtree "leads chauds JDO" (scoring IA existant) | — | Tache manuelle assistee par le CRM |
| C5 | Recap JPO sur RS | — | **Metricool** programmation | Donnees importees dans Zeno Social & SEO |
| C6 | MAJ KPIs JPO dashboard | **Deja dans Zeno.** Marketing Dashboard + stats par evenement (a enrichir, 1j) | — | — |
| C7 | Reunion debriefing | KPIs disponibles dans Zeno Dashboard | **Teams** pour la reunion | — |

### Canal 3 — SEO & Site Web

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 3.1 | Audit SEO initial | — | **Semrush** / Ahrefs / Google Search Console | — |
| 3.2 | Mots-cles cibles | — | **Google Search Console** | — |
| 3.3 | Landing pages | Le site **epitech.africa** integre le portail candidat Zeno | **WordPress** / CMS | Formulaires pointent vers Zeno |
| 3.4 | Articles blog SEO | — | **WordPress** + Claude API | — |
| 3.5 | Google My Business | — | **Google My Business** | — |
| 3.6 | Veille e-reputation | — | **Google Alerts** (gratuit) | — |

### Canal 4 — BtoB & Partenariats

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 4.1 | Base prospects BtoB | **Zeno Partners** — gestion contacts entreprises | **Apollo.io** pour enrichissement | Import dans Zeno |
| 4.2 | Pitch deck | — | **Canva Pro** | — |
| 4.3 | Cold email BtoB | **Zeno emails** (Resend/Sarbacane) pour les sequences | — | Direct |
| 4.4 | Qualifier leads BtoB | **Zeno** — scoring IA + pipeline Partners | — | Direct |
| 4.5 | RDV et demos | **A developper dans Zeno** — module prise de RDV integre aux portails (3-5j) | — | Experience unifiee, pas de rupture de parcours |
| 4.6 | Convention / partenariat | **Zeno DocuSeal** — signature electronique deja integree | — | Direct |
| 4.7 | Relance prospects | **Zeno** — moteur de triggers (meme dev que A5) | — | Trigger : inactivite > 14j → email relance |
| 4.8 | MAJ CRM | **Zeno = le CRM.** Notes, interactions, historique. | — | Direct |
| 4.9 | Pipeline BtoB | **Zeno Partners** — pipeline dedie (2j) | — | Direct |
| 4.10 | Rapport mensuel commercial | **Zeno Dashboard** Partners avec KPIs (1j) | — | Direct |

### Canal 5 — Prescripteurs

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 5.1 | Cartographier lycees | **Zeno** — base contacts prescripteurs dans Partners | — | Direct |
| 5.2 | Contacter CPE/proviseurs | **Zeno emails** (Resend/Sarbacane) pour les sequences | — | Direct |
| 5.3 | Interventions en lycees | QR code → **portail candidat Zeno** avec tag source par lycee | — | Attribution automatique par UTM |
| 5.4 | Suivre leads prescripteurs | **A developper** — champ `prescripteur` sur Candidate (0.5j) | — | Filtre + rapport par prescripteur |
| 5.5 | Kit communication prescripteur | — | **Google Drive** / Canva | — |
| 5.6 | Leads par prescripteur | **Zeno** — rapport depuis champ prescripteur (5.4) | — | Direct |
| 5.7 | Rapport trimestriel prescripteur | **Zeno** — email template avec stats | — | Trigger trimestriel |

### Canal 6 — Bouche a Oreille & Ambassadeurs

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 6.1 | Recruter ambassadeurs | **Portail etudiant Zeno** — formulaire candidature | — | Direct |
| 6.2 | Former ambassadeurs | — | **Notion** wiki ambassadeurs | — |
| 6.3 | Kit ambassadeur | — | **Canva** + Google Drive | — |
| 6.4 | Systeme parrainage | **A developper** — champs `referralCode` + `referredBy` (1j) | — | Attribution automatique |
| 6.5 | Animer communaute | **Zeno WhatsApp** pour messages | **WhatsApp Business** groupe | — |
| 6.6 | Mesurer leads parrainage | **Zeno** — tracking via referralCode (6.4) | — | Rapport automatique |
| 6.7 | Valoriser ambassadeurs | **Zeno** — detection seuil + DocuSeal lettre recommandation | — | Direct |

### Workflows Phase 1

| # | Workflow | Reponse Zeno |
|---|---|---|
| WF1 | Lead RS → CRM | **Zeno direct.** `POST /api/candidates` — pas besoin de Make. |
| WF2 | Inscription JPO → CRM + Rappels | **Zeno direct.** Portail candidat → pipeline + triggers email/WhatsApp. |
| WF3 | Post-JPO → Nurturing | **Zeno triggers.** J+1 email auto, J+3 WhatsApp auto, J+5 tache appel. |
| WF4 | Cold email repondu → RDV | **Zeno** — module RDV integre aux portails. |
| WF5 | RDV confirme → Preparation | **Zeno** — envoi auto fiche contact + ressources avant RDV. |
| WF6 | Lead inactif → Relance | **Zeno triggers** — relance sur inactivite > 14j. |
| WF7 | Parrainage → Tracking | **Zeno** — detection code parrain → attribution + notification. |

---

## Phase 3 — Onboarding (42 micro-taches)

### Pre-onboarding (J-14 a J-1)

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| A1.1 | Creer compte Microsoft 365 | — | **M365 Admin** (Epitech FR gere) | Liste etudiants exportee depuis Zeno |
| A1.2 | Envoyer identifiants M365 | **Zeno email** — template automatique | — | Trigger : compte cree → email |
| A1.3 | Email de bienvenue (Directeur) | **Zeno email** — template avec video, liens utiles | — | Trigger : inscription confirmee → email J-14 |
| A1.4 | Guide installation M365 | **Portail etudiant Zeno** — section ressources | — | Self-service |
| A1.5 | Ajouter au canal Teams promo | — | **Power Automate** + Teams Admin | Liste depuis Zeno |
| A1.6 | SMS/WhatsApp bienvenue | **Zeno WhatsApp** template de bienvenue | — | Trigger : inscription confirmee |
| A2.1 | Formulaire administratif | **Portail etudiant Zeno** — formulaire integre | — | Direct dans le dossier |
| A2.2-A2.4 | Reglement + charte + contrat | **Zeno DocuSeal** — enveloppe multi-documents | — | Deja integre |
| A2.5 | Archivage documents signes | **Zeno DocuSeal** webhook → stockage auto | — | Deja en place |
| A2.6 | Relance J+2 si non signe | **Zeno** relances auto + triggers | — | Direct |
| A2.7 | Relance humaine J+5 | **Zeno** — tache assignee auto si non signe | — | Trigger + notification |
| A3.1-A3.4 | Guides M365 | **Portail etudiant Zeno** — tutoriels | — | Self-service |
| A3.5 | Canal Teams #support | — | **Teams** | — |
| A3.6 | Verifier connexion M365 | — | **M365 Admin** / Power Automate | Rapport importable |
| A3.7 | Relance si aucune connexion J+3 | **Zeno email/WhatsApp** relance auto | — | Trigger |
| A4.1-A4.3 | Programme + materiel + plan | **Zeno email** — template J-7 unifie | — | Trigger J-7 |
| A4.4 | Message bienvenue ambassadeurs | **Zeno email** — video integree | — | — |
| A4.5 | Post promo Teams | — | **Teams** + Power Automate | — |
| A4.6 | Questionnaire preferences | **Portail etudiant Zeno** — formulaire | — | Resultats dans le profil |
| A5.1 | Dashboard completion onboarding | **A developper** — dashboard temps reel (2j) | — | Donnees deja dans Zeno |
| A5.2 | Relance etapes manquantes | **Zeno triggers** — segments dynamiques | — | Email/WhatsApp auto |
| A5.3 | Rappel rentree J-3 | **Zeno email/WhatsApp** template | — | Trigger auto |
| A5.4 | Badges et kits | — | Imprimeur | Liste depuis Zeno |
| A5.5 | Checklist materiel | **Zeno Events** — checklist existante | — | Direct |
| A6.1 | Rappel J-1 | **Zeno WhatsApp** template | — | Trigger auto |
| A6.2 | Message Directeur Teams | — | **Teams** | — |
| A6.3 | Verification finale | **Zeno dashboard** (A5.1) | — | Alerte si < 90% |

### Workflows Phase 3

| # | Workflow | Reponse Zeno |
|---|---|---|
| WF-O1 | Inscription → Demarrage onboarding | **Zeno triggers** — sequence J-14 automatique |
| WF-O2 | Sequence J-14 a J-1 | **Zeno triggers** — enchainement auto |
| WF-O3 | Document signe → Archivage | **Zeno DocuSeal** — deja automatise |
| WF-O4 | Formulaire admin → MAJ dossier | **Zeno portail** — MAJ auto du profil |
| WF-O5 | Inactivite M365 → Relance | **Zeno triggers** (necessite import M365) |
| WF-O6 | Quiz valide → Certification | **A evaluer** — quiz dans portail |
| WF-O7 | Enquete satisfaction → Dashboard | **Zeno** — formulaire + dashboard |
| WF-O8 | Fin integration → Phase 4 | **Zeno triggers** — passage auto si KPIs ok |

---

## Phase 5 — Vie Etudiante (45 micro-taches)

### 1.1 — Suivi bien-etre

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 1.1.1 | 1-to-1 mensuels | **A developper** — module RDV integre au portail (meme dev que 4.5) | — | Creneau reserve dans Zeno |
| 1.1.2 | Fiche suivi etudiant | **Zeno Students** — profil avec historique | — | Direct |
| 1.1.3 | Conduire l'entretien | **Zeno** — grille standardisee | — | Saisie directe |
| 1.1.4 | Saisir notes CRM | **Zeno** — notes dans profil | — | Direct |
| 1.1.5 | Escalade si preoccupant | **Zeno triggers** — score ≤ 3 → notification | — | Alerte auto |
| 1.1.6 | Message suivi post-entretien | **Zeno email** template synthese | — | Trigger auto |

### 1.2 — Gestion decrochage

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 1.2.1 | Detection signaux | **Zeno Attendance** + scoring decrochage (2j) | — | Absences > 3j → alerte |
| 1.2.2 | Alerte + notification | **Zeno triggers** — VERT/ORANGE/ROUGE | — | Notification interne |
| 1.2.3 | Contacter etudiant | **Zeno email/WhatsApp** selon niveau | — | Auto ou tache appel |
| 1.2.4 | Entretien accompagnement | **Zeno** — grille dans profil | — | Direct |
| 1.2.5 | Plan accompagnement | **Zeno** — plan + jalons + rappels | — | Taches auto |
| 1.2.6 | Suivi hebdo | **Zeno triggers** — rappel tant que dossier ouvert | — | Direct |
| 1.2.7 | Cloture ou escalade | **Zeno triggers** — 2 workflows | — | Direct |

### 1.3 — Gestion conflits

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 1.3.1 | Formulaire signalement | **Portail etudiant Zeno** — signalement anonyme | — | Direct |
| 1.3.2 | Accuse reception | **Zeno email** auto + numero dossier | — | Trigger |
| 1.3.3 | Entretiens parties | **Zeno** — grille + notes | — | Direct |
| 1.3.4 | Documentation CRM | **Zeno** — acces restreint (roles) | — | Permissions |
| 1.3.5 | Mediation | **Zeno RDV** (module a developper) | — | — |
| 1.3.6 | Accord resolution | **Zeno DocuSeal** — signature electronique | — | Direct |
| 1.3.7 | Suivi J+15/J+30 | **Zeno triggers** — taches auto | — | Direct |

### 2.1 — Evenements Campus

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 2.1.1 | Calendrier evenementiel | **Zeno Events** | — | Direct |
| 2.1.2 | Creer evenement + annonce | **Zeno Events** + triggers | **Teams** annonce interne | — |
| 2.1.3 | Communication multi-canal | **Zeno email/WhatsApp** | **Metricool** pour RS | — |
| 2.1.4 | Inscriptions jauge limitee | **Portail etudiant Zeno** | — | Direct |
| 2.1.5 | Logistique checklist | **Zeno Events** checklist | — | Direct |
| 2.1.6 | Rappels J-2 et J-1 | **Zeno triggers** auto | — | Direct |
| 2.1.7 | Photos/videos RS | — | **Canva** + smartphone | — |
| 2.1.8 | Recap RS J+1 | — | **Metricool** | Import Zeno |
| 2.1.9 | Feedbacks post-event | **Portail etudiant Zeno** — formulaire | — | Dashboard |
| 2.1.10 | Archivage | **Zeno** — fichiers evenement | — | Direct |

### 2.2 — Clubs & Afrikedutech

| # | Micro-tache | Reponse Zeno | Outil externe | Connexion Zeno |
|---|---|---|---|---|
| 2.2.1-2.2.5 | Clubs (creation, budget, CR, com) | **Partiellement Zeno** — formulaires portail. Budget dans Finance. | **Teams** canaux, **Canva** com | — |
| 2.5.1-2.5.10 | Afrikedutech (volontariat, ateliers, impact) | **Zeno** — formulaires, events, partners, DocuSeal attestations | **Canva** visuels, **Teams** inter-campus | Dashboard impact a developper (1-2j) |

---

## Synthese — Capacites Zeno en place

| Capacite | Module Zeno | Remplace |
|---|---|---|
| CRM candidats/etudiants/alumni/partenaires | Candidates, Students, Alumni, Partners | HubSpot CRM |
| Pipeline admissions (Kanban + scoring IA) | Admissions | HubSpot Pipeline |
| Envoi emails (routage intelligent multi-provider) | Resend + Sarbacane + Mailchimp | Brevo, Sendinblue |
| WhatsApp Cloud API (templates, tracking) | WhatsApp integration | Brevo SMS |
| Signature electronique | DocuSeal (webhooks, archivage auto) | PandaDoc, DocuSign |
| Portails (candidat, etudiant, parent, partenaire) | Portails Zeno | Fillout, Calendly |
| Evenements et logistique | Events | Eventbrite (partiellement) |
| Analytics site web | GA4 API | Google Looker Studio |
| Social & SEO dashboard | Metricool import + dataviz | HubSpot Reports |
| UTM Builder + attribution | UTM Builder | HubSpot UTM |
| Marketing Dashboard / Funnels / Personas | Marketing module | HubSpot Reports |
| Attendance / presences | Attendance | Excel |
| Finance / paiements | Finance | — |
| Orchestration workflows | API + triggers (a finaliser) | Make (Integromat) |

---

## Extensions a developper

| Extension | Effort | Taches debloquees |
|---|---|---|
| **Moteur de triggers** (statut → email/WhatsApp auto) | 2-3j | ~40% des taches des 3 phases |
| **Champ `prescripteur`** sur Candidate | 0.5j | 5.4, 5.6, 5.7 |
| **Champs `referralCode` + `referredBy`** | 1j | 6.4, 6.6, WF7 |
| **Check-in digital JDO** | 1j | B1, B2 |
| **Stats par evenement** | 1j | C6, C7 |
| **Module prise de RDV** dans portails | 3-5j | 4.5, 1.1.1, WF4, WF5 |
| **Dashboard completion onboarding** | 2j | A5.1, A6.3 |
| **Scoring decrochage** | 2j | 1.2.1, 1.2.2 |
| **Pipeline Partners B2B** | 2j | 4.9, 4.10 |
| **Dashboard impact Afrikedutech** | 1-2j | 2.5.7 |
| **Total** | **~16-20j** | |

---

## Outils externes confirmes

| Outil | Usage | Connexion Zeno |
|---|---|---|
| **Metricool** | Programmation posts RS | CSV → Zeno Social & SEO |
| **Canva Pro** | Design visuels | Pas de connexion directe |
| **Meta Ads Manager** | Campagnes pub | UTM Zeno |
| **Google Search Console** | SEO | Consultation parallele |
| **Google Alerts** | Veille (gratuit) | — |
| **Mentimeter** | Q&A live | — |
| **Notion** | Wiki, guides internes | — |
| **Microsoft Teams** | Communication interne | — |
| **Power Automate** | Automatisation M365 | Listes depuis Zeno |
| **Apollo.io** | Enrichissement BtoB (optionnel) | Import Zeno |
| **Fournisseur SMS Afrique** | SMS groupes | A integrer (futur) |

---

## Architecture cible

```
                        ┌─────────────────────────────┐
                        │         ZENO (hub)           │
                        │                              │
                        │  CRM · Pipeline · Portails   │
                        │  Email · WhatsApp · DocuSeal  │
                        │  Events · Analytics · Triggers│
                        └──────────┬───────────────────┘
                                   │
              ┌────────────────────┼────────────────────┐
              │                    │                     │
     ┌────────▼────────┐  ┌───────▼───────┐  ┌─────────▼────────┐
     │  Entrees         │  │  Sorties       │  │  Parallele       │
     │                  │  │                │  │  (pas connecte)  │
     │ epitech.africa   │  │ Resend/Sarba   │  │                  │
     │ (portail candidat│  │ (emails)       │  │ Notion (wiki)    │
     │  → Zeno API)     │  │                │  │ Canva (design)   │
     │                  │  │ WhatsApp Cloud │  │ Mentimeter (Q&A) │
     │ Metricool        │  │ (templates)    │  │ Google Alerts    │
     │ (CSV → Social)   │  │                │  │ Semrush (SEO)    │
     │                  │  │ DocuSeal       │  │ Teams (comm)     │
     │ GA4 API          │  │ (signatures)   │  │                  │
     │ (analytics)      │  │                │  │                  │
     └─────────────────┘  └────────────────┘  └──────────────────┘
```

---

## Impact estime (3 phases)

| Indicateur | Avant | Apres |
|---|---|---|
| Taches automatisees | ~2/160 (1%) | ~55/160 (34%) |
| Taches semi-auto (humain + Zeno) | ~20/160 | ~75/160 |
| Taches 100% manuelles | ~138/160 | ~30/160 |
| Outils externes | ~15+ proposes | 7-8 confirmes |
| Delai lead → 1er contact | Variable (jours) | <2h |

---

*Mis a jour le 12 mars 2026 — analyse des documents OptiPlan Phase 1 (73), Phase 3 (42) et Phase 5 (45), croisee avec Zeno en production. Revu avec l'equipe technique.*
