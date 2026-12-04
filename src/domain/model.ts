import type {AuxProfile, Channel, ChannelKind, Group, Preferences, Target, View} from './types.ts';

export const COLORS=['#19e2b2','#bd77ff','#ffd12b','#349fff','#ff528c','#ffe225','#85ef35','#ff9745','#b8cbd9'];
const inputNames=['Bas','Zang','Gitaar','Zang 2','Ukulele','Percussie','Keys L','Keys R','Kick','Snare','OH L','OH R','Playback L','Playback R','USB L','USB R'];
const inputColors=[0,1,2,1,2,3,0,0,3,3,3,3,0,0,0,0];
export function createSimulator():Channel[]{
  const make=(id:string,kind:ChannelKind,number:string,name:string,color:string):Channel=>({id,kind,number,name,color,fader:-9,pan:0,muted:false,solo:false,gain:18,eq:[90,450,2200,8500].map((frequency,i)=>({frequency,gain:i===1?-2:i===2?1:0,q:1})),eqOn:true,compOn:kind==='input',threshold:-22,ratio:3,knee:6,gateOn:false,sends:[-18,-16,-20,-18,-12,-12],sendMutes:Array(6).fill(false),fxSends:[-18,-21,-24,-26],meter:-24,gainReduction:0,known:true});
  const channels=inputNames.map((name,i)=>({...make('ch'+(i+1),'input',String(i+1),name,COLORS[inputColors[i]]),fader:[-5,-3,-6,-9,-12,-10,-7,-7][i%8],pan:i===6?-65:i===7?65:0}));
  channels.push(make('auxin','auxin','17/18','Lijn 17/18',COLORS[0]));
  ['Hall Reverb','Plate Reverb','Stereo Delay','Stereo Chorus'].forEach((name,i)=>channels.push({...make('fx'+(i+1),'fx','FX '+(i+1),name,COLORS[1]),fader:-18}));
  for(let i=1;i<=6;i++)channels.push({...make('bus'+i,'bus','AUX '+i,'Aux '+i,COLORS[[3,2,4,6,1,0][i-1]]),fader:-6,eq:[50,160,500,1600,5000,12000].map(frequency=>({frequency,gain:0,q:1})),compOn:false});
  ['Band','Zang','Ritme','Effecten'].forEach((name,i)=>channels.push({...make('dca'+(i+1),'dca','DCA '+(i+1),name,COLORS[4]),fader:0,eq:[],compOn:false,meter:null}));
  channels.push({...make('main','main','MASTER','Main LR',COLORS[8]),fader:-4,eq:[50,160,500,1600,5000,12000].map(frequency=>({frequency,gain:0,q:1})),compOn:false});
  return channels;
}
export const CHANNEL_IDS=createSimulator().map(c=>c.id);
const idSet=new Set(CHANNEL_IDS);
export const BUILTIN_VIEWS:readonly View[]=[
  {id:'total',name:'Totaal',members:[...Array.from({length:16},(_,i)=>'ch'+(i+1)),'auxin']},
  {id:'inputs1',name:'1–8',members:Array.from({length:8},(_,i)=>'ch'+(i+1))},
  {id:'inputs2',name:'9–16',members:Array.from({length:8},(_,i)=>'ch'+(i+9))},
  {id:'returns',name:'Aux / FX',members:['auxin','fx1','fx2','fx3','fx4']},
  {id:'buses',name:'Bussen',members:Array.from({length:6},(_,i)=>'bus'+(i+1))},
  {id:'dcas',name:'DCA',members:Array.from({length:4},(_,i)=>'dca'+(i+1))}
].map(v=>Object.freeze({...v,members:Object.freeze(v.members) as unknown as string[]}));
export const isBuiltin=(id:string)=>BUILTIN_VIEWS.some(v=>v.id===id);
export const allViews=(p:Preferences)=>[...BUILTIN_VIEWS,...p.views];
export function orderedViews(p:Preferences):View[]{const map=new Map(allViews(p).map(v=>[v.id,v]));return p.tabOrder.map(id=>map.get(id)).filter((v):v is View=>!!v);}
export function defaultPreferences():Preferences{return{
  schemaVersion:1,views:[{id:'my-band',name:'Mijn band',members:['ch3','ch2','ch1','ch5','bus1','bus2']}],
  tabOrder:['total','inputs1','inputs2','returns','buses','dcas','my-band'],
  groups:[{id:'strings',name:'Gitaar & ukulele',color:COLORS[2],members:['ch3','ch5']},{id:'vocals',name:'Zang',color:COLORS[1],members:['ch2','ch4']},{id:'rhythm',name:'Bas & ritme',color:COLORS[0],members:['ch1','ch6']}],
  auxProfiles:[{id:'monitor-default',name:'Stereo Monitoring',left:1,right:2}],activeAuxProfile:'monitor-default',
  presentation:{},recentColors:[],connectionProfiles:[{id:'network',name:'XR18 via router / LAN',mode:'ethernet',host:'',bindAddress:''},{id:'accesspoint',name:'XR18 accesspoint',mode:'ap',host:'192.168.1.1',bindAddress:''}],
  phoneStart:'ask',lastView:'inputs1',density:'comfortable',mobileProfile:'aux1',mobileAutoReconnect:true
};}
const cleanName=(v:unknown,fallback:string)=>typeof v==='string'&&v.trim()?v.trim().slice(0,48):fallback;
const validColor=(c:unknown):c is string=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const uniqueIds=(v:unknown)=>Array.isArray(v)?[...new Set(v.filter((id):id is string=>typeof id==='string'&&idSet.has(id)))]:[];
export function normalizePreferences(raw:unknown):Preferences{
  if(!raw||typeof raw!=='object')return defaultPreferences();
  const r=raw as Partial<Preferences>;if(r.schemaVersion!==1)throw new Error('Onbekende instellingenversie. Het oorspronkelijke bestand blijft behouden.');
  const d=defaultPreferences();
  const viewIds=new Set<string>();
  d.views=Array.isArray(r.views)?r.views.slice(0,40).filter(v=>v&&typeof v.id==='string'&&!isBuiltin(v.id)&&!viewIds.has(v.id)&&!!viewIds.add(v.id)).map(v=>({id:v.id.slice(0,80),name:cleanName(v.name,'Eigen overzicht'),members:uniqueIds(v.members)})).filter(v=>v.members.length):[];
  const allIds=allViews(d).map(v=>v.id);
  d.tabOrder=[...new Set([...(Array.isArray(r.tabOrder)?r.tabOrder:[]).filter(id=>allIds.includes(id)),...allIds])];
  const groupIds=new Set<string>();
  d.groups=Array.isArray(r.groups)?r.groups.slice(0,30).filter(g=>g&&typeof g.id==='string'&&!groupIds.has(g.id)&&!!groupIds.add(g.id)).map(g=>({id:g.id.slice(0,80),name:cleanName(g.name,'Regelgroep'),color:validColor(g.color)?g.color:COLORS[0],members:uniqueIds(g.members).filter(id=>!id.startsWith('dca')&&id!=='main'&&!id.startsWith('bus'))})):d.groups;
  d.auxProfiles=Array.isArray(r.auxProfiles)?r.auxProfiles.slice(0,20).filter(p=>p&&typeof p.id==='string'&&Number.isInteger(p.left)&&Number.isInteger(p.right)&&p.left>=1&&p.left<=6&&p.right>=1&&p.right<=6&&p.left!==p.right).map(p=>({id:p.id.slice(0,80),name:cleanName(p.name,'Auxmix'),left:p.left,right:p.right})):d.auxProfiles;
  if(!d.auxProfiles.length)d.auxProfiles=defaultPreferences().auxProfiles;
  // Migrate only the old built-in labels; retain user-defined labels and wiring.
  const legacyAux=d.auxProfiles.find(p=>p.id==='geert');if(legacyAux){if(!d.auxProfiles.some(p=>p.id==='monitor-default'))legacyAux.id='monitor-default';if(['Geert IEM','Geert Monitoring'].includes(legacyAux.name))legacyAux.name='Stereo Monitoring';}
  const active=r.activeAuxProfile==='geert'&&legacyAux?legacyAux.id:r.activeAuxProfile;
  d.activeAuxProfile=d.auxProfiles.some(p=>p.id===active)?active!:d.auxProfiles[0].id;
  d.presentation={};for(const [id,value] of Object.entries(r.presentation||{})){if(!idSet.has(id)||!value||typeof value!=='object')continue;d.presentation[id]={...(typeof value.name==='string'&&value.name.trim()?{name:value.name.trim().slice(0,48)}:{}),...(validColor(value.color)?{color:value.color}:{})};}
  d.recentColors=Array.isArray(r.recentColors)?[...new Set(r.recentColors.filter(validColor))].slice(0,12):[];
  d.connectionProfiles=Array.isArray(r.connectionProfiles)?r.connectionProfiles.slice(0,20).filter(p=>p&&typeof p.id==='string').map(p=>({id:p.id.slice(0,80),name:cleanName(p.name,'Verbinding'),mode:['ethernet','client','ap'].includes(p.mode)?p.mode:'ethernet',host:typeof p.host==='string'?p.host.slice(0,64):'',bindAddress:typeof p.bindAddress==='string'?p.bindAddress.slice(0,64):''})):d.connectionProfiles;
  d.auxNames={};for(let n=1;n<=6;n++){const name=r.auxNames?.[String(n)];if(typeof name==='string'&&name.trim())d.auxNames[String(n)]=name.trim().slice(0,48);}
  d.mobileProfile=r.mobileProfile==='geert'?'full-mixer':typeof r.mobileProfile==='string'&&/^(full-mixer|aux[1-6])$/.test(r.mobileProfile)?r.mobileProfile:'aux1';
  d.mobileAutoReconnect=r.mobileAutoReconnect!==false;
  d.phoneStart=r.phoneStart==='mixer'||r.phoneStart==='iem'?r.phoneStart:'ask';d.lastView=allIds.includes(r.lastView||'')?r.lastView!:'inputs1';d.density=r.density==='compact'?'compact':'comfortable';return d;
}
export function putView(p:Preferences,view:View):Preferences{if(isBuiltin(view.id))throw new Error('Een basisoverzicht is beschermd. Maak een eigen kopie.');if(!view.name.trim()||!view.members.length)throw new Error('Kies een naam en minstens één kanaal.');return normalizePreferences({...p,views:[...p.views.filter(v=>v.id!==view.id),view],tabOrder:[...p.tabOrder,view.id]});}
export function deleteView(p:Preferences,id:string):Preferences{if(isBuiltin(id))throw new Error('Een basisoverzicht kan niet worden verwijderd.');return normalizePreferences({...p,views:p.views.filter(v=>v.id!==id),tabOrder:p.tabOrder.filter(v=>v!==id),lastView:p.lastView===id?'inputs1':p.lastView});}
export function moveTab(p:Preferences,id:string,offset:number):Preferences{const ids=[...p.tabOrder],index=ids.indexOf(id),target=Math.max(0,Math.min(ids.length-1,index+offset));if(index<0)return p;ids.splice(index,1);ids.splice(target,0,id);return{...p,tabOrder:ids};}
export function reorderTab(p:Preferences,id:string,before:string):Preferences{const order=p.tabOrder.filter(x=>x!==id),index=order.indexOf(before);if(index<0)return p;order.splice(index,0,id);return{...p,tabOrder:order};}
export function activeAux(p:Preferences):AuxProfile{return p.auxProfiles.find(a=>a.id===p.activeAuxProfile)||p.auxProfiles[0];}
export function channelLabel(c:Channel,p:Preferences){return c.hardware?c.name:p.presentation[c.id]?.name||c.name;}
export function channelColor(c:Channel,p:Preferences){return c.hardware?c.color:p.presentation[c.id]?.color||c.color;}
export function levelFor(c:Channel,target:Target,aux:AuxProfile):number{if(target==='main'||['bus','dca','main'].includes(c.kind))return c.fader;if(target==='pair')return(c.sends[aux.left-1]+c.sends[aux.right-1])/2;return c.sends[Number(target.slice(3))-1];}
export function setLevel(channels:Channel[],id:string,requested:number,target:Target,aux:AuxProfile):Channel[]{return channels.map(c=>{if(c.id!==id)return c;const v=Math.max(-90,Math.min(10,requested));if(target==='main'||['bus','dca','main'].includes(c.kind))return{...c,fader:v};const sends=[...c.sends];if(target==='pair'){sends[aux.left-1]=v;sends[aux.right-1]=v;}else sends[Number(target.slice(3))-1]=v;return{...c,sends};});}
export function moveGroup(channels:Channel[],group:Group,delta:number,target:Target,aux:AuxProfile):Channel[]{const ids=new Set(group.members);let allowed=delta;channels.filter(c=>ids.has(c.id)).forEach(c=>{const values=target==='pair'?[c.sends[aux.left-1],c.sends[aux.right-1]]:[levelFor(c,target,aux)];for(const v of values)allowed=allowed>0?Math.min(allowed,10-v):Math.max(allowed,-90-v);});return[...ids].reduce((state,id)=>{const c=state.find(c=>c.id===id);return c?setLevel(state,id,levelFor(c,target,aux)+allowed,target,aux):state;},channels);}
export type MuteMemory={id:string;before:boolean[];indices:number[];main:boolean}[];
export interface GroupMute {groupId:string;target:Target;auxId:string}
export function applyGroupMutes(channels:Channel[],activations:GroupMute[],preferences:Preferences):Channel[]{
  return channels.map(c=>{let muted=c.muted;const sendMutes=[...c.sendMutes];for(const activation of activations){const group=preferences.groups.find(g=>g.id===activation.groupId);if(!group?.members.includes(c.id))continue;if(activation.target==='main')muted=true;else if(activation.target==='pair'){const aux=preferences.auxProfiles.find(p=>p.id===activation.auxId);if(aux){sendMutes[aux.left-1]=true;sendMutes[aux.right-1]=true;}}else sendMutes[Number(activation.target.slice(3))-1]=true;}return muted===c.muted&&sendMutes.every((v,i)=>v===c.sendMutes[i])?c:{...c,muted,sendMutes};});
}
export function toggleGroupMute(channels:Channel[],group:Group,target:Target,aux:AuxProfile,memory?:MuteMemory):{channels:Channel[];memory?:MuteMemory}{
  if(memory)return{channels:channels.map(c=>{const old=memory.find(m=>m.id===c.id);if(!old)return c;if(old.main)return c.muted?{...c,muted:old.before[0]}:c;const sendMutes=[...c.sendMutes];old.indices.forEach((i,j)=>{if(sendMutes[i])sendMutes[i]=old.before[j];});return{...c,sendMutes};})};
  const ids=new Set(group.members),next:MuteMemory=[];const out=channels.map(c=>{if(!ids.has(c.id))return c;if(target==='main'){next.push({id:c.id,before:[c.muted],indices:[],main:true});return{...c,muted:true};}const indices=target==='pair'?[aux.left-1,aux.right-1]:[Number(target.slice(3))-1];next.push({id:c.id,before:indices.map(i=>c.sendMutes[i]),indices,main:false});const sendMutes=[...c.sendMutes];indices.forEach(i=>sendMutes[i]=true);return{...c,sendMutes};});return{channels:out,memory:next};
}
export const db=(v:number)=>v<=-90?'−∞':(v>0?'+':'')+v.toFixed(1).replace('.',',');
export function faderToDb(v:number):number{if(v<=0)return-90;if(v<.0625)return v/.0625*30-90;if(v<.25)return(v-.0625)/.1875*30-60;if(v<.5)return(v-.25)/.25*20-30;return(v-.5)/.5*20-10;}
export function eqResponse(bands:Channel['eq'],frequency:number):number{
  let sum=0;for(const b of bands){if(![b.frequency,b.gain,b.q,frequency].every(Number.isFinite))continue;const a=10**(b.gain/40),w=2*Math.PI*b.frequency/48000,alpha=Math.sin(w)/(2*b.q),c=Math.cos(w),v=2*Math.PI*frequency/48000,sq=2*Math.sqrt(a)*alpha;
    let top=[1+alpha*a,-2*c,1-alpha*a],bottom=[1+alpha/a,-2*c,1-alpha/a];
    if(b.type===0){top=[(1+c)/2,-(1+c),(1+c)/2];bottom=[1+alpha,-2*c,1-alpha];}
    else if(b.type===5){top=[(1-c)/2,1-c,(1-c)/2];bottom=[1+alpha,-2*c,1-alpha];}
    else if(b.type===1){top=[a*((a+1)-(a-1)*c+sq),2*a*((a-1)-(a+1)*c),a*((a+1)-(a-1)*c-sq)];bottom=[(a+1)+(a-1)*c+sq,-2*((a-1)+(a+1)*c),(a+1)+(a-1)*c-sq];}
    else if(b.type===4){top=[a*((a+1)+(a-1)*c+sq),-2*a*((a-1)+(a+1)*c),a*((a+1)+(a-1)*c-sq)];bottom=[(a+1)-(a-1)*c+sq,2*((a-1)-(a+1)*c),(a+1)-(a-1)*c-sq];}
    const power=(k:number[])=>Math.hypot(k[0]+k[1]*Math.cos(v)+k[2]*Math.cos(2*v),-k[1]*Math.sin(v)-k[2]*Math.sin(2*v))**2;sum+=10*Math.log10(Math.max(1e-24,power(top))/Math.max(1e-24,power(bottom)));}return sum;
}
