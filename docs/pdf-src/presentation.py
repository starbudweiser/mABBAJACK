"""mABBAJACK, document « Présentation » (FR | EN)."""
from socle_pdf import *

d = Doc("presentation", ("Présentation", "Overview"), "cover-presentation.jpg")
d.cover(("Installer des modlists Wabbajack sur un Mac, sans machine virtuelle Windows. Projet non affilié à Wabbajack.",
         "Install Wabbajack modlists on a Mac, with no Windows virtual machine. Not affiliated with Wabbajack."))
d.toc(art="sommaire-presentation.jpg")

# 1
d.opener("1", ("Pourquoi mABBAJACK", "Why mABBAJACK"),
         ("Wabbajack n'existe que sous Windows. Sur Mac, il fallait passer par une machine virtuelle lourde et lente.",
          "Wabbajack only runs on Windows. On a Mac you had to go through a heavy, slow virtual machine."),
         "why.jpg", ("Présentation", "Overview"))

d.add(title(("Présentation", "Overview"), ("Ce que fait l'appli", "What the app does")) +
      cards([("Les listes officielles", "La galerie réunit plus de 200 modlists : Skyrim SE, AE et VR, Enderal et d'autres jeux. Vous filtrez par jeu et par tag, cherchez et triez.",
              "The official lists", "The gallery holds more than 200 modlists: Skyrim SE, AE and VR, Enderal and other games. You filter by game and tag, search and sort."),
             ("L'installation complète", "Extraction des archives, patchs OctoDiff, conversion des textures, création des BSA et reprise des fichiers d'origine du jeu.",
              "The full install", "Archive extraction, OctoDiff patches, texture conversion, BSA creation and reuse of the original game files."),
             ("Les téléchargements", "Automatiques avec un compte Nexus Premium. Avec un compte gratuit, le bouton « Mod Manager Download » de Nexus envoie chaque fichier à mABBAJACK.",
              "The downloads", "Automatic with a Nexus Premium account. With a free account, the Nexus “Mod Manager Download” button sends each file to mABBAJACK."),
             ("L'adaptation au Mac", "Au choix : un dossier universel, sans aucune modification, ou un jeu préparé pour une bouteille CrossOver, avec annulation possible.",
              "Mac adaptation", "Your choice: a universal folder with nothing changed, or a game prepared for a CrossOver bottle, which you can undo.")]) +
      shot("galerie", ("La galerie des modlists.", "The modlist gallery."), width="74%"),
      ("Présentation", "Overview"))

# 2
d.opener("2", ("Comment ça marche", "How it works"),
         ("Choisir une liste, indiquer deux dossiers, lancer.",
          "Pick a list, choose two folders, start."),
         "how.jpg", ("Fonctionnement", "How it works"), right=True)

d.add(title(("Fonctionnement", "How it works"), ("En quatre étapes", "In four steps")) +
      steps([("<b>Choisir une modlist</b> dans la galerie, ou déposer un fichier <code>.wabbajack</code> dans la fenêtre.",
              "<b>Pick a modlist</b> in the gallery, or drop a <code>.wabbajack</code> file on the window."),
             ("<b>Indiquer les dossiers</b> des téléchargements et de la modlist installée. Le jeu est détecté automatiquement.",
              "<b>Choose the folders</b> for downloads and for the installed modlist. The game is detected automatically."),
             ("<b>Choisir l'usage du jeu</b> : dossier universel ou bouteille CrossOver.",
              "<b>Say how you will use the game</b>: universal folder or CrossOver bottle."),
             ("<b>Lancer l'installation</b> et suivre l'avancement. Vous pouvez mettre en pause ou annuler.",
              "<b>Start the installation</b> and follow the progress. You can pause or cancel.")]) +
      shot("preparation", ("L'écran de préparation, ici avec la modlist de démonstration et des dossiers fictifs.",
                           "The setup screen, shown with the demo modlist and made-up folders."), width="90%"),
      ("Fonctionnement", "How it works"))

# 3
d.chapter("3", ("En bref", "At a glance"))
d.add(title(("En bref", "At a glance"), ("Fiche technique et limites", "Facts and limits")) +
      table((["Sujet", "Détail"], ["Topic", "Detail"]),
            [(["Système", "macOS 14 Sonoma ou plus, Apple Silicon"], ["System", "macOS 14 Sonoma or later, Apple Silicon"]),
             (["Langues", "français, anglais, espagnol, italien"], ["Languages", "French, English, Spanish, Italian"]),
             (["Outils inclus", "Node, 7zz, unar, texconv"], ["Bundled tools", "Node, 7zz, unar, texconv"]),
             (["Clé Nexus", "rangée dans le trousseau macOS"], ["Nexus key", "stored in the macOS Keychain"]),
             (["Apparence", "sombre, clair ou automatique, option grand texte"], ["Appearance", "dark, light or automatic, large text option"])]) +
      h3(("À savoir avant de commencer", "Before you start")) +
      bullets([("Il faut une copie légale du jeu.", "You need a legitimate copy of the game."),
               ("Une grosse modlist pèse souvent 40 à 65 Go, et l'installation peut durer des heures.", "A large modlist is often 40 to 65 GB, and the install can take hours."),
               ("Les BSA recréés ne sont pas compressés.", "Recreated BSAs are not compressed."),
               ("Les masters du Stock Game peuvent différer du manifeste : ils sont gardés, avec un avertissement.", "Stock Game masters may differ from the manifest: they are kept, with a warning."),
               ("mABBAJACK n'est affilié ni à Wabbajack, ni à Nexus Mods, ni à Bethesda.", "mABBAJACK is not affiliated with Wabbajack, Nexus Mods or Bethesda.")]),
      ("En bref", "At a glance"))

d.chapter("4", ("Licence et soutien", "License and support"))
d.add(title(("Licence et soutien", "License and support"), ("Libre et gratuit", "Free and open source")) +
      identity("mABBAJACK fait partie du SKYRIM MAC TOOLKIT.", "mABBAJACK is part of the SKYRIM MAC TOOLKIT.") +
      text(["mABBAJACK est publié sous <b>licence MIT</b>, en l'état et sans garantie. Le code source est sur <b>github.com/starbudweiser/mABBAJACK</b>. Il s'inspire de Wabbajack sans être lié à ses auteurs.",
            "Les modlists et les mods qu'elles utilisent appartiennent à leurs auteurs respectifs."],
           ["mABBAJACK is released under the <b>MIT license</b>, as is and without warranty. The source code is at <b>github.com/starbudweiser/mABBAJACK</b>. It is inspired by Wabbajack and has no link with its authors.",
            "Modlists and the mods they use belong to their respective authors."], tags=True) +
      note(("Aide et communauté : Discord du Skyrim Mac Toolkit, discord.gg/jRS4rvynx6. Bugs : GitHub Issues.",
            "Help and community: Skyrim Mac Toolkit Discord, discord.gg/jRS4rvynx6. Bugs: GitHub Issues.")) +
      stats([("200<small>+</small>", ("modlists officielles", "official modlists")), ("4", ("langues", "languages")), ("3.0.0", ("version décrite ici", "version described here"))]),
      ("Licence", "License"))
