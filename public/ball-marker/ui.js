// The page: draws each face, shows the marker in 3D, and makes the files.
const $=i=>document.getElementById(i),FONTS={'Archivo Black':'Bold','Anton':'Tall','Poppins':'Round','Bitter':'Slab','Lora':'Classic','Comic Relief':'Playful'};
const FRAMES={sign:'Vegas sign',ring:'Ring',none:'No frame'},ART={none:'None',image:'My picture',flag:'Golf flag',stars:'Stars',skull:'Skull',heart:'Heart',clover:'Clover',crown:'Crown'};
const THEMES=[['Vegas',['#1c1c1c','#c8232c','#f4f1e8','#e8b020']],['Clubhouse',['#d9c6a5','#c12e1f','#00704a','#f4f1e8']],['Classic',['#1c1c1c','#f4f1e8','#c8232c','#8a8f94']],['Night',['#1b2a4a','#f4f1e8','#f2a71b','#7fc4e8']],['Augusta',['#0f5a3c','#f4d03f','#f4f1e8','#c8232c']],['Candy',['#f4f1e8','#d6336c','#5f3dc4','#12a594']]];
const PRINT_COLORS=['#1c1c1c','#f4f1e8','#c8232c','#f26a1b','#e8b020','#f4d03f','#00704a','#5cb85c','#12a594','#7fc4e8','#0056b8','#1b2a4a','#5f3dc4','#d6336c','#d9c6a5','#8b5a2b','#8a8f94'];
const side=o=>({frame:'none',l1:'',l2:'',font:'Archivo Black',s1:1,s2:1,art:'none',as:1,ax:0,ay:0,img:'',ct:1,cf:3,cb:0,ca:1,...o});
const fresh=()=>({v:1,D:40,unit:'mm',washer:{on:true,od:26.9,id:13.76,t:1.94},pal:[...THEMES[0][1]],printer:'x2d',cur:0,face:0,
  designs:[{qty:1,edge:'flute',sides:[side({frame:'sign',l1:'BIRDIE',art:'flag',cb:2}),side({frame:'sign',l1:'EAGLE',art:'stars',cb:2})]}]});
let S=fresh(),IMG={},past=[],ahead=[],mark='';

// ---------- drawing a face, in mm, y down ----------
const TMP=document.createElement('canvas'),TX=TMP.getContext('2d',{willReadFrequently:true});
function capOf(font){TX.save();TX.setTransform(1,0,0,1,0,0);TX.font=`100px "${font}"`;const h=TX.measureText('H').actualBoundingBoxAscent/100;TX.restore();return h||.7}
function textLine(c,t,font,cap,y,go){ // centred on x=0 and on the height of its capitals
  const px=cap/capOf(font),sp=cap*.055;c.font=`${px*10}px "${font}"`;const ch=[...t];
  const w=i=>c.measureText(ch.slice(0,i).join('')).width/10+sp*i,m=c.measureText(t),l=m.actualBoundingBoxLeft/10,r=m.actualBoundingBoxRight/10+sp*(ch.length-1),W=l+r;
  if(go){c.save();c.scale(.1,.1);c.textAlign='left';c.textBaseline='alphabetic';ch.forEach((g,i)=>c.fillText(g,(w(i)-W/2+l)*10,(y+cap/2)*10));c.restore()}
  return W}
function fitCap(c,t,font,cap,room){for(let i=0;i<40&&textLine(c,t,font,cap,0)>room(cap);i++)cap*=.95;return cap}
function star(c,x,y,r,n,inner,rot=0){c.beginPath();for(let i=0;i<2*n;i++){const a=-Math.PI/2+rot+i*Math.PI/n,q=i%2?r*inner:r;c[i?'lineTo':'moveTo'](x+q*Math.cos(a),y+q*Math.sin(a))}c.closePath()}
const ICON={ // each about 2 high, centred
  flag(c){c.fillRect(-.42,-1,.26,1.75);c.beginPath();c.moveTo(-.2,-1);c.lineTo(.75,-.6);c.lineTo(-.2,-.2);c.fill();c.beginPath();c.roundRect(-.8,.72,1.3,.26,.13);c.fill()},
  stars(c){star(c,0,.12,.95,5,.48);c.fill();star(c,-1.85,-.2,.72,5,.48);c.fill();star(c,1.85,-.2,.72,5,.48);c.fill()},
  heart(c){c.beginPath();c.moveTo(0,.95);c.bezierCurveTo(-1.9,-.35,-.95,-1.5,0,-.5);c.bezierCurveTo(.95,-1.5,1.9,-.35,0,.95);c.fill()},
  clover(c){for(const[x,y]of[[0,-.5],[-.5,.1],[.5,.1]]){c.beginPath();c.arc(x,y,.46,0,7);c.fill()}c.fillRect(-.3,-.35,.6,.6);c.beginPath();c.moveTo(-.12,.1);c.lineTo(.12,.1);c.lineTo(.36,1);c.lineTo(-.36,1);c.fill()},
  crown(c){c.beginPath();c.moveTo(-1,.55);c.lineTo(-1.1,-.6);c.lineTo(-.5,-.05);c.lineTo(0,-.95);c.lineTo(.5,-.05);c.lineTo(1.1,-.6);c.lineTo(1,.55);c.closePath();c.fill();c.fillRect(-1,.7,2,.28)},
  skull(c){c.beginPath();c.ellipse(0,-.25,.82,.75,0,0,7);c.fill();c.beginPath();c.roundRect(-.5,.2,1,.78,.14);c.fill();c.globalCompositeOperation='destination-out';
    for(const x of[-.34,.34]){c.beginPath();c.ellipse(x,-.14,.26,.28,0,0,7);c.fill()}c.beginPath();c.moveTo(0,.14);c.lineTo(-.15,.42);c.lineTo(.15,.42);c.fill();for(const x of[-.2,.2])c.fillRect(x-.045,.68,.09,.4);c.globalCompositeOperation='source-over'}};
