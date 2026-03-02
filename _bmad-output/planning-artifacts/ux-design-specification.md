---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
completedAt: 2026-02-22
inputDocuments:
  - "_bmad-output/planning-artifacts/product-brief-patrimo-2026-01-18.md"
  - "_bmad-output/planning-artifacts/prd-patrimo-2026-02-18.md"
date: 2026-02-19
project: Patrimo
author: Ivan
status: complete
---

# UX Design Specification Patrimo

**Author:** Ivan
**Date:** 2026-02-19

---

<!-- UX design content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

### Project Vision

Patrimo est une plateforme SaaS de gestion d'assets d'entreprise conçue pour éliminer le chaos des inventaires Excel dans les PME africaines et marchés émergents. L'approche UX repose sur trois piliers:

1. **Réponses Instantanées** - Transformer 2h de recherche Excel en <30 secondes (IA + BI)
2. **Fluidité Opérationnelle** - Enregistrements et attributions sans friction (vs rigidité Excel)
3. **Empowerment Multi-Niveaux** - De l'employé (signalement) au gestionnaire (BI) à la direction (rapports stratégiques)

L'architecture dual (Web admin + Mobile terrain) permet de servir des contextes d'usage complémentaires: Web pour la puissance et contrôle, Mobile pour la mobilité et simplicité.

### Target Users

**Persona Primaire: Amadou - Gestionnaire Patrimoine IT (PME 50-80 employés)**

- **Contexte**: Bureau (connexion stable), déplacements entrepôt occasionnels
- **Devices**: Windows laptop (préféré) + Android phone
- **Pain Points Hebdomadaires**:
  - Impossibilité répondre rapidement à la Direction
  - Recherche équipements spécifiques laborieuse
  - Inventaires manuels chronophages
- **Moment "Aha!"**: Dashboard visuel + Réponses IA instantanées + Fluidité enregistrements
- **Usage Pattern**: Web 80% (bureau), Mobile 20% (terrain)

**Persona Secondaire: Direction Patrimoine (Grandes entreprises 200+ employés)**

- **Contexte**: Multi-device (desktop prioritaire)
- **Pain Points**: Reporting complexe (2-3 jours collecte manuelle), achats redondants
- **Moment "Aha!"**: BI exhaustive accessible instantanément
- **Usage Pattern**: Web 90%, Mobile 10% (BI consultation opportuniste)

**Persona Tertiaire: Employés (Utilisateurs finaux équipements)**

- **Contexte**: Mobile majoritaire (Android/iOS mix)
- **Pain Points**: Signalement problèmes complexe (emails/appels à IT)
- **Moment "Aha!"**: Signalement problème interactif simple
- **Usage Pattern**: Mobile 95% ("Mes Équipements", Signalement)

### Key Design Challenges

**Challenge #1: Balance Web Puissance vs Mobile Simplicité**

Distribution fonctionnelle asymétrique (Web = toutes features vs Mobile = subset terrain) nécessite design systems cohérents mais patterns adaptés aux contextes. Web privilégie densité information et configurations avancées (permissions, workflows), Mobile optimise touch interactions et offline partiel.

**Solution UX**: 
- Design tokens partagés (couleurs, typographie, spacing)
- Patterns divergents assumés (Web: multi-colonnes/shortcuts, Mobile: bottom sheets/swipes)
- Progressive disclosure Web (maîtrise bases onboarding, découverte avancée post)

**Challenge #2: Time-to-Value <30min malgré Complexité Features**

Onboarding doit atteindre premier moment "Aha!" (dashboard BI) en <30min alors que plateforme offre dizaines de features (attributions, workflows, QR, rapports, IA, etc.).

**Solution UX**:
- Onboarding guided Job-to-be-Done centré (Amadou: "Voir premier dashboard" → 5 assets min)
- Configs avancées découvertes progressivement (tooltips, empty states éducatifs)
- Fast tracks personas (Gestionnaire ≠ Employé ≠ Direction)

**Challenge #3: BI Consultation Hebdomadaire (North Star 80%)**

Dashboard BI doit devenir habitude addictive pour atteindre métrique critique (80% clients BI hebdo = prédicteur rétention). Si BI ignorée = churn risk élevé.

**Solution UX**:
- Dashboard = Homepage (premier écran après login)
- Insights visuels immédiats (anomalies, couleurs, tendances)
- Variété widgets personnalisables (éviter monotonie)
- Notifications intelligentes ("Votre BI hebdo est prête")

**Challenge #4: QR Codes Dual-Experience (Lecteur USB Web vs Caméra Mobile)**

Web utilise lecteur externe USB (input indirect) vs Mobile caméra native (contrôle direct). Expériences fondamentalement différentes nécessitent patterns UX distincts.

**Solution UX**:
- Web: Focus auto champ + Message "En attente scan lecteur QR..." (affordance claire)
- Mobile: Overlay guide visuel caméra (cadrage + feedback vibration)
- Fallback universel: Saisie manuelle ID asset (robustesse)

**Challenge #5: Offline Partiel Mobile (Inventaire + Enregistrement uniquement)**

Contrairement à offline-first total, seules certaines features fonctionnent offline (inventaire, enregistrement assets). Sync flexible mais états réseau doivent être transparents.

**Solution UX**:
- Indicateurs état permanent: Online ✅ / Offline 📶 / Syncing ⟳
- Features offline désactivées avec explication contextuelle (pas frustration silencieuse)
- Queued actions visibles liste (transparence sync pending)

### Design Opportunities

**Opportunity #1: Fluidité Enregistrement/Attribution (Competitive Edge vs Excel)**

Les utilisateurs valorisent explicitement "fluidité vs rigidité Excel" comme déclencheur adoption. Optimiser workflows CRUD assets = différenciateur perçu.

**Design Explorations**:
- Formulaires intelligents (champs JSONB dynamiques selon catégorie)
- Scan QR → Auto-fill maximum infos (serial number, modèle, etc.)
- Attributions rapides: 3 clics max (Asset → User autocomplete → Confirm)
- Feedback micro-interactions (animations succès, notifications toast)

**Opportunity #2: Signalement Problème Employés (Empowerment + Engagement)**

Employés valorisent capacité signaler problèmes interactivement (vs emails/appels IT). Feature simple mais impact engagement fort.

**Design Explorations**:
- Bouton "Signaler Problème" prominent chaque asset (couleur accent)
- Workflow ultra-simplifié: Photo équipement + Description texte → Envoyer
- Notification technicien automatique + Création ticket
- Suivi statut transparent timeline ("Réparation en cours", "Résolu")

**Opportunity #3: Réponses Instantanées IA Conversationnelle (Moment "Aha!" Core)**

Transformation temps réponse 2h Excel → <30s Patrimo = moment "Aha!" décisif. Magnifier cette expérience = driver adoption.

**Design Explorations**:
- Search bar intelligente homepage (prominence maximale)
- Suggestions auto-complete contextuelles (queries fréquentes)
- Résultats visuels enrichis (pas simple liste: charts, highlights, actions rapides)
- "Did you mean...?" si query ambiguë (tolérance erreurs)

**Opportunity #4: Multi-Device Seamless (Direction + Amadou patterns)**

Direction multi-device et Amadou Web+Mobile = besoin continuité sessions cross-device. Différenciateur expérience vs concurrents desktop-only.

**Design Explorations**:
- Session state partagée (commencer tâche bureau → finir mobile seamless)
- Notifications cross-device sync (dismiss web = dismiss mobile automatique)
- Responsive adaptatif (pas shrink desktop: repenser layouts mobiles)
- Handoff explicite? ("Continuer sur mobile" QR code web → app)

## Core User Experience

### Defining Experience

Patrimo repose sur un **dashboard-first, action-ready** paradigme où l'utilisateur accède instantanément à l'intelligence (BI) tout en conservant les actions critiques à portée de main. L'expérience centrale combine trois piliers indissociables:

1. **Visibilité Intelligente** - Dashboard BI comme homepage permanente, alimenté par données temps réel, avec alertes hiérarchisées (prioritaires au dashboard, infos dans zone notifications)

2. **Réactivité Instantanée** - Search bar IA prominence maximale pour transformation temps réponse (2h Excel → <30s Patrimo), modal plein écran focus total

3. **Fluidité Opérationnelle** - Actions rapides permanentes (enregistrement, attribution) avec workflows optimisés (création asset → redirection auto fiche QR ready)

L'expérience signature est: **"Voir, comprendre, agir en moins de 30 secondes."**

Concrètement, l'utilisateur arrive sur un dashboard BI utile immédiatement, détecte une anomalie prioritaire, puis lance une action opérationnelle (attribuer, enregistrer, signaler) sans friction.

La boucle produit qui doit devenir un réflexe:

**Dashboard → Alerte/Question IA → Action rapide → Confirmation → Retour dashboard**

Cette mécanique remplace le chaos Excel par une sensation de contrôle immédiat.

### User Mental Model

Les utilisateurs viennent d'un monde "inventaire manuel + mémoire humaine + fichiers dispersés". Leur modèle mental initial:

- "Je dois chercher longtemps pour être sûr."
- "Les données ne sont jamais totalement fiables."
- "Une action administrative prend plusieurs écrans et validations."

Patrimo doit installer un nouveau repère:

- "Si j'ai une question patrimoine, je commence par le dashboard ou la search IA."
- "Si je dois agir, j'ai une action rapide visible tout de suite."
- "Chaque action laisse une trace exploitable."

### Success Criteria

L'expérience cœur est réussie si:

1. **Réponse ultra-rapide** - L'utilisateur obtient une réponse utile en <30 secondes (BI ou IA).
2. **Action sans friction** - Attribution ou enregistrement réalisable en quelques interactions (objectif 3 clics web, flow court mobile).
3. **Confiance immédiate** - Feedback clair après action (toast/état/timeline), sans ambiguïté sur "ce qui s'est passé".
4. **Retour naturel au pilotage** - Après l'action, le dashboard reste la base de décision.

### Novel UX Patterns

Patrimo combine patterns établis et innovation ciblée:

- **Patterns établis (à conserver):** dashboard KPI, actions contextuelles, formulaires guidés, notifications hiérarchisées.
- **Patterns différenciants (à accentuer):**
  - Search IA conversationnelle comme raccourci décisionnel
  - Dual QR experience Web (lecteur USB) / Mobile (caméra native)
  - Statuts online/offline/sync visibles en permanence sur mobile terrain

La stratégie n'est pas d'inventer partout, mais d'innover là où la valeur métier est la plus forte.

### Experience Mechanics

**1. Initiation**
- Web: arrivée directe sur dashboard + search bar IA visible + alertes prioritaires.
- Mobile: accès rapide "Mes Équipements", Scan QR, Signaler Problème.

**2. Interaction**
- Question utilisateur ("Qui a un laptop i7 ?") ou déclenchement action ("Attribuer asset").
- Le système propose des résultats/actionnables immédiatement.

