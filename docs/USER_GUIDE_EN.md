# mABBAJACK 3.0.0 user guide

mABBAJACK installs Wabbajack modlists on a Mac, with no Windows virtual machine. It is an independent project, not affiliated with Wabbajack, Nexus Mods or Bethesda.

## What you need

- macOS 14 Sonoma or later, on Apple Silicon.
- A legitimate copy of the game.
- A Nexus Mods API key. A Premium account makes downloads automatic.
- Disk space: a large modlist is often 40 to 65 GB.

The app ships with its tools (Node, 7zz, unar, texconv). There is nothing else to install.

## Installing the app

Download the [latest release](https://github.com/starbudweiser/mABBAJACK/releases/latest), unzip it and put `mABBAJACK.app` in Applications.

## The window

The sidebar leads to Modlists, Setup, Progress, Inspector, Downloads and Settings. ⌘K opens the search. The top bar shows the detected game and the Nexus connection state.

![Gallery](img/galerie-en.jpg)

## Choosing a modlist

The gallery holds more than 200 official lists. Filter by Skyrim edition, game or tag, then sort by size, name or date. Clicking a card opens its sheet; **Install** downloads the `.wabbajack` file and opens the setup.

If you already have the file, drop it on the window or choose **File > Open a .wabbajack file**.

![A list's sheet](img/fiche-en.jpg)

## Setting up the installation

![Setup](img/preparation-en.jpg)

1. **Your game**: searched in Steam, CrossOver and `/Volumes/*/GAMES`. If it is not found, choose the folder that contains "Data".
2. **Downloads folder**: the mod archives. Keep them for updates.
3. **Installed modlist folder**: the ready-to-play list. Space needed and free space are shown.
4. **Nexus account**: paste your API key and validate it.
5. **Mac adaptation** (see below).
6. **Customize**: profile and optional mods, when the list offers them.

Click **Start the installation**.

## Following the installation

![Progress](img/progression-en.jpg)

The screen shows the stage, percentage, time left and current file. You can pause, resume or cancel. **Show details** opens the log.

When it ends, open the folder, copy its content into Skyrim's Data folder and start the game. The same screen shows `plugins.txt`.

## Nexus accounts

With a Premium account everything downloads automatically. With a free account, open **Downloads**, then for each archive: its Nexus page, **Mod Manager Download**, **Slow download**. mABBAJACK receives the file through the `nxm://` link and files it. The window tells you if another app (Vortex, mORTEX) receives these links. Then click **Verify files**.

![Manual downloads](img/manuels-en.jpg)

Wabbajack CDN, Google Drive, MediaFire, ModDB and Mega sources are supported.

## Mac adaptation

![Mac adaptation](img/adaptation-en.jpg)

- **Universal folder (Stock)**, preselected: nothing is added or changed. The folder can be copied to Windows, CrossOver or Wine.
- **CrossOver bottle**: the game is prepared with the mORTEX DXMT kit (DLSS bridge, display settings, bottle DLLs). This mode needs a CrossOver bottle. The Mac report lets you undo each fix or all of them; the original files stay in `_MAC_BACKUP`. Keep that folder.

Bottled Shaders (1.0.26 or later) can be downloaded with your Nexus key.

## Inspector

It shows a list's required archives (present or missing), directives, inlined files, patches and plugins.

![Inspector](img/inspecteur-en.jpg)

## Updating a list

Load the new version with the same folder. Added, removed and changed mods are listed. Only new or changed files are reinstalled, and files removed from the list are deleted.

## Settings

![Settings](img/reglages-en.jpg)

Appearance (automatic, dark, light), large text, advanced options, Nexus key, default folders and number of parallel tasks. **Downloads cleanup** moves the archives no installed list uses to the Trash, after you confirm.

Change the language in the **Language** menu: French, English, Spanish or Italian.

## Data and network

The Nexus key is stored in the macOS Keychain. Logs are in `~/Library/Logs/mABBAJACK/`. The app connects to GitHub (catalog, new versions), to Nexus Mods and to the sites hosting the files. To translate modlist descriptions, their text is sent to the MyMemory service.

## Limits and troubleshooting

- Recreated BSAs are not compressed. Past 2 GB inside a BSA, files are installed as loose files next to the archive.
- Stock Game masters may differ from the manifest; they are kept, with a warning.
- Expired Nexus key: the install stops with a message. Paste a new key.
- Missing archives: add them to the downloads folder and run it again.
- Anything else: **Help > Open the logs folder**, then [Discord](https://discord.gg/jRS4rvynx6) or [GitHub Issues](https://github.com/starbudweiser/mABBAJACK/issues).

MIT license. mABBAJACK is not affiliated with Wabbajack.
