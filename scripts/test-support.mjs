import {createRequire} from 'node:module';import fs from 'node:fs';import os from 'node:os';
const require=createRequire(import.meta.url);
export const playwright=require('playwright');
export const version=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
export const tag='v'+version.split('-')[0].split('.').slice(0,2).join('');
export function localTestHost(){const host=Object.values(os.networkInterfaces()).flat().find(i=>i&&!i.internal&&i.family==='IPv4'&&(/^(10\.|192\.168\.|169\.254\.)/.test(i.address)||/^172\.(1[6-9]|2\d|3[01])\./.test(i.address)))?.address;if(!host)throw Error('An assigned private IPv4 address is required for the local test mixer');return host;}
