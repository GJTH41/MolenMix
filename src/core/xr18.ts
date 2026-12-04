import {inputState} from '../domain/preamp.ts';
import {Buffer} from 'buffer';
import type {Runtime,SocketPort} from './transport.ts';
import {encodeRead,decodeOsc,decodeMeters,READ_PATHS,channelRoot,type ReadAction,type OscMessage} from './osc.ts';
import type {ConnectOptions,Device,MixerSnapshot,NetworkInterface} from '../domain/types.ts';
export const isPrivateIPv4=(host:string)=>{const n=host.split('.');if(n.length!==4||n.some(x=>!/^\d{1,3}$/.test(x)||+x>255||String(+x)!==x))return false;return +n[0]===10||(+n[0]===192&&+n[1]===168)||(+n[0]===172&&+n[1]>=16&&+n[1]<=31)||(+n[0]===169&&+n[1]===254);};
const blank=():MixerSnapshot=>({status:'disconnected',device:null,values:{},channelMeters:[],outputMeters:[],lastSeen:null,received:0,sent:0,errors:[],readOnly:true,liveArmed:false});
function identify(args:(string|number|Buffer)[],host:string):Device|null{const s=args.filter((a):a is string=>typeof a==='string');if(s.length<4)return null;const model=s[2].slice(0,32),firmware=s[3].slice(0,32),version=/^(\d+)\.(\d+)/.exec(firmware);return{host,name:s[1].slice(0,48),model,firmware,supported:model==='XR18'&&!!version&&(+version[1]>1||(+version[1]===1&&+version[2]>=11))};}
export class ReadonlyMixer {
  protected socket:SocketPort|null=null;protected queue:ReadAction[]=[];private clock:ReturnType<typeof setInterval>|null=null;private renew=0;private heartbeat=0;private connectedAt=0;private startedAt=0;private lastEmit=0;protected session=0;private lastInspect=0;
  private options:ConnectOptions|null=null;private identified=false;private retryAt=0;private retryDelay=500;private opening=false;private timeoutReported=false;private meterChannel:number|null=0;private meterSwitchAt=0;
  protected peer:{host:string;port:number}|null=null;protected backgroundBusy=false;
  protected onIdentified(){}protected onInvalidated(){}protected acceptMessage(_m:OscMessage){return false;}protected onParameter(_path:string,_value:string|number,_type?:string){}
  protected transmit(packet:Buffer){if(!this.socket||!this.peer)throw new Error('Geen mixerverbinding');const session=this.session;this.socket.send(packet,this.peer.port,this.peer.host,err=>{if(err&&session===this.session)this.recover(err.message);});this.snapshot.sent++;}
  protected sendRead(action:ReadAction){this.transmit(encodeRead(action));}
  snapshot=blank();
  private publish:(snapshot:MixerSnapshot)=>void;private testPeer?:{host:string;port:number};
  protected readonly runtime:Runtime;
  constructor(publish:(snapshot:MixerSnapshot)=>void,runtime:Runtime,testPeer?:{host:string;port:number}){this.publish=publish;this.runtime=runtime;this.testPeer=testPeer;}
  protected emit(){this.publish(structuredClone(this.snapshot));}
  protected error(message:string){this.snapshot.errors=[...this.snapshot.errors.slice(-7),message];this.emit();}
  private closeSocket(){this.session++;this.onInvalidated();try{this.socket?.close();}catch{}this.socket=null;this.peer=null;this.queue=[];this.identified=false;this.opening=false;}
  disconnect(){this.options=null;if(this.clock)clearInterval(this.clock);this.clock=null;this.closeSocket();this.snapshot=blank();this.emit();}
  private recover(message?:string){if(!this.options)return;this.closeSocket();this.snapshot.status=this.snapshot.device?'stale':'connecting';this.snapshot.lastSeen=null;this.snapshot.backup=undefined;this.snapshot.processingMeter=undefined;this.snapshot.channelMeters=[];this.snapshot.inputMeters=[];this.snapshot.outputMeters=[];this.retryAt=Date.now()+this.retryDelay;this.retryDelay=Math.min(5000,this.retryDelay*2);if(message)this.snapshot.errors=[...this.snapshot.errors.slice(-7),message];this.emit();}
  async connect(options:ConnectOptions){
    if(!options||!['ethernet','client','ap'].includes(options.mode)||typeof options.host!=='string'||!(isPrivateIPv4(options.host)||options.host===this.testPeer?.host))throw new Error('Vul een lokaal IPv4-adres in, bijvoorbeeld 192.168.1.100.');
    if(options.bindAddress&&!this.runtime.interfaces().some(i=>i.address===options.bindAddress))throw new Error('Netwerkadapter is niet beschikbaar.');
    this.disconnect();this.options={...options};this.startedAt=Date.now();this.retryDelay=500;this.timeoutReported=false;this.snapshot.status='connecting';this.emit();
    this.clock=setInterval(()=>this.tick(),50);
    await this.openSocket();
  }
  private async openSocket(){
    const options=this.options;if(!options||this.opening)return;this.opening=true;const session=this.session;const socket=this.runtime.createSocket();this.socket=socket;
    socket.on('error',err=>{if(session===this.session)this.recover(err.message);});
    socket.on('message',(buf,remote)=>{
      if(session!==this.session||remote.address!==options.host||remote.port!==(this.testPeer?.port||10024))return;
      try{const message=decodeOsc(buf,true);if(message.path==='/xinfo'){const device=identify(message.args,remote.address);if(!device)return;if(!device.supported){this.options=null;if(this.clock)clearInterval(this.clock);this.clock=null;this.closeSocket();this.snapshot.status='error';this.snapshot.device=device;this.error('Deze alpha vereist een XR18 met herkenbare firmware 1.11 of hoger.');return;}
          const first=!this.identified;this.snapshot.device=device;this.snapshot.status='connected';if(first){this.identified=true;this.retryDelay=500;this.snapshot.values={};this.snapshot.channelMeters=[];this.snapshot.outputMeters=[];this.snapshot.inputMeters=[];this.renew=0;this.enqueueInitial();this.onIdentified();}
        }else if(this.identified){if(message.path==='/meters/0'&&message.args.length===1&&Buffer.isBuffer(message.args[0])){if(this.meterChannel!==null&&Date.now()-this.meterSwitchAt>100)this.snapshot.processingMeter={id:'ch'+(this.meterChannel+1),values:decodeMeters(message.args[0],8),at:Date.now()};}else if(this.acceptMessage(message)){}else if(READ_PATHS.has(message.path)&&message.args.length===1&&(typeof message.args[0]==='number'||typeof message.args[0]==='string')){const value=message.args[0];if(typeof value==='string'||Number.isFinite(value))this.snapshot.values[message.path]=value;this.onParameter(message.path,value,message.types);}
          else if(['/meters/1','/meters/2','/meters/5'].includes(message.path)&&message.args.length===1&&Buffer.isBuffer(message.args[0])){const meters=decodeMeters(message.args[0],message.path==='/meters/1'?40:message.path==='/meters/2'?36:44);if(message.path==='/meters/1'){this.snapshot.channelMeters=meters;this.snapshot.channelMetersAt=Date.now();}else if(message.path==='/meters/2'){this.snapshot.inputMeters=meters;this.snapshot.inputMetersAt=Date.now();}else{this.snapshot.outputMeters=meters;this.snapshot.outputMetersAt=Date.now();}}else return;
        }else return;
        this.snapshot.received++;this.snapshot.lastSeen=Date.now();if(this.snapshot.device?.supported)this.snapshot.status='connected';
        if(Date.now()-this.lastEmit>100){this.lastEmit=Date.now();this.emit();}
      }catch{/* malformed, unrelated and unsolicited unsafe data is ignored */}
    });
    try{await new Promise<void>((resolve,reject)=>{const cleanup=()=>{socket.off('error',failed);socket.off('close',closed);},failed=(e:Error)=>{cleanup();reject(e);},closed=()=>failed(new Error('Verbinding gesloten'));socket.once('error',failed);socket.once('close',closed);socket.bind(0,options.bindAddress||'0.0.0.0',()=>{cleanup();resolve();});});}catch{if(session===this.session)this.recover('Netwerkadapter niet bereikbaar; opnieuw verbinden wordt geprobeerd.');return;}
    if(session!==this.session){try{socket.close();}catch{}return;}this.opening=false;this.peer={host:options.host,port:this.testPeer?.port||10024};this.connectedAt=Date.now();this.renew=0;this.heartbeat=Date.now();this.sendRead({kind:'info'});
  }
  private tick(){
    const now=Date.now();if(!this.options)return;
    if(!this.peer){if(!this.opening&&now>=this.retryAt)void this.openSocket();}
    else{
      if(this.identified&&now-(this.snapshot.lastSeen||this.connectedAt)>3000){this.recover();return;}
      if(!this.identified&&now-this.connectedAt>20000){this.recover();return;}
      // Identity heartbeat is independent of metering, including silent/idle mixers.
      if(now-this.heartbeat>=1000){this.heartbeat=now;this.sendRead({kind:'info'});}
      if(this.identified&&now-this.renew>7000){this.renew=now;this.sendRead({kind:'subscribe'});this.sendRead({kind:'meters',bank:1});this.sendRead({kind:'meters',bank:2});this.sendRead({kind:'meters',bank:5});if(this.meterChannel!==null)this.sendRead({kind:'channel-meters',channel:this.meterChannel});}
      if(this.identified&&!this.backgroundBusy){const action=this.queue.shift();if(action)this.sendRead(action);}
    }
    if(!this.snapshot.device&&now-this.startedAt>20000&&!this.timeoutReported){this.timeoutReported=true;this.snapshot.status='error';this.error('Geen XR18-antwoord. Controleer netwerkmodus, IP-adres, adapter en Windows Firewall. Automatisch opnieuw proberen blijft actief.');}
    if(now-this.lastEmit>100){this.lastEmit=now;this.emit();}
  }
  private enqueueInitial(){const config=[...READ_PATHS].filter(p=>p.startsWith('/config/buslink')||/^\/fx\/\d\/type$/.test(p));const basics=[...READ_PATHS].filter(p=>/^\/(ch\/\d{2}|rtn\/(aux|[1-4])|bus\/[1-6]|lr)\/(config\/(name|color)|mix\/(fader|on|pan))$/.test(p)||/^\/dca\/[1-4]\/(config\/(name|color)|fader|on)$/.test(p));const sends=[...READ_PATHS].filter(p=>/\/mix\/0[1-6]\/(level|on)$/.test(p));this.queue=[...config,...basics,...sends].map(path=>({kind:'query' as const,path}));}
  inspectChannel(id:string){const next=/^ch([1-9]|1[0-6])$/.test(id)?Number(id.slice(2))-1:null;if(next!==this.meterChannel){this.meterChannel=next;this.meterSwitchAt=Date.now();this.snapshot.processingMeter=undefined;if(next!==null&&this.peer&&this.snapshot.status==='connected')this.sendRead({kind:'channel-meters',channel:next});}const root=channelRoot(id);if(!root)throw new Error('Onbekend kanaal');if(Date.now()-this.lastInspect<300)return;this.lastInspect=Date.now();const gains=inputState(id,this.snapshot)?.controls.map(c=>c.path)||[];const paths=[...READ_PATHS].filter(p=>p.startsWith(root+'/')||gains.includes(p)||gains.some(g=>p===g.replace(/gain$/,'phantom')));const pending=new Set(this.queue.filter(a=>a.kind==='query').map(a=>a.path));this.queue=[...paths.filter(path=>!pending.has(path)).map(path=>({kind:'query' as const,path})),...this.queue];}
}
export async function discover(runtime:Runtime,bindAddress=''):Promise<Device[]>{
  if(bindAddress&&!runtime.interfaces().some(i=>i.address===bindAddress))throw new Error('Adapter niet beschikbaar');
  const socket=runtime.createSocket(),devices=new Map<string,Device>();
  return new Promise((resolve,reject)=>{let done=false;const finish=(error?:Error)=>{if(done)return;done=true;clearTimeout(timer);try{socket.close();}catch{}if(error)reject(error);else resolve([...devices.values()]);};const timer=setTimeout(()=>finish(),2200);
    socket.on('error',finish);socket.on('message',(packet,remote)=>{if(remote.port!==10024||!isPrivateIPv4(remote.address))return;try{const m=decodeOsc(packet);if(m.path==='/xinfo'){const d=identify(m.args,remote.address);if(d)devices.set(d.host,d);}}catch{}});
    socket.bind(0,bindAddress||'0.0.0.0',()=>{socket.setBroadcast(true);const addresses=runtime.interfaces().filter(i=>!bindAddress||i.address===bindAddress);const targets=new Set(addresses.map(i=>{const ip=i.address.split('.').map(Number),mask=i.netmask.split('.').map(Number);return ip.map((n,j)=>n|(255-mask[j])).join('.');}));if(!targets.size)targets.add('255.255.255.255');for(const target of targets)socket.send(encodeRead({kind:'info'}),10024,target);});
  });
}
