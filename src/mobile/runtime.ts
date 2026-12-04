import {Buffer} from 'buffer';import {Native} from './native.ts';import type {Runtime,SocketPort} from '../core/transport.ts';import type {NetworkInterface} from '../domain/types.ts';
let adapters:NetworkInterface[]=[];export async function refreshInterfaces(){adapters=(await Native.interfaces()).items;return adapters;}
class AndroidSocket implements SocketPort {
  private listeners=new Map<string,Set<(...args:any[])=>void>>();private id:string|null=null;private closed=false;private offNative:(()=>Promise<void>)[]=[];
  on(event:string,cb:(...args:any[])=>void){const set=this.listeners.get(event)||new Set();set.add(cb);this.listeners.set(event,set);return this;}
  once(event:string,cb:(...args:any[])=>void){const wrapper=(...args:any[])=>{this.off(event,wrapper);cb(...args);};return this.on(event,wrapper);}
  off(event:string,cb:(...args:any[])=>void){this.listeners.get(event)?.delete(cb);return this;}
  private emit(event:string,...args:any[]){for(const cb of [...this.listeners.get(event)||[]])cb(...args);}
  bind(_port:number,address:string,ready:()=>void){void this.open(address).then(()=>{if(!this.closed)ready();}).catch(e=>this.emit('error',new Error(e.message)));return this;}
  private async open(address:string){const packet=await Native.addListener('packet',e=>{if(e.id===this.id&&!this.closed)this.emit('message',Buffer.from(e.data,'base64'),{address:e.address,port:e.port});});this.offNative.push(()=>packet.remove());const error=await Native.addListener('socketError',e=>{if(e.id===this.id&&!this.closed)this.emit('error',new Error(e.message));});this.offNative.push(()=>error.remove());const opened=await Native.open({address:address==='0.0.0.0'?'':address});if(this.closed){await Native.close(opened);return;}this.id=opened.id;}
  send(packet:Uint8Array,port:number,address:string,done?:(error?:Error|null)=>void){if(!this.id||this.closed){const e=new Error('Android-netwerksessie is gesloten');if(done)done(e);else this.emit('error',e);return;}void Native.send({id:this.id,address,port,data:Buffer.from(packet).toString('base64')}).then(()=>done?.(null)).catch(e=>{done?.(e);this.emit('error',new Error(e.message));});}
  setBroadcast(_enabled:boolean){}
  close(){if(this.closed)return;this.closed=true;if(this.id)void Native.close({id:this.id}).catch(()=>{});for(const off of this.offNative)void off().catch(()=>{});this.emit('close');this.listeners.clear();}
}
export const androidRuntime:Runtime={createSocket:()=>new AndroidSocket(),interfaces:()=>adapters,uuid:()=>crypto.randomUUID()};
