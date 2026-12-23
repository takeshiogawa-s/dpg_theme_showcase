
/* ───── 1フレームの描画 ───── */
let raf=0,desk=[0,0,0],panelC=[255,255,255],dg=null,ind=null,guides=[],space=false;const HOT=[255,64,140],WHITE=[255,255,255];
const redraw=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const rgbOf=e=>(getComputedStyle(e).backgroundColor.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number);
function resize(){const r=$('stage').getBoundingClientRect();dpr=Math.min(3,devicePixelRatio||1);vw=Math.max(1,r.width);vh=Math.max(1,r.height);cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);if(fitted)fit();redraw()}
function fit(){const m=vw<600?8:28,z=Math.min((vw-2*m)/S.vp.width,(vh-2*m-26-(vw<600?44:40))/(S.vp.height+4));cam.z=clamp(z>1?1:z,.1,4);cam.x=Math.round((vw-S.vp.width*cam.z)/2);cam.y=Math.round(m+24*cam.z+Math.max(0,(vh-m-54-(S.vp.height+24)*cam.z)/2.4));fitted=true;zl();redraw()}
const zl=()=>{$('zoom').textContent=Math.round(cam.z*100)+'%'};
function zoomAt(f,X=vw/2,Y=vh/2){const z=clamp(cam.z*f,.1,6),k=z/cam.z;cam.x=X-(X-cam.x)*k;cam.y=Y-(Y-cam.y)*k;cam.z=z;fitted=false;zl();redraw()}
function draw(){raf=0;if(!gl)return;again=false;
 nv=0;cmds=[];clips=[];R=new Map();B=[];A=[];pops=[];dry=0;LK=look();C=LK.c;FS=jpFont()?S.font.size:13;const st=LK.s;[wx,wy]=st.WindowPadding;[px,py]=st.FramePadding;[sx,sy]=st.ItemSpacing;RD=st.FrameRounding[0];WR=st.WindowRounding[0];GR=st.GrabRounding[0];TR=st.TabRounding[0];CR=st.ChildRounding[0];PR=st.PopupRounding[0];FB=0;GM=12;FH=FS+2*py;
 const VW=S.vp.width,VH=S.vp.height,dk=desk[0]<100;setClip();
 rect(4,-20,VW,VH+24,[0,0,0,dk?90:34]);rect(0,-24,VW,24,dk?[52,58,64]:[250,251,252]);sysText(9,-20,S.vp.title,dk?[225,230,234]:[40,46,52],16);
 [0,1,2].forEach(i=>{const X=VW-18-i*24,c=dk?[190,196,202]:[90,98,106];if(i===0){line(X-4,-16,X+4,-8,c);line(X-4,-8,X+4,-16,c)}else if(i===1)frame(X-4,-16,9,9,c);else rect(X-4,-12,9,1,c)});
 rect(0,0,VW,VH,S.vp.clear);clip(0,0,VW,VH);
 if(!play&&ui.grid>=4&&cam.z*ui.grid>=6&&(ui.free||dg?.k==='win'||dg?.k==='abs'))for(let y=ui.grid*2;y<VH;y+=ui.grid*2)for(let x=ui.grid*2;x<VW;x+=ui.grid*2)rect(x,y,1,1,[130,130,130,90]);
 const ws=order(),front=ws[ws.length-1];ws.forEach(n=>drawWindow(n,n===front));for(let i=0;i<pops.length&&i<20;i++)popup(...pops[i]);
 if(play&&rt.pop){const{n,x,y,w,it}=rt.pop,rh=FS+sy,h=it.length*rh+2*wy-sy;rect(x,y,w,h,C.PopupBg,PR);frame(x,y,w,h,C.Border,PR);it.forEach((t,i)=>{const q=[x+2,y+wy+i*rh-2,w-4,rh];if(inr(q,mouse.x,mouse.y))rect(...q,C.HeaderHovered);else if(val(n)===t)rect(...q,C.Header);text(x+wx,y+wy+i*rh,t);A.push({n,q,fn:()=>{setv(n,t);rt.pop=null}})})}
 unclip();if(!play)overlay();present(desk);if(again)redraw()}
