
/* ───── パネル ───── */
const app=$('app'),mobile=matchMedia('(max-width:959px)'),TABS=[['palette','部品'],['tree','階層'],['props','設定'],['theme','テーマ'],['code','コード'],['help','説明']];
$('tabs').innerHTML=TABS.map(([k,n])=>`<button role="tab" data-t="${k}" id="t-${k}">${n}</button>`).join('');
function setTab(t){app.dataset.tab=t;document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));if(['props','theme','help'].includes(t))setR(t);if(t==='code')codeSoon()}
function setR(t){document.querySelectorAll('#rt button').forEach(b=>b.setAttribute('aria-selected',b.dataset.r===t));for(const k of['props','theme','help'])$(k).hidden=t!==k;if(t==='help')helpP()}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)setTab(b.dataset.t)};$('rt').onclick=e=>{const b=e.target.closest('button');if(b)setR(b.dataset.r)};
$('pal').innerHTML=[...new Set(Object.values(T).map(t=>t.g))].map(g=>`<div class="sec"><h2>${g}</h2><div class="g">${Object.values(T).filter(t=>t.g===g).map(t=>`<button data-add="${t.t}" title="${esc(DOC[t.t].s)}"><b>${t.n}</b><small>${t.t}</small></button>`).join('')}</div></div>`).join('');
$('find').oninput=e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('#pal .sec').forEach(s=>{let v=0;s.querySelectorAll('button').forEach(b=>{b.hidden=!b.textContent.toLowerCase().includes(q);v+=!b.hidden});s.hidden=!v})};
/* パレット: クリックで追加、マウスならドラッグで配置 */
let pd=null;
$('pal').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-add]');if(b&&e.pointerType!=='touch'&&e.button===0)pd={t:b.dataset.add,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!pd)return;if(!pd.g){if(Math.hypot(e.clientX-pd.x,e.clientY-pd.y)<6)return;setPlay(false);pd.g=document.createElement('div');pd.g.id='ghost';pd.g.textContent=T[pd.t].n;document.body.append(pd.g)}
 pd.g.style.left=e.clientX+'px';pd.g.style.top=e.clientY+'px';const p=pt(e);ind=p.X>=0&&p.Y>=0&&p.X<vw&&p.Y<vh?dropAt(p.x,p.y,pd.t,null,ui.free&&!NOPOS.has(pd.t)&&[0,0]):null;redraw()});
addEventListener('pointerup',()=>{if(!pd)return;const d=pd;pd=null;if(d.g){d.g.remove();const at=ind;ind=null;if(at){const n=tagAll(compound(d.t));put(n,at);sel=n.id;toTop(sel);changed()}else redraw();skip=true;setTimeout(()=>skip=false,0)}});
let skip=false;$('pal').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b&&!skip){setPlay(false);add(b.dataset.add)}});

/* 階層 */
function tree(){const h=[],f=(n,d)=>{const l=gp(n,'label')||(n.t==='text'?gp(n,'default_value'):'');h.push(`<button data-id="${n.id}" class="${n.id===sel?'on':''}${n.p.show===false?' off':''}" style="padding-left:${6+d*14}px" title="${esc(l)}"><span>${esc(n.tag)}</span><small>${T[n.t].n}</small></button>`);n.c.forEach(c=>f(c,d+1))};S.root.forEach(n=>f(n,0));
 $('rows').innerHTML=h.join('')||'<p style="padding:0 6px;color:var(--mute)">まだ何もありません。部品から「ウィンドウ」を追加してください。</p>';const o=$('rows').querySelector('.on');if(o){const b=$('rows'),t=o.offsetTop-b.offsetTop;if(t<b.scrollTop||t>b.scrollTop+b.clientHeight-30)b.scrollTop=t-b.clientHeight/2}}
let td=null;
$('rows').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-id]');if(b&&e.pointerType!=='touch'&&e.button===0)td={id:+b.dataset.id,y:e.clientY}});
addEventListener('pointermove',e=>{if(!td||Math.abs(e.clientY-td.y)<5&&!td.on)return;td.on=1;$('rows').querySelectorAll('.up,.dn,.in').forEach(b=>b.classList.remove('up','dn','in'));td.d=null;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#rows [data-id]');if(!b)return;const id=+b.dataset.id,n=node(id),me=node(td.id);if(!n||has(me,id))return;const r=b.getBoundingClientRect(),q=(e.clientY-r.top)/r.height,p=par(id),into=accepts(n.t,me.t),side=accepts(p?.t??null,me.t),k=sibs(id).indexOf(n);
 if(into&&(q>.25&&q<.75||!side)){td.d={p:id,i:n.c.length};b.classList.add('in')}else if(side){td.d={p:p?.id??null,i:k+(q>=.5?1:0),pos:n.t==='window'?me.p.pos:undefined};b.classList.add(q>=.5?'dn':'up')}});
addEventListener('pointerup',()=>{const t=td;td=null;if(t?.on){if(t.d){const n=node(t.id),pos=n.p.pos;move(t.id,{...t.d,pos:t.d.pos||pos})}else tree();skipT=true;setTimeout(()=>skipT=false,0)}});
let skipT=false;$('rows').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b||skipT)return;setPlay(false);sel=+b.dataset.id;toTop(sel);selected();reveal()});
function reveal(){if(raf){cancelAnimationFrame(raf);draw()}let id=sel;for(let g=par(id);g;g=par(g.id)){const r=R.get(id),q=R.get(g.id);if(REGION(g.t)&&r&&q?.smax){if(r.y+r.h>q.y+q.h-8)ui.scroll[g.id]=clamp((q.scr||0)+r.y+Math.min(r.h,q.h/2)-q.y-q.h+16,0,q.smax);else if(r.y<q.y+(q.top||0))ui.scroll[g.id]=clamp((q.scr||0)-(q.y+(q.top||0)-r.y)-8,0,q.smax)}}redraw()}

