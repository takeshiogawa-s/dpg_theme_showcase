
/* ───── テーマ ─────
   look() が色と形をすべて決め、キャンバス、Python出力、dpg_yaml.py（同じ計算をPythonで書いたもの）が共通で使う。
   c: 全体の色  p: グラフの色  s: 全体の形  k: 部品の種類ごとの上書き  desk: 画面の背景 */
const M3S={WindowPadding:[12,10],FramePadding:[10,5],ItemSpacing:[8,6],FrameRounding:[4],WindowRounding:[12]},M3SEED=[103,80,164];
const isM3=()=>S.theme.m==='m3',baseSty=()=>isM3()?M3S:STY,sty=()=>({...baseSty(),...S.theme.s});
const colorsOn=()=>isM3()||Object.keys(S.theme.c).some(k=>String(S.theme.c[k])!==String(BASE[k]));
const styDiff=()=>Object.keys(STY).filter(k=>S.theme.s[k]&&String(S.theme.s[k])!==String(baseSty()[k]));
const themeOn=()=>colorsOn()||styDiff().length>0;
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},lum=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]);
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* bgにacを重ねる。文字textが読める濃さ（コントラスト比min以上）を超えたら、読めるところまで薄める */
const tint=(bg,ac,text,most=1,min=4.5)=>{for(let i=Math.round(most*20);i>0;i--){const c=mix(bg,ac,i/20);if(contrast(text,c)>=min)return c}return bg.slice(0,3)};
const inkOn=(bg,first)=>contrast(first,bg)>=4.5?first:[first,[255,255,255],[24,26,28]].reduce((a,b)=>contrast(b,bg)>contrast(a,bg)?b:a);
/* Material 3風の階調。OKLCHで色相と彩度を保ち、明るさ（CIE L*）をtにそろえる。色域を外れるときは彩度を下げる */
function oklch(c){const[r,g,b]=c.map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;return[Math.hypot(A,B),Math.atan2(B,A)]}
function tone(t,c,h){if(t>=100)return[255,255,255];const cs=Math.cos(h),sn=Math.sin(h);
 const at=c=>{let lo=0,hi=1,q;for(let i=0;i<22;i++){const L=(lo+hi)/2,a=c*cs,b=c*sn,l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;q=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];const y=.2126*q[0]+.7152*q[1]+.0722*q[2];if((y>.008856?116*Math.cbrt(y)-16:903.3*y)<t)lo=L;else hi=L}return q};
 const ok=q=>q.every(v=>v>-.0005&&v<1.0005);let q=at(c);if(!ok(q)){let lo=0,hi=c;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(ok(at(m)))lo=m;else hi=m}q=at(lo)}
 return q.map(v=>{v=clamp(v,0,1);return Math.floor((v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)*255+.5)})}
const ramp=seed=>{const[c,h]=oklch(seed),g=c<.02?0:1;return{p:t=>tone(t,g*clamp(c,.135,.19),h),s:t=>tone(t,g*.036,h),n:t=>tone(t,g*.0085,h),v:t=>tone(t,g*.017,h)}};
const plotCols=(c,frame)=>({FrameBg:frame,PlotBg:c.WindowBg,PlotBorder:c.Border,LegendBg:c.WindowBg,LegendBorder:c.Border,LegendText:c.Text,TitleText:c.Text,InlayText:c.Text,AxisText:c.Text,AxisGrid:[...c.Text,50]});
const spread=st=>({...st,GrabRounding:st.FrameRounding,TabRounding:st.FrameRounding,ChildRounding:st.WindowRounding,PopupRounding:st.WindowRounding});
function lookDpg(){const b=BASE,hv=[...b.accent,103],ac=[...b.accent,153],st=sty(),c={Text:b.text,TextDisabled:[128,128,128],WindowBg:b.bg,ChildBg:b.bg,PopupBg:b.bg,Border:b.border,FrameBg:b.frame,FrameBgHovered:hv,FrameBgActive:ac,TitleBg:b.bg,TitleBgActive:mix(b.bg,b.accent,.6),MenuBarBg:b.frame,ScrollbarBg:b.frame,ScrollbarGrab:[82,82,85],CheckMark:ac,SliderGrab:hv,SliderGrabActive:ac,Button:b.button,ButtonHovered:hv,ButtonActive:ac,Header:b.frame,HeaderHovered:hv,HeaderActive:ac,Separator:b.border,ResizeGrip:b.bg,Tab:b.frame,TabHovered:hv,TabActive:ac,PlotLines:ac,PlotHistogram:ac,TableHeaderBg:[48,48,51],TableBorderStrong:[79,79,89],TableBorderLight:[59,59,64],TableRowBgAlt:[...b.text,15]};
 const s=spread(st);if(!st.FrameRounding[0])s.TabRounding=[5];return{c,p:plotCols(c,b.frame),s,k:{},desk:[0,0,0]}}