const order=()=>{const l=S.root.filter(n=>n.p.show!==false),t=l.find(n=>n.id===ui.top),pr=l.filter(n=>gp(n,'primary')),o=l.filter(n=>!gp(n,'primary')&&n!==t);return[...pr,...o,...(t&&!pr.includes(t)?[t]:[])]};
function handles(id){const r=R.get(id),n=node(id);if(!r||!n||n.t==='window'&&gp(n,'primary')||n.p.small||n.p.arrow)return[];const k=T[n.t].keys,o=[],x=r.x,y=r.y,w=r.fw,h=r.fh;
 const e=k.has('width')&&w!==undefined,s=k.has('height')&&h!==undefined;if(e&&s)o.push(['se',x+w,y+h]);if(e)o.push(['e',x+w,y+(h??r.h)/2]);if(s)o.push(['s',x+(w??r.w)/2,y+h]);return o}
function overlay(){const z=1/cam.z;
 if(sel!==null){const r=R.get(sel),n=node(sel);if(r&&n){const p=1.5*z;frame(r.x-p,r.y-p,r.w+2*p,r.h+2*p,HOT,0,1.5*z);
  if(!dg||dg.k==='size'||dg.k==='win'||dg.k==='abs'){for(const[,x,y]of handles(sel)){const q=4.5*z;rect(x-q,y-q,2*q,2*q,HOT);rect(x-q+1.4*z,y-q+1.4*z,2*q-2.8*z,2*q-2.8*z,WHITE)}
   const s=n.tag+(r.fw!==undefined?`  ${Math.round(r.fw)}×${Math.round(r.fh??r.h)}`:'')+(dg&&n.p.pos?`  (${n.p.pos.map(Math.round).join(', ')})`:''),lh=17*z,w=stw(s,lh)+12*z,Y=r.y-lh-6*z>-24-cam.y*0&&(r.y-lh-6*z)*cam.z+cam.y>2?r.y-lh-5*z:r.y+r.h+4*z;rect(r.x-p,Y,w,lh+3*z,HOT,3*z);sysText(r.x-p+6*z,Y+1.5*z,s,[30,0,14],lh)}}}
 for(const g of guides)g[0]==='x'?rect(g[1]-z/2,0,z,S.vp.height,HOT):rect(0,g[1]-z/2,S.vp.width,z,HOT);
 if(ind){const[x,y,w,h,o]=ind.box;if(o)frame(x,y,w,h,HOT,0,2*z);else rect(x-(w?0:1.5*z),y-(h?0:1.5*z),w||3*z,h||3*z,HOT);if(ind.pt)rect(ind.pt[0],ind.pt[1],8*z,8*z,HOT)}}