/* プロパティ */
const fid=k=>'f-'+k.replace(/\W/g,'');
function field(sp,v,n){const[k,l,kd,d,op]=sp,id=fid(k),a=`id="${id}" data-k="${k}" data-kd="${kd}"`;let h;
 if(kd==='b')return`<div class="fld"><span>${l}</span><label><input type="checkbox" ${a} ${v?'checked':''} aria-label="${l}"></label></div>`;
 if(kd==='m'||kd==='l'||kd==='t'){const t=kd==='l'?v.join('\n'):kd==='t'?v.map(r=>r.join(', ')).join('\n'):v;h=`<textarea ${a} rows="${kd==='m'?Math.min(5,Math.max(1,String(t).split('\n').length)):Math.min(8,Math.max(3,v.length+1))}">${esc(t)}</textarea>`}
 else if(kd==='c')h=`<div class="r"><input type="color" ${a} value="${hx(v||[255,255,255])}">${k==='_color'||k==='color'?`<button data-clr="${k}" ${v?'':'hidden'}>既定に戻す</button>`:`<input type="number" min="0" max="255" id="${id}-a" data-k="${k}" data-kd="alpha" value="${v[3]??255}" aria-label="不透明度 0〜255">`}</div>`;
 else if(kd==='e')h=`<select ${a}>${op.map(o=>`<option value="${esc(o[0])}" ${o[0]===v?'selected':''}>${o[1]}</option>`).join('')}</select>`;
 else if(k==='default_value'&&n&&T[n.t].keys.has('items'))h=`<select ${a}>${['',...gp(n,'items')].map(o=>`<option ${o===v?'selected':''} value="${esc(o)}">${esc(o)||'なし'}</option>`).join('')}</select>`;
 else if(kd==='cb')h=`<div class="r"><input type="text" ${a} value="${esc(v)}" placeholder="なし" spellcheck="false" autocapitalize="off">${v?'':`<button data-auto="${k}">作成</button>`}</div>`;
 else if(kd==='d')h=`<input type="date" ${a} value="${esc(v)}">`;
 else if('i f num w'.split(' ').includes(kd))h=`<div class="r"><input type="number" step="${kd==='i'||kd==='w'||n&&/_int$/.test(n.t)?1:'any'}" ${a} value="${v}">${kd==='w'?`<button data-fill="${k}" title="残りの領域いっぱいに伸ばす（-1）">最大</button>`:''}</div>`;
 else h=`<input type="text" ${a} value="${esc(kd==='fl'?v.join(', '):v)}">`;
 return`<div class="fld"><span><label for="${id}" style="display:inline;min-height:0">${l}</label></span>${h}</div>`}
function props(){const e=$('props'),n=sel!==null?node(sel):null;if(!n){e.innerHTML='<p>キャンバスか階層で部品を選ぶと、ここで設定を変えられます。</p><p>部品は左の一覧からドラッグするか、クリックで選択中の場所に追加できます。部品の右側に落とすと横並びになります。</p><p>ダブルクリックで文字を編集、ホイールで移動、Ctrl+ホイールで拡大縮小、Altを押しながらドラッグで視点を動かします。</p>';return}
 const isW=n.t==='window',pos=n.p.pos,free=!NOPOS.has(n.t),pr=isW&&gp(n,'primary'),a=sibs(sel),k=a.indexOf(n);
 e.innerHTML=`<header><b>${T[n.t].n}</b><code>${n.t}</code></header><div class="acts"><button data-c="up" ${par(sel)?'':'disabled'}>親を選択</button><button data-c="-1" ${k>0?'':'disabled'} aria-label="前へ移動">↑</button><button data-c="1" ${k<a.length-1?'':'disabled'} aria-label="後ろへ移動">↓</button><button data-c="dup">複製</button>${accepts('group',n.t)?'<button data-c="wrap" title="次の部品と横に並べる">横並び</button>':''}${n.t==='group'?'<button data-c="unwrap">グループ解除</button>':''}<button data-c="del">削除</button></div>`
 +field(['#tag','タグ','s'],n.tag)
 +(pr?'':isW||pos?`<div class="fld"><span>位置</span><div class="two"><input type="number" id="f-px" data-k="#x" data-kd="i" value="${Math.round(pos?.[0]??0)}" aria-label="X座標"><input type="number" id="f-py" data-k="#y" data-kd="i" value="${Math.round(pos?.[1]??0)}" aria-label="Y座標"></div></div>`:'')
 +T[n.t].p.filter(s=>!(pr&&/^(width|height|no_|modal|on_close|label)/.test(s[0]))&&!(s[0]==='height'&&n.t==='input_text'&&!gp(n,'multiline'))&&!(s[0]==='direction'&&!gp(n,'arrow'))).map(s=>field(s,gp(n,s[0]),n)).join('')
 +(LEAFTIP.has(n.t)?field(['tooltip','ツールチップ','s'],n.p.tooltip||''):'')
 +(free?field(['#free','座標で固定','b'],!!pos):'')+field(['show','表示','b'],n.p.show!==false)}
