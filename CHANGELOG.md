# Changelog — mABBAJACK

Notes de version / release notes (EN + FR). Translations in IT and ES: see the Nexus Mods page.

## 3.0.0

**English**

- New interface: one window with a sidebar (Modlists, Setup, Progress, Inspector, Settings) replaces the Simple and Expert modes. The detailed views are now under "Advanced options" in Settings.
- Simpler modlist cards: picture, name and size. Click one and it grows into its full sheet.
- Dark and light (sand) themes, a "Large text" option, coloured vector icons instead of emojis, and new animations that follow the macOS "Reduce motion" setting.
- The install now says when an extraction failed, when a game file is the wrong version and when the Nexus API key has expired. Pausing no longer triggers an extraction timeout.
- Optional plugins follow the list's load order, the list's INI files are saved in profile-ini/, and the README explains the install in your language.
- Lists with several profiles: the profile chosen by the author is now the default, and mods from the other profiles are no longer installed.
- Security: a modlist can no longer write outside the install folder, and the API key is hidden by default.

**Français**

- Nouvelle interface : une seule fenêtre avec une barre latérale (Modlists, Préparation, Progression, Inspecteur, Paramètres) remplace les modes Simple et Expert. Les vues détaillées sont sous « Options avancées » dans les Paramètres.
- Cartes de modlists simplifiées : image, nom et taille. Un clic agrandit la carte en fiche complète.
- Thèmes sombre et clair (sable), option « Grand texte », icônes vectorielles en couleur à la place des emojis, et nouvelles animations qui suivent le réglage macOS « Réduire les animations ».
- L'installation signale les extractions en échec, les fichiers du jeu d'une autre version et une clé API Nexus expirée. Une pause ne fait plus expirer l'extraction.
- Les plugins optionnels suivent l'ordre de chargement de la liste, ses fichiers INI sont rangés dans profile-ini/, et le README explique l'installation dans votre langue.
- Listes à plusieurs profils : le profil choisi par l'auteur est pris par défaut, et les mods des autres profils ne sont plus installés.
- Sécurité : une modlist ne peut plus écrire hors du dossier d'installation, et la clé API est masquée par défaut.

## 2.0.7

**English**

- Nexus download errors are told apart (network, rate limit, server, link refused). An expired API key (401) now stops the install with a clear message.
- A file of the wrong size reports the size received and expected, and a source site returning a web page instead of an archive is detected.
- The harmless CrossOver "BottleDir" message no longer appears in the logs.

**Français**

- Les erreurs de téléchargement Nexus sont distinguées (réseau, limite, serveur, lien refusé). Une clé API expirée (401) arrête maintenant l'installation avec un message clair.
- Un fichier de mauvaise taille indique la taille reçue et attendue, et un site source qui renvoie une page web au lieu d'une archive est détecté.
- Le message inoffensif « BottleDir » de CrossOver n'apparaît plus dans les journaux.

## 2.0.4

**English**

- Modlist cards, rows and Mac options: hover and selection now change the background only, with no border or glow.
- Singular and plural forms agree with the number in all four languages, and numbers and sizes follow your language.
- Long modlist, archive and folder names no longer overflow, and very long archive lists scroll smoothly.
- Empty lists show a message, with a "Show all" button when a filter or search is active.
- The macOS "Reduce motion" setting is respected.

**Français**

- Cartes des modlists, lignes et options Mac : le survol et la sélection changent seulement le fond, sans bordure ni halo.
- Le singulier et le pluriel s'accordent avec le nombre dans les quatre langues, et les nombres et tailles suivent votre langue.
- Les noms longs de modlists, d'archives et de dossiers ne débordent plus, et les très longues listes d'archives défilent sans à-coups.
- Les listes vides affichent un message, avec un bouton « Tout afficher » quand un filtre ou une recherche est actif.
- Le réglage « Réduire les animations » de macOS est respecté.

## 2.0.3

**English**