function drawFace(s,D,ra){ // -> labels, 0 chip and 1 to 3 the other colours
  const W=gridSize(D),L=new Uint8Array(W*W),c=TX;if(TMP.width!=W)TMP.width=TMP.height=W;let clipped=0;
  const paint=(col,f)=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,W);c.setTransform(1/PX,0,0,1/PX,W/2,W/2);c.fillStyle=c.strokeStyle='#000';c.lineJoin='round';c.save();f(c);c.restore();const a=c.getImageData(0,0,W,W).data;for(let i=0;i<L.length;i++)if(a[i*4+3]>127)L[i]=col};
  let k=ra/18.6,Rc=ra;const t1=s.l1.trim(),t2=s.l2.trim(),hasArt=s.art!='none'&&(s.art!='image'||IMG[s.img]);
  const icon=(y,h,col)=>paint(col,c=>{c.translate(s.ax*ra,y+s.ay*ra);c.scale(h/2,h/2);ICON[s.art](c)});
  const picture=(y,h,wide)=>{const g=IMG[s.img].cut;if(!g)return;const q=Math.min(h/g.h,wide/g.w)*s.as,n=g.map.length,A=[];
    for(let j=0;j<n;j++){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,W);c.setTransform(1/PX,0,0,1/PX,W/2,W/2);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(g.mask[j],s.ax*ra-g.w*q/2,y+s.ay*ra-g.h*q/2,g.w*q,g.h*q);const a=c.getImageData(0,0,W,W).data,b=new Uint8Array(W*W);for(let i=0;i<b.length;i++)b[i]=a[i*4+3];A.push(b)}
    for(let i=0;i<L.length;i++){let sum=0,m=0,w=-1;for(let j=0;j<n;j++){sum+=A[j][i];if(A[j][i]>m){m=A[j][i];w=j}}if(sum>127){const to=g.map[w];if(to>=0)L[i]=to}}};
  if(s.frame=='sign'){
    const w=18.6*k,h=12.8*k,r=34*k; // four arcs through the points of the diamond
    const arcTo=(x0,y0,x1,y1)=>{const mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0,q=Math.hypot(dx,dy),o=Math.sqrt(r*r-q*q/4),px=mx-dy/q*o,py=my+dx/q*o;c.arc(px,py,r,Math.atan2(y0-py,x0-px),Math.atan2(y1-py,x1-px))};
    const shape=()=>{c.beginPath();c.moveTo(-w,0);arcTo(-w,0,0,-h);arcTo(0,-h,w,0);arcTo(w,0,0,h);arcTo(0,h,-w,0);c.closePath()};
    const bw=1.3,sy=-12.6*k,sr=4.4*k;
    paint(s.cb,()=>{shape();c.fill()});paint(s.cf,()=>{shape();c.clip();c.lineWidth=2*bw;c.stroke()});
    paint(s.cb,()=>{star(c,0,sy,sr,8,.52);c.lineWidth=1.6;c.fill();c.stroke()});paint(s.ca,()=>{star(c,0,sy,sr,8,.52);c.fill()});
    const half=y=>{let a=0,b=w;for(let i=0;i<24;i++){const x=(a+b)/2,mx=x;const q=Math.hypot(w,h),o=Math.sqrt(r*r-q*q/4),px=w/2-h/q*o,py=h/2-w/q*o;Math.hypot(mx-px,Math.abs(y)-py)<r?a=x:b=x}return a};
    const room=y=>cap=>2*(half(Math.abs(y)+cap/2)-bw-.8);
    const low=t2||hasArt,y1=low?0:.6*k;
    if(t1){const cap=fitCap(c,t1,s.font,5.5*k*s.s1,room(y1));paint(s.ct,()=>textLine(c,t1,s.font,cap,y1,1))}
    if(t2){const y=6.1*k,cap=fitCap(c,t2,s.font,2.8*k*s.s2,room(y));paint(s.ct,()=>textLine(c,t2,s.font,cap,y,1))}
    else if(hasArt){const big=!t1,y=big?1.5*k:6.6*k,hh=(big?13:s.art=='stars'?3.4:5)*k;s.art=='image'?picture(big?.8*k:6.5*k,big?15*k:5.4*k,big?22*k:12*k):icon(y,hh*s.as,s.ca)}
  }else{
    if(s.frame=='ring'){paint(s.cb,()=>{c.beginPath();c.arc(0,0,ra-.1,0,7);c.fill()});paint(s.cf,()=>{c.beginPath();c.arc(0,0,ra-.75,0,7);c.lineWidth=1.3;c.stroke()});Rc=ra-2.2}
    const chord=y=>2*Math.sqrt(Math.max(.01,Rc*Rc-y*y)),n=(t1?1:0)+(t2?1:0),art=hasArt?1:0,g=1.3*k;
    let c1=t1?(art?4.6:n==2?6.4:8)*k*s.s1:0,c2=t2?(art?4.6:n==2?6.4:8)*k*s.s2:0;
    const total=Rc*(n+art==1?1.5:1.62);
    for(let turn=0;turn<6;turn++){
      const ah=art?Math.max(5,total-c1-c2-g*n):0,H=c1+c2+ah+g*(n+art-1),top=-H/2,y1=top+c1/2,ya=top+c1+(c1?g:0)+ah/2,y2=H/2-c2/2;
      const f=(t,cap,y)=>t?fitCap(c,t,s.font,cap,q=>chord(Math.abs(y)+q/2)-.4):0,n1=f(t1,c1,y1),n2=f(t2,c2,y2);
      if(turn==5||Math.abs(n1-c1)+Math.abs(n2-c2)<.02){
        if(art){if(s.art=='image')picture(ya,ah,2*Math.sqrt(Math.max(1,Rc*Rc-(Math.abs(ya)+ah*.32)**2)));else icon(ya,Math.min(ah,Rc*1.2)*s.as*(s.art=='stars'?.55:.85),s.ca)}
        if(t1)paint(s.ct,()=>textLine(c,t1,s.font,n1,y1,1));if(t2)paint(s.ct,()=>textLine(c,t2,s.font,n2,y2,1));break}
      c1=n1;c2=n2}
  }
  c.setTransform(1,0,0,1,0,0);
  const h=W/2,q=(ra/PX+2)**2;for(let y=0,i=0;y<W;y++)for(let x=0;x<W;x++,i++)if(L[i]&&(x+.5-h)**2+(y+.5-h)**2>q)clipped++;
  return{L:tidy(L,W,ra),clipped:clipped*PX*PX};
}