function readField(i,n){const kd=i.dataset.kd,v=i.value;return kd==='b'?i.checked:kd==='i'||kd==='w'?Math.round(+v||0):kd==='f'||kd==='num'?+v||0:kd==='l'?v.split('\n').map(s=>s.trimEnd()).filter(Boolean):kd==='t'?v.split('\n').filter(s=>s.trim()).map(r=>r.split(/\s*[,、]\s*/)):kd==='fl'?v.split(/[,\s]+/).filter(Boolean).map(Number).filter(Number.isFinite):kd==='c'?[...unhx(v),255]:kd==='cb'?ident(v):kd==='e'?(/^-?\d+$/.test(v)?+v:v):v}
$('props').addEventListener('input',e=>{const i=e.target,k=i.dataset.k,n=sel!==null&&node(sel);if(!k||!n)return;const v=readField(i,n);
 if(k==='#tag'||i.dataset.kd==='cb')return;
 if(k==='#x'||k==='#y'){n.p.pos=n.p.pos||[0,0];n.p.pos[k==='#x'?0:1]=v}
 else if(k==='#free'){if(v){const r=R.get(sel);let g=par(sel);while(!REGION(g.t))g=par(g.id);const q=R.get(g.id);n.p.pos=r&&q?[Math.round(r.x-q.x),Math.round(r.y-q.y+(q.scr||0))-(n.t==='text'?py:0)]:[8,30]}else delete n.p.pos}
 else if(k==='show'){if(v)delete n.p.show;else n.p.show=false}
 else if(k==='tooltip'){if(v)n.p.tooltip=v;else delete n.p.tooltip}
 else if(i.dataset.kd==='alpha')n.p[k]=[...gp(n,k).slice(0,3),clamp(Math.round(+i.value||0),0,255)];
 else if(i.dataset.kd==='c')n.p[k]=[...v.slice(0,3),(gp(n,k)||[])[3]??255];
 else if(k==='primary'){S.root.forEach(w=>delete w.p.primary);if(v){n.p.primary=true;n.p.pos=n.p.pos||[0,0]}}
 else n.p[k]=v;
 autoFont();commit('p'+sel+k);live();tree();if(['b','c'].includes(i.dataset.kd)&&['#free','primary','multiline','arrow','_color','color'].includes(k))props();if(k==='items'){const s=$('f-default_value');if(s){const c=gp(n,'default_value');s.innerHTML=['',...v].map(o=>`<option ${o===c?'selected':''} value="${esc(o)}">${esc(o)||'なし'}</option>`).join('')}}});
$('props').addEventListener('change',e=>{const i=e.target,k=i.dataset.k,n=sel!==null&&node(sel);if(!n)return;
 if(k==='#tag'){const v=i.value.trim(),u=tags();if(v&&v!==n.tag){if(u.has(v)){toast('そのタグは使われています。別の名前にしてください');i.value=n.tag;return}n.tag=v;changed()}else i.value=n.tag}
 else if(i.dataset.kd==='cb'){n.p[k]=ident(i.value);changed()}});
$('props').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=node(sel),d=b.dataset;if(d.c==='1'||d.c==='-1')cmd.shift(+d.c);else if(d.c)cmd[d.c]();else if(d.fill){n.p[d.fill]=-1;changed()}else if(d.clr){n.p[d.clr]=null;changed()}else if(d.auto){n.p[d.auto]=ident((d.auto==='on_close'?'on_close_':'on_')+n.tag.replace(/^(btn|button|chk|win)_(?=\D)/,''));changed()}});

/* 画面・フォント・テーマ */
const PRE=[['DPG標準',{},{}],['グラファイト',{bg:[28,30,33],frame:[46,50,55],button:[60,66,72],accent:[232,112,48],text:[232,234,236],border:[70,75,81]},{FrameRounding:[3],WindowRounding:[4]}],['深い緑',{bg:[20,33,30],frame:[35,54,49],button:[42,70,62],accent:[72,196,142],text:[226,240,234],border:[56,82,75]},{FrameRounding:[2]}],['紙の白',{bg:[246,247,248],frame:[222,227,231],button:[208,215,221],accent:[24,118,190],text:[28,32,36],border:[178,187,195]},{FrameRounding:[3],WindowRounding:[4]}],['ワイン',{bg:[38,22,30],frame:[62,38,50],button:[82,46,63],accent:[226,76,122],text:[246,232,238],border:[98,64,79]},{FrameRounding:[4],WindowRounding:[6]}],['高コントラスト',{bg:[0,0,0],frame:[30,30,30],button:[52,52,52],accent:[0,162,255],text:[255,255,255],border:[190,190,190]},{}]].map(([n,c,s])=>({n,t:{c,s}}));
PRE.splice(1,0,{n:'Material 3 ライト',t:{m:'m3',seed:M3SEED,dark:false,c:{},s:{}}},{n:'Material 3 ダーク',t:{m:'m3',seed:M3SEED,dark:true,c:{},s:{}}});
const SEEDS=[['紫',[103,80,164]],['青',[11,87,208]],['青緑',[0,105,110]],['緑',[56,106,32]],['橙',[139,80,0]],['赤',[179,38,30]]];
/* 見本や計算のために、一時的に別のテーマで関数を動かす */
const withTheme=(t,f)=>{const k=S.theme;S.theme=t;try{return f()}finally{S.theme=k}};
const swatch=t=>withTheme(t,()=>{const l=look(),c=l.c;return[l.desk,c.WindowBg,c.FrameBg,l.k.mvButton?.c.Button||c.Button,isM3()?l.r.priC:c.CheckMark,c.Text]});
/* 画面の背景は、自分で変えていなければテーマに合わせて動かす */
function setTheme(f,force){const d=String(look().desk),own=String(S.vp.clear)!==d;f();if(force||!own){S.vp.clear=look().desk.slice(0,3);const e=$('v-clear');if(e)e.value=hx(S.vp.clear)}}
function themeP(){const b={...BASE,...S.theme.c},st=sty(),R1=(k,l,i,mx)=>`<div class="fld"><span>${l}</span><div class="r"><input type="range" min="0" max="${mx}" id="s-${k}-${i}" data-s="${k}" data-i="${i}" value="${st[k][i]}" aria-label="${l}"><output>${st[k][i]}</output></div></div>`;
 $('theme').innerHTML=`<div class="fld"><span>アプリ名</span><input type="text" id="v-title" data-v="title" value="${esc(S.vp.title)}"></div><div class="fld"><span>画面サイズ</span><div class="two"><input type="number" id="v-width" data-v="width" value="${S.vp.width}" aria-label="幅"><input type="number" id="v-height" data-v="height" value="${S.vp.height}" aria-label="高さ"></div></div><div class="fld"><span>背景色</span><div class="r"><input type="color" id="v-clear" data-v="clear" value="${hx(S.vp.clear)}"></div></div><div class="fld"><span>サイズ変更可</span><label><input type="checkbox" id="v-resizable" data-v="resizable" ${S.vp.resizable?'checked':''} aria-label="サイズ変更可"></label></div>
 <h2>フォント</h2><div class="fld"><span>種類</span><select id="v-font" data-v="font"><option value="std" ${jpFont()?'':'selected'}>標準（英数字のみ、13px）</option><option value="jp" ${jpFont()?'selected':''}>日本語フォント</option></select></div>${jpFont()?`<div class="fld"><span>文字サイズ</span><input type="number" min="8" max="64" id="v-size" data-v="size" value="${S.font.size}"></div><p>コードはWindows、macOS、Linuxの標準的な日本語フォントを順に探して読み込みます。</p>`:''}
 <h2>配色</h2><div class="pre">${PRE.map((p,i)=>`<button data-pre="${i}"><i>${swatch(p.t).map(c=>`<u style="background:rgb(${c.slice(0,3)})"></u>`).join('')}</i><span>${p.n}</span></button>`).join('')}</div>
 ${isM3()?`<div class="fld"><span>基準色</span><div class="r"><input type="color" id="c-seed" data-seed="1" value="${hx(S.theme.seed)}" aria-label="基準色"><span class="sd">${SEEDS.map(([n,c],i)=>`<button data-sd="${i}" title="${n}" aria-label="基準色を${n}にする" style="background:rgb(${c})"></button>`).join('')}</span></div></div><div class="fld"><span>明るさ</span><select id="c-dark" data-dark="1"><option value="" ${S.theme.dark?'':'selected'}>ライト</option><option value="1" ${S.theme.dark?'selected':''}>ダーク</option></select></div><p>基準色から全体の配色を作ります。ボタンは「見た目」で、塗り、トーン、枠線、文字だけの4種類を選べます。</p>`:[['bg','背景'],['frame','入力欄・見出し'],['button','ボタン'],['accent','アクセント'],['text','文字'],['border','枠線']].map(([k,l])=>`<div class="fld"><span>${l}</span><div class="r"><input type="color" id="c-${k}" data-col="${k}" value="${hx(b[k])}" aria-label="${l}"></div></div>`).join('')}
 <h2>形と余白</h2>${R1('FrameRounding','部品の角丸',0,12)+R1('WindowRounding','ウィンドウの角丸',0,14)+R1('WindowPadding','内側の余白 横',0,24)+R1('WindowPadding','内側の余白 縦',1,24)+R1('ItemSpacing','部品の間隔 横',0,24)+R1('ItemSpacing','部品の間隔 縦',1,24)+R1('FramePadding','文字の余白 横',0,16)+R1('FramePadding','文字の余白 縦',1,12)}`}
