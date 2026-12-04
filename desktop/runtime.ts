import dgram from 'node:dgram';import os from 'node:os';import {randomUUID} from 'node:crypto';
import type {Runtime} from '../src/core/transport.ts';
export const nodeRuntime:Runtime={createSocket:()=>dgram.createSocket('udp4'),uuid:randomUUID,interfaces:()=>Object.entries(os.networkInterfaces()).flatMap(([name,items])=>(items||[]).filter(i=>i.family==='IPv4'&&!i.internal).map(i=>({name,address:i.address,netmask:i.netmask})))};