// ---------- pictures: down to a few flat colours ----------
async function loadPicture(src){const i=new Image;i.src=src;await i.decode();return i}
async function addPicture(file){
  if(file.size>25e6)throw Error('That picture is over 25 MB. Try a smaller one.');
  const url=URL.createObjectURL(file);let i;try{i=await loadPicture(url)}catch{throw Error('That file could not be opened as a picture. Use a PNG, JPG or SVG.')}
  const w=i.naturalWidth||600,h=i.naturalHeight||600,q=Math.min(1,560/Math.max(w,h))*(file.type=='image/svg+xml'?560/Math.max(w,h)/Math.min(1,560/Math.max(w,h)):1),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*q));c.height=Math.max(1,Math.round(h*q));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(url);
  const id='p'+Date.now().toString(36);IMG[id]={src:c.toDataURL('image/png'),k:3,bg:true,map:null};await cutPicture(id);return id}
async function cutPicture(id){
  const g=IMG[id],i=await loadPicture(g.src),[X0,Y0,X1,Y1]=g.crop||[0,0,1,1],w=Math.max(4,Math.round(i.width*(X1-X0))),h=Math.max(4,Math.round(i.height*(Y1-Y0))),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(i,-Math.round(i.width*X0),-Math.round(i.height*Y0));g.pic=i;
  const d=x.getImageData(0,0,w,h).data,N=w*h,on=new Uint8Array(N),dif=(a,r,gr,b)=>Math.hypot(d[a*4]-r,d[a*4+1]-gr,d[a*4+2]-b);let solid=0;
  for(let p=0;p<N;p++){on[p]=d[p*4+3]>127?1:0;solid+=on[p]}
  if(g.bg&&solid>N*.97){ // plain background: flood in from the edges
    const e=[];for(let a=0;a<w;a++)e.push(a,(h-1)*w+a);for(let b=0;b<h;b++)e.push(b*w,b*w+w-1);
    const med=o=>e.map(p=>d[p*4+o]).sort((a,b)=>a-b)[e.length>>1],R=med(0),G=med(1),B=med(2),q=[];
    for(const p of e)if(on[p]&&dif(p,R,G,B)<48){on[p]=0;q.push(p)}
    for(let k=0;k<q.length;k++){const p=q[k],a=p%w;for(const o of[a?p-1:-1,a<w-1?p+1:-1,p-w,p+w])if(o>=0&&o<N&&on[o]&&dif(o,R,G,B)<48){on[o]=0;q.push(o)}}
    if(g.holes!==false)for(let p=0;p<N;p++)if(on[p]&&dif(p,R,G,B)<26)on[p]=0;
    for(let t=0;t<3;t++){const off=[];for(let p=0;p<N;p++)if(on[p]&&dif(p,R,G,B)<165){const a=p%w;if(a&&!on[p-1]||a<w-1&&!on[p+1]||p>=w&&!on[p-w]||p<N-w&&!on[p+w])off.push(p)}for(const p of off)on[p]=0}} // the pale rim round each shape
  const pick=[];for(let p=0;p<N;p+=Math.max(1,N/9000|0))if(on[p])pick.push([d[p*4],d[p*4+1],d[p*4+2]]);
  if(!pick.length){g.cut=null;return}
  let C=[pick[0]];const D=(a,b)=>(a[0]-b[0])**2*.6+(a[1]-b[1])**2+(a[2]-b[2])**2*.5;
  while(C.length<g.k+5){let m=-1,b;for(const p of pick){const v=Math.min(...C.map(q=>D(p,q)));if(v>m){m=v;b=p}}if(m<300)break;C.push(b)}
  let sizes=[];for(let t=0;t<20;t++){const s=C.map(()=>[0,0,0,0]);for(const p of pick){let m=0;C.forEach((q,j)=>{if(D(p,q)<D(p,C[m]))m=j});s[m][0]+=p[0];s[m][1]+=p[1];s[m][2]+=p[2];s[m][3]++}C=C.map((q,j)=>s[j][3]?s[j].slice(0,3).map(v=>v/s[j][3]):q);sizes=s.map(v=>v[3])}
  while(C.length>g.k){let b=1/0,I,J;for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const n=sizes[i]*sizes[j]/(sizes[i]+sizes[j]||1),v=n*D(C[i],C[j]);if(v<b){b=v;I=i;J=j}} // join the two that matter least
    const a=sizes[I],e=sizes[J],n=a+e||1;C[I]=C[I].map((v,q)=>(v*a+C[J][q]*e)/n);sizes[I]=a+e;C.splice(J,1);sizes.splice(J,1)}
  let I=new Int8Array(N).fill(-1);for(let p=0;p<N;p++)if(on[p]){const q=[d[p*4],d[p*4+1],d[p*4+2]];let m=0;for(let j=1;j<C.length;j++)if(D(q,C[j])<D(q,C[m]))m=j;I[p]=m}
  let busy=0;for(let t=0;t<2;t++){const J=I.slice();for(let y=1;y<h-1;y++)for(let a=1;a<w-1;a++){const p=y*w+a,v=[0,0,0,0,0,0];for(let b=-1;b<2;b++)for(let e=-1;e<2;e++)v[I[p+b*w+e]+1]++;const m=v.indexOf(Math.max(...v))-1;if(v[m+1]>v[I[p]+1]+1){J[p]=m;if(!t)busy++}}I=J}
  let x0=w,x1=0,y0=h,y1=0;for(let p=0;p<N;p++)if(I[p]>=0){const a=p%w,b=p/w|0;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
  const cw=x1-x0+1,ch=y1-y0+1,mask=C.map((_,j)=>{const m=document.createElement('canvas');m.width=cw;m.height=ch;const X=m.getContext('2d'),z=X.createImageData(cw,ch);for(let b=0;b<ch;b++)for(let a=0;a<cw;a++)if(I[(b+y0)*w+a+x0]==j)z.data[(b*cw+a)*4+3]=255;X.putImageData(z,0,0);return m});
  const cols=C.map(q=>'#'+q.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''));
  g.cut={w:cw,h:ch,mask,cols,photo:busy/N>.045,map:g.map&&g.map.length==cols.length?g.map:matchAll(cols)};g.map=g.cut.map}
