import type {ConnectOptions,Device,MixerSnapshot,NetworkInterface} from '../domain/types.ts';
export interface SessionMixer {snapshot:MixerSnapshot;connect(o:ConnectOptions):Promise<void>;disconnect():void;disarmLive():void;armLive(confirmed:boolean):void}
// Reconnect only an explicitly opened session. Nothing survives a deliberate
// disconnect, and no UI command queue or scene is replayed after suspension.
export class MobileSession {
  private mixer:SessionMixer;private adapters:()=>Promise<NetworkInterface[]>;private flush:()=>Promise<void>;
  private options:ConnectOptions|null=null;private nativeActive=true;private visible=true;private paused=false;private enabled=true;private generation=0;private liveEpoch=0;
  private resumeLive=false;private expected:Device|null=null;private rejoining=false;
  constructor(mixer:SessionMixer,adapters:()=>Promise<NetworkInterface[]>,flush:()=>Promise<void>){this.mixer=mixer;this.adapters=adapters;this.flush=flush;}
  private active(){return this.visible&&this.nativeActive;}
  setEnabled(enabled:boolean){this.enabled=enabled;if(!enabled){this.liveEpoch++;this.resumeLive=false;this.rejoining=false;}else if(this.active()&&this.paused)void this.resume();}
  async connect(options:ConnectOptions){const generation=++this.generation;this.options={...options};this.paused=false;this.resumeLive=false;this.rejoining=false;this.expected=null;this.mixer.disconnect();await this.adapters();if(generation!==this.generation)return;if(!this.active()){this.paused=true;this.resumeLive=options.liveOnReady===true;return;}try{await this.mixer.connect(options);}catch(e){if(generation===this.generation)this.options=null;throw e;}}
  disconnect(){this.generation++;this.options=null;this.paused=false;this.resumeLive=false;this.rejoining=false;this.mixer.disconnect();}
  stopLive(){this.liveEpoch++;this.resumeLive=false;this.mixer.disarmLive();if(this.options)this.options.liveOnReady=false;}
  visibility(visible:boolean){this.visible=visible;this.changed();}
  appState(active:boolean){this.nativeActive=active;this.changed();}
  private changed(){if(!this.active()){if(this.paused||!this.options)return;this.paused=true;this.generation++;this.resumeLive=this.rejoining&&this.resumeLive||!!this.mixer.snapshot.liveArmed||!!this.mixer.snapshot.liveRequested||this.mixer.snapshot.status==='connecting'&&this.options.liveOnReady===true;if(this.mixer.snapshot.device)this.expected={...this.mixer.snapshot.device};this.rejoining=false;this.mixer.disarmLive();void this.flush().catch(()=>{});this.mixer.disconnect();}else if(this.paused&&this.enabled)void this.resume();}
  private async resume(){if(!this.options||!this.active()||!this.paused||!this.enabled)return;this.paused=false;this.rejoining=true;const generation=++this.generation,options={...this.options,liveOnReady:false};try{const adapters=await this.adapters();if(generation!==this.generation||!this.active())return;if(options.bindAddress&&!adapters.some(a=>a.address===options.bindAddress))options.bindAddress='';await this.mixer.connect(options);}catch{if(generation===this.generation){this.paused=true;this.rejoining=false;}}}
  retry(){if(this.active()&&this.enabled&&this.paused)void this.resume();}
  observe(snapshot:MixerSnapshot){if(!this.rejoining||snapshot.status!=='connected'||snapshot.backup?.state!=='ready')return;this.rejoining=false;const wanted=this.resumeLive;this.resumeLive=false;const device=snapshot.device,expected=this.expected,generation=this.generation,epoch=this.liveEpoch,backupId=snapshot.backup.id;
    if(wanted&&this.enabled&&this.active()&&device&&(!expected||device.host===expected.host&&device.name===expected.name&&device.model===expected.model))queueMicrotask(()=>{if(!this.enabled||epoch!==this.liveEpoch||generation!==this.generation||!this.active()||!this.options||this.mixer.snapshot.backup?.id!==backupId)return;try{this.mixer.armLive(true);}catch{/* a newer disconnect/recall keeps control disabled */}});
  }
}
