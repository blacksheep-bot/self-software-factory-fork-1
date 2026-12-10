import { seedWorld, step, counts, analyse, DEFAULTS } from "../../life/wator.ts";
const cv=(a:number[])=>{if(a.length<2)return NaN;const m=a.reduce((x,y)=>x+y)/a.length;return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/a.length)/m;};
for (const A of [0,0.2,0.5]) for (const P of [300,600]) { if(A===0&&P===600)continue;
 const rows:string[]=[];
 for (const seed of [1,2,3]) {
  const wd=seedWorld(120,120,seed,{...DEFAULTS}); const f:number[]=[],s:number[]=[];
  for(let t=0;t<4000;t++){const m=1+A*Math.sin(2*Math.PI*t/P); wd.p.regrow=DEFAULTS.regrow*m; wd.p.fishBreed=Math.max(1,Math.round(DEFAULTS.fishBreed/m)); step(wd);const c=counts(wd);f.push(c.fish);s.push(c.sharks);}
  const r=analyse(f,s); const h=r.sharkPeaks.map(i=>s[i]!);
  rows.push(`seed${seed}: peaks=${h.length} periodCV=${cv(r.periods).toFixed(2)} heightCV=${cv(h).toFixed(2)} end=${f.at(-1)}/${s.at(-1)}`);
 }
 console.log(`A=${A} P=${P}\n  `+rows.join("\n  "));
}
