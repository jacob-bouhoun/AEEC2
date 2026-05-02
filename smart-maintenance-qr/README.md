# Smart Maintenance QR

Prototype web simple pour remplacer les feuilles de maintenance preventive par un flux QR mobile-friendly.

## Ce que fait l'application

- Liste des machines avec ID, zone et frequence PMP
- Lien cible par machine pouvant etre encode ensuite dans un QR code
- Formulaire de controle pre-rempli via `?machine=ID`
- Historique horodate des inspections
- Vue alertes pour anomalies et demandes de pieces
- Dashboard superviseur avec priorites simples

## Comment l'utiliser

1. Ouvrir `index.html` dans un navigateur.
2. Aller dans `Machines` pour ajouter ou verifier le parc.
3. Copier le lien d'une machine et le convertir en QR code avec votre outil d'impression habituel.
4. Scanner le QR ou ouvrir l'URL avec `?machine=EXTR-2001`.
5. Remplir le formulaire de controle depuis un telephone.

## Limites du MVP

- Stockage en `localStorage` pour la demo
- Pas encore de vraie base distante
- Pas encore d'envoi automatique email / Teams
- Pas encore d'authentification ni de roles

## Prochaine evolution recommandee

1. Backend Node/Express ou service low-code type Airtable / Power Automate
2. Base SQL ou Airtable pour conserver l'historique multi-utilisateurs
3. Notifications Teams / email a la soumission d'une alerte
4. Piece jointe photo reelle
5. API ERP / GMAO pour creer ticket et commande de piece