const gap=(a,b)=>{a=rgb(a);b=rgb(b);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
function matchAll(cols){ // a colour each, so nothing disappears into the chip unless it really is that colour
  const out=cols.map(c=>gap(c,S.pal[0])<.16?0:null),free=[1,2,3];for(;;){let b=9,f=-1,t;cols.forEach((c,i)=>{if(out[i]===null)for(const j of free){const v=gap(c,S.pal[j]);if(v<b){b=v;f=i;t=j}}});if(f<0)break;out[f]=t;free.splice(free.indexOf(t),1)}
  return out.map((v,i)=>v??[1,2,3].reduce((m,j)=>gap(cols[i],S.pal[j])<gap(cols[i],S.pal[m])?j:m,1))}

// ---------- 3D view ----------
const gl=$('view').getContext('webgl',{antialias:true,alpha:true});let prog,buf,count=0,solid=0,yaw=.32,pitch=1.12,flip=0,inside=false,spin=0,scene=null;
if(gl){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec3 p,n,c;uniform mat4 m;uniform mat3 r;varying vec3 N,C;varying float Z;void main(){N=r*n;C=c;Z=p.z;gl_Position=m*vec4(p,1.);}'));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 N,C;varying float Z;uniform float cut;void main(){if(Z>cut)discard;vec3 n=normalize(N);if(!gl_FrontFacing){gl_FragColor=vec4(C*.62,1.);return;}float d=max(0.,dot(n,normalize(vec3(-.35,.55,.75))));float s=pow(max(0.,dot(n,normalize(vec3(-.2,.35,.95)))),24.)*.12;gl_FragColor=vec4(C*(.5+.56*d)+s,1.);}'));
  gl.linkProgram(prog);gl.useProgram(prog);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);['p','n','c'].forEach((a,i)=>{const l=gl.getAttribLocation(prog,a);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12)});gl.enable(gl.DEPTH_TEST)}
function upload(ms,st,D){
  if(!gl)return;const out=[],add=(m,hex)=>{const c=rgb(hex);for(const t of m.t){const[a,b,d]=t.map(i=>m.v[i]),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const p of[a,b,d])out.push(p[0],p[1],p[2]-st.H/2,n[0]/l,n[1]/l,n[2]/l,...c)}};
  add(ms[0],S.pal[0]);
  if(st.top){const w=S.washer,m=new Mesh,N=96,P=(r,i,z)=>m.p(r+'_'+i%N+'_'+z,r*Math.cos(i/N*6.283185),r*Math.sin(i/N*6.283185),z),a=st.floor+.01,b=st.floor+w.t;for(let i=0;i<N;i++){const o=w.od/2,q=Math.max(.01,w.id/2);m.q(P(o,i,a),P(o,i+1,a),P(o,i+1,b),P(o,i,b));m.q(P(q,i+1,a),P(q,i,a),P(q,i,b),P(q,i+1,b));m.q(P(q,i,b),P(o,i,b),P(o,i+1,b),P(q,i+1,b));m.q(P(q,i+1,a),P(o,i+1,a),P(o,i,a),P(q,i,a))}add(m,'#b4bac0')}
  solid=out.length/9;ms.forEach((m,i)=>i&&m&&add(m,S.pal[i]));
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.STATIC_DRAW);count=out.length/9;scene={H:st.H,top:st.top,D};paint3d()}
let queued=0;function paint3d(){if(queued||!gl)return;queued=1;requestAnimationFrame(()=>{queued=0;if(!scene)return;
  const c=$('view'),b=c.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1),w=Math.round(b.width*q),h=Math.round(b.height*q);if(!w||!h)return;if(c.width!=w||c.height!=h){c.width=w;c.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const f=flip*Math.PI,cy=Math.cos(yaw),sy=Math.sin(yaw),cf=Math.cos(f),sf=Math.sin(f),cp=Math.cos(pitch-Math.PI/2),sp=Math.sin(pitch-Math.PI/2),mul=(a,b)=>[0,1,2].map(i=>[0,1,2].map(j=>a[i][0]*b[0][j]+a[i][1]*b[1][j]+a[i][2]*b[2][j]));
  const R=mul([[1,0,0],[0,cp,-sp],[0,sp,cp]],mul([[cy,0,sy],[0,1,0],[-sy,0,cy]],[[cf,0,sf],[0,1,0],[-sf,0,cf]])),d=scene.D*3.1,as=w/h,z=4.1/Math.max(1,1/as),n=scene.D,far=scene.D*6,A=(far+n)/(n-far),B=2*far*n/(n-far);
  const M=[];for(let j=0;j<3;j++)M.push(z/as*R[0][j],z*R[1][j],A*R[2][j],-R[2][j]);M.push(0,0,-A*d+B,d);
  gl.uniformMatrix4fv(gl.getUniformLocation(prog,'m'),false,M);gl.uniformMatrix3fv(gl.getUniformLocation(prog,'r'),false,[0,1,2].flatMap(j=>[R[0][j],R[1][j],R[2][j]]));
  gl.uniform1f(gl.getUniformLocation(prog,'cut'),inside&&scene.top?scene.top-scene.H/2-.005:99);gl.drawArrays(gl.TRIANGLES,0,inside?solid:count)})}
