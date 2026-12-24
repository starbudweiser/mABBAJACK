// Mode d'emploi du README_READY_TO_PLAY.txt, dans la langue de l'interface.
import fs from 'fs';

/** Version du jeu d'après skse64_1_6_1170.dll à la racine de l'installation, sinon null. */
export function installedSkseVersion(dir) {
  try {
    for (const n of fs.readdirSync(dir)) {
      const m = /^skse(?:64|vr)_(\d+)_(\d+)_(\d+)\.dll$/i.exec(n);
      if (m) return `${m[1]}.${m[2]}.${m[3]}`;
    }
  } catch { /* dossier illisible */ }
  return null;
}

const PLUGINS = [
  'CrossOver : <bouteille>/drive_c/users/crossover/AppData/Local/Skyrim Special Edition/Plugins.txt',
  'Windows : %LOCALAPPDATA%\\Skyrim Special Edition\\Plugins.txt',
];

const TEXTS = {
  fr: { how: 'COMMENT UTILISER CETTE INSTALLATION :', alone: 'Ce dossier contient son propre jeu : lancez skse64_loader.exe depuis ce dossier, sans rien copier dans un autre Skyrim.', copy: 'Copiez le contenu du sous-dossier Data/ dans le dossier Data/ de Skyrim, et les fichiers à la racine à côté de SkyrimSE.exe.', plugins: 'Copiez plugins.txt ici :', skse: 'Lancez SKSE (jeu en version' },
  en: { how: 'HOW TO USE THIS INSTALL:', alone: 'This folder contains its own game: run skse64_loader.exe from here, without copying anything into another Skyrim.', copy: 'Copy the contents of the Data/ subfolder into Skyrim\'s Data/ folder, and the root files next to SkyrimSE.exe.', plugins: 'Copy plugins.txt here:', skse: 'Start SKSE (game version' },
  es: { how: 'CÓMO USAR ESTA INSTALACIÓN:', alone: 'Esta carpeta contiene su propio juego: ejecuta skse64_loader.exe desde aquí, sin copiar nada en otro Skyrim.', copy: 'Copia el contenido de la subcarpeta Data/ en la carpeta Data/ de Skyrim, y los archivos de la raíz junto a SkyrimSE.exe.', plugins: 'Copia plugins.txt aquí:', skse: 'Inicia SKSE (versión del juego' },
  it: { how: 'COME USARE QUESTA INSTALLAZIONE:', alone: 'Questa cartella contiene il proprio gioco: avvia skse64_loader.exe da qui, senza copiare nulla in un altro Skyrim.', copy: 'Copia il contenuto della sottocartella Data/ nella cartella Data/ di Skyrim, e i file nella radice accanto a SkyrimSE.exe.', plugins: 'Copia plugins.txt qui:', skse: 'Avvia SKSE (versione del gioco' },
};

export function usageLines(lang, { standalone, version }) {
  const t = TEXTS[lang] || TEXTS.en;
  return [
    t.how,
    `  1. ${standalone ? t.alone : t.copy}`,
    `  2. ${t.plugins}`,
    ...PLUGINS.map((p) => `       ${p}`),
    `  3. ${t.skse} ${version})`,
  ];
}