/* ───── 挿入先の計算 ───── */
const hit=(x,y)=>{for(let i=B.length-1;i>=0;i--){const b=B[i];if(b&&inr(b.clip,x,y)&&inr([b.x,b.y,b.w,b.h],x,y))return b.id}return null};
/* 小さな部品では、本体の上でつかみ判定が勝たないよう内側の判定を狭める */
const onH=(p,s,x,y,r)=>{const q=R.get(sel),ix_=Math.min(r,(q.fw??q.w)*.18),iy_=Math.min(r,(q.fh??q.h)*.18);return p.x>x-(s==='s'?r:ix_)&&p.x<x+r&&p.y>y-(s==='e'?r:iy_)&&p.y<y+r};
const NOPOS=new Set(['tab','menu','menu_item','menu_bar','window']);
const snap=v=>Math.round(v/ui.grid)*ui.grid;
function dropAt(x,y,t,ex,abs){
 const inV=x>=0&&y>=0&&x<S.vp.width&&y<S.vp.height;if(!inV)return null;
 if(t==='window')return{p:null,i:S.root.length,pos:[snap(x),snap(y)],box:[snap(x),snap(y),120,60,1]};
 const w=order().reverse().find(n=>{const r=R.get(n.id);return r&&inr([r.x,r.y,r.w,r.h],x,y)});
 if(!w){const a=[snap(x),snap(y)];return{p:null,i:S.root.length,nw:1,pos:a,box:[...a,220,120,1]}}
 let c=w,best=accepts('window',t)?w:null,rg=w;
 for(let go=1;go;){go=0;for(const k of c.c){if(k.id===ex)continue;const r=R.get(k.id);if(!r)continue;
   const pop=r.pop&&inr(r.pop,x,y);if(k.t==='menu'&&!(pop||(r.mh&&inr([r.x,r.y,r.w,r.h],x,y))))continue;
   if(k.t!=='menu'&&!(r.area&&inr(isect(r.clip,[r.x,r.y,r.w,r.h]),x,y)))continue;
   if(k.t==='tab'&&c.t==='tab_bar'&&activeTab(c)!==k)continue;
   if(k.t==='group'&&abs)continue;c=k;go=1;if(accepts(k.t,t))best=k;if(REGION(k.t))rg=k;break}}
 if(!best)return{p:w.id,i:0,fix:1,box:[...['x','y','w','h'].map(k=>R.get(w.id)[k]),1]};
 const r=R.get(best.id);
 if(abs){let g=best;while(!REGION(g.t))g=par(g.id);const q=R.get(g.id),a=[snap(x-q.x-abs[0]),snap(y-q.y+(q.scr||0)-abs[1])];return{p:best.id,i:best.c.length,pos:a,box:[q.x,q.y,q.w,q.h,1],pt:[q.x+a[0],q.y+a[1]-(q.scr||0)]}}
 if(t==='menu_bar')return mbar(best)&&mbar(best).id!==ex?null:{p:best.id,i:0,box:[r.x,r.y+(r.top||0),r.w,0]};
 const ks=best.c.map((n,i)=>({n,i,r:R.get(n.id)})).filter(k=>k.r&&k.n.id!==ex&&!(k.n.p.pos)&&k.n.t!=='menu_bar');
 const hz=best.t==='menu_bar'||best.t==='tab_bar'||best.t==='group'&&gp(best,'horizontal'),q=k=>k.r.hx!==undefined?{x:k.r.hx,y:k.r.hy,w:k.r.hw,h:FH}:k.r;
 if(hz){if(!ks.length)return{p:best.id,i:best.c.length,box:[r.x,r.y,Math.max(r.w,20),Math.max(r.h,FH),1]};const k=ks.find(k=>q(k).x+q(k).w/2>x),l=q(k||ks[ks.length-1]);return{p:best.id,i:k?k.i:best.c.length,box:[k?l.x-3:l.x+l.w+3,l.y-1,0,l.h+2]}}
 if(best.t!=='menu'&&!['separator','spacer','tab_bar'].includes(t))for(const k of ks){const a=k.r;if(y>=a.y-1&&y<=a.y+a.h+1&&x>a.x+a.w+3&&!['separator','spacer','tab_bar','collapsing_header','tree_node'].includes(k.n.t)){const bx=[a.x+a.w+4,a.y,0,a.h];return k.n.t==='group'&&gp(k.n,'horizontal')?{p:k.n.id,i:k.n.c.length,box:bx}:{p:best.id,wrap:k.n.id,box:bx}}}
 const x0=ks[0]?.r.x??(REGION(best.t)?r.x+wx:r.x+4),wd=Math.max(40,(best.t==='menu'&&r.pop?r.pop[0]+r.pop[2]-8:r.wr&&!REGION(best.t)?r.wr:REGION(best.t)?r.wr||r.x+r.w-wx:r.x+r.w)-x0),k=ks.find(k=>k.r.y+k.r.h/2>y);
 const Y=k?k.r.y-sy/2:ks.length?ks[ks.length-1].r.y+ks[ks.length-1].r.h+sy/2:best.t==='menu'&&r.pop?r.pop[1]+8:REGION(best.t)?r.y+(r.top||0)+wy:(r.ay??r.y)+4;
 return{p:best.id,i:k?k.i:best.c.length,box:[x0,Y,wd,0]}}
