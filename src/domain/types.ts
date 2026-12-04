export type ChannelKind = 'input' | 'auxin' | 'fx' | 'bus' | 'dca' | 'main';
export type Target = 'main' | `bus${number}` | 'pair';
export type EqBand = { frequency:number; gain:number; q:number;type?:number };
export interface Channel {
  id:string; number:string; name:string; kind:ChannelKind; color:string;
  fader:number; pan:number; muted:boolean; solo:boolean; gain:number;
  eq:EqBand[]; eqOn:boolean; compOn:boolean; threshold:number; ratio:number; knee:number;
  gateOn:boolean; sends:number[]; sendMutes:boolean[]; fxSends:number[];
  meter:number|null; gainReduction:number|null; known:boolean;
  hardware?:boolean;hardwareColor?:number;
}
export interface View { id:string; name:string; members:string[] }
export interface Group { id:string; name:string; color:string; members:string[] }
export interface AuxProfile { id:string; name:string; left:number; right:number }
export interface Presentation { name?:string; color?:string }
export interface ConnectionProfile { id:string; name:string; mode:'ethernet'|'client'|'ap'; host:string; bindAddress:string }
export interface Preferences {
  schemaVersion:1; views:View[]; tabOrder:string[]; groups:Group[];
  auxProfiles:AuxProfile[]; activeAuxProfile:string;
  presentation:Record<string,Presentation>; recentColors:string[];
  connectionProfiles:ConnectionProfile[]; phoneStart:'ask'|'mixer'|'iem';
  lastView:string; density:'comfortable'|'compact';
  mobileProfile?:string;
  auxNames?:Record<string,string>;
  mobileAutoReconnect?:boolean;
}
export type MixerMode = 'simulator'|'readonly';
export type LinkStatus = 'disconnected'|'discovering'|'connecting'|'connected'|'stale'|'error';
export interface Device { host:string; name:string; model:string; firmware:string; supported:boolean }
export interface NetworkInterface { name:string; address:string; netmask:string }
export interface MixerSnapshot {
  status:LinkStatus; device:Device|null; values:Record<string,string|number>;
  channelMeters:number[]; outputMeters:number[]; channelMetersAt?:number; outputMetersAt?:number; lastSeen:number|null;
  received:number; sent:number; errors:string[]; readOnly:boolean;
  inputMeters?:number[]; inputMetersAt?:number; liveArmed?:boolean;
  liveRequested?:boolean;
  lastWrite?:{path:string;requested:string|number;observed:string|number;outcome:'confirmed'|'mixer-value';at:number};
  processingMeter?:{id:string;values:number[];at:number};
  backup?:{state:'saving'|'ready'|'error';done:number;total:number;id?:string;bytes?:number;message?:string};
}
export interface ConnectOptions { host:string; mode:'ethernet'|'client'|'ap'; bindAddress?:string; liveOnReady?:boolean }
export interface AppApi extends importBandApi {
  setInputGain(channelId:string,path:string,sourceKey:string,db:number):Promise<void>;
  setStereoLink(kind:import('./stereo.ts').StereoKind,odd:number,enabled:boolean):Promise<void>;
  loadPreferences():Promise<{preferences:Preferences; recovered:boolean; warning?:string}>;
  savePreferences(preferences:Preferences):Promise<void>;
  exportPreferences():Promise<{path:string}|null>;
  importPreferences():Promise<{preferences:Preferences}|null>;
  listInterfaces():Promise<NetworkInterface[]>;
  discover(bindAddress?:string):Promise<Device[]>;
  connect(options:ConnectOptions):Promise<void>;
  disconnect():Promise<void>;
  inspectChannel(id:string):Promise<void>;
  openWifiSettings():Promise<void>;
  onMixerSnapshot(callback:(snapshot:MixerSnapshot)=>void):()=>void;
  armLive(confirmed:boolean):Promise<void>;
  disarmLive():Promise<void>;
  writeChanges(changes:Record<string,string|number>):Promise<void>;
  listLibrary():Promise<import('./library-types.ts').LibraryItem[]>;
  savePreset(name:string,scope:import('./protocol.ts').PresetScope,source:string,withSceneText?:boolean):Promise<import('./library-types.ts').LibraryItem>;
  previewPreset(id:string,target:string,includeProtected:boolean):Promise<import('./library-types.ts').RecallPreview>;
  applyPreset(token:string,confirmation:string):Promise<void>;
  exportLibraryItem(id:string):Promise<string|null>;
  importLibraryItem():Promise<import('./library-types.ts').LibraryItem|null>;
  deleteLibraryItem(id:string):Promise<void>;
}
import type {BandApi as importBandApi} from './band-scenes.ts';
