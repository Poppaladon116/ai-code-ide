import esbuild from 'esbuild';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Build main process
esbuild.build({
  entryPoints: ['electron/main/index.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'esm',
  outfile: 'dist-electron/main/index.js',
  external: ['electron'],
  sourcemap: true,
}).then(() => {
  console.log('Main process built successfully');
}).catch(() => process.exit(1));

// Build preload script
esbuild.build({
  entryPoints: ['electron/preload/index.ts'],
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  outfile: 'dist-electron/preload/index.js',
  external: ['electron'],
  sourcemap: true,
}).then(() => {
  console.log('Preload script built successfully');
}).catch(() => process.exit(1));
