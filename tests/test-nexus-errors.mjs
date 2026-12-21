// Classement des échecs Nexus : 401 clé expirée, 403/404 refus, 429 limite, 5xx serveur, sinon réseau.
import assert from 'node:assert/strict';
import { nexusErrorKind } from '../web/server/nexus.js';

const e = (status) => Object.assign(new Error('x'), status ? { status } : {});
assert.equal(nexusErrorKind(e(401)), 'auth');
assert.equal(nexusErrorKind(e(403)), 'denied');
assert.equal(nexusErrorKind(e(404)), 'denied');
assert.equal(nexusErrorKind(e(429)), 'limit');
assert.equal(nexusErrorKind(e(503)), 'server');
assert.equal(nexusErrorKind(e()), 'network');
console.log('nexus-errors : OK');