- Original game files: when a file is missing from the main game folder, mABBAJACK now also looks in the other game folders it found, starting with the one you chose (always at the expected size). Files that were present and correct were sometimes reported as missing.
- Nexus "Modding Tools" mods (such as LOOT Warning Checker) download automatically again with a Premium account. They were asked for at the wrong address and the log wrongly said "Nexus Standard".

**Français**

- Fichiers originaux du jeu : quand un fichier manque dans le dossier du jeu principal, mABBAJACK le cherche aussi dans les autres dossiers du jeu trouvés, en commençant par celui que vous avez choisi (toujours à la taille attendue). Des fichiers présents et conformes étaient parfois déclarés manquants.
- Les mods de la section « Modding Tools » de Nexus (comme LOOT Warning Checker) se téléchargent de nouveau automatiquement avec un compte Premium. Ils étaient demandés à la mauvaise adresse et le journal affichait à tort « Nexus Standard ».

## 2.0.2

**English**

- Nexus API key: spaces, line breaks and quotes picked up when pasting are removed before the key is checked and saved. When Nexus refuses, mABBAJACK now says why: rejected key (with the HTTP code), request limit reached, or a Nexus-side error, instead of always "Invalid or expired API key".

**Français**

- Clé API Nexus : les espaces, retours à la ligne et guillemets ramassés au collage sont retirés avant la vérification et l'enregistrement. Quand Nexus refuse, mABBAJACK dit pourquoi : clé refusée (avec le code HTTP), limite de requêtes atteinte ou incident côté Nexus, au lieu de toujours « Clé invalide ou expirée ».

## 2.0.1

**English**

- Installing to a drive formatted exFAT or FAT: at the end of the install, mABBAJACK removes the hidden "._" files macOS creates there. SKSE tried to load them as plugins ("._EngineFixes.dll") and Skyrim crashed. Nothing changes on APFS drives.

**Français**

- Installation sur un disque formaté en exFAT ou FAT : en fin d'installation, mABBAJACK retire les fichiers cachés « ._ » que macOS y crée. SKSE essayait de les charger comme plugins (« ._EngineFixes.dll ») et Skyrim plantait. Rien ne change sur un disque APFS.

## 2.0.0

**English**

- Rebuilt as a native Swift app (no more Python or PyInstaller): same engine and same interface, your Nexus key and settings are kept.
- Version number aligned with the Skyrim Mac Toolkit (2.0.0).

**Français**

- Reconstruite en appli Swift native (plus de Python ni de PyInstaller) : même moteur et même interface, votre clé Nexus et vos réglages sont conservés.
- Numéro de version aligné sur le Skyrim Mac Toolkit (2.0.0).

## 1.4.0

**English**

- The app shell is now native Swift (AppKit + WKWebView) instead of Python/PyInstaller: same interface, same settings and Nexus key, no more antivirus false positives from the Python launcher.
- The Dock icon shows a progress bar and the percentage during an installation.
- New "Mac adaptation" card before the installation. You choose how the game will be used: **Universal folder (Stock)**, preselected, where nothing is added or changed and the folder works anywhere (Windows, CrossOver, Wine…), or **For a CrossOver bottle (mORTEX DXMT kit)**, which lists every fix that will be applied (DXMT graphics engine, DLSS bridge, SSE Display Tweaks, DLLs duplicated by Bottled Shaders, shader compiler, Wine DLL overrides). Each choice says what changes in the folder, what changes in the bottle, what you can do with the folder afterwards and how to undo. The kit needs a CrossOver bottle: without one it is not offered, and the DLSS bridge is never placed on its own.
- New "Mac report" card at the end of the installation: for each fix, applied, failed or skipped, with an Undo button per fix and for all (a Stock folder simply says nothing was changed). Original files are kept in the game's `_MAC_BACKUP` folder.
- Bottled Shaders 1.0.26 or later can be downloaded from the report with your Nexus API key (never bundled with the app).
- Shared Mac engine (the same one as mORTEX and mO2FLATTENER), bundled into the app's server.

**Français**

