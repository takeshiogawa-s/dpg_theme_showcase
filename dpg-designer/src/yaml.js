
/* ───── YAML出力 ───── */
/* DPGの引数ではない設定（_で始まる内部名）は、YAMLでは読みやすい名前で書く */
const YK={_color:'button_color',_variant:'button_style',_x:'x_label',_y:'y_label',_series:'series',_kind:'series_type',_legend:'legend',_vals:'values',_cols:'columns',_rows:'rows',_grid:'borders',_path:'file',_date:'date'};
const YD=['left','right','up','down'],YC={bg:'background',frame:'frame',button:'button',accent:'accent',text:'text',border:'border'};
const yS=s=>{s=String(s);return/^[\p{L}_][\p{L}\p{N}_ .\/()%°µ²³×・ー-]*$/u.test(s)&&!/ $/.test(s)&&!/^(true|false|yes|no|on|off|null|y|n)$/i.test(s)?s:JSON.stringify(s).replace(/[\x7f-\x9f\u2028\u2029\ufeff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))};
const yN=v=>{const s=String(+v||0);return/e/.test(s)&&!/\./.test(s)?s.replace('e','.0e'):s};
const yL=a=>'['+a.map(v=>typeof v==='number'?yN(v):yS(v)).join(', ')+']';
/* 自動で付いた名前のうち、書いても使い道のないものは省く */
const quietTag=n=>T[n.t].quiet&&new RegExp('^'+n.t+'_\\d+$').test(n.tag)&&!n.p.tooltip&&!n.p.callback&&!(n.t==='tab'&&par(n.id)?.p.callback);
function genY(){const out=[],L=(d,s,id)=>out.push({s:'  '.repeat(d)+s,id});
 L(0,'# '+S.vp.title.replace(/[\r\n]/g,' ')+'（DPG Designerで生成）');L(0,'# 表示するには: python dpg_yaml.py ui.yaml');L(0,'dpg_designer: 1');L(0,'');
 L(0,'viewport:');L(1,'title: '+yS(S.vp.title));L(1,'width: '+S.vp.width);L(1,'height: '+S.vp.height);if(String(S.vp.clear)!=='0,0,0')L(1,'clear_color: '+yL(S.vp.clear));if(!S.vp.resizable)L(1,'resizable: false');
 if(jpFont()){L(0,'');L(0,'font:');L(1,'japanese: true');L(1,'size: '+S.font.size)}
 if(themeOn()){L(0,'');L(0,'theme:');const c=Object.keys(YC).filter(k=>S.theme.c[k]),s=styDiff();
  if(isM3()){L(1,'preset: material3');L(1,'seed: '+yL(S.theme.seed));L(1,'dark: '+!!S.theme.dark)}else if(colorsOn()){L(1,'colors:');c.forEach(k=>L(2,YC[k]+': '+yL(S.theme.c[k])))}
  if(s.length){L(1,'styles:');s.forEach(k=>L(2,k+': '+(S.theme.s[k].length>1?yL(S.theme.s[k]):S.theme.s[k][0])))}}
 L(0,'');if(!S.root.length){L(0,'windows: []');return out}L(0,'windows:');
 const f=(n,d)=>{const id=n.id,K=(k,v)=>L(d+1,k+': '+v,id),pr=n.t==='window'&&gp(n,'primary');L(d,'- type: '+n.t,id);if(!quietTag(n))K('tag',yS(n.tag));
  const sp=T[n.t].p.slice();if(n.p.label)K('label',yS(n.p.label));if(n.p.pos&&!pr)K('pos',yL(n.p.pos.map(Math.round)));
  for(const s of sp){const[k,,kd,def,op]=s;if(k==='label'||pr&&/^(width|height)$/.test(k))continue;const v=gp(n,k);if(v===null||v===undefined||JSON.stringify(v)===JSON.stringify(def))continue;const y=YK[k]||k;
   if(kd==='b')K(y,v?'true':'false');else if('i w f num'.split(' ').includes(kd))K(y,yN(kd==='i'||kd==='w'?Math.round(v):v));else if(kd==='c')K(y,yL(k==='_color'?v.slice(0,3):v));else if(kd==='l'||kd==='fl')K(y,yL(v));
   else if(kd==='t'){K(y,'');out[out.length-1].s=out[out.length-1].s.trimEnd();v.forEach(r=>L(d+2,'- '+yL(r),id))}
   else if(kd==='e')K(y,k==='direction'?YD[v]:String(v));
   else if(kd==='m'&&/\n/.test(v)&&/^[^\s\x00-\x1f\x7f-\x9f][^\x00-\x09\x0b-\x1f\x7f-\x9f\u2028\u2029\ufeff]*[^\s]$/.test(v)){K(y,'|-');v.split('\n').forEach(l=>l?L(d+2,l,id):out.push({s:'',id}))}
   else K(y,yS(v))}
  if(n.p.tooltip)K('tooltip',yS(n.p.tooltip));if(n.p.show===false)K('show','false');
  if(n.c.length){K('children','');out[out.length-1].s=out[out.length-1].s.trimEnd();n.c.forEach(c=>f(c,d+2))}};
 S.root.forEach((n,i)=>{if(i)L(0,'');f(n,1)});return out}