const uniq=n=>{const u=tags();const f=m=>{m.id=S.seq++;if(!m.tag||u.has(m.tag))m.tag=newTag(m.t,u);u.add(m.tag);m.c.forEach(f)};f(n);return n};
function put(n,d){ /* nをdropAtの結果dに入れる */
 if(d.nw){const w=make('window',{label:'Window',pos:d.pos,width:260,height:180});tagAll(w);S.root.push(w);reindex();ui.top=w.id;delete n.p.pos;return put(n,{p:w.id,i:0,fix:!accepts('window',n.t)})}
 if(d.fix){let w=node(d.p);while(w.t!=='window')w=par(w.id);
  if(n.t==='tab'){const b=make('tab_bar',{},[]);w.c.push(tagAll(b));reindex();return put(n,{p:b.id,i:0})}
  if(n.t==='menu'||n.t==='menu_item'){let b=mbar(w);if(!b){b=tagAll(make('menu_bar'));w.c.unshift(b)}reindex();if(n.t==='menu_item'&&!b.c.some(c=>c.t==='menu')){const m=tagAll(make('menu',{label:'File'}));b.c.push(m);reindex();return put(n,{p:m.id,i:0})}return put(n,{p:n.t==='menu_item'?b.c.find(c=>c.t==='menu').id:b.id,i:99})}}
 if(d.wrap){const c=node(d.wrap),a=sibs(d.wrap),k=a.indexOf(c),g=tagAll(make('group',{horizontal:true}));if(c.p.pos){g.p.pos=c.p.pos;delete c.p.pos}g.c=[c,n];a[k]=g;delete n.p.pos}
 else{const a=d.p===null?S.root:node(d.p).c;if(n.t==='menu_bar')a.unshift(n);else a.splice(Math.min(d.i,a.length),0,n);if(d.pos)n.p.pos=d.pos.slice();else if(n.t!=='window')delete n.p.pos}
 reindex()}
function detach(id){const n=node(id),p=par(id),a=sibs(id);a.splice(a.indexOf(n),1);reindex();return[n,p]}
function tidy(p){if(!p||p.t!=='group'||!gp(p,'horizontal')||!/^group_\d+$/.test(p.tag)||p.c.length>1||!idx.has(p.id))return;const a=sibs(p.id),k=a.indexOf(p);if(p.c[0]&&p.p.pos)p.c[0].p.pos=p.p.pos;a.splice(k,1,...p.c);reindex()}
function move(id,d){if(!d||d.p===id||d.wrap===id)return;const n=node(id);if(d.p!==null&&d.p!==undefined&&has(n,d.p))return;const p0=par(id),a=sibs(id),k=a.indexOf(n);let i=d.i;if(!d.wrap&&(p0?.id??null)===d.p&&k<i)i--;detach(id);put(n,{...d,i});tidy(p0);sel=id;changed()}
function compound(t){
 if(t==='tab_bar')return make(t,{},[make('tab',{label:'Tab 1'}),make('tab',{label:'Tab 2'})]);
 if(t==='menu_bar')return make(t,{},[make('menu',{label:'File'},[make('menu_item',{label:'Open'}),make('menu_item',{label:'Exit'})])]);
 if(t==='menu')return make(t,{},[make('menu_item',{label:'Item'})]);
 if(t==='window'){const k=S.root.length;return make(t,{pos:[40+k*24,40+k*24]})}return make(t)}
function add(t){const n=compound(t);let s=sel!==null?node(sel):null,d=null;
 if(t==='window'){put(tagAll(n),{p:null,i:S.root.length,pos:n.p.pos});ui.top=n.id}
 else{if(!s){const o=order();s=o[o.length-1]}
  if(!s)d={nw:1,pos:[40,40]};else{for(let c=s,ch=null;c;ch=c,c=par(c.id))if(accepts(c.t,t)){d={p:c.id,i:ch?c.c.indexOf(ch)+1:c.c.length};break}
   if(t==='menu_bar'){let w=s;while(!REGION(w.t))w=par(w.id);if(mbar(w)){toast('このウィンドウにはもうメニューバーがあります');sel=mbar(w).id;selected();return}d={p:w.id,i:0}}
   if(!d)d={p:s.id,fix:1}}
  if(ui.free&&!d.nw&&!d.fix&&!NOPOS.has(t)){let g=node(d.p);while(!REGION(g.t))g=par(g.id);const c=g.c.filter(k=>k.p.pos).length;d={p:d.p,i:node(d.p).c.length,pos:[16+(c%6)*16,40+(c%10)*28]}}
  put(tagAll(n),d)}
 sel=n.id;changed()}
