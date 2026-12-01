import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { mergeHashedAssets, assertIndexAssetsPresent } from './release_assets.mjs';

const scratch = await mkdtemp(path.join(tmpdir(), 'farmacheck-release-assets-test-'));
const dockerDir = path.join(scratch, 'docker');
const vercelDir = path.join(scratch, 'vercel');

try {
  for (const [directory, name] of [[dockerDir, 'docker'], [vercelDir, 'vercel']]) {
    await mkdir(path.join(directory, 'assets'), { recursive: true });
    await writeFile(path.join(directory, 'index.html'), `<script type="module" src="./assets/${name}.js"></script><link rel="stylesheet" href="./assets/${name}.css">`);
    await writeFile(path.join(directory, 'assets', `${name}.js`), `console.log('${name}');`);
    await writeFile(path.join(directory, 'assets', `${name}.css`), `.${name}{display:block}`);
    await writeFile(path.join(directory, 'assets', 'shared.js'), 'export const shared = true;');
  }

  const previousDir = path.join(scratch, 'previous');
  await mkdir(path.join(previousDir, 'assets'), { recursive: true });
  await writeFile(path.join(previousDir, 'assets', 'legacy.js'), 'console.log("legacy");');
  await mergeHashedAssets({ dockerDir, vercelDir, previousDirs: [previousDir] });
  for (const directory of [dockerDir, vercelDir]) {
    for (const name of ['docker.js', 'docker.css', 'vercel.js', 'vercel.css', 'shared.js', 'legacy.js']) {
      assert.equal(await readFile(path.join(directory, 'assets', name), 'utf8').then(() => true).catch(() => false), true, `${name} exists in ${directory}`);
    }
    await assertIndexAssetsPresent({ dockerDir, vercelDir });
  }

  await writeFile(path.join(vercelDir, 'assets', 'shared.js'), 'conflicting content');
  await assert.rejects(mergeHashedAssets({ dockerDir, vercelDir }), /same hashed filename with different content/, 'hash collisions fail closed instead of overwriting code');

  console.log('PASS release asset union: both indexes resolve on both upstreams and conflicting hashes are rejected');
} finally {
  await rm(scratch, { recursive: true, force: true });
}
