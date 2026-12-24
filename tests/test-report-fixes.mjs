// Rapport 2.0.7 : « ~ » développé, chemin relatif refusé, suffixe Nexus, délai d'extraction gelé en pause.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { userPath } from '../web/server/paths.js';
import { jobControl, pausableTimeout } from '../web/server/jobcontrol.js';

assert.equal(userPath(' ~/VOV '), path.join(os.homedir(), 'VOV'));
assert.equal(userPath('/Volumes/x/'), '/Volumes/x');
assert.throws(() => userPath('jeux/VOV'));

const src = fs.readFileSync(new URL('../web/server/server.js', import.meta.url), 'utf8');
const body = src.match(/function stripNexusSuffix[\s\S]*?\n  }/)[0];
const strip = new Function('path', `${body}; return stripNexusSuffix;`)(path);
assert.equal(strip('SkyUI_5_2_SE-12604-5-2SE-1234567890.7z'), 'skyui_5_2_se');

let fired = false;
const t0 = Date.now();
pausableTimeout(() => { fired = true; }, 80);
jobControl.setPaused(true);
await new Promise((r) => setTimeout(r, 150));
assert.equal(fired, false);
jobControl.setPaused(false);
await new Promise((r) => setTimeout(r, 120));
assert.equal(fired, true);
console.log(`report-fixes : OK (${Date.now() - t0} ms)`);

const { resolveDirectivePath } = await import('../web/server/paths.js');
assert.equal(resolveDirectivePath('mods/x/textures/../../../../evil.dll', '/tmp/dest'), null);
assert.equal(resolveDirectivePath('mods/x/root/../../dest_evil/a.dll', '/tmp/dest'), null);
assert.equal(resolveDirectivePath('mods/x/textures/a.dds', '/tmp/dest'), '/tmp/dest/Data/textures/a.dds');

const { insertByLoadOrder } = await import('../web/server/modprofile.js');
const r = insertByLoadOrder(['*A.esp', '*C.esp', '*Z.esp'], ['X.esp', 'B.esp'], 'A.esp\nB.esp\nC.esp\nZ.esp');
assert.deepEqual(r.lines, ['*A.esp', '*B.esp', '*C.esp', '*Z.esp', '*X.esp']);
assert.deepEqual(r.unplaced, ['X.esp']);

const { installedSkseVersion, usageLines } = await import('../web/server/readme.js');
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mj-'));
fs.writeFileSync(path.join(d, 'skse64_1_6_1170.dll'), '');
assert.equal(installedSkseVersion(d), '1.6.1170');
assert.match(usageLines('it', { standalone: true, version: '1.6.1170' }).join('\n'), /proprio gioco/);
console.log('report-fixes 6/8 + chemins : OK');