const changed=(key)=>{commit(key);all()};

/* ───── ポインター操作 ───── */
const pt=e=>{const r=cv.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;return{X,Y,x:(X-cam.x)/cam.z,y:(Y-cam.y)/cam.z}};
const ptr=new Map();let lastTap={t:0,id:null};
cv.addEventListener('pointerdown',e=>{cv.classList.add('pt');cv.focus({preventScroll:true});closeEdit(true);const p=pt(e),touch=e.pointerType==='touch';ptr.set(e.pointerId,p);try{cv.setPointerCapture(e.pointerId)}catch{}
 if(ptr.size===2){if(dg?.undo)dg.undo();held=null;const[a,b]=[...ptr.values()];dg={k:'pinch',d:Math.hypot(a.X-b.X,a.Y-b.Y),cx:(a.X+b.X)/2,cy:(a.Y+b.Y)/2};ind=null;guides=[];return}
 mouse=p;if(raf){cancelAnimationFrame(raf);draw()}
 if(e.button===1||space||e.button===0&&e.altKey){dg={k:'pan',p,moved:1};e.preventDefault();return}
 if(e.button!==0)return;
 if(play){const a=[...A].reverse().find(a=>inr(a.q,p.x,p.y));if(rt.pop&&!(a&&a.n===rt.pop.n&&a.x===undefined)){rt.pop=null;redraw();return}
  const o=a&&a.fn(p);if(rt.menu&&(!a||!/^menu/.test(a.n.t)))rt.menu=null;if(a){held=a.n.id;dg={k:'act',move:o&&o.move}}else dg={k:'pan',p};redraw();return}
 const rad=(touch?20:9)/cam.z;for(const[s,x,y]of sel!==null?handles(sel):[])if(onH(p,s,x,y,rad)){const n=node(sel),r=R.get(sel);dg={k:'size',s,p,id:sel,w:r.fw,h:r.fh??r.h,r,p0:structuredClone(n.p),undo(){n.p=this.p0}};return}
 const sr=sbHit(p);if(sr){dg={k:'scroll',...sr,p};return}
 let id=hit(p.x,p.y);if(id===null){dg={k:'pan',p,sel:null};return}
 let grab=id;if(sel!==null&&node(sel)&&node(sel).t!=='window'&&has(node(sel),id)&&inr(['x','y','w','h'].map(k=>R.get(sel)?.[k]??0),p.x,p.y))grab=sel;
 if(touch&&grab!==sel){dg={k:'pan',p,sel:id};return}
 if(!touch&&grab===id&&id!==sel){sel=id;toTop(id);selected()}
 dg={k:'pre',p,id:grab,sel:id}});
