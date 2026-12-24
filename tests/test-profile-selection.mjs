import assert from 'node:assert/strict';
import { buildSelection } from '../web/server/modprofile.js';

const files = { a: '+Base\n', b: '+Base\n+Extra\n', ini: 'selected_profile=@ByteArray(Big List Extended)\r\n' };
const read = async (id) => Buffer.from(files[id]);
const raw = { Name: 'Big List', Directives: [
  { To: 'profiles\\Big List\\modlist.txt', SourceDataID: 'a' },
  { To: 'profiles\\Big List Extended\\modlist.txt', SourceDataID: 'b' },
  { To: 'ModOrganizer.ini', SourceDataID: 'ini' },
  { To: 'mods\\Base\\base.esp', ArchiveHashPath: ['h1'] },
  { To: 'mods\\Extra\\extra.esp', ArchiveHashPath: ['h2'] },
] };

const def = await buildSelection(raw, read);
assert.equal(def.profile, 'Big List Extended');
assert.deepEqual(def.excludedMods, []);

const base = await buildSelection(raw, read, { profile: 'Big List' });
assert.deepEqual(base.excludedMods, ['extra']);
assert.ok(base.pluginsExcluded.has('extra.esp'));
console.log('OK profil sélectionné et mods des autres profils');