$('theme').addEventListener('input',e=>{const i=e.target,d=i.dataset;if(d.v){const v=d.v;if(v==='title')S.vp.title=i.value;else if(v==='width'||v==='height'){const q=Math.round(+i.value);if(!(q>=200&&q<=8000))return;S.vp[v]=q;if(fitted)fit()}else if(v==='clear')S.vp.clear=unhx(i.value);else if(v==='resizable')S.vp.resizable=i.checked;else if(v==='font'){S.font.mode=i.value;themeP()}else if(v==='size'){const q=Math.round(+i.value);if(!(q>=8&&q<=64))return;S.font.size=q}}
 else if(d.seed)setTheme(()=>S.theme.seed=unhx(i.value));else if(d.dark)setTheme(()=>S.theme.dark=!!i.value);
 else if(d.col)setTheme(()=>{for(const k in BASE)S.theme.c[k]??=BASE[k];S.theme.c[d.col]=unhx(i.value);if(String(Object.values(S.theme.c))===String(Object.values(BASE)))S.theme.c={}});
 else if(d.s){const a=sty()[d.s].slice();a[+d.i]=+i.value;S.theme.s[d.s]=a;i.nextElementSibling.textContent=i.value}commit('t'+i.id);live()});
$('theme').addEventListener('click',e=>{const b=e.target.closest('[data-pre]'),q=e.target.closest('[data-sd]');if(q){setTheme(()=>S.theme.seed=SEEDS[q.dataset.sd][1].slice());$('c-seed').value=hx(S.theme.seed);changed();return}if(!b)return;const w=overflowing();setTheme(()=>S.theme=structuredClone(PRE[b.dataset.pre].t),1);changed();if(raf){cancelAnimationFrame(raf);draw()}const o=overflowing().filter(t=>!w.includes(t));if(o.length)toast('余白が変わり、中身が収まりきらなくなりました: '+o.slice(0,3).join('、')+(o.length>3?' など':''))});
const overflowing=()=>[...R].filter(([id,r])=>r.smax>0&&node(id)).map(([id])=>node(id).tag);

