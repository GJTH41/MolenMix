import dgram from 'node:dgram';
import {SCHEMA,SPECS,decodeNode,canonicalWrite} from '../src/domain/protocol.ts';
import {decodeOsc} from '../desktop/osc.ts';
const str=(v:string)=>{const b=Buffer.from(v+'\0'),p=Buffer.alloc(Math.ceil(b.length/4)*4);b.copy(p);return p;};
const packet=(path:string,values:(string|number)[],tags?:string)=>{const types=tags||values.map(v=>typeof v==='string'?'s':'f').join('');return Buffer.concat([str(path),str(','+types),...values.map((v,i)=>{if(types[i]==='s')return str(String(v));const b=Buffer.alloc(4);if(types[i]==='i')b.writeInt32BE(Number(v));else b.writeFloatBE(Number(v));return b;})]);};
const token=(c:any)=>c.kind==='StrC'?'"Mock"':c.kind==='OnOffC'?'OFF':c.kind==='EnumC'?c.options[0]:c.kind==='BitmaskC'?'%0000':c.kind==='EqQC'?'1':c.kind==='LevelC'?'-12':c.kind==='PercentC'?'100':c.kind==='LinC'||c.kind==='LogTimeC'||c.kind==='LogFreqC'?String(c.lo):c.kind==='IntC'?'1':'0';
export async function mockXr18(host:string,port=10024){
  const nodes=Object.fromEntries(Object.entries(SCHEMA.nodes).map(([p,f])=>[p,p+' '+f.map(([,i])=>token(SCHEMA.codecs[i])).join(' ')])),values:Record<string,string|number>=Object.assign({},...Object.values(nodes).map(n=>decodeNode(n).values));
  for(let fx=1;fx<=4;fx++)for(let p=1;p<=64;p++)values[`/fx/${fx}/par/${String(p).padStart(2,'0')}`]=p<=4?.25:NaN;
  values['/config/buslink/5-6']=1;
  const socket=dgram.createSocket('udp4'),writes:{path:string;value:string|number}[]=[],peers=new Map<string,{port:number;address:string}>();
  const type=(p:string)=>typeof values[p]==='string'?'s':['EnumC','OnOffC','IntC','BitmaskC','ReadOnlyC'].includes(SPECS.get(p)?.kind||'')?'i':'f';
  const broadcast=(p:string)=>{for(const peer of peers.values())socket.send(packet(p,[values[p]],type(p)),peer.port,peer.address);};
  socket.on('message',(b,r)=>{const m=decodeOsc(b),send=(p:string,v:(string|number)[],t?:string)=>socket.send(packet(p,v,t),r.port,r.address);
    if(m.path==='/xinfo'){peers.set(r.address+':'+r.port,r);send('/xinfo',[host,'Mock XR18','XR18','1.26']);return;}
    if(m.path==='/xremote'||m.path==='/meters')return;
    if(m.path==='/node'){const p='/'+m.args[0];send('node',[nodes[p]||p+' '+Array(64).fill('0').join(' ')]);return;}
    if(!m.args.length&&(SCHEMA.nodes[m.path]||/^\/fx\/[1-4]\/par$/.test(m.path))){const f=SCHEMA.nodes[m.path],paths=f?f.map(([leaf])=>m.path+'/'+leaf):Array.from({length:64},(_,i)=>m.path+'/'+String(i+1).padStart(2,'0'));send(m.path,paths.map(p=>values[p]),paths.map(type).join(''));return;}
    if(m.args.length){const v=canonicalWrite(m.path,m.args[0] as any);values[m.path]=v;writes.push({path:m.path,value:v});broadcast(m.path);}
    else if(m.path in values)send(m.path,[values[m.path]],type(m.path));
  });
  await new Promise<void>((resolve,reject)=>{socket.once('error',reject);socket.bind(port,host,resolve);});
  return{values,writes,close:()=>socket.close(),update:(p:string,v:string|number)=>{values[p]=v;broadcast(p);}};
}
