'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));

/* ───── 部品の定義  [キー, 表示名, 種類, DPGの既定値, 選択肢] ───── */
const P={label:['label','ラベル','s',''],w:['width','幅','w',0],h:['height','高さ','i',0],hf:['height','高さ','w',0],cb:['callback','コールバック','cb',''],
en:['enabled','有効','b',true],items:['items','項目（1行に1つ）','l',[]]};
const NUM=(k,fmt,extra=[])=>[P.label,P.w,['default_value','初期値',k,0],['min_value','最小','num',0],['max_value','最大','num',100],...(fmt?[['format','書式','s',fmt]]:[]),...extra,P.cb,P.en];
const T={
window:{g:'入れもの',n:'ウィンドウ',box:1,i:{label:'Window',width:360,height:280},p:[P.label,['width','幅','i',0],['height','高さ','i',0],['primary','画面全体に固定','b',false],['no_title_bar','タイトルバーなし','b',false],['no_resize','サイズ変更不可','b',false],['no_move','移動不可','b',false],['no_close','閉じるボタンなし','b',false],['no_collapse','折りたたみなし','b',false],['no_scrollbar','スクロールバーなし','b',false],['modal','モーダル','b',false],['on_close','閉じたとき','cb','']]},
child_window:{g:'入れもの',n:'子ウィンドウ',box:1,i:{width:220,height:120},p:[P.w,P.hf,['border','枠線','b',true],['no_scrollbar','スクロールバーなし','b',false]]},
group:{g:'入れもの',n:'グループ',box:1,quiet:1,i:{horizontal:true},p:[['horizontal','横に並べる','b',false],['horizontal_spacing','横の間隔','i',-1]]},
tab_bar:{g:'入れもの',n:'タブバー',box:1,quiet:1,i:{},p:[['reorderable','並べ替え可','b',false],P.cb]},
tab:{g:'入れもの',n:'タブ',box:1,quiet:1,i:{label:'Tab'},p:[P.label,['closable','閉じるボタン','b',false]]},
collapsing_header:{g:'入れもの',n:'折りたたみ',box:1,quiet:1,i:{label:'Header',default_open:true},p:[P.label,['default_open','最初から開く','b',false],['closable','閉じるボタン','b',false]]},
tree_node:{g:'入れもの',n:'ツリー',box:1,quiet:1,i:{label:'Node',default_open:true},p:[P.label,['default_open','最初から開く','b',false]]},
button:{g:'操作',n:'ボタン',i:{label:'Button'},p:[P.label,P.w,P.h,P.cb,['_color','ボタン色','c',null],['_variant','見た目','e','',[['','塗り'],['tonal','トーン（淡い塗り）'],['outlined','枠線'],['text','文字だけ']]],['small','小さく','b',false],['arrow','矢印ボタン','b',false],['direction','矢印の向き','e',0,[[0,'左','mvDir_Left'],[1,'右','mvDir_Right'],[2,'上','mvDir_Up'],[3,'下','mvDir_Down']]],P.en]},
checkbox:{g:'操作',n:'チェックボックス',i:{label:'Check'},p:[P.label,['default_value','初期値','b',false],P.cb,P.en]},
radio_button:{g:'操作',n:'ラジオボタン',i:{items:['A','B','C'],default_value:'A'},p:[P.items,['default_value','初期値','s',''],['horizontal','横に並べる','b',false],P.cb,P.en]},
combo:{g:'操作',n:'コンボボックス',i:{label:'Combo',items:['A','B','C'],default_value:'A',width:160},p:[P.label,P.w,P.items,['default_value','初期値','s',''],['no_arrow_button','矢印なし','b',false],P.cb,P.en]},
listbox:{g:'操作',n:'リストボックス',i:{label:'List',items:['A','B','C'],default_value:'A',width:160},p:[P.label,P.w,P.items,['default_value','初期値','s',''],['num_items','表示行数','i',3],P.cb,P.en]},
selectable:{g:'操作',n:'選択行',i:{label:'Selectable'},p:[P.label,['default_value','選択状態','b',false],P.cb]},
input_text:{g:'入力',n:'テキスト入力',i:{label:'Text',width:160},p:[P.label,P.w,P.h,['default_value','初期値','m',''],['hint','ヒント','s',''],['multiline','複数行','b',false],['readonly','読み取り専用','b',false],['password','パスワード','b',false],['on_enter','Enterで確定','b',false],P.cb,P.en]},
input_int:{g:'入力',n:'整数入力',i:{label:'Int',width:160},p:NUM('i','',[['step','増減幅','i',1],['min_clamped','最小で制限','b',false],['max_clamped','最大で制限','b',false]])},
input_float:{g:'入力',n:'小数入力',i:{label:'Float',width:160},p:NUM('f','%.3f',[['step','増減幅','f',.1],['min_clamped','最小で制限','b',false],['max_clamped','最大で制限','b',false]])},
slider_int:{g:'入力',n:'スライダー（整数）',i:{label:'Slider',width:160,default_value:50},p:NUM('i','%d',[['clamped','範囲外を禁止','b',false]])},
slider_float:{g:'入力',n:'スライダー（小数）',i:{label:'Slider',width:160,default_value:.5,max_value:1},p:NUM('f','%.3f',[['clamped','範囲外を禁止','b',false]])},
drag_int:{g:'入力',n:'ドラッグ（整数）',i:{label:'Drag',width:160},p:NUM('i','%d',[['speed','変化の速さ','f',1],['clamped','範囲外を禁止','b',false]])},
drag_float:{g:'入力',n:'ドラッグ（小数）',i:{label:'Drag',width:160},p:NUM('f','%0.3f',[['speed','変化の速さ','f',1],['clamped','範囲外を禁止','b',false]])},
knob_float:{g:'入力',n:'つまみ',i:{label:'Knob',default_value:30},p:[P.label,['default_value','初期値','f',0],['min_value','最小','num',0],['max_value','最大','num',100],P.cb,P.en]},
color_edit:{g:'入力',n:'色の入力',i:{label:'Color',width:200,default_value:[0,119,200,255]},p:[P.label,P.w,['default_value','色','c',[0,0,0,255]],['no_alpha','透明度なし','b',false],P.cb,P.en]},
color_picker:{g:'入力',n:'カラーピッカー',i:{label:'Color',width:160,default_value:[0,119,200,255]},p:[P.label,P.w,['default_value','色','c',[0,0,0,255]],['no_side_preview','見本なし','b',false],P.cb]},
date_picker:{g:'入力',n:'カレンダー',i:{_date:''},p:[['_date','日付','d',''],P.cb]},
text:{g:'表示',n:'テキスト',i:{default_value:'Text'},p:[['default_value','文字','m',''],['color','文字色','c',null],['wrap','折り返し幅','i',-1],['bullet','行頭記号','b',false]]},
progress_bar:{g:'表示',n:'進捗バー',i:{default_value:.4,overlay:'40%',width:160},p:[P.w,P.h,['default_value','値（0〜1）','f',0],['overlay','重ねる文字','s','']]},
plot:{g:'表示',n:'グラフ',i:{label:'Plot',height:220,width:-1,_x:'x',_y:'y',_series:['CH1'],_kind:'line',_legend:true},p:[P.label,P.w,P.hf,['_x','横軸名','s',''],['_y','縦軸名','s',''],['_series','系列（1行に1つ）','l',[]],['_kind','種類','e','line',[['line','折れ線'],['scatter','散布図'],['bar','棒']]],['_legend','凡例','b',false],['no_title','タイトルなし','b',false],['equal_aspects','縦横比を固定','b',false]]},
simple_plot:{g:'表示',n:'簡易グラフ',i:{label:'Simple',height:50,width:160,_vals:[.2,.6,.4,.9,.7,.8,.3]},p:[P.label,P.w,P.h,['_vals','値（カンマ区切り）','fl',[]],['overlay','重ねる文字','s',''],['histogram','棒グラフ','b',false]]},
table:{g:'表示',n:'表',i:{_cols:['A','B'],_rows:[['1','2'],['3','4']],_grid:true,row_background:true},p:[['_cols','列名（1行に1つ）','l',[]],['_rows','行（セルはカンマ区切り）','t',[]],['header_row','見出し行','b',true],['_grid','罫線','b',false],['row_background','しま模様','b',false],['resizable','列幅を変更可','b',false]]},
image:{g:'表示',n:'画像',i:{width:240,height:160,_path:''},p:[['width','幅','i',0],['height','高さ','i',0],['_path','画像ファイル','s','']]},
separator:{g:'表示',n:'区切り線',quiet:1,i:{},p:[P.label]},
spacer:{g:'表示',n:'余白',quiet:1,i:{height:12},p:[['width','幅','i',0],['height','高さ','i',0]]},
loading_indicator:{g:'表示',n:'読み込み中',i:{},p:[['style','形','e',0,[[0,'点が回る'],[1,'輪が回る']]],['radius','大きさ','f',3]]},
menu_bar:{g:'メニュー',n:'メニューバー',box:1,quiet:1,i:{},p:[]},
menu:{g:'メニュー',n:'メニュー',box:1,quiet:1,i:{label:'Menu'},p:[P.label]},
menu_item:{g:'メニュー',n:'メニュー項目',i:{label:'Item'},p:[P.label,['shortcut','ショートカット表示','s',''],['check','チェック付き','b',false],['default_value','チェック状態','b',false],P.cb]}
};
for(const[k,t]of Object.entries(T)){t.t=k;t.def=Object.fromEntries(t.p.map(s=>[s[0],s[3]]));t.keys=new Set(t.p.map(s=>s[0]))}
const LEAFTIP=new Set(['button','checkbox','radio_button','combo','listbox','selectable','input_text','input_int','input_float','slider_int','slider_float','drag_int','drag_float','knob_float','color_edit','text','progress_bar','image','simple_plot']);
const REGION=t=>t==='window'||t==='child_window';
const accepts=(p,c)=>{
 if(p===null)return c==='window';if(c==='window')return false;
 if(p==='tab_bar')return c==='tab';if(c==='tab')return false;
 if(p==='menu_bar')return c==='menu'||c==='menu_item';if(p==='menu')return c==='menu'||c==='menu_item';
 if(c==='menu'||c==='menu_item')return false;if(c==='menu_bar')return REGION(p);
 return['window','child_window','group','tab','collapsing_header','tree_node'].includes(p)};

