import React from 'react';
import {createRoot} from 'react-dom/client';
import {Capacitor} from '@capacitor/core';
import './styles.css';
async function start(){if(Capacitor.getPlatform()==='android'){const {createAndroidApi}=await import('./mobile/api.ts');window.molenmix=await createAndroidApi();}const {default:App}=await import('./App.tsx');createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);}
start().catch(e=>{document.getElementById('root')!.textContent='MolenMix kon niet starten: '+e.message;});
