import chat from './scripts/chat.mjs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react(),chat],base:'./',build:{outDir:'dist',emptyOutDir:true}});