function turnTo(f){const a=flip,b=f;if(matchMedia('(prefers-reduced-motion:reduce)').matches){flip=b;return paint3d()}const t0=performance.now(),go=t=>{const k=Math.min(1,(t-t0)/450);flip=a+(b-a)*(1-(1-k)**3);paint3d();if(k<1)spin=requestAnimationFrame(go)};cancelAnimationFrame(spin);spin=requestAnimationFrame(go)}
{const v=$('view');let p=null;v.onpointerdown=e=>{p=[e.clientX,e.clientY];v.setPointerCapture(e.pointerId)};v.onpointermove=e=>{if(!p)return;yaw+=(e.clientX-p[0])*.009;pitch=Math.max(.05,Math.min(3.09,pitch+(e.clientY-p[1])*.009));p=[e.clientX,e.clientY];paint3d()};v.onpointerup=v.onpointercancel=()=>p=null;
v.onkeydown=e=>{const m={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(m){e.preventDefault();yaw+=m[0];pitch=Math.max(.05,Math.min(3.09,pitch+m[1]));paint3d()}};
const ro=new ResizeObserver(paint3d);ro.observe(v)}

// ---------- working it out ----------
const isBlank=s=>s.frame=='none'&&!s.l1.trim()&&!s.l2.trim()&&(s.art=='none'||s.art=='image'&&!IMG[s.img]);
const stackNow=()=>stack(S.D,S.washer,S.designs.some(d=>!isBlank(d.sides[1])));
const faceCache=new Map();
function faceOf(d,i){const s=d.sides[i],g=IMG[s.img],key=JSON.stringify([s,S.D,d.edge,s.art=='image'&&g?[g.k,g.bg,g.map,g.crop]:0]);let f=faceCache.get(key);
  if(!f){const ra=artRadius(d.edge,S.D/2);f=drawFace(s,S.D,ra);f.thin=thinSpots(f.L,gridSize(S.D));if(faceCache.size>24)faceCache.delete(faceCache.keys().next().value);faceCache.set(key,f)}return f}
const marker=d=>buildMarker(d.edge,S.D,stackNow(),[faceOf(d,0).L,faceOf(d,1).L]);
function flat(cv,f,edge){const W=gridSize(S.D),n=220,x=cv.getContext('2d');cv.width=cv.height=n;const im=x.createImageData(n,n),P=S.pal.map(c=>rgb(c).map(v=>v*255));for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i*W/n|0,Y=j*W/n|0,t=f.thin.map[(Y>>1)*f.thin.w+(X>>1)],c=t?[255,0,200]:P[f.L[Y*W+X]],k=(j*n+i)*4;im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=(i-n/2)**2+(j-n/2)**2<(n/2-2)**2?255:0}x.putImageData(im,0,0)}
let timer=0;const later=()=>{clearTimeout(timer);timer=setTimeout(work,90)};let last=null;
function work(){
  const bad=washerProblem(S.D,S.washer),d=S.designs[S.cur];$('washerbad').textContent=bad;
  const fs=[faceOf(d,0),faceOf(d,1)];flat($('flat0'),fs[0]);flat($('flat1'),fs[1]);
  if(!bad){const st=stackNow(),ms=marker(d);upload(ms,st,S.D);last={ms,st};
    const g=ms.reduce((s,m)=>s+(m?volume(m):0),0)*1.24/1000,w=S.washer,wg=w.on?Math.PI/4*(w.od**2-w.id**2)*w.t*7.85/1000:0;
    $('size').textContent=`${S.D} mm wide, ${st.H.toFixed(1)} mm thick, about ${(g+wg).toFixed(0)} g`}
  const f=fs[S.face],n=[];if(f.thin.area>.1)n.push('The pink spots are thinner than one line of plastic, so they may blur or vanish. Try a bolder font, a bigger size or a simpler picture.');
  if(f.clipped>.3)n.push('Part of this side runs off the edge and is cut off. Make it smaller or move it.');
  const g=IMG[d.sides[S.face].img];if(d.sides[S.face].art=='image'&&g?.cut?.photo)n.push('This picture has lots of fine shading. Logos and flat drawings print much better than photos.');
  if([...new Set(f.L)].some(c=>c&&gap(S.pal[c],S.pal[0])<.3))n.push('One of your colours is close to the chip colour, so it may be hard to see.');
  $('notes').innerHTML=n.map(t=>`<p>${t}</p>`).join('');plate();keep()}

// ---------- plate and downloads ----------
function job(){
  const st=stackNow(),used=new Set([0]);for(const d of S.designs)if(d.qty>0)for(const i of[0,1])for(const c of new Set(faceOf(d,i).L))used.add(c);
  const u=[...used].sort(),slot=[0,1,2,3].map(c=>u.indexOf(c)),colors=u.map(c=>S.pal[c]),n=S.designs.reduce((s,d)=>s+d.qty,0),pl=plateFor(S.printer,S.D,n,u.length>1);
  return{printer:S.printer,colors,slot,u,D:S.D,st,n,pl,tower:pl.tower}}
function plate(){
  const bad=washerProblem(S.D,S.washer),j=job(),p=PRINTERS[S.printer],w=p.plain?p.x1:256,h=p.y1,over=j.n>j.pl.max;let k=0,o=`<rect width="${w}" height="${h}" rx="6" class="bed"/>`;
  S.designs.forEach((d,i)=>{for(let q=0;q<d.qty;q++){const a=j.pl.at[k++];if(a)o+=`<circle cx="${a[0]}" cy="${h-a[1]}" r="${S.D/2}" fill="${S.pal[0]}" class="chip"/><text x="${a[0]}" y="${h-a[1]+6}" class="num" fill="${lum(rgb(S.pal[0]))>.5?'#111':'#fff'}">${i+1}</text>`}});
  if(j.pl.tower&&j.n)o+=`<rect x="${j.pl.tower[0]-17.5}" y="${h-j.pl.tower[1]-17.5}" width="35" height="35" rx="3" class="tower"/>`;
  $('bed').setAttribute('viewBox',`0 0 ${w} ${h}`);$('bed').innerHTML=o;
  $('fit').textContent=over?`Too many: this plate holds ${j.pl.max}.`:`${j.n} of up to ${j.pl.max} on this plate${j.pl.tower?', with room for the purge tower':''}.`;
  const st=j.st,wn=S.washer.on;$('pause').innerHTML=wn&&!bad?`<b>Layer ${st.pause}</b><span>shown as ${(st.pause*LAYER).toFixed(1)} mm</span>`:'<b>No pause</b><span>no washer in this one</span>';
  $('filaments').innerHTML=j.colors.map((c,i)=>`<li><i style="background:${c}"></i>Slot ${i+1}</li>`).join('');
  const steps=[];if(p.plain)steps.push(`Open the file in your slicer. In Bambu Studio, choose your printer and match the filament colours.`,`Set 0.2 mm layers, 3 walls and 100% infill, with ironing and supports off.`);else steps.push(`Open the file in Bambu Studio as a project. Layers, walls, infill${wn?' and the pause':''} are already set.`,`Pick the filaments you have loaded, in the order above.`);
  if(wn)steps.push(p.plain?`Slice, then add a pause at layer ${st.pause} (${(st.pause*LAYER).toFixed(1)} mm). In Bambu Studio, right-click the layer slider and choose Add pause.`:`Slice, and check the pause shows at layer ${st.pause} (${(st.pause*LAYER).toFixed(1)} mm).`,`When it pauses, drop ${j.n==1?'the washer':`a washer into each of the ${j.n} markers`} and check ${j.n==1?'it lies':'they all lie'} flat below the rim. Then resume.`);
  $('steps').innerHTML=steps.map(s=>`<li>${s}</li>`).join('');
  $('trust').textContent=S.printer=='x2d'?'':S.printer=='p2s'?'The P2S settings have not been tried on a real P2S yet, so check them before you print.':'';
  const no=bad||over||!j.n;$('get').disabled=$('getstl').disabled=!!no;$('getwhy').textContent=bad||(j.n?'':'Set at least one copy.')||(over?`Remove ${j.n-j.pl.max} to fit the plate.`:'')}
