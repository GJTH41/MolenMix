import {LiveMixer as CoreMixer} from '../src/core/live-mixer.ts';import {nodeRuntime} from './runtime.ts';
import type {MixerSnapshot} from '../src/domain/types.ts';import type {Library} from './library.ts';
export class LiveMixer extends CoreMixer {constructor(publish:(s:MixerSnapshot)=>void,library:Library,peer?:{host:string;port:number}){super(publish,library,nodeRuntime,peer);}}
