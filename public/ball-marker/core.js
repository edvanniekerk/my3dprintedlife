// Shapes, meshes and print files. No page code in here. Sizes are in mm.
const PX=.04, INLAY=.6, LAYER=.2, GAP=.3;
const EDGES={plain:'Plain',coin:'Coin',flute:'Fluted',stagger:'Staggered',rope:'Rope',chip:'Poker chip'};

// ---------- the chip's edge ----------
const PROF={ // [where round one ridge (0 to 1), how deep (0 to 1)]
  plain:{n:1,deep:0,p:[[0,0]]}, coin:{n:60,deep:.6,p:[[0,0],[.44,0],[.54,1],[.9,1]]},
  chip:{n:8,deep:.8,p:[[0,0],[.52,0],[.54,1],[.98,1]]}, flute:{n:48,deep:.75,p:[[0,0],[.5,1]]},
  stagger:{n:36,deep:.6,p:[[0,0],[.48,0],[.56,1],[.92,1]]}, rope:{n:36,deep:.6,p:[[0,0],[.4,0],[.55,1],[.85,1]]}};
function depthAt(p,f){f=((f%1)+1)%1;for(let i=0;i<p.length;i++){const a=p[i],b=p[i+1]||[1+p[0][0],p[0][1]];if(f>=a[0]-1e-9&&f<=b[0]+1e-9)return a[1]+(b[1]-a[1])*(f-a[0])/(b[0]-a[0]||1)}return p[0][1]}
function edgeRings(style,R,H){
  const e=PROF[style];let fs=e.p.map(q=>q[0]);
  if(style=='stagger')fs=fs.concat(e.p.map(q=>(q[0]+.5)%1));
  fs=[...new Set(fs.map(f=>+f.toFixed(4)))].sort((a,b)=>a-b);
  const out=[];const step=1/Math.max(1,Math.round(150/e.n)); // keep the circle round
  fs.forEach((f,i)=>{const g=i+1<fs.length?fs[i+1]:1+fs[0],k=Math.max(1,Math.ceil((g-f)/step-1e-6));for(let j=0;j<k;j++)out.push(f+(g-f)*j/k)});
  const b=z=>Math.min(z,H-z);let zs;
  if(style=='flute')zs=[0,1.6,H-1.6,H];
  else if(style=='stagger')zs=[0,.5,H/2-.6,H/2,H/2+.6,H-.5,H];
  else if(style=='rope'){zs=[0,.5];const k=Math.ceil((H-1)/.3);for(let i=1;i<k;i++)zs.push(.5+(H-1)*i/k);zs.push(H-.5,H)}
  else zs=[0,.5,H-.5,H];
  return zs.map(z=>{z=+z.toFixed(4);const ring=[],tw=style=='rope'?z*Math.tan(Math.PI/6)/R:0;
    for(let i=0;i<e.n;i++)for(const f of out){
      let d=depthAt(e.p,f);
      if(style=='stagger')d=Math.abs(z-H/2)<.01?1:z>H/2?depthAt(e.p,f+.5):d;
      let r=R-e.deep*d;
      if(style=='flute')r-=Math.max(0,1.6-b(z))*.2867;else r=Math.min(r,R-.5+b(z));
      const a=(i+f)/e.n*2*Math.PI+tw;ring.push([r*Math.cos(a),r*Math.sin(a)])}
    return{z,ring}});
}
const faceMin=(style,R)=>style=='flute'?R-PROF.flute.deep-1.6*.2867:R-Math.max(.5,PROF[style].deep);
const artRadius=(style,R)=>faceMin(style,R)-.6;

// ---------- heights ----------
function stack(D,w,backArt){
  const r=x=>+x.toFixed(4);
  if(!w.on)return{H:3.6,floor:0,top:0,pause:0};
  const floor=backArt?1.2:.8,cav=Math.ceil((w.t+.25)/LAYER-1e-6)*LAYER,top=r(floor+cav);
  return{H:r(top+1.4),floor,top,pause:Math.round(top/LAYER)+1,ro:w.od/2+GAP,ri:w.id/2-GAP>=1.5?w.id/2-GAP:0};
}
function washerProblem(D,w){
  if(!w.on)return'';
  if(!(w.od>0&&w.id>=0&&w.t>0))return'Enter all three washer sizes.';
  if(w.id>=w.od)return'The hole has to be smaller than the outside.';
  if(w.od>D-6)return`That washer is too wide. A ${D} mm marker takes one up to ${D-6} mm across.`;
  if(w.t>4)return'That washer is too thick. The limit is 4 mm.';
  if(w.t<.5)return'That washer looks too thin. Check the thickness.';
  return'';
}

