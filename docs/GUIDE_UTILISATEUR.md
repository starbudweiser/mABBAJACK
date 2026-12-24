# Guide d'utilisation de mABBAJACK 3.0.0

mABBAJACK installe des modlists Wabbajack sur un Mac, sans machine virtuelle Windows. C'est un projet indépendant, non affilié à Wabbajack, à Nexus Mods ni à Bethesda.

## Ce qu'il faut

- macOS 14 Sonoma ou plus, sur Apple Silicon.
- Une copie légale du jeu.
- Une clé API Nexus Mods. Un compte Premium automatise les téléchargements.
- De la place : une grosse modlist pèse souvent 40 à 65 Go.

L'appli embarque ses outils (Node, 7zz, unar, texconv). Il n'y a rien d'autre à installer.

## Installer l'appli

Téléchargez la [dernière version](https://github.com/starbudweiser/mABBAJACK/releases/latest), décompressez-la et placez `mABBAJACK.app` dans Applications.

## La fenêtre

La barre latérale donne accès à Modlists, Préparation, Progression, Inspecteur, Téléchargements et Paramètres. La recherche s'ouvre avec ⌘K. La barre du haut indique le jeu détecté et l'état de la connexion Nexus.

![Galerie](img/galerie-fr.jpg)

## Choisir une modlist

La galerie réunit plus de 200 listes officielles. Filtrez par version de Skyrim, par jeu ou par tag, puis triez par taille, nom ou date. Un clic sur une carte ouvre sa fiche ; **Installer** télécharge le fichier `.wabbajack` et ouvre la préparation.

Si vous avez déjà le fichier, déposez-le sur la fenêtre ou choisissez **Fichier > Ouvrir un fichier .wabbajack**.

![Fiche d'une liste](img/fiche-fr.jpg)

## Préparer l'installation

![Préparation](img/preparation-fr.jpg)

1. **Votre jeu** : il est cherché dans Steam, CrossOver et `/Volumes/*/GAMES`. S'il n'est pas trouvé, choisissez le dossier qui contient « Data ».
2. **Dossier des téléchargements** : les archives des mods. Gardez-les pour les mises à jour.
3. **Dossier de la modlist installée** : la liste prête à jouer. L'espace nécessaire et l'espace libre sont indiqués.
4. **Compte Nexus** : collez votre clé API et validez-la.
5. **Adaptation au Mac** (voir plus bas).
6. **Personnaliser** : profil et mods optionnels, quand la liste en propose.

Cliquez sur **Lancer l'installation**.

## Suivre l'installation

![Progression](img/progression-fr.jpg)

L'écran affiche l'étape, le pourcentage, le temps restant et le fichier en cours. Vous pouvez mettre en pause, reprendre ou annuler. **Afficher les détails** déroule le journal.

À la fin, ouvrez le dossier, copiez son contenu dans le dossier Data de Skyrim et lancez le jeu. Le fichier `plugins.txt` se consulte depuis le même écran.

## Comptes Nexus

Avec un compte Premium, tout se télécharge automatiquement. Avec un compte gratuit, ouvrez **Téléchargements**, puis pour chaque archive : sa page Nexus, **Mod Manager Download**, **Slow download**. mABBAJACK reçoit le fichier par le lien `nxm://` et le range. La fenêtre signale si une autre appli (Vortex, mORTEX) reçoit ces liens. Cliquez ensuite sur **Vérifier les fichiers**.

![Téléchargements à la main](img/manuels-fr.jpg)

Les sources Wabbajack CDN, Google Drive, MediaFire, ModDB et Mega sont prises en charge.

## Adaptation au Mac

![Adaptation au Mac](img/adaptation-fr.jpg)

- **Dossier universel (Stock)**, présélectionné : rien n'est ajouté ni modifié. Le dossier se copie vers Windows, CrossOver ou Wine.
- **Bouteille CrossOver** : le jeu est préparé avec le kit DXMT de mORTEX (pont DLSS, réglages d'affichage, DLL de la bouteille). Ce mode demande une bouteille CrossOver. Le bilan Mac permet d'annuler chaque correctif ou tous d'un coup ; les fichiers d'origine restent dans `_MAC_BACKUP`. Gardez ce dossier.

Bottled Shaders (1.0.26 ou plus) peut se télécharger avec votre clé Nexus.

## Inspecteur

Il montre les archives requises (présentes ou manquantes), les directives, les fichiers inclus, les patchs et les plugins d'une liste.

![Inspecteur](img/inspecteur-fr.jpg)

## Mettre à jour une liste

Chargez la nouvelle version avec le même dossier. Les mods ajoutés, retirés et modifiés sont affichés. Seuls les fichiers nouveaux ou modifiés sont réinstallés, et les fichiers retirés de la liste sont supprimés.

## Paramètres

![Paramètres](img/reglages-fr.jpg)

Apparence (automatique, sombre, clair), grand texte, options avancées, clé Nexus, dossiers par défaut et nombre de tâches en parallèle. **Nettoyage des téléchargements** met à la Corbeille, après confirmation, les archives qu'aucune liste installée n'utilise.

La langue se change dans le menu **Langue** : français, anglais, espagnol ou italien.

## Données et réseau

La clé Nexus est rangée dans le trousseau macOS. Les journaux sont dans `~/Library/Logs/mABBAJACK/`. L'appli se connecte à GitHub (catalogue, nouvelles versions), à Nexus Mods et aux sites qui hébergent les fichiers. Pour traduire les descriptions des modlists, leur texte est envoyé au service MyMemory.

## Limites et dépannage

- Les BSA recréés ne sont pas compressés. Au-delà de 2 Go dans un BSA, les fichiers sont installés en fichiers libres à côté de l'archive.
- Les masters du Stock Game peuvent différer du manifeste ; ils sont conservés, avec un avertissement.
- Clé Nexus expirée : l'installation s'arrête avec un message. Collez une nouvelle clé.
- Archives manquantes : ajoutez-les au dossier des téléchargements et relancez.
- Autre blocage : **Aide > Ouvrir le dossier des journaux**, puis le [Discord](https://discord.gg/jRS4rvynx6) ou [GitHub Issues](https://github.com/starbudweiser/mABBAJACK/issues).

Licence MIT. mABBAJACK n'est pas affilié à Wabbajack.
