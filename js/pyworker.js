import {loadPyodide} from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';
let py,jedi=false,now=0,answer=null;
const SETUP=`
import sys,io,json,ast,os
os.environ['MPLBACKEND']='AGG'
import warnings
warnings.filterwarnings('ignore',message='.*non-interactive.*')
warnings.filterwarnings('ignore',message='.*deprecated in Matplotlib.*')
_ns={'__name__':'__main__'}
def _show(v):
    if v is None: return None
    pd=sys.modules.get('pandas')
    if pd is not None:
        if isinstance(v,pd.Series): v=v.to_frame()
        if isinstance(v,pd.DataFrame):
            n=len(v); d=v.head(200); nx=d.index.nlevels; nc=d.shape[1]
            if isinstance(d.columns,pd.MultiIndex): d=d.copy(); d.columns=[' / '.join(str(x) for x in c if x!='') for c in d.columns]
            try: d=d.reset_index()
            except ValueError: d=d.rename_axis([f'level_{i}' for i in range(nx)] if nx>1 else 'level_0').reset_index()
            f=lambda x: None if x is None or (not isinstance(x,(list,tuple,dict,set)) and pd.isna(x)) else (x if isinstance(x,(int,float,str,bool)) else (x.item() if hasattr(x,'item') else str(x)))
            return {'cols':[str(c) for c in d.columns],'rows':[[f(x) for x in r] for r in d.itertuples(index=False,name=None)],'total':n,'ix':nx,'nc':nc}
    if hasattr(v,'_repr_html_') and type(v).__module__.startswith('statsmodels'): return {'text':str(v)}
    return {'text':repr(v)}
_disp=[]
def _display(*a):
    for v in a:
        try: _disp.append(_show(v))
        except Exception: _disp.append({'text':repr(v)})
def _ftime(s):
    for u,k in (('s',1),('ms',1e3),('us',1e6),('ns',1e9)):
        if s*k>=1: break
    return f'{s*k:.3g} {u}'
def _timeit(code):
    import timeit,statistics
    t=timeit.Timer(code,globals=_ns); n=1
    while True:
        s=t.timeit(n)
        if s>=0.05 or n>=10**7: break
        n*=10
    r=[x/n for x in t.repeat(1 if s>2 else 5,n)]
    print(f'{_ftime(statistics.mean(r))} \u00b1 {_ftime(statistics.pstdev(r))} per loop (mean \u00b1 std. dev. of {len(r)} runs, {n:,} loops each)')
def _ltime(code):
    import time
    t=time.perf_counter(); v=None
    try: v=eval(compile(code,'<kod>','eval'),_ns)
    except SyntaxError: exec(compile(code,'<kod>','exec'),_ns)
    print('Wall time: '+_ftime(time.perf_counter()-t)); return v
# ---------- Öz papkaları: /home/study ----------
import re as _re,builtins as _bi
_KOK='/home/study'
os.makedirs(_KOK,exist_ok=True)
sys.path.append(_KOK)
_man={}; _qov=set(); _op0=_bi.open; _ld0=os.listdir
# Tərs xətli və C: ilə başlayan yollar: kod işləyəndə yığılan yollar üçün (hazır yazılanları papka.js bağlayır)
def _yol(p,w=False):
    if not isinstance(p,(str,os.PathLike)): return p
    s=os.fspath(p)
    if not isinstance(s,str) or not ('\\\\' in s or _re.match('[A-Za-z]:/',s)): return p
    q=s.replace('\\\\','/')
    if os.path.exists(q): return q
    c=[x for x in q.split('/') if x and not x.endswith(':')]
    for i in range(len(c)):
        t=_KOK+'/'+'/'.join(c[i:])
        if os.path.exists(t): return t
    return _KOK+'/'+c[-1] if w and c and _re.match('[A-Za-z]:/',q) else q
def _open(file,mode='r',*a,**k): return _op0(_yol(file,isinstance(mode,str) and mode[:1] in ('w','a','x')),mode,*a,**k)
_bi.open=io.open=_open
os.listdir=lambda path='.': _ld0(_yol(path))
def _gez():
    f={}; d=set()
    for r,ds,fs in os.walk(_KOK):
        ds[:]=[x for x in ds if x[0]!='.' and x!='__pycache__']; k=r[len(_KOK)+1:]
        if k: d.add(k)
        for x in fs:
            if x[0]=='.': continue
            p=k+'/'+x if k else x
            try: s=os.stat(_KOK+'/'+p)
            except OSError: continue
            f[p]=(s.st_mtime_ns,s.st_size)
    return f,d
def _qeyd(py='[]'):
    f,d=_gez(); _man.clear(); _man.update(f); _qov.clear(); _qov.update(d)
    for p in json.loads(py): sys.modules.pop(p[:-3].replace('/','.'),None)
    import importlib; importlib.invalidate_caches()
# Kodun yaratdığı, dəyişdiyi və sildiyi fayllar
def _deyis():
    f,d=_gez(); r={'put':[p for p,s in f.items() if _man.get(p)!=s],'dirs':sorted(d-_qov),'del':[p for p in _man if p not in f]+sorted(_qov-d)}
    _man.clear(); _man.update(f); _qov.clear(); _qov.update(d)
    return json.dumps(r)
def _usr(): return [(k,v) for k,v in list(_ns.items()) if not k.startswith('_') and k not in ('display','input') and type(v).__name__ not in ('module','function','type')]
def _whos():
    print(f"{'Variable':<16}{'Type':<16}Data/Info"); print('-'*50)
    for k,v in _usr(): print(f"{k:<16}{type(v).__name__:<16}{v.shape if hasattr(v,'shape') else repr(v)[:60]}")
def _ls():
    for f in sorted(os.listdir('.')): print(f)
def _help(n):
    import inspect
    v=eval(n,_ns)
    try: print('Signature: '+n+str(inspect.signature(v)))
    except Exception: print('Type: '+type(v).__name__)
    print('Docstring:'); print((inspect.getdoc(v) or '-')[:3000])
_ask=None
async def _input(p=''):
    r=await _ask(str(p)); print(f'{p}{r}'); return r
# input() brauzerdə cavabı gözləyə bilsin deyə (await _input()) olur; sətir nömrələri dəyişmir
def _inp(src):
    if 'input' not in src: return src
    try: T=ast.parse(src)
    except SyntaxError: return src
    P=[]
    def go(x):
        if isinstance(x,(ast.FunctionDef,ast.Lambda,ast.ClassDef,ast.GeneratorExp,ast.ListComp,ast.SetComp,ast.DictComp)): return
        if isinstance(x,ast.Call) and isinstance(x.func,ast.Name) and x.func.id=='input': P.append((x.lineno,x.col_offset,'(await _')); P.append((x.end_lineno,x.end_col_offset,')'))
        for c in ast.iter_child_nodes(x): go(c)
    go(T)
    L=[l.encode() for l in src.split('\\n')]
    for a,b,t in sorted(P,reverse=True): L[a-1]=L[a-1][:b]+t.encode()+L[a-1][b:]
    return b'\\n'.join(L).decode()
# Anında təklif: yaddakı obyektin adları. Kod işlətmir, yalnız modul daxilinə enir
def _dir(n,col):
    import inspect,types
    a=n.split('.')
    if a[0] not in _ns: return 'null'
    o=_ns[a[0]]
    for x in a[1:]:
        if not isinstance(o,types.ModuleType): return 'null'
        o=getattr(o,x,None)
    if col: return json.dumps([str(c) for c in o.columns][:200] if type(o).__name__=='DataFrame' else [])
    r=[]
    for x in dir(o):
        if x.startswith('_'): continue
        v=inspect.getattr_static(o,x,None)
        r.append([x,'module' if isinstance(v,types.ModuleType) else 'class' if isinstance(v,type) else 'function' if callable(v) or isinstance(v,(classmethod,staticmethod)) else 'property'])
    return json.dumps(r[:600])
# Dəyişən baxışı: səhifə, sıralama, axtarış
def _view(n,off,sort,asc,q):
    import pandas as pd
    v=_ns[n]
    if isinstance(v,pd.Series): v=v.to_frame()
    if not isinstance(v,pd.DataFrame): v=pd.DataFrame(v)
    C=[str(c) for c in v.columns]; info=[[str(v.iloc[:,i].dtype),int(v.iloc[:,i].isna().sum())] for i in range(len(C))]; total=len(v)
    if q:
        m=pd.Series(False,index=range(len(v)))
        for i in range(len(C)): m|=v.iloc[:,i].astype(str).str.contains(q,case=False,regex=False).reset_index(drop=True)
        v=v[m.values]
    if sort is not None and sort>=0:
        s=v.iloc[:,sort].reset_index(drop=True)
        try: o=s.sort_values(ascending=asc,kind='stable')
        except TypeError: o=s.astype(str).sort_values(ascending=asc,kind='stable')
        v=v.iloc[o.index]
    d=v.iloc[off:off+100]
    return json.dumps({'cols':C,'info':info,'total':total,'found':len(v),'ix':[str(x) for x in d.index],'rows':[[None if (not isinstance(x,(list,dict,tuple,set)) and pd.isna(x)) else (x.item() if hasattr(x,'item') else x) for x in r] for r in d.itertuples(index=False,name=None)]},default=str)
async def _run(src,fresh,timed=False):
    global _ns
    if fresh: _ns={'__name__':'__main__'}
    _ns.update(display=_display,_timeit=_timeit,_ltime=_ltime,_whos=_whos,_ls=_ls,_help=_help,_input=_input); _disp.clear()
    src=_inp(src)
    import time
    t0=time.perf_counter()
    from pyodide.code import eval_code_async
    import traceback
    err=None; val=None
    try: val=await eval_code_async(src,_ns,filename='<kod>')
    except BaseException as e:
        tb=traceback.extract_tb(e.__traceback__); ln=[f.lineno for f in tb if f.filename=='<kod>']
        if isinstance(e,SyntaxError): ln=[e.lineno]
        err={'type':type(e).__name__,'msg':str(e),'line':ln[-1] if ln else None}
        t2=[f for f in tb if 'pyodide' not in f.filename and '_pyodide' not in f.filename and f.name not in ('_run','_open')]
        err['tb']=('Traceback (most recent call last):\\n'+''.join(f'  {"Kod" if f.filename=="<kod>" else f.filename.split("site-packages/")[-1]}, line {f.lineno}, in {f.name}\\n'+(f'    {src.splitlines()[f.lineno-1].strip()}\\n' if f.filename=='<kod>' and f.lineno<=len(src.splitlines()) else '') for f in t2[-12:])+type(e).__name__+': '+str(e))[:4000]
    if timed: print('Wall time: '+_ftime(time.perf_counter()-t0))
    figs=[]
    plt=sys.modules.get('matplotlib.pyplot')
    if plt is not None:
        import base64
        for n in plt.get_fignums():
            b=io.BytesIO(); plt.figure(n).savefig(b,format='png',dpi=110,bbox_inches='tight'); figs.append(base64.b64encode(b.getvalue()).decode())
        plt.close('all')
    if val is not None and type(val).__module__.startswith('matplotlib') or isinstance(val,(list,tuple)) and val and type(val[0]).__module__.startswith('matplotlib'): val=None
    c=_ns.get('cavab')
    try: c=None if c is None else (str(c) if not hasattr(c,'item') else str(c.item()))
    except Exception: c=str(c)
    vs=[[k,type(v).__name__,(f'{v.shape}' if hasattr(v,'shape') else repr(v)[:60])] for k,v in _usr()][:60]
    try: shown=_show(val)
    except Exception: shown={'text':repr(val)}
    return json.dumps({'val':shown,'disp':[x for x in _disp if x],'err':err,'figs':figs,'cavab':c,'vars':vs},default=str)
def _complete(src,line,col):
    import jedi
    r=[]
    for c in jedi.Interpreter(src,[_ns]).complete(line,col)[:80]: r.append([c.name,c.type])
    return json.dumps(r)
def _sig(src,line,col):
    import jedi
    s=jedi.Interpreter(src,[_ns]).get_signatures(line,col)
    if not s: return 'null'
    s=s[0]
    return json.dumps({'label':s.to_string(),'params':[p.to_string() for p in s.params],'i':s.index,'doc':s.docstring(raw=True)[:300]})
def _hover(src,line,col):
    import jedi
    r=jedi.Interpreter(src,[_ns]).help(line,col)
    if not r: return 'null'
    d=r[0].docstring(raw=True).split('\\n\\n'); s=r[0].get_signatures()
    return json.dumps({'sig':s[0].to_string() if s else r[0].description,'doc':'\\n\\n'.join(d[:2])[:500]})
`;
// Pyodide-də olmayan saf Python paketləri PyPI-dan gəlir; %pip sətirləri də burada işlənir
const PIP={seaborn:'seaborn',openpyxl:'openpyxl',plotly:'plotly',xlsxwriter:'xlsxwriter',faker:'faker',tabulate:'tabulate'},got=new Set();
// Jupyter magic əmrləri: %time, %timeit, %whos, !ls, ad? Tanınmayanlar buraxılır
const magic=l=>{let m;const q=s=>JSON.stringify(s.trim());if(m=l.match(/^(\s*)%timeit\s+(?:-\w\s*\d+\s+)*(.+)$/))return`${m[1]}_timeit(${q(m[2])})`;if(m=l.match(/^(\s*)%time\s+(.+)$/))return`${m[1]}_ltime(${q(m[2])})`;if(m=l.match(/^(\s*)%whos?\b/))return m[1]+'_whos()';if(m=l.match(/^(\s*)[!%]ls\b/))return m[1]+'_ls()';if(m=l.match(/^(\s*)%pwd\b/))return m[1]+'print("/home/study")';if(m=l.match(/^(\s*)\?{1,2}([A-Za-z_][\w.]*)\s*$/)||l.match(/^(\s*)([A-Za-z_][\w.]*)\?{1,2}\s*$/))return`${m[1]}_help(${q(m[2])})`;return/^\s*(?:%%|[%!])\w+/.test(l)?'#':l};
async function prep(code){const cm=code.match(/^\s*%%timeit\b[^\n]*\n([\s\S]*)$/);if(cm){await prep(cm[1]);return'\n_timeit('+JSON.stringify(cm[1])+')'}const want=[];code=code.split('\n').map(l=>{const m=l.match(/^\s*[%!]?pip3?\s+install\s+(.+)$/);if(m){want.push(...m[1].split(/\s+/).filter(x=>x&&!x.startsWith('-')));return'#'}return magic(l)}).join('\n');for(const m of code.matchAll(/^\s*(?:import|from)\s+(\w+)/gm))if(PIP[m[1]])want.push(PIP[m[1]]);if(/to_excel|read_excel/.test(code))want.push('openpyxl');if(/to_markdown/.test(code))want.push('tabulate');if(/\.xls["']/.test(code))want.push('xlrd');if(/_parquet\b/.test(code))want.push('pyarrow');const Z={messageCallback:()=>{}};await py.loadPackagesFromImports(code,Z);for(const m of code.matchAll(/^\s*(?:import|from)\s+(\w+)/gm)){const f=KOK+'/'+m[1]+'.py';if(py.FS.analyzePath(f).exists)await py.loadPackagesFromImports(py.FS.readFile(f,{encoding:'utf8'}),Z)}if(/\.(plot|hist|boxplot)\b/.test(code)||want.includes('seaborn'))await py.loadPackage(['matplotlib','pandas'],Z);const n=want.filter(x=>!got.has(x));if(n.length){await py.loadPackage('micropip',Z);await py.pyimport('micropip').install(n);n.forEach(x=>got.add(x))}return code}
const KOK='/home/study',ANA='/home/pyodide',MAXF=150e6;let yer=ANA;const yazF=(p,b)=>{if(p.includes('/'))py.FS.mkdirTree(p.slice(0,p.lastIndexOf('/')));py.FS.writeFile(p,b)};
const init=(async()=>{py=await loadPyodide();py.setStdin({error:true});py.runPython(SETUP);py.globals.set('_ask',p=>new Promise(ok=>{answer=ok;postMessage({n:now,ask:p})}))})();
self.onmessage=async({data:{n,op,code,files,line,col,fresh,view,kok,put,dirs,del}})=>{if(op==='answer'){const f=answer;answer=null;return f?.(code)}try{await init;
 if(op==='view')return postMessage({n,r:JSON.parse(py.globals.get('_view')(view.name,view.off,view.sort,view.asc,view.q))});
 if(op==='dir')return postMessage({n,r:JSON.parse(py.globals.get('_dir')(code,!!col))});
 if(op==='init')return postMessage({n,r:py.runPython('sys.version.split()[0]')});
 // Papkadakı fayllar Python-un diskinə yazılır, silinənlər silinir
 if(op==='sinx'){for(const p of del){const f=KOK+'/'+p,a=py.FS.analyzePath(f);if(a.exists)try{py.FS.isDir(a.object.mode)?py.FS.rmdir(f):py.FS.unlink(f)}catch{}}for(const d of dirs)py.FS.mkdirTree(KOK+'/'+d);for(const[p,b]of put)yazF(KOK+'/'+p,new Uint8Array(b));py.globals.get('_qeyd')(JSON.stringify(put.map(x=>x[0]).filter(p=>p.endsWith('.py'))));return postMessage({n,r:true})}
 if(op==='jedi'){if(!jedi){await py.loadPackage(['jedi']);jedi=true}return postMessage({n,r:true})}
 if(op==='warm'){await prep(code);return postMessage({n,r:true})}
 if(op==='sig'||op==='hover'){if(!jedi)return postMessage({n,r:null});return postMessage({n,r:JSON.parse(py.globals.get('_'+op)(code,line,col))})}
 if(op==='complete'){if(!jedi)return postMessage({n,r:[]});return postMessage({n,r:JSON.parse(py.globals.get('_complete')(code,line,col))})}
 const K=kok?KOK:ANA,FL=Object.entries(files||{});for(const[f,t]of FL)yazF(K+'/'+f,t);if(kok&&FL.length)py.globals.get('_qeyd')();if(yer!==K||kok&&fresh){yer=K;py.FS.chdir(K)}
 const timed=/^\s*%%time\b(?!it)/.test(code);code=await prep(code);now=n;let out='',buf='',lt=0;const dec=new TextDecoder();const wr={write:b=>{if(out.length<200000){const s=dec.decode(b,{stream:true});out+=s;buf+=s;const t=performance.now();if(t-lt>40||(out.length<4000&&s.includes('\n'))){postMessage({n,s:buf});buf='';lt=t}}return b.length}};py.setStdout(wr);py.setStderr(wr);
 const f=py.globals.get('_run'),r=JSON.parse(await f(code,!!fresh,timed)),ver=[];
 if(kok){const D=JSON.parse(py.globals.get('_deyis')());r.yeni={dirs:D.dirs,del:D.del,put:[],boyuk:[]};for(const p of D.put){const f=KOK+'/'+p;if(py.FS.stat(f).size>MAXF){r.yeni.boyuk.push(p);continue}const b=py.FS.readFile(f).buffer;ver.push(b);r.yeni.put.push([p,b])}}
 postMessage({n,r:{...r,out}},ver);
}catch(e){postMessage({n,e:String(e.message||e).slice(-1500)})}};
