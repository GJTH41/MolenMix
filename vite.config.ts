import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
export default defineConfig({plugins:[react()],resolve:{alias:[{find:/^buffer$/,replacement:fileURLToPath(new URL('./node_modules/buffer/index.js',import.meta.url))}]},base:'./',server:{host:'127.0.0.1',port:5173,strictPort:true},build:{outDir:'dist',sourcemap:true}});