const nameOf=(d,i)=>(d.sides[0].l1||d.sides[0].l2||'Marker '+(i+1)).replace(/[^\p{L}\p{N} .-]/gu,'').trim().slice(0,30)||'Marker '+(i+1);
let dl;const ready=self.claude?.use?claude.use('downloads').then(d=>dl=d).catch(()=>{}):null;
async function save(blob,name){
  if(ready){say('Getting the file ready…');await ready;if(!dl)return say('Downloads don’t work in this view. Open the page on its own web address instead.');try{await dl.save({filename:name,data:blob});say(name+' is saved.')}catch(e){say(e.code=='declined'?'Download cancelled.':'The file could not be saved here. Try again in a browser on a computer.')}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2e4);say(name+' is in your downloads.');$('after').hidden=false}
const say=t=>$('said').textContent=t;
async function make(kind){
  const b=kind=='stl'?$('getstl'):$('get');b.disabled=true;say('Building your markers…');await new Promise(r=>setTimeout(r,30));
  try{const j=job();let k=0;j.items=[];
    S.designs.forEach((d,i)=>{if(!d.qty)return;const m=marker(d);if(m.bad)throw Error(`Design ${i+1} has a spot that can’t be made solid. Change its size or picture a little and try again.`);j.items.push({name:nameOf(d,i)+' - '+EDGES[d.edge],meshes:m,spots:j.pl.at.slice(k,k+=d.qty)})});
    const base=nameOf(S.designs.find(d=>d.qty),0)+(j.n>1?' x'+j.n:'')+' ball marker';
    if(kind=='stl'){const fs=[];j.items.forEach((it,i)=>it.meshes.forEach((m,c)=>m&&fs.push([`${i+1} ${it.name}/${c?'colour '+(j.slot[c]+1):'chip'}.stl`,stl(m)])));
      fs.push(['Read me.txt',`Load all the parts of one marker together, as a single object with several parts.\n0.2 mm layers, 3 walls, 100% infill, no supports, no ironing.\n${j.st.pause?`Pause at layer ${j.st.pause}, which slicers show as ${(j.st.pause*LAYER).toFixed(1)} mm. Drop the washer in, check it lies flat, then resume.`:'No washer, so no pause.'}\nColours: ${j.colors.map((c,i)=>(i?'colour '+(i+1):'chip')+' '+c).join(', ')}\n`]);
      await save(new Blob([await zip(fs)],{type:'application/zip'}),base+' STL.zip')}
    else await save(await print3mf(j),base+'.3mf')
  }catch(e){say(e.message)}plate()}

