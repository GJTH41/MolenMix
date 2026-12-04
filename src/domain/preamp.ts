import type {MixerSnapshot} from './types.ts';
import {decodeValue,encodeValue,SPECS,type WireValue} from './protocol.ts';

export interface GainControl {path:string;label:string;value:number;min:number;max:number;step:number;meterIndex:number;phantom?:boolean;sharedChannels:string[]}
export interface InputState {channelId:string;root:string;source:string;sourceKey:string;dependencies:Record<string,WireValue>;controls:GainControl[];reason?:string;linked:boolean;usb:boolean}
export const isInputPolarityPath=(p:string)=>/^\/ch\/(0[1-9]|1[0-6])\/preamp\/invert$/.test(p);
export function inputRoot(id:string){return /^ch([1-9]|1[0-6])$/.test(id)?'/ch/'+id.slice(2).padStart(2,'0'):id==='auxin'?'/rtn/aux':/^fx[1-4]$/.test(id)?'/rtn/'+id.slice(2):null;}
export function inputState(channelId:string,s:MixerSnapshot):InputState|null {
  const root=inputRoot(channelId);if(!root)return null;const v=s.values,dependencies:Record<string,WireValue>={},state:InputState={channelId,root,source:'Bron wordt uitgelezen…',sourceKey:'',dependencies,controls:[],linked:false,usb:false};
  const need=(p:string)=>{const n=v[p];if((typeof n!=='number'&&typeof n!=='string')||decodeValue(p,n)===undefined)throw Error('Bron wordt uitgelezen…');dependencies[p]=n;return n;};
  const add=(path:string,label:string,meterIndex:number,physical?:number)=>{const spec=SPECS.get(path),value=decodeValue(path,v[path]);if(!spec||typeof value!=='number')throw Error('Gain wordt uitgelezen…');const sharedChannels=physical?Array.from({length:16},(_,i)=>'ch'+(i+1)).filter(id=>v[inputRoot(id)!+'/config/insrc']===physical-1&&v[inputRoot(id)!+'/preamp/rtnsw']===0):[channelId];state.controls.push({path,label,value,min:spec.lo!,max:spec.hi!,step:(spec.hi!-spec.lo!)/spec.steps!,meterIndex,sharedChannels,...(physical&&physical<=16&&typeof v[`/headamp/${String(physical).padStart(2,'0')}/phantom`]==='number'?{phantom:v[`/headamp/${String(physical).padStart(2,'0')}/phantom`]===1}:{})});};
  try{
    state.usb=need(root+'/preamp/rtnsw')===1;
    const channel=/^ch/.test(channelId)?Number(channelId.slice(2)):0;
    if(channel){const odd=channel%2?channel:channel-1;const link=need(`/config/chlink/${odd}-${odd+1}`),preamp=need('/config/linkcfg/preamp');state.linked=link===1&&preamp===1;}
    if(state.usb){const source=need(root+'/config/rtnsrc');const label=decodeValue(root+'/config/rtnsrc',source);state.source='USB '+String(label).replace(/^U/,'');const index=typeof source==='number'?source:NaN;add(root+'/preamp/rtntrim','USB trim · dB',18+(channel?index:index*2));}
    else if(channel){const source=need(root+'/config/insrc');if(typeof source!=='number'||source<0||source>15){state.source='Geen analoge ingang';throw Error('Aan dit kanaal is geen analoge ingang toegewezen.');}const physical=source+1;state.source='Analoge ingang '+physical;add(`/headamp/${String(physical).padStart(2,'0')}/gain`,'Analoge gain · dB',physical-1,physical);}
    else if(channelId==='auxin'){state.source='Analoge line-ingangen 17 / 18';add('/headamp/17/gain','Line gain links · dB',16,17);add('/headamp/18/gain','Line gain rechts · dB',17,18);}
    else{state.source='Interne FX-return';throw Error('Deze FX-return heeft geen analoge preamp. Het returnniveau regel je met de kanaalfader.');}
    state.sourceKey=JSON.stringify(Object.entries(dependencies).sort(([a],[b])=>a.localeCompare(b)));
  }catch(e){state.controls=[];state.reason=(e as Error).message;}
  return state;
}
export function gainValue(channelId:string,s:MixerSnapshot){const c=inputState(channelId,s)?.controls;return c?.length===1?c[0].value:NaN;}
export function gainRequest(channelId:string,path:string,sourceKey:string,db:number,s:MixerSnapshot){const input=inputState(channelId,s),control=input?.controls.find(c=>c.path===path);if(!input||!control||!sourceKey||input.sourceKey!==sourceKey)throw Error('Inputbron of stereolink is gewijzigd. Controleer de actuele gain opnieuw.');if(!Number.isFinite(db)||db<control.min||db>control.max)throw Error(`Gain: kies ${control.min} tot ${control.max} dB.`);return{input,control,wire:encodeValue(path,db)};}
