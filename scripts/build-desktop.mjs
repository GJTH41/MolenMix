import {build} from 'esbuild';
await build({entryPoints:['desktop/main.ts'],outfile:'dist-electron/main.cjs',platform:'node',target:'node22',format:'cjs',bundle:true,external:['electron'],sourcemap:true});
await build({entryPoints:['desktop/preload.ts'],outfile:'dist-electron/preload.cjs',platform:'node',target:'node22',format:'cjs',bundle:true,external:['electron'],sourcemap:true});