// ---------- controls ----------
const chips=(id,o,v,f)=>{$(id).innerHTML=Object.entries(o).map(([k,t])=>`<button type="button" data-v="${k}" aria-pressed="${k==v}">${t}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(b.dataset.v)}};
const swatches=(id,v,f)=>{$(id).innerHTML=S.pal.map((c,i)=>`<button type="button" data-v="${i}" aria-pressed="${i==v}" aria-label="${i?'Colour '+(i+1):'Chip colour'}" style="--c:${c}"></button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(+b.dataset.v)}};
const cur=()=>S.designs[S.cur],now=()=>cur().sides[S.face];
const set=(f,tag='')=>{const j=JSON.stringify(S);if(!tag||tag!=mark||!past.length){past.push(j);if(past.length>80)past.shift()}mark=tag;ahead=[];f();draw();later()};
const EDGEPIC=k=>{const r=edgeRings(k,20,4.4),R=k=='rope'||k=='stagger'?r[Math.floor(r.length*.3)].ring:r[1].ring;return`<svg viewBox="-4 6 26 16" aria-hidden="true"><path d="M${R.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')}Z"/></svg>`};
const inUnit=v=>S.unit=='in'?+(v/25.4).toFixed(3):+(+v).toFixed(2),fromUnit=v=>S.unit=='in'?v*25.4:v;
const put=(id,v)=>{const e=$(id);if(document.activeElement!=e||e.type=='range')e.value=v};
function draw(){
  const d=cur(),s=now(),g=IMG[s.img];
  $('tabs').innerHTML=S.designs.map((d,i)=>`<button type="button" data-i="${i}" aria-pressed="${i==S.cur}">${i+1}. ${esc(nameOf(d,i))}</button>`).join('')+(S.designs.length<12?'<button type="button" data-add="1" class="add">Add design</button>':'');
  $('deldesign').hidden=S.designs.length<2;
  $('side0').setAttribute('aria-pressed',S.face==0);$('side1').setAttribute('aria-pressed',S.face==1);
  $('facename').textContent=S.face?'Back':'Front';
  chips('frame',FRAMES,s.frame,v=>set(()=>{const s=now();s.frame=v}));
  put('l1',s.l1);put('l2',s.l2);put('s1',s.s1);put('s2',s.s2);$('s1row').hidden=!s.l1.trim();$('s2row').hidden=!s.l2.trim();
  chips('font',FONTS,s.font,v=>set(()=>now().font=v));for(const b of $('font').children)b.style.fontFamily=`"${b.dataset.v}"`;
  chips('art',ART,s.art,v=>{set(()=>now().art=v);if(v=='image'&&!IMG[now().img])$('file').click()});
  $('artnote').hidden=!(s.frame=='sign'&&s.l2.trim()&&s.art!='none');
  $('picbox').hidden=s.art!='image';$('move').hidden=s.art=='none';put('as',s.as);put('ax',s.ax);put('ay',s.ay);
  $('pictune').hidden=!g;if(g){chips('kn',{1:'1',2:'2',3:'3',4:'4'},g.k,async v=>{g.k=+v;g.map=null;await cutPicture(s.img);draw();later()});$('bg').checked=g.bg;cropDraw();$('whole').hidden=!g.crop;
    $('map').innerHTML=(g.cut?.cols||[]).map((c,i)=>`<li><i style="background:${c}"></i><label for="m${i}">prints as</label><select id="m${i}">${S.pal.map((p,j)=>`<option value="${j}" ${g.map[i]==j?'selected':''}>${j?'Colour '+(j+1):'Chip colour'}</option>`).join('')}<option value="-1" ${g.map[i]==-1?'selected':''}>Leave out</option></select><i style="background:${g.map[i]>=0?S.pal[g.map[i]]:'transparent'}"></i></li>`).join('');
    $('map').onchange=e=>{g.map[+e.target.id.slice(1)]=+e.target.value;draw();later()}}
  swatches('ct',s.ct,v=>set(()=>now().ct=v));swatches('ca',s.ca,v=>set(()=>now().ca=v));swatches('cf',s.cf,v=>set(()=>now().cf=v));swatches('cb',s.cb,v=>set(()=>now().cb=v));
  $('ctrow').hidden=!(s.l1.trim()||s.l2.trim());$('carow').hidden=!(s.frame=='sign'||s.art!='none'&&s.art!='image');$('cfrow').hidden=$('cbrow').hidden=s.frame=='none';$('caname').textContent=s.frame=='sign'?'Starburst and symbol':'Symbol';
  $('edge').innerHTML=Object.entries(EDGES).map(([k,t])=>`<button type="button" data-v="${k}" aria-pressed="${k==d.edge}">${EDGEPIC(k)}${t}</button>`).join('');
  const w=S.washer;$('won').checked=w.on;$('wbox').hidden=!w.on;for(const k of['od','id','t'])put('w'+k,inUnit(w[k]));for(const e of document.querySelectorAll('.unit'))e.textContent=S.unit;chips('unit',{mm:'mm',in:'inches'},S.unit,v=>set(()=>S.unit=v));put('D',S.D);$('Dout').textContent=S.D+' mm';
  $('themes').innerHTML=THEMES.map(([n,c],i)=>`<button type="button" data-i="${i}"><span>${c.map(x=>`<i style="background:${x}"></i>`).join('')}</span>${n}</button>`).join('');
  S.pal.forEach((c,i)=>{put('p'+i,c)});
  $('copies').innerHTML=S.designs.map((d,i)=>`<li><span>${i+1}. ${esc(nameOf(d,i))} <small>${EDGES[d.edge]}</small></span><button type="button" data-i="${i}" data-n="-1" aria-label="One fewer">−</button><b>${d.qty}</b><button type="button" data-i="${i}" data-n="1" aria-label="One more">+</button></li>`).join('');
  $('printer').value=S.printer;$('undo').disabled=!past.length;$('redo').disabled=!ahead.length}