// ---------- tidy the picture of a face (one label per pixel, 0 is the chip) ----------
const gridSize=D=>Math.ceil(D/PX/2)*2+4;
function tidy(L,W,ra){
  const h=W/2,q=(ra/PX)**2;
  for(let y=0,i=0;y<W;y++)for(let x=0;x<W;x++,i++)if(L[i]&&(x+.5-h)**2+(y+.5-h)**2>q)L[i]=0;
  const min=Math.round(.12/PX/PX),stack=new Int32Array(W*W),seen=new Uint8Array(W*W);
  for(let s=0;s<W*W;s++){ // specks take the colour round them
    if(seen[s])continue;const c=L[s];let n=0,k=0;stack[n++]=s;seen[s]=1;const near=[0,0,0,0,0];
    while(k<n){const p=stack[k++],x=p%W;for(const o of[x?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){if(o<0||o>=W*W)continue;if(L[o]!=c)near[L[o]]++;else if(!seen[o]){seen[o]=1;stack[n++]=o}}}
    if(n<min){const m=near.indexOf(Math.max(...near));for(let j=0;j<n;j++)L[stack[j]]=m}
  }
  for(let again=1,t=0;again&&t<30;t++){again=0; // no two areas may touch only at a corner
    for(let y=0;y<W-1;y++)for(let x=0;x<W-1;x++){const i=y*W+x,a=L[i],b=L[i+1],c=L[i+W],d=L[i+W+1];
      if(a==d&&b!=a&&c!=a){L[i+1]=a;again=1}else if(b==c&&a!=b&&d!=b){L[i]=b;again=1}}}
  return L;
}
function thinSpots(L,W){ // areas and gaps narrower than one 0.4 mm line
  const w=W>>1,lost=new Uint8Array(w*w),r=.19/PX/2,m=new Uint8Array(w*w);let any=0;
  const S=new Uint8Array(w*w);for(let y=0;y<w;y++)for(let x=0;x<w;x++)S[y*w+x]=L[y*2*W+x*2];
  for(const c of new Set(S)){for(let i=0;i<S.length;i++)m[i]=S[i]==c?1:0;
    const d=dist2(m,w,0),core=new Uint8Array(w*w);for(let i=0;i<m.length;i++)core[i]=d[i]>=r*r?1:0;
    const e=dist2(core,w,1);for(let i=0;i<m.length;i++)if(m[i]&&e[i]>(r+.8)**2)lost[i]=1}
  const seen=new Uint8Array(w*w),min=.1/(PX*2)**2,out=new Uint8Array(w*w);
  for(let s=0;s<lost.length;s++)if(lost[s]&&!seen[s]){const q=[s];seen[s]=1;for(let k=0;k<q.length;k++){const p=q[k];for(const o of[p-1,p+1,p-w,p+w,p-w-1,p-w+1,p+w-1,p+w+1])if(lost[o]&&!seen[o]){seen[o]=1;q.push(o)}}
    if(q.length>=min){any+=q.length;for(const p of q)out[p]=1}}
  return{w,map:out,area:any*(PX*2)**2};
}
function dist2(m,w,to){ // squared distance to the nearest pixel whose value is `to`
  const F=1e9,g=new Float32Array(w*w),f=new Float32Array(w),v=new Int32Array(w),z=new Float32Array(w+1);
  for(let i=0;i<g.length;i++)g[i]=m[i]==to?0:F;
  const run=(o,s)=>{let k=0;for(let i=0;i<w;i++)f[i]=g[o+i*s];v[0]=0;z[0]=-F;z[1]=F;
    for(let q=1;q<w;q++){let t;do{t=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}while(t<=z[k]&&--k>-1);k++;v[k]=q;z[k]=t;z[k+1]=F}
    k=0;for(let q=0;q<w;q++){while(z[k+1]<q)k++;g[o+q*s]=(q-v[k])**2+f[v[k]]}};
  for(let x=0;x<w;x++)run(x,w);for(let y=0;y<w;y++)run(y*w,1);return g;
}

// ---------- outlines: every border between two colours is traced once, so neighbours fit exactly ----------
function outlines(L,W,tol){
  const at=(x,y)=>x<0||y<0||x>=W||y>=W?0:L[y*W+x],C=W+1,h=W/2;
  const hor=(x,y)=>at(x,y-1)!=at(x,y),ver=(x,y)=>at(x-1,y)!=at(x,y); // edge to the right of, or below, a corner
  const dirs=(x,y)=>[x<W&&hor(x,y),y<W&&ver(x,y),x>0&&hor(x-1,y),y>0&&ver(x,y-1)];
  const DX=[1,0,-1,0],DY=[0,1,0,-1],used=new Uint8Array(C*C*2),pts=[],arcs=[],nodes=new Map();
  const key=(x,y,d)=>d==0?(y*C+x)*2:d==1?(y*C+x)*2+1:d==2?(y*C+x-1)*2:((y-1)*C+x)*2+1;
  const mm=(x,y)=>[(x-h)*PX,(h-y)*PX];
  const node=(x,y)=>{const k=y*C+x;if(!nodes.has(k)){nodes.set(k,pts.length);pts.push(mm(x,y))}return nodes.get(k)};
  const walk=(x,y,d,loop)=>{
    const l=[at(x,y-1),at(x,y),at(x-1,y),at(x-1,y-1)][d],r=[at(x,y),at(x-1,y),at(x-1,y-1),at(x,y-1)][d],X=x,Y=y,P=[mm(x,y)];
    for(;;){used[key(x,y,d)]=1;x+=DX[d];y+=DY[d];if(loop&&x==X&&y==Y)break;P.push(mm(x,y));const e=dirs(x,y);if(e.filter(Boolean).length!=2)break;d=[0,1,2,3].find(k=>e[k]&&k!=(d+2)%4)}
    let Q=P;for(let t=0;t<4;t++){const n=Q.length;Q=Q.map((p,i)=>!loop&&(i==0||i==n-1)?p:[0,1].map(c=>(Q[(i+n-1)%n][c]+2*p[c]+Q[(i+1)%n][c])/4))}
    Q=loop?thinLoop(Q,tol):thinLine(Q,tol);
    const ids=Q.map((p,i)=>!loop&&i==0?node(X,Y):!loop&&i==Q.length-1?node(x,y):(pts.push(p),pts.length-1));
    if(loop)ids.push(ids[0]);arcs.push({ids,l,r})};
  const corners=[];
  for(let y=0;y<=W;y++)for(let x=0;x<=W;x++){if(!(x<W&&hor(x,y))&&!(y<W&&ver(x,y))&&!(x&&hor(x-1,y))&&!(y&&ver(x,y-1)))continue;const e=dirs(x,y);corners.push([x,y]);if(e.filter(Boolean).length!=2)for(let d=0;d<4;d++)if(e[d]&&!used[key(x,y,d)])walk(x,y,d,false)}
  for(const[x,y]of corners){const e=dirs(x,y);for(let d=0;d<4;d++)if(e[d]&&!used[key(x,y,d)])walk(x,y,d,true)}
  return{pts,arcs};
}
function thinLine(P,tol){const keep=new Uint8Array(P.length);keep[0]=keep[P.length-1]=1;const st=[[0,P.length-1]];
  while(st.length){const[a,b]=st.pop();let m=0,k=0;const[x,y]=P[a],dx=P[b][0]-x,dy=P[b][1]-y,n=Math.hypot(dx,dy);
    for(let i=a+1;i<b;i++){const u=P[i][0]-x,v=P[i][1]-y,t=n?Math.max(0,Math.min(1,(u*dx+v*dy)/n/n)):0,d=Math.hypot(u-t*dx,v-t*dy);if(d>m){m=d;k=i}}
    if(m>tol){keep[k]=1;st.push([a,k],[k,b])}}
  return P.filter((_,i)=>keep[i])}
function thinLoop(P,tol){let k=0,m=0;P.forEach((p,i)=>{const d=Math.hypot(p[0]-P[0][0],p[1]-P[0][1]);if(d>m){m=d;k=i}});
  const a=thinLine(P.slice(0,k+1),tol),b=thinLine([...P.slice(k),P[0]],tol),r=[...a,...b.slice(1,-1)];return r.length>3?r:P}
function rings(o,inside){ // closed rings with the area on their left
  const go=[];for(const a of o.arcs){const l=inside(a.l),r=inside(a.r);if(l&&!r)go.push(a.ids);else if(r&&!l)go.push([...a.ids].reverse())}
  const from=new Map(),out=[];for(const g of go)if(g[0]==g[g.length-1])out.push(g.slice(0,-1));else from.set(g[0],g);
  while(from.size){const[s]=from.keys();let r=[],k=s;do{const g=from.get(k);if(!g)throw Error('open outline');from.delete(k);r.push(...g.slice(0,-1));k=g[g.length-1]}while(k!=s);out.push(r)}
  return out;
}

// ---------- triangles ----------
const area2=(r,p)=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=p[r[j]][0]*p[r[i]][1]-p[r[i]][0]*p[r[j]][1];return s};
function within(q,r,p){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=p[r[i]],b=p[r[j]];if((a[1]>q[1])!=(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function fill(rs,p){
  const outer=rs.filter(r=>area2(r,p)>0).map(r=>({r,a:area2(r,p),h:[]})),tris=[];
  for(const h of rs.filter(r=>area2(r,p)<=0)){let best;for(const o of outer)if((!best||o.a<best.a)&&within(p[h[0]],o.r,p))best=o;if(best)best.h.push(h)}
  for(const o of outer)tris.push(...ears(o.r,o.h,p));
  const nxt=new Map(),want=new Set(),key=(a,b)=>a*4194304+b;
  for(const r of rs)r.forEach((v,i)=>{const n=r[(i+1)%r.length];nxt.set(v,n);want.add(key(v,n))});
  const have=new Set();for(const[a,b,c]of tris)have.add(key(a,b)).add(key(b,c)).add(key(c,a));
  const out=[];for(const t of tris){let done=false; // put back points skipped on straight runs
    for(let e=0;e<3&&!done;e++){const a=t[e],b=t[(e+1)%3],c=t[(e+2)%3];if(have.has(key(b,a))||want.has(key(a,b)))continue;
      const via=[a];let v=a;for(let k=0;k<60&&v!=b;k++){v=nxt.get(v);if(v===undefined)break;via.push(v)}
      if(v==b){for(let i=0;i<via.length-1;i++)out.push([via[i],via[i+1],c]);done=true}}
    if(!done)out.push(t)}
  return out;
}
// ear clipping with holes, after the method in Mapbox's earcut (ISC licence)
function ears(ring,holes,p){
  const T=[];const N=i=>({i,x:p[i][0],y:p[i][1]});
  const link=(r,cw)=>{let l;const s=area2(r,p)>0==cw?r:[...r].reverse();for(const i of s){const n=N(i);if(!l){n.prev=n.next=n}else{n.next=l.next;n.prev=l;l.next.prev=n;l.next=n}l=n}return l};
  const cut=n=>{n.next.prev=n.prev;n.prev.next=n.next};
  const A=(a,b,c)=>(b.y-a.y)*(c.x-b.x)-(b.x-a.x)*(c.y-b.y),same=(a,b)=>a.x==b.x&&a.y==b.y;
  const inTri=(a,b,c,q)=>(c.x-q.x)*(a.y-q.y)>=(a.x-q.x)*(c.y-q.y)&&(a.x-q.x)*(b.y-q.y)>=(b.x-q.x)*(a.y-q.y)&&(b.x-q.x)*(c.y-q.y)>=(c.x-q.x)*(b.y-q.y);
  const tidyUp=(s,e)=>{if(!s)return s;e=e||s;let q=s,again;do{again=false;if(same(q,q.next)||A(q.prev,q,q.next)==0){cut(q);q=e=q.prev;if(q==q.next)break;again=true}else q=q.next}while(again||q!=e);return e};
  const isEar=e=>{const a=e.prev,b=e,c=e.next;if(A(a,b,c)>=0)return false;const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x),y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y);
    for(let q=c.next;q!=a;q=q.next)if(q.x>=x0&&q.x<=x1&&q.y>=y0&&q.y<=y1&&!same(a,q)&&inTri(a,b,c,q)&&A(q.prev,q,q.next)>=0)return false;return true};
  const sg=Math.sign,on=(a,b,c)=>b.x<=Math.max(a.x,c.x)&&b.x>=Math.min(a.x,c.x)&&b.y<=Math.max(a.y,c.y)&&b.y>=Math.min(a.y,c.y);
  const cross=(a,b,c,d)=>{const o1=sg(A(a,b,c)),o2=sg(A(a,b,d)),o3=sg(A(c,d,a)),o4=sg(A(c,d,b));return o1!=o2&&o3!=o4||o1==0&&on(a,c,b)||o2==0&&on(a,d,b)||o3==0&&on(c,a,d)||o4==0&&on(c,b,d)};
  const local=(a,b)=>A(a.prev,a,a.next)<0?A(a,b,a.next)>=0&&A(a,a.prev,b)>=0:A(a,b,a.prev)<0||A(a,a.next,b)<0;
  const split=(a,b)=>{const c=N(a.i),d=N(b.i),n=a.next,q=b.prev;a.next=b;b.prev=a;c.next=n;n.prev=c;d.next=c;c.prev=d;q.next=d;d.prev=q;return d};
  const mid=(a,b)=>{let q=a,c=false;const x=(a.x+b.x)/2,y=(a.y+b.y)/2;do{if((q.y>y)!=(q.next.y>y)&&q.next.y!=q.y&&x<(q.next.x-q.x)*(y-q.y)/(q.next.y-q.y)+q.x)c=!c;q=q.next}while(q!=a);return c};
  const crosses=(a,b)=>{let q=a;do{if(q.i!=a.i&&q.next.i!=a.i&&q.i!=b.i&&q.next.i!=b.i&&cross(q,q.next,a,b))return true;q=q.next}while(q!=a);return false};
  const okDiag=(a,b)=>a.next.i!=b.i&&a.prev.i!=b.i&&!crosses(a,b)&&(local(a,b)&&local(b,a)&&mid(a,b)&&(A(a.prev,a,b.prev)||A(a,b.prev,b))||same(a,b)&&A(a.prev,a,a.next)>0&&A(b.prev,b,b.next)>0);
  const clip=(e,pass)=>{if(!e)return;let stop=e;while(e.prev!=e.next){const a=e.prev,c=e.next;if(isEar(e)){T.push([a.i,e.i,c.i]);cut(e);e=c.next;stop=c.next;continue}e=c;
    if(e==stop){if(!pass)clip(tidyUp(e),1);
      else if(pass==1){let q=e=tidyUp(e);do{const a=q.prev,b=q.next.next;if(!same(a,b)&&cross(a,q,q.next,b)&&local(a,b)&&local(b,a)){T.push([a.i,q.i,b.i]);cut(q);cut(q.next);q=e=b}q=q.next}while(q!=e);clip(tidyUp(q),2)}
      else{let a=e;do{let b=a.next.next;while(b!=a.prev){if(a.i!=b.i&&okDiag(a,b)){let c=split(a,b);a=tidyUp(a,a.next);c=tidyUp(c,c.next);clip(a);clip(c);return}b=b.next}a=a.next}while(a!=e)}
      break}}};
  const bridge=(h,o)=>{let q=o,m,qx=-Infinity;const hx=h.x,hy=h.y;if(same(h,q))return q;
    do{if(same(h,q.next))return q.next;if(hy<=q.y&&hy>=q.next.y&&q.next.y!=q.y){const x=q.x+(hy-q.y)*(q.next.x-q.x)/(q.next.y-q.y);if(x<=hx&&x>qx){qx=x;m=q.x<q.next.x?q:q.next;if(x==hx)return m}}q=q.next}while(q!=o);
    if(!m)return null;const stop=m,mx=m.x,my=m.y;let t=Infinity;q=m;
    do{if(hx>=q.x&&q.x>=mx&&hx!=q.x&&inTri({x:hy<my?hx:qx,y:hy},{x:mx,y:my},{x:hy<my?qx:hx,y:hy},q)){const g=Math.abs(hy-q.y)/(hx-q.x);if(local(q,h)&&(g<t||g==t&&(q.x>m.x||q.x==m.x&&A(m.prev,m,q.prev)<0&&A(q.next,m,m.next)<0))){m=q;t=g}}q=q.next}while(q!=stop);
    return m};
  let o=link(ring,true);
  const left=holes.map(h=>{let l=link(h,false),m=l,q=l;do{if(q.x<m.x||q.x==m.x&&q.y<m.y)m=q;q=q.next}while(q!=l);return m}).sort((a,b)=>a.x-b.x);
  for(const h of left){const b=bridge(h,o);if(!b)continue;const r=split(b,h);tidyUp(r,r.next);o=tidyUp(b,b.next)}
  clip(o);
  return T.map(([a,b,c])=>(p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0])<0?[a,c,b]:[a,b,c]);
}

