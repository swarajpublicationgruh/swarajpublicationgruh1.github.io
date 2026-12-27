// src/ मधून वेबसाइटच्या फाइल्स तयार करते: npm run build
const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8');
fs.writeFileSync(__dirname+'/app.js',r('app.js').replace('/*ART*/',()=>r('art.js')).replace('/*FX*/',()=>r('fx.js')));
fs.copyFileSync(__dirname+'/src/style.css',__dirname+'/style.css');
require('esbuild').buildSync({entryPoints:[__dirname+'/src/store.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:__dirname+'/store.js'});
