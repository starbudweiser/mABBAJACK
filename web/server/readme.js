// Textes de README_READY_TO_PLAY.txt et CONTROLE_INSTALLATION.txt, dans la langue de l'interface.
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

const BOTTLE = { fr: '<bouteille>', en: '<bottle>', es: '<botella>', it: '<bottiglia>' };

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
    ...PLUGINS.map((p) => `       ${p.replace('<bouteille>', BOTTLE[lang] || BOTTLE.en)}`),
    `  3. ${t.skse} ${version})`,
  ];
}

const DOC = {
  fr: {
    locale: 'fr-FR', target: 'Jeu cible', ini: 'INI DE LA LISTE : dossier profile-ini/. Copiez-les dans « Documents/My Games/Skyrim Special Edition/ » (dans la bouteille sous CrossOver), après avoir sauvegardé les vôtres.',
    stats: 'STATISTIQUES :', downloaded: 'Archives téléchargées', directives: 'Directives traitées', plugins: 'Plugins actifs', missingSources: 'Fichiers sources manquants', notInstalled: (n) => `${n} fichier(s) de la modlist non installés`,
    files: (n) => `${n} fichier(s)`, game: 'JEU', mod: 'MOD', wrongTag: 'MAUVAISE VERSION', failed: 'Extractions en échec', check: 'Contrôle des fichiers',
    checkLine: (c, a, w, d) => `${c} vérifiés, ${a} absents, ${w} de taille différente, ${d} de mods désactivés (voir CONTROLE_INSTALLATION.txt)`, generated: 'Généré le',
    control: 'Contrôle de l\'installation', checked: 'Fichiers vérifiés', badArchives: 'ARCHIVES ABSENTES OU INCORRECTES', wrong: 'mauvaise version', absent: 'absente', nDirectives: (n) => `${n} directive(s)`,
    size: (p, a, b) => `"${p}" fait ${a} au lieu de ${b}`, hash: (p, a, b) => `"${p}" a la bonne taille mais un autre contenu (hash ${a} au lieu de ${b})`,
    failedTitle: 'EXTRACTIONS EN ÉCHEC', explained: 'ABSENTS (archive manquante)', unexplained: 'ABSENTS (cause inconnue)', wrongSize: 'TAILLE DIFFÉRENTE', bytes: (a, b) => `${a} o au lieu de ${b} o`, stray: 'FICHIERS DE MODS DÉSACTIVÉS (à supprimer)',
  },
  en: {
    locale: 'en-GB', target: 'Target game', ini: 'MODLIST INI FILES: profile-ini/ folder. Back up your own, then copy these into "Documents/My Games/Skyrim Special Edition/" (inside the bottle with CrossOver).',
    stats: 'STATISTICS:', downloaded: 'Downloaded archives', directives: 'Directives processed', plugins: 'Active plugins', missingSources: 'Missing source files', notInstalled: (n) => `${n} modlist file(s) not installed`,
    files: (n) => `${n} file(s)`, game: 'GAME', mod: 'MOD', wrongTag: 'WRONG VERSION', failed: 'Failed extractions', check: 'File check',
    checkLine: (c, a, w, d) => `${c} checked, ${a} missing, ${w} with a different size, ${d} from disabled mods (see CONTROLE_INSTALLATION.txt)`, generated: 'Generated on',
    control: 'Installation check', checked: 'Files checked', badArchives: 'MISSING OR INCORRECT ARCHIVES', wrong: 'wrong version', absent: 'missing', nDirectives: (n) => `${n} directive(s)`,
    size: (p, a, b) => `"${p}" is ${a} instead of ${b}`, hash: (p, a, b) => `"${p}" has the right size but different content (hash ${a} instead of ${b})`,
    failedTitle: 'FAILED EXTRACTIONS', explained: 'MISSING (archive unavailable)', unexplained: 'MISSING (unknown cause)', wrongSize: 'DIFFERENT SIZE', bytes: (a, b) => `${a} bytes instead of ${b}`, stray: 'FILES FROM DISABLED MODS (delete them)',
  },
  es: {
    locale: 'es-ES', target: 'Juego de destino', ini: 'INI DE LA LISTA: carpeta profile-ini/. Guarda antes los tuyos y cópialos en «Documents/My Games/Skyrim Special Edition/» (dentro de la botella con CrossOver).',
    stats: 'ESTADÍSTICAS:', downloaded: 'Archivos descargados', directives: 'Directivas procesadas', plugins: 'Plugins activos', missingSources: 'Archivos de origen que faltan', notInstalled: (n) => `${n} archivo(s) de la modlist sin instalar`,
    files: (n) => `${n} archivo(s)`, game: 'JUEGO', mod: 'MOD', wrongTag: 'VERSIÓN INCORRECTA', failed: 'Extracciones fallidas', check: 'Control de archivos',
    checkLine: (c, a, w, d) => `${c} comprobados, ${a} ausentes, ${w} de tamaño distinto, ${d} de mods desactivados (ver CONTROLE_INSTALLATION.txt)`, generated: 'Generado el',
    control: 'Control de la instalación', checked: 'Archivos comprobados', badArchives: 'ARCHIVOS COMPRIMIDOS AUSENTES O INCORRECTOS', wrong: 'versión incorrecta', absent: 'ausente', nDirectives: (n) => `${n} directiva(s)`,
    size: (p, a, b) => `"${p}" ocupa ${a} en lugar de ${b}`, hash: (p, a, b) => `"${p}" tiene el tamaño correcto pero otro contenido (hash ${a} en lugar de ${b})`,
    failedTitle: 'EXTRACCIONES FALLIDAS', explained: 'AUSENTES (falta el archivo comprimido)', unexplained: 'AUSENTES (causa desconocida)', wrongSize: 'TAMAÑO DISTINTO', bytes: (a, b) => `${a} bytes en lugar de ${b}`, stray: 'ARCHIVOS DE MODS DESACTIVADOS (bórralos)',
  },
  it: {
    locale: 'it-IT', target: 'Gioco di destinazione', ini: 'INI DELLA LISTA: cartella profile-ini/. Salva prima i tuoi, poi copiali in «Documents/My Games/Skyrim Special Edition/» (nella bottiglia con CrossOver).',
    stats: 'STATISTICHE:', downloaded: 'Archivi scaricati', directives: 'Direttive elaborate', plugins: 'Plugin attivi', missingSources: 'File sorgente mancanti', notInstalled: (n) => `${n} file della modlist non installati`,
    files: (n) => `${n} file`, game: 'GIOCO', mod: 'MOD', wrongTag: 'VERSIONE ERRATA', failed: 'Estrazioni non riuscite', check: 'Controllo dei file',
    checkLine: (c, a, w, d) => `${c} controllati, ${a} assenti, ${w} di dimensione diversa, ${d} di mod disattivati (vedi CONTROLE_INSTALLATION.txt)`, generated: 'Generato il',
    control: 'Controllo dell\'installazione', checked: 'File controllati', badArchives: 'ARCHIVI ASSENTI O ERRATI', wrong: 'versione errata', absent: 'assente', nDirectives: (n) => `${n} direttive`,
    size: (p, a, b) => `"${p}" è di ${a} invece di ${b}`, hash: (p, a, b) => `"${p}" ha la dimensione giusta ma un contenuto diverso (hash ${a} invece di ${b})`,
    failedTitle: 'ESTRAZIONI NON RIUSCITE', explained: 'ASSENTI (archivio mancante)', unexplained: 'ASSENTI (causa sconosciuta)', wrongSize: 'DIMENSIONE DIVERSA', bytes: (a, b) => `${a} byte invece di ${b}`, stray: 'FILE DI MOD DISATTIVATI (da eliminare)',
  },
};

export const docStrings = (lang) => DOC[lang] || DOC.en;