const toTop=id=>{let n=node(id);while(n&&par(n.id))n=par(n.id);if(n)ui.top=n.id};
const sbHit=p=>{for(const[id,r]of R)if(r.smax>0&&r.oxx!==undefined&&inr([r.x+r.w-SB,r.y+(r.top||0),SB,r.h],p.x,p.y)&&hit(p.x,p.y)===id&&!(p.y>r.y+r.h-14))return{id,s0:r.scr,max:r.smax,h:r.h-(r.top||0)};return null};
cv.addEventListener('pointermove',e=>{const p=pt(e);if(ptr.has(e.pointerId))ptr.set(e.pointerId,p);mouse=p;
 if(!dg){if(play)redraw();else cur(p);return}
 if(dg.k==='pinch'){if(ptr.size<2)return;const[a,b]=[...ptr.values()],d=Math.hypot(a.X-b.X,a.Y-b.Y),cx=(a.X+b.X)/2,cy=(a.Y+b.Y)/2;cam.x+=cx-dg.cx;cam.y+=cy-dg.cy;zoomAt(d/(dg.d||1),cx,cy);dg.d=d;dg.cx=cx;dg.cy=cy;return}
 const dx=p.X-dg.p?.X,dy=p.Y-dg.p?.Y,far=Math.hypot(dx,dy)>5;
 if(dg.k==='pan'){if(!dg.moved&&!far)return;dg.moved=1;cam.x+=dx;cam.y+=dy;dg.p=p;fitted=false;cv.style.cursor='grabbing';redraw();return}
 if(dg.k==='act'){if(dg.move)dg.move(p);redraw();return}
 if(dg.k==='scroll'){ui.scroll[dg.id]=clamp(dg.s0+(p.y-dg.p.y)*(dg.max+dg.h)/dg.h,0,dg.max);redraw();return}
 if(dg.k==='pre'){if(!far)return;const n=node(dg.id);if(n.t==='window'){if(gp(n,'primary')){dg={k:'pan',p,moved:1};return}dg.k='win'}else dg.k=n.p.pos?'abs':'move';dg.o=(n.p.pos||[0,0]).slice();{const r=R.get(n.id);dg.b=r?[r.x-dg.o[0],r.y-dg.o[1]]:[0,0];dg.off=r?[dg.p.x-r.x,dg.p.y-r.y]:[0,0]}dg.p0=n.p.pos;dg.undo=()=>{if(dg.p0)n.p.pos=dg.p0}}
 if(dg.k==='win'||dg.k==='abs'){const n=node(dg.id);let q=[dg.o[0]+p.x-dg.p.x,dg.o[1]+p.y-dg.p.y];q=smart(n,q,e.altKey);n.p.pos=q;cv.style.cursor='move';live()}
 if(dg.k==='move'){const n=node(dg.id);ind=dropAt(p.x,p.y,n.t,dg.id,ui.free&&!NOPOS.has(n.t)&&dg.off);dg.d=ind;cv.style.cursor=ind?'copy':'not-allowed';redraw()}
 if(dg.k==='size'){const n=node(dg.id),g=v=>Math.max(8,Math.round((ui.grid>1?snap(v):v)));if(dg.s!=='s'){const v=dg.w+p.x-dg.p.x,kd=T[n.t].p.find(s=>s[0]==='width')[2];n.p.width=kd==='w'&&!n.p.pos&&Math.abs(dg.r.x+v-dg.r.wr)<6/cam.z?-1:g(v)}if(dg.s!=='e')n.p.height=g(dg.h+p.y-dg.p.y);live()}});
function smart(n,q,off){guides=[];q=q.map(Math.round);if(off)return q;const r=R.get(n.id),isW=n.t==='window',o=dg.b,xs=[],ys=[];if(!r)return q;
 const push=(x,y,w,h)=>{xs.push(x,x+w/2,x+w);ys.push(y,y+h/2,y+h)};if(isW)push(0,0,S.vp.width,S.vp.height);sibs(n.id).forEach(s=>{const k=R.get(s.id);if(s!==n&&k)push(k.x,k.y,k.w,k.h)});
 const th=6/cam.z,go=(v,sz,l,ax)=>{let b=null;for(const e of[0,sz/2,sz])for(const t of l){const d=t-(v+e);if(Math.abs(d)<th&&(!b||Math.abs(d)<Math.abs(b[0])))b=[d,t]}if(b){guides.push([ax,b[1]]);return Math.round(v+b[0])}return null};
 return[go(q[0]+o[0],r.w,xs,'x'),go(q[1]+o[1],r.h,ys,'y')].map((v,i)=>v===null?snap(q[i]):v-o[i])}