// ---------- solids ----------
class Mesh{constructor(){this.v=[];this.t=[];this.k=new Map()}
  p(k,x,y,z){let i=this.k.get(k);if(i===undefined){i=this.v.length;this.k.set(k,i);this.v.push([x,y,z])}return i}
  f(a,b,c){this.t.push([a,b,c])}
  q(a,b,c,d){this.t.push([a,b,c],[a,c,d])}}
function openEdges(m){const e=new Map();for(const t of m.t)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3];if(a==b)return 1e6;const k=a<b?a+'_'+b:b+'_'+a;const s=e.get(k)||[0,0];s[a<b?0:1]++;e.set(k,s)}let n=0;for(const s of e.values())if(s[0]!=1||s[1]!=1)n++;return n}
function volume(m){let s=0;for(const[a,b,c]of m.t){const p=m.v[a],q=m.v[b],r=m.v[c];s+=p[0]*(q[1]*r[2]-q[2]*r[1])-p[1]*(q[0]*r[2]-q[2]*r[0])+p[2]*(q[0]*r[1]-q[1]*r[0])}return s/6}
// faces: [front labels, back labels], each tidied. Returns [chip, colour 1, 2, 3]; a missing colour is null.
function buildMarker(style,D,st,faces,tol=.018){
  const W=gridSize(D),R=D/2,rs=edgeRings(style,R,st.H),n=rs[0].ring.length,body=new Mesh(),ink=[null,new Mesh(),new Mesh(),new Mesh()];
  const rim=(l,i)=>{i=(i+n)%n;const p=rs[l].ring[i];return body.p('r'+l+'_'+i,p[0],p[1],rs[l].z)};
  for(let l=0;l+1<rs.length;l++)for(let i=0;i<n;i++)body.q(rim(l,i),rim(l,i+1),rim(l+1,i+1),rim(l+1,i));
  faces.forEach((L,s)=>{
    const back=s==1,o=outlines(L,W,tol),P=o.pts,z0=back?0:st.H,z1=back?INLAY:st.H-INLAY,X=back?-1:1,lv=back?0:rs.length-1;
    const first=P.length,ring=[];for(let j=0;j<n;j++){const i=back?n-1-j:j,p=rs[lv].ring[i];ring.push(P.length);P.push([X*p[0],p[1]])}
    const put=(m,i,z)=>i>=first&&m==body?rim(lv,back?n-1-(i-first):i-first):m.p(s+'_'+i+'_'+z,X*P[i][0],P[i][1],z);
    for(const t of fill([ring,...rings(o,c=>c==0).filter(r=>r.length)],P))body.f(...t.map(i=>put(body,i,z0)));
    const art=rings(o,c=>c>0);
    for(const t of fill(art,P))body.f(...t.map(i=>put(body,i,z1)));
    for(const r of art)r.forEach((a,i)=>{const b=r[(i+1)%r.length];body.q(put(body,b,z1),put(body,a,z1),put(body,a,z0),put(body,b,z0))});
    for(let c=1;c<4;c++){const g=rings(o,k=>k==c),m=ink[c];if(!g.length)continue;
      for(const t of fill(g,P)){m.f(...t.map(i=>put(m,i,z0)));m.f(...[t[0],t[2],t[1]].map(i=>put(m,i,z1)))}
      for(const r of g)r.forEach((a,i)=>{const b=r[(i+1)%r.length];m.q(put(m,a,z1),put(m,b,z1),put(m,b,z0),put(m,a,z0))})}
  });
  if(st.top){const N=120,c=(r,i,z,t)=>{i=(i+N)%N;return body.p(t+i+'_'+z,r*Math.cos(i/N*2*Math.PI),r*Math.sin(i/N*2*Math.PI),z)},a=st.floor,b=st.top;
    for(let i=0;i<N;i++){const o=(j,z)=>c(st.ro,j,z,'o'),q=(j,z)=>c(st.ri,j,z,'i');
      body.q(o(i+1,a),o(i,a),o(i,b),o(i+1,b));
      if(st.ri){body.q(q(i,a),q(i+1,a),q(i+1,b),q(i,b));body.q(q(i,a),o(i,a),o(i+1,a),q(i+1,a));body.q(o(i,b),q(i,b),q(i+1,b),o(i+1,b))}
      else{const m=body.p('ma',0,0,a),t=body.p('mb',0,0,b);body.f(m,o(i,a),o(i+1,a));body.f(t,o(i+1,b),o(i,b))}}}
  const out=[body,...ink.slice(1).map(m=>m.t.length?m:null)],bad=out.reduce((x,m)=>x+(m?openEdges(m):0),0);
  if(bad&&tol>0)return buildMarker(style,D,st,faces,tol>.01?.004:0);
  out.bad=bad;return out;
}

