import type {Device} from './types.ts';
import type {PresetScope,WireValue} from './protocol.ts';
export interface Capture {schemaVersion:1;wireExact?:boolean;readMethod?:'live-mirror'|'fresh';id:string;name:string;createdAt:string;device:Device;scope:PresetScope;source:string;origin:'connection'|'manual'|'before-recall'|'clipboard';complete:boolean;nodes:Record<string,string>;values:Record<string,WireValue>;types?:Record<string,'i'|'f'>;missing:string[];warnings:string[];}
export interface LibraryItem {id:string;name:string;createdAt:string;scope:PresetScope;source:string;origin:Capture['origin'];complete:boolean;bytes:number;device:string;parameters:number;missing:number;}
export interface RecallPreview {token:string;name:string;device:string;target:string;expiresAt:number;changes:{path:string;before:WireValue;after:WireValue}[];excluded:string[];backupId:string;protected:boolean;}