const up=e=>{ptr.delete(e.pointerId);const d=dg;if(!d)return;if(d.k==='pinch'){if(ptr.size===0)dg=null;return}dg=null;held=null;guides=[];cv.style.cursor='';
 if(d.k==='move'){ind=null;if(d.d&&e.type==='pointerup')move(d.id,d.d);else redraw();return}
 if(d.k==='win'||d.k==='abs'||d.k==='size'){commit();all();return}
 if((d.k==='pan'&&!d.moved&&!play)||d.k==='pre'){const s=d.k==='pan'?d.sel:d.sel;if(s===undefined){redraw();return}const now=Date.now(),dbl=now-lastTap.t<380&&lastTap.id===s;lastTap={t:now,id:s};if(s!==sel){sel=s;if(s!==null)toTop(s);selected()}if(dbl&&s!==null)inlineEdit(s)}redraw()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('pointerleave',()=>{if(!dg){mouse={x:-1e5,y:-1e5};if(play)redraw()}});
function cur(p){let c='';for(const[s,x,y]of sel!==null?handles(sel):[])if(onH(p,s,x,y,9/cam.z))c=s==='e'?'ew-resize':s==='s'?'ns-resize':'nwse-resize';cv.style.cursor=space?'grab':c}
cv.addEventListener('wheel',e=>{e.preventDefault();const p=pt(e),k=e.deltaMode?20:1;if(e.ctrlKey||e.metaKey){zoomAt(Math.exp(-clamp(e.deltaY*k,-60,60)*.006),p.X,p.Y);return}
 let id=hit(p.x,p.y);while(id!==null&&id!==undefined){const r=R.get(id);if(r?.smax>0&&!e.shiftKey){ui.scroll[id]=clamp((ui.scroll[id]||0)+e.deltaY*k*.6,0,r.smax);redraw();return}id=par(id)?.id}
 cam.x-=(e.shiftKey?e.deltaY:e.deltaX)*k;cam.y-=(e.shiftKey?0:e.deltaY)*k;fitted=false;redraw()},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());

/* その場編集 */
let edcb=null;const ed=$('edit');
function openEdit(x,y,w,h,v,cb){edcb=cb;ed.hidden=false;ed.value=v;const l=clamp(x*cam.z+cam.x-4,4,Math.max(4,vw-140));Object.assign(ed.style,{left:l+'px',top:clamp(y*cam.z+cam.y-4,4,vh-40)+'px',width:clamp(w*cam.z+8,140,vw-l-4)+'px'});setTimeout(()=>{ed.focus();ed.select()},0)}
function closeEdit(ok){if(ed.hidden)return;ed.hidden=true;const f=edcb;edcb=null;if(ok&&f)f(ed.value)}
ed.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Enter'){closeEdit(true);cv.focus();redraw()}if(e.key==='Escape'){closeEdit(false);cv.focus()}e.stopPropagation()});ed.addEventListener('blur',()=>{closeEdit(true);redraw()});
function inlineEdit(id){const n=node(id),r=R.get(id),k=n.t==='text'?'default_value':T[n.t].keys.has('label')?'label':T[n.t].keys.has('overlay')?'overlay':null;if(!k||!r)return;const q=r.hx!==undefined?{x:r.hx,y:r.hy,w:r.hw}:r;openEdit(q.x,q.y,Math.min(q.w,300),FH,String(gp(n,k)).replace(/\n/g,'\\n'),v=>{n.p[k]=k==='default_value'?v.replace(/\\n/g,'\n'):v;autoFont();changed()})}
function pickColor(n,c){const i=document.createElement('input');i.type='color';i.value=hx(c);i.style.cssText='position:fixed;opacity:0;pointer-events:none';document.body.append(i);i.oninput=()=>{setv(n,[...unhx(i.value),c[3]??255],0);redraw()};i.onchange=()=>i.remove();try{i.click()}catch{}}
const hx=c=>'#'+c.slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join(''),unhx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
let tt;function toast(s){const t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)}
function fired(n,v){const c=gp(n,'callback');if(c)toast(`${c}("${n.tag}", ${v===null||v===undefined?'None':Array.isArray(v)?'('+v.join(', ')+')':typeof v==='number'?+v.toFixed(3):typeof v==='boolean'?(v?'True':'False'):JSON.stringify(v)})`)}
function autoFont(){if(jpFont())return;let j=false;idx.forEach(({n})=>{for(const k in n.p)if(k!=='callback'&&k!=='_path'&&/[^\x00-\xff]/.test(JSON.stringify(n.p[k])))j=true});if(j){S.font.mode='jp';toast('標準フォントは日本語を表示できないため、日本語フォントに切り替えました')}}

