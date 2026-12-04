import {registerPlugin,type PluginListenerHandle} from '@capacitor/core';
import type {NetworkInterface} from '../domain/types.ts';
export interface NativePlugin {
  interfaces():Promise<{items:NetworkInterface[]}>;open(options:{address:string}):Promise<{id:string}>;
  send(options:{id:string;address:string;port:number;data:string}):Promise<void>;close(options:{id:string}):Promise<void>;
  addListener(event:'packet'|'socketError'|'appState',handler:(event:any)=>void):Promise<PluginListenerHandle>;
  appState():Promise<{isActive:boolean}>;
  openWifi():Promise<void>;read(options:{name:string}):Promise<{text:string|null}>;write(options:{name:string;text:string}):Promise<void>;
  list(options?:{directory:'library'|'scenes'}):Promise<{items:{id:string;bytes:number}[]}>;remove(options:{id:string;directory?:'library'|'scenes'}):Promise<void>;
  exportDocument(options:{name:string;text:string}):Promise<{saved:boolean}>;importDocument():Promise<{text?:string}>;
}
export const Native=registerPlugin<NativePlugin>('MolenMixNative');
