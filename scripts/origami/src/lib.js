const FL={md:["#3f5fa8","#e6c04a","#c8433d"],it:["#3f8a4e","#f3ece0","#c8433d"],es:["#c8433d","#e6c04a","#c8433d"],pt:["#3f8a4e","#c8433d","#c8433d"]};
let UID=0;
const f1=n=>+n.toFixed(2);
const hx=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const toh=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return toh(A.map((v,i)=>v+(B[i]-v)*t))};
const P=pts=>pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ell(cx,cy,rx,ry,rot,n,a0=0){const r=rot*Math.PI/180,o=[];for(let i=0;i<n;i++){const a=a0+i/n*2*Math.PI,x=rx*Math.cos(a),y=ry*Math.sin(a);o.push([cx+x*Math.cos(r)-y*Math.sin(r),cy+x*Math.sin(r)+y*Math.cos(r)])}return o}

/* géométrie commune (grille 88, celle du pixel art) */
const G={
 leg1:[[39,62],[38.6,71],[39,82]], toes:[[[39,82.4],[35,83.4]],[[39,82.4],[43.5,83.4]]],
 leg2:[[44,61],[49.5,67],[43,69.4]],
 fan:[[[29,50],[7,47]],[[29,52],[5,52.5]],[[29,54.5],[8,57.5]],[[29,56],[10,61.5]],[[29,57.5],[13,65]]],
 tail:[[[27,50],[16,52]],[[27,54],[17,57.5]]],
 body:[39,53,13.5,11,-10], wing:[35,50.6,9,5.6,-10], head:[46.5,33,15.5,14.2,0],
 prim:[[[40,52.5],[19,53.5]],[[40,55.5],[21,58.5]]],
 tuft:[[[42,21.5],[39,15]],[[45,21],[44.5,14.2]]],
 beakU:[[60.5,31],[71.5,34.8],[60.5,35]], beakL:[[60.5,35],[71.5,34.8],[70.9,36.2],[60.5,36.8]],
 eye:[51,32], cheek:[53,37.5],
 sc:{x:33.5,y:46.2,a:Math.atan2(43.6-46.2,57-33.5)*180/Math.PI,L:Math.hypot(57-33.5,43.6-46.2),r:3.8},
 pan:[[53.5,47],[56.5,56],[60.5,55.4],[58.5,47]], knot:[56.2,47.4],
 emb:[[32,49],[38,49]]
};
function leafPts(b,t,w,k=.4){const dx=t[0]-b[0],dy=t[1]-b[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,m=[b[0]+dx*k,b[1]+dy*k];return{s1:[m[0]+nx*w,m[1]+ny*w],s2:[m[0]-nx*w,m[1]-ny*w],nx,ny,l}}
function leafPath(b,t,w){const{nx,ny}=leafPts(b,t,w),m=[(b[0]+t[0])/2,(b[1]+t[1])/2];return `M${f1(b[0])},${f1(b[1])} Q${f1(m[0]+nx*w*2)},${f1(m[1]+ny*w*2)} ${f1(t[0])},${f1(t[1])} Q${f1(m[0]-nx*w*2)},${f1(m[1]-ny*w*2)} ${f1(b[0])},${f1(b[1])}Z`}
const polyline=pts=>'M'+pts.map(p=>f1(p[0])+','+f1(p[1])).join(' L');
const scarfG=(inner)=>`<g transform="translate(${G.sc.x} ${G.sc.y}) rotate(${f1(G.sc.a)})">${inner}</g>`;
const DIAM=[[0,-2],[-1,-1],[1,-1],[-2,0],[2,0],[-1,1],[1,1],[0,2]];

/* assemblage commun : chaque style fournit ses morceaux */
function assemble(R,mood,flag){
 return `${R.shadow()}${R.leg1()}<g class="up"><g class="leg2">${R.leg2()}</g><g class="fan">${R.fan()}</g>${R.tail()}${R.body()}${R.prim()}${R.wing()}${R.head()}<g class="tuft">${R.tuft()}</g>${R.beak()}${mood==='content'?R.eyeC():`<g class="blink">${R.eyeO()}</g>`}${R.cheek()}${R.scarf(flag)}<g class="pan">${R.pan(flag)}</g>${R.knot(flag)}</g>`;
}

const LT=(()=>{const v=[-.45,-.62,.64],l=Math.hypot(...v);return v.map(q=>q/l)})();
function lam(a,b,c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);if(n[2]<0)n=n.map(q=>-q);return Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2])}
function shade(c,f){return f>=1?mix(c,'#fffdf8',Math.min(1,(f-1)*1.5)):mix(c,'#2b1f30',Math.min(1,(1-f)*1.05))}
function tri(c,a,b,d,k=1){const f=(.68+.52*lam(a,b,d))*k,col=shade(c,f);return `<polygon points="${P([a,b,d])}" fill="${col}" stroke="${col}" stroke-width=".18" stroke-linejoin="round"/>`}
function blob(c,pts,A,h,seed,k=.56){const r=rng(seed),n=pts.length,O=pts.map(p=>[p[0],p[1],0]),Q=pts.map(p=>[A[0]+(p[0]-A[0])*k+(r()-.5)*1.4,A[1]+(p[1]-A[1])*k+(r()-.5)*1.4,h*.6]),T=[A[0],A[1],h];let s='',cr='';for(let i=0;i<n;i++){const j=(i+1)%n;s+=tri(c,O[i],O[j],Q[i])+tri(c,Q[i],O[j],Q[j])+tri(c,Q[i],Q[j],T);cr+=`M${f1(T[0])},${f1(T[1])} L${f1(Q[i][0])},${f1(Q[i][1])} L${f1(O[j][0])},${f1(O[j][1])} `}return s+`<path d="${cr}" fill="none" stroke="#fffdf8" stroke-opacity=".32" stroke-width=".16"/><polygon points="${P(pts)}" fill="none" stroke="${shade(c,.78)}" stroke-width=".28" stroke-linejoin="round"/>`}
function oLeaf(c,b,t,w){const{s1,s2}=leafPts(b,t,w,.38);const B=[...b,w*.9],T=[...t,0];return tri(c,B,[...s1,0],T)+tri(c,B,T,[...s2,0])}
function oStrip(c,pts,w){let s='';for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*w,ny=dx/l*w;const A=[...a,w*.7],B=[...b,w*.7],L0=[a[0]+nx,a[1]+ny,0],L1=[b[0]+nx,b[1]+ny,0],R0=[a[0]-nx,a[1]-ny,0],R1=[b[0]-nx,b[1]-ny,0];s+=tri(c,L0,A,B)+tri(c,L0,B,L1)+tri(c,R0,A,B)+tri(c,R0,B,R1)}for(let i=1;i<pts.length-1;i++){const p=pts[i];s+=`<polygon points="${P([[p[0]-w,p[1]],[p[0],p[1]-w],[p[0]+w,p[1]],[p[0],p[1]+w]])}" fill="${shade(c,.9)}"/>`}return s}
function origami(mood,flag){
 const u='o'+(UID++),C={pl:'#f6eee2',no:'#5d5772',be:'#ee8b5e',lg:'#ea8a60',ch:'#f0a39c',tu:'#b6aebf',ey:'#3a3148'};
 const fc=FL[flag].map(c=>mix(c,'#f6eee2',.12));
 const kc=flag==='gb'?fc[1]:fc[2]; // anglais : nœud rouge sur la bande rouge
 const sh=`filter="url(#${u}ds)"`;
 const R={
  shadow:()=>`<ellipse cx="40" cy="84" rx="13" ry="2" fill="#3a2418" opacity=".22" filter="url(#${u}b1)"/>`,
  leg1:()=>`<g ${sh}>${oStrip(C.lg,G.leg1,1.05)}${G.toes.map(t=>oStrip(C.lg,t,.7)).join('')}</g>`,
  leg2:()=>`<g ${sh}>${oStrip(C.lg,G.leg2,1.05)}</g>`,
  fan:()=>`<g ${sh}>${G.fan.map(([b,t])=>oLeaf(C.no,b,t,1.9)).join('')}</g>`,
  tail:()=>`<g ${sh}>${G.tail.map(([b,t])=>oLeaf(C.no,b,t,2)).join('')}</g>`,
  body:()=>{const[x,y,rx,ry,r]=G.body;return `<g ${sh}>${blob(C.pl,ell(x,y,rx,ry,r,9,.3),[x-2,y-2.5],9,7,.5)}</g>`},
  prim:()=>`<g ${sh}>${G.prim.map(([b,t])=>oLeaf(C.no,b,t,2.6)).join('')}</g>`,
  wing:()=>{const[x,y,rx,ry,r]=G.wing;return `<g ${sh}>${blob(C.pl,ell(x,y,rx,ry,r,7,.2),[x-1.5,y-1],4.5,3,.5)}${G.emb.map(([ex,ey])=>tri('#d4625a',[ex,ey-2.2,1],[ex+2.2,ey,0],[ex,ey+2.2,0])+tri('#d4625a',[ex,ey-2.2,1],[ex,ey+2.2,0],[ex-2.2,ey,0])+tri('#e8b75a',[ex,ey-.8,.5],[ex+.8,ey,0],[ex-.8,ey,0])).join('')}</g>`},
  head:()=>{const[x,y,rx,ry]=G.head;return `<g ${sh}>${blob(C.pl,ell(x,y,rx,ry,0,10,.25),[x-2.5,y-3],10,11,.5)}</g>`},
  tuft:()=>`<g ${sh}>${G.tuft.map(([b,t])=>oLeaf(C.tu,b,t,1.3)).join('')}</g>`,
  beak:()=>`<g ${sh}>${tri(C.be,[60.5,31,1],[71.5,34.8,0],[60.5,33.2,2])}${tri(C.be,[60.5,33.2,2],[71.5,34.8,0],[60.5,35,0])}${tri(C.be,[60.5,35,0],[71.5,34.8,0],[60.5,36.8,-1.5],.8)}</g>`,
  eyeC:()=>`<polyline points="48.4,33.2 50,30.8 52.4,30.6 54,33" fill="none" stroke="${C.ey}" stroke-width="1.2" stroke-linejoin="miter"/>`,
  eyeO:()=>{const o=ell(51.3,32,2.9,3.6,0,8,.4);return blob(C.ey,o,[50.6,31.2],2,5,.45)+`<polygon points="${P([[49.4,30],[51,29.6],[50,31.6]])}" fill="#fffdf8"/><polygon points="${P([[52.2,33.6],[52.9,33.4],[52.5,34.3]])}" fill="#fffdf8"/>`},
  cheek:()=>{const[x,y]=G.cheek;return tri(C.ch,[x-3.2,y,0],[x,y-1.9,0],[x,y+1.9,.8])+tri(C.ch,[x,y-1.9,0],[x+3.2,y,0],[x,y+1.9,.8],.92)},
  scarf:()=>{const{L,r}=G.sc,x0=-r,x1=L+r,n=6,w=(x1-x0)/n;let s='';for(let k=0;k<n;k++){const c=fc[Math.floor(k/2)],a=x0+k*w,b=a+w+.05;const up=k%2===0;s+=up?tri(c,[a,-r,0],[b,-r,1.5],[a,r,0],1.02)+tri(c,[b,-r,1.5],[b,r,0],[a,r,0],1.02):tri(c,[a,-r,1.5],[b,-r,0],[b,r,0],.86)+tri(c,[a,-r,1.5],[b,r,0],[a,r,0],.86)}return `<g ${sh}>`+scarfG(s)+`</g>`},
  pan:()=>`<g ${sh}>${tri(fc[0],[53.5,47,0],[58.5,47,0],[56.5,56,1.5])}${tri(fc[0],[58.5,47,0],[60.5,55.4,0],[56.5,56,1.5],.82)}</g>`,
  knot:()=>{const[x,y]=G.knot;return `<g ${sh}>${tri(kc,[x-2.3,y,0],[x,y-2,0],[x,y,1.4])}${tri(kc,[x,y-2,0],[x+2.3,y,0],[x,y,1.4])}${tri(kc,[x+2.3,y,0],[x,y+2,0],[x,y,1.4])}${tri(kc,[x,y+2,0],[x-2.3,y,0],[x,y,1.4])}</g>`}
 };
 const defs=`<defs><filter id="${u}ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx=".45" dy=".7" stdDeviation=".45" flood-color="#2a1a20" flood-opacity=".38"/></filter><filter id="${u}b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1"/></filter><filter id="${u}pp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" seed="2" result="n"/><feTurbulence type="fractalNoise" baseFrequency=".04 .9" numOctaves="2" seed="7" result="f"/><feBlend in="n" in2="f" mode="multiply" result="nf"/><feColorMatrix in="nf" type="saturate" values="0" result="g"/><feComponentTransfer in="g" result="g2"><feFuncR type="linear" slope=".22" intercept=".86"/><feFuncG type="linear" slope=".22" intercept=".86"/><feFuncB type="linear" slope=".22" intercept=".86"/></feComponentTransfer><feBlend in="SourceGraphic" in2="g2" mode="multiply" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in"/></filter></defs>`;
 return `<svg viewBox="-2 8 80 80" xmlns="http://www.w3.org/2000/svg">${defs}<g filter="url(#${u}pp)">${assemble(R,mood,flag)}</g></svg>`;
}

/* ---------- 3 · FEUTRINE COUSUE ---------- */