// ---------- plate ----------
const PRINTERS={x2d:{name:'Bambu Lab X2D',x0:20.5,x1:256,y0:0,y1:256},p2s:{name:'Bambu Lab P2S',x0:0,x1:256,y0:0,y1:256},
  b256:{name:'Other Bambu with a 256 mm plate (X1, P1, A1)',x0:0,x1:256,y0:0,y1:256,plain:1},mini:{name:'Bambu Lab A1 mini',x0:0,x1:180,y0:0,y1:180,plain:1},other:{name:'Another printer (220 mm plate)',x0:0,x1:220,y0:0,y1:220,plain:1}};
function plateFor(pr,D,n,tower){
  const p=PRINTERS[pr],pitch=D+3.4,w=p.x1-p.x0-6,h=p.y1-p.y0-(pr=='other'?6:20),mc=Math.floor((w+3.4)/pitch),mr=Math.floor((h+3.4)/pitch),max=mc*mr-(tower?1:0),need=n+(tower?1:0);
  let c=Math.min(mc,Math.ceil(Math.sqrt(need))),r=Math.ceil(need/c);if(r>mr){r=mr;c=mc}
  const cx=(p.x0+p.x1)/2,cy=(p.y0+p.y1)/2,cell=(i,j)=>[+(cx+(i-(c-1)/2)*pitch).toFixed(3),+(cy+(j-(r-1)/2)*pitch).toFixed(3)],at=[];
  for(let j=r-1;j>=0;j--)for(let i=0;i<c;i++){if(tower&&j==r-1&&i==c-1)continue;at.push(cell(i,j))}
  return{max,at:at.slice(0,n),tower:tower?cell(c-1,r-1):null};
}

