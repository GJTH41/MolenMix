import fs from 'node:fs/promises';import path from 'node:path';import type {SceneFiles} from '../src/core/band-scenes.ts';import {sceneId} from '../src/domain/band-scenes.ts';
export class DesktopScenes implements SceneFiles {
  private directory:string;constructor(directory:string){this.directory=directory;}
  private filename(id:string){if(id!=='session'&&!sceneId(id))throw new Error('Ongeldig scene-ID');return path.join(this.directory,id+'.json');}
  async read(id:string){const f=this.filename(id);try{if((await fs.stat(f)).size>2*1024*1024)throw new Error('Bandscene groter dan 2 MB');return await fs.readFile(f,'utf8');}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return null;throw e;}}
  async list(){await fs.mkdir(this.directory,{recursive:true});const out=[];for(const f of await fs.readdir(this.directory)){const id=f.slice(0,-5);if(f.endsWith('.json')&&sceneId(id))out.push({id,bytes:(await fs.stat(this.filename(id))).size});}return out;}
  async write(id:string,text:string){const f=this.filename(id),bytes=Buffer.byteLength(text);if(bytes>2*1024*1024)throw new Error('Bandscene groter dan 2 MB');await fs.mkdir(this.directory,{recursive:true});const all=await this.list();if(all.reduce((n,e)=>n+(e.id===id?0:e.bytes),0)+bytes>128*1024*1024)throw new Error('Bandscenes bereiken 128 MB. Exporteer of verwijder eerst een scene; er wordt niets automatisch gewist.');const tmp=f+'.tmp',h=await fs.open(tmp,'w');try{await h.writeFile(text);await h.sync();}finally{await h.close();}await fs.rename(tmp,f);}
  async remove(id:string){await fs.unlink(this.filename(id));}
}
