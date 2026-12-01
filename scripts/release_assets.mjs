import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

async function walk(directory, base = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(absolute, base));
    else if (entry.isFile()) files.push(path.relative(base, absolute));
  }
  return files;
}

async function hashFile(filePath) {
  return createHash('sha256').update(await readFile(filePath)).digest('hex');
}

async function copyMissingAssets({ sourceDir, targetDir }) {
  const sourceAssets = path.join(sourceDir, 'assets');
  const targetAssets = path.join(targetDir, 'assets');
  const relativeFiles = await walk(sourceAssets);
  for (const relativePath of relativeFiles) {
    const source = path.join(sourceAssets, relativePath);
    const target = path.join(targetAssets, relativePath);
    const targetInfo = await stat(target).catch(() => null);
    if (targetInfo?.isFile()) {
      if (await hashFile(source) !== await hashFile(target)) {
        throw new Error(`Cannot publish the same hashed filename with different content: assets/${relativePath}`);
      }
      continue;
    }
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(source, target);
  }
}

export async function mergeHashedAssets({ dockerDir, vercelDir, previousDirs = [] }) {
  await copyMissingAssets({ sourceDir: dockerDir, targetDir: vercelDir });
  await copyMissingAssets({ sourceDir: vercelDir, targetDir: dockerDir });
  for (const previousDir of previousDirs) {
    await copyMissingAssets({ sourceDir: previousDir, targetDir: dockerDir });
    await copyMissingAssets({ sourceDir: previousDir, targetDir: vercelDir });
  }
}

function indexAssetReferences(html) {
  return [...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:[?#][^"']*)?)["']/g)]
    .map((match) => match[1].split(/[?#]/, 1)[0])
    .filter((reference) => !/^[a-z][a-z\d+.-]*:/i.test(reference));
}

export async function assertIndexAssetsPresent({ dockerDir, vercelDir }) {
  for (const indexDir of [dockerDir, vercelDir]) {
    const html = await readFile(path.join(indexDir, 'index.html'), 'utf8');
    for (const reference of indexAssetReferences(html)) {
      const relativePath = reference.replace(/^\.?\//, '');
      for (const targetDir of [dockerDir, vercelDir]) {
        const resolved = path.resolve(targetDir, relativePath);
        if (resolved !== targetDir && !resolved.startsWith(`${path.resolve(targetDir)}${path.sep}`)) {
          throw new Error(`Index asset escapes the release directory: ${reference}`);
        }
        const info = await stat(resolved).catch(() => null);
        if (!info?.isFile()) throw new Error(`Index asset ${reference} is missing from ${targetDir}`);
      }
    }
  }
}