/* コード */
let ct=0;const codeSoon=()=>{if(!ct)ct=requestAnimationFrame(()=>{ct=0;code()})};
const KW=/("""[^]*?(?:"""|$)|"(?:\\.|[^"\\])*")|(#.*$)|\b(import|as|def|with|for|in|if|else|return|while|not|and|is|None|True|False|pass)\b|\b(\d+(?:\.\d+)?)\b/g;
const hlP=s=>{let o='',i=0;s.replace(KW,(m,a,b,c,d,at)=>{o+=esc(s.slice(i,at))+`<span class="${a?'s':b?'c':c?'k':'n'}">${esc(m)}</span>`;i=at+m.length;return m});return o+esc(s.slice(i))};
const KY=/("(?:\\.|[^"\\])*")|\b(true|false)\b|((?<![\w.])-?\d+(?:\.\d+)?(?:e[-+]?\d+)?(?![\w.]))/g;
const hlY=s=>{if(/^\s*#/.test(s))return`<span class="c">${esc(s)}</span>`;const m=/^(\s*(?:- )?)([A-Za-z_]+)(:.*)$/.exec(s)||[0,'','',s];let o=esc(m[1])+(m[2]?`<span class="k">${m[2]}</span>`:''),i=0;const t=m[3];t.replace(KY,(q,a,b,c,at)=>{o+=esc(t.slice(i,at))+`<span class="${a?'s':b?'k':'n'}">${esc(q)}</span>`;i=at+q.length;return q});return o+esc(t.slice(i))};
const hl=(s,l)=>l==='yaml'?hlY(s):hlP(s);
/* 出力形式 */
const FMT={py:{n:'Pythonコード',g:()=>gen()},yaml:{n:'YAML',g:()=>genY()},load:{n:'YAML用ローダー',g:()=>LOADER.trimEnd().split('\n').map(s=>({s}))}};
let fmtNow='py';const textOf=f=>FMT[f].g().map(l=>l.s).join('\n')+'\n';
function setFmt(f){fmtNow=f;document.querySelectorAll('#fmt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f));document.querySelectorAll('#code [data-for]').forEach(x=>x.hidden=x.dataset.for!==f);try{localStorage.setItem('dpg-designer-fmt',f)}catch{}$('src').scrollTop=0;codeSoon()}
$('fmt').onclick=e=>{const b=e.target.closest('button');if(!b)return;if($('code').classList.contains('min'))$('c-min').click();setFmt(b.dataset.f)};
function code(){if(mobile.matches&&app.dataset.tab!=='code'||$('code').classList.contains('min'))return;const l=FMT[fmtNow].g();$('src').innerHTML=l.map(q=>{const s=q.s.length>400?q.s.slice(0,72)+'…':q.s;return`<div${q.id!==undefined?` data-id="${q.id}"`:''}${q.id===sel&&sel!==null?' class="on"':''}>${hl(s,fmtNow)}</div>`}).join('');
 const o=[...$('src').querySelectorAll('.on')].find(d=>!d.textContent.startsWith('def '));if(o&&!$('src').contains(document.activeElement)){const t=o.offsetTop-$('src').offsetTop,b=$('src');if(t<b.scrollTop+10||t>b.scrollTop+b.clientHeight-40)b.scrollTop=t-b.clientHeight/3}}
$('src').addEventListener('click',e=>{const d=e.target.closest('[data-id]');if(d&&!String(getSelection())&&node(+d.dataset.id)){setPlay(false);sel=+d.dataset.id;toTop(sel);selected();reveal()}});
$('o-mode').onchange=e=>{S.opt.mode=e.target.value;commit();codeSoon()};$('o-loop').onchange=e=>{S.opt.loop=e.target.checked;commit();codeSoon()};$('o-embed').onchange=e=>{S.opt.embed=e.target.checked;commit();codeSoon()};
$('c-min').onclick=()=>{const m=$('code').classList.toggle('min');$('c-min').textContent=m?'コードを表示':'たたむ';$('c-min').setAttribute('aria-expanded',!m);if(!m)codeSoon()};
$('grip').onpointerdown=e=>{const g=e.target,h=$('code').offsetHeight,y=e.clientY;g.setPointerCapture(e.pointerId);g.onpointermove=m=>$('code').style.setProperty('--ch',clamp(h+y-m.clientY,90,innerHeight-220)+'px');g.onpointerup=()=>g.onpointermove=null};

/* 部品の説明 */
function helpP(){const t=ui.help??=sel!==null?node(sel).t:'window',c=ui.helpOf===t&&$('doc');if(!c){const g=[...new Set(Object.values(T).map(x=>x.g))];
 $('help').innerHTML=`<select id="h-type" aria-label="説明を見る部品">${g.map(k=>`<optgroup label="${k}">${Object.values(T).filter(x=>x.g===k).map(x=>`<option value="${x.t}" ${x.t===t?'selected':''}>${x.n}（${x.t}）</option>`).join('')}</optgroup>`).join('')}</select><div class="acts"><button data-h="one">この説明をコピー</button><button data-h="all">全部品をコピー</button><button data-h="save">全部品を保存（.md）</button></div><article id="doc">${mdHtml(mdOf(t))}</article>`;ui.helpOf=t;$('help').scrollTop=0}
 $('help').querySelector('[data-h=save]').hidden=$('b-save').hidden}
$('help').addEventListener('change',e=>{if(e.target.id==='h-type'){ui.help=e.target.value;helpP()}});
$('help').addEventListener('click',async e=>{const k=e.target.closest('button')?.dataset.h;if(!k)return;if(k==='save'){saveFile('widgets.md',mdAll());return}try{await navigator.clipboard.writeText(k==='one'?mdOf(ui.help||'window','##'):mdAll());toast((k==='one'?T[ui.help||'window'].n+'の説明':'全部品の説明')+'をMarkdownでコピーしました')}catch{toast('コピーできませんでした。もう一度押してください')}});

/* 全体の更新 */
const live=()=>{redraw();codeSoon();syncP()};
function syncP(){const n=sel!==null&&node(sel);if(!n)return;const s=(id,v)=>{const e=$(id);if(e&&e!==document.activeElement&&v!==undefined)e.value=v};s('f-width',n.p.width);s('f-height',n.p.height);if(n.p.pos){s('f-px',Math.round(n.p.pos[0]));s('f-py',Math.round(n.p.pos[1]))}}
const btns=()=>{$('b-undo').disabled=hi<=0;$('b-redo').disabled=hi>=hist.length-1};
function selected(){tree();props();redraw();codeSoon();if(mobile.matches&&sel!==null&&!['tree','code','help'].includes(app.dataset.tab))setTab('props');if(sel!==null)ui.help=node(sel).t;if(!$('help').hidden)helpP()}
function all(){reindex();$('o-mode').value=S.opt.mode;$('o-loop').checked=S.opt.loop;$('o-embed').checked=S.opt.embed;tree();props();if(!$('theme').contains(document.activeElement)||document.activeElement.dataset.pre)themeP();redraw();codeSoon();btns()}
function setPlay(v){if(play===v)return;play=v;closeEdit(true);rt={val:{},tab:{...ui.tab},open:{},pos:{},menu:null,pop:null};held=null;$('m-edit').setAttribute('aria-pressed',!v);$('m-play').setAttribute('aria-pressed',v);$('free-l').hidden=v;if(v)toast('操作モード: 部品を実際に触って動きを確かめられます');redraw()}
$('m-edit').onclick=()=>setPlay(false);$('m-play').onclick=()=>setPlay(true);$('b-undo').onclick=()=>go(-1);$('b-redo').onclick=()=>go(1);
$('z-in').onclick=()=>zoomAt(1.25);$('z-out').onclick=()=>zoomAt(.8);$('zoom').onclick=()=>zoomAt(1/cam.z);$('z-fit').onclick=fit;
$('free').onchange=e=>{ui.free=e.target.checked;redraw()};$('grid').onchange=e=>{ui.grid=+e.target.value;redraw()};
$('b-copy').onclick=async()=>{const s=textOf(fmtNow);try{await navigator.clipboard.writeText(s);toast(FMT[fmtNow].n+'をコピーしました（'+s.split('\n').length+'行）')}catch{const t=$('t-open');t.value=s;$('e-open').hidden=true;$('d-open').showModal();t.focus();t.select();toast('自動コピーが使えません。選択された文字をコピーしてください')}};
/* 保存。アーティファクトでは.pyと.yamlを直接保存できないので、ZIPにまとめる */
const CRC=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
function zip(fs){const D=new Date,tm=D.getHours()<<11|D.getMinutes()<<5|D.getSeconds()>>1,dt=(D.getFullYear()-1980)<<9|(D.getMonth()+1)<<5|D.getDate(),E=new TextEncoder,out=[],cd=[];let at=0;
 const rec=f=>{const b=new Uint8Array(f.reduce((a,[n])=>a+n,0)),v=new DataView(b.buffer);let i=0;for(const[n,x]of f){n===2?v.setUint16(i,x,true):v.setUint32(i,x,true);i+=n}return b};
 for(const[name,s]of fs){const n=E.encode(name),d=E.encode(s);let c=~0;for(const x of d)c=CRC[(c^x)&255]^(c>>>8);c=~c>>>0;const m=[[2,20],[2,0x800],[2,0],[2,tm],[2,dt],[4,c],[4,d.length],[4,d.length],[2,n.length],[2,0]],h=rec([[4,0x04034b50],...m]);out.push(h,n,d);cd.push(rec([[4,0x02014b50],[2,20],...m,[2,0],[2,0],[2,0],[4,0],[4,at]]),n);at+=h.length+n.length+d.length}
 const cl=cd.reduce((a,b)=>a+b.length,0);return new Blob([...out,...cd,rec([[4,0x06054b50],[2,0],[2,0],[2,fs.length],[2,fs.length],[4,cl],[4,at],[2,0]])],{type:'application/zip'})}
async function saveFile(name,data){const d=await dl;try{if(d)await d.save({filename:name,data});else{const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'text/markdown'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}}catch(e){if(e?.code!=='declined')toast(e?.code==='rate_limited'?'少し待ってから、もう一度保存してください':'この画面では保存できません。コピーを使ってください')}}
const save=()=>saveFile('dpg-designer.zip',zip([[S.opt.mode==='module'?'ui.py':'main.py',textOf('py')],['ui.yaml',textOf('yaml')],['dpg_yaml.py',textOf('load')],['widgets.md',mdAll()]]));
const dl=window.claude?.use?window.claude.use('downloads').catch(()=>null):Promise.resolve(null);dl.then(d=>{$('b-save').hidden=!d&&!!window.claude?.use;if(!$('help').hidden)helpP()});$('b-save').onclick=save;
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('b-open').onclick=()=>{$('t-open').value='';$('e-open').hidden=true;$('d-open').showModal()};
function load(s){S=s;reindex();sel=null;ui.tab={};ui.scroll={};ui.top=null;setPlay(false);commit();all();fit()}
function parse(t){ignored=[];const m=/dpg-designer:v1:([A-Za-z0-9+/=]+)/.exec(t);if(m)return unpack(JSON.parse(unb64(m[1])));
 if(!t.trim())throw Error('ファイルを選ぶか、中身を貼り付けてください');if(/^\s*(import|from) dearpygui/m.test(t))throw Error('再編集用データが見つかりません。「再編集データを埋め込む」をオンにして出力したPythonか確認してください');
 if(!window.jsyaml)throw Error('YAMLを読む部品をまだ取得できていません。ネットワークを確認して、少し待ってからもう一度開いてください');
 let o;try{o=jsyaml.load(t)}catch(e){throw Error('YAMLを読めません'+(e.mark?'（'+(e.mark.line+1)+'行目）':'')+': '+(e.reason||e.message))}
 return unpack(o&&o.v===1&&o.root?o:fromYaml(o))}
$('go-open').onclick=()=>{const er=$('e-open');try{const s=parse($('t-open').value),q=ignored;load(s);$('d-open').close();toast(q.length?'読み込みました。知らないキーは無視しました: '+q.slice(0,4).join('、')+(q.length>4?' ほか'+(q.length-4)+'件':''):'デザインを読み込みました')}catch(e){er.textContent=e.message;er.hidden=false}};
$('f-open').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('t-open').value=await f.text();$('go-open').click()};

/* ───── テンプレート ───── */
const n_=(t,tag,p={},c=[])=>{const n=make(t,p,c);n.tag=tag;return n};
const TPL=[
['カメラ計測','画像表示、タブ付きの設定、輝度グラフ、結果の表',()=>{S.vp={title:'カメラ計測',width:1100,height:690,clear:[18,20,22],resizable:true};S.font={mode:'jp',size:17};S.theme={c:{},s:{FrameRounding:[3]}};return[
 n_('window','win_camera',{label:'カメラ',pos:[10,10],width:640,height:468,no_close:true},[n_('menu_bar','menu_bar_1',{},[n_('menu','menu_file',{label:'ファイル'},[n_('menu_item','menu_open',{label:'画像を開く',shortcut:'Ctrl+O',callback:'on_open'}),n_('menu_item','menu_save',{label:'保存',shortcut:'Ctrl+S',callback:'on_save'})]),n_('menu','menu_view',{label:'表示'},[n_('menu_item','menu_cross',{label:'中心線',check:true,default_value:true,callback:'on_toggle_cross'})])]),
  n_('group','group_1',{},[n_('button','btn_start',{label:'開始',width:90,callback:'on_start',_color:[28,122,78]}),n_('button','btn_stop',{label:'停止',width:90,callback:'on_stop',_color:[158,48,52]}),n_('button','btn_snap',{label:'撮影',width:90,callback:'on_snap'}),n_('combo','cmb_lens',{label:'対物',items:['5x','10x','20x','50x'],default_value:'10x',width:90,callback:'on_lens'})]),
  n_('image','img_live',{width:612,height:350})]),
 n_('window','win_settings',{label:'設定',pos:[660,10],width:430,height:320,no_close:true},[n_('tab_bar','tab_bar_1',{},[n_('tab','tab_capture',{label:'撮影'},[n_('slider_float','sld_exposure',{label:'露光時間 [ms]',width:230,min_value:.1,max_value:100,default_value:12.5,format:'%.1f',callback:'on_exposure'}),n_('slider_float','sld_gain',{label:'ゲイン [dB]',width:230,min_value:0,max_value:24,default_value:6,format:'%.1f',callback:'on_gain'}),n_('checkbox','chk_auto',{label:'自動露光',default_value:false,callback:'on_auto'}),n_('radio_button','rad_depth',{items:['8 bit','12 bit'],default_value:'8 bit',horizontal:true}),n_('separator','separator_1',{label:'保存'}),n_('input_text','txt_folder',{label:'保存先',default_value:'./capture',width:230}),n_('progress_bar','prg_save',{default_value:.35,overlay:'35%',width:230})]),
  n_('tab','tab_scale',{label:'寸法換算'},[n_('input_float','num_actual',{label:'実寸 [µm]',default_value:100,width:200}),n_('input_float','num_pixels',{label:'画素数 [px]',default_value:412.5,width:200,format:'%.1f'}),n_('button','btn_scale',{label:'換算値を計算',width:200,callback:'on_calc_scale'}),n_('text','lbl_scale',{default_value:'0.2424 µm/px',color:[120,200,255,255]})])])]),
 n_('window','win_profile',{label:'輝度プロファイル',pos:[660,340],width:430,height:340,no_close:true},[n_('plot','plt_profile',{label:'',no_title:true,height:-1,_x:'位置 [px]',_y:'輝度',_series:['行','列']})]),
 n_('window','win_result',{label:'測定結果',pos:[10,486],width:640,height:194,no_close:true},[n_('table','tbl_result',{_cols:['項目','測定値','判定'],_rows:[['線幅','24.8 µm','OK'],['間隔','50.3 µm','OK'],['傾き','0.12°','OK'],['焦点','0.86','要確認']]})])]}],
['シリアルモニタ','1画面固定、左に接続設定、右に受信ログ',()=>{S.vp={title:'Serial Monitor',width:900,height:560,clear:[0,0,0],resizable:true};return[n_('window','win_main',{label:'Serial Monitor',pos:[0,0],primary:true,width:900,height:560},[n_('group','group_1',{},[n_('child_window','pnl_left',{width:240,height:-1},[n_('separator','separator_1',{label:'Port'}),n_('combo','cmb_port',{label:'Port',items:['COM3','COM4','COM5'],default_value:'COM3',width:150}),n_('combo','cmb_baud',{label:'Baud',items:['9600','115200','921600'],default_value:'115200',width:150}),n_('group','group_2',{},[n_('button','btn_open',{label:'Open',width:71,callback:'on_open',_color:[24,110,72]}),n_('button','btn_close',{label:'Close',width:71,callback:'on_close_port'})]),n_('separator','separator_2',{label:'View'}),n_('checkbox','chk_scroll',{label:'Auto scroll',default_value:true}),n_('checkbox','chk_time',{label:'Timestamp',default_value:true}),n_('radio_button','rad_view',{items:['ASCII','HEX'],default_value:'ASCII',horizontal:true}),n_('spacer','spacer_1',{height:8}),n_('button','btn_clear',{label:'Clear log',width:-1,callback:'on_clear'})]),
  n_('group','group_3',{horizontal:false},[n_('input_text','txt_log',{label:'',multiline:true,readonly:true,width:-1,height:470,default_value:'[12:04:31.208] boot ok\n[12:04:31.215] adc: 3 channels\n[12:04:32.001] temp=24.6'}),n_('group','group_4',{},[n_('input_text','txt_send',{label:'',hint:'command',width:480,on_enter:true,callback:'on_send'}),n_('button','btn_send',{label:'Send',width:-1,callback:'on_send'})])])])])]}],
['設定ダイアログ','見出しごとに折りたたむ設定画面',()=>{S.vp={title:'Settings',width:560,height:560,clear:[30,32,35],resizable:true};return[n_('window','win_settings',{label:'Settings',pos:[40,30],width:480,height:490},[n_('collapsing_header','hdr_general',{label:'General',default_open:true},[n_('input_text','txt_name',{label:'Name',width:260,default_value:'device-01'}),n_('combo','cmb_lang',{label:'Language',items:['Japanese','English'],default_value:'Japanese',width:260}),n_('checkbox','chk_start',{label:'Start with system'})]),n_('collapsing_header','hdr_display',{label:'Display',default_open:true},[n_('slider_int','sld_bright',{label:'Brightness',width:260,default_value:70,format:'%d %%'}),n_('color_edit','col_accent',{label:'Accent',width:260})]),n_('collapsing_header','hdr_adv',{label:'Advanced',default_open:true},[n_('input_int','num_retry',{label:'Retry',width:160,default_value:3}),n_('drag_float','drg_timeout',{label:'Timeout [s]',width:160,default_value:1.5,format:'%.1f'})]),n_('spacer','spacer_1',{height:10}),n_('group','group_1',{},[n_('button','btn_ok',{label:'OK',width:110,callback:'on_ok'}),n_('button','btn_cancel',{label:'Cancel',width:110,callback:'on_cancel'})])])]}],
['部品の見本','使える部品を一通り並べたもの',()=>{S.vp={title:'Widgets',width:1180,height:720,clear:[0,0,0],resizable:true};const all=(ts,x,w,l)=>n_('window','win_'+l.toLowerCase(),{label:l,pos:[x,10],width:w,height:700},ts.map(t=>{const n=compound(t);return n}));return[
 all(['button','checkbox','radio_button','combo','listbox','selectable','input_text','input_int','input_float','slider_int','slider_float','drag_int','drag_float','knob_float','color_edit'],10,340,'Inputs'),
 all(['text','progress_bar','separator','plot','simple_plot','table','image'],360,400,'Display'),(()=>{const w=all(['menu_bar','tab_bar','tree_node','child_window','date_picker','color_picker','loading_indicator'],770,400,'Containers');w.c[1].c[0].c=[make('text',{default_value:'Tab content'}),make('group',{},[make('button',{label:'Left'}),make('button',{label:'Right'}),make('text',{default_value:'same row'})])];w.c[2].c=[make('text',{default_value:'Child item'})];w.c[3].c=[make('text',{default_value:'In child window'})];return w})()]}],
['空の画面','ウィンドウ1つから始める',()=>[n_('window','win_main',{label:'Main',pos:[40,40],width:420,height:320})]]];
const TPLCAT=['計測・制御','画像','ツール','画面の雛形','そのほか'];
['計測・制御','ツール','ツール','そのほか','画面の雛形'].forEach((c,i)=>TPL[i][3]=c);TPL[0][3]='画像';
MORE().forEach(t=>TPL.push(t));
$('tpls').innerHTML=TPLCAT.map(c=>`<h4>${c}</h4><div class="tg">${TPL.map((t,i)=>t[3]===c?`<button data-i="${i}"><canvas id="th-${i}" width="480" height="312" aria-hidden="true"></canvas><b>${t[0]}</b><span>${t[1]}</span></button>`:'').join('')}</div>`).join('');
/* テンプレートのデザインを作って返す。keepがあれば、その配色に置き換える */
function buildTpl(i,opt,keep){S=blank();if(opt)S.opt=opt;const r=TPL[i][2]();S.root=r;if(keep){S.theme=structuredClone(keep);S.vp.clear=look().desk.slice(0,3)}const u=new Set(),named=n=>{if(n.tag)u.add(n.tag);n.c.forEach(named)};r.forEach(named);const f=n=>{if(!n.tag){n.tag=newTag(n.t,u);u.add(n.tag)}n.c.forEach(f)};r.forEach(f);reindex();return S}
function useTpl(i,keep){load(buildTpl(i,S.opt,keep&&S.theme))}
/* 一覧の縮小画像。編集用のキャンバスを借りて1枚ずつ描き、終わったら元に戻す */
let thumbed=false;
function thumbs(){if(thumbed||!gl)return;thumbed=true;const k={S,sel,ui,play,rt,cam,vw,vh,dpr,desk,dg,ind,guides,w:cv.width,h:cv.height},W0=240,H0=156;
 try{sel=null;play=false;dg=ind=null;guides=[];rt={val:{},tab:{},open:{},pos:{},closed:{}};vw=W0;vh=H0;dpr=2;cv.width=W0*2;cv.height=H0*2;desk=rgbOf($('tpls').querySelector('button'));
  TPL.forEach((t,i)=>{buildTpl(i);ui={free:false,grid:1,tab:{},scroll:{},top:null};const z=Math.min(W0/S.vp.width,H0/(S.vp.height+24));cam={x:(W0-S.vp.width*z)/2,y:(H0-(S.vp.height+24)*z)/2+24*z,z};again=false;draw();if(again)draw();$('th-'+i).getContext('2d').drawImage(cv,0,0)})}
 finally{({S,sel,ui,play,rt,cam,vw,vh,dpr,desk,dg,ind,guides}=k);cv.width=k.w;cv.height=k.h;reindex();draw()}}
$('b-tpl').onclick=()=>{$('d-tpl').showModal();$('tpls').scrollTop=0;requestAnimationFrame(()=>{try{thumbs()}catch(e){console.error(e)}})};
$('tpls').onclick=e=>{const b=e.target.closest('[data-i]');if(b){useTpl(+b.dataset.i,$('k-theme').checked);$('d-tpl').close()}};

/* ───── 起動 ───── */
{const c=$('brand').getContext('2d'),im=c.createImageData(84,14);[...'DPG Designer'].forEach((ch,i)=>{const g=fidx(ch);for(let y=0;y<14;y++)for(let x=0;x<7;x++)if(FONT[g*14+y]&(128>>x)){const k=(y*84+i*7+x)*4;im.data.fill(255,k,k+4)}});c.putImageData(im,0,0)}
const looks=()=>{desk=rgbOf($('stage'));redraw()};
function start(d){initGL();resize();new ResizeObserver(resize).observe($('stage'));looks();new MutationObserver(looks).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',looks);
 setTab('palette');setR('props');try{const f=localStorage.getItem('dpg-designer-fmt');if(FMT[f])setFmt(f)}catch{}$('grid').value=ui.grid;let s=null;for(const j of[d?.s,(()=>{try{return localStorage.getItem('dpg-designer')}catch{return null}})()])if(!s&&j)try{s=unpack(JSON.parse(j))}catch{}
 if(s){S=s;reindex();commit();all();fit()}else{useTpl(0);hist=hist.slice(-1);hi=0;sel=[...idx.values()].find(o=>o.n.tag==='sld_exposure').n.id;all()}
 document.fonts?.ready?.then(redraw)}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