/* YAMLを内部の形に直す。知らないキーはignoredに集めて、あとで知らせる */
let ignored=[];
function fromYaml(o){const bad=m=>{throw Error(m)},ob=v=>v&&typeof v==='object'&&!Array.isArray(v),bl=v=>typeof v==='string'?!/^(false|no|off|)$/i.test(v.trim()):!!v;ignored=[];
 if(!ob(o)||!Array.isArray(o.windows))bad('windows: の一覧が見つかりません。DPG DesignerのYAMLか確認してください');
 const top=(x,ks,at)=>{for(const k of Object.keys(x))if(!ks.includes(k))ignored.push(at+k)};top(o,['dpg_designer','viewport','font','theme','windows'],'');
 const f=(m,at)=>{if(!ob(m))bad(at+' が部品の形になっていません');if(!Object.hasOwn(T,String(m.type)))bad(at+(m.type===undefined?' に type がありません':' の type「'+String(m.type).slice(0,40)+'」は使えません'));const t=T[m.type],name=m.tag!==undefined?String(m.tag):at,p={};
  for(const[k,v]of Object.entries(m)){if(['type','tag','children'].includes(k))continue;if(['pos','tooltip'].includes(k)){p[k]=v;continue}if(k==='show'){p.show=bl(v);continue}
   const i=Object.keys(YK).find(q=>YK[q]===k&&t.keys.has(q))||(t.keys.has(k)&&k[0]!=='_'?k:null);if(!i){ignored.push(name+'.'+k);continue}const kd=t.p.find(s=>s[0]===i)[2];
   p[i]=kd==='b'?bl(v):i==='direction'?Math.max(0,typeof v==='string'?YD.indexOf(v.toLowerCase()):+v):kd==='t'?[].concat(v??[]).map(r=>typeof r==='string'?r.split(/\s*,\s*/):[].concat(r??'')):kd==='d'&&v instanceof Date?v.toISOString().slice(0,10):v??t.def[i]}
  const c=m.children??[];if(!Array.isArray(c))bad(name+' の children は「- type: ...」の並びにしてください');if(c.length&&!t.box)bad(name+'（'+m.type+'）の中には部品を入れられません');
  c.forEach((x,i)=>{if(ob(x)&&Object.hasOwn(T,String(x.type))&&!accepts(m.type,x.type))bad(m.type+' の中に '+x.type+' は入れられません（'+name+'）')});
  return{t:m.type,g:m.tag===undefined?'':String(m.tag),p,c:c.map((x,i)=>f(x,name+' の'+(i+1)+'番目の部品'))}};
 const vp=ob(o.viewport)?o.viewport:{},fo=ob(o.font)?o.font:{},th=ob(o.theme)?o.theme:{},tc=ob(th.colors)?th.colors:{},ts=ob(th.styles)?th.styles:{},c={},s={};
 top(vp,['title','width','height','clear_color','resizable'],'viewport.');top(fo,['japanese','size'],'font.');top(th,['preset','seed','dark','colors','styles'],'theme.');if(th.preset!==undefined&&th.preset!=='material3')bad('theme.preset に使えるのは material3 だけです');const m3=th.preset==='material3',sd=typeof th.seed==='string'&&/^#[0-9a-f]{6}$/i.test(th.seed.trim())?[1,3,5].map(i=>parseInt(th.seed.trim().slice(i,i+2),16)):th.seed;top(tc,Object.values(YC),'theme.colors.');top(ts,Object.keys(STY),'theme.styles.');
 for(const k in YC)if(tc[YC[k]])c[k]=tc[YC[k]];if(Object.keys(c).length)for(const k in BASE)c[k]??=BASE[k];for(const k in ts)s[k]=[].concat(ts[k]);
 o.windows.forEach((w,i)=>{if(ob(w)&&w.type!=='window'&&Object.hasOwn(T,String(w.type)))bad('windows の'+(i+1)+'番目は type: window にしてください')});
 return{v:1,vp:{title:vp.title,width:vp.width,height:vp.height,clear:vp.clear_color,resizable:vp.resizable===undefined||bl(vp.resizable)},font:{mode:bl(fo.japanese)?'jp':'std',size:fo.size},theme:m3?{m:'m3',seed:sd,dark:bl(th.dark),c:{},s}:{c,s},opt:S.opt,root:o.windows.map((w,i)=>f(w,'windows の'+(i+1)+'番目'))}}