/* ───── 状態 ───── */
const BASE={bg:[37,37,38],frame:[51,51,55],button:[51,51,55],accent:[0,119,200],text:[255,255,255],border:[78,78,78]};
const STY={WindowPadding:[8,8],FramePadding:[4,3],ItemSpacing:[8,4],FrameRounding:[0],WindowRounding:[0]};
const blank=()=>({v:1,seq:1,vp:{title:'My App',width:1000,height:640,clear:[0,0,0],resizable:true},font:{mode:'std',size:18},theme:{c:{},s:{}},opt:{mode:'script',loop:false,embed:true},root:[]});
let S=blank(),sel=null,play=false,rt={val:{},tab:{},open:{},pos:{},closed:{}},ui={free:false,grid:4,tab:{},scroll:{},top:null},idx=new Map();
const reindex=()=>{idx=new Map();const f=(n,pa)=>{idx.set(n.id,{n,pa});n.c.forEach(c=>f(c,n))};S.root.forEach(n=>f(n,null))};
const node=id=>idx.get(id)?.n,par=id=>idx.get(id)?.pa??null,sibs=id=>{const p=par(id);return p?p.c:S.root};
const has=(n,id)=>n.id===id||n.c.some(c=>has(c,id));
const gp=(n,k)=>k in n.p?n.p[k]:T[n.t].def[k];
const tags=()=>new Set([...idx.values()].map(o=>o.n.tag));
const newTag=(t,used=tags())=>{let i=1;while(used.has(t+'_'+i))i++;return t+'_'+i};
function make(t,p={},c=[]){const n={id:S.seq++,t,tag:'',p:{...structuredClone(T[t].i),...p},c};return n}
function tagAll(n){const u=tags();const f=n=>{if(!n.tag||u.has(n.tag))n.tag=newTag(n.t,u);u.add(n.tag);n.c.forEach(f)};f(n);return n}
const strip=n=>({t:n.t,g:n.tag,p:n.p,...(n.c.length?{c:n.c.map(strip)}:{})});
const pack=()=>JSON.stringify({v:1,vp:S.vp,font:S.font,theme:S.theme,opt:S.opt,root:S.root.map(strip)});
function unpack(o){
 if(!o||o.v!==1||!Array.isArray(o.root))throw Error('DPG Designerのデータではありません');
 const s=blank(),used=new Set(),given=new Set();(function g(l){if(Array.isArray(l))for(const m of l)if(m&&typeof m==='object'){if(m.g)given.add(String(m.g));g(m.c)}})(o.root);
 const num=(v,d)=>Number.isFinite(+v)?+v:d,ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 const f=(m,pt)=>{if(!m||!Object.hasOwn(T,m.t)||!accepts(pt,m.t))throw Error('読み込めない部品があります: '+String(m&&m.t).slice(0,40));
  const p={},src=ob(m.p);for(const k of Object.keys(src)){const sp=T[m.t].p.find(s=>s[0]===k),v=src[k];if(k==='pos'&&Array.isArray(v))p.pos=[num(v[0],0),num(v[1],0)];else if(k==='show'&&v===false)p.show=false;else if(k==='tooltip'&&v)p.tooltip=String(v);if(!sp)continue;const[,,kd,d]=sp;
   p[k]=kd==='b'?(typeof v==='string'?!/^(false|no|off|)$/i.test(v):!!v):'i f num w'.split(' ').includes(kd)?num(v,d):kd==='l'?[].concat(v).map(String):kd==='fl'?[].concat(v).map(x=>num(x,0)):kd==='t'?[].concat(v).map(r=>[].concat(r).map(String)):kd==='c'?(Array.isArray(v)?[0,1,2,3].slice(0,v.length>3?4:3).map(i=>clamp(Math.round(num(v[i],255)),0,255)):null):kd==='e'?(sp[4].some(e=>e[0]===v)?v:d):kd==='cb'?ident(v):String(v)}
  let g=String(m.g||'');if(!g||used.has(g))g=newTag(m.t,new Set([...used,...given]));used.add(g);
  if(m.t==='window'&&!p.pos)p.pos=[0,0];const n={id:s.seq++,t:m.t,tag:g,p,c:[]};if(T[m.t].box)n.c=(Array.isArray(m.c)?m.c:[]).map(c=>f(c,m.t));return n};
 s.root=o.root.map(m=>f(m,null));
 const vp=ob(o.vp),th=ob(o.theme),rgb=v=>Array.isArray(v)&&v.length>=3?v.slice(0,3).map(x=>clamp(Math.round(num(x,0)),0,255)):null;
 s.vp={title:String(vp.title??'My App'),width:clamp(num(vp.width,1000),200,8000),height:clamp(num(vp.height,640),150,8000),clear:rgb(vp.clear)||[0,0,0],resizable:vp.resizable!==false};
 s.font={mode:ob(o.font).mode==='jp'?'jp':'std',size:clamp(Math.round(num(ob(o.font).size,18)),8,64)};
 if(th.m==='m3'){s.theme.m='m3';s.theme.seed=rgb(th.seed)||[103,80,164];s.theme.dark=!!th.dark}else for(const k in BASE){const c=rgb(ob(th.c)[k]);if(c)s.theme.c[k]=c}
 for(const k in STY){const v=ob(th.s)[k];if(Array.isArray(v)&&v.length===STY[k].length)s.theme.s[k]=v.map(x=>clamp(Math.round(num(x,0)),0,40))}
 const op=ob(o.opt);s.opt={mode:op.mode==='module'?'module':'script',loop:!!op.loop,embed:op.embed!==false};return s}
const ident=s=>{s=String(s??'').trim().replace(/[^\p{L}\p{N}_]/gu,'_');if(/^\p{N}/u.test(s))s='_'+s;return PYKW.has(s)?s+'_':s};
const PYKW=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield dpg math os main update build_ui setup_font apply_theme load_texture print range'.split(' '));

/* 履歴 */
let hist=[],hi=-1,hk='',ht=0;
function commit(key=''){const j=JSON.stringify(S),now=Date.now();if(hist[hi]===j)return;
 if(key&&key===hk&&now-ht<900&&hi>0)hist[hi]=j;else{hist=hist.slice(Math.max(0,hi-150),hi+1);hist.push(j);hi=hist.length-1}
 hk=key;ht=now;try{localStorage.setItem('dpg-designer',pack())}catch{}
 window.claude?.hot?.snapshot?.(()=>({s:pack()}));btns()}
function go(d){if(hi+d<0||hi+d>=hist.length)return;hi+=d;hk='';S=JSON.parse(hist[hi]);reindex();if(!node(sel))sel=null;try{localStorage.setItem('dpg-designer',pack())}catch{}all()}
