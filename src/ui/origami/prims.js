// @ts-nocheck
// Généré par scripts/origami/gen.mjs depuis scripts/origami/src/lib.js (ne pas modifier à la main).
// Primitives origami : facettes éclairées en haut à gauche (tri, blob), feuille pliée (oLeaf), bande pliée (oStrip).
const f1=n=>+n.toFixed(2);
const hx=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const toh=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return toh(A.map((v,i)=>v+(B[i]-v)*t))};
const P=pts=>pts.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ell(cx,cy,rx,ry,rot,n,a0=0){const r=rot*Math.PI/180,o=[];for(let i=0;i<n;i++){const a=a0+i/n*2*Math.PI,x=rx*Math.cos(a),y=ry*Math.sin(a);o.push([cx+x*Math.cos(r)-y*Math.sin(r),cy+x*Math.sin(r)+y*Math.cos(r)])}return o}
function leafPts(b,t,w,k=.4){const dx=t[0]-b[0],dy=t[1]-b[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,m=[b[0]+dx*k,b[1]+dy*k];return{s1:[m[0]+nx*w,m[1]+ny*w],s2:[m[0]-nx*w,m[1]-ny*w],nx,ny,l}}
const LT=(()=>{const v=[-.45,-.62,.64],l=Math.hypot(...v);return v.map(q=>q/l)})();
function lam(a,b,c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);if(n[2]<0)n=n.map(q=>-q);return Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2])}
function shade(c,f){return f>=1?mix(c,'#fffdf8',Math.min(1,(f-1)*1.5)):mix(c,'#2b1f30',Math.min(1,(1-f)*1.05))}
function tri(c,a,b,d,k=1){const f=(.68+.52*lam(a,b,d))*k,col=shade(c,f);return `<polygon points="${P([a,b,d])}" fill="${col}" stroke="${col}" stroke-width=".18" stroke-linejoin="round"/>`}
function blob(c,pts,A,h,seed,k=.56){const r=rng(seed),n=pts.length,O=pts.map(p=>[p[0],p[1],0]),Q=pts.map(p=>[A[0]+(p[0]-A[0])*k+(r()-.5)*1.4,A[1]+(p[1]-A[1])*k+(r()-.5)*1.4,h*.6]),T=[A[0],A[1],h];let s='',cr='';for(let i=0;i<n;i++){const j=(i+1)%n;s+=tri(c,O[i],O[j],Q[i])+tri(c,Q[i],O[j],Q[j])+tri(c,Q[i],Q[j],T);cr+=`M${f1(T[0])},${f1(T[1])} L${f1(Q[i][0])},${f1(Q[i][1])} L${f1(O[j][0])},${f1(O[j][1])} `}return s+`<path d="${cr}" fill="none" stroke="#fffdf8" stroke-opacity=".32" stroke-width=".16"/><polygon points="${P(pts)}" fill="none" stroke="${shade(c,.78)}" stroke-width=".28" stroke-linejoin="round"/>`}
function oLeaf(c,b,t,w){const{s1,s2}=leafPts(b,t,w,.38);const B=[...b,w*.9],T=[...t,0];return tri(c,B,[...s1,0],T)+tri(c,B,T,[...s2,0])}
function oStrip(c,pts,w){let s='';for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*w,ny=dx/l*w;const A=[...a,w*.7],B=[...b,w*.7],L0=[a[0]+nx,a[1]+ny,0],L1=[b[0]+nx,b[1]+ny,0],R0=[a[0]-nx,a[1]-ny,0],R1=[b[0]-nx,b[1]-ny,0];s+=tri(c,L0,A,B)+tri(c,L0,B,L1)+tri(c,R0,A,B)+tri(c,R0,B,R1)}for(let i=1;i<pts.length-1;i++){const p=pts[i];s+=`<polygon points="${P([[p[0]-w,p[1]],[p[0],p[1]-w],[p[0]+w,p[1]],[p[0],p[1]+w]])}" fill="${shade(c,.9)}"/>`}return s}
export { f1, hx, toh, mix, P, rng, ell, leafPts, LT, lam, shade, tri, blob, oLeaf, oStrip }
