#!/usr/bin/env node
/* One-command project card content management. Node.js built-ins only. */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DATA = 'content/projects.json';
const GENERATED = 'src/components/Projects/projectData.generated.js';
const MEDIA = 'src/images/projects_images/slideshow_images';
const KEYS = new Set(['title','subtitle','description','mainMedia','backupMedia','githubLink','liveDemoLink','technologies','mediaPositionX','mediaPositionY','mediaBackgroundColor']);
const IMAGE = /\.(webp|png|jpe?g|gif)$/i;
const FILENAME = /^[A-Za-z0-9][A-Za-z0-9_.-]*\.(webp|png|jpe?g|gif|mp4)$/i;

function fail(message) { throw new Error(message); }
function readJSON(filename) { return JSON.parse(fs.readFileSync(filename, 'utf8')); }
function validString(value, min=1, max=240) {
  return typeof value === 'string' && value === value.trim() && value.length >= min && value.length <= max;
}
function checkURL(value) {
  if (value === '') return true;
  if (typeof value !== 'string') return false;
  try { const u=new URL(value); return u.protocol==='https:' && !!u.hostname && !u.username && !u.password; }
  catch { return false; }
}
function validate(projects, root=ROOT, staged=new Map()) {
  if (!Array.isArray(projects) || !projects.length) fail('Project data must be a nonempty array.');
  const titles=new Set();
  const warnings=[];
  projects.forEach((p,i)=>{
    const label='Project '+(i+1)+(p?.title?' ('+p.title+')':'');
    if (!p || Array.isArray(p) || typeof p !== 'object') fail(label+' must be an object.');
    for (const k of Object.keys(p)) if (!KEYS.has(k)) fail(label+': unknown key '+k);
    for (const k of ['title','subtitle']) if (!validString(p[k],1,80)) fail(label+': invalid '+k);
    if (!validString(p.description,1,240)) fail(label+': description must be 1–240 characters.');
    if (p.description.length>120) warnings.push(p.title+': '+p.description.length+' characters; check narrow card layout.');
    const title=p.title.toLocaleLowerCase('en-US');
    if (titles.has(title)) fail(label+': duplicate title.');
    titles.add(title);
    for (const field of ['githubLink','liveDemoLink']) if (!checkURL(p[field])) fail(label+': '+field+' must be https:// or empty.');
    if (!Array.isArray(p.technologies) || !p.technologies.length || p.technologies.length>8 || !p.technologies.every(t=>validString(t,1,35))) fail(label+': list 1–8 technology names.');
    if (new Set(p.technologies).size !== p.technologies.length) fail(label+': duplicate technology names.');
    if (!validString(p.mainMedia,1,160) || !FILENAME.test(p.mainMedia)) fail(label+': mainMedia must be a safe local image or MP4 filename.');
    if (p.backupMedia && (!validString(p.backupMedia,1,160) || !FILENAME.test(p.backupMedia) || !IMAGE.test(p.backupMedia))) fail(label+': backupMedia must be a safe local image filename.');
    if (p.backupMedia && !/\.webp$/i.test(p.mainMedia)) fail(label+': backups are supported only alongside a WebP main image.');
    if ('backupMedia' in p && typeof p.backupMedia !== 'string') fail(label+': backupMedia must be a string if present.');
    for (const name of [p.mainMedia,p.backupMedia].filter(Boolean)) {
      const file=staged.get(name)||path.join(root,MEDIA,name);
      if (!fs.existsSync(file) || !fs.statSync(file).isFile() || !fs.statSync(file).size) fail(label+': media file missing or empty: '+name+' (supply --asset PATH or copy it into '+MEDIA+').');
      const type=path.extname(name).toLowerCase();
      const header=Buffer.alloc(12); const fd=fs.openSync(file,'r');
      try { fs.readSync(fd,header,0,header.length,0); } finally { fs.closeSync(fd); }
      const good=type==='.webp'?header.toString('ascii',0,4)==='RIFF'&&header.toString('ascii',8,12)==='WEBP'
        :type==='.png'?header.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
        :type==='.jpg'||type==='.jpeg'?header[0]===255&&header[1]===216
        :type==='.gif'?header.toString('ascii',0,3)==='GIF'
        :type==='.mp4'?header.toString('ascii',4,8)==='ftyp':false;
      if(!good){
        // Existing SEA PAC fallback was already blank in the repository. Preserve
        // its source exactly; any new or replacement media must pass validation.
        if(name==='spe.png' && name===p.backupMedia && !staged.has(name) && /^\s*$/.test(fs.readFileSync(file,'utf8')))warnings.push(label+': existing spe.png fallback is blank; replace with a real PNG if supporting browsers without WebP.');
        else fail(label+': media extension does not match file header: '+name);
      }
    }
    for (const k of ['mediaPositionX','mediaPositionY','mediaBackgroundColor']) if (k in p && !validString(p[k],1,80)) fail(label+': invalid '+k);
  });
  return warnings;
}

