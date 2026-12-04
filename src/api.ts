import {defaultPreferences,normalizePreferences} from './domain/model.ts';
import type {AppApi,MixerSnapshot} from './domain/types.ts';
import {Capacitor} from '@capacitor/core';
declare global {interface Window{molenmix?:AppApi}}
// Browser preview is intentionally offline. Only the isolated desktop process can use UDP.
const preview:AppApi={
  async setInputGain(){throw new Error('Gainbediening vereist een mixerverbinding in MolenMix.');},
  async exportBand(){return null;},async importBand(){return null;},
  async bandStatus(){return{id:null,name:'Geen bandscene',logo:'',dirty:false,state:'none'};},onBandStatus(){return()=>{};},async listBands(){return[];},async createBand(){throw new Error('Bandscenes vereisen een mixerverbinding in MolenMix.');},async editBand(){},async saveBand(){throw new Error('Geen mixerverbinding');},async updateBandWorkspace(){},async adoptBand(){throw new Error('Geen mixerverbinding');},async previewBand(){throw new Error('Geen mixerverbinding');},async applyBand(){throw new Error('Geen mixerverbinding');},async cancelBandLoad(){},async deleteBand(){},
  async setStereoLink(){throw new Error('Geen mixerverbinding.');},
  async armLive(){throw new Error('Livebediening vereist de Windows-app.');},async disarmLive(){},async writeChanges(){throw new Error('Geen mixerverbinding.');},async listLibrary(){return[];},async savePreset(){throw new Error('Presets vereisen de Windows-app en een mixerverbinding.');},async previewPreset(){throw new Error('Geen mixerverbinding.');},async applyPreset(){throw new Error('Geen mixerverbinding.');},async exportLibraryItem(){return null;},async importLibraryItem(){return null;},async deleteLibraryItem(){},
  async loadPreferences(){try{const raw=localStorage.getItem('molenmix-v1');return{preferences:raw?normalizePreferences(JSON.parse(raw)):defaultPreferences(),recovered:false};}catch{return{preferences:defaultPreferences(),recovered:true,warning:'Browserinstellingen konden niet worden geladen.'};}},
  async savePreferences(p){localStorage.setItem('molenmix-v1',JSON.stringify(normalizePreferences(p)));},
  async exportPreferences(){const p=await this.loadPreferences();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p.preferences,null,2)],{type:'application/json'}));a.download='MolenMix-instellingen.json';a.click();URL.revokeObjectURL(a.href);return{path:a.download};},
  async importPreferences(){throw new Error('Importeren is beschikbaar in de Windows-app.');},async listInterfaces(){return[];},async discover(){throw new Error('Netwerkzoeken is beschikbaar in de Windows-app.');},async connect(){throw new Error('Verbinding is beschikbaar in de Windows-app.');},async disconnect(){},async inspectChannel(){},async openWifiSettings(){throw new Error('Open de Windows-app om de wifi-instellingen te openen.');},onMixerSnapshot(){return()=>{};}
};
export const api=window.molenmix||preview;
export const mobile=Capacitor.getPlatform()==='android';
export const desktop=!!window.molenmix&&!mobile;
export const native=!!window.molenmix;
export const emptySnapshot: MixerSnapshot={status:'disconnected',device:null,values:{},channelMeters:[],outputMeters:[],lastSeen:null,received:0,sent:0,errors:[],readOnly:true};
