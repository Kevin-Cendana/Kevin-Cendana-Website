const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {test}=require('node:test');
const {validate,render,change,execute,DATA,GENERATED,MEDIA}=require('./projects.cjs');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,DATA),'utf8'));
test('all 15 existing entries and real assets validate; generation is reproducible',()=>{
  const warnings=validate(data,root);assert.equal(data.length,15);assert.equal(render(data),fs.readFileSync(path.join(root,GENERATED),'utf8'));
  assert.ok(warnings.some(w=>w.includes('existing spe.png fallback is blank')));
});
test('duplicate titles, unsafe or missing filenames, invalid links and unsupported backup combinations are rejected',()=>{
  assert.throws(()=>validate([...data,{...data[0],title:data[0].title.toUpperCase()}],root),/duplicate title/);
  assert.throws(()=>validate([{...data[0],mainMedia:'../secret.webp'}],root),/safe local/);
  assert.throws(()=>validate([{...data[0],mainMedia:'missing.webp'}],root),/missing or empty/);
  assert.throws(()=>validate([{...data[0],liveDemoLink:'javascript:alert(1)'}],root),/https/);
  assert.throws(()=>validate([{...data[0],mainMedia:'lyric_link.mp4'}],root),/backups/);
});
test('adding, ordering and updating preserve every unaffected project',()=>{
  const project={...data[0],title:'Example',backupMedia:''};
  const added=change(data,'add','',project,2);assert.equal(added.length,16);assert.equal(added[2].title,'Example');assert.deepEqual(added.slice(3),data.slice(2));
  const updated=change(data,'update','mesoworks',{description:'Shorter example.'});
  assert.equal(updated[2].description,'Shorter example.');assert.deepEqual(updated.filter((_,i)=>i!==2),data.filter((_,i)=>i!==2));
  assert.throws(()=>change(data,'update','Missing',{}),/not found/);
});
test('CLI dry run writes nothing; actual add imports staged asset, update syncs safely, check rejects drift',()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-projects-'));
  try{
    for(const dir of ['content',MEDIA,path.dirname(GENERATED)])fs.mkdirSync(path.join(tmp,dir),{recursive:true});
    for(const name of new Set(data.flatMap(p=>[p.mainMedia,p.backupMedia].filter(Boolean))))fs.copyFileSync(path.join(root,MEDIA,name),path.join(tmp,MEDIA,name));
    fs.writeFileSync(path.join(tmp,DATA),JSON.stringify(data,null,2)+'\n');fs.writeFileSync(path.join(tmp,GENERATED),render(data));
    const project={title:'Demo',subtitle:'Website',description:'Demo website.',mainMedia:'test-demo.webp',githubLink:'',liveDemoLink:'https://example.com',technologies:['HTML']};
    const input=path.join(tmp,'input.json'),asset=path.join(tmp,'test-demo.webp');
    fs.writeFileSync(input,JSON.stringify(project));fs.copyFileSync(path.join(root,MEDIA,'mesoworks.webp'),asset);
    const before=fs.readFileSync(path.join(tmp,DATA),'utf8');
    execute(['add',input,'--asset',asset,'--dry-run'],tmp);
    assert.equal(fs.readFileSync(path.join(tmp,DATA),'utf8'),before);assert.equal(fs.existsSync(path.join(tmp,MEDIA,project.mainMedia)),false);
    execute(['add',input,'--asset',asset],tmp);
    assert.equal(JSON.parse(fs.readFileSync(path.join(tmp,DATA),'utf8'))[0].title,'Demo');
    assert.ok(fs.existsSync(path.join(tmp,MEDIA,project.mainMedia)));
    fs.writeFileSync(input,JSON.stringify({description:'Shorter.'}));
    execute(['update','Demo',input],tmp);
    execute(['check'],tmp);
    assert.equal(JSON.parse(fs.readFileSync(path.join(tmp,DATA),'utf8'))[0].description,'Shorter.');
    fs.appendFileSync(path.join(tmp,GENERATED),'// unwanted');
    assert.throws(()=>execute(['check'],tmp),/stale/);
    execute(['sync'],tmp);execute(['check'],tmp);
  }finally{fs.rmSync(tmp,{recursive:true,force:true});}
});
