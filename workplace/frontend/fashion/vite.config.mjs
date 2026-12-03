import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {workspaceFiles} from '../workspace-files.mjs';
import fs from 'node:fs';
import {carriedReviewFiles} from './carried-review-files.mjs';

const runtimeRoot = fileURLToPath(new URL('../../LLM-show-fashion/ai-workspace/runtime', import.meta.url));

export default defineConfig({
  publicDir: runtimeRoot,
  // Generated assets are served directly: Vite's public-file index does not
  // notice new frozen rounds while the large runtime tree is watch-ignored.
  plugins: [
    carriedReviewFiles({
      active:() => fs.existsSync(`${runtimeRoot}/review-rounds/carried-map.json`),
      retainedControls:() => fs.existsSync(`${runtimeRoot}/review-rounds/controls/round-75/catalog.json`),
      archivedR23:() => fs.existsSync(fileURLToPath(new URL('../../LLM-show-fashion/obsoleted/r29-closeout/runtime/rounds/round-83/catalog.json', import.meta.url))),
    }),
    workspaceFiles({runtimeRoot}),
  ],
  server: {
    host:'127.0.0.1', port:6187, strictPort:true,
    fs: {allow: [fileURLToPath(new URL('../..', import.meta.url))]},
    watch: {ignored: ['**/ai-workspace/**', '**/results/**', '**/obsoleted/**']},
  },
  build: {
    outDir:'dist',
    emptyOutDir:true,
    rollupOptions:{
      input:Object.fromEntries(['index', 'regional-review', 'native-calibration', 'formal-review', 'browser-audit']
        .map(page=>[page, fileURLToPath(new URL('./' + page + '.html', import.meta.url))])),
    },
  },
});
