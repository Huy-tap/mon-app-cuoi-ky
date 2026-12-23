import { build } from 'esbuild';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

await build({
  stdin: {
    contents: `
      import * as THREE from 'three';
      import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
      import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
      window.THREE = THREE;
      window.GLTFLoader = GLTFLoader;
      window.OrbitControls = OrbitControls;
    `,
    resolveDir: rootDir,
    loader: 'js',
  },
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2019'],
  outfile: path.join(rootDir, 'assets', 'vendor', 'three-bundle.txt'),
});

console.log('Bundled Three.js offline -> assets/vendor/three-bundle.txt');
