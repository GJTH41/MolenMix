import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
for(const args of [['node_modules/typescript/bin/tsc','--noEmit'],['node_modules/vite/bin/vite.js','build'],['scripts/build-desktop.mjs']])execFileSync(process.execPath,args,{stdio:'inherit'});
await fs.copyFile('THIRD-PARTY-NOTICES.md','dist/THIRD-PARTY-NOTICES.txt');
await fs.copyFile('LICENSE','dist/LICENSE.txt');