/* ───── 編集コマンド ───── */
let clipb=null;
const cmd={
 del(){if(sel===null)return;const n=node(sel),a=sibs(sel),k=a.indexOf(n),p=par(sel);a.splice(k,1);reindex();const nx=a[Math.min(k,a.length-1)];sel=(nx||p)?.id??null;tidy(p);if(!node(sel))sel=p&&node(p.id)?p.id:null;changed()},
 dup(){if(sel===null)return;const n=structuredClone(node(sel));uniq(n);if(n.p.pos)n.p.pos=n.p.pos.map(v=>v+16);const a=sibs(sel);if(n.t==='menu_bar')return;a.splice(a.indexOf(node(sel))+1,0,n);reindex();sel=n.id;toTop(sel);changed()},
 copy(){if(sel!==null){clipb=structuredClone(node(sel));toast(clipb.tag+' をコピーしました')}},
 paste(){if(!clipb)return;const n=uniq(structuredClone(clipb));if(n.t==='window'){n.p.pos=(n.p.pos||[0,0]).map(v=>v+16);S.root.push(n);ui.top=n.id}else{let c=sel!==null?node(sel):S.root[0],ch=null;while(c&&!accepts(c.t,n.t)){ch=c;c=par(c.id)}if(!c||n.t==='menu_bar'&&mbar(c)){toast('ここには貼り付けられません');return}c.c.splice(n.t==='menu_bar'?0:ch?c.c.indexOf(ch)+1:c.c.length,0,n)}reindex();sel=n.id;changed()},
 shift(d){if(sel===null)return;const a=sibs(sel),k=a.indexOf(node(sel)),j=k+d;if(j<0||j>=a.length||a[j].t==='menu_bar'||a[k].t==='menu_bar')return;[a[k],a[j]]=[a[j],a[k]];reindex();changed()},
 wrap(){if(sel===null)return;const n=node(sel);if(!accepts('group',n.t))return;const a=sibs(sel),k=a.indexOf(n),g=tagAll(make('group',{horizontal:true}));if(n.p.pos){g.p.pos=n.p.pos;delete n.p.pos}g.c=[n];if(!g.p.pos&&a[k+1]&&!a[k+1].p.pos&&accepts('group',a[k+1].t))g.c.push(...a.splice(k+1,1));a[k]=g;reindex();sel=g.id;changed()},
 unwrap(){const n=node(sel);if(n?.t!=='group')return;const a=sibs(sel);a.splice(a.indexOf(n),1,...n.c);reindex();sel=n.c[0]?.id??null;changed()},
 up(){const p=par(sel);if(p){sel=p.id;selected()}}};
addEventListener('keydown',e=>{if(e.key==='Tab')cv.classList.remove('pt');if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();if(k===' '&&e.target===cv){space=true;cv.style.cursor='grab';e.preventDefault();return}
 if(m&&k==='z'){e.preventDefault();go(e.shiftKey?1:-1);return}if(m&&k==='y'){e.preventDefault();go(1);return}if(play){if(k==='escape')setPlay(false);return}
 if(m&&k==='d'){e.preventDefault();cmd.dup();return}if(m&&k==='c'&&!String(getSelection())){cmd.copy();return}if(m&&k==='v'){cmd.paste();return}if(m||e.target!==cv&&!$('rows').contains(e.target))return;
 if(k==='delete'||k==='backspace'){e.preventDefault();cmd.del()}else if(k==='escape')cmd.up();else if(k==='f2'||k==='enter'&&e.target===cv){e.preventDefault();if(sel!==null)inlineEdit(sel)}
 else if(k.startsWith('arrow')&&sel!==null){e.preventDefault();const n=node(sel),s=e.shiftKey?10:1,d={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];if(n.p.pos){n.p.pos=[n.p.pos[0]+d[0]*s,n.p.pos[1]+d[1]*s];changed('nudge')}else cmd.shift(d[0]+d[1])}});
addEventListener('keyup',e=>{if(e.key===' '){space=false;cv.style.cursor=''}});