function render(projects) {
  const assets = [...new Set(projects.flatMap(p=>[p.mainMedia,p.backupMedia].filter(Boolean)))];
  const ids=new Map(assets.map((f,i)=>[f,'asset'+i]));
  const imports=assets.map(f=>'import '+ids.get(f)+' from '+JSON.stringify('../../images/projects_images/slideshow_images/'+f)+';');
  const objects=projects.map(p=>'    {\n'+Object.entries(p).map(([k,v])=>'        '+k+': '+((k==='mainMedia'||k==='backupMedia')&&v?ids.get(v):JSON.stringify(v))+',').join('\n')+'\n    }');
  return '// Generated from content/projects.json. Do not edit this file by hand.\n'+imports.join('\n')+'\n\nconst projectData = [\n'+objects.join(',\n')+',\n];\n\nexport default projectData;\n';
}
function change(projects, action, title, data, index=0) {
  if (!data || Array.isArray(data) || typeof data!=='object') fail('Input must be a JSON object.');
  const copy=projects.map(p=>({...p}));
  if(action==='add'){
    if(!Number.isInteger(index)||index<0||index>copy.length)fail('Insertion index must be 0–'+copy.length);
    copy.splice(index,0,data);
  }else if(action==='update'){
    const found=copy.findIndex(p=>p.title.toLocaleLowerCase('en-US')===title.toLocaleLowerCase('en-US'));
    if(found===-1)fail('Project not found: '+title);
    copy[found]={...copy[found],...data};
  }else fail('Unknown action '+action);
  return copy;
}
function stageAssets(sources,root,projects) {
  const referenced=new Set(projects.flatMap(p=>[p.mainMedia,p.backupMedia].filter(Boolean)));
  const staged=new Map();
  for(const source of sources){
    const absolute=path.resolve(source);
    if(!fs.existsSync(absolute)||!fs.statSync(absolute).isFile())fail('Asset does not exist: '+source);
    const name=path.basename(absolute);
    if(!FILENAME.test(name)||!referenced.has(name))fail('Asset must have a referenced safe filename: '+name);
    if(staged.has(name))fail('Duplicate staged filename: '+name);
    const destination=path.join(root,MEDIA,name);
    if(fs.existsSync(destination)&&!fs.readFileSync(destination).equals(fs.readFileSync(absolute)))fail('Asset already exists with different content: '+name+'; choose a unique filename.');
    staged.set(name,absolute);
  }
  return staged;
}
function atomicWrite(file,content) {
  const temp=file+'.tmp-'+process.pid;
  try {fs.writeFileSync(temp,content,{flag:'wx'});fs.renameSync(temp,file);}
  finally {if(fs.existsSync(temp))fs.unlinkSync(temp);}
}
function writeChanges(projects,root,staged) {
  const dataFile=path.join(root,DATA), genFile=path.join(root,GENERATED);
  const oldData=fs.readFileSync(dataFile), oldGen=fs.existsSync(genFile)?fs.readFileSync(genFile):null;
  const copied=[];
  try{
    for(const [name,source] of staged){
      const dest=path.join(root,MEDIA,name);
      if(!fs.existsSync(dest)){fs.copyFileSync(source,dest,fs.constants.COPYFILE_EXCL);copied.push(dest);}
    }
    atomicWrite(dataFile,JSON.stringify(projects,null,2)+'\n');
    atomicWrite(genFile,render(projects));
  }catch(error){
    atomicWrite(dataFile,oldData);
    if(oldGen)atomicWrite(genFile,oldGen);else if(fs.existsSync(genFile))fs.unlinkSync(genFile);
    for(const file of copied)fs.unlinkSync(file);
    throw error;
  }
}
function execute(argv,root=ROOT) {
  const action=argv[0]||'help';
  const projects=readJSON(path.join(root,DATA));
  if(action==='list'){
    validate(projects,root);console.log(projects.map((p,i)=>i+'  '+p.title+' — '+p.subtitle+' ['+p.mainMedia+']').join('\n'));return;
  }
  if(action==='check'||action==='sync'){
    if(argv.length!==1)fail(action+' takes no arguments.');
    const warnings=validate(projects,root);
    warnings.forEach(w=>console.warn('Note: '+w));
    const output=render(projects), filename=path.join(root,GENERATED);
    if (action==='check'&&(!fs.existsSync(filename)||fs.readFileSync(filename,'utf8')!==output))fail('Generated project data is stale. Run npm run projects -- sync.');
    if (action==='sync')atomicWrite(filename,output);
    console.log(projects.length+' project cards validated.');return;
  }
  if(action==='help'){
    console.log('npm run projects -- list | check | sync\n  add PROJECT.json [--at INDEX] [--asset FILE] [--dry-run]\n  update "Project title" PATCH.json [--asset FILE] [--dry-run]');return;
  }
  if(action!=='add'&&action!=='update')fail('Unknown command; use help.');
  const args=argv.slice(1);
  const title=action==='update'?args.shift():'';
  const filename=args.shift(); if(!filename||filename.startsWith('--')||(action==='update'&&!title))fail('Supply project input JSON.');
  let index=0,dry=false;const sources=[];
  while(args.length){
    const arg=args.shift();
    if(arg==='--dry-run')dry=true;
    else if(arg==='--asset'){const file=args.shift();if(!file)fail('--asset requires a path');sources.push(file);}
    else if(arg==='--at'&&action==='add'){const raw=args.shift();if(!/^\d+$/.test(raw||''))fail('--at needs a nonnegative integer');index=Number(raw);}
    else fail('Unknown argument '+arg);
  }
  const input=readJSON(path.resolve(filename));
  const next=change(projects,action,title,input,index);
  const staged=stageAssets(sources,root,next);
  const warnings=validate(next,root,staged);
  warnings.forEach(w=>console.warn('Note: '+w));
  console.log((dry?'Preview: ':'')+action+' '+(input.title||title)+'; '+next.length+' total cards.');
  if(dry){console.log(JSON.stringify(input,null,2));return;}
  writeChanges(next,root,staged);
  console.log('Updated project content and generated imports. Run npm test and npm run build before deploying.');
}
if(require.main===module){try {execute(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={validate,render,change,stageAssets,execute,DATA,GENERATED,MEDIA};