function lookStd(){const b={...BASE,...S.theme.c},{bg,frame,button,accent:A,text:X,border}=b,st=sty(),on=tint(bg,A,X),c={
 Text:X,TextDisabled:mix(X,bg,.45),WindowBg:bg,ChildBg:bg,PopupBg:bg,Border:border,BorderShadow:[0,0,0,0],FrameBg:frame,FrameBgHovered:tint(frame,A,X,.2),FrameBgActive:tint(frame,A,X,.35),
 TitleBg:bg,TitleBgActive:on,TitleBgCollapsed:bg,MenuBarBg:frame,ScrollbarBg:mix(bg,frame,.5),ScrollbarGrab:mix(frame,X,.22),ScrollbarGrabHovered:mix(frame,X,.34),ScrollbarGrabActive:mix(frame,X,.46),
 CheckMark:A,SliderGrab:tint(frame,A,X,1,3),SliderGrabActive:tint(frame,A,X,1,2.4),Button:button,ButtonHovered:tint(button,A,X,.35),ButtonActive:tint(button,A,X,.6),
 Header:frame,HeaderHovered:tint(frame,A,X,.3),HeaderActive:on,Separator:border,SeparatorHovered:A,SeparatorActive:A,ResizeGrip:mix(bg,border,.7),ResizeGripHovered:A,ResizeGripActive:A,
 Tab:frame,TabHovered:tint(frame,A,X,.4),TabActive:on,TabUnfocused:frame,TabUnfocusedActive:on,PlotLines:A,PlotLinesHovered:A,PlotHistogram:tint(frame,A,X,1,3),PlotHistogramHovered:A,
 TableHeaderBg:mix(bg,frame,.8),TableBorderStrong:border,TableBorderLight:mix(bg,border,.6),TableRowBgAlt:[...X,12],TextSelectedBg:[...A,110],DragDropTarget:A,NavHighlight:A,ModalWindowDimBg:[0,0,0,120]};
 return{c,p:plotCols(c,frame),s:spread(st),k:{mvListbox:{c:{FrameBgHovered:c.HeaderHovered,FrameBgActive:on}}},desk:lum(bg)<.2?mix(bg,[0,0,0],.4):mix(bg,X,.1)}}
function m3Roles(seed,dark){const q=ramp(seed),r=dark?{pri:q.p(80),onPri:q.p(20),priC:q.p(30),fill:q.p(55),secC:q.s(30),onSecC:q.s(90),desk:q.n(6),win:q.n(10),card:q.n(12),bar:q.n(17),field:q.n(22),pop:q.n(17),ink:q.n(90),ink2:q.v(80),line:q.v(60),line2:q.v(30)}
 :{pri:q.p(40),onPri:q.p(100),priC:q.p(90),fill:q.p(45),secC:q.s(90),onSecC:q.s(10),desk:q.n(92),win:q.n(98),card:q.n(96),bar:q.n(94),field:q.n(90),pop:q.n(94),ink:q.n(10),ink2:q.v(30),line:q.v(50),line2:q.v(80)};return r}
