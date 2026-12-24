"""mABBAJACK, document « Guide d'utilisation » (FR | EN)."""
from socle_pdf import *

d = Doc("guide", ("Guide d'utilisation", "User Guide"), "cover-guide.jpg")
d.cover(("De la galerie au jeu prêt à lancer : préparation, installation, comptes Nexus et adaptation au Mac.",
         "From the gallery to a game ready to launch: setup, installation, Nexus accounts and Mac adaptation."))
d.toc(art="sommaire-guide.jpg")

# 1
d.opener("1", ("Choisir une modlist", "Choosing a modlist"),
         ("La galerie, la fiche d'une liste et l'ouverture d'un fichier.",
          "The gallery, a list's sheet and opening a file."),
         "how.jpg", ("Modlists", "Modlists"))

d.add(title(("Modlists", "Modlists"), ("La galerie", "The gallery")) +
      shot_marked("galerie", [(23, 1.8), (50, 2.8), (50, 12.8), (27, 40), (6, 55)],
            [("Le jeu détecté sur le Mac.", "The game detected on the Mac."),
             ("La recherche (⌘K).", "Search (⌘K)."),
             ("Les filtres par version et par jeu.", "Filters by edition and game."),
             ("Une carte par liste, avec son image, son nom et sa taille.", "One card per list, with picture, name and size."),
             ("La barre latérale : Modlists, Préparation, Progression, Inspecteur, Téléchargements, Paramètres.", "The sidebar: Modlists, Setup, Progress, Inspector, Downloads, Settings.")]),
      ("Modlists", "Modlists"))

d.add(title(("Modlists", "Modlists"), ("La fiche d'une liste", "A list's sheet")) +
      shot("fiche", ("Un clic sur une carte ouvre sa fiche : description, tags et tailles.", "Clicking a card opens its sheet: description, tags and sizes."), width="95%") +
      steps([("Cliquez sur <b>Installer</b> : mABBAJACK télécharge le fichier <code>.wabbajack</code>, l'analyse et ouvre la préparation.",
              "Click <b>Install</b>: mABBAJACK downloads the <code>.wabbajack</code> file, reads it and opens the setup."),
             ("Vous avez déjà le fichier ? Déposez-le sur la fenêtre, ou passez par le menu Fichier, <b>Ouvrir un fichier .wabbajack</b>.",
              "Already have the file? Drop it on the window, or use the File menu, <b>Open a .wabbajack file</b>.")]),
      ("Modlists", "Modlists"))

# 2
d.opener("2", ("Préparer et installer", "Setup and install"),
         ("Deux dossiers, votre compte Nexus, puis le lancement.",
          "Two folders, your Nexus account, then start."),
         "prepare.jpg", ("Préparation", "Setup"), right=True)

d.add(title(("Préparation", "Setup"), ("Les réglages avant de lancer", "What to set before starting")) +
      shot("preparation", ("La préparation avec la modlist de démonstration et des dossiers fictifs.", "The setup with the demo modlist and made-up folders."), width="88%") +
      table((["Champ", "Rôle"], ["Field", "Purpose"]),
            [(["Votre jeu", "Détecté dans Steam, CrossOver ou <code>/Volumes/*/GAMES</code>. Sinon, choisissez le dossier qui contient « Data »."], ["Your game", "Found in Steam, CrossOver or <code>/Volumes/*/GAMES</code>. Otherwise choose the folder that contains “Data”."]),
             (["Téléchargements", "Les archives des mods. Gardez-les pour les mises à jour."], ["Downloads", "The mod archives. Keep them for updates."]),
             (["Modlist installée", "Le dossier prêt à jouer. L'espace nécessaire et l'espace libre sont affichés dessous."], ["Installed modlist", "The ready-to-play folder. Space needed and free space are shown below."]),
             (["Personnaliser", "Profil et mods optionnels, quand la liste en propose."], ["Customize", "Profile and optional mods, when the list offers them."])]),
      ("Préparation", "Setup"))

d.add(title(("Installation", "Installation"), ("Suivre l'avancement", "Following progress")) +
      shot("progression", ("Étape en cours, pourcentage, temps restant et fichier traité.", "Current stage, percentage, time left and file being processed."), width="92%") +
      bullets([("<b>Pause</b>, <b>Reprendre</b> et <b>Annuler</b> sont sous la barre.", "<b>Pause</b>, <b>Resume</b> and <b>Cancel</b> are under the bar."),
               ("<b>Afficher les détails</b> déroule le journal. Les journaux sont aussi enregistrés dans <code>~/Library/Logs/mABBAJACK/</code>.", "<b>Show details</b> opens the log. Logs are also saved in <code>~/Library/Logs/mABBAJACK/</code>."),
               ("À la fin, ouvrez le dossier, copiez son contenu dans le dossier Data de Skyrim, puis lancez le jeu.", "When it ends, open the folder, copy its content into Skyrim's Data folder, then start the game.")]) +
      note(("Si des archives manquent, l'installation le signale. Ajoutez-les dans le dossier des téléchargements et relancez.",
            "If some archives are missing, the installer says so. Add them to the downloads folder and run it again.")),
      ("Installation", "Installation"))

# 3
d.opener("3", ("Nexus et archives", "Nexus and archives"),
         ("Compte Premium ou gratuit, téléchargements à la main et inspecteur.",
          "Premium or free account, manual downloads and the inspector."),
         "why.jpg", ("Nexus", "Nexus"))

