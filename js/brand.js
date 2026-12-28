// SIEM onboarding kit. Company name, logos and colors. Everything is read from the brand/ folder.
// To rebrand, change brand/brand.json and the logo files. No code change is needed.
const BRAND={company:'',legalName:'',kitName:'SIEM onboarding kit',colors:{primary:'#00417A',secondary:'#4B4B4B'},logos:{},documents:{font:'Calibri',coverPages:[]}},MARK={};
/* ---------- color math ---------- */
const hex=c=>{c=String(c||'').trim();if(/^#[0-9a-f]{3}$/i.test(c))c='#'+[...c.slice(1)].map(x=>x+x).join('');return/^#[0-9a-f]{6}$/i.test(c)?c.toUpperCase():null};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{const x=rgb(a),y=rgb(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('').toUpperCase()};
const lum=c=>{const[r,g,b]=rgb(c).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},contrast=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
// Moves a color toward black or white until text in it is readable on the given background.
const readable=(c,bg,to)=>{for(let t=0;t<=1;t+=.04){const m=mix(c,to,t);if(contrast(m,bg)>=4.6)return m}return to};
function palette(){const p=hex(BRAND.colors.primary)||'#00417A',s=hex(BRAND.colors.secondary)||'#4B4B4B',dark=mix('#0B0D12',p,.1);
 const ac=readable(p,'#FFFFFF','#000000');
 return{p,s,accent:ac,text2:readable(s,'#FFFFFF','#000000'),on:contrast('#FFFFFF',p)>=4.5?'#FFFFFF':'#111111',tint:mix('#FFFFFF',p,.06),tint2:mix('#FFFFFF',p,.12),line:mix('#FFFFFF',ac,.24),dark,dsoft:mix('#0B0D12',p,.24),dline:mix('#2A2E3A',p,.3),daccent:readable(p,mix('#0B0D12',p,.24),'#FFFFFF')}}
const bare=c=>c.slice(1);
/* ---------- loading ---------- */
const MARKS=['onColor','wide','tall','icon'];
async function markFrom(blob){const u=await toDataUrl(blob),i=await imgOf(u);return{u,w:i.naturalWidth||600,h:i.naturalHeight||200}}
async function loadBrand(){try{const r=await fetch('brand/brand.json');if(r.ok){const b=await r.json();for(const k of['company','legalName','kitName'])if(b[k])BRAND[k]=String(b[k]);for(const k of['colors','logos','documents'])Object.assign(BRAND[k],b[k]||{})}}catch(e){}
 applyColors();
 await Promise.all(MARKS.map(async k=>{const f=BRAND.logos[k];if(!f||!/^[\w.-]+$/.test(f))return;try{const r=await fetch('brand/'+f);if(r.ok&&/^image\//.test(r.headers.get('content-type')||''))MARK[k]=await markFrom(await r.blob())}catch(e){}}));applyBrand()}
/* ---------- page ---------- */
function applyColors(){const c=palette(),R=document.documentElement.style,set=(k,v)=>R.setProperty(k,v),ld=(a,b)=>`light-dark(${a},${b})`;
 set('--bg',ld('#FFFFFF',c.dark));set('--soft',ld(c.tint,c.dsoft));set('--line',ld(c.line,c.dline));set('--blue',ld(c.accent,c.daccent));set('--mut',ld(c.text2,'#AEB4C0'));set('--band',c.p);set('--on',c.on)}
const markImg=(k,h,alt='')=>MARK[k]?`<img src="${E(MARK[k].u)}" alt="${E(alt)}" width="${Math.round(MARK[k].w*h/MARK[k].h)}" height="${h}">`:'';
function applyBrand(){applyColors();document.title=BRAND.company?`${BRAND.kitName} | ${BRAND.company}`:BRAND.kitName;$('kit-name').textContent=BRAND.kitName;$('kit-co').textContent=BRAND.company;$('kit-co').hidden=!BRAND.company;
 $('kit-mark').innerHTML=markImg('onColor',104);$('foot-mark').innerHTML=markImg('tall',132,BRAND.company);$('foot-co').textContent=BRAND.legalName||BRAND.company;
 if(MARK.icon){let l=document.querySelector('link[rel=icon]');if(!l){l=document.createElement('link');l.rel='icon';document.head.append(l)}l.href=MARK.icon.u}}
const brandKey=()=>hash(JSON.stringify([BRAND,MARKS.map(k=>MARK[k]?.u||'')]));
/* ---------- pictures for Word ---------- */
const PICS=new Map();
async function markPng(k,max=900){const m=MARK[k];if(!m)return null;if(PICS.has(m.u))return PICS.get(m.u);const s=Math.min(1,max/Math.max(m.w,m.h)),c=document.createElement('canvas');c.width=Math.round(m.w*s);c.height=Math.round(m.h*s);c.getContext('2d').drawImage(await imgOf(m.u),0,0,c.width,c.height);const b=await new Promise(ok=>c.toBlob(ok,'image/png')),p={buf:await b.arrayBuffer(),blob:b,w:c.width,h:c.height};PICS.set(m.u,p);return p}
/* ---------- branding panel: try a brand here, then download the files for the brand/ folder ---------- */
function brandPanel(){const say2=t=>$('br-msg').textContent=t,show=()=>{$('br-co').value=BRAND.company;$('br-legal').value=BRAND.legalName;$('br-p').value=hex(BRAND.colors.primary).toLowerCase();$('br-s').value=hex(BRAND.colors.secondary).toLowerCase();$('br-ph').value=hex(BRAND.colors.primary);$('br-sh').value=hex(BRAND.colors.secondary)};
 const redo=()=>{applyBrand();docs()};
 $('b-brand').onclick=()=>{const b=$('brand');b.hidden=!b.hidden;$('b-brand').setAttribute('aria-expanded',!b.hidden);if(!b.hidden){show();b.scrollIntoView({block:'nearest'})}};
 $('br-co').onchange=e=>{BRAND.company=e.target.value.trim();redo()};$('br-legal').onchange=e=>{BRAND.legalName=e.target.value.trim();redo()};
 for(const[k,a,b]of[['primary','br-p','br-ph'],['secondary','br-s','br-sh']]){const put=v=>{const c=hex(v[0]=='#'?v:'#'+v);if(!c){say2('Enter a color as six characters, such as #00417A.');return}BRAND.colors[k]=c;say2('');show();redo()};$(a).oninput=e=>put(e.target.value);$(b).onchange=e=>put(e.target.value.trim())}
 for(const k of['onColor','wide','tall'])$('br-'+k).onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>8e6){say2('Choose a logo under 8 MB.');return}try{const m=await markFrom(f),s=Math.min(1,1600/Math.max(m.w,m.h)),c=document.createElement('canvas');c.width=Math.round(m.w*s);c.height=Math.round(m.h*s);c.getContext('2d').drawImage(await imgOf(m.u),0,0,c.width,c.height);MARK[k]={u:c.toDataURL('image/png'),w:c.width,h:c.height};if(k=='onColor')MARK.icon=await drawIcon();say2('Logo updated in this preview.');redo()}catch(x){say2('That file could not be used. Choose a PNG or SVG.')}};
 $('br-get').onclick=async e=>{e.target.disabled=true;try{await load('lib/jszip.min.js');const z=new JSZip,d=z.folder('brand'),names={onColor:'logo-on-color.png',wide:'logo-wide.png',tall:'logo-tall.png',icon:'icon.png'};MARK.icon=await drawIcon()||MARK.icon;const logos={};for(const k of MARKS)if(MARK[k]){const m=MARK[k],c=document.createElement('canvas');c.width=m.w;c.height=m.h;c.getContext('2d').drawImage(await imgOf(m.u),0,0,m.w,m.h);d.file(names[k],c.toDataURL('image/png').split(',')[1],{base64:true});logos[k]=names[k]}
  if(MARK.wide){const m=MARK.wide,k=1200/m.w,h=m.h*k,c=document.createElement('canvas'),g=c.getContext('2d');c.width=1360;c.height=Math.round(h+120);g.fillStyle='#fff';g.beginPath();g.roundRect(0,0,c.width,c.height,28);g.fill();g.drawImage(await imgOf(m.u),80,60,1200,h);d.file('logo-readme.png',c.toDataURL('image/png').split(',')[1],{base64:true})}
  d.file('brand.json',JSON.stringify({company:BRAND.company,legalName:BRAND.legalName,kitName:BRAND.kitName,colors:BRAND.colors,logos,documents:BRAND.documents},null,2)+'\n');await offer({filename:'brand.zip',data:await z.generateAsync({type:'blob'})});say2('Downloaded. Unzip it, then upload the brand folder to your GitHub repository.')}catch(x){say2(x?.code=='declined'?'Download cancelled.':'Could not download: '+(x?.message||'try again.'))}e.target.disabled=false}}
// Browser tab icon: the on-color logo on a rounded square in the main color.
async function drawIcon(){const m=MARK.onColor;if(!m)return null;const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=256;g.fillStyle=palette().p;g.beginPath();g.roundRect(0,0,256,256,44);g.fill();const s=Math.min(180/m.w,188/m.h);g.drawImage(await imgOf(m.u),128-m.w*s/2,128-m.h*s/2,m.w*s,m.h*s);return{u:c.toDataURL('image/png'),w:256,h:256}}
