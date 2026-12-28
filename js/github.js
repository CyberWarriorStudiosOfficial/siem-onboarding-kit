// SIEM onboarding kit. Saves each project to a folder in a PRIVATE GitHub repository.
// The access token is held in memory only. It is never stored, logged or written to a file.
const GH_DEFAULTS={owner:'cyberwarriorstudiosofficial',repo:'siem-client-deliverables'};
const GH=(()=>{
 let token='',repo=null,base=null,busy=false,savedSow=null;
 const API='https://api.github.com',KEY='siem-kit-github',tell=(t,link)=>{const m=$('gh-msg');m.textContent=t;if(link){const a=document.createElement('a');a.href=link;a.textContent='Open the folder on GitHub';a.target='_blank';a.rel='noopener';m.append(' ',a)}};
 const seg=s=>s.split('/').map(encodeURIComponent).join('/');
 class ApiError extends Error{constructor(s,m){super(m);this.status=s}}
 async function call(path,method='GET',body){let r;try{r=await fetch(API+path,{method,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})}catch(e){throw new ApiError(0,'GitHub could not be reached. Check the connection.')}
  if(r.ok)return r.status==204?null:r.json();
  const j=await r.json().catch(()=>({})),wait=r.headers.get('retry-after');
  throw new ApiError(r.status,r.status==401?'GitHub did not accept the token. It may be wrong or expired.':r.status==429||(r.status==403&&/rate limit/i.test(j.message||''))?`GitHub is limiting requests. Try again in ${wait?wait+' seconds':'a few minutes'}.`:r.status==403?'The token is not allowed to do this. It needs read and write access to Contents on this repository.':r.status==404?'The repository was not found, or the token cannot see it.':`GitHub answered with an error (${r.status}). ${j.message||''}`)}
 const R=()=>`/repos/${encodeURIComponent(repo.owner.login)}/${encodeURIComponent(repo.name)}`;
 const slugify=(t,f)=>{const s=String(t||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);return s||f+'-'+hash(String(t||f))};
 const dir=()=>`clients/${slugify(S.client,'client')}/${slugify(S.project,'project')}`;
 const b64=blob=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=()=>no(Error('A file could not be read.'));f.readAsDataURL(blob)});
 const unb64=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));
 // Refuses anything that could expose client documents.
 async function check(owner,name){const r=await call(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`);
  if(r.private!==true)throw Error('This repository is public. Client documents are only saved to a private repository.');
  if(r.has_pages)throw Error('This repository publishes a website, so its files could become public. Use a separate private repository.');
  if(r.archived)throw Error('This repository is archived and cannot be changed.');
  if(r.permissions&&!r.permissions.push)throw Error('Your account can read this repository but not write to it.');return r}
 async function head(){const b=repo.default_branch,get=()=>call(`${R()}/git/ref/heads/${seg(b)}`);let ref;try{ref=await get()}catch(e){if(e.status!=409&&e.status!=404)throw e;await call(`${R()}/contents/README.md`,'PUT',{message:'Start client deliverables repository',content:btoa('# Client deliverables\n\nPrivate. Each client has a folder under `clients/`.\n')});ref=await get()}
  const c=await call(`${R()}/git/commits/${ref.object.sha}`),t=await call(`${R()}/git/trees/${c.tree.sha}?recursive=1`);return{b,sha:ref.object.sha,tree:c.tree.sha,files:new Map(t.tree.filter(x=>x.type=='blob').map(x=>[x.path,x.sha])),cut:t.truncated}}
 const readJson=async sha=>JSON.parse(unb64((await call(`${R()}/git/blobs/${sha}`)).content));
 async function save(force){if(!repo||busy)return;if(!S.client.trim()){tell('Enter the client name first, because it names the folder.');return}
  busy=true;ui();try{tell('Checking the repository…');repo=await check(repo.owner.login,repo.name);await load(DX);await loadLogo(S.vendor);const h=await head(),d=dir(),pj=d+'/project.json',there=h.files.get(pj);
   if(there&&there!==base&&!force){tell('This client folder already has a saved project that is not the one open here.');$('gh-conflict').hidden=false;return}
   const old=there?(await readJson(there)).files||{}:{},files={},tree=[],todo=[];
   D.forEach((x,i)=>{const n=fname(x,i),k=hash(sig(x)+status(x)+S.project+brandKey());files[n]=k;if(old[n]!==k||!h.files.has(d+'/'+n))todo.push([n,()=>word(x)])});
   if(sowFile&&savedSow!==sowFile){todo.push(['00 SOW original.docx',async()=>sowFile.blob])}
   if(old['00 SOW original.docx']||sowFile)files['00 SOW original.docx']=1;
   let done=0;const up=async blob=>(await call(`${R()}/git/blobs`,'POST',{content:await b64(blob),encoding:'base64'})).sha,put=(p,sha)=>tree.push({path:d+'/'+p,mode:'100644',type:'blob',sha}),q=[...todo];
   await Promise.all(Array.from({length:3},async()=>{while(q.length){const[n,f]=q.shift();put(n,await up(await f()));tell(`Saving ${++done} of ${todo.length} documents…`)}}));
   {const n='Architecture diagram.png',k=archSig();files[n]=k;if(old[n]!==k||!h.files.has(d+'/'+n))put(n,await up((await archPng()).blob))}
   put('Log source tracker.csv',await up(new Blob([trackerCsv()])));
   const mine=await up(new Blob([JSON.stringify({format:1,savedAt:new Date().toISOString(),state:S,files},null,1)]));put('project.json',mine);
   if(!h.cut)for(const n of Object.keys(old))if(!files[n]&&h.files.has(d+'/'+n))tree.push({path:d+'/'+n,mode:'100644',type:'blob',sha:null});
   const t=await call(`${R()}/git/trees`,'POST',{base_tree:h.tree,tree}),c=await call(`${R()}/git/commits`,'POST',{message:`${S.client}: update ${V[S.vendor].short} onboarding documents`,tree:t.sha,parents:[h.sha]});
   try{await call(`${R()}/git/refs/heads/${seg(h.b)}`,'PATCH',{sha:c.sha,force:false})}catch(e){if(e.status==422||e.status==409)throw Error('The repository changed while saving, or its branch is protected. Nothing was saved. Try again.');throw e}
   base=mine;savedSow=sowFile;$('gh-conflict').hidden=true;tell(`Saved. ${plural(todo.length,'document')} updated in ${d}.`,`https://github.com/${seg(repo.owner.login)}/${seg(repo.name)}/tree/${seg(h.b)}/${d}`);list(new Map([...h.files,[pj,mine]]))
  }catch(e){tell('Not saved. '+e.message)}finally{busy=false;ui()}}
 function list(files){const p=[...files].filter(([k])=>/^clients\/[^/]+\/[^/]+\/project\.json$/.test(k)).sort();$('gh-open').innerHTML='<option value="">Open a saved client…</option>'+p.map(([k,s])=>`<option value="${E(s)}">${E(k.split('/').slice(1,3).join(' / '))}</option>`).join('')}
 async function open(sha){if(!sha||busy)return;busy=true;ui();try{const j=await readJson(sha);if(j.format!==1||!Array.isArray(j.state?.rows)||!V[j.state.vendor])throw Error('That project file is not in the expected format.');keep=JSON.stringify(S);S=j.state;S.rows.forEach((r,i)=>{if(!/^[\w-]+$/.test(r.id))r.id='o'+i});S.ok??={};undo=[];sowFile=null;savedSow=null;base=sha;cur='review';all();$('gh-conflict').hidden=true;tell('Opened '+S.client+'.')}catch(e){tell('Could not open the project. '+e.message)}finally{busy=false;ui()}}
 async function connect(){const o=$('gh-owner').value.trim(),n=$('gh-repo').value.trim();token=$('gh-token').value.trim();$('gh-token').value='';if(!o||!n||!token){tell('Enter the owner, repository and token.');token='';return}
  busy=true;ui();try{tell('Connecting…');repo=await check(o,n);try{localStorage.setItem(KEY,JSON.stringify({owner:o,repo:n}))}catch(e){}list((await head()).files);tell(`Connected to ${repo.full_name}, which is private.`+(repo.owner.type=='Organization'?'':' This is a personal account, not an organization. Access is limited to you and invited collaborators.')+(repo.visibility=='internal'?' Its visibility is internal, so everyone in the enterprise can read it.':''))}catch(e){token='';repo=null;tell('Not connected. '+e.message)}finally{busy=false;ui()}}
 function ui(){const c=!!repo;$('gh-in').hidden=c;$('gh-on').hidden=!c;for(const b of document.querySelectorAll('#gh button,#gh select'))b.disabled=busy}
 return{init(){if(window.claude?.use){$('gh-body').hidden=true;$('gh-na').hidden=false;return}
   let p={};try{p=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}$('gh-owner').value=p.owner||GH_DEFAULTS.owner;$('gh-repo').value=p.repo||GH_DEFAULTS.repo;
   $('gh-in').onsubmit=e=>{e.preventDefault();connect()};$('gh-save').onclick=()=>save();$('gh-force').onclick=()=>save(true);$('gh-load').onclick=async()=>{try{const h=await head();await open(h.files.get(dir()+'/project.json'))}catch(e){tell(e.message)}};$('gh-open').onchange=e=>{open(e.target.value);e.target.value=''};
   $('gh-off').onclick=()=>{token='';repo=null;base=null;$('gh-conflict').hidden=true;ui();tell('Disconnected. The token was cleared from this page.')};ui()},
  reset(){base=null;savedSow=null;$('gh-conflict').hidden=true},afterImport(){if(repo&&$('gh-auto').checked)save()},save,get dir(){return dir()}}})();
