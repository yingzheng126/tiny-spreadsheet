import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const[d0,va,rf,na,nb,nu,ci]='#DIV/0!,#VALUE!,#REF!,#NAME?,#N/A,#NUM!,#CIRC!'.split(',').map(e=>({e}));
const X=v=>v?.e;
const R=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(X(v))return v;if(typeof v=='boolean')return+v;const m=R.exec(v);return m===null?va:m[2]=='%'?+m[1]/100:+m[1]};
const T=v=>typeof v=='string'?v:v===null?'':X(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const B=v=>{if(typeof v=='boolean')return v;if(X(v))return v;if(v===null)return false;if(typeof v=='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:va};
const K=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const Z=(a,b)=>{if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':false;if(b===null)b=typeof a=='number'?0:typeof a=='string'?'':false;const r=K(a),s=K(b);if(r!==s)return r<s?-1:1;if(r===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a<b?-1:a>b?1:0};
const G=x=>isFinite(x)?x:nu;
const W=v=>X(v)?v:Math.trunc(v);
const A=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const Y=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function Q(src){
const ts=[];let m;Y.lastIndex=0;
while(Y.lastIndex<src.length&&(m=Y.exec(src)))ts.push(m);
let i=0;const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(s=>A(s));return p===q?['r',p[0],p[1]]:['g',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['m',w];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
const e=cmp();i++;return e};
const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp()}
function V(text){
const cells=new Map(),refs=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=A(ref),x={c,r};
if(s[0]==='='){x.ast=Q(s.slice(1));refs.push(ref)}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const deps=new Map();
const col=(n,s)=>{if(n[0]==='r')s.add(n[2]*32+n[1]);else if(n[0]==='g')for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)s.add(r*32+c);else if(n[0]==='b'){col(n[2],s);col(n[3],s)}else if(n[0]==='n')col(n[2],s);else if(n[0]==='p')col(n[1],s);else if(n[0]==='f')for(const a of n[2])col(a,s)};
for(const f of cells.values())if(f.ast){const d=new Set();col(f.ast,d);deps.set(f.r*32+f.c,d)}
const circ=new Set();
for(const k of deps.keys()){const seen=new Set([k]),st=[...deps.get(k)];while(st.length){const w=st.pop();if(w===k){circ.add(k);break}if(seen.has(w))continue;seen.add(w);for(const u of deps.get(w)||[])st.push(u)}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(circ.has(r*32+c))return ci;if(x.v===undefined)x.v=ev(x.ast)??0;return x.v};
const rect=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null;
const cellsOf=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rect(x);if(q)for(const v of cellsOf(q)){if(X(v))return v;if(typeof v=='number')o.push(v)}else{const v=N(ev(x));if(X(v))return v;o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||X(x)||X(v)||K(x)!==K(v))continue;const o=Z(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
const add=x=>{let s=0;for(const v of x)s+=v;return s};
const ex=(a,h)=>{const x=nums(a);if(X(x))return x;let m=x.length?x[0]:0;for(const v of x)if(h?v>m:v<m)m=v;return m};
const side=(a,l)=>{if(!cnt(a,1,2))return va;const t=T(ev(a[0]));if(X(t))return t;const n=a.length===2?W(N(ev(a[1]))):1;if(X(n))return n;if(n<0)return va;return l?t.slice(0,n):n===0?'':t.slice(-n)};
const part=(a,k)=>{if(!cnt(a,1,1))return va;let n=N(ev(a[0]));if(X(n))return n;n=Math.floor(n);if(n<61||n>2958465)return nu;const d=new Date(n*864e5-2209161600000);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const H={
SUM:a=>{const x=nums(a);return X(x)?x:G(add(x))},
AVERAGE:a=>{const x=nums(a);return X(x)?x:x.length?G(add(x)/x.length):d0},
MIN:a=>ex(a,0),
MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of cellsOf(q))if(typeof v=='number')n++;continue}const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!X(N(v))))n++}return n},
IF:a=>{if(!cnt(a,2,3))return va;const c=B(ev(a[0]));if(X(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{if(!cnt(a,3,4))return va;const v=ev(a[0]);if(X(v))return v;if(v===null)return nb;const q=rect(a[1]);if(!q)return va;const c=W(N(ev(a[2])));if(X(c))return c;const p=a.length===4?B(ev(a[3])):true;if(X(p))return p;if(c<1)return va;if(c>q[3]-q[1]+1)return rf;const k=look(v,cellsOf(['g',q[1],q[2],q[1],q[4]]),p?1:0);if(k<0)return nb;return get(q[1]+c-1,q[2]+k)},
INDEX:a=>{if(!cnt(a,2,3))return va;const q=rect(a[0]);if(!q)return va;let r=W(N(ev(a[1])));if(X(r))return r;let c=1;if(a.length===3){c=W(N(ev(a[2])));if(X(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return va;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return rf;return get(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{if(!cnt(a,2,3))return va;const v=ev(a[0]);if(X(v))return v;if(v===null)return nb;const q=rect(a[1]);if(!q)return va;let t=1;if(a.length===3){t=W(N(ev(a[2])));if(X(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return nb;const k=look(v,cellsOf(q),t);return k<0?nb:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cellsOf(q):[ev(x)]){const t=T(v);if(X(t))return t;s+=t}}return s},
LEFT:a=>side(a,true),
RIGHT:a=>side(a,false),
LEN:a=>{if(!cnt(a,1,1))return va;const t=T(ev(a[0]));return X(t)?t:t.length},
DATE:a=>{if(!cnt(a,3,3))return va;const p=[];for(const x of a){const v=W(N(ev(x)));if(X(v))return v;p.push(v)}if(p[0]<1900||p[0]>9999)return nu;const o=p[0]*12+p[1]-1,z=Math.floor(o/12);if(z<100||z>9999)return nu;const s=(Date.UTC(z,o-z*12,p[2])+2209161600000)/864e5;return s>=61&&s<=2958465?s:nu},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='r')return get(n[1],n[2]);
if(k==='g')return va;
if(k==='m')return na;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return X(x)?x:x===0?0:-x}
if(k==='p'){const x=N(ev(n[1]));return X(x)?x:x/100}
if(k==='f'){const f=H[n[1]];return f?f(n[2]):na}
const o=n[1],a=ev(n[2]);
if(o==='&'){const s=T(a);if(X(s))return s;const t=T(ev(n[3]));return X(t)?t:s+t}
if(o==='='||o==='<>'||o==='<'||o==='>'||o==='<='||o==='>='){
if(X(a))return a;const b=ev(n[3]);if(X(b))return b;const c=Z(a,b);
return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0}
const x=N(a);if(X(x))return x;const y=N(ev(n[3]));if(X(y))return y;
if(o==='+')return G(x+y);
if(o==='-')return G(x-y);
if(o==='*')return G(x*y);
if(o==='/')return y===0?d0:G(x/y);
if(x===0&&y===0)return nu;
if(x===0&&y<0)return d0;
const p=Math.pow(x,y);return p!==p?nu:G(p)}
return refs.map(r=>{const[c,x]=A(r),v=get(c,x);return r+'\t'+(X(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':''+v)+'\n'}).join('')}
for(const id of readdirSync(I)){const p=O+'/'+id;mkdirSync(p,{recursive:true});writeFileSync(p+'/values.txt',V(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
