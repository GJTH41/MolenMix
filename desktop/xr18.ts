import {ReadonlyMixer as CoreMixer,discover as coreDiscover} from '../src/core/xr18.ts';
import {nodeRuntime} from './runtime.ts';import type {MixerSnapshot} from '../src/domain/types.ts';
export {isPrivateIPv4} from '../src/core/xr18.ts';
export const interfaces=()=>nodeRuntime.interfaces();
export const discover=(bindAddress='')=>coreDiscover(nodeRuntime,bindAddress);
export class ReadonlyMixer extends CoreMixer {constructor(publish:(s:MixerSnapshot)=>void,peer?:{host:string;port:number}){super(publish,nodeRuntime,peer);}}
