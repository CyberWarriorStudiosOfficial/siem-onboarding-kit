// SIEM onboarding kit. Page, import and events.
/* ---------- render ---------- */
// [[document id|label]] becomes a link to another document on this page.
const LINK=/\[\[([\w-]+)\|([^\]|]+)\]\]/g,links=h=>h.replace(LINK,(_,i,t)=>D.some(d=>d.id==i)?`<a href="#docs" data-go="${i}">${t}</a>`:t);
const bold=s=>links(fmt(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>'));
const html=b=>b.map(([k,a,r])=>k=='s'?`<ol class="steps" start="${+a}">${r.map(([t,x])=>`<li><p>${bold(t)}</p>${html(x)}</li>`).join('')}</ol>`:k=='v'?`<div class="scroll arch">${arch().svg}</div>`:k=='h2'?`<h3>${bold(a)}</h3>`:k=='h'?`<h2>${bold(a)}</h2>`:k=='p'?`<p>${bold(a)}</p>`:k=='n'?`<p class="note">${bold(a)}</p>`:k=='c'?`<pre><code>${E(a)}</code></pre>`:k=='t'?`<div class="scroll"><table><thead><tr>${a.map(x=>`<th>${E(x)}</th>`).join('')}</tr></thead><tbody>${r.map(q=>`<tr>${q.map(x=>`<td>${links(E(x))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<${k}>${a.map(x=>`<li>${bold(x)}</li>`).join('')}</${k}>`).join('');
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const dkey=d=>S.vendor+'|'+d.id,sig=d=>hash(JSON.stringify([d.t,d.b,S.client]));
const okd=d=>S.ok[dkey(d)]?.h==sig(d)?S.ok[dkey(d)]:null;
const status=d=>{const o=okd(d);return o?`Reviewed by ${o.by}, ${o.on}`:'Draft. An engineer must review this before it goes to the client.'};
const INT=new Set(['review','xswitch']);const full=d=>d.g==LSI?'Log source instructions: '+d.t:d.t;
const G=['Plan','Recommendations','Client requests',LSI,'Build guides','Acceptance'];
function docs(){D=build();if(!D.some(d=>d.id==cur))cur=D[0].id;const d=D.find(d=>d.id==cur),gs=G.filter(g=>D.some(d=>d.g==g));
 $('nav').innerHTML=gs.map(g=>`<h3>${g}</h3>`+D.filter(d=>d.g==g).map(d=>`<button data-d="${d.id}" aria-current="${d.id==cur}">${E(d.t)}<span class="t">${okd(d)?'Reviewed':''}</span></button>`).join('')).join('');
 $('pick').innerHTML=gs.map(g=>`<optgroup label="${g}">`+D.filter(d=>d.g==g).map(d=>`<option value="${d.id}"${d.id==cur?' selected':''}>${E(d.t)}</option>`).join('')+'</optgroup>').join('');
 $('paper').innerHTML=(MARK.wide?`<div class="ph">${markImg('wide',46,BRAND.company)}</div>`:'')+`<h1>${E(full(d))}</h1><p class="mut">${E(S.client)} · ${E(S.project)} · ${E(V[S.vendor].name)}</p>`+html(d.b);
 $('rev').textContent=INT.has(d.id)&&!okd(d)?'Internal document. Do not send it to the client.':status(d);$('b-logo').hidden=d.id!='arch';$('b-ok').textContent=okd(d)?'Undo review':'Mark reviewed';
 const g=gaps();$('gaps').innerHTML=g.length?`<h3>${plural(g.length,'item')} to resolve before sending</h3><ul>${g.map(x=>`<li><b>${x[0]}.</b> ${E(x[1])}</li>`).join('')}</ul>`:'<h3>No gaps found</h3>';save()}
const how=r=>M[r.mod]?M[r.mod].how?.[S.vendor]||KIND[kind(r)]:'Engineer review';
const opts=c=>{const g={};for(const k in M)(g[M[k].cat]??=[]).push(k);return Object.entries(g).map(([n,a])=>`<optgroup label="${E(n)}">${a.map(k=>`<option value="${k}"${k==c?' selected':''}>${E(M[k].n)}</option>`).join('')}</optgroup>`).join('')};
function rows(){$('rows').innerHTML=S.rows.map(r=>`<tr data-r="${r.id}">`+[['Source','name','text'],['Instruction set'],['Hosts','count','number'],['GB/day','gb','number'],['Client owner','owner','text'],['Site','site','text']].map(([l,k,t])=>`<td data-l="${l}"${t=='number'?' class="n"':''}>`+(k?`<input id="${r.id}-${k}" data-k="${k}" type="${t}" min="0" step="any" aria-label="${l}" value="${E(r[k])}">`:`<select id="${r.id}-mod" data-k="mod" aria-label="${l}"><option value="">None available</option>${opts(r.mod)}</select>`)+'</td>').join('')+`<td class="how" data-l="Collected by">${how(r)}</td><td class="x" data-l=""><button data-x aria-label="Remove ${E(r.name)}" title="Remove">✕</button></td></tr>`).join('')}
const F=['vendor','deploy','client','project','tenant','region','collector','reviewer','sowN','sowG'];
function form(){const v=V[S.vendor];if(!v.deploy[S.deploy])S.deploy=S.deploy=='ent1'?'cloud1':S.deploy=='ent2'?'cloud2':S.vendor=='splunk'&&S.sow?.f?.ep?(S.sow.vm?.n>1?'ep2':'ep1'):S.sow?.vm?.n>1?v.many:v.one;loadLogo(S.vendor).then(()=>{if(cur=='arch')docs()});$('f-deploy').innerHTML=Object.entries(v.deploy).map(([k,t])=>`<option value="${k}">${t}</option>`).join('');F.forEach(k=>$('f-'+k).value=S[k]);$('l-tenant').textContent=v.tenant;$('l-region').textContent=v.region}
const all=()=>{form();rows();finds();docs()};
/* ---------- import ---------- */
const libs={},load=u=>libs[u]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{delete libs[u];no(Error('A required library did not load. Check the connection and try again.'))};document.head.append(s)});
// Small readers for CSV and .xlsx, so no spreadsheet library is needed.
function csv(t){const sep=t.split('\n')[0].includes('\t')?'\t':',',R=[[]];let c='',q=false;t=t.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n');for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"'&&!c)q=true;else if(h==sep){R.at(-1).push(c);c=''}else if(h=='\n'){R.at(-1).push(c);c='';R.push([])}else c+=h}R.at(-1).push(c);return R.filter(r=>r.some(x=>x.trim()))}
async function xlsx(buf){await load('lib/jszip.min.js');const z=await JSZip.loadAsync(buf),X=async p=>{const f=z.file(p);return f?new DOMParser().parseFromString(await f.async('string'),'application/xml'):null},tx=n=>[...n.getElementsByTagName('t')].filter(t=>t.parentNode.localName!='rPh').map(t=>t.textContent).join(''),ss=await X('xl/sharedStrings.xml'),S1=ss?[...ss.getElementsByTagName('si')].map(tx):[];
 const wb=await X('xl/workbook.xml'),rel=await X('xl/_rels/workbook.xml.rels');if(!wb||!rel)throw Error('This is not an Excel .xlsx file. Save old .xls files as .xlsx or CSV first.');const sh=[...wb.getElementsByTagName('sheet')].find(s=>s.getAttribute('state')!='hidden'),id=sh.getAttribute('r:id'),tg=[...rel.getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')==id).getAttribute('Target').replace(/^\/?(xl\/)?/,''),d=await X('xl/'+tg);
 return[...d.getElementsByTagName('row')].map(r=>{const o=[];[...r.getElementsByTagName('c')].forEach((c,i)=>{const L=(c.getAttribute('r')||'').match(/^[A-Z]+/)?.[0],k=L?[...L].reduce((n,h)=>n*26+h.charCodeAt(0)-64,0)-1:i,v=c.getElementsByTagName('v')[0]?.textContent??'',t=c.getAttribute('t');o[k]=t=='s'?S1[+v]:t=='inlineStr'?tx(c):v});return Array.from(o,x=>x??'')}).filter(r=>r.some(x=>String(x).trim()))}
async function imp(data,file){const m=$('imp-msg');m.textContent='Reading the list…';try{const a=file&&/\.xlsx?$/i.test(file)?await xlsx(data):csv(typeof data=='string'?data:new TextDecoder().decode(data));
 const pat={name:/source|name|system|device/i,type:/type|product|vendor|technology/i,count:/host|count|qty|quantity|number/i,owner:/owner|contact|team/i,gb:/gb|volume/i,site:/site|location/i,ver:/version/i};
 const hi=a.findIndex(r=>r.filter(x=>Object.values(pat).some(p=>p.test(x))).length>1);if(hi<0)throw Error('No header row found. Include a header line with at least a source column and one other.');
 const used=new Set,ix={};for(const k of['owner','gb','ver','count','site','type','name']){const i=a[hi].findIndex((h,i)=>!used.has(i)&&pat[k].test(h));if(i>=0){ix[k]=i;used.add(i)}}
 if(ix.name==null){if(ix.type==null)throw Error('No source column found.');ix.name=ix.type}
 const get=(r,k)=>ix[k]==null?'':String(r[ix[k]]??'').trim(),num=s=>{const q=parseFloat(s.replace(/,/g,''));return isNaN(q)?'':q},t=Date.now().toString(36);
 const out=a.slice(hi+1).filter(r=>get(r,'name')).map((r,i)=>({id:'i'+t+i,name:get(r,'name'),mod:match(get(r,'type'))||match(get(r,'name')),count:num(get(r,'count')),owner:get(r,'owner'),gb:num(get(r,'gb')),site:get(r,'site'),ver:get(r,'ver')}));
 if(!out.length)throw Error('No rows found under the header.');push();S.rows=out;rows();finds();docs();const z=out.filter(r=>!r.mod).length;m.textContent=`Imported ${plural(out.length,'source')}. ${z?z+(z==1?' needs':' need')+' an engineer to choose or write instructions.':'All matched an instruction set. Check the matches.'}`}catch(e){m.textContent=e.message}}
/* ---------- SOW findings ---------- */
function finds(){const L=S.sow?findings():[];$('find').hidden=!L.length;const n=L.filter(isOpen).length;$('find-n').textContent=n?`${n} of ${L.length} still open.`:'All findings are answered.';
 $('find-list').innerHTML=L.map(x=>{const[p,w,t,todo,id]=x,a=ans(id)||{},f=FIX[id],q=S.sow;let v='';try{v=f?f.get(q):''}catch(e){}const live=f&&q&&(id!='vm'||q.vm);
 return`<article data-f="${E(id)}"${isOpen(x)?'':' class="done"'}><div><h3><span class="${p=='Must fix'?'must':''}">${p}</span> ${E(w)}</h3><p>${E(t)}</p><p class="mut">${E(todo)}</p>${a.change?`<p class="chg">Applied: ${E(a.change)}</p>`:''}</div>
 <div class="ctl">${live?`<label>${f.label}<span class="row"><input id="fx-${E(id)}" type="${f.type}" value="${E(v)}"${f.type=='number'?' min="1"':''}><button data-apply>Apply</button></span></label>`:''}<label>Status<select id="fs-${E(id)}" data-st>${['Open',...DONE].map(o=>`<option${o==(a.status||'Open')?' selected':''}>${o}</option>`).join('')}</select></label><label>Answer or agreed wording<textarea id="fn-${E(id)}" data-note rows="2" placeholder="${E(todo)}">${E(a.note)}</textarea></label></div></article>`}).join('')}
const answer=(id)=>{S.ans??={};const x=findings().find(x=>x[4]==id);return S.ans[id]??={status:'Open',note:'',f:x?x.slice(0,4):['Confirm','','','']}};
const fid=e=>e.target.closest('[data-f]')?.dataset.f;
$('find-list').addEventListener('input',e=>{if(e.target.dataset.note===undefined)return;answer(fid(e)).note=e.target.value.trim();docs()});
$('find-list').addEventListener('change',e=>{if(e.target.dataset.st===undefined)return;const id=fid(e),a=answer(id);a.status=e.target.value;if(a.status=='Open'&&a.was){Object.assign(S.sow,JSON.parse(a.was));delete a.was;delete a.change}finds();docs();$('fs-'+id)?.focus()});
$('find-list').addEventListener('click',e=>{if(!e.target.closest('[data-apply]'))return;const id=fid(e),f=FIX[id],a=answer(id),was=a.was||JSON.stringify(Object.fromEntries(f.keep.map(k=>[k,S.sow[k]??null]))),now=JSON.stringify(S.sow);
 Object.assign(S.sow,JSON.parse(was));const t=f.set(S.sow,$('fx-'+id).value.trim());if(!t){S.sow=JSON.parse(now);$('find-n').textContent='Enter a valid value first.';return}a.was=was;a.change=t;a.status='Agreed';finds();docs();$('fs-'+id)?.focus()});
/* ---------- events ---------- */
F.forEach(k=>$('f-'+k).addEventListener('input',e=>{const o=S.vendor;S[k]=e.target.type=='number'?(e.target.value===''?'':+e.target.value):e.target.value;if(k=='vendor'){const a=V[o].defs,b=V[S.vendor].defs;for(const q in a)if(S[q]==a[q])S[q]=b[q];S.deploy='';all()}else{if(k=='sowN'||k=='sowG')finds();docs()}}));
$('b-clear').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}S=sample();sowFile=null;undo=[];GH.reset();all();say('Saved entries were removed from this browser.')};
$('rows').addEventListener('focusin',e=>{if(e.target.dataset.k)e.target._b=JSON.stringify(S.rows)});
$('rows').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const tr=e.target.closest('tr'),r=S.rows.find(r=>r.id==tr.dataset.r);if(e.target._b){undo.push(e.target._b);e.target._b=null;$('b-undo').disabled=false}
 r[k]=e.target.type=='number'?(e.target.value===''?'':+e.target.value):e.target.value;tr.querySelector('.how').textContent=how(r);finds();docs()});
