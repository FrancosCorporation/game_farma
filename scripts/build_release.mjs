import { spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertIndexAssetsPresent, mergeHashedAssets } from './release_assets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const publicAssetsDir = path.join(root, 'public', 'assets');
const scratch = await mkdtemp(path.join(tmpdir(), 'farmacheck-release-build-'));
const dockerDir = path.join(scratch, 'docker');
const vercelDir = path.join(scratch, 'vercel');
const previousDir = path.join(scratch, 'previous');
const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const assetTest = path.join(root, 'scripts', 'test_build_public_assets.mjs');
const isVercel = process.env.VERCEL === '1';
const availableIgnore = isVercel ? '.vercelignore' : '.dockerignore';
let hasPrevious = false;
let completed = false;

function run(args, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: root,
      env: { ...process.env, ...env },
      stdio: 'inherit',
    });
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${args.join(' ')} failed (${signal || code})`));
    });
  });
}

try {
  hasPrevious = await stat(publicAssetsDir).then((info) => info.isDirectory()).catch(() => false);
  if (hasPrevious) {
    await mkdir(previousDir, { recursive: true });
    await cp(publicAssetsDir, path.join(previousDir, 'assets'), { recursive: true });
    await rm(publicAssetsDir, { recursive: true, force: true });
  }

  await run([viteBin, 'build', '--emptyOutDir', '--outDir', dockerDir], { VERCEL: '', VITE_DISABLE_TTS_API: '0' });
  await run([assetTest, dockerDir], { VERCEL: '', FARMA_DEPLOYMENT_IGNORE: availableIgnore });

  await run([viteBin, 'build', '--emptyOutDir', '--outDir', vercelDir], { VERCEL: '1', VITE_DISABLE_TTS_API: '1' });
  await run([assetTest, vercelDir], { VERCEL: '1', FARMA_DEPLOYMENT_IGNORE: '.vercelignore' });

  await mergeHashedAssets({ dockerDir, vercelDir, previousDirs: hasPrevious ? [previousDir] : [] });
  await assertIndexAssetsPresent({ dockerDir, vercelDir });

  const selectedDir = isVercel ? vercelDir : dockerDir;
  await rm(distDir, { recursive: true, force: true });
  await cp(selectedDir, distDir, { recursive: true });
  await run([assetTest, distDir], {
    VERCEL: isVercel ? '1' : '',
    FARMA_DEPLOYMENT_IGNORE: availableIgnore,
  });

  await cp(path.join(dockerDir, 'assets'), publicAssetsDir, { recursive: true });
  completed = true;
  console.log(`PASS release build: ${isVercel ? 'Vercel' : 'Docker'} index with the complete current + previous hashed asset set on both variants`);
} finally {
  if (!completed) {
    await rm(publicAssetsDir, { recursive: true, force: true });
    if (hasPrevious) await cp(path.join(previousDir, 'assets'), publicAssetsDir, { recursive: true });
  }
  await rm(scratch, { recursive: true, force: true });
}