// ---------- files ----------
const enc=new TextEncoder,crcT=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n});
const crc=b=>{let c=-1;for(let i=0;i<b.length;i++)c=crcT[(c^b[i])&255]^c>>>8;return~c>>>0};
async function zip(files){
  const parts=[],dir=[];let off=0;
  for(const[name,data]of files){const n=enc.encode(name),raw=typeof data=='string'?enc.encode(data):data;let z=raw,m=0;
    if(self.CompressionStream){try{z=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());m=8}catch{z=raw;m=0}}
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(8,m,true);h.setUint16(12,0x5c21,true);h.setUint32(14,crc(raw),true);h.setUint32(18,z.length,true);h.setUint32(22,raw.length,true);h.setUint16(26,n.length,true);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);for(let i=0;i<26;i++)c.setUint8(6+i,h.getUint8(4+i));c.setUint32(42,off,true);
    parts.push(h.buffer,n,z);dir.push(c.buffer,n);off+=30+n.length+z.length}
  const size=dir.reduce((s,d)=>s+(d.byteLength),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,off,true);
  return new Blob([...parts,...dir,e.buffer],{type:'model/3mf'});
}
const X='<?xml version="1.0" encoding="UTF-8"?>\n',esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';').replace(/[\x00-\x1f]/g,'');
const uid=()=>self.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));
const NS='xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"',MODEL='http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel';
const meshXml=m=>'<mesh><vertices>'+m.v.map(p=>`<vertex x="${p[0].toFixed(5)}" y="${p[1].toFixed(5)}" z="${p[2].toFixed(5)}"/>`).join('')+'</vertices><triangles>'+m.t.map(t=>`<triangle v1="${t[0]}" v2="${t[1]}" v3="${t[2]}"/>`).join('')+'</triangles></mesh>';
const relsXml=ts=>X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n'+ts.map((t,i)=>` <Relationship Target="${t}" Id="rel-${i+1}" Type="${MODEL}"/>`).join('\n')+'\n</Relationships>\n';
const TYPES=X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n</Types>\n';
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),lum=c=>.3*c[0]+.59*c[1]+.11*c[2];
function purge(a,b){if(a==b)return 0;a=rgb(a);b=rgb(b);const hs=c=>{const M=Math.max(...c),m=Math.min(...c),d=M-m;if(!d)return[0,0];const h=(M==c[0]?(c[1]-c[2])/d:M==c[1]?2+(c[2]-c[0])/d:4+(c[0]-c[1])/d)*Math.PI/3,s=d/M;return[s*Math.cos(h),s*Math.sin(h)]},p=hs(a),q=hs(b),up=Math.max(0,lum(b)-lum(a));
  return Math.round(Math.max(170,195+707*up-255*up*up+93*Math.hypot(p[0]-q[0],p[1]-q[1])))}