$('rows').addEventListener('click',e=>{if(!e.target.closest('[data-x]'))return;push();const id=e.target.closest('tr').dataset.r;S.rows=S.rows.filter(r=>r.id!=id);rows();finds();docs()});
$('b-add').onclick=()=>{push();const id='a'+Date.now().toString(36);S.rows.push({id,name:'',mod:'',count:'',owner:'',gb:'',site:'',ver:''});rows();finds();docs();$(id+'-name').focus()};
$('b-undo').onclick=()=>{if(!undo.length)return;S.rows=JSON.parse(undo.pop());$('b-undo').disabled=!undo.length;rows();finds();docs()};
$('b-sow').onclick=()=>$('sow-file').click();
$('b-reset').onclick=()=>{keep=JSON.stringify(S);S=sample();sowFile=null;GH.reset();undo=[];$('b-undo').disabled=true;cur='review';all();back('Demo SOW loaded.')};
let keep=null,sowFile=null;const back=t=>{const m=$('sow-msg');m.textContent=t+' ';const b=document.createElement('button');b.textContent='Go back';b.onclick=()=>{S=JSON.parse(keep);sowFile=null;GH.reset();all();m.textContent=''};m.append(b)};
$('sow-file').onchange=async e=>{const f=e.target.files[0],m=$('sow-msg');e.target.value='';if(!f)return;m.textContent='Reading the SOW…';try{await load('lib/jszip.min.js');const z=await JSZip.loadAsync(await f.arrayBuffer()),x=z.file('word/document.xml');if(!x)throw Error('This is not a Word .docx file.');const p=parseSow(await x.async('string'));if(!p.rows.length)throw Error('No log source table found. The SOW needs a table with Log Source and GB/Day columns.');keep=JSON.stringify(S);const rv=S.reviewer;S=fromSow(p);S.reviewer=rv;sowFile={name:f.name,blob:f};GH.reset();undo=[];$('b-undo').disabled=true;cur='review';all();back(`${plural(p.rows.length,'log source')} read. Check every value against the SOW.`);GH.afterImport()}catch(q){m.textContent=q.message}};
$('b-imp').onclick=()=>$('paste').classList.toggle('on');
$('imp-file').onchange=async e=>{const f=e.target.files[0];if(f)await imp(await f.arrayBuffer(),f.name);e.target.value=''};
$('b-paste').onclick=()=>imp($('imp-text').value);
$('nav').onclick=e=>{const b=e.target.closest('[data-d]');if(b){from=null;$('b-back').hidden=true;cur=b.dataset.d;docs();$('docs').scrollIntoView()}};$('pick').onchange=e=>{from=null;$('b-back').hidden=true;cur=e.target.value;docs()};
let from=null;const go=i=>{cur=i;docs();$('b-back').hidden=!from;if(from)$('b-back').textContent='Back to '+(D.find(d=>d.id==from)?.t||'previous document');$('docs').scrollIntoView()};
$('paper').onclick=e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();from=cur;go(a.dataset.go)};
$('b-back').onclick=()=>{const i=from;from=null;go(i)};
$('b-logo').onclick=()=>$('logo-file').click();
$('logo-file').onchange=async e=>{const f=e.target.files[0],k=S.vendor;e.target.value='';if(!f)return;if(f.size>5e5){say('Choose a logo under 500 KB.');return}try{const u=await toDataUrl(f),i=await imgOf(u);LOGO[k]={u,w:i.naturalWidth||300,h:i.naturalHeight||100};try{localStorage.setItem(logoKey(k),u)}catch(x){}say('Logo added to the diagram.');docs()}catch(x){say('That file could not be used as a logo. Choose a PNG or SVG.')}};
$('b-ok').onclick=()=>{const d=D.find(d=>d.id==cur);if(okd(d))delete S.ok[dkey(d)];else{if(!S.reviewer.trim()){say('Enter the reviewing engineer at the top first.');$('f-reviewer').focus();return}S.ok[dkey(d)]={h:sig(d),by:S.reviewer.trim(),on:today()}}say('');docs()};
$('b-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('paper').innerText);say('Copied.')}catch(e){say('Copy was blocked. Select the text and copy it.')}};
$('b-one').onclick=e=>run(e.target,async()=>{const d=D.find(d=>d.id==cur);await offer({filename:(INT.has(d.id)?'INTERNAL ':'')+clean(full(d))+(okd(d)?'':' DRAFT')+'.docx',data:await one(d)})});
$('b-all').onclick=e=>run(e.target,async()=>offer({filename:clean(S.client+' '+V[S.vendor].short+' onboarding kit')+'.zip',data:await zip()}));
if(window.claude?.use)window.claude.use('downloads').then(d=>{if(d){dl=d;$('b-one').hidden=$('b-all').hidden=false}}).catch(()=>{});else $('b-one').hidden=$('b-all').hidden=false;
const start=x=>{let s=x?.S;if(!s)try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}const old=s&&s.v!=2&&s.client=='Example Client Co.'&&s.project=='SIEM-2027-001';S=s?.rows&&!old?s:sample();if(x?.cur)cur=x.cur;all()};
window.claude?.hot?.snapshot?.(()=>({S,cur}));

Promise.all([loadData(),loadBrand()]).then(()=>{brandPanel();$('f-vendor').innerHTML=Object.entries(V).map(([k,v])=>`<option value="${k}">${E(v.name)}</option>`).join('');GH.init();const h=window.claude?.hot;h?.ready?h.ready(start):start(h?.data)}).catch(e=>{$('sow-msg').textContent='The data files did not load ('+e.message+'). Open this page from a web address, not from a file on your computer.'});