**3. Feedback**
- Réponse visuelle claire (liste enrichie, indicateurs, statut).
- Confirmation explicite après action (toast + changement d'état + historique).

**4. Completion**
- L'utilisateur sait qu'il a réussi car l'état global est mis à jour.
- Le prochain geste est évident (retour dashboard, action suivante suggérée).

### Platform Strategy

**Application Web (Administration & Puissance)**

Plateforme primaire pour gestionnaires patrimoine, direction, et DAF. Contient TOUTES les fonctionnalités sauf offline:

- Dashboard BI complet (widgets personnalisables, drill-down analytics)
- Administration avancée (permissions, workflows, configurations)
- Génération rapports (PDF/Excel export)
- Attributions assets et gestion utilisateurs
- QR codes: Lecteur externe USB (auto-fill champs texte)
- Multi-device responsive (desktop, tablet)

**Architecture Page Dashboard:**
- Zone notifications (bouton expand, badge count)
- Alertes prioritaires filtrées (🔴 Critique, 🟠 Important, 🟡 Action requise)
- Search bar IA prominent (modal plein écran au clic)
- Dashboard BI central (scrollable, widgets riches)
- Actions rapides barre permanente (bas écran)

**Application Mobile (Terrain & Simplicité)**

Plateforme complémentaire pour contextes mobilité et offline partiel:

- BI dashboards consultation rapide (coup d'œil, pas analyse profonde)
- "Mes Équipements" (employés)
- Scan QR natif (caméra appareil photo)
- Inventaire terrain offline
- Enregistrement assets offline
- Signalement problèmes interactif
- Notifications push temps réel

**Distribution Usage:**
- Amadou: Web 80% (bureau), Mobile 20% (entrepôt)
- Direction: Web 90%, Mobile 10% (BI opportuniste)
- Employés: Mobile 95% (terrain constant)

**Application Admin Tenants (Séparée)**

Plateforme isolée gestion multi-tenant:
- Création/suppression tenants
- Configuration globale plateforme
- Super Admins uniquement

### Effortless Interactions

**1. Enregistrement Asset (3 étapes, <2 min)**

Workflow optimisé création avec feedback immédiat:

```
Clic [+ Enregistrer Asset] → Formulaire type → Champs dynamiques JSONB
  ↓
Submit → Génération QR automatique
  ↓
Redirection fiche asset (QR prominent + [Imprimer])
```

**Magie UX:**
- Aucune question "et maintenant?" (redirection auto)
- QR immédiatement actionnable (pas recherche manuelle)
- Impression batch 50+ QR (gain temps massif)

**2. Attribution Asset (3 clics max)**

Fluidité différenciateur vs Excel:

```
Sélection asset → User autocomplete → Confirm
  ↓
Notification utilisateur auto (email + push)
  ↓
QR mis à jour (info attribution visible scan)
```

**Magie UX:**
- Autocomplete intelligent (suggestions contextuelles)
- Pas formulaire lourd (juste essentials)
- Feedback immédiat (toast confirmation)

**3. Search IA Conversationnelle (< 30s réponse)**

Transformation pain point #1 (2h Excel → 30s):

```
Clic Search Bar → Modal plein écran
  ↓
Question naturelle: "Qui a laptop Dell core i7?"
  ↓
Résultats enrichis (Charts + Liste + Actions rapides)
```

**Magie UX:**
- Langage naturel (pas requêtes techniques)
- Résultats visuels (pas tableaux bruts)
- Actions contextuelles (attribuer, modifier direct)
- Tolérance erreurs ("Did you mean...?")

**4. Alertes Hiérarchisées Actions Rapides**

Information juste-in-time sans surcharge cognitive:

```
Dashboard affiche: Prioritaires (🔴🟠🟡) avec action
Zone notifications: Toutes (incluant 🔵 Infos)
```

**Magie UX:**
- Signal vs Noise (dashboard épuré)
- Criticité visuelle immédiate (couleurs)
- Actions inline (résoudre sans navigation)

**5. Scan QR Dual-Platform**

Identification asset instantanée:

**Web:** Champ focus auto + "En attente scan lecteur QR..." → Auto-fill
**Mobile:** Overlay caméra guide visuel + Vibration feedback → Fiche asset

**Magie UX:**
- Fallback saisie manuelle (robustesse)
- Feedback multisensoriel (visuel + haptique mobile)
- Affordance claire (pas confusion)

### Critical Success Moments

**Moment #1: Première Réponse IA (Onboarding Semaine 1)**

**Trigger:** Amadou pose première question IA ("Combien laptops HP?")
**Success:** Réponse < 5 secondes, visuelle, actionnable
**Failure:** Timeout, erreur, résultat vide, pas clair

**Impact:** Détermine confiance système. Si échec = retour Excel mental.

**UX Requirements:**
- Performance garantie (< 5s même DB volumineuse)
- Résultats partiels acceptables (vs rien)
- Message encouragement si données insuffisantes ("Ajoutez plus d'assets pour insights riches")

---

**Moment #2: Consultation Dashboard Direction (Mois 1)**

**Trigger:** Direction demande état patrimoine à Amadou
**Success:** Génère rapport PDF professionnel en < 10s, BI visuels compréhensibles
**Failure:** Rapport générique, graphiques incompréhensibles, lenteur

**Impact:** Validation externe valeur Patrimo. Direction impressionnée = budget renouvelé.

**UX Requirements:**
- Templates rapports professionnels (logo, branding)
- Insights auto-générés IA (pas juste data dump)
- Export 1 clic (pas wizard complexe)

---

**Moment #3: Signalement Problème Employé (Usage Continu)**

**Trigger:** Employé laptop panne, signale via mobile
**Success:** Workflow < 30s (Photo + Description → Send), notification technicien immédiate, suivi statut transparent
**Failure:** Formulaire complexe, pas feedback, statut invisible

**Impact:** Empowerment employés. Si fluide = engagement, si frustrant = retour emails IT.

**UX Requirements:**
- Minimal friction (photo optionnelle, description courte)
- Confirmation immédiate ("Votre signalement a été envoyé")
- Timeline statut visible ("En attente", "Réparation", "Résolu")

---

**Moment #4: Impression QR Batch (Setup Initial)**

**Trigger:** Amadou setup 50 nouveaux laptops, besoin QR imprimer
**Success:** Sélection multiple → Génération PDF batch → Impression 1 fois
**Failure:** Imprimer 50 fois individuellement (cauchemar)

**Impact:** Time-to-Value onboarding. Si lourd = abandon early.

**UX Requirements:**
- Sélection multiple intuitive (checkboxes, select all)
- Génération batch < 10s (même 100 QR)
- PDF optimisé impression (grille A4, découpe facilitée)

---

**Moment #5: Retour Dashboard Quotidien (Rétention Long Terme)**

**Trigger:** Amadou ouvre Patrimo chaque matin routine
**Success:** Dashboard affiche insights nouveaux (tendances, anomalies), alertes actionnables, feeling "contrôle"
**Failure:** Dashboard statique, pas nouveauté, feeling inutile

**Impact:** Habitude vs churn. Si addictif = North Star 80%, si ennuyeux = abandon.

**UX Requirements:**
- Variété widgets (éviter monotonie)
- Insights dynamiques IA ("Conseil semaine: Optimiser stock cartouches")
- Gamification subtile? (Streak consultation, badges inventaires complets)

### Experience Principles

**Principe #1: Dashboard Omniprésent, Actions Accessibles**

> "Le dashboard BI est la homepage permanente. Les actions critiques (search, enregistrement, attribution) restent TOUJOURS accessibles sans navigation. Zéro enfouissement."

**Implications Design:**
- Dashboard = Route "/" (pas "/dashboard")
- Search bar fixe top (pas hidden menu)
- Actions rapides barre permanente (pas floating ambiguë)
- Navigation secondaire discrète (sidebar collapsible)

---

**Principe #2: Information Hiérarchisée par Signal**

> "Seules les informations nécessitant attention utilisateur (alertes prioritaires, critiques, actions requises) polluent le dashboard. Les infos basses priorités restent accessibles (zone notifications) mais invisibles par défaut."

**Implications Design:**
- Criticité différenciée couleurs (🔴🟠🟡🔵)
- Filtrage intelligent dashboard (priorité algorithmique)
- Badge notifications discret (pas bannières intrusives)
- Empty state positif ("Aucune alerte critique, tout va bien!")

---

**Principe #3: Focus Contextuel via Modals**

> "Les workflows nécessitant concentration maximale (search IA, configurations avancées) s'ouvrent en modal plein écran pour éliminer distractions. Retour dashboard fluide fermeture rapide."

**Implications Design:**
- Modal search plein écran (pas sidebar)
- Overlay dark (isoler contexte)
- Escape key close (affordance clavier)
- Historique search préservé (navigation back)

---

**Principe #4: Fluidité Post-Action Garantie**

> "Chaque action utilisateur déclenche feedback immédiat ET étape suivante logique. Jamais d'orphelinage ('action complétée, et maintenant?')."

**Implications Design:**
- Création asset → Redirection fiche QR ready (pas liste générique)
- Attribution asset → Notification envoyée + Timeline mise à jour
- Génération rapport → Download auto (pas "rapport créé, cherchez-le")
- Toast confirmations contextuelles (pas alerts génériques)

---

**Principe #5: Réponses Instantanées Promises**

> "La promesse core de Patrimo est transformation 2h Excel → <30s. Performance n'est pas négociable. Si lenteur = rupture promesse = churn."

**Implications Design:**
- Budget performance strict (Dashboard < 2s, Search < 5s, Actions < 1s)
- Loading states micro (skeletons, progress bars)
- Optimisations agressives (caching, lazy loading, pagination)
- Dégradation gracieuse si timeout (résultats partiels > erreur)

---

**Principe #6: Multi-Device Contextuel**

> "Web et Mobile servent des contextes complémentaires (bureau puissance vs terrain simplicité). Expériences cohérentes mais patterns adaptés. Session continuity garantie."

**Implications Design:**
- Design tokens partagés (couleurs, fonts, spacing)
- Patterns divergents assumés (Web: dense/shortcuts, Mobile: touch/swipes)
- Notifications cross-device sync (dismiss web = dismiss mobile)
- Offline mobile gracieux (indicateurs clairs, queue transparente)

## Desired Emotional Response

### Primary Emotional Goals

**Core Emotion: Empowered & In Control**

Patrimo transforme l'utilisateur de "chercheur Excel stressé" en "gestionnaire confiant et compétent". L'émotion centrale recherchée est le **sentiment de maîtrise totale du patrimoine**:

- "Je peux répondre à n'importe quelle question sur mes assets en <30 secondes"
- "J'ai le pouvoir informationnel face à la Direction"
- "Je contrôle mon domaine professionnel avec expertise"

Cette émotion se traduit par trois manifestations concrètes:

1. **Confiance Décisionnelle** - Amadou prend décisions basées sur données fiables sans second-guessing
2. **Légitimité Professionnelle** - Reconnaissance expertise par direction et pairs
3. **Autonomie Opérationnelle** - Capacité agir sans dépendance Excel ou assistance IT

**Secondary Emotions:**

- **Efficacité Productive** - Gain temps massif (2h → 30s) libère pour tâches stratégiques
- **Sérénité Organisationnelle** - Réduction charge mentale (exit stress inventaires manuels)
- **Satisfaction Accomplissement** - Feeling "job well done" quotidien

### Emotional Journey Mapping

**Phase 1: Découverte (Jour 1 - Onboarding)**

**Transition Émotionnelle:** Scepticisme → **Confiance Immédiate**

**Point Départ:** Amadou arrive avec méfiance acquise ("encore un outil qui promet la lune"). Historique outils SaaS abandonnés après démos marketing mensongères.

**Trigger Confiance:**
- Onboarding <30 min tient promesse (pas 2h réalité vs 30min annoncé)
- Dashboard BI opérationnel immédiatement (pas "configuration complexe d'abord")
- Données réelles visibles (pas exemples fictifs)

**Design Implications:**
- Time-to-Value strict <30min (pas négociable)
- Wizard guidé avec progress bar honnête
- Célébration premier dashboard (validation visuelle succès)
- Zéro friction setup (pas configurations obscures)

**Success Metric:** 80% users terminent onboarding et consultent BI (vs abandonnent)

---

**Phase 2: Adoption (Semaine 1 - Premier "Aha!")**

**Transition Émotionnelle:** Confiance → **Surprise Ravie**

**Moment Critique:** Première question IA ("Qui a laptop Dell core i7?") → Réponse <5s

**Émotion Recherchée:** "Wow, ça marche vraiment!" (dépassement attentes)

**Manifestations:**
- Yeux écarquillés devant résultats instantanés
- Réflexe tester autres questions immédiatement
- Mental shift: "Je ne reviendrai jamais à Excel"

**Design Implications:**
- Performance garantie <5s (pas timeout embarrassant)
- Résultats visuels riches (pas liste texte terne)
- Encouragement exploration ("Autres questions suggérées...")
- Célébration micro-interactions (animations succès subtiles)

**Success Metric:** Users posent 3+ questions IA première semaine = engagement validé

---

**Phase 3: Habitude (Mois 2+ - Routine)**

**Transition Émotionnelle:** Surprise → **Confort Rituel**

**État Émotionnel Stable:** Ouverture matinale Patrimo = Café du matin (routine plaisir)

**Sentiment Maintenu:** "C'est rassurant de commencer par là"

**Caractéristiques:**
- Rituel non-négociable (avant emails)
- Sécurité organisationnelle (feeling "tout va bien" ou "actions nécessaires vues")
- Plaisir anticipé (curiosité insights journaliers)

**Design Implications:**
- Dashboard variété contenus (éviter monotonie)
- Insights dynamiques IA ("Conseil semaine: ...")
- Notifications matinales intelligentes (timing habitude)
- Gamification subtile? (Streak consultation, badges)

**Success Metric:** 80% users consultent BI hebdomadaire (North Star)

### Micro-Emotions

**Micro-Émotion #1: Confiance Système (Asset Non Trouvé)**

**Contexte:** Amadou cherche équipement, résultats vides

**Émotion Excel (actuelle):** Frustration + Doute de soi ("J'ai mal tapé? C'est où?")

**Émotion Patrimo (désirée):** **Confiance Système** ("L'asset n'existe vraiment pas, confirmé")

**Design Solution:**
- Message affirmé: "Aucun asset correspondant trouvé" (pas "0 résultats" ambigu)
- Suggestion constructive: "Créer cet asset maintenant?" (action rapide)
- Historique recherche visible (traçabilité tentatives)
- Alternative: "Recherches similaires: [suggestions]"

**Anti-Pattern à Éviter:**
- ❌ Message vague ("Pas de résultats")
- ❌ Blame utilisateur implicite ("Vérifiez votre recherche")
- ❌ Dead-end (pas action suivante suggérée)

---

**Micro-Émotion #2: Satisfaction Workflow (Signalement Traité)**

**Contexte:** Employé signale problème laptop → Technicien résout → Notification

**Émotion Désirée:** **Satisfaction** ("Le système fonctionne, mon signalement comptait")

**Design Solution:**
- Timeline statut transparente (étapes visibles)
- Notifications progrès ("Réparation en cours", "Résolu!")
- Feedback boucle fermée (pas vide après envoi)
- Remerciement subtil ("Merci d'avoir signalé")

**Anti-Pattern à Éviter:**
- ❌ Vide informationnel (employé ignore si traité)
- ❌ Sur-notification (spam updates)
- ❌ Langage robotique froid

---

**Micro-Émotion #3: Impression Professionnelle (Direction Rapport Auto)**

**Contexte:** Direction reçoit rapport PDF automatique patrimoine

**Émotion Désirée:** **Impression Système Professionnel** (Patrimo = outil sérieux, Amadou = gestionnaire compétent)

**Design Solution:**
- PDF branded entreprise (logo, couleurs)
- Layout professionnel (pas amateur)
- Insights IA narratifs ("Points clés ce mois...")
- Visuels riches (charts, tendances)
- Crédibilité data (sources, méthodologie visible)

**Anti-Pattern à Éviter:**
- ❌ Rapport Excel-like générique
- ❌ Dump data brut sans analyse
- ❌ Design cheap (Comic Sans vibes)

### Design Implications

**Implication #1: Clarté Absolue Prioritaire (Anti-Confusion)**

**Problème:** Confusion = churn immédiat (émotion fatale #1)

**Solutions Design:**
- Tooltips contextuels minimum (pas tutorial vidéo obligatoire)
- Labels explicites (pas jargon technique)
- Feedback immédiat actions (confirmations visuelles)
- Progressive disclosure (complexité cachée initialement)
- Empty states éducatifs (pas écrans blancs)

**Test Validation:** User teste feature sans doc = succès immédiat

---

**Implication #2: Fiabilité Data Garantie (Anti-Doute)**

**Problème:** Doute crédibilité = trust breaker (émotion fatale #2)

**Solutions Design:**
- Sources données visibles (traçabilité)
- Timestamps freshness ("Mis à jour il y a 2 min")
- Validation saisie stricte (prévenir erreurs)
- Audit trail transparent (qui a modifié quoi quand)
- Sync status clair (online ✅ / offline 📶 / syncing ⟳)

**Test Validation:** Amadou présente BI direction sans vérifier Excel backup

---

**Implication #3: Fluidité Garantie vs Excel (Anti-Frustration)**

**Problème:** Frustration complexité = promesse brisée (émotion fatale #3)

**Solutions Design:**
- Workflows 3 clics max (enregistrement, attribution)
- Performance budgets stricts (Dashboard <2s, Search <5s)
- Shortcuts clavier power users (efficacité maximale)
- Formulaires intelligents (auto-fill, suggestions)
- Actions rapides permanentes (zéro navigation profonde)

**Test Validation:** Tâche Excel 10min = Patrimo <2min

---

**Implication #4: Empowerment Visuel (Emotion Centrale)**

**Objectif:** Renforcer sentiment "in control"

**Solutions Design:**
- Dashboard = Centre de contrôle (visuels command center)
- KPIs prominents (ownership data)
- Actions immédiates (boutons call-to-action visibles)
- Customisation widgets BI (personnalisation = contrôle)
- Insights IA phrases actives ("Vous pouvez optimiser...")

**Test Validation:** Users disent "Je maîtrise" (pas "L'outil gère")

### Emotional Design Principles

**Principe Émotionnel #1: Confiance par Transparence**

> "Toute information système (sync, calculs BI, sources data) est visible et traçable. L'utilisateur ne doute jamais de la fiabilité."

**Applications:**
- Sync status permanent visible (pas caché)
- BI methodology explicite ("Calculé depuis X assets")
- Audit logs accessibles (pas boîte noire)
- Erreurs expliquées clairement (pas codes cryptiques)

---

**Principe Émotionnel #2: Empowerment par Simplicité**

> "La puissance technologique est cachée derrière interface simple. Utilisateur se sent expert sans effort."

**Applications:**
- IA conversationnelle (langage naturel vs requêtes SQL)
- Configurations avancées progressive disclosure (pas tout visible initialement)
- Smart defaults (zéro config obligatoire)
- Wizards guidés (pas manuals 50 pages)

---

**Principe Émotionnel #3: Sérénité par Prévention**

> "Le système anticipe problèmes et guide prévention. Utilisateur serein, pas réactionnaire stressé."

**Applications:**
- Alertes intelligentes (stock bas avant rupture)
- Suggestions proactives ("Inventaire semestriel recommandé")
- Validations inline (erreurs préventées vs corrigées)
- Sauvegardes auto (zéro anxiété perte data)

---

**Principe Émotionnel #4: Satisfaction par Feedback Immédiat**

> "Chaque action utilisateur génère feedback visuel/émotionnel instantané. Zéro vide, zéro orphelinage."

**Applications:**
- Toast notifications succès (micro-célébrations)
- Animations micro-interactions (fluidité perçue)
- Progress indicators (transparence processus)
- Confirmations contextuelles (pas alerts génériques)

---

**Principe Émotionnel #5: Habitude par Variété**

> "Dashboard quotidien évite monotonie par insights dynamiques. Routine plaisir vs corvée."

**Applications:**
- Widgets rotatifs (découverte progressive features)
- Insights IA changeants ("Conseil du jour...")
- Gamification subtile (streaks, badges optionnels)
- Notifications timing rituels (matinale routine)

## UX Pattern Analysis & Inspiration

### Inspiring Products Analysis

**Primary Inspirations:**

**Google Analytics - Dashboard Layout Excellence**

Google Analytics réussit à rendre des données complexes immédiatement compréhensibles grâce à une hiérarchie visuelle claire et des dispositions réfléchies.

**Patterns Observés:**
- KPIs principaux proéminents (grands nombres, position haute)
- Charts groupés par catégories logiques (Audience, Acquisition, Behavior)
- Filtres temporels accessibles (changement période facile)
- Drill-down intuitif (clic graphique → détails granulaires)
- Cartes informatives (visual hierarchy forte)

**Application Patrimo:**
- Dashboard BI hiérarchie similaire (KPIs globaux haut, charts détails bas)
- Groupement widgets logiques (Coûts, Attributions, Alertes)
- Périodes temporelles faciles (semaine, mois, trimestre, année)
- Charts cliquables drill-down (ex: clic "IT Equipment" → liste laptops)

---

**Trello - Simplicité Radicale**

Trello cache complexité project management derrière interface enfantine simple. Power users exploitent features avancées, beginners restent productifs immédiatement.

**Patterns Observés:**
- Cartes visuelles vs tableaux texte (visual thinking)
- Drag & drop naturel (manipulation directe)
- Actions inline (modifier carte sans ouvrir form lourd)
- Progressive disclosure (clic carte → détails, labels, attachments cachés initialement)
- Zéro configuration obligatoire (board fonctionnel immédiatement)

**Application Patrimo:**
- Formulaires légers (champs essentiels visibles, optionnels expand au besoin)
- Actions inline (hover asset → quick actions apparaissent)
- Drag & drop attribution? (drag asset sur user = attribution rapide)
- Progressive disclosure configs avancées (permissions, workflows cachés onboarding)

---

**Secondary Inspirations (Hors Catégorie):**

**Stripe Dashboard - Interface & Disposition Excellence**

Stripe Dashboard est référence BI finance professionnelle grâce à interface soignée et navigation sidebar exemplaire.

**Patterns Observés:**
- **Sidebar navigation claire** : Sections principales visibles, hiérarchie max 2 niveaux
- **Interface épurée professionnelle** : Spacing généreux, typographie claire, palette neutre + accent brand
- **Disposition équilibrée** : Content area large (sidebar étroite), widgets respirent
- **Filtres élégants** : Date pickers, dropdowns, search inline intégrés harmonieusement

**Application Patrimo:**
- Sidebar navigation similaire (Dashboard, Assets, Rapports, Config)
- Interface professionnelle moderne (Shadcn/ui design system)
- Disposition équilibrée desktop (sidebar 20%, content 80%)
- Filtres intégrés dashboard (périodes, catégories, départements)

---

**Uber / Yango - Fluidité Application Mobile**

Uber/Yango excellent en fluidité mobile extrême : chaque interaction est instantanée, chaque écran a un but unique clair.

**Patterns Observés:**
- **Une action = Un écran** : Pas d'écrans multi-tâches complexes
- **Transitions fluides** : Animations naturelles entre états
- **Feedback immédiat** : Chaque tap génère réponse visuelle instantanée
- **Statuts temps réel transparents** : "En route", "Arrivé", "Terminé" toujours visibles

**Application Patrimo Mobile:**
- Écrans mono-tâche (Scan QR = écran dédié, Mes Équipements = écran dédié)
- Transitions animations (slide, fade) entre vues
- Feedback haptique + visuel (vibration scan QR réussi)
- Statuts sync transparents (Online ✅, Offline 📶, Syncing ⟳)

---

**Djamo - Simplicité Transaction Fintech Africaine**

Djamo (fintech africaine) réussit simplicité transaction maximale adaptée contexte local africain.

**Patterns Observés:**
- **Workflows ultra-courts** : Transaction 3 taps maximum
- **Confirmations claires** : Montant, destinataire visibles avant validation
- **Design adapté local** : Langues locales, exemples montants réalistes
- **Offline-friendly** : Actions queueed si pas connexion

**Application Patrimo:**
- Workflows courts (Enregistrement asset 3 étapes max)
- Confirmations visuelles (preview avant submit)
- Localisation africaine (exemples ivoiriens, prix FCFA si pertinent)
- Offline queue mobile (actions pending visibles)

### Transferable UX Patterns

**Pattern #1: Command Palette + Bouton IA Permanent ✅**

**Source:** Notion (Cmd+K), Linear (Cmd+K), GitHub (/)

**Transfert Patrimo:**

**Bouton IA Permanent** barre d'état top:
- Icon visible (🤖 "Demandez à l'IA" ou 💬 "Recherche intelligente")
- Position fixe top-right ou top-center (haute visibilité)
- Tooltip hover: "Posez une question (Ctrl+K)"

**Modal Search Plein Écran:**
- Trigger: Clic bouton IA OU Ctrl+K (power users)
- Overlay dark (focus total)
- Input large central + Questions suggérées dessous
- Résultats enrichis (charts, actions contextuelles)
- Escape close rapide → Retour dashboard

**Pourquoi Crucial:**
- Search IA = core differentiator (doit être omniprésent)
- Dual access (bouton visuel + shortcut clavier)
- Performance promise (2h Excel → 30s)

---

**Pattern #2: Timeline Verticale Événements ✅**

**Source:** GitHub Activity Feed, Slack Message Threads

**Transfert Patrimo:**

**Fiche Asset - Onglet "Historique":**
- Timeline verticale chronologique (derniers événements haut)
- Événements typés icons:
  - 📦 Acquisition
  - ✅ Attribution (à qui, quand)
  - 🔄 Transfert (user A → user B)
  - 🔧 Maintenance (début/fin)
  - ❌ Sortie stock (raison)
- Événements cliquables (drill-down détails)
- Filtrage par type (afficher seulement attributions, etc.)

**Pourquoi Crucial:**
- Traçabilité = core value (anti-vols/pertes)
- Audit trail visuel rassurant (confiance data)
- Storytelling asset (son parcours vie)

---

**Pattern #3: Quick Actions Hover Contextuelles ✅**

**Source:** Gmail (hover row → actions), Notion (hover block → menu)

**Transfert Patrimo:**

**Liste Assets - Hover Row:**
- Hover line asset → Actions apparaissent fade-in
- Boutons inline: [Attribuer] [Modifier] [Voir QR] [Supprimer]
- Pas besoin ouvrir fiche asset pour actions simples
- Keyboard shortcuts (ex: "A" = Attribuer sélectionné)

**Mobile Adaptation:**
- Swipe left → Actions révélées (iOS Mail pattern)
- Long press → Contextual menu

**Pourquoi Crucial:**
- Fluidité workflows fréquents (attribution daily)
- Réduction clics (3 clics max promise)
- Efficacité perçue (vs Excel lourd)

---

**Pattern #4: Empty States Éducatifs ✅**

**Source:** Mailchimp, Airtable, Stripe Onboarding

**Transfert Patrimo:**

**Scénario 1 - Recherche Vide:**
```
[Illustration friendly robot perplexe]
"Aucun asset correspondant trouvé"

Suggestions:
• Vérifiez l'orthographe
• Essayez termes plus généraux
• Recherches similaires: [Laptop Dell, Laptop HP]

[Créer cet asset maintenant]
```

**Scénario 2 - Dashboard Nouveau Compte:**
```
[Illustration dashboard vide avec placeholder charts]
"Votre patrimoine prendra vie ici!"

Pour commencer:
1. Ajoutez vos 5-10 premiers assets
2. Consultez votre premier dashboard BI
3. Posez votre première question à l'IA

[Ajouter mon premier asset]
```

**Pourquoi Crucial:**
- Éviter confusion (émotion fatale #1)
- Guider action suivante (pas orphelinage)
- Onboarding friction réduite

---

**Pattern #5: Sidebar Navigation (Stripe) ✅**

**Source:** Stripe Dashboard, Linear, Notion

**Transfert Patrimo Web:**

**Sidebar Gauche:**
- Largeur fixe étroite (~240px)
- Sections principales:
  - 📊 Dashboard (default)
  - 📦 Assets
  - 👥 Utilisateurs
  - 📈 Rapports
  - ⚙️ Configuration
- Hiérarchie max 2 niveaux (pas deep nesting)
- Section active highlighted (couleur accent)
- Collapsible mobile (hamburger menu)

**Pourquoi Crucial:**
- Navigation claire persistante (jamais perdu)
- Accès rapide sections principales
- Standard moderne apps (familiarité)

---

**Pattern #6: Fluidité Mobile Extrême (Uber/Yango) ✅**

**Source:** Uber, Yango, applications ride-sharing

**Transfert Patrimo Mobile:**

**Principe Un Écran = Une Action:**
- Scan QR: Écran dédié caméra plein écran
- Mes Équipements: Liste scrollable dédiée
- Signaler Problème: Form mono-écran court

**Transitions Fluides:**
- Animations slide (push/pop navigation)
- Fade overlays (modals)
- Loading states micro (skeletons)

**Feedback Immédiat:**
- Vibration haptique (scan QR succès)
- Toast confirmations (action complétée)
- Progress indicators (sync en cours)

**Pourquoi Crucial:**
- Mobile = 20-95% usage selon persona
- Fluidité = différenciateur vs concurrents desktop-only
- Offline partiel nécessite UX soignée

---

**Pattern #7: Workflows Courts (Djamo) ✅**

**Source:** Djamo, fintech mobile africaine

**Transfert Patrimo:**

**Enregistrement Asset Mobile:**
- Étape 1: Type asset (scroll picker)
- Étape 2: Infos essentielles (3-5 champs max)
- Étape 3: Confirmation visuelle → Submit

**Total: 3 écrans, <2 minutes**

**Confirmation Avant Action:**
- Preview données saisies
- Bouton "Confirmer" proéminent
- "Modifier" discret si erreur

**Pourquoi Crucial:**
- Simplicité promise (vs ERP complexes)
- Mobile-first usage pattern
- Réduction erreurs (confirmation claire)

### Anti-Patterns to Avoid

**Anti-Pattern #1: ERP Feature Bloat ❌**

**Observé:** Odoo, SAP Asset Management

**Problème:**
- Trop de fonctionnalités non pertinentes asset management
- Menus profonds (3-4 niveaux navigation)
- Modules croisés créent confusion ("C'est où la gestion assets?")
- Apprentissage courbe steep (semaines formation)

**Solution Patrimo:**
- Focus laser asset management (zéro feature creep)
- Navigation plate (2 niveaux max: Dashboard → Feature)
- Pas de "modules" séparés (tout intégré cohérent)
- Onboarding <30min (pas formation obligatoire)

**Test Validation:** User nouveau répond "À quoi sert Patrimo?" → "Gérer mes assets" (pas "C'est un ERP")

---

**Anti-Pattern #2: Formulaires Surchargés ❌**

**Observé:** OBC, Odoo Setup Wizards

**Problème:**
- Écrans saisie 50+ champs (dont 45 optionnels non marqués)
- Pas de progressive disclosure (tout visible initialement)
- Validation erreurs après submit (pas inline)
- Scrolling vertical excessif (perte contexte)

**Solution Patrimo:**
- Formulaires intelligents champs essentiels (5-10 max visibles)
- Champs optionnels JSONB expand au besoin ("+ Ajouter détails")
- Validation inline temps réel (erreurs immédiates)
- Formulaires courts verticalement (pas scrolling marathon)

**Test Validation:** Création asset <2 min (vs 10min concurrents)

---

**Anti-Pattern #3: Design Non-Ergonomique Vieillissant ❌**

**Observé:** OBC (ERP local Côte d'Ivoire)

**Problème:**
- UI stack 2010s (interfaces desktop-only)
- Pas responsive mobile (inutilisable smartphone)
- Couleurs criardes ou ternes (pas modern design)
- Typographie petite (lisibilité faible)
- Pas d'attention micro-interactions (feeling robotique)

**Solution Patrimo:**
- Design system moderne (Shadcn/ui, Tailwind CSS)
- Mobile-first responsive (touch-optimized)
- Palette couleurs professionnelle (neutrals + accent brand)
- Typographie claire (16px minimum body text)
- Micro-interactions subtiles (animations, transitions)

**Test Validation:** Users disent "C'est beau" ou "Moderne" (pas "Ça fait vieux")

---

**Anti-Pattern #4: Navigation Profonde Obscure ❌**

**Observé:** Tous concurrents ERP

**Problème:**
- Actions critiques buried 3-4 clics profondeur
- Menus labels ambigus ("Modules", "Paramètres", "Administration")
- Breadcrumbs complexes perdent users
- Bouton retour inconsistant

**Solution Patrimo:**
- Actions critiques homepage dashboard (0-1 clic)
- Labels explicites ("Enregistrer Asset", pas "Nouveau Document")
- Navigation plate (sidebar simple + search omniprésente)
- Breadcrumbs clairs si profondeur (rare)

**Test Validation:** Action fréquente accessible <2 clics toujours

### Design Inspiration Strategy

**Stratégie Adoption Directe:**

**Google Analytics Dashboard Layout:**
- Hiérarchie visuelle KPIs → Charts détails
- Groupement widgets logiques catégories
- Drill-down clics charts
- **Raison:** Pattern éprouvé millions users BI

**Trello Simplicité Progressive:**
- Interface simple surface, power features cachées
- Actions inline rapides
- Progressive disclosure complexité
- **Raison:** Balance accessibility débutants + efficacité experts

**Stripe Sidebar Navigation + Interface:**
- Navigation sidebar claire 2 niveaux max
- Interface épurée professionnelle spacing généreux
- Disposition équilibrée content/sidebar
- **Raison:** Standard moderne apps professionnelles

**Command Palette Ubiquité:**
- Bouton IA permanent + Ctrl+K
- Modal focus plein écran
- **Raison:** Core feature doit être omniprésent

---

**Stratégie Adaptation Contextuelle:**

**Timeline Verticale (GitHub) → Historique Asset:**
- Adapter icons événements (asset-specific)
- Filtres types mouvements
- **Modification:** Pas social feed, juste audit trail

**Quick Actions Hover (Gmail) → Multi-Platform:**
- Web: Hover reveal
- Mobile: Swipe gestures
- **Modification:** Adaptation touch vs mouse

**Fluidité Mobile (Uber/Yango) → Patrimo Mobile:**
- Un écran = Une action
- Transitions fluides animations
- Feedback immédiat haptique
- **Modification:** Contexte asset management (pas ride-sharing)

**Workflows Courts (Djamo) → Enregistrement Asset:**
- 3 étapes maximum mobile
- Confirmations visuelles claires
- **Modification:** Formulaires JSONB dynamiques selon type asset

**Empty States (Stripe) → Guidage Onboarding:**
- Illustrations friendly (pas corporate froid)
- CTAs clairs actionnables
- **Modification:** Ton africain, exemples locaux

---

**Stratégie Rejet Explicite:**

**Kanban Boards (Trello):**
- **Raison rejet:** Assets pas workflows drag-drop colonnes
- **Alternative:** Filtres statuts + liste/grille views

**Chat/Messaging Patterns:**
- **Raison rejet:** Patrimo pas collaboration temps réel heavy
- **Alternative:** Notifications + Comments optionnels assets

**Gamification Heavy (Duolingo):**
- **Raison rejet:** Asset management = travail sérieux (pas jeu)
- **Alternative:** Gamification subtile optionnelle (streaks BI consultation)

**Navigation Tabs Horizontales:**
- **Raison rejet:** Sidebar verticale + top bar = standard moderne
- **Alternative:** Sidebar sections + breadcrumbs si profondeur

## Design System Foundation

### 1.1 Design System Choice

**Choix retenu:** Système **themeable** basé sur une stack moderne composable (Shadcn/ui + Tailwind tokens côté Web, primitives design tokens partagées côté Mobile).

Ce choix équilibre parfaitement vitesse d'exécution MVP et personnalisation locale Patrimo: on évite le coût d'un design system 100% custom trop tôt, sans subir la rigidité d'un système fermé.

### Rationale for Selection

**Pourquoi ce choix est le plus adapté à Patrimo:**

1. **Vitesse MVP sans sacrifier qualité UX**  
  Patrimo doit atteindre le moment "Aha" en moins de 30 minutes. Une base composable accélère livraison onboarding + dashboards + workflows clés.

2. **Cohérence cross-platform Web + Mobile**  
  Le produit vit sur deux contextes forts (bureau et terrain). Les tokens partagés garantissent une identité unifiée malgré des patterns d'interaction différents.

3. **Évolutivité forte pour JSONB et UI dynamique**  
  Les formulaires dynamiques par catégorie d'assets demandent un socle flexible: composants réutilisables, états complexes, variations contextuelles.

4. **Accessibilité et maintenabilité**  
  Les primitives éprouvées offrent une meilleure base pour WCAG, états interactifs, et dette UI limitée dans le temps.

### Implementation Approach

**Approche d'implémentation progressive:**

- **Phase 1 (MVP):**
  - Bibliothèque de composants essentiels: `Button`, `Input`, `Select`, `DataTable`, `Card`, `Dialog`, `Toast`, `Tabs`, `Drawer`, `BottomSheet`.
  - Tokenisation initiale: couleurs sémantiques (états assets/alertes), typographie, spacing, radius, elevation.
  - Patterns prioritaires: dashboard-first, quick actions persistantes, formulaires dynamiques, scan QR web/mobile.

- **Phase 2 (croissance):**
  - Consolidation des patterns avancés (permissions UI, vues analytiques profondes, composant timeline asset robuste).
  - Renforcement du design QA (états vides, erreurs réseau/offline, micro-feedback haptique mobile).

### Customization Strategy

**Stratégie de customisation Patrimo:**

1. **Brand layer maîtrisé**  
  Personnalisation via design tokens uniquement (pas de style ad hoc), pour préserver cohérence et vitesse.

2. **Patterns différenciants ciblés**  
  Innovation UX concentrée là où Patrimo gagne réellement: search IA conversationnelle, workflows d'attribution 3 clics, signalement problème ultra-court.

3. **Dual-mode interaction assumée**  
  Web optimise densité, contrôle et rapidité clavier; Mobile optimise gestes, lisibilité terrain, feedback immédiat.

4. **Gouvernance UX simple**  
  Chaque nouveau composant doit prouver: utilité réelle, réutilisabilité multi-écrans, conformité accessibilité, et impact sur time-to-value.

## Visual Design Foundation

### Color System

**Approche globale**

- Base visuelle professionnelle orientée lisibilité BI
- Accent d'action clair pour guider l'exécution rapide
- Couleurs sémantiques métier alignées avec statuts Patrimo

**Palette sémantique**

- `primary`: actions principales et CTA
- `secondary`: actions secondaires et surfaces de support
- `success`: état disponible/conforme
- `warning`: attention, maintenance, stock bas
- `danger`: perte, vol, erreur critique
- `info`: contexte, aide, progression
- `neutral`: textes, bordures, fonds

**Mapping métier Patrimo**

- `available` → `success`
- `assigned` → `info`
- `maintenance` → `warning`
- `lost/stolen` → `danger`
- `online/offline/syncing` → statuts réseau dédiés (lisibles en permanence sur mobile)

### Typography System

**Ton visuel**

- Moderne, fiable, orienté efficacité opérationnelle
- Lisibilité prioritaire pour dashboards, tables, formulaires et alertes

**Hiérarchie typographique**

- `Display` (rare: onboarding, écrans de lancement)
- `H1/H2/H3` (structure page et analytics)
- `Body` (contenu principal)
- `Label` (champs, filtres, contrôles)
- `Caption` (métadonnées, aides)

**Principes de lecture**

- Contraste renforcé pour informations critiques
- Tailles robustes en contexte mobile terrain
- Interlignage optimisé pour scan rapide de listes

### Spacing & Layout Foundation

**Système d'espacement**

- Base 8px pour cohérence globale
- Ajustements 4px autorisés pour micro-alignements
- Densité adaptative: web plus compacte, mobile plus respirante

**Principes de layout**

- Web admin: densité information + actions immédiates
- Mobile: mono-colonne, priorisation zone pouce
- Espacements pilotés par tokens (pas de valeurs arbitraires)

### Accessibility Considerations

- Conformité WCAG AA (contraste minimum) sur tous états interactifs
- Couleur jamais seule porteuse d'information (texte/icône en renfort)
- Focus clavier visible sur web, feedback visuel/haptique sur mobile
- Erreurs explicites et localisées dans les formulaires

### Theming Configuration Strategy (SCSS + Multi-Tenant)

**Objectif**

Définir un système visuel aligné Patrimo mais entièrement configurable via un fichier SCSS central, avec overrides par tenant au runtime.

**1. Source of Truth SCSS**

- Créer un fichier de tokens global (ex: `_theme-tokens.scss`)
- Définir toutes les couleurs sémantiques, typo, spacing, radius
- Générer automatiquement variables CSS + classes utilitaires

**2. Runtime Variables**

- Exposer les tokens sous forme de variables CSS (`--color-primary`, etc.)
- Permettre un chargement dynamique sans rebuild de l'application
- Garantir fallback vers le thème produit par défaut

**3. Tenant Overrides**

- Stocker configuration de thème par tenant (JSON en base)
- Charger à l'authentification / initialisation session
- Injecter dynamiquement les variables CSS du tenant

**4. Cascade de fallback**

1) Tenant overrides  
2) Thème par défaut Patrimo  
3) Hard fallback système

**5. Gouvernance et sécurité UX**

- Validation automatique contraste avant publication tenant
- Liste blanche des clés modifiables (protection stabilité UI)
- Environnement de preview avant activation production

**Exemple de structure config tenant**

```json
{
  "tenantId": "uuid",
  "branding": {
    "name": "Tenant Name",
    "logoLight": "https://...",
    "logoDark": "https://..."
  },
  "theme": {
    "colors": {
      "primary": "#2563EB",
      "secondary": "#0F766E",
      "success": "#16A34A",
      "warning": "#D97706",
      "danger": "#DC2626",
      "info": "#0284C7"
    },
    "typography": {
      "fontFamily": "Inter, system-ui, sans-serif",
      "scale": "default"
    },
    "density": "comfortable",
    "radius": "md"
  }
}
```

## Design Direction Decision

### Design Directions Explored

8 directions visuelles ont été explorées (voir [`ux-design-directions.html`](./ux-design-directions.html)) couvrant :

- **D1 Balanced BI** — densité classique dashboard-first, adoption rapide
- **D2 Trust & Stability** — accent teal, confiance opérationnelle
- **D3 Executive Premium** — violet, rapports stratégiques et direction
- **D4 Ops Critical** — amber, vigilance terrain et alertes
- **D5 Data Flow** — bleu analytics fort, BI analytique profonde
- **D6 Field Friendly** — optimisé lisibilité mobile terrain
- **D7 Action Priority** — accent rouge, workflows courts et décisions rapides
- **D8 Minimal Neutral** — neutre extensible, compatibilité maximale tenant-theming

### Chosen Direction

**Direction retenue : D8 Minimal Neutral comme base structurelle + densité et hiérarchie D1 Balanced BI**

Ce choix composite tire parti des deux atouts principaux :

- **D8** fournit la neutralité maximale pour permettre les overrides tenant sans friction visuelle
- **D1** apporte la densité opérationnelle et la hiérarchie dashboard-first nécessaires à Amadou et aux gestionnaires patrimoine

### Design Rationale

1. **Cohérence tenant-theming** — D8 est conçu pour être "transparent" : chaque tenant peut y projeter son identité sans casser l'interface
2. **BI-first sans surcharge** — La densité D1 garantit que les dashboards restent lisibles et informatifs même avec de nombreux widgets
3. **Robustesse produit** — Le couple D8+D1 est le plus stable pour gérer les variations d'usage (onboarding simple ↔ reporting expert)
4. **Extensibilité future** — Toute nouvelle fonctionnalité (candidats V2/V3) s'intègre sans conflit visuel

### Implementation Approach

- Implémenter D8 comme thème de base (`_theme-tokens.scss` avec tokens neutres)
- Appliquer les règles de densité D1 sur les composants dashboard (grids, card spacing, table density)
- Dériver la palette sémantique Patrimo par défaut à partir des tokens neutres
- Valider visuellement chaque écran critique (dashboard, formulaire, mobile scan) sur les deux contextes (thème Patrimo + exemple tenant) avant release MVP

## User Journey Flows

Les 5 parcours ci-dessous couvrent les Jobs-to-be-Done critiques identifiés dans le PRD, ordonnés par fréquence d'usage et impact sur la rétention. Chaque flow adopte la **perspective utilisateur** — l'IA et les traitements backend sont des boîtes noires dont l'utilisateur perçoit uniquement le résultat.

---

### Journey 1 — Enregistrement d'un Nouvel Asset

**Persona :** Amadou — Gestionnaire Patrimoine IT
**Canal :** Web (bureau principal) + Mobile (terrain)
**Déclencheur :** Arrivée d'un nouvel équipement physique
**Objectif :** Asset enregistré avec QR code en <2 minutes
**Fréquence :** Hebdomadaire (10–50 assets/mois)

**Narration :**
Amadou reçoit 10 nouveaux laptops livrés. Depuis son bureau, il clique sur **[+ Enregistrer Asset]** dans la barre d'actions rapides du dashboard — toujours visible, zéro navigation. Il sélectionne "IT Equipment › Laptop" : le formulaire adapte immédiatement ses champs (processor, RAM, serial number). Il scanne le code-barres fabricant avec son téléphone → auto-fill du numéro de série. Il soumet. Patrimo génère le QR instantanément et redirige vers la fiche asset avec **[Imprimer QR]**. Il sélectionne les 10 assets et lance l'impression batch en un seul PDF.

```mermaid
flowchart TD
    A([🏠 Dashboard]) --> B[Clic **+ Enregistrer Asset**\nbarre actions rapides]
    B --> C{Canal ?}
    C -- Web bureau --> D[Sélection catégorie\nIT / Véhicule / Consommable…]
    C -- Mobile terrain --> D
    D --> E[Formulaire dynamique JSONB\nchamps selon catégorie]
    E --> F{Code-barres\ndisponible ?}
    F -- Oui → Scan --> G[📷 Scan code-barres fabricant\nAuto-fill sériel + modèle]
    F -- Non --> H[Saisie manuelle champs]
    G --> I[Compléter champs restants\n+ photos optionnelles]
    H --> I
    I --> J{Validation\nchamps obligatoires}
    J -- Erreurs --> K[Erreurs inline\nen temps réel]
    K --> I
    J -- OK --> L[Submit]
    L --> M[⚡ QR code généré automatiquement]
    M --> N[Redirection fiche asset\nQR prominent + infos complètes]
    N --> O{Imprimer QR ?}
    O -- Un seul --> P[🖨️ Impression QR individuel]
    O -- Batch --> Q[Sélection multiple assets\nGénération PDF batch]
    Q --> R[🖨️ PDF optimisé A4\ngrille découpe facilitée]
    P --> S([✅ Asset actif\nRetour dashboard])
    R --> S

    style A fill:#e8f4f8
    style S fill:#d4edda
    style M fill:#fff3cd
    style K fill:#f8d7da
```

**Optimisations clés :**
- **Auto-fill scan** : réduit la saisie de 60% pour les équipements avec code-barres
- **Redirection auto vers QR** : élimine la question "et maintenant ?" post-création
- **Batch impression** : critical pour onboarding (50 assets en une opération vs 50 fois)
- **Erreurs inline** : aucune surprise au submit, correction immédiate

---

### Journey 2 — Attribution d'un Asset à un Employé

**Persona :** Amadou — Gestionnaire Patrimoine IT
**Canal :** Web (bureau)
**Déclencheur :** Employé demande un équipement / nouvel arrivant
**Objectif :** Attribution tracée + employé notifié en <3 clics
**Fréquence :** Plurihebdomadaire (différenciateur clé vs Excel)

**Narration :**
Un employé, Konan, rejoint l'équipe et a besoin d'un laptop. Amadou le cherche depuis la liste assets filtrée sur "Available". Il passe la souris sur le laptop Dell voulu — les **quick actions** apparaissent en hover. Il clique **[Attribuer]**. Un drawer latéral s'ouvre : champ autocomplete "Assigner à…" où il tape "Konan" — la suggestion apparaît immédiatement. Il sélectionne, confirme. Toast de succès ; Konan reçoit une notification email + push avec le QR de son asset.

```mermaid
flowchart TD
    A([🏠 Dashboard]) --> B[Navigation Assets\nou Quick Action directe]
    B --> C[Liste assets\nFiltre statut : **Available**]
    C --> D[Hover/tap ligne asset\nQuick actions révélées]
    D --> E[Clic **Attribuer**]
    E --> F[Drawer latéral\nFormulaire attribution]
    F --> G[Autocomplete **Assigner à…**\ntape nom employé]
    G --> H{Employé trouvé\ndans le système ?}
    H -- Non --> I[Créer employé rapide\nou saisie email manuel]
    I --> J[Champ date retour\nsi attribution temporaire]
    H -- Oui → Suggestion --> J
    J --> K[Preview confirmation\nAsset + Assigné à + Date]
    K --> L{Confirmer ?}
    L -- Annuler --> C
    L -- Confirmer --> M[⚡ Attribution enregistrée\nHistorique mis à jour]
    M --> N[Toast ✅ **Attribution confirmée**\nNotification envoyée à Konan]
    M --> O[📧 Email + 📱 Push → Konan\nQR code + détails asset]
    M --> P[QR asset mis à jour\ninfo attribution visible au scan]
    N --> Q([Retour liste assets\nmise à jour statut Assigned])

    style A fill:#e8f4f8
    style Q fill:#d4edda
    style M fill:#fff3cd
    style I fill:#e8f4f8
```

**Optimisations clés :**
- **Hover quick actions** : attribution sans ouvrir la fiche complète (1 clic gagné)
- **Autocomplete employé** : 0 formulaire lourd, juste l'essentiel
- **Attribution temporaire** : date retour optionnelle (véhicules partagés, prêts courts)
- **Notification auto** : Amadou n'a plus à informer manuellement l'employé

---

### Journey 3 — Réponse Instantanée via IA (Consultation BI)

**Persona :** Amadou — Gestionnaire Patrimoine IT
**Canal :** Web (bureau) — déclenché par appel/message de la Direction
**Déclencheur :** Direction pose une question patrimoine en réunion ou par message
**Objectif :** Réponse visuelle et exacte en <30 secondes
**Fréquence :** Plusieurs fois par semaine (North Star moment #1)

**Narration :**
En pleine réunion, le DG demande : *"Combien de laptops HP avons-nous de disponibles ?"* Amadou, depuis son laptop, clique sur la **search bar IA** en haut du dashboard (ou presse Ctrl+K). La modal plein écran s'ouvre. Il tape "laptops HP disponibles" en langage naturel. En <5 secondes : résultat visuel avec compteur, liste des appareils, et actions rapides contextuelles. Il fait pivoter son écran vers le DG. Scène terminée.

```mermaid
flowchart TD
    A([🏠 Dashboard\nSearch bar IA visible]) --> B[Clic search bar\nou **Ctrl+K**]
    B --> C[Modal IA plein écran\nOverlay dark, focus total]
    C --> D[Saisie question\nlangage naturel]
    D --> E{Suggestions\nauto-complete ?}
    E -- Oui → sélection rapide --> F[Query envoyée]
    E -- Non → saisie libre --> F
    F --> G{Résultat\n<5 secondes ?}
    G -- Timeout/Erreur --> H[Message friendly\n**Résultats partiels disponibles**\n+ retry automatique]
    H --> I
    G -- Succès --> I[Résultats visuels enrichis\nCharts + Liste + KPIs]
    I --> J{Intention\nsuivante ?}
    J -- Explorer --> K[Drill-down\nclic graphique → détails]
    J -- Agir --> L[Actions rapides\ncontextuelles inline\n**Attribuer / Exporter / Modifier**]
    J -- Nouvelle question --> D
    J -- Fermer --> M[Escape / Clic extérieur\nHistorique search préservé]
    K --> J
    L --> N[Action exécutée\nToast confirmation]
    M --> O([🏠 Retour dashboard])
    N --> O

    style A fill:#e8f4f8
    style O fill:#d4edda
    style I fill:#fff3cd
    style H fill:#f8d7da
```

**Optimisations clés :**
- **Dual-access** : bouton visible + Ctrl+K (power users + débutants)
- **Modal plein écran** : élimine toute distraction contextuelle
- **Résultats partiels** : jamais d'écran vide, même en cas de lenteur
- **Actions contextuelles inline** : de la réponse à l'action sans navigation additionnelle
- **Historique préservé** : fermeture accidentelle = aucune perte

---

### Journey 4 — Génération de Rapport pour la Direction

**Persona :** Amadou (génère) → Direction Patrimoine (reçoit)
**Canal :** Web (Amadou) → Email PDF (Direction)
**Déclencheur :** Demande de rapport trimestriel ou mensuel
**Objectif :** Rapport professionnel PDF en <10 minutes
**Fréquence :** Mensuelle/trimestrielle (moment de légitimité externe)

**Narration :**
La Direction demande l'état du patrimoine pour le Conseil d'Administration de vendredi. Amadou navigue vers **Rapports**, sélectionne le template "État Patrimoine Trimestriel". Il choisit la période (T1 2026), vérifie les sections incluses via un aperçu en temps réel. Il clique **[Générer PDF]**. En <10 secondes, un PDF professionnel est téléchargé automatiquement : logo entreprise, graphiques BI, insights IA narratifs ("Points clés : 3 assets en maintenance prolongée, budget IT +12% vs trimestre précédent"). La Direction, à la réception du rapport, reconnaît un outil sérieux — et Amadou, un gestionnaire compétent.

```mermaid
flowchart TD
    A([🏠 Dashboard]) --> B[Navigation **Rapports**\nsidebar gauche]
    B --> C[Catalogue templates\nÉtat Patrimoine / Inventaire / Audit…]
    C --> D[Sélection template\n**État Patrimoine Trimestriel**]
    D --> E[Configuration rapport\npériode + sections + logo]
    E --> F[Aperçu temps réel\nvisualisation rapport avant génération]
    F --> G{Ajustements\nnécessaires ?}
    G -- Oui --> E
    G -- Non --> H[Clic **Générer PDF**]
    H --> I{Génération\n<10 secondes}
    I -- Erreur données --> J[Message clair\n**Données insuffisantes — sections X manquantes**\n+ suggestion correction]
    J --> E
    I -- Succès --> K[⚡ Téléchargement auto PDF\nbranding entreprise + BI + insights IA]
    K --> L{Partager ?}
    L -- Email direct --> M[Envoi email\ndestinataires direction\navec lien sécurisé]
    L -- Manuel --> N[PDF téléchargé localement\nAmadou le partage manuellement]
    M --> O[📧 Direction reçoit rapport\nPDF professionnel branded]
    N --> O
    O --> P{Réaction\nDirection}
    P -- ✅ Satisfaction --> Q([Légitimité professionnelle\nAmadou confirmée])
    P -- Questions --> R[Drill-down via dashboard\nAmadou répond via Journey 3]
    R --> Q

    style A fill:#e8f4f8
    style Q fill:#d4edda
    style K fill:#fff3cd
    style J fill:#f8d7da
    style O fill:#e8f4f8
```

**Optimisations clés :**
- **Aperçu temps réel** : aucune surprise au téléchargement
- **Insights IA narratifs** : le rapport analyse, pas juste du data dump
- **Téléchargement auto** : pas de "rapport créé, cherchez-le dans vos fichiers"
- **Envoi email direct** : zéro friction de distribution

---

### Journey 5 — Signalement de Problème Employé (Mobile)

**Persona :** Employé (utilisateur final équipement)
**Canal :** Application Mobile
**Déclencheur :** Panne ou dysfonctionnement d'un équipement attribué
**Objectif :** Problème signalé + technicien notifié en <30 secondes
**Fréquence :** Sporadique par employé, régulière à l'échelle de l'entreprise

**Narration :**
Konan, développeur, allume son laptop le matin — l'écran scintille et s'éteint. Il ouvre Patrimo Mobile, onglet **"Mes Équipements"**. Son laptop Dell apparaît dans la liste. Il tape **[Signaler un problème]**. Un formulaire ultra-court s'affiche : description courte (texte), photo optionnelle. 20 secondes plus tard, il appuie sur **[Envoyer]**. Confirmation immédiate. Il peut suivre le statut en temps réel : "En attente" → "Réparation en cours" → "Résolu". Amadou et le technicien reçoivent chacun une notification automatique avec tous les détails.

```mermaid
flowchart TD
    A([📱 App Mobile\nÉcran accueil]) --> B[Onglet **Mes Équipements**]
    B --> C[Liste équipements\nassignés à l'employé]
    C --> D[Tap sur asset concerné\n**Dell Laptop XPS 15**]
    D --> E[Fiche asset mobile\nbouton **Signaler un problème** prominent]
    E --> F[Formulaire signalement\nultra-court]
    F --> G[Description courte\nchamp texte simple]
    G --> H{Photo ?\noptionnel}
    H -- Oui --> I[📷 Caméra native\ncapture rapide]
    H -- Non --> J[Submit direct]
    I --> J
    J --> K{Connexion\ndisponible ?}
    K -- Online --> L[⚡ Envoi immédiat]
    K -- Offline --> M[📋 Mise en queue\n**"Sera envoyé dès reconnexion"**\nindicateur visible]
    M --> L
    L --> N[✅ Confirmation immédiate\n**"Votre signalement a été envoyé"**]
    N --> O[Notifications auto\n→ 📧 Amadou + 🔔 Technicien]
    N --> P[Timeline statut\nvisible pour Konan]
    P --> Q{Évolution\nstatut}
    Q -- Technicien prend en charge --> R[🔔 Push : **"Réparation en cours"**]
    Q -- Résolu --> S[🔔 Push : **"Problème résolu ✅"**]
    R --> T([Konan informé\nà chaque étape])
    S --> T

    style A fill:#e8f4f8
    style T fill:#d4edda
    style N fill:#fff3cd
    style M fill:#fff3cd
```

**Optimisations clés :**
- **Formulaire ultra-court** : description + photo optionnelle = zéro barrière
- **Queue offline** : aucun message perdu en cas de mauvaise connexion (critique en Afrique)
- **Timeline statut** : boucle fermée, Konan sait toujours où en est son ticket
- **Notifications push** : proactives, Konan ne doit pas revenir vérifier manuellement

---

### Journey Patterns

Patterns communs extraits des 5 flows, à standardiser dans le design system :

**Pattern Initiation — Accès zéro friction**
- Toutes les actions critiques accessibles depuis le dashboard (0–1 clic)
- Bouton prominent + shortcut clavier pour les actions fréquentes (Ctrl+K pour IA)
- Navigation sidebar uniquement pour les destinations secondaires

**Pattern Feedback — Confirmation à 3 niveaux**
1. **Inline/immédiat** : validation champs en temps réel (erreurs avant submit)
2. **Post-action** : toast de confirmation (succès ou erreur explicite)
3. **Asynchrone** : notifications push/email pour les parties prenantes tierces

**Pattern Récupération — Jamais de dead-end**
- Erreur validation → retour au formulaire avec champs incriminés surlignés
- Erreur système → message friendly + action de retry suggérée
- Résultat vide → suggestion constructive + CTA actionnable (créer / affiner)
- Offline → queue transparente avec indicateur visuel + envoi automatique au retour

**Pattern Completion — Étape suivante toujours évidente**
- Création asset → redirection fiche QR (pas liste générique)
- Attribution → toast + retour liste mise à jour (statut "Assigned" visible)
- Rapport généré → téléchargement auto + option partage direct
- Signalement envoyé → confirmation + accès timeline statut

**Pattern Mobile — Un écran, une action**
- Chaque écran mobile résout un seul objectif (pas de multi-tâches)
- Formulaires courts (≤5 champs visibles, extras en expand optionnel)
- Feedback haptique (vibration) pour actions critiques (scan QR, confirmation)
- Offline gracieux : indicateurs permanents + queue transparente

---

### Flow Optimization Principles

**Principe #1 : Réduction au minimum de clics**
- Web : 3 clics maximum pour toute action fréquente (enregistrement, attribution, recherche)
- Mobile : 4 taps maximum (tolérance plus haute pour les confirmations de sécurité)
- Chaque clic supprimé = friction réduite = adoption renforcée

**Principe #2 : Progressive Disclosure des Exceptions**
- Le chemin principal affiché clairement (champs essentiels, actions primaires)
- Les cas limites et options avancées accessibles sans polluer l'interface principale
- Exemple : champs JSONB optionnels en expand, date retour attribution masquée par défaut

**Principe #3 : Feedback Multidimensionnel**
- Visuel (couleur, icône, animation)
- Textuel (message explicite, contextuel, non générique)
- Haptique sur mobile (vibration scan QR, confirmation soumission)
- Temporel (toast 3–5 secondes, pas de blocage)

**Principe #4 : Résilience Réseau (Critique Afrique)**
- Aucune action ne se perd silencieusement en cas de perte de connexion
- Queue locale visible + sync automatique à la reconnexion
- États réseau en permanence affichés : Online ✅ / Offline 📶 / Syncing ⟳

**Principe #5 : Flows Symétriques Cross-Platform**
- La logique métier est identique Web et Mobile (même étapes, même résultats)
- Les patterns d'interaction divergent selon le contexte (hover vs swipe, modal vs drawer)
- Un utilisateur qui alterne entre les deux plateformes ne se sent jamais perdu

## Component Strategy

### Design System Components

La base Shadcn/ui + Tailwind (choix step 6) couvre les composants génériques de l'interface. Tous ces composants sont disponibles directement, thémés via les tokens D8+D1, sans développement custom.

| Composant Shadcn/ui | Usage Patrimo |
|---|---|
| `Button` (variants: default, outline, ghost, destructive) | Actions primaires, secondaires, danger |
| `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup` | Formulaires asset, filtres, configuration |
| `Form` + react-hook-form | Tous formulaires avec validation zod |
| `Dialog` | Confirmations critiques (suppression, validation) |
| `Sheet` / `Drawer` | Attribution drawer, détails rapides (mobile) |
| `Table` + `DataTable` | Liste assets, rapports, historique |
| `Card` | Conteneur generique KPI, widgets secondaires |
| `Badge` | Statut asset, priorité alerte |
| `Tabs` | Fiche asset (Détails / Historique / QR) |
| `Toast` / `Sonner` | Confirmations actions, erreurs, sync |
| `Command` | Base du Command Palette pour search IA |
| `Popover`, `Tooltip` | Aide contextuelle, infobulles |
| `DropdownMenu`, `ContextMenu` | Menus actions contextuelles |
| `NavigationMenu`, `Breadcrumb` | Sidebar navigation, fil d'Ariane |
| `Alert`, `AlertDialog` | Messages système, confirmations destructives |
| `Progress`, `Skeleton` | Loading states, squelettes chargement |
| `Avatar` | Profil utilisateur, assigné asset |
| `Separator` | Divisions visuelles sections |
| `Accordion` | Champs JSONB optionnels en expand |

---

### Custom Components

15 composants custom identifiés comme nécessaires — non couverts par Shadcn/ui, spécifiques aux besoins métier de Patrimo. Organisés par domaine fonctionnel.

---

#### 1. `AISearchModal`

**Domaine :** Recherche intelligente (Journey 3 — cœur différenciateur)
**Purpose :** Interface de recherche IA plein écran — transformation 2h Excel → <30s
**Usage :** Déclenché par clic search bar ou Ctrl+K depuis n'importe quelle page

**Anatomy :**
- Overlay sombre (backdrop-blur, focus total)
- Input centré large avec placeholder rotatif ("Combien de laptops HP ?", "Qui a le Dell XPS ?")
- Zone suggestions auto-complete (requêtes fréquentes, historique)
- Zone résultats enrichis : Charts + Liste + KPIs + Actions contextuelles
- Footer : indication Ctrl+K / Escape, compteur résultats

**States :**
- `idle` : Input vide, liste suggestions visibles
- `typing` : Auto-complete dropdown actif
- `loading` : Skeleton résultats (progress bar fine en haut)
- `results` : Résultats riches affichés (chart + liste)
- `empty` : Aucun résultat + suggestion constructive + CTA "Créer cet asset"
- `error` : Résultats partiels + message friendly + retry

**Variants :** `full` (desktop, plein écran) / `compact` (mobile, bottom sheet)
**Accessibility :** `role="dialog"`, `aria-modal`, focus trap, Escape ferme, résultats annoncés via `aria-live`

---

#### 2. `DashboardWidget`

**Domaine :** BI Dashboard (North Star metric — 80% consultation hebdo)
**Purpose :** Conteneur configurable pour tous les widgets BI du dashboard
**Usage :** Grille dashboard, personnalisable par l'utilisateur (drag & drop futur V2)

**Anatomy :**
- Header : titre + subtitle + icône + badge période temporelle
- Body : slot pour contenu (chart, liste, KPI, table)
- Footer optionnel : lien "Voir plus", actions rapides, timestamp fraîcheur données

**States :**
- `loading` : Skeleton animé
- `populated` : Données affichées
- `empty` : Illustration + message contextualisé + CTA
- `error` : Icône erreur + retry + message timestamp dernière donnée valide
- `stale` : Indicateur discret "données > 5min" (pas bloquant)

**Variants :**
- `kpi` : Chiffre grand format + tendance (↑12% vs période précédente)
- `chart` : Container recharts/Victory (bar, line, donut)
- `list` : Top N assets / alertes / mouvements récents
- `alert-summary` : Compteurs alertes 🔴🟠🟡

**Accessibility :** graphiques avec `title` + `desc` SVG, données tables en alternative cachée

---

#### 3. `AssetStatusBadge`

**Domaine :** Assets (universel, apparaît dans toutes les vues)
**Purpose :** Représentation visuelle standardisée du statut d'un asset
**Usage :** Tables, fiches, cartes, historique, rapports

**States / Variants :**
| Statut | Couleur | Icône | Label |
|---|---|---|---|
| `available` | `success` vert | ✅ | Disponible |
| `assigned` | `info` bleu | 👤 | Attribué |
| `maintenance` | `warning` amber | 🔧 | Maintenance |
| `retired` | `neutral` gris | 📦 | Retraité |
| `lost` | `danger` rouge | ❓ | Perdu |
| `stolen` | `danger` rouge foncé | 🚨 | Volé |

**Accessibility :** couleur jamais seule — icône + texte toujours présents, `aria-label` complet

---

#### 4. `AssetTimeline`

**Domaine :** Fiche asset — onglet Historique (Journey traçabilité)
**Purpose :** Audit trail visuel chronologique de la vie d'un asset
**Usage :** Onglet "Historique" de la fiche asset (web + mobile)

**Anatomy :**
- Ligne verticale connectrice (timeline axis)
- Événements typés avec icône, date, auteur, description
- Filtres par type d'événement (en-tête collapsible)
- Pagination "Charger plus" (lazy load)

**Event Types :**
| Type | Icône | Description |
|---|---|---|
| `created` | 📦 | Acquisition / Enregistrement |
| `assigned` | ✅ | Attribution (à qui) |
| `unassigned` | ↩️ | Retour stock |
| `transferred` | 🔄 | Transfert utilisateur A → B |
| `maintenance_start` | 🔧 | Début maintenance |
| `maintenance_end` | ✅ | Fin maintenance |
| `modified` | ✏️ | Modification propriétés |
| `exit` | ❌ | Sortie de stock (raison) |
| `problem_reported` | ⚠️ | Signalement problème |
| `problem_resolved` | ✅ | Problème résolu |

**Accessibility :** liste `<ol>` sémantique, dates en `<time>` avec `datetime`, filtre accessible au clavier

---

#### 5. `QRCodePreview`

**Domaine :** Assets QR (Journey 1 — post-création)
**Purpose :** Affichage, téléchargement et impression du QR code d'un asset
**Usage :** Fiche asset (onglet QR), étape finale création, impression batch

**Anatomy :**
- QR code grand format (PNG/SVG)
- Étiquette sous le QR : nom asset + ID court + catégorie
- Actions : [Télécharger PNG] [Télécharger SVG] [Imprimer] [Copier URL]
- Badge "Dernière impression" (traçabilité)

**Variants :**
- `full` : affichage standalone fiche asset
- `thumbnail` : vignette liste (hover → full)
- `batch-item` : version PDF optimisée impression (grille A4)

**Accessibility :** Texte alternatif complet du QR, actions au clavier

---

#### 6. `QuickActionBar`

**Domaine :** Navigation / Actions globales (présent sur toutes les pages Web)
**Purpose :** Accès permanent aux actions critiques sans navigation
**Usage :** Barre fixe bas de page (web) ou bas de l'écran (mobile)

**Anatomy :**
- Bouton primaire **[+ Enregistrer Asset]** (toujours visible)
- Bouton secondaire **[Attribuer]** (contextuel si asset sélectionné)
- Bouton search **[🔍 Recherche IA]** (= Ctrl+K)
- Indicateur réseau (mobile) : Online ✅ / Offline 📶 / Syncing ⟳

**States :**
- `default` : actions standard
- `asset-selected` : état de sélection active (N assets sélectionnés + actions batch)
- `syncing` : animation indicateur sync (non bloquant)

**Accessibility :** `role="toolbar"`, labels ARIA explicites, keyboard nav entre boutons

---

#### 7. `AlertPriorityCard`

**Domaine :** Dashboard — zone alertes (Experience Principle #2)
**Purpose :** Alerte actionnable avec criticité visuelle immédiate
**Usage :** Zone alertes dashboard (prioritaires filtrées 🔴🟠🟡)

**Anatomy :**
- Bande latérale couleur criticité (left border accent)
- Icône criticité + titre court + description
- Timestamp + source (asset concerné, lien cliquable)
- Bouton action inline (Résoudre / Voir asset / Ignorer)

**Variants / Levels :**
| Niveau | Couleur | Exemples |
|---|---|---|
| `critical` 🔴 | Rouge | Asset volé, expiration licence imminente |
| `important` 🟠 | Amber | Stock bas consommable, maintenance dépassée |
| `action_required` 🟡 | Jaune | Attribution temporaire expirée, inventaire à faire |
| `info` 🔵 | Bleu | Livraison attendue, rapport disponible (zone notif uniquement) |

**Accessibility :** `role="alert"` pour critiques, `aria-live="polite"` pour informatives

---

#### 8. `JSONBDynamicForm`

**Domaine :** Création / Modification asset (Journey 1)
**Purpose :** Formulaire adaptatif — champs JSONB qui s'ajustent selon la catégorie sélectionnée
**Usage :** Écran création asset, formulaire modification

**Anatomy :**
- Section "Propriétés communes" (toujours visible)
- Section "Propriétés spécifiques" (s'adapte au type sélectionné)
- Expand optionnel "Champs supplémentaires" (champs JSONB libres)
- Validation inline temps réel (zod schema par catégorie)

**Behavior :**
- Changement catégorie → transition douce nouveaux champs (fade + slide)
- Champs pré-remplis si scan code-barres (auto-fill)
- Dirty state tracking (confirmation si navigation avec champs non sauvegardés)

**Templates JSONB par catégorie :**
- `laptop` : brand, model, serial_number, processor, ram, storage, os
- `vehicle` : brand, model, registration_plate, fuel_type, mileage
- `software_license` : vendor, license_key, expiration_date, seats
- `consumable` : supplier, quantity, unit, reorder_threshold

**Accessibility :** fieldsets sémantiques par section, `aria-required`, erreurs `aria-describedby`

---

#### 9. `NetworkStatusIndicator`

**Domaine :** Mobile — critique terrain Afrique (Flow Optimization Principle #4)
**Purpose :** Indicateur permanent état réseau + queue d'actions en attente
**Usage :** Header mobile permanent, QuickActionBar

**States :**
| État | Icône | Couleur | Label |
|---|---|---|---|
| `online` | ✅ WiFi | Vert discret | "Connecté" |
| `offline` | 📶 barré | Amber visible | "Hors ligne — X actions en attente" |
| `syncing` | ⟳ spinner | Bleu actif | "Synchronisation…" |
| `sync_error` | ⚠️ | Rouge | "Échec sync — Réessayer" |

**Behavior :**
- Online : discret, quasi invisible
- Offline : badge amber proéminent, compteur actions en queue
- Retour connexion : animation sync automatique + toast "X actions synchronisées"

**Accessibility :** `aria-live="polite"` pour changements d'état, pas de couleur seule

---

#### 10. `MobileBottomNavigation`

**Domaine :** Navigation mobile (pattern Uber/Djamo)
**Purpose :** Navigation principale de l'app mobile
**Usage :** Barre fixe en bas de tous les écrans mobile

**Tabs :**
| Tab | Icône | Label | Persona |
|---|---|---|---|
| Dashboard | 📊 | Dashboard | Amadou, Direction |
| Assets | 📦 | Assets | Amadou |
| Scan QR | 📷 | Scanner | Amadou, terrain |
| Mes Équipements | 💼 | Mes Assets | Employé |
| Profil | 👤 | Profil | Tous |

**States :**
- `active` : icône + label colorés (accent brand)
- `default` : icône + label neutres
- `badge` : badge numérique (alertes non lues)

**Accessibility :** `role="navigation"`, `aria-current="page"` sur l'onglet actif, labels explicites

---

#### 11. `ScanQROverlay`

**Domaine :** Scan QR mobile (Journey 1 terrain + identification rapide)
**Purpose :** Interface caméra native avec guide visuel pour scanner les QR assets
**Usage :** Onglet "Scanner" mobile, formulaire création (scan code-barres)

**Anatomy :**
- Vue caméra plein écran
- Cadre guide visuel centré (coins animés, zone de visée)
- Texte instruction : "Pointez vers le QR code de l'asset"
- Bouton saisie manuelle (fallback)
- Feedback succès : flash vert + vibration haptique + transition vers fiche asset

**States :**
- `scanning` : animation cadre pulsant, attente détection
- `detected` : flash vert, vibration, transition
- `error` : "QR non reconnu" + retry + option saisie manuelle
- `permission_denied` : message permission caméra + lien paramètres

**Accessibility :** `aria-label` descriptif, feedback non-visuel (haptique + sonore optionnel)

---

#### 12. `ReportTemplateCard`

**Domaine :** Module Rapports (Journey 4)
**Purpose :** Carte de sélection template de rapport avec aperçu et métadonnées
**Usage :** Catalogue templates rapports

**Anatomy :**
- Thumbnail aperçu rapport (miniature PDF)
- Titre + description courte
- Tags : période suggérée, sections incluses
- Badge "Dernière utilisation" + métadonnées
- Bouton **[Générer]** + lien **[Aperçu]**

**Variants :** `featured` (template le plus utilisé, mise en avant visuelle) / `standard`

---

#### 13. `SidebarNavigation`

**Domaine :** Navigation Web (pattern Stripe — Step 5 inspiration)
**Purpose :** Navigation principale de l'application web
**Usage :** Layout global web — présente sur toutes les pages

**Anatomy :**
- Logo + nom tenant (header sidebar)
- Sections principales (icône + label) :
  - 📊 Dashboard
  - 📦 Assets
  - 👥 Utilisateurs
  - 📈 Rapports
  - ⚙️ Configuration
- Indicateur section active (accent brand, fond subtil)
- Footer : profil utilisateur + déconnexion + NetworkStatus

**States :**
- `expanded` : icône + label (desktop par défaut)
- `collapsed` : icônes seules + tooltips au hover (gain espace)
- `mobile` : hidden, accessible via hamburger → Drawer overlay

**Accessibility :** `role="navigation"`, `aria-current="page"`, keyboard nav complète

---

### Component Implementation Strategy

**Règle #1 : Design Tokens comme unique source de vérité**
Tous les composants custom consomment exclusivement les tokens `_theme-tokens.scss` — jamais de valeurs CSS hardcodées. Garantit la cohérence et supporte le theming multi-tenant sans refactorisation.

**Règle #2 : Composition plutôt qu'héritage**
Les composants custom s'appuient sur les primitives Shadcn/ui quand possible (ex : `AlertPriorityCard` utilise `Card` + `Badge` + `Button` Shadcn/ui) — jamais de recréation from scratch pour des patterns déjà couverts.

**Règle #3 : States exhaustifs obligatoires**
Chaque composant est développé avec TOUS ses états définis (loading, empty, error, disabled) dès la première itération. Pas d'états manquants découverts en production.

**Règle #4 : Accessibilité non-négociable**
WCAG AA minimum sur tous les composants. Couleur jamais seule porteuse d'information. Focus visible. `aria-*` présents dès le développement, pas ajoutés après.

**Règle #5 : Mobile-first pour les composants partagés**
Les composants utilisés sur les deux plateformes (AssetStatusBadge, QuickActionBar, NetworkStatusIndicator) sont conçus mobile-first puis adaptés web — et non l'inverse.

---

### Implementation Roadmap

**Phase 1 — MVP Core (Sprint 1-3) : Flows critiques opérationnels**

Composants bloquants pour les 5 user journeys :

| Composant | Journey | Priorité |
|---|---|---|
| `SidebarNavigation` | Tous | 🔴 P0 |
| `MobileBottomNavigation` | Tous mobile | 🔴 P0 |
| `JSONBDynamicForm` | Journey 1 — Enregistrement | 🔴 P0 |
| `AssetStatusBadge` | Journey 1, 2 | 🔴 P0 |
| `QRCodePreview` | Journey 1 | 🔴 P0 |
| `AISearchModal` | Journey 3 | 🔴 P0 |
| `DashboardWidget` (kpi + chart) | Journey 3, 4 | 🔴 P0 |
| `QuickActionBar` | Journey 1, 2 | 🟠 P1 |
| `AlertPriorityCard` | Dashboard | 🟠 P1 |
| `NetworkStatusIndicator` | Journey 5 offline | 🟠 P1 |

**Phase 2 — Enrichissement UX (Sprint 4-6) : Fluidité et rétention**

| Composant | Journey | Priorité |
|---|---|---|
| `AssetTimeline` | Fiche asset — traçabilité | 🟠 P1 |
| `ScanQROverlay` | Journey 1 terrain, identification | 🟠 P1 |
| `ReportTemplateCard` | Journey 4 — rapports | 🟡 P2 |
| `DashboardWidget` (list + alert-summary) | Dashboard North Star | 🟡 P2 |

**Phase 3 — Optimisation (Sprint 7+) : Performance et personnalisation**

- Drag & drop widget dashboard (personnalisation)
- `DashboardWidget` variant avancé (drill-down charts)
- Thème tenant live-preview (admin tenants)
- Composants rapports avancés (PowerPoint export, graphiques custom)

## UX Consistency Patterns

Référentiel des décisions d'interaction standardisées pour Patrimo. Ces patterns garantissent qu'un utilisateur ayant appris un comportement à un endroit le retrouve identique partout dans l'application.

---

### Button Hierarchy

**Règle générale : un seul bouton primaire par vue**
Chaque écran ou section a une action dominante claire. La prolifération de boutons primaires multiples détruit la hiérarchie et crée de l'hésitation.

| Niveau | Variant | Usage | Exemples Patrimo |
|---|---|---|---|
| **Primaire** | `Button` solid accent | Action principale de la page | [Enregistrer Asset], [Générer PDF], [Confirmer Attribution] |
| **Secondaire** | `Button` outline | Action alternative ou complémentaire | [Annuler], [Aperçu], [Exporter Excel] |
| **Ghost / Tertiary** | `Button` ghost | Action contextuelle discrète | [Modifier], [Voir détails], [Réessayer] |
| **Destructive** | `Button` destructive | Actions irréversibles uniquement | [Supprimer Asset], [Révoquer accès] |
| **Icon-only** | `Button` size="icon" | Actions très fréquentes dans tables | [✏️ Modifier], [🗑️ Supprimer], [📋 Copier QR] |

**Placement :**
- Actions primaires : alignées à droite ou centrées (formulaires), bien séparées visuellement
- Actions destructives : jamais adjacentes à l'action primaire sans confirmations intermédiaires
- Barre d'actions batch (sélection multiple) : barre fixe en bas de liste avec compteur sélectionnés

**Mobile :**
- Boutons touch target minimum 44×44px
- Bouton primaire pleine largeur dans les formulaires et confirms
- Pas d'icon-only sans label pour les actions importantes

---

### Feedback Patterns

**Principe : chaque action utilisateur mérite une réponse système explicite.**

#### Toasts (notifications éphémères)

Utilisés pour confirmer le résultat d'une action sans bloquer le flux.

| Type | Couleur | Durée | Icône | Exemples |
|---|---|---|---|---|
| `success` | Vert | 3s | ✅ | "Asset enregistré", "Attribution confirmée" |
| `error` | Rouge | 6s + dismiss | ❌ | "Erreur réseau — réessayez", "Champ manquant" |
| `warning` | Amber | 5s | ⚠️ | "Session expire dans 5 minutes" |
| `info` | Bleu | 4s | ℹ️ | "Synchronisation en cours (3 actions)" |

**Règles :**
- Maximum 3 toasts simultanés (stack vertical bas-droite web, bas-centre mobile)
- Les erreurs critiques requièrent un dismiss explicite (pas d'auto-dismiss)
- Message toujours actionnable ou informatif — jamais générique ("Succès !")
- Toast de synchro offline → success toast à la reconnexion ("3 actions synchronisées")

#### Confirmations (Dialog / AlertDialog)

Utilisées uniquement pour les actions à risque élevé ou irréversibles.

| Situation | Type | Exemple |
|---|---|---|
| Suppression asset | `AlertDialog` destructive | "Supprimer Dell XPS 15 ? Cette action est réversible sous 30 jours." |
| Attribution permanente | `Dialog` confirm | Preview attribution + [Confirmer] / [Annuler] |
| Sortie formulaire non sauvegardé | `AlertDialog` warning | "Modifications non sauvegardées. Quitter quand même ?" |
| Révocation accès utilisateur | `AlertDialog` destructive | Texte + saisie confirmation (nom asset ou "CONFIRMER") |

**Règle anti-lassitude :** Pas de confirmation pour les actions facilement réversibles (modification, ajout photo). La confirmation est réservée aux actions à conséquences importantes.

#### Indicateurs de chargement

| Contexte | Pattern | Comportement |
|---|---|---|
| Chargement page / section | `Skeleton` | Blocs gris animés reproduisant la forme du contenu |
| Action bouton (submit) | `Button` + spinner inline | Bouton désactivé + spinner remplace label |
| Recherche IA | Progress bar fine + skeleton résultats | Barre de progression en haut du modal |
| Upload photo | Progress bar filaire sous le champ | Pourcentage visible |
| Sync background | `NetworkStatusIndicator` syncing | Discret, non-bloquant |

**Règle :** Toujours indiquer la progression — jamais de bouton spinner sans feedback de progression pour les actions >2s.

---

### Form Patterns

#### Structure générale

```
[Label]          ← toujours visible (pas placeholder seul)
[Input field]    ← focus ring visible, état clair
[Helper text]    ← optionnel, guidage contextuel
[Error message]  ← inline, sous le champ, rouge + icône ❌
```

**Validation :**
- **Inline temps réel** : validation au `blur` (perte focus), pas au `change` (évite spam erreurs)
- **Au submit** : tous les champs invalides surlignés simultanément + scroll vers le premier
- Messages d'erreur : spécifiques et actionnables ("Numéro de série requis" vs "Champ invalide")
- Champs optionnels : labellisés `(optionnel)` — jamais les obligatoires avec `*` seul

#### Patterns spécifiques Patrimo

**Formulaire création asset (JSONBDynamicForm) :**
- Section "Propriétés communes" toujours visible (5 champs max)
- Section "Spécifique [Catégorie]" : apparaît avec transition douce au changement de catégorie
- Section "Champs supplémentaires" : accordéon expand `+` — cachée par défaut
- Auto-save brouillon après 30s d'inactivité (récupération si fermeture accidentelle)

**Formulaire attribution (Drawer) :**
- Un seul champ essentiel visible (autocomplete utilisateur)
- Champs optionnels (date retour, notes) en expand accordéon
- Preview récapitulatif avant confirmation (pattern Djamo)

**Formulaire signalement mobile :**
- ≤ 3 champs visibles (description + urgence optionnel + photo optionnelle)
- Pas de labels longs — placeholders descriptifs acceptables ici (contexte ultra-court)
- Bouton [Envoyer] pleine largeur, prominent

#### Autocomplete & Search dans formulaires

- Délai debounce 300ms avant requête
- Minimum 2 caractères pour déclencher la recherche
- Loading state : spinner discret dans le champ
- "Aucun résultat" + option "Créer nouveau..." si applicable
- Sélection clavier (flèches + Entrée) obligatoire

---

### Navigation Patterns

#### Web — Structure générale

```
┌─────────────────────────────────────────────────────┐
│  [Logo/Tenant]    [Topbar: Search IA] [Notifs] [User]│  ← Topbar fixe
├──────────┬──────────────────────────────────────────┤
│ Sidebar  │                                          │
│ ────     │         Content Area                     │
│ 📊 Dash  │                                          │
│ 📦 Assets│                                          │
│ 👥 Users │                                          │
│ 📈 Reports│                                         │
│ ⚙ Config │                                          │
│          │                                          │
│ [Profile]│                                          │
│ [NetStat]│                                          │
└──────────┴──────────────────────────────────────────┘
│         [QuickActionBar fixe]                        │  ← Bas de page
└─────────────────────────────────────────────────────┘
```

**Règles sidebar :**
- Hiérarchie max 2 niveaux (section → sous-section)
- Sous-sections visibles uniquement si section parente active (pas tout déplié par défaut)
- Section active : fond accent subtil + accent couleur label + barre gauche
- Collapsible : icônes seules + tooltips au hover (shortcut `[` pour toggle)

**Topbar :**
- Search bar IA : bouton prominent (pas juste icône) — "🔍 Rechercher ou demander..." + Ctrl+K
- Cloche notifications : badge rouge compteur non-lus, click → dropdown dernières alertes
- Avatar utilisateur : click → dropdown (Profil / Paramètres / Déconnexion)

#### Mobile — Patterns de navigation

**Bottom Navigation (5 onglets max) :** navigation principale
**Back button système** : respecté — pas de navigation custom qui casse le back natif
**Swipe gestures :**
- Swipe left sur ligne asset → quick actions (Attribuer / Modifier / Voir QR)
- Pas de swipe gestes custom complexes (risque collision navigation système)

**Drill-down pattern :**
- Liste → Fiche détail : slide-in depuis la droite
- Retour : slide-out vers la gauche (bouton back + swipe edge)
- Pas de modals plein-écran sur mobile sauf cas exceptionnels (scan QR)

#### Breadcrumbs

Utilisés uniquement quand la profondeur de navigation dépasse 2 niveaux :
- Format : `Dashboard > Assets > Dell XPS 15 > Historique`
- Dernier élément non cliquable (page courante)
- Mobile : affichage condensé `< [Parent immédiat]` uniquement

---

### Modal & Overlay Patterns

| Pattern | Usage | Taille | Dismiss |
|---|---|---|---|
| `Dialog` | Confirmations, formulaires courts | sm → md | Escape + clic backdrop + [Annuler] |
| `Sheet` (side) | Formulaires moyens, détails contextuels | 400–600px | Escape + clic backdrop + [×] |
| `AISearchModal` | Recherche IA (focus total) | Plein écran | Escape + [×] + clic extérieur |
| `ScanQROverlay` | Scan QR mobile | Plein écran | Bouton [✕] explicite |
| `BottomSheet` | Actions contextuelles mobile | Auto-height | Swipe down + tap extérieur |

**Règles universelles :**
- Toujours une action de fermeture visible (pas de modals sans [×] ou [Annuler])
- Focus trap dans le modal (tab ne sort pas du modal)
- Scroll de la page derrière bloqué (no scroll bleeding)
- Mobile : BottomSheet préféré au Dialog (plus naturel tactile)
- Jamais de modal dans un modal (refactoriser en étapes ou drawer latéral)

---

### Empty States & Loading States

#### Empty States — 4 scénarios

**1. Première utilisation (onboarding)**
```
[Illustration friendly — dashboard vide lumineux]
"Votre patrimoine prendra vie ici !"
Sous-titre : "Commencez par enregistrer vos premiers assets."
[CTA primaire : + Enregistrer mon premier asset]
```

**2. Recherche sans résultat**
```
[Illustration robot perplexe]
"Aucun asset correspondant trouvé"
Suggestions : "Vérifiez l'orthographe · Termes plus généraux"
Recherches similaires : [Laptop Dell] [Laptop HP]
[CTA optionnel : Créer cet asset]
```

**3. Section vide (après filtrage)**
```
[Icône filtre barré]
"Aucun résultat avec ces filtres"
[Réinitialiser les filtres]
```

**4. Aucune alerte (état positif)**
```
[Icône shield vert]
"Aucune alerte critique — tout est sous contrôle ✅"
[Sous-titre discret : "Dernière vérification il y a 2 min"]
```

**Règles :**
- Jamais d'écran blanc vide — toujours illustration + message + CTA
- Ton positif pour les "bons" empty states (aucune alerte)
- CTA toujours actionnable et contextuel (pas "Commencer")

---

### Search & Filtering Patterns

#### Recherche IA (AISearchModal)

- Déclencheurs : clic search bar topbar, Ctrl+K, bouton QuickActionBar
- Langage naturel uniquement (pas d'opérateurs booléens à mémoriser)
- Auto-complete : suggestions requêtes fréquentes + historique personnel (max 5)
- Résultats groupés par type si query ambiguë (Assets / Utilisateurs / Rapports)
- Action d'accès rapide sur chaque résultat (Voir / Attribuer / Modifier)

#### Filtres (listes assets, rapports)

**Pattern "Filtres inline" (web, listes denses) :**
- Barre filtres collapsible sous la topbar de section
- Chips actifs visibles : `Statut: Disponible ×` `Catégorie: IT ×`
- [Tout effacer] si ≥2 filtres actifs
- Compteur résultats en temps réel à droite : "147 assets"

**Pattern "Filtres drawer" (mobile) :**
- Bouton [🔽 Filtres] ouvre bottom sheet
- Sections accordéon par catégorie filtre
- [Appliquer (147)] bouton sticky en bas du drawer
- Badge sur le bouton filtre indique le nombre de filtres actifs

**Règles communes :**
- Filtres persistants dans la session (pas réinitialisés à chaque navigation)
- URL mise à jour avec les filtres actifs (partage lien filtré possible)
- Résultats se mettent à jour sans rechargement de page (réactif)

---

### Notification Patterns

#### Hiérarchie des notifications (cf. Experience Principle #2)

**Zone dashboard (alertes actionnables) :**
- Affiche uniquement 🔴 Critique + 🟠 Important + 🟡 Action requise
- Max 5 alertes visibles avant "Voir toutes les alertes"
- Chaque alerte a un bouton d'action inline (résoudre / ignorer / voir)

**Zone notifications (cloche topbar) :**
- Toutes les notifications incluant 🔵 Info
- Dropdown max 10 dernières + lien "Voir tout"
- Badge rouge disparaît au clic sur la cloche
- "Tout marquer comme lu" en haut du dropdown

**Notifications push (mobile) :**
- Catégories opt-in dans les paramètres (utilisateur contrôle)
- Timing intelligent : éviter hors heures bureau (22h–7h)
- Deep link direct : tap notification → écran exact concerné (pas juste la homepage)
- Groupement par type si rafale (pas 20 toasts d'un coup)

---

### Data Display Patterns

#### Tables (liste assets, rapports)

**Colonnes :**
- Colonnes fixes essentielles : Nom + Statut + Catégorie + Assigné à + Date
- Colonnes optionnelles visibles/masquables via [⚙ Colonnes]
- Tri : clic en-tête colonne → asc → desc → neutre (cycle 3 états)
- Tri actif : indicateur flèche + mise en avant légère colonne

**Interactions lignes :**
- Hover → révèle quick actions (icônes discrets)
- Clic ligne → ouvre fiche détail (pas de double-clic)
- Checkbox → sélection pour actions batch
- Keyboard : flèches navigation entre lignes, Entrée → ouvre, Espace → sélectionne

**Pagination :**
- Par défaut 25 lignes/page (configurable 25/50/100)
- Pagination numérique + [Précédent] [Suivant]
- Mobile : infinite scroll (pas de pagination numérique)

#### KPI Cards (dashboard)

- Chiffre principal : taille large, gras, position haute
- Tendance : badge coloré + flèche (↑ +12% vs mois dernier)
- Label : discret, sous le chiffre
- Timestamp fraîcheur : "il y a 3 min" en caption (confiance données)

## Responsive Design & Accessibility

### Responsive Strategy

Patrimo adopte une stratégie **dual-first** assumée : les deux plateformes (Web admin et Mobile terrain) sont conçues indépendamment avec leurs propres paradigmes d'interaction optimaux — tout en partageant les design tokens, la logique métier et l'identité visuelle. Ce n'est pas du responsive "shrink desktop", c'est deux expériences pensées pour leurs contextes.

**Web Admin — Desktop-optimized**
Conception centrée densité d'information et efficacité clavier. L'espace supplémentaire est exploité, pas juste rempli :
- Layout 2 colonnes (sidebar + content) avec content area large
- DataTables denses avec colonnes configurables
- Hover states et keyboard shortcuts pour power users
- Infos contextuelles accessibles sans navigation (tooltips, popovers)
- Formulaires multi-colonnes pour optimiser l'espace vertical

**Mobile — Touch-optimized**
Conception centrée actions terrain, lisibilité en conditions difficiles et offline :
- Layouts mono-colonne, typographie grande, contraste élevé
- Touch targets généreux (minimum 44×44px, idéal 48×48px)
- Navigation via thumb zone (bas de l'écran)
- Interactions gestuelles natives (swipe, pull-to-refresh)
- Performance réseau prioritaire (lazy load, images optimisées)

**Tablet — Adaptive bridge**
Les tablettes utilisées dans Patrimo sont principalement des cas terrain occasionnels (Amadou en déplacement entrepôt avec tablette). Stratégie : version mobile sur tablette portrait, version web simplifiée sur tablette paysage.

---

### Breakpoint Strategy

Stack Tailwind CSS avec breakpoints standard enrichis d'un point critique pour les tablettes terrain :

| Breakpoint | Valeur | Layout | Contexte principal |
|---|---|---|---|
| `xs` | < 480px | Mobile small | Smartphones Android entrée de gamme (marché africain) |
| `sm` | 480–767px | Mobile standard | Smartphones mid-range (majorité utilisateurs terrain) |
| `md` | 768–1023px | Tablet portrait | Usage occasionnel terrain / direction |
| `lg` | 1024–1279px | Desktop compact | Laptops 13–14" (Amadou en bureau) |
| `xl` | 1280–1535px | Desktop standard | Écrans bureau 15–24" |
| `2xl` | ≥ 1536px | Desktop large | Multi-monitors, direction |

**Règles d'adaptation par breakpoint :**

`xs` / `sm` (Mobile) :
- Sidebar masquée → BottomNavigation
- Tables → Cartes empilées (card view)
- Modals Dialog → BottomSheet
- Formulaires → Mono-colonne, champs full-width
- Dashboard widgets → Scroll vertical unique colonne
- QuickActionBar → Intégrée BottomNavigation

`md` (Tablet) :
- Portrait : identique mobile (BottomNavigation)
- Paysage : Sidebar réduite icônes-only + contenu 2 colonnes
- Tables → Affichage complet avec colonnes essentielles

`lg`+ (Desktop) :
- SidebarNavigation expanded (240px) + TopBar + QuickActionBar
- Dashboard → Grille 2–3 colonnes widgets
- Tables → Toutes colonnes configurables
- Formulaires → 2 colonnes si contexte le permet
- Hover states activés, keyboard shortcuts disponibles

**Mobile-first par défaut :** tout le CSS est écrit mobile-first (styles base = mobile, media queries = `min-width` pour agrandir).

---

### Accessibility Strategy

**Niveau cible : WCAG 2.1 AA** — standard industrie, obligatoire pour SaaS professionnel. AAA non ciblé (contraintes practicabilité trop élevées), niveau A insuffisant pour un outil professionnel utilisé quotidiennement.

**Contexte spécifique Patrimo — marchés émergents :**
- Appareils Android mid-range : TalkBack comme lecteur d'écran principal (pas JAWS)
- Connexions lentes : accessibilité même en dégradation réseau
- Forte diversité daltonisme en Afrique de l'Ouest (8% hommes) — patterns couleur critiques
- Usage en extérieur fréquent : contraste élevé non-négociable

#### Contraste et Couleurs

- Texte normal : ratio minimum **4.5:1** (WCAG AA)
- Texte large (≥ 18px / ≥ 14px bold) : ratio minimum **3:1**
- Composants interactifs (boutons, inputs) : ratio bordure/fond minimum **3:1**
- **Règle Patrimo** : couleur jamais seule porteuse d'information — toujours accompagnée d'icône + texte (critique pour les AssetStatusBadge et AlertPriorityCard)
- Test daltonisme obligatoire sur les palettes d'alerte 🔴🟠🟡 (Deuteranopie, Protanopie)

#### Navigation Clavier (Web)

| Interaction | Comportement attendu |
|---|---|
| `Tab` | Navigation séquentielle entre éléments interactifs |
| `Shift+Tab` | Navigation inverse |
| `Entrée` / `Espace` | Activation bouton / sélection checkbox |
| `Escape` | Fermeture modal / dropdown / search modal |
| `Flèches` | Navigation dans listes, menus, tableaux |
| `Ctrl+K` | Ouverture AISearchModal (shortcut documenté) |
| `[` | Toggle sidebar collapsed/expanded |

**Focus indicators :**
- Focus ring visible sur TOUS les éléments interactifs (pas de `outline: none` sans alternative)
- Style focus : anneau 2px, couleur accent brand, offset 2px (visible sur fonds clairs et sombres)
- Focus trap dans les modals (Tab ne sort pas du Dialog)
- Skip link "Aller au contenu principal" visible au premier Tab (masqué visuellement sinon)

#### Lecteurs d'Écran

**Sémantique HTML prioritaire :**
- Titres hiérarchiques (`h1`→`h2`→`h3`) respectés sans sauts
- Listes `<ul>/<ol>` pour tous les groupes d'items
- `<button>` pour les actions, `<a>` pour les navigations uniquement
- `<table>` avec `<thead>`, `<caption>` pour les DataTables
- `<time datetime="...">` pour toutes les dates (AssetTimeline)

**ARIA ciblé (uniquement quand HTML sémantique insuffisant) :**
- `role="dialog"` + `aria-modal="true"` + `aria-labelledby` sur les modals
- `role="alert"` + `aria-live="assertive"` pour les erreurs critiques
- `aria-live="polite"` pour les mises à jour non-urgentes (résultats recherche, sync status)
- `aria-current="page"` sur l'élément de navigation actif
- `aria-expanded` sur les accordéons, dropdown, sidebar collapsible
- `aria-label` explicites sur les boutons icon-only
- `aria-describedby` reliant les champs aux messages d'erreur

**Graphiques et visualisations BI :**
- Chaque chart SVG avec `<title>` + `<desc>` décrivant les données
- Table de données cachée visuellement (`.sr-only`) comme alternative textuelle complète
- Couleurs des charts : palette accessible daltonisme + patterns/hachures en complément

#### Mobile — Accessibilité (Android/TalkBack)

- Touch targets minimum **48×48px** (recommandation Google Material pour Android)
- Labels explicites sur tous les éléments (TalkBack lit le label, pas le placeholder)
- Groupement d'éléments liés avec `accessibilityLabel` composite (React Native / wrapper web)
- Feedback haptique documenté comme complément (jamais seul canal) — vibration scan QR
- Pas de gestures complexes sans alternative tap simple (swipe-to-delete = aussi bouton visible)

---

### Testing Strategy

#### Tests Responsiveness

**Appareils prioritaires à tester (basés sur marché cible Afrique) :**

| Appareil | Résolution | Priorité |
|---|---|---|
| Samsung Galaxy A-series (A14, A34) | 393×873px | 🔴 P0 — dominant marché |
| Tecno / Infinix mid-range | 360×800px | 🔴 P0 — marché africain |
| iPhone SE (3ème gen) | 375×667px | 🟠 P1 |
| iPad (9ème gen) portrait | 768×1024px | 🟠 P1 |
| Laptop 14" (1366×768px) | 1366×768px | 🟠 P1 — common bureau Afrique |
| Desktop 1920×1080px | 1920×1080px | 🟡 P2 |

**Navigateurs :**
- Chrome Android (dominant marché africain) : 🔴 P0
- Chrome Desktop : 🔴 P0
- Firefox Desktop : 🟠 P1
- Safari iOS : 🟠 P1
- Samsung Internet Browser : 🟡 P2 (populaire en Afrique)

**Tests réseau (critique marché cible) :**
- 4G standard (objectif principal)
- 3G (simulation Chrome DevTools) : dashboard doit charger < 5s
- Offline complet : mobile doit afficher assets en cache + queue transparente

#### Tests Accessibilité

**Outils automatisés (intégrés CI/CD) :**
- `axe-core` via `jest-axe` — tests unitaires composants
- Lighthouse Accessibility score cible : ≥ 90
- `eslint-plugin-jsx-a11y` — linting statique

**Tests manuels (par sprint) :**
- Navigation clavier complète de chaque flow critique (Journey 1–5)
- TalkBack (Android) sur les 5 user journeys — appareil réel préféré à émulateur
- VoiceOver (iOS) sur Journey 5 (signalement mobile employé)
- NVDA + Chrome (Windows) sur Journey 3 et 4 (search IA + rapports)

**Tests daltonisme :**
- Simulation Deuteranopie + Protanopie via Chrome DevTools sur tous les états d'alertes
- Validation palettes statuts assets (AssetStatusBadge) et alertes (AlertPriorityCard)

**Tests utilisateurs :**
- Inclure 1–2 utilisateurs malvoyants ou utilisateurs TalkBack dans les sessions de test utilisateur Phase 2
- Test avec "utilisateurs lunettes" en conditions lumière extérieure forte (simulation contexte terrain Afrique)

---

### Implementation Guidelines

#### Développement Responsive

```css
/* Mobile-first — base styles = mobile */
.asset-card { display: flex; flex-direction: column; }

/* Tablet et au-dessus */
@media (min-width: 768px) {
  .asset-card { flex-direction: row; }
}

/* Desktop */
@media (min-width: 1024px) {
  .dashboard-grid { grid-template-columns: repeat(3, 1fr); }
}
```

**Unités CSS :**
- Typographie : `rem` (respecte les préférences taille police utilisateur)
- Spacing : tokens Tailwind (basés `rem`)
- Largeurs containers : `%` ou `vw` avec `max-width`
- Touch targets : `min-height: 44px` / `min-width: 44px` toujours en px absolus

**Images et assets :**
- Images : `srcset` avec variantes 1x / 2x / webp
- Icons : SVG inline (scalable, colorable via CSS, accessible)
- Illustrations empty states : SVG optimisés (< 10KB)

#### Développement Accessibilité

**Checklist par composant (Definition of Done) :**
- [ ] Contraste couleurs validé (outil : Colour Contrast Analyser)
- [ ] Navigation clavier testée (Tab, Escape, flèches)
- [ ] `aria-label` / `aria-labelledby` présents sur éléments interactifs sans label visible
- [ ] États (hover, focus, active, disabled, error) tous visibles
- [ ] Pas d'information transmise par couleur seule
- [ ] Annonces `aria-live` pour les mises à jour dynamiques

**Pattern focus management dans les modals :**
```typescript
// À l'ouverture du modal : focus sur le premier élément interactif
useEffect(() => {
  if (isOpen) firstFocusableElementRef.current?.focus();
}, [isOpen]);

// À la fermeture : retour focus sur l'élément déclencheur
useEffect(() => {
  if (!isOpen) triggerElementRef.current?.focus();
}, [isOpen]);
```

**Skip link (layout global web) :**
```html
<a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-primary focus:rounded">
  Aller au contenu principal
</a>
<main id="main-content">...</main>
```

**Performance et accessibilité (lien direct) :**
- Core Web Vitals ciblés : LCP < 2.5s, FID < 100ms, CLS < 0.1
- Prefetch des routes critiques (dashboard, assets) après login
- Virtual scrolling pour listes > 100 assets (évite DOM bloat = accessibilité lecteurs d'écran)
- Skeleton screens > spinner global (les lecteurs d'écran peuvent naviguer pendant le chargement)