- L'enveloppe de l'appli est maintenant en Swift natif (AppKit + WKWebView) au lieu de Python/PyInstaller : même interface, mêmes réglages et même clé Nexus, plus de faux positifs antivirus dus au lanceur Python.
- L'icône du Dock affiche une jauge de progression et le pourcentage pendant une installation.
- Nouvelle carte « Adaptation au Mac » avant l'installation. Vous choisissez comment le jeu sera utilisé : **Dossier universel (Stock)**, présélectionné, où rien n'est ajouté ni modifié et où le dossier fonctionne partout (Windows, CrossOver, Wine…), ou **Pour une bouteille CrossOver (kit DXMT mORTEX)**, qui liste chaque correctif appliqué (moteur graphique DXMT, pont DLSS, SSE Display Tweaks, DLL en double avec Bottled Shaders, compilateur de shaders, substitutions de DLL Wine). Chaque choix dit ce qui change dans le dossier, ce qui change dans la bouteille, ce qu'on peut faire du dossier ensuite et comment annuler. Le kit demande une bouteille CrossOver : sans elle il n'est pas proposé, et le pont DLSS n'est jamais posé seul.
- Nouvelle carte « Bilan Mac » à la fin de l'installation : pour chaque correctif, appliqué, échoué ou ignoré, avec un bouton Annuler par correctif et pour tout (un dossier Stock dit simplement que rien n'a été modifié). Les fichiers d'origine sont gardés dans le dossier `_MAC_BACKUP` du jeu.
- Bottled Shaders 1.0.26 ou plus récent se télécharge depuis le bilan avec votre clé API Nexus (jamais embarqué dans l'appli).
- Moteur Mac commun (le même que mORTEX et mO2FLATTENER), empaqueté dans le serveur de l'appli.

## 1.3.0

**English**

- New "Simple" interface, shown at first launch: a guided path in 3 steps (Choose, Prepare, Install). The previous layout remains available as "Expert".
- The gallery has an Install button that downloads the .wabbajack file for you.
- The game folder you pick by hand is now checked and recognized; Whisky is no longer searched (unsupported).
- The window can no longer be wider than your smallest screen; the top buttons no longer wrap.
- The "Done" screen warns when archives are missing; the manual-download counter is now exact.

**Français**

- Nouvelle interface « Simple », proposée au premier lancement : un parcours guidé en 3 étapes (Choisir, Préparer, Installer). L'ancienne présentation reste disponible sous le nom « Expert ».
- La galerie a un bouton Installer qui télécharge pour vous le fichier .wabbajack.
- Le dossier du jeu choisi à la main est maintenant vérifié et reconnu ; Whisky n'est plus cherché (non supporté).
- La fenêtre ne peut plus être plus large que votre plus petit écran ; les boutons du haut ne passent plus à la ligne.
- L'écran « Terminé » signale les archives manquantes ; le compteur de téléchargements manuels est désormais exact.

## 1.2.0

**English**

- Signed with a Developer ID and notarized by Apple: macOS now opens the app without a security warning.
- The app's launcher is now compiled from source when the app is built, instead of using PyInstaller's generic prebuilt launcher, which antivirus scanners tend to flag. No change in features.
- New animated splash screen at launch.
- The first letter of the app's name now uses the colour of its logo everywhere it appears.
- The new-version notice now opens mABBAJACK's new page in Nexus Mods' Modding Tools section.

**Français**

- Signée avec un certificat Developer ID et notarisée par Apple : macOS ouvre désormais l'appli sans avertissement de sécurité.
- Le lanceur de l'appli est maintenant compilé depuis les sources à la construction de l'appli, au lieu du lanceur générique précompilé de PyInstaller, souvent signalé par les antivirus. Aucun changement de fonctionnalités.
- Nouvel écran de lancement animé.
- La première lettre du nom de l'appli prend la couleur de son logo partout où il est écrit.
- L'avis de nouvelle version ouvre maintenant la nouvelle page de mABBAJACK dans la section Modding Tools de Nexus Mods.

<!-- gen_changelogs : entrées ci-dessous conservées -->

## 1.0.0

First public release. / Première version publique.
