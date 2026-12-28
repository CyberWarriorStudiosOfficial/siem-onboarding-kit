// SIEM onboarding kit. Shared helpers, data loading and project state.
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),fmt=s=>E(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const today=()=>{const d=new Date();return d.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})};
/* ---------- data files ---------- */
let V={},M={},DEMO=null;
const VK=['secops','xsiam','splunk','sentinel'],pick=(x,v)=>x==null||typeof x=='string'||Array.isArray(x)?x:x[v]??x.default;
const fill=x=>JSON.parse(JSON.stringify(x).replace(/\{\{(collector|port|siem)\}\}/g,(_,k)=>JSON.stringify(String(k=='collector'?S.collector||'COLLECTOR-ADDRESS':k=='port'?fill.port:V[S.vendor].short)).slice(1,-1)));
const spread=x=>x&&Object.fromEntries(VK.map(v=>[v,pick(x,v)]));
// SC4S and Sentinel forwarders listen on 514. The other collectors use one port for each source.
const adapt=s=>({n:s.name,cat:s.category,re:new RegExp(s.match,'gi'),team:s.team,kind:s.kind,how:spread(s.method),proto:s.proto,ds:s.label,perm:spread(s.perm),siem:s.siem,vp:s.vp,os:s.os,path:s.path,filter:s.filter,confirmed:s.confirmed||[],verify:s.verify,undo:s.undo,role:s.role,once:s.once,impact:s.impact,
 get port(){return S.vendor=='sentinel'||S.vendor=='splunk'&&!edge()?514:s.port},natfrom:s.natfrom,onsite:s.onsite,get cred(){return pick(s.cred,S.vendor)},get signin(){return s.signin&&fill(pick(s.signin,S.vendor))},steps(){fill.port=this.port;return fill(pick(s.steps,S.vendor))}});
async function loadData(){const get=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' did not load');return r.json()},[v,s,d,g]=await Promise.all(['data/vendors.json','data/sources.json','data/demo.json','data/guidance.json'].map(get));V=v;GD=g;DEMO=d;M=Object.fromEntries(s.sources.map(x=>[x.id,adapt(x)]))}
const edge=()=>S.vendor=='splunk'&&S.deploy.startsWith('ep'),collName=()=>edge()?'Edge Processor':V[S.vendor].coll;
const KIND={native:'Direct stream',syslog:'Syslog',agent:'Agent',api:'Cloud API'};
/* ---------- state ---------- */
const fromSow=p=>{const q=p.sow,v=q.vendor||'secops';return{v:2,vendor:v,deploy:v=='splunk'&&q.f?.ep?(q.vm?.n>1?'ep2':'ep1'):q.vm?.n>1?V[v].many:V[v].one,client:q.client||'',project:q.ref||'',tenant:'',region:V[v].defs.region,collector:'',reviewer:'',sowN:q.n??'',sowG:q.gb??'',ok:{},sow:q,rows:p.rows.map((r,i)=>({id:'w'+i,ver:'',count:'',site:'',...r}))}};
const sample=()=>fromSow(JSON.parse(JSON.stringify(DEMO)));
let S,cur='review',undo=[],D=[];
const KEY='siem-kit-1';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const push=()=>{undo.push(JSON.stringify(S.rows));if(undo.length>30)undo.shift();$('b-undo').disabled=false};
const kind=r=>M[r.mod]?.kind[S.vendor],sum=a=>a.reduce((t,r)=>t+(+r.gb||0),0),plural=(n,w)=>n+' '+w+(n==1?'':'s');
const coll=()=>S.collector||'COLLECTOR-ADDRESS';
// The longest keyword match wins, so 'AWS GuardDuty' is not read as AWS CloudTrail.
const match=t=>{let b='',n=0;for(const k in M)for(const m of String(t||'').matchAll(M[k].re))if(m[0].length>n){n=m[0].length;b=k}return b};
