// SIEM onboarding kit. Architecture diagram: SVG on the page, picture in Word and in the client folder.
// Vendor logos are not included. Put the official files in logos/ (see README), or use "Choose logo" on the page.
const LOGO={};
const logoKey=v=>'siem-kit-logo-'+v;
const toDataUrl=b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>no(Error('The logo could not be read.'));f.readAsDataURL(b)});
const imgOf=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('The picture could not be drawn.'));i.src=src});
async function loadLogo(v){if(LOGO[v]!==undefined)return;LOGO[v]=null;let u=null;try{u=localStorage.getItem(logoKey(v))}catch(e){}
 if(!u&&V[v].logo)try{const r=await fetch(V[v].logo);if(r.ok&&/^image\//.test(r.headers.get('content-type')||''))u=await toDataUrl(await r.blob())}catch(e){}
 if(u)try{const i=await imgOf(u);LOGO[v]={u,w:i.naturalWidth||300,h:i.naturalHeight||100}}catch(e){}}
const clip=(t,n)=>{t=String(t);return t.length>n?t.slice(0,n-1)+'\u2026':t};
// Returns the drawing and where the logo belongs, so the picture version can draw the logo separately.
function arch(withLogo=true){const R=S.rows.filter(r=>M[r.mod]),v=V[S.vendor],W=1200,LH=21,CAP=14,q=S.sow,two=/2$|^ha$|^lb$/.test(S.deploy),o=[];
 const C=palette(),INK='#16181d',MUT=C.text2,BLUE=C.accent,LINE=C.line,SOFT=C.tint,pics=[];
 const tx=(x,y,t,{s=14,w=400,c=INK,a='start'}={})=>o.push(`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="${a}">${E(t)}</text>`);
 const box=(x,y,w,h,f='#fff',st=LINE,sw=1.2)=>o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${f}" stroke="${st}" stroke-width="${sw}"/>`);
 const arrow=(x1,y1,x2,y2,t,ty=-9)=>{o.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${BLUE}" stroke-width="2.4" marker-end="url(#ah)"/>`);if(t)[].concat(t).forEach((l,i,a)=>tx((x1+x2)/2,y1+ty-(a.length-1-i)*17,l,{s:13,a:'middle',c:MUT}))};
 const names=a=>{const n=a.map(r=>clip(r.name||M[r.mod].n,32));return n.length>CAP?[...n.slice(0,CAP-1),`and ${n.length-CAP+1} more`]:n},hgt=n=>42+n*LH;
 const list=(x,y,w,t,a)=>{const n=names(a),h=hgt(n.length);box(x,y,w,h);tx(x+14,y+25,t,{w:600,s:15});n.forEach((l,i)=>tx(x+14,y+48+i*LH,l));return h};
 const sy=R.filter(r=>kind(r)=='syslog'),ag=R.filter(r=>kind(r)=='agent'),nt=R.filter(r=>kind(r)=='native'),ap=R.filter(r=>kind(r)=='api'&&!M[r.mod].onsite),op=R.filter(r=>kind(r)=='api'&&M[r.mod].onsite),TOP=70;
 // left: client network. right: cloud and SaaS, grouped by category. The shorter side is spread to match the taller one.
 const gL=[['Network and appliances',sy,'sy'],['Servers',ag,'ag'],['Direct log stream',nt,'nt'],['On-site systems',op,'op']].filter(g=>g[1].length),cats={};ap.forEach(r=>(cats[M[r.mod].cat]??=[]).push(r));const gR=Object.entries(cats);
 const need=(g,gap)=>g.reduce((h,x)=>h+hgt(names(x[1]).length)+gap,0),H1=TOP+Math.max(46+need(gL,22),46+need(gR,14),434)+4,free=H1-TOP-46;
 const place=(g,x,gap)=>{const sp=gap+(free-need(g,gap))/(g.length+1);let y=TOP+42+(sp-gap);return g.map(e=>{const h=list(x,y,250,e[0],e[1]),r=[e[2],y,h];y+=h+sp;return r})};
 const zone=(x,w,t)=>{o.push(`<rect x="${x}" y="${TOP}" width="${w}" height="${H1-TOP}" rx="10" fill="${SOFT}"/>`);tx(x+16,TOP+28,t,{w:600,s:16,c:MUT})};
 if(gL.length)zone(20,480,'Client network');if(gR.length)zone(898,282,'Cloud and SaaS');const left=place(gL,36,22),right=place(gR,914,14);
 // center: the SIEM, as a cloud service
 const cx=590,cw=220,cy=TOP,off=Math.max(0,(H1-TOP-430)/2);o.push(`<rect x="${cx}" y="${cy}" width="${cw}" height="${H1-cy}" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="3"/>`);tx(cx+cw/2,cy+28,'SIEM cloud service (SaaS)',{w:600,s:15,a:'middle',c:BLUE});
 const L=LOGO[S.vendor],lb={x:cx+16,y:cy+44+off,w:cw-32,h:96};
 if(L){const k=Math.min(lb.w/L.w,lb.h/L.h),w=L.w*k,h=L.h*k;pics.push({x:lb.x+(lb.w-w)/2,y:lb.y+(lb.h-h)/2,w,h,u:L.u})}
 else{const n=v.name.split(' '),m=Math.ceil(n.length/2),ln=n.length>2?[n.slice(0,m).join(' '),n.slice(m).join(' ')]:[v.name];ln.forEach((l,i)=>tx(cx+cw/2,lb.y+52-(ln.length-1)*15+i*32,l,{s:l.length>14?21:25,w:600,a:'middle'}))}
 let iy=cy+164+off;const wrap=(t,n)=>t.split(' ').reduce((a,w)=>{(a.at(-1)+' '+w).trim().length<=n?a[a.length-1]=(a.at(-1)+' '+w).trim():a.push(w);return a},['']);
 for(const[t,d]of[['Region',S.region||'To be confirmed'],['Normalize',v.w.model],['Detect',q?.rules?`Built-in rules plus ${q.rules} custom`:'Built-in and custom rules'],['Respond',q?.plays.length?plural(q.plays.length,'playbook'):'Playbooks'],['Retain',q?.months?plural(q.months,'month')+' searchable':q?.retT?q.retT.split(' + ')[0]:'To be confirmed']]){tx(cx+18,iy,t,{s:13,c:MUT});wrap(d,27).slice(0,2).forEach(l=>{iy+=18;tx(cx+18,iy,l,{w:500})});iy+=26}
 // collectors and flows
 for(const[k,by,bh]of left){const m=by+bh/2;if(k=='sy'){const ch=88,ty=m-ch/2;box(368,ty,118,ch,'#fff',BLUE,2);wrap(collName()+(two?' x2':''),14).forEach((l,i,a)=>tx(427,m+5-(a.length-1)*9+i*19,l,{w:600,a:'middle',s:14}));const pr=[...new Set(sy.map(r=>M[r.mod].proto))].join(', ');arrow(286,m,364,m,['Syslog',pr]);arrow(486,m,cx-5,m,['HTTPS','TCP 443'])}
  else arrow(286,m,cx-5,m,k=='ag'?`${v.agent}, TCP ${S.vendor=='splunk'?'9997':'443'}`:k=='op'?'Export through a local host, TCP 443':'Encrypted stream, vendor ports')}
 if(right.length){const m=cy+(H1-cy)/2;arrow(894,m,cx+cw+5,m,['API, storage','or push'])}
 // bottom: people and response
 const by=H1+74,bw=270,items=[['SOC analysts','Single sign-on with MFA'],['Response tools',q?.tools.length?q.tools.join(', '):'To be confirmed'],['Dashboards and reports',q?.dash?plural(q.dash,'dashboard'):'To be confirmed'],['Threat intelligence',v.w.intel.split('.')[0].split(',')[0]]];
 o.push(`<line x1="${cx+cw/2}" y1="${H1+2}" x2="${cx+cw/2}" y2="${by-26}" stroke="${BLUE}" stroke-width="2.4"/><line x1="${20+bw/2}" y1="${by-26}" x2="${20+3*(bw+26.7)+bw/2}" y2="${by-26}" stroke="${BLUE}" stroke-width="2.4"/>`);
 let bh=0;const wr=items.map(([t,d])=>[t,wrap(d,34).slice(0,4)]);bh=Math.max(...wr.map(w=>44+w[1].length*19));
 wr.forEach(([t,d],i)=>{const x=20+i*(bw+26.7);o.push(`<line x1="${x+bw/2}" y1="${by-26}" x2="${x+bw/2}" y2="${by-3}" stroke="${BLUE}" stroke-width="2.4"/>`);box(x,by,bw,bh);tx(x+14,by+25,t,{w:600,s:15});d.forEach((l,j)=>tx(x+14,by+47+j*19,l,{s:13.5}))});
 const H=by+bh+20;const head=`<text x="20" y="40" font-size="22" font-weight="600" fill="${INK}">${E(clip(S.client||'Client',50))}: ${E(v.name)} architecture</text>`;
 if(MARK.wide){const m=MARK.wide,h=Math.min(48,220*m.h/m.w),w=m.w*h/m.h;pics.push({x:W-20-w,y:10,w,h,u:m.u})}if(withLogo)pics.forEach(l=>o.push(`<image x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" href="${E(l.u)}"/>`));
 return{W,H,pics,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial, Helvetica, sans-serif" role="img" aria-label="Architecture diagram. ${E(`${R.length} log sources send data to ${v.name}, a cloud service.`)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${BLUE}"/></marker></defs><rect width="${W}" height="${H}" fill="#fff"/>${head}${o.join('')}</svg>`}}
async function archPng(){await loadLogo(S.vendor);const a=arch(false),c=document.createElement('canvas'),k=2;c.width=a.W*k;c.height=a.H*k;const g=c.getContext('2d');g.drawImage(await imgOf('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(a.svg)),0,0,c.width,c.height);
 for(const l of a.pics)g.drawImage(await imgOf(l.u),l.x*k,l.y*k,l.w*k,l.h*k);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));if(!blob)throw Error('The diagram could not be drawn.');return{blob,W:a.W,H:a.H}}
const archSig=()=>hash(arch(true).svg);
