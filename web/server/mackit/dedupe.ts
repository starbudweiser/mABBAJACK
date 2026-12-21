/**
 * mORTEX (macOS) : dédoublonnage par clones APFS. Les fichiers identiques entre mods (mêmes
 * textures dans deux versions d'un mod, packs qui se recoupent) deviennent des clones d'une seule
 * copie : même contenu, place prise une fois, et une modification ultérieure sépare les copies.
 *
 * Interface :
 *  - findDuplicates(root, minSize?): Promise<IDuplicates>   groupes de fichiers identiques
 *  - cloneDuplicates(groups): Promise<number>               octets regagnés
 *
 * Comparaison : taille, puis empreinte SHA-256 du contenu. Les fichiers déjà liés entre eux (même
 * inode) ne comptent qu'une fois. Pour ne lire que ce qu'il faut : les fichiers de même taille sont
 * d'abord départagés par leurs 64 premiers Ko, seuls ceux qui se ressemblent sont lus en entier (par
 * blocs de 1 Mo, quelques fichiers à la fois), et les empreintes des fichiers clonés sont gardées
 * dans le registre pour ne pas les relire à chaque analyse.
 *
 * Un clone APFS a son propre inode et le même contenu : rien ne le distingue d'une vraie copie. Les
 * fichiers clonés sont donc notés dans un registre (`.mortex-clones.json` à la racine, avec taille
 * et date de modification) ; tant qu'un fichier n'a pas changé, il n'est plus proposé au clonage.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { open, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import * as path from "node:path";

export const MIN_SIZE = 64 * 1024;
export const LEDGER_NAME = ".mortex-clones.json";

/**
 * fichier relatif -> [taille, date de modification, empreinte SHA-256 du fichier, empreinte de ses
 * 64 premiers Ko] au moment du clonage ; les deux empreintes manquent tant qu'il n'a pas été relu
 */
type Ledger = { [file: string]: [number, number] | [number, number, string, string] };

const BLOCK = 1024 * 1024;
const PREFIX = 64 * 1024;
const FULL_PARALLEL = 4;
const PREFIX_PARALLEL = 8;

async function readLedger(root: string): Promise<Ledger> {
  try {
    return JSON.parse(await readFile(path.join(root, LEDGER_NAME), "utf8")) as Ledger;
  } catch {
    return {};
  }
}

async function saveLedger(root: string, ledger: Ledger): Promise<void> {
  const target = path.join(root, LEDGER_NAME);
  const temp = `${target}.tmp`;
  await writeFile(temp, JSON.stringify(ledger));
  await rename(temp, target);
}

export interface IDuplicates {
  /** fichiers identiques, le premier est gardé */
  groups: string[][];
  /** octets regagnables */
  savings: number;
  files: number;
}

async function* walk(dir: string): AsyncGenerator<string> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

interface IDigest {
  /** SHA-256 du fichier entier */
  full: string;
  /** SHA-256 de ses 64 premiers Ko (le fichier entier s'il est plus court) */
  prefix: string;
}

/** SHA-256 des 64 premiers Ko du fichier */
async function prefixOf(file: string): Promise<string> {
  const handle = await open(file, "r");
  try {
    const hash = createHash("sha256");
    const buffer = Buffer.allocUnsafe(PREFIX);
    let total = 0;
    while (total < PREFIX) {
      const { bytesRead } = await handle.read(buffer, 0, PREFIX - total, null);
      if (bytesRead === 0) break;
      hash.update(buffer.subarray(0, bytesRead));
      total += bytesRead;
    }
    return hash.digest("hex");
  } finally {
    await handle.close();
  }
}

/** les deux empreintes en une seule lecture, par blocs de 1 Mo */
async function digestOf(file: string): Promise<IDigest> {
  const handle = await open(file, "r");
  try {
    const hash = createHash("sha256");
    const buffer = Buffer.allocUnsafe(BLOCK);
    let prefix: string | undefined;
    let total = 0;
    for (;;) {
      const { bytesRead } = await handle.read(buffer, 0, BLOCK, null);
      if (bytesRead === 0) break;
      const block = buffer.subarray(0, bytesRead);
      if (prefix === undefined && total + bytesRead >= PREFIX) {
        const head = PREFIX - total;
        hash.update(block.subarray(0, head));
        prefix = hash.copy().digest("hex");
        hash.update(block.subarray(head));
      } else {
        hash.update(block);
      }
      total += bytesRead;
    }
    const full = hash.digest("hex");
    return { full, prefix: prefix ?? full };
  } finally {
    await handle.close();
  }
}

