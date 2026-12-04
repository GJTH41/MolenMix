import type {NetworkInterface} from '../domain/types.ts';
import type {Capture,LibraryItem} from '../domain/library-types.ts';
// The same protocol, session and command logic runs on desktop and Android.
export interface SocketPort {
  on(event:string,callback:(...args:any[])=>void):any;
  once(event:string,callback:(...args:any[])=>void):any;
  off(event:string,callback:(...args:any[])=>void):any;
  bind(port:number,address:string,ready:()=>void):any;
  send(packet:Uint8Array,port:number,address:string,done?:(error?:Error|null)=>void):any;
  setBroadcast(enabled:boolean):any;
  close():any;
}
export interface Runtime {createSocket():SocketPort;interfaces():NetworkInterface[];uuid():string}
export interface LibraryPort {save(c:Capture):Promise<LibraryItem>;get(id:string):Promise<Capture>}
