import fs from 'node:fs/promises';
import path from 'node:path';
import {defaultPreferences,normalizePreferences} from '../src/domain/model.ts';
import type {Preferences} from '../src/domain/types.ts';
export class PreferenceStore {
  private saving:Promise<void>=Promise.resolve();
  readonly directory:string;
  constructor(directory:string){this.directory=directory;}
  get filename(){return path.join(this.directory,'preferences-v1.json');}
  async load(){await fs.mkdir(this.directory,{recursive:true});for(const [index,file] of [this.filename,this.filename+'.bak'].entries()){try{const stat=await fs.stat(file);if(stat.size>131072)throw new Error('Bestand te groot');const preferences=normalizePreferences(JSON.parse(await fs.readFile(file,'utf8')));return{preferences,recovered:index===1,warning:index===1?'Instellingen uit reservekopie hersteld; het oorspronkelijke bestand is behouden.':undefined};}catch(e){if(index===0&&(e as NodeJS.ErrnoException).code==='ENOENT')return{preferences:defaultPreferences(),recovered:false};}}
    return{preferences:defaultPreferences(),recovered:true,warning:'Het instellingenbestand kon niet worden gelezen. Het oorspronkelijke bestand is behouden; exporteer je nieuwe instellingen voor je afsluit.'};}
  save(raw:unknown):Promise<void>{const preferences=normalizePreferences(raw),text=JSON.stringify(preferences,null,2);if(Buffer.byteLength(text)>131072)throw new Error('Instellingen zijn te groot.');const job=this.saving.catch(()=>{}).then(async()=>{await fs.mkdir(this.directory,{recursive:true});const temp=this.filename+'.tmp';const handle=await fs.open(temp,'w');try{await handle.writeFile(text,'utf8');await handle.sync();}finally{await handle.close();}
      // Keep the last known VALID file. Corrupt originals are never overwritten silently.
      try{const old=await fs.readFile(this.filename,'utf8');normalizePreferences(JSON.parse(old));await fs.copyFile(this.filename,this.filename+'.bak');}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT'){try{await fs.rename(this.filename,this.filename+'.invalid-'+Date.now());}catch{}}}
      await fs.rename(temp,this.filename);});this.saving=job;return job;}
  async flush(){await this.saving;}
}