const step=(a,b)=>{if(!a.length)return;b.push(JSON.stringify(S));S=JSON.parse(a.pop());mark='';draw();later();turnTo(S.face)};
$('undo').onclick=()=>step(past,ahead);$('redo').onclick=()=>step(ahead,past);
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()=='z'&&!/^(text|number)$/.test(e.target.type||'')){e.preventDefault();e.shiftKey?step(ahead,past):step(past,ahead)}});
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.add)set(()=>{const d=JSON.parse(JSON.stringify(cur()));d.qty=1;S.designs.push(d);S.cur=S.designs.length-1});else{S.cur=+b.dataset.i;draw();later()}};
$('deldesign').onclick=()=>set(()=>{S.designs.splice(S.cur,1);S.cur=Math.max(0,S.cur-1)});
for(const i of[0,1])$('side'+i).onclick=()=>{S.face=i;yaw=.32;pitch=1.12;draw();later();turnTo(i)};
$('look').onclick=()=>{inside=!inside;$('look').setAttribute('aria-pressed',inside);if(inside){S.face=0;yaw=.35;pitch=.8;draw();turnTo(0)}paint3d()};
for(const k of['l1','l2'])$(k).oninput=e=>set(()=>now()[k]=e.target.value,k);
for(const k of['s1','s2','as','ax','ay'])$(k).oninput=e=>set(()=>now()[k]=+e.target.value,k);
$('recentre').onclick=()=>set(()=>Object.assign(now(),{as:1,ax:0,ay:0}));
$('edge').onclick=e=>{const b=e.target.closest('button');if(b){set(()=>cur().edge=b.dataset.v);pitch=.6;paint3d()}};
$('won').onchange=e=>set(()=>S.washer.on=e.target.checked);for(const k of['od','id','t'])$('w'+k).oninput=e=>set(()=>S.washer[k]=+fromUnit(+e.target.value).toFixed(3),k);
$('half').onclick=()=>set(()=>S.washer={on:true,od:26.9,id:13.76,t:1.94});$('D').oninput=e=>set(()=>S.D=+e.target.value,'D');
$('themes').onclick=e=>{const b=e.target.closest('button');if(b)set(()=>S.pal=[...THEMES[+b.dataset.i][1]])};
for(let i=0;i<4;i++)$('p'+i).oninput=e=>set(()=>S.pal[i]=e.target.value.toLowerCase(),'p'+i);
$('frompic').onclick=()=>{const g=IMG[now().img];if(!g?.cut)return;set(()=>{const c=g.cut.cols.slice(0,3);c.forEach((x,i)=>S.pal[i+1]=x)});g.map=g.cut.map=matchAll(g.cut.cols);draw();later()};
const take=async f=>{if(!f)return;$('picbad').textContent='';try{const id=await addPicture(f);set(()=>{now().img=id;now().art='image'})}catch(e){$('picbad').textContent=e.message}};
$('file').onchange=e=>{take(e.target.files[0]);e.target.value=''};$('bg').onchange=async e=>{const g=IMG[now().img];g.bg=e.target.checked;g.map=null;await cutPicture(now().img);draw();later()};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(!f)return;if(/\.marker\.json$|json$/.test(f.name))openFile(f);else take(f)});
let drag=null;function cropDraw(){const g=IMG[now().img],c=$('crop'),x=c.getContext('2d');if(!g?.pic)return;c.width=g.pic.width;c.height=g.pic.height;x.drawImage(g.pic,0,0);const r=drag||g.crop;if(!r)return;const[a,b,e,f]=[Math.min(r[0],r[2])*c.width,Math.min(r[1],r[3])*c.height,Math.max(r[0],r[2])*c.width,Math.max(r[1],r[3])*c.height];x.fillStyle='#000a';x.beginPath();x.rect(0,0,c.width,c.height);x.rect(a,b,e-a,f-b);x.fill('evenodd');x.strokeStyle='#f0b400';x.lineWidth=c.width/120;x.strokeRect(a,b,e-a,f-b)}
{const c=$('crop'),at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height].map(v=>Math.max(0,Math.min(1,v)))};
c.onpointerdown=e=>{const p=at(e);drag=[...p,...p];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag){drag=[drag[0],drag[1],...at(e)];cropDraw()}};
c.onpointercancel=()=>{drag=null;cropDraw()};c.onpointerup=async()=>{const r=drag,g=IMG[now().img];drag=null;if(!r||!g)return;const q=[Math.min(r[0],r[2]),Math.min(r[1],r[3]),Math.max(r[0],r[2]),Math.max(r[1],r[3])];if(q[2]-q[0]>.04&&q[3]-q[1]>.04){g.crop=q;g.map=null;await cutPicture(now().img)}draw();later()}}
$('whole').onclick=async()=>{const g=IMG[now().img];g.crop=null;g.map=null;await cutPicture(now().img);draw();later()};
$('copies').onclick=e=>{const b=e.target.closest('button');if(b)set(()=>{const d=S.designs[+b.dataset.i];d.qty=Math.max(0,Math.min(60,d.qty+ +b.dataset.n))})};
$('printer').innerHTML=Object.entries(PRINTERS).map(([k,p])=>`<option value="${k}">${p.name}</option>`).join('');$('printer').onchange=e=>set(()=>S.printer=e.target.value);
$('get').onclick=()=>make('3mf');$('getstl').onclick=()=>make('stl');
const pack=()=>{const im={};for(const d of S.designs)for(const s of d.sides)if(s.art=='image'&&IMG[s.img]){const{src,k,bg,map,crop}=IMG[s.img];im[s.img]={src,k,bg,map,crop}}return JSON.stringify({marker:1,S,im})};
async function unpack(t){const j=JSON.parse(t);if(j.marker!=1||!Array.isArray(j.S?.designs)||!j.S.designs.length)throw 0;const f=fresh(),hex=c=>/^#[0-9a-f]{6}$/i.test(c),num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d,slot=(v,d)=>[0,1,2,3].includes(v)?v:d,o=j.S,im={};
  for(const[k,g]of Object.entries(j.im||{}))if(/^p[a-z0-9]+$/.test(k)&&/^data:image\/png;base64,/.test(g.src))im[k]={src:g.src,k:num(g.k,1,4,3),crop:Array.isArray(g.crop)&&g.crop.length==4&&g.crop.every(v=>v>=0&&v<=1)&&g.crop[2]-g.crop[0]>.02&&g.crop[3]-g.crop[1]>.02?g.crop:null,bg:!!g.bg,map:Array.isArray(g.map)&&g.map.every(v=>[-1,0,1,2,3].includes(v))?g.map:null};
  const n={...f,D:num(o.D,36,50,40),unit:o.unit=='in'?'in':'mm',washer:{on:!!o.washer?.on,od:num(o.washer?.od,0,60,26.9),id:num(o.washer?.id,0,60,13.76),t:num(o.washer?.t,0,10,1.94)},pal:[0,1,2,3].map(i=>hex(o.pal?.[i])?o.pal[i].toLowerCase():f.pal[i]),printer:PRINTERS[o.printer]?o.printer:'x2d',
    designs:o.designs.slice(0,12).map(d=>({qty:Math.round(num(d.qty,0,60,1)),edge:EDGES[d.edge]?d.edge:'flute',sides:[0,1].map(i=>{const s=d.sides?.[i]||{};return side({frame:FRAMES[s.frame]?s.frame:'none',l1:String(s.l1||'').slice(0,24),l2:String(s.l2||'').slice(0,24),font:FONTS[s.font]?s.font:'Archivo Black',art:ART[s.art]?s.art:'none',img:im[s.img]?s.img:'',s1:num(s.s1,.5,1.6,1),s2:num(s.s2,.5,1.6,1),as:num(s.as,.3,2,1),ax:num(s.ax,-.6,.6,0),ay:num(s.ay,-.6,.6,0),ct:slot(s.ct,1),cf:slot(s.cf,3),cb:slot(s.cb,0),ca:slot(s.ca,1)})})}))};
  n.cur=Math.round(num(o.cur,0,n.designs.length-1,0));n.face=o.face?1:0;const was=S;S=n;Object.assign(IMG,im);try{for(const k in im)await cutPicture(k)}catch(e){S=was;throw e}}
$('savefile').onclick=()=>save(new Blob([pack()],{type:'application/json'}),nameOf(S.designs[0],0)+' marker design.json');
async function openFile(f){const j=JSON.stringify(S);try{await unpack(await f.text());past.push(j);ahead=[];draw();later();turnTo(S.face);say2('')}catch{say2('That is not a marker design file.')}}const say2=t=>$('openbad').textContent=t;
$('openfile').onclick=()=>$('jfile').click();$('jfile').onchange=e=>{if(e.target.files[0])openFile(e.target.files[0]);e.target.value=''};
$('reset').onclick=()=>{set(()=>S=fresh());turnTo(0)};
const keep=()=>{try{localStorage.setItem('marker-maker',pack())}catch{}};
{const go=async()=>{draw();await Promise.all(Object.keys(FONTS).map(f=>document.fonts.load(`40px "${f}"`)));try{const t=localStorage.getItem('marker-maker');if(t)await unpack(t)}catch{}flip=S.face;draw();work();$('load').hidden=true;document.documentElement.dataset.ready=1};go().catch(e=>{$('load').textContent='The designer could not start. Reload the page to try again.';throw e})}