/** applique `fn` à tous les éléments, `limit` à la fois ; les résultats gardent l'ordre d'origine */
async function mapLimit<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = Array.from<R>({ length: items.length });
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export async function findDuplicates(root: string, minSize = MIN_SIZE): Promise<IDuplicates> {
  // par taille d'abord : seules les tailles partagées valent une empreinte
  const ledger = await readLedger(root);
  const cloned = new Set<string>();
  const bySize = new Map<number, string[]>();
  const seenInodes = new Set<string>();
  for await (const file of walk(root)) {
    const info = await stat(file).catch(() => undefined);
    if (info === undefined || info.size < minSize) continue;
    const inode = `${info.dev}:${info.ino}`;
    if (seenInodes.has(inode)) continue;
    seenInodes.add(inode);
    const noted = ledger[path.relative(root, file)];
    if (noted !== undefined && noted[0] === info.size && noted[1] === info.mtimeMs) {
      cloned.add(file);
    }
    bySize.set(info.size, [...(bySize.get(info.size) ?? []), file]);
  }

  // les fichiers dont le registre garde les empreintes n'ont pas à être relus
  const digests = new Map<string, IDigest>();
  for (const file of cloned) {
    const noted = ledger[path.relative(root, file)];
    if (noted !== undefined && noted.length === 4) {
      digests.set(file, { full: noted[2], prefix: noted[3] });
    }
  }
  const sameSize = [...bySize].filter(([, candidates]) => candidates.length >= 2);

  // 1. les 64 premiers Ko départagent la plupart des fichiers de même taille
  const toPrefix = sameSize.flatMap(([size, candidates]) =>
    size <= PREFIX ? [] : candidates.filter((file) => !digests.has(file)),
  );
  const prefixes = new Map<string, string>();
  const prefixed = await mapLimit(toPrefix, PREFIX_PARALLEL, (file) =>
    prefixOf(file).catch(() => undefined),
  );
  prefixed.forEach((prefix, index) => {
    if (prefix !== undefined) prefixes.set(toPrefix[index], prefix);
  });
  for (const [file, digest] of digests) prefixes.set(file, digest.prefix);

  // 2. lecture complète des seuls fichiers qui ressemblent à un autre de même taille
  const toRead: string[] = [];
  for (const [size, candidates] of sameSize) {
    const pending = candidates.filter((file) => !digests.has(file));
    if (size <= PREFIX) {
      toRead.push(...pending);
      continue;
    }
    const seen = new Map<string, number>();
    for (const file of candidates) {
      const prefix = prefixes.get(file);
      if (prefix !== undefined) seen.set(prefix, (seen.get(prefix) ?? 0) + 1);
    }
    for (const file of pending) {
      const prefix = prefixes.get(file);
      if (prefix !== undefined && (seen.get(prefix) ?? 0) >= 2) toRead.push(file);
    }
  }
  const read = await mapLimit(toRead, FULL_PARALLEL, (file) =>
    digestOf(file).catch(() => undefined),
  );
  read.forEach((digest, index) => {
    if (digest !== undefined) digests.set(toRead[index], digest);
  });

  const groups: string[][] = [];
  let savings = 0;
  let files = 0;
  for (const [size, candidates] of sameSize) {
    const byHash = new Map<string, string[]>();
    for (const file of candidates) {
      const hash = digests.get(file)?.full;
      if (hash !== undefined) byHash.set(hash, [...(byHash.get(hash) ?? []), file]);
    }
    for (const group of byHash.values()) {
      if (group.length < 2) continue;
      // les fichiers déjà clonés partagent leur place : seuls les autres sont à regagner, et ils
      // se clonent sur un fichier déjà cloné s'il y en a un
      const done = group.filter((file) => cloned.has(file)).sort();
      const fresh = group.filter((file) => !cloned.has(file)).sort();
      if (fresh.length === 0) continue;
      const ordered = done.length > 0 ? [done[0], ...fresh] : fresh;
      if (ordered.length < 2) continue;
      groups.push(ordered);
      savings += size * (ordered.length - 1);
      files += ordered.length - 1;
    }
  }

  // garde les empreintes des fichiers clonés qu'on vient de lire, pour la prochaine analyse
  let changed = false;
  for (const file of cloned) {
    const digest = digests.get(file);
    const key = path.relative(root, file);
    const noted = ledger[key];
    if (digest !== undefined && noted !== undefined && noted.length < 4) {
      ledger[key] = [noted[0], noted[1], digest.full, digest.prefix];
      changed = true;
    }
  }
  if (changed) await saveLedger(root, ledger).catch(() => undefined);
  return { groups, savings, files };
}

const cp = (args: string[]) =>
  new Promise<void>((resolve, reject) =>
    execFile("/bin/cp", args, (err, _out, stderr) =>
      err ? reject(new Error(stderr || err.message)) : resolve(),
    ),
  );

/**
 * remplace chaque doublon par un clone du premier fichier du groupe ; renvoie les octets regagnés.
 * `root` : dossier analysé, où le registre des fichiers clonés est tenu à jour.
 */
export async function cloneDuplicates(groups: string[][], root?: string): Promise<number> {
  const ledger = root === undefined ? {} : await readLedger(root);
  const note = async (file: string) => {
    if (root === undefined) return;
    const info = await stat(file).catch(() => undefined);
    if (info !== undefined) ledger[path.relative(root, file)] = [info.size, info.mtimeMs];
  };
  let saved = 0;
  for (const [keep, ...others] of groups) {
    const { size } = await stat(keep);
    for (const file of others) {
      const temp = `${file}.mortex-clone`;
      try {
        // -p garde dates et droits du fichier gardé, identiques en contenu
        await cp(["-cp", keep, temp]);
        await rename(temp, file);
        saved += size;
        await note(file);
      } catch {
        await rm(temp, { force: true });
      }
    }
    await note(keep);
  }
  if (root !== undefined && saved > 0) {
    await saveLedger(root, ledger);
  }
  return saved;
}