function lookM3(){const r=m3Roles(S.theme.seed||M3SEED,S.theme.dark),st=sty(),o=(bg,t,ink=r.ink)=>mix(bg,ink,t),c={
 Text:r.ink,TextDisabled:mix(r.ink,r.win,.5),WindowBg:r.win,ChildBg:r.card,PopupBg:r.pop,Border:r.line2,BorderShadow:[0,0,0,0],FrameBg:r.field,FrameBgHovered:o(r.field,.06),FrameBgActive:o(r.field,.12),
 TitleBg:r.bar,TitleBgActive:r.priC,TitleBgCollapsed:r.bar,MenuBarBg:r.bar,ScrollbarBg:r.win,ScrollbarGrab:r.line2,ScrollbarGrabHovered:r.line,ScrollbarGrabActive:r.ink2,
 CheckMark:r.pri,SliderGrab:r.fill,SliderGrabActive:r.pri,Button:r.secC,ButtonHovered:o(r.secC,.08),ButtonActive:o(r.secC,.16),Header:r.secC,HeaderHovered:mix(r.win,r.pri,.12),HeaderActive:r.secC,
 Separator:r.line2,SeparatorHovered:r.pri,SeparatorActive:r.pri,ResizeGrip:r.line2,ResizeGripHovered:r.pri,ResizeGripActive:r.pri,Tab:r.win,TabHovered:mix(r.win,r.pri,.12),TabActive:r.pri,TabUnfocused:r.win,TabUnfocusedActive:r.pri,
 PlotLines:r.pri,PlotLinesHovered:r.pri,PlotHistogram:r.fill,PlotHistogramHovered:r.pri,TableHeaderBg:r.bar,TableBorderStrong:r.line2,TableBorderLight:r.line2,TableRowBgAlt:[...r.ink,8],TextSelectedBg:[...r.pri,90],DragDropTarget:r.pri,NavHighlight:r.pri,ModalWindowDimBg:[0,0,0,110]},
 pill={FrameBg:r.secC,FrameBgHovered:o(r.secC,.06),FrameBgActive:o(r.secC,.1)},box={FrameBg:r.win,FrameBgHovered:mix(r.win,r.pri,.1),FrameBgActive:mix(r.win,r.pri,.2),Border:r.ink2},slider={c:pill,s:{FrameRounding:[14],GrabRounding:[14],GrabMinSize:[20]}};
 return{c,p:plotCols(c,r.bar),s:{...spread(st),TabRounding:[8],PopupRounding:[Math.min(8,st.WindowRounding[0])]},desk:r.desk,r,k:{
  mvButton:{c:{Button:r.pri,ButtonHovered:mix(r.pri,r.onPri,.12),ButtonActive:mix(r.pri,r.onPri,.22),Text:r.onPri},s:{FrameRounding:[20],FramePadding:[st.FramePadding[0]+6,st.FramePadding[1]]}},
  mvCheckbox:{c:box,s:{FrameBorderSize:[2],FrameRounding:[4]}},mvRadioButton:{c:box,s:{FrameBorderSize:[2]}},
  mvListbox:{c:{FrameBgHovered:o(r.field,.06),FrameBgActive:r.secC}},mvCombo:{c:{Button:r.field,ButtonHovered:o(r.field,.06)}},mvSliderInt:slider,mvSliderFloat:slider,mvProgressBar:{c:pill,s:{FrameRounding:[14]}},mvKnobFloat:{c:pill},
  mvTab:{c:{TabActive:r.secC,TabUnfocusedActive:r.secC}},mvCollapsingHeader:{c:{Header:r.bar,HeaderHovered:o(r.bar,.06),HeaderActive:o(r.bar,.1)}},
  mvLoadingIndicator:{c:{Button:r.pri,ButtonHovered:mix(r.win,r.pri,.35)}}}}}
let lkKey='',lkVal=null;
function look(){const k=JSON.stringify(S.theme);if(k!==lkKey){lkKey=k;lkVal=isM3()?lookM3():colorsOn()?lookStd():lookDpg()}return lkVal}
/* 部品の種類 → Dear PyGuiの定数名 */
const mvName=t=>t==='window'?'mvWindowAppItem':'mv'+t.replace(/(^|_)(\w)/g,(_,a,b)=>b.toUpperCase());
/* 色か見た目を指定したボタンの配色。[通常, 重ねたとき, 押したとき, 文字, 枠線かnull] */
function btnLook(n){const v=gp(n,'_variant'),cc=gp(n,'_color')?.slice(0,3);if(!v&&!cc)return null;const l=look(),win=l.c.WindowBg,m=l.r,q=m&&cc&&ramp(cc),dk=S.theme.dark,fill=(b,x)=>[b,mix(b,x,.12),mix(b,x,.22),x,null];
 if(!v)return fill(cc,inkOn(cc,m?[255,255,255]:l.c.Text));
 if(v==='tonal'){if(m)return cc?fill(tone(dk?30:90,.07,oklch(cc)[1]),tone(dk?90:10,.07,oklch(cc)[1])):fill(m.secC,m.onSecC);const b=mix(win,cc||l.c.CheckMark.slice(0,3),.28);return fill(b,inkOn(b,l.c.Text))}
 const key=m?(cc?q.p(dk?80:40):m.pri):cc||l.c.CheckMark.slice(0,3),x=contrast(key,win)>=4.5?key:l.c.Text;return[[...win.slice(0,3),0],mix(win,key,.12),mix(win,key,.22),x,v==='outlined'?(m?m.line:key):null]}
