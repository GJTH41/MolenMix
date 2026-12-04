import type {Capture,RecallPreview} from './library-types.ts';
import type {Preferences} from './types.ts';
import {defaultPreferences,normalizePreferences} from './model.ts';
import {validWire,SCHEMA} from './protocol.ts';

export type SceneWorkspace=Pick<Preferences,'views'|'tabOrder'|'groups'|'auxProfiles'|'activeAuxProfile'|'presentation'|'recentColors'|'density'>;
export function sceneWorkspace(p:Preferences):SceneWorkspace {const n=normalizePreferences(p);return structuredClone({views:n.views,tabOrder:n.tabOrder,groups:n.groups,auxProfiles:n.auxProfiles,activeAuxProfile:n.activeAuxProfile,presentation:n.presentation,recentColors:n.recentColors,density:n.density});}
export function normalizeWorkspace(w:SceneWorkspace){return sceneWorkspace({...defaultPreferences(),...w,schemaVersion:1});}
export interface BandScene {schemaVersion:1;id:string;name:string;logo:string;createdAt:string;savedAt:string;workingAt:string;saved:Capture;working:Capture;savedWorkspace:SceneWorkspace;workspace:SceneWorkspace}
export type SceneState='none'|'offline'|'ready'|'saving'|'needs-choice'|'loading'|'error';
export interface BandStatus {id:string|null;name:string;logo:string;dirty:boolean;state:SceneState;workingAt?:string;savedAt?:string;error?:string}
export const noBand=():BandStatus=>({id:null,name:'Geen bandscene',logo:'',dirty:false,state:'none'});
export interface BandItem {id:string;name:string;logo:string;dirty:boolean;savedAt:string;workingAt:string;bytes:number}
export const sceneId=(id:string)=>typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id)&&id!=='session';
export const captureKey=(c:Capture)=>JSON.stringify([Object.entries(c.values).sort(([a],[b])=>a.localeCompare(b)),Object.entries(c.types||{}).sort(([a],[b])=>a.localeCompare(b))]);
export const bandDirty=(b:BandScene)=>captureKey(b.saved)!==captureKey(b.working)||JSON.stringify(b.savedWorkspace)!==JSON.stringify(b.workspace);
export function checkLogo(logo:unknown):string {if(logo==='')return '';if(typeof logo!=='string'||logo.length>350000||!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(logo))throw new Error('Kies een PNG-logo van maximaal 256 kB.');return logo;}
export function checkSceneCapture(c:Capture):Capture {if(!c||c.schemaVersion!==1||c.scope!=='scene'||c.device?.model!=='XR18'||!c.complete||c.wireExact!==true||!c.values||typeof c.values!=='object'||Array.isArray(c.values)||!Object.keys(c.values).length||!Array.isArray(c.missing)||c.missing.length||!Array.isArray(c.warnings)||c.warnings.length)throw new Error('Bandscene vereist een volledige, gecontroleerde mixerstand.');for(const [p,v] of Object.entries(c.values)){if(!validWire(p,v))throw new Error('Ongeldige sceneparameter: '+p);if(/^\/fx\/[1-4]\/par\//.test(p)&&!['i','f'].includes(c.types?.[p]||''))throw new Error('FX-parametertype ontbreekt');}if(c.types&&Object.entries(c.types).some(([p,t])=>!/^\/fx\/[1-4]\/par\/\d{2}$/.test(p)||!['i','f'].includes(t)))throw new Error('Ongeldige FX-typen');return c;}
export function checkBand(b:BandScene):BandScene {if(!b||b.schemaVersion!==1||!sceneId(b.id)||typeof b.name!=='string'||!b.name.trim()||b.name.length>80||![b.createdAt,b.savedAt,b.workingAt].every(s=>typeof s==='string'&&Number.isFinite(Date.parse(s))))throw new Error('Ongeldige bandscene');checkSceneCapture(b.saved);checkSceneCapture(b.working);for(const c of [b.saved,b.working])for(const [node,fields] of Object.entries(SCHEMA.nodes))for(const [leaf] of fields)if(!(node+'/'+leaf in c.values))throw new Error('Bandscene mist een mixerparameter: '+node+'/'+leaf);return{...b,logo:checkLogo(b.logo),workspace:normalizeWorkspace(b.workspace),savedWorkspace:normalizeWorkspace(b.savedWorkspace)};}
export interface BandApi {
  bandStatus():Promise<BandStatus>;onBandStatus(fn:(s:BandStatus)=>void):()=>void;
  listBands():Promise<BandItem[]>;
  createBand(name:string,logo:string,workspace:SceneWorkspace):Promise<void>;
  editBand(id:string,name:string,logo:string):Promise<void>;
  saveBand():Promise<void>;
  updateBandWorkspace(workspace:SceneWorkspace):Promise<void>;
  adoptBand(id:string,workspace:SceneWorkspace):Promise<void>;
  previewBand(id:string,version:'saved'|'working',includeProtected:boolean):Promise<RecallPreview>;
  applyBand(token:string,confirmation:string):Promise<SceneWorkspace>;
  cancelBandLoad():Promise<void>;
  deleteBand(id:string):Promise<void>;
  exportBand(id:string):Promise<string|null>;importBand():Promise<string|null>;
}