// job: {printer, colors:[hex…] (chip first), D, st, items:[{name, meshes, spots:[[x,y]…]}], tower}
function settingsFor(job){
  const t=TEMPLATES[job.printer],n=job.colors.length,P={...t.base};
  for(const k of t.per)P[k]=Array.from({length:n},()=>t.base[k]).flat();
  P.filament_self_index=job.colors.flatMap((_,i)=>t.base.filament_self_index.map(()=>String(i+1)));
  P.filament_colour=P.filament_multi_colour=job.colors;P.default_filament_colour=job.colors.map(()=>'');
  const m=job.colors.flatMap(a=>job.colors.map(b=>String(purge(a,b))));P.flush_volumes_matrix=Array.from({length:t.nozzles},()=>m).flat();
  const w={wall_loops:'3',sparse_infill_density:'100%',skeleton_infill_density:'100%',skin_infill_density:'100%',sparse_infill_pattern:'zig-zag',seam_position:'aligned'};
  Object.assign(P,w,{layer_height:'0.2',initial_layer_print_height:'0.2',ironing_type:'no ironing',enable_support:'0'});
  if(job.tower){P.wipe_tower_x=[String(+(job.tower[0]-17.5).toFixed(2))];P.wipe_tower_y=[String(+(job.tower[1]-17.5).toFixed(2))]}
  P.different_settings_to_system=[Object.keys(w).sort().join(';'),...job.colors.map(()=>''),''];
  return P;
}
function print3mf(job){
  const plain=PRINTERS[job.printer].plain,pv=plain?'':' xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p"',U=()=>plain?'':` p:UUID="${uid()}"`;
  const T=plain?null:TEMPLATES[job.printer],files=[['[Content_Types].xml',TYPES],['_rels/.rels',relsXml(['/3D/3dmodel.model'])]],I='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1';
  let id=1,res='',build='',cfg='',inst='',asm='',paths=[],tag=100;
  if(plain)res+=`<basematerials id="${id}">`+job.colors.map((c,i)=>`<base name="Color ${i+1}" displaycolor="${c.toUpperCase()}FF"/>`).join('')+'</basematerials>\n';
  const mat=plain?id++:0;
  job.items.forEach((it,d)=>{
    const ps=it.meshes.map((m,c)=>m&&{m,c,id:id++}).filter(Boolean),oid=id++,path=`/3D/Objects/object_${d+1}.model`;
    const objs=ps.map(p=>`<object id="${p.id}"${U()} type="model"${plain?` pid="${mat}" pindex="${job.slot[p.c]}"`:''}>${meshXml(p.m)}</object>\n`).join('');
    if(plain)res+=objs;else{paths.push(path);files.push([path.slice(1),X+`<model unit="millimeter" xml:lang="en-US" ${NS}${pv}>\n<metadata name="BambuStudio:3mfVersion">1</metadata>\n<resources>\n${objs}</resources>\n<build/>\n</model>\n`])}
    res+=`<object id="${oid}"${U()} type="model"><components>`+ps.map(p=>`<component ${plain?'':`p:path="${path}" `}objectid="${p.id}"${U()} transform="1 0 0 0 1 0 0 0 1 0 0 0"/>`).join('')+'</components></object>\n';
    cfg+=` <object id="${oid}">\n  <metadata key="name" value="${esc(it.name)}"/>\n  <metadata key="extruder" value="1"/>\n`+ps.map(p=>`  <part id="${p.id}" subtype="normal_part">\n   <metadata key="name" value="${p.c?'Color '+(job.slot[p.c]+1):'Chip'}"/>\n   <metadata key="matrix" value="${I}"/>\n   <metadata key="extruder" value="${job.slot[p.c]+1}"/>\n   <mesh_stat face_count="${p.m.t.length}" edges_fixed="0" degenerate_facets="0" facets_removed="0" facets_reversed="0" backwards_edges="0"/>\n  </part>\n`).join('')+' </object>\n';
    it.spots.forEach(([x,y],k)=>{build+=`<item objectid="${oid}"${U()} transform="1 0 0 0 1 0 0 0 1 ${x} ${y} 0" printable="1"/>\n`;
      inst+=`  <model_instance>\n   <metadata key="object_id" value="${oid}"/>\n   <metadata key="instance_id" value="${k}"/>\n   <metadata key="identify_id" value="${++tag}"/>\n  </model_instance>\n`;
      asm+=`  <assemble_item object_id="${oid}" instance_id="${k}" transform="1 0 0 0 1 0 0 0 1 ${x} ${y} 0" offset="0 0 0"/>\n`})});
  files.push(['3D/3dmodel.model',X+`<model unit="millimeter" xml:lang="en-US" ${NS}${pv}>\n`+(plain?'':`<metadata name="Application">BambuStudio-${T.base.version}</metadata>\n<metadata name="BambuStudio:3mfVersion">1</metadata>\n`)+`<metadata name="Title">Ball markers</metadata>\n<resources>\n${res}</resources>\n<build${U()}>\n${build}</build>\n</model>\n`]);
  files.push(['Metadata/model_settings.config',X+`<config>\n${cfg}`+(plain?'':` <plate>\n  <metadata key="plater_id" value="1"/>\n  <metadata key="plater_name" value=""/>\n  <metadata key="locked" value="false"/>\n  <metadata key="filament_map_mode" value="Auto For Flush"/>\n  <metadata key="filament_maps" value="${job.colors.map(()=>1).join(' ')}"/>\n${inst} </plate>\n <assemble>\n${asm} </assemble>\n`)+'</config>\n']);
  if(!plain){
    files.push(['3D/_rels/3dmodel.model.rels',relsXml(paths)],['Metadata/project_settings.config',JSON.stringify(settingsFor(job),null,1)],
      ['Metadata/slice_info.config',X+`<config>\n <header>\n  <header_item key="X-BBL-Client-Type" value="slicer"/>\n  <header_item key="X-BBL-Client-Version" value="${T.base.version}"/>\n </header>\n</config>\n`]);
    if(job.st.pause)files.push(['Metadata/custom_gcode_per_layer.xml',X+`<custom_gcodes_per_layer>\n<plate>\n<plate_info id="1"/>\n<layer top_z="${(job.st.pause*LAYER).toFixed(1)}" type="1" extruder="1" color="" extra="" gcode="${esc(T.base.machine_pause_gcode)}"/>\n<mode value="${job.colors.length>1?'MultiExtruder':'SingleExtruder'}"/>\n</plate>\n</custom_gcodes_per_layer>\n`]);
  }
  return zip(files);
}
function stl(m){const b=new DataView(new ArrayBuffer(84+m.t.length*50));b.setUint32(80,m.t.length,true);let o=84;for(const t of m.t){o+=12;for(const i of t)for(const c of m.v[i]){b.setFloat32(o,c,true);o+=4}o+=2}return new Uint8Array(b.buffer)}
