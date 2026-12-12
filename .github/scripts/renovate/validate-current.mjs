#!/usr/bin/env node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { discoverCurrentComposeFiles, validateRepositoryCurrentManifests } from './lib/compose-release.mjs';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

try {
  const manifests = existsSync(path.join(rootDirectory, '.renovate', 'current'))
    ? await validateRepositoryCurrentManifests(rootDirectory)
    : await discoverCurrentComposeFiles(rootDirectory);
  console.log(JSON.stringify({
    event: 'current-manifests-valid',
    applications: manifests.map((manifest) => ({
      application: manifest.application,
      release: manifest.release,
      compose: manifest.compose ?? manifest.composePath,
    })),
  }, null, 2));
} catch (error) {
  console.error(JSON.stringify({ event: 'current-manifests-invalid', message: error.message }));
  process.exitCode = 1;
}