d.add(title(("Nexus", "Nexus"), ("La clé API et les réglages", "The API key and settings")) +
      shot("reglages", ("Les paramètres : apparence, clé Nexus, dossiers, nettoyage et performances.", "Settings: appearance, Nexus key, folders, cleanup and performance."), width="92%") +
      steps([("Sur Nexus Mods, ouvrez la page de votre compte, onglet API, et copiez votre clé.", "On Nexus Mods, open your account page, API tab, and copy your key."),
             ("Collez-la dans les paramètres et cliquez sur <b>Valider la clé</b>. Elle est rangée dans le trousseau macOS.", "Paste it in Settings and click <b>Validate Key</b>. It is stored in the macOS Keychain."),
             ("<b>Analyser</b>, sous « Nettoyage des téléchargements », liste les archives qu'aucune liste installée n'utilise et les met à la Corbeille après confirmation.", "<b>Scan</b>, under “Downloads cleanup”, lists the archives no installed list uses and moves them to the Trash after you confirm.")]),
      ("Nexus", "Nexus"))

d.add(title(("Archives", "Archives"), ("Compte gratuit", "Free account")) +
      shot("manuels", ("La fenêtre des téléchargements à la main.", "The manual downloads window."), width="92%") +
      steps([("Ouvrez <b>Téléchargements</b> dans la barre latérale.", "Open <b>Downloads</b> in the sidebar."),
             ("Pour chaque archive, ouvrez sa page Nexus, cliquez sur « Mod Manager Download » puis « Slow download ».", "For each archive, open its Nexus page, click “Mod Manager Download” then “Slow download”."),
             ("mABBAJACK reçoit le fichier par le lien <code>nxm://</code> et le range dans vos téléchargements. Si une autre appli reçoit ces liens, la fenêtre le signale.", "mABBAJACK receives the file through the <code>nxm://</code> link and puts it in your downloads. If another app receives these links, the window tells you."),
             ("Cliquez sur <b>Vérifier les fichiers</b>.", "Click <b>Verify files</b>.")]),
      ("Archives", "Archives"))

d.add(title(("Inspecteur", "Inspector"), ("Regarder dans une liste", "Looking inside a list")) +
      shot("inspecteur", ("Archives, directives et plugins d'une modlist, ici la démonstration.", "Archives, directives and plugins of a modlist, here the demo.")) +
      bullets([("Archives requises, avec celles déjà présentes et celles qui manquent.", "Required archives, with those already present and those missing."),
               ("Nombre de directives, de fichiers inclus et de patchs.", "Number of directives, inlined files and patches."),
               ("La liste des plugins et l'export de <code>plugins.txt</code>.", "The plugin list and the <code>plugins.txt</code> export.")]),
      ("Inspecteur", "Inspector"))

# 4
d.opener("4", ("Adaptation au Mac", "Mac adaptation"),
         ("Dossier universel ou bouteille CrossOver, puis mises à jour et dépannage.",
          "Universal folder or CrossOver bottle, then updates and troubleshooting."),
         "adapt.jpg", ("Mac", "Mac"), right=True)

d.add(title(("Mac", "Mac"), ("Les deux modes", "The two modes")) +
      shot("adaptation", ("La carte « Adaptation au Mac », avant le lancement.", "The “Mac adaptation” card, before starting."), width="88%") +
      table((["Mode", "Effet"], ["Mode", "Effect"]),
            [(["Dossier universel", "Rien n'est ajouté ni modifié. Le dossier se copie vers Windows, CrossOver ou Wine."], ["Universal folder", "Nothing added or changed. The folder can be copied to Windows, CrossOver or Wine."]),
             (["Bouteille CrossOver", "Kit DXMT de mORTEX : pont DLSS, réglages d'affichage et DLL de la bouteille. Le bilan permet de tout annuler. Les originaux restent dans <code>_MAC_BACKUP</code>."], ["CrossOver bottle", "mORTEX DXMT kit: DLSS bridge, display settings and bottle DLLs. The report lets you undo everything. Originals stay in <code>_MAC_BACKUP</code>."])]),
      ("Mac", "Mac"))

d.add(title(("Aide", "Help"), ("Mettre à jour et dépanner", "Updating and troubleshooting")) +
      h3(("Mettre à jour une liste installée", "Updating an installed list")) +
      bullets([("Chargez la nouvelle version avec le même dossier : les mods ajoutés, retirés et modifiés sont affichés.", "Load the new version with the same folder: added, removed and changed mods are listed."),
               ("Seuls les fichiers nouveaux ou modifiés sont réinstallés. Les fichiers retirés de la liste sont supprimés.", "Only new or changed files are reinstalled. Files removed from the list are deleted.")]) +
      h3(("Dépannage", "Troubleshooting")) +
      table((["Problème", "Que faire"], ["Problem", "What to do"]),
            [(["Clé Nexus expirée", "L'installation s'arrête avec un message. Collez une nouvelle clé."], ["Expired Nexus key", "The install stops with a message. Paste a new key."]),
             (["Jeu non détecté", "Choisissez le dossier qui contient « Data »."], ["Game not found", "Choose the folder that contains “Data”."]),
             (["Fichiers du jeu introuvables", "Certaines listes réutilisent des fichiers d'origine : vérifiez l'édition et la version du jeu."], ["Game files missing", "Some lists reuse original files: check your game edition and version."]),
             (["Autre blocage", "Menu Aide, <b>Ouvrir le dossier des journaux</b>, puis Discord ou GitHub Issues."], ["Anything else", "Help menu, <b>Open the logs folder</b>, then Discord or GitHub Issues."])]) +
      identity("mABBAJACK n'est pas affilié à Wabbajack. Licence MIT.", "mABBAJACK is not affiliated with Wabbajack. MIT license."),
      ("Aide", "Help"))
