import assert from 'node:assert/strict';
import { startCaseWithAvatar } from '../src/core/avatarCaseStart.js';

const caseDef = { id: 'mariana' };
let online = false;
let mounts = 0;
const begun = [];
const failures = [];
const start = (opts) => startCaseWithAvatar({
  caseDef,
  opts,
  mountCaseAvatar: async () => {
    if (!online) throw new Error('GLB 404');
    mounts++;
  },
  begin: async (startedCase, startedOpts) => { begun.push([startedCase, startedOpts]); return true; },
  onFailure: (error, retryOpts) => failures.push([error.message, retryOpts]),
});

assert.equal(await start({ focusAfterArrival: true, transitionOwned: true }), false, 'falha do GLB devolve false');
assert.equal(begun.length, 0, 'o atendimento não começa sem o avatar do caso');
assert.deepEqual(failures, [['GLB 404', { focusAfterArrival: true, transitionOwned: false }]],
  'a nova tentativa mantém as opções e adquire a própria trava');

online = true;
assert.equal(await start(failures[0][1]), true, 'a nova tentativa inicia o atendimento');
assert.equal(mounts, 1, 'o avatar é montado uma única vez');
assert.equal(begun[0][0], caseDef, 'a nova tentativa abre o mesmo caso');

console.log('PASS avatar case start: falha explícita, sem início parcial e retry do mesmo caso');
