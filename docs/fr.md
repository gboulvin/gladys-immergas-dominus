# Immergas Dominus

Pilotez votre chaudière Immergas via son module Wi-Fi Dominus.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Immergas Dominus** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

1. Ouvrez l'onglet **Configuration** et renseignez : l'**adresse du module** (IP ou nom d'hôte), le **port** (2000 par défaut), l'**adresse MAC** imprimée sur le module et son **mot de passe**.
2. Cliquez sur **Tester la connexion**, puis enregistrez.
3. Dans **Appareils**, lancez une recherche et ajoutez la chaudière.

## Utilisation

L'appareil chaudière expose la température de la pièce, la consigne de chauffage (modifiable), la température et la consigne d'eau chaude (modifiable), la température extérieure (si une sonde est raccordée) et le code défaut (0 = aucun). Les valeurs sont lues chaque minute par défaut ; l'intervalle se règle dans la configuration.

**Important :** le module n'accepte qu'une connexion à la fois. Gladys ouvre une connexion courte à chaque lecture puis la ferme, mais l'application Immergas peut être refusée à ce moment-là.

## Scènes et tableaux de bord

- **Déclencheurs :** défaut de la chaudière, défaut effacé, mode modifié (veille, été, refroidissement, hiver).
- **Actions :** changer le mode de la chaudière, régler la consigne d'eau chaude (30 à 65 °C), lire la chaudière maintenant.
- **Widget :** _Chaudière_, avec températures pièce et eau chaude, mode, défaut et boutons de mode.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-immergas-dominus/issues).
