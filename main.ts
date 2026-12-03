import{mkdirSync as j,readdirSync as k,readFileSync as q,writeFileSync as u}from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const[d0,va,rf,na,nb,nu,ci]='#DIV/0!,#VALUE!,#REF!,#NAME?,#N/A,#NUM!,#CIRC!'.split(',').map(e=>({e}));
const X=v=>v?.e;
const U=v=>typeof v=='number',S=v=>typeof v=='string',F=v=>typeof v=='boolean';
const R=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(U(v))return v;if(v==null)return 0;if(X(v))return v;if(F(v))return+v;const m=R.exec(v);return m==null?va:m[2]?m[1]/100:+m[1]};
const T=v=>S(v)?v:v==null?'':X(v)?v:F(v)?v?'TRUE':'FALSE':''+(+v.toPrecision(15));
const B=v=>F(v)?v:X(v)?v:v==null?!1:U(v)?v!=0:/^TRUE$/i.test(v)?!0:/^FALSE$/i.test(v)?!1:va;
const K=v=>U(v)?0:S(v)?1:2;
const D=(v,t)=>v==null?[0,'',!1][K(t)]:v;
const Z=(a,b)=>{a=D(a,b);b=D(b,a);const r=K(a),s=K(b);if(r!=s)return r<s?-1:1;if(r==1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const G=x=>isFinite(x)?x:nu;
const W=v=>X(v)?v:Math.trunc(v);
const A=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const Y=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function Q(src){
const ts=[];let m;Y.lastIndex=0;
while(m=Y.exec(src))ts.push(m);
let i=0;const op=v=>ts[i]?.[5]==v;
const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=[7,ts[i++][5],a,n()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return[0,+t[1]];
if(t[2])return[0,t[2].slice(1,-1).replace(/""/g,'"')];
if(t[3]){const[p,q=p]=t[3].replace(/\$/g,'').split(':').map(s=>A(s)),[a,b]=p,[c,d]=q;return p==q?[1,a,b]:[2,a<c?a:c,b<d?b:d,a>c?a:c,b>d?b:d]}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return w=='TRUE'?[0,!0]:w=='FALSE'?[0,!1]:[3,w];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return[6,w,a]}
const e=cmp();i++;return e};
const un=()=>(op('-')||op('+')?[4,ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=[5,a];return a};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<><><=>=');
return cmp()}
function V(text){
const cells=new Map(),refs=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=A(ref),x={c,r};
if(s[0]=='='){x.ast=Q(s.slice(1));refs.push(ref)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?!0:s=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const deps=new Map();
const col=(n,s)=>{const k=n[0];if(k==1)s.add(n[2]*32+n[1]);else if(k==2)for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)s.add(r*32+c);else if(k==7){col(n[2],s);col(n[3],s)}else if(k==6)n[2].forEach(a=>col(a,s));else if(k>3)col(n[k==5?1:2],s);return s};
for(const f of cells.values())if(f.ast)deps.set(f.r*32+f.c,col(f.ast,new Set()))
const circ=new Set();
for(const k of deps.keys()){const s=new Set([k]),t=[...deps.get(k)];while(t.length){const w=t.pop();if(w==k){circ.add(k);break}if(!s.has(w)){s.add(w);t.push(...deps.get(w)||[])}}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(circ.has(r*32+c))return ci;if(x.v===void 0)x.v=ev(x.ast)??0;return x.v};
const rect=n=>n[0]==2?n:n[0]==1?[2,n[1],n[2],n[1],n[2]]:null;
const cellsOf=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rect(x);for(const v of q?cellsOf(q):[N(ev(x))]){if(X(v))return v;if(U(v))o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||X(x)||X(v)||K(x)!=K(v))continue;const o=Z(x,v);if(o==0&&t==0)return k;if(t){if(o*t<=0)f=k;else break}}return f};
const ex=(a,h)=>{const x=nums(a);if(X(x))return x;let m=x[0]||0;for(const v of x)if(h?v>m:v<m)m=v;return m};
const I=x=>W(N(ev(x)));
const side=(a,l)=>{const t=T(ev(a[0]));if(X(t))return t;const n=a.length==2?I(a[1]):1;if(X(n))return n;if(n<0)return va;return l?t.slice(0,n):n==0?'':t.slice(-n)};
const part=(a,k)=>{let n=I(a[0]);if(X(n))return n;if(n<61||n>2958465)return nu;return +new Date((n-25569)*864e5).toISOString().slice(0,10).split('-')[k]};
const H={
SUM:a=>{const x=nums(a);return X(x)?x:G(x.reduce((s,v)=>s+v,0))},
AVERAGE:a=>{const x=nums(a);return X(x)?x:x.length?G(x.reduce((s,v)=>s+v,0)/x.length):d0},
MIN:a=>ex(a,0),
MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);for(const v of q?cellsOf(q):[ev(x)])if(U(v))n++;else if(!q&&(F(v)||(S(v)&&!X(N(v)))))n++}return n},
IF:[a=>{const c=B(ev(a[0]));if(X(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):!1},2,3],
VLOOKUP:[a=>{const v=ev(a[0]);if(X(v))return v;if(v==null)return nb;const q=rect(a[1]);if(!q)return va;const c=I(a[2]);if(X(c))return c;const p=a.length==4?B(ev(a[3])):!0;if(X(p))return p;if(c<1)return va;if(c>q[3]-q[1]+1)return rf;const k=look(v,cellsOf([2,q[1],q[2],q[1],q[4]]),+p);if(k<0)return nb;return get(q[1]+c-1,q[2]+k)},3,4],
INDEX:[a=>{const q=rect(a[0]);if(!q)return va;let r=I(a[1]);if(X(r))return r;let c=1;if(a.length==3){c=I(a[2]);if(X(c))return c}else if(q[2]==q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return va;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return rf;return get(q[1]+c-1,q[2]+r-1)},2,3],
MATCH:[a=>{const v=ev(a[0]);if(X(v))return v;if(v==null)return nb;const q=rect(a[1]);if(!q)return va;let t=1;if(a.length==3){t=I(a[2]);if(X(t))return t;t=Math.sign(t)}if(q[2]!=q[4]&&q[1]!=q[3])return nb;const k=look(v,cellsOf(q),t);return k<0?nb:k+1},2,3],
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cellsOf(q):[ev(x)]){const t=T(v);if(X(t))return t;s+=t}}return s},
LEFT:[a=>side(a,!0),1,2],
RIGHT:[a=>side(a,!1),1,2],
LEN:[a=>{const t=T(ev(a[0]));return X(t)?t:t.length},1,1],
DATE:[a=>{const p=[];for(const x of a){const v=I(x);if(X(v))return v;p.push(v)}if(p[0]<1900||p[0]>9999)return nu;const s=(Date.UTC(p[0],p[1]-1,p[2])+25569*864e5)/864e5;return s>=61&&s<=2958465?s:nu},3,3],
YEAR:[a=>part(a,0),1,1],
MONTH:[a=>part(a,1),1,1],
DAY:[a=>part(a,2),1,1]};
function ev(n){
const k=n[0];
if(k==0)return n[1];
if(k==1)return get(n[1],n[2]);
if(k==2)return va;
if(k==3)return na;
if(k==4){const v=ev(n[2]);if(n[1]=='+')return v;const x=N(v);return X(x)?x:-x}
if(k==5){const x=N(ev(n[1]));return X(x)?x:x/100}
if(k==6){const f=H[n[1]];if(!f)return na;const a=n[2];return a.length<(f[1]||0)||a.length>(f[2]??99)?va:(f[0]||f)(a)}
const o=n[1],a=ev(n[2]);
if(o=='&'){const s=T(a);if(X(s))return s;const t=T(ev(n[3]));return X(t)?t:s+t}
if('=<>'.includes(o[0])){
if(X(a))return a;const b=ev(n[3]);if(X(b))return b;const c=Z(a,b);
return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
const x=N(a);if(X(x))return x;const y=N(ev(n[3]));if(X(y))return y;
if(o!='^')return o=='/'?y==0?d0:G(x/y):G({'+':x+y,'-':x-y,'*':x*y}[o]);
if(x==0)return y==0?nu:y<0?d0:0;
const p=x**y;return p!=p?nu:G(p)}
return refs.map(r=>{const[c,x]=A(r),v=get(c,x);return r+'\t'+(X(v)?v.e:F(v)?v?'TRUE':'FALSE':S(v)?JSON.stringify(v):v==null?'0':v)+'\n'}).join('')}
for(const id of k(I)){const p=O+'/'+id;j(p,{recursive:!0});u(p+'/values.txt',V(q(I+'/'+id+'/workbook.txt','utf8')))}
