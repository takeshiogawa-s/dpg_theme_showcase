
/* ───── Pythonコード生成 ───── */
const pyS=s=>'"'+String(s).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\n/g,'\\n').replace(/\r/g,'').replace(/\t/g,'\\t')+'"';
const pyF=v=>{v=+v||0;let s=String(v);return/[.e]/.test(s)?s:s+'.0'};
const pyC=c=>'('+c.join(', ')+')',pyL=l=>'['+l.join(', ')+']';
function pyV(kd,v,sp){return kd==='b'?(v?'True':'False'):kd==='i'||kd==='w'?String(Math.round(+v||0)):kd==='f'?pyF(v):kd==='c'?pyC(v):kd==='l'?pyL(v.map(pyS)):kd==='fl'?pyL(v.map(pyF)):kd==='e'?(sp[4].find(e=>e[0]===v)?.[2]?'dpg.'+sp[4].find(e=>e[0]===v)[2]:typeof v==='string'?pyS(v):String(v)):pyS(v)}
const cbs=()=>{const m=new Map();idx.forEach(({n})=>{for(const k of['callback','on_close'])if(n.p[k]&&T[n.t].keys.has(k))m.set(n.p[k],[...(m.get(n.p[k])||[]),n])});return m};
/* DPGがposを受け付けない、または無視する部品。グループで包んで位置を決める */
const NEEDWRAP=new Set(['simple_plot','tab_bar','table','separator','spacer','plot','collapsing_header','tree_node']);
const jpFont=()=>S.font.mode==='jp';
function gen(){
 const out=[],post=[],mod=S.opt.mode==='module';let need={math:0,os:0,btn:0,tex:0,xs:0};
 const L=(d,s,id)=>out.push({s:s?'    '.repeat(d)+s:'',id});
 const call=(d,fn,args,id,withp)=>{const pre=(withp?'with ':'')+fn+'(',suf=withp?'):':')',one=pre+args.join(', ')+suf;
  if(d*4+one.length<=100||!args.length){L(d,one,id);return}
  L(d,pre,id);const j=args.join(', ');if(d*4+4+j.length<=99)L(d+1,j+',',id);
  else{let cur='';for(const a of args){if(cur&&d*4+4+cur.length+a.length+2>96){L(d+1,cur,id);cur=''}cur+=(cur?' ':'')+a+','}L(d+1,cur,id)}
  L(d,suf,id)};
 const args=(n,skip=[])=>{const a=[];for(const sp of T[n.t].p){const[k,,kd0,d]=sp;if(k[0]==='_'||skip.includes(k))continue;const v=gp(n,k);if(v===null||v===undefined||v===''&&d==='')continue;
   if(JSON.stringify(v)===JSON.stringify(d))continue;const kd=kd0==='num'?(/float|knob/.test(n.t)?'f':'i'):kd0;
   if(kd==='cb'){a.push(k+'='+(mod?'cb.':'')+v);continue}a.push(k+'='+pyV(kd,v,sp))}
  if(!quietTag(n))a.splice(T[n.t].keys.has('label')&&a[0]?.startsWith('label=')?1:0,0,'tag='+pyS(n.tag));
  if(n.p.pos)a.push('pos='+pyC(n.p.pos.map(Math.round)));if(n.p.show===false)a.push('show=False');return a};
 const kids=(d,n)=>n.c.forEach(c=>emit(d,c));
 function emit(d,n){const t=n.t,id=n.id;
  if(n.p.pos&&NEEDWRAP.has(t)){const{pos,...p}=n.p;L(d,`with dpg.group(pos=${pyC(pos.map(Math.round))}):`,id);emit(d+1,{...n,p});return}
  if(T[t].box){let sk=[];if(t==='window'){sk=['primary'];if(gp(n,'primary'))sk.push('width','height','no_title_bar','no_resize','no_move','no_close','no_collapse','on_close')}
   let a=args(n,sk);if(t==='window'&&gp(n,'primary'))a=a.filter(x=>!x.startsWith('pos='));
   if(t==='child_window'&&mbar(n))a.push('menubar=True');
   if(n.c.length){call(d,'dpg.'+t,a,id,1);kids(d+1,n)}else call(d,'dpg.add_'+t,a,id);return}
  if(t==='plot'){const ser=gp(n,'_series'),kd=gp(n,'_kind');call(d,'dpg.plot',args(n),id,1);
   if(gp(n,'_legend'))L(d+1,'dpg.add_plot_legend()',id);
   L(d+1,`dpg.add_plot_axis(dpg.mvXAxis, label=${pyS(gp(n,'_x'))}, tag=${pyS(n.tag+'_x')})`,id);
   const ax=`dpg.mvYAxis, label=${pyS(gp(n,'_y'))}, tag=${pyS(n.tag+'_y')}`;
   if(!ser.length){L(d+1,`dpg.add_plot_axis(${ax})`,id);return}need.math=need.xs=1;
   L(d+1,`with dpg.plot_axis(${ax}):`,id);
   ser.forEach((s,i)=>{const b=kd==='bar',x=b?'xs[::10]':'xs';call(d+2,`dpg.add_${kd}_series`,[x,`[math.sin(x${i?' + '+i:''}) for x in ${x}]`,'label='+pyS(s),'tag='+pyS(`${n.tag}_s${i+1}`),...(b?['weight=0.6']:[])],id)});return}
  if(t==='table'){const g=gp(n,'_grid'),a=args(n);if(g)a.push('borders_innerH=True','borders_outerH=True','borders_innerV=True','borders_outerV=True');
   call(d,'dpg.table',a,id,1);const cols=gp(n,'_cols').length?gp(n,'_cols'):['A'],rows=gp(n,'_rows');
   L(d+1,`for name in ${pyL(cols.map(pyS))}:`,id);L(d+2,'dpg.add_table_column(label=name)',id);
   if(rows.length){L(d+1,'for row in [',id);rows.forEach(r=>L(d+2,pyL(cols.map((_,i)=>pyS(r[i]??'')))+',',id));L(d+1,']:',id);L(d+2,'with dpg.table_row():',id);L(d+3,'for cell in row:',id);L(d+4,'dpg.add_text(cell)',id)}return}
  const a=args(n);
  if(t==='date_picker'){const[y,m,dd]=ymd(n);a.push(`default_value={"month_day": ${dd}, "month": ${m-1}, "year": ${y-1900}}`)}
  if(t==='simple_plot')a.push('default_value='+pyL(gp(n,'_vals').map(pyF)));
  if(t==='image'){a.unshift(pyS(n.tag+'_tex'))}
  call(d,'dpg.add_'+t,a,id);
  if(n.p.tooltip&&LEAFTIP.has(t)){L(d,`with dpg.tooltip(${pyS(n.tag)}):`,id);L(d+1,`dpg.add_text(${pyS(n.p.tooltip)})`,id)}
  const bl=t==='button'&&btnLook(n);if(bl){need.btn=1;post.push([n,bl])}}
 /* 本体 */
 const imgs=[...idx.values()].map(o=>o.n).filter(n=>n.t==='image');need.tex=imgs.length;
 L(0,mod?'def build_ui(cb):':'def build_ui():');
 if(mod)L(1,'"""画面を組み立てる。cb はコールバック関数を持つモジュールまたはオブジェクト。"""');
 for(const n of imgs){const a=[pyS(n.tag+'_tex'),gp(n,'width')||240,gp(n,'height')||160];if(gp(n,'_path'))a.push(pyS(gp(n,'_path')));L(1,`load_texture(${a.join(', ')})`,n.id)}
 const at=out.length;
 S.root.forEach((n,i)=>{if(i||imgs.length)L(0,'');emit(1,n)});
 if(need.xs)out.splice(at,0,...(imgs.length?[]:[]),{s:'    xs = [i / 10 for i in range(101)]  # グラフのサンプルデータ'},...(imgs.length?[]:[{s:''}]));
 if(!S.root.length&&!imgs.length)L(1,'pass');
 if(post.length){L(0,'');post.forEach(([n,q])=>call(1,'dpg.bind_item_theme',[pyS(n.tag),`button_theme(${q.filter(Boolean).map(pyC).join(', ')})`],n.id))}
 const body=out.splice(0),custom=themeOn(),H=[];
 const F=(...ls)=>ls.forEach(s=>out.push({s}));
 F(mod?`"""${S.vp.title.replace(/["\\]/g,'')} の画面定義（DPG Designerで生成）`:`"""${S.vp.title.replace(/["\\]/g,'')}（DPG Designerで生成）"""`);
 if(mod)F('','使い方: ロジック側のファイルで','    import ui, sys','    ui.run(sys.modules[__name__])','"""');
 if(need.math)F('import math');if(need.tex||jpFont())F('import os');if(need.math||need.tex||jpFont())F('');
 F('import dearpygui.dearpygui as dpg','');
 if(!mod){const m=cbs();if(m.size){for(const[k,ns]of m){F('');F(`def ${k}(sender, app_data, user_data):`);out[out.length-1].id=ns[0].id;F('    print(sender, app_data)','')}}}
 if(jpFont()){F('','JP_FONTS = [','    "C:/Windows/Fonts/meiryo.ttc",','    "C:/Windows/Fonts/YuGothM.ttc",','    "C:/Windows/Fonts/msgothic.ttc",','    "/System/Library/Fonts/ヒラギノ角ゴシック W3.ttc",','    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",','    "/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf",',']','','',
  'def setup_font(size='+S.font.size+'):','    path = next((p for p in JP_FONTS if os.path.exists(p)), None)','    if path is None:','        print("日本語フォントが見つかりません。JP_FONTS にパスを追加してください。")','        return','    with dpg.font_registry():','        with dpg.font(path, size) as font:','            version = tuple(int(v) for v in dpg.get_dearpygui_version().split(".")[:2])','            if version < (2, 3):  # 2.3以降は文字範囲の指定が不要','                dpg.add_font_range_hint(dpg.mvFontRangeHint_Japanese)','    dpg.bind_font(font)','')}
 if(custom){const l=look(),types=new Set(['mvAll',...[...idx.values()].map(o=>mvName(o.n.t))]),plain={...spread(STY),TabRounding:colorsOn()||sty().FrameRounding[0]?null:[5]},col={},shp={},tup=v=>'('+v.join(', ')+(v.length<2?',':'')+')';
  if(colorsOn())col.mvAll=l.c;const g=Object.fromEntries(Object.entries(l.s).filter(([k,v])=>String(v)!==String(plain[k])));if(Object.keys(g).length)shp.mvAll=g;
  for(const k in l.k)if(types.has(k)){if(l.k[k].c)col[k]=l.k[k].c;if(l.k[k].s)shp[k]=l.k[k].s}
  const dict=(name,o,f)=>{F(`    ${name} = {`);for(const k in o){const it=Object.entries(o[k]).map(([a,b])=>`"${a}": ${f(b)}`),one=`        "${k}": {${it.join(', ')}},`;if(one.length<=100){F(one);continue}F(`        "${k}": {`);let c='';for(const x of it){if(c&&c.length+x.length+14>99){F('            '+c);c=''}c+=(c?' ':'')+x+','}F('            '+c,'        },')}F('    }')};
  const plot=types.has('mvPlot')&&col.mvAll;F('','def apply_theme():');if(Object.keys(col).length)dict('colors',col,pyC);if(plot){const it=Object.entries(l.p).map(([a,b])=>`"${a}": ${pyC(b)}`);F('    plot_colors = {');let c='';for(const x of it){if(c&&c.length+x.length+10>99){F('        '+c);c=''}c+=(c?' ':'')+x+','}F('        '+c,'    }')}if(Object.keys(shp).length)dict('styles',shp,tup);
  const two=Object.keys(col).length&&Object.keys(shp).length;F('    with dpg.theme() as theme:',`        for kind in ${two?'{**colors, **styles}':Object.keys(col).length?'colors':'styles'}:`,'            with dpg.theme_component(getattr(dpg, kind)):');
  if(Object.keys(col).length)F('                for name, color in colors.get(kind, {}).items():','                    dpg.add_theme_color(getattr(dpg, "mvThemeCol_" + name), color)');
  if(plot)F('                if kind == "mvAll":','                    for name, color in plot_colors.items():','                        target = getattr(dpg, "mvPlotCol_" + name)','                        dpg.add_theme_color(target, color, category=dpg.mvThemeCat_Plots)');
  if(Object.keys(shp).length)F('                for name, value in styles.get(kind, {}).items():','                    dpg.add_theme_style(getattr(dpg, "mvStyleVar_" + name), *value)');
  F('    dpg.bind_theme(theme)','')}
 if(need.btn){F('','def button_theme(color, hovered, active, text, border=None):','    with dpg.theme() as theme:','        with dpg.theme_component(dpg.mvButton):','            dpg.add_theme_color(dpg.mvThemeCol_Button, color)','            dpg.add_theme_color(dpg.mvThemeCol_ButtonHovered, hovered)','            dpg.add_theme_color(dpg.mvThemeCol_ButtonActive, active)','            dpg.add_theme_color(dpg.mvThemeCol_Text, text)');
  if(post.some(([,q])=>q[4]))F('            if border:','                dpg.add_theme_color(dpg.mvThemeCol_Border, border)','                dpg.add_theme_color(dpg.mvThemeCol_BorderShadow, (0, 0, 0, 0))','                dpg.add_theme_style(dpg.mvStyleVar_FrameBorderSize, 1)');else out[out.length-7].s=out[out.length-7].s.replace(', border=None','');F('    return theme','')}
 if(need.tex)F('','def load_texture(tag, width, height, path=""):','    """画像を読み込む。無ければ dpg.set_value で書き換えられる灰色のテクスチャを作る。"""','    image = dpg.load_image(path) if path and os.path.exists(path) else None','    with dpg.texture_registry():','        if image:','            dpg.add_static_texture(image[0], image[1], image[3], tag=tag)','        else:','            blank = [0.2, 0.2, 0.2, 1.0] * (width * height)','            dpg.add_dynamic_texture(width, height, blank, tag=tag)','');
 F('');out.push(...body);F('','');
 if(S.opt.loop&&!mod)F('def update():','    """毎フレーム呼ばれる。計測値の更新などをここに書く。"""','','');
 F(mod?'def run(cb):':'def main():','    dpg.create_context()');if(jpFont())F('    setup_font()');if(custom)F('    apply_theme()');F(mod?'    build_ui(cb)':'    build_ui()');
 const vp=['title='+pyS(S.vp.title),'width='+S.vp.width,'height='+S.vp.height];if(!S.vp.resizable)vp.push('resizable=False');if(String(S.vp.clear)!=='0,0,0')vp.push('clear_color='+pyC([...S.vp.clear,255]));
 const vl=`    dpg.create_viewport(${vp.join(', ')})`;if(vl.length<=100)F(vl);else F('    dpg.create_viewport(','        '+vp.join(', ')+',','    )');
 F('    dpg.setup_dearpygui()','    dpg.show_viewport()');const pr=S.root.find(n=>gp(n,'primary'));if(pr){F(`    dpg.set_primary_window(${pyS(pr.tag)}, True)`);out[out.length-1].id=pr.id}
 if(S.opt.loop)F('    while dpg.is_dearpygui_running():',mod?'        cb.update()':'        update()','        dpg.render_dearpygui_frame()');else F('    dpg.start_dearpygui()');
 F('    dpg.destroy_context()');if(!mod)F('','','if __name__ == "__main__":','    main()');
 if(S.opt.embed)F('','# 再編集用データ（DPG Designerの「開く」で読み込めます）','# dpg-designer:v1:'+b64(pack()));
 return out}
const b64=s=>{const b=new TextEncoder().encode(s);let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(r)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
const codeText=()=>gen().map(l=>l.s).join('\n')+'\n';
const ymd=n=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(gp(n,'_date')||'');if(m)return[+m[1],+m[2],+m[3]];const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()]};
