import {Buffer} from 'buffer';
// Read requests are allowlisted. The numeric meter channel is a bounded read selector.
// Parameter setters use the separately validated encoder below.
import {NODE_PATHS,SPECS,validWire} from '../domain/protocol.ts';
import {nameError} from '../domain/presentation.ts';
export type ReadAction = {kind:'info'}|{kind:'subscribe'}|{kind:'meters';bank:1|2|5}|{kind:'channel-meters';channel:number}|{kind:'node';path:string}|{kind:'query';path:string};
export const READ_PATHS=new Set<string>();
const sourceRoots=[...Array.from({length:16},(_,i)=>`/ch/${String(i+1).padStart(2,'0')}`),'/rtn/aux',...Array.from({length:4},(_,i)=>`/rtn/${i+1}`)];
export const channelRoot=(id:string):string|null=>/^ch([1-9]|1[0-6])$/.test(id)?'/ch/'+id.slice(2).padStart(2,'0'):id==='auxin'?'/rtn/aux':/^fx[1-4]$/.test(id)?'/rtn/'+id.slice(2):/^bus[1-6]$/.test(id)?'/bus/'+id.slice(3):/^dca[1-4]$/.test(id)?'/dca/'+id.slice(3):id==='main'?'/lr':null;
for(const root of [...sourceRoots,...Array.from({length:6},(_,i)=>`/bus/${i+1}`),'/lr']){
  for(const leaf of ['config/name','config/color','mix/fader','mix/on','mix/pan','eq/on','dyn/on','dyn/thr','dyn/ratio','dyn/knee','gate/on'])READ_PATHS.add(root+'/'+leaf);
  for(let band=1;band<=(root.startsWith('/bus')||root==='/lr'?6:4);band++)for(const leaf of ['type','f','g','q'])READ_PATHS.add(`${root}/eq/${band}/${leaf}`);
}
for(const root of sourceRoots)for(let i=1;i<=10;i++)for(const leaf of ['level','on','type','pan'])READ_PATHS.add(`${root}/mix/${String(i).padStart(2,'0')}/${leaf}`);
for(let i=1;i<=4;i++){for(const leaf of ['config/name','config/color','fader','on'])READ_PATHS.add(`/dca/${i}/${leaf}`);READ_PATHS.add(`/fx/${i}/type`);}
for(const pair of ['1-2','3-4','5-6'])READ_PATHS.add('/config/buslink/'+pair);
for(const path of SPECS.keys())READ_PATHS.add(path);
for(const path of NODE_PATHS)READ_PATHS.add(path);
const NODES=new Set(NODE_PATHS);
function oscString(value:string):Buffer{const b=Buffer.from(value+'\0','utf8'),out=Buffer.alloc(Math.ceil(b.length/4)*4);b.copy(out);return out;}
export function encodeRead(action:ReadAction):Buffer{
  if(action.kind==='info')return oscString('/xinfo');
  if(action.kind==='subscribe')return oscString('/xremote');
  if(action.kind==='meters'&&[1,2,5].includes(action.bank))return Buffer.concat([oscString('/meters'),oscString(',s'),oscString('/meters/'+action.bank)]);
  if(action.kind==='channel-meters'&&Number.isInteger(action.channel)&&action.channel>=0&&action.channel<16){const channel=Buffer.alloc(4);channel.writeInt32BE(action.channel);return Buffer.concat([oscString('/meters'),oscString(',si'),oscString('/meters/0'),channel]);}
  if(action.kind==='node'&&NODES.has(action.path))return Buffer.concat([oscString('/node'),oscString(',s'),oscString(action.path.slice(1))]);
  if(action.kind==='query'&&READ_PATHS.has(action.path))return oscString(action.path);
  throw new Error('Opdracht geblokkeerd: uitsluitend bekende leesopdrachten toegestaan.');
}
export type OscMessage={path:string;args:(string|number|Buffer)[];types?:string};
export function decodeOsc(packet:Buffer,allowInactiveFx=false):OscMessage{
  if(packet.length<4||packet.length>16384||packet.length%4)throw new Error('Ongeldige OSC-lengte');
  let offset=0;
  const str=()=>{const end=packet.indexOf(0,offset);if(end<offset||end-offset>2048)throw new Error('Ongeldige OSC-string');const value=packet.toString('utf8',offset,end);const next=Math.ceil((end+1)/4)*4;if(next>packet.length||packet.subarray(end,next).some(n=>n!==0))throw new Error('Ongeldige padding');offset=next;return value;};
  const path=str();if(path!=='node'&&!/^\/[A-Za-z0-9/_.-]{1,160}$/.test(path))throw new Error('Ongeldig OSC-adres');
  if(offset===packet.length)return{path,args:[]};const types=str();if(!/^,[ifsb]{0,128}$/.test(types))throw new Error('Niet ondersteund OSC-type');
  const args:(string|number|Buffer)[]=[];
  for(const type of types.slice(1)){if(type==='s'){args.push(str());continue;}if(offset+4>packet.length)throw new Error('Afgebroken OSC');
    if(type==='b'){const size=packet.readInt32BE(offset);offset+=4;if(size<0||size>8192||offset+Math.ceil(size/4)*4>packet.length)throw new Error('Ongeldige blob');args.push(packet.subarray(offset,offset+size));offset+=Math.ceil(size/4)*4;}
    else{const n=type==='i'?packet.readInt32BE(offset):packet.readFloatBE(offset);if(!Number.isFinite(n)&&!(allowInactiveFx&&Number.isNaN(n)&&/^\/fx\/[1-4]\/par(?:\/\d{2})?$/.test(path)))throw new Error('Ongeldig getal');args.push(n);offset+=4;}}
  if(offset!==packet.length)throw new Error('Onverwachte OSC-data');return args.length>1||/^\/fx\/[1-4]\/par(?:\/\d{2})?$/.test(path)?{path,args,types:types.slice(1)}:{path,args};
}
export function decodeMeters(blob:Buffer,expected:number):number[]{if(blob.length!==4+2*expected||blob.readInt32LE(0)!==expected)throw new Error('Onbekend XR18-meterformaat');return Array.from({length:expected},(_,i)=>blob.readInt16LE(4+2*i)/256);}
export function encodeWrite(path:string,value:string|number,fxType?:'i'|'f'):Buffer{if(typeof value==='string'&&/\/config\/name$/.test(path)){const error=nameError(value);if(error)throw new Error(error);}if(!validWire(path,value))throw new Error('Schrijfopdracht buiten toegestane parameters/bereik');const spec=SPECS.get(path)!;if(spec.kind==='ReadOnlyC')throw new Error('Alleen uitleesbare mixerparameter');if(spec.kind==='FxRaw'&&(!fxType||fxType==='f'&&(Number(value)<0||Number(value)>1)||fxType==='i'&&!Number.isInteger(value)))throw new Error('Ontbrekend/ongeldig FX-parametertype');const type=spec.kind==='FxRaw'?fxType!:typeof value==='string'?'s':['OnOffC','EnumC','IntC','BitmaskC'].includes(spec.kind)?'i':'f';let data:Buffer;if(type==='s')data=oscString(String(value));else{data=Buffer.alloc(4);if(type==='i')data.writeInt32BE(Number(value));else data.writeFloatBE(Number(value));}return Buffer.concat([oscString(path),oscString(','+type),data]);}
