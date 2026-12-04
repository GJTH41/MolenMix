import type {WireValue} from './protocol.ts';
export type StereoKind='channel'|'bus';
export const isStereoLinkPath=(path:string)=>/^\/config\/chlink\/(1-2|3-4|5-6|7-8|9-10|11-12|13-14|15-16)$/.test(path)||/^\/config\/buslink\/(1-2|3-4|5-6)$/.test(path);
export interface StereoPreview {token:string;kind:StereoKind;odd:number;enabled:boolean;path:string;before:WireValue;linkConfig:Record<string,WireValue>;backupId:string;expiresAt:number;device:string}
export function stereoPath(kind:StereoKind,odd:number){if(!['channel','bus'].includes(kind)||!Number.isInteger(odd)||odd<1||odd%2!==1||odd>(kind==='channel'?15:5))throw new Error('De XR18 koppelt alleen vaste aangrenzende oneven/even stereoparen.');return `/config/${kind==='channel'?'chlink':'buslink'}/${odd}-${odd+1}`;}
