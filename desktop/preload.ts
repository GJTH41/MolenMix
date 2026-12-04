import {contextBridge,ipcRenderer} from 'electron';
import type {AppApi} from '../src/domain/types.ts';
const api:AppApi={
  setInputGain:(channelId,path,sourceKey,db)=>ipcRenderer.invoke('input:gain',channelId,path,sourceKey,db),
  exportBand:id=>ipcRenderer.invoke('band:export',id),importBand:()=>ipcRenderer.invoke('band:import'),
  bandStatus:()=>ipcRenderer.invoke('band:status'),
  onBandStatus:fn=>{const listener=(_event:unknown,s:any)=>fn(s);ipcRenderer.on('band:status',listener);return()=>ipcRenderer.removeListener('band:status',listener);},
  listBands:()=>ipcRenderer.invoke('band:list'),createBand:(name,logo,w)=>ipcRenderer.invoke('band:create',name,logo,w),editBand:(id,name,logo)=>ipcRenderer.invoke('band:edit',id,name,logo),saveBand:()=>ipcRenderer.invoke('band:save'),updateBandWorkspace:w=>ipcRenderer.invoke('band:workspace',w),adoptBand:(id,w)=>ipcRenderer.invoke('band:adopt',id,w),previewBand:(id,v,p)=>ipcRenderer.invoke('band:preview',id,v,p),applyBand:(token,c)=>ipcRenderer.invoke('band:apply',token,c),cancelBandLoad:()=>ipcRenderer.invoke('band:cancel'),deleteBand:id=>ipcRenderer.invoke('band:delete',id),
  setStereoLink:(kind,odd,enabled)=>ipcRenderer.invoke('stereo:set',kind,odd,enabled),
  armLive:confirmed=>ipcRenderer.invoke('live:arm',confirmed),
  disarmLive:()=>ipcRenderer.invoke('live:disarm'),
  writeChanges:changes=>ipcRenderer.invoke('live:write',changes),
  listLibrary:()=>ipcRenderer.invoke('library:list'),
  savePreset:(name,scope,source,withSceneText)=>ipcRenderer.invoke('library:save',name,scope,source,withSceneText),
  previewPreset:(id,target,includeProtected)=>ipcRenderer.invoke('library:preview',id,target,includeProtected),
  applyPreset:(token,confirmation)=>ipcRenderer.invoke('library:apply',token,confirmation),
  exportLibraryItem:id=>ipcRenderer.invoke('library:export',id),
  importLibraryItem:()=>ipcRenderer.invoke('library:import'),
  deleteLibraryItem:id=>ipcRenderer.invoke('library:delete',id),
  loadPreferences:()=>ipcRenderer.invoke('prefs:load'),
  savePreferences:p=>ipcRenderer.invoke('prefs:save',p),
  exportPreferences:()=>ipcRenderer.invoke('prefs:export'),
  importPreferences:()=>ipcRenderer.invoke('prefs:import'),
  listInterfaces:()=>ipcRenderer.invoke('network:interfaces'),
  discover:bind=>ipcRenderer.invoke('network:discover',bind),
  connect:options=>ipcRenderer.invoke('network:connect',options),
  disconnect:()=>ipcRenderer.invoke('network:disconnect'),
  inspectChannel:id=>ipcRenderer.invoke('network:inspect',id),
  openWifiSettings:()=>ipcRenderer.invoke('network:wifi-settings'),
  onMixerSnapshot:callback=>{const listener=(_event:unknown,snapshot:Parameters<Parameters<AppApi['onMixerSnapshot']>[0]>[0])=>callback(snapshot);ipcRenderer.on('mixer:snapshot',listener);return()=>ipcRenderer.removeListener('mixer:snapshot',listener);}
};
contextBridge.exposeInMainWorld('molenmix',api);
