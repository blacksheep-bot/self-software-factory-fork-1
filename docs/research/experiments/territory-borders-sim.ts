// @ts-nocheck -- throwaway headless experiment
// Two species; each tick a random cell copies a random passable neighbour (voter model w/ bias by fertility).
const N=80;
type Map={wall:Uint8Array,name:string};
function mk(name:string,f:(x:number,y:number)=>boolean):Map{const w=new Uint8Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)w[y*N+x]=f(x,y)?1:0;return{wall:w,name}}
const maps=[
 mk("open",()=>false),
 mk("river+2fords",(x,y)=>x===40&&!(y>=18&&y<22)&&!(y>=58&&y<62)),
 mk("river+0fords",(x,y)=>x===40),
 mk("ridges(3 walls,gaps)",(x,y)=>(x===20||x===40||x===60)&&(y%20)>3),
 mk("islands",(x,y)=>{const cx=(x%40)-20,cy=(y%40)-20;return cx*cx+cy*cy>17*17}),
];
let seed=1;const r=()=>{seed=(Math.imul(seed,1103515245)+12345)&0x7fffffff;return seed/0x7fffffff};
for(const m of maps){for(const s of [1,2,3]){seed=s*7919;
 const g=new Int8Array(N*N);for(let i=0;i<N*N;i++)g[i]=m.wall[i]?-1:((i%N)<40?0:1);
 // fitness oscillation: species advantage flips every 200 sweeps (seasons)
 const out:number[]=[];let moved=0,prev=g.slice();
 for(let t=0;t<2000;t++){const adv=Math.sin(t/60+s)*0.15;
  for(let k=0;k<N*N;k++){const i=(r()*N*N)|0;if(g[i]<0)continue;const d=(r()*4)|0;
   const x=i%N,y=(i/N)|0;const j=d===0?y*N+(x+1)%N:d===1?y*N+(x+N-1)%N:d===2?((y+1)%N)*N+x:((y+N-1)%N)*N+x;
   if(g[j]<0||g[j]===g[i])continue; const p=0.5+(g[j]===0?adv:-adv); if(r()<p*0.3)g[i]=g[j];}
  if(t%100===99){let a=0,b=0,c=0,border=0;for(let i=0;i<N*N;i++){if(g[i]===0)a++;if(g[i]>=0)c++;if(g[i]!==prev[i])moved++;const x=i%N;const j=(i%N===N-1)?i-N+1:i+1;if(g[i]>=0&&g[j]>=0&&g[i]!==g[j])border++;}prev=g.slice();out.push(a/c);if(t===1999)console.log(m.name.padEnd(22),"seed",s,"shareA",(a/c).toFixed(2),"border",border,"churn/100t",(moved/20|0),"min/max A",Math.min(...out).toFixed(2),Math.max(...out).toFixed(2));}
 }}}
