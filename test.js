const a=require('assert'),{hitung,terbalik,rowsDari}=require('./app.js');
const n={T:1,J:2,Sr:2},get=(h,j)=>h.seg.find(r=>r.jab==j).rp;
const h=terbalik(171000,'S2','2A',n);
a.deepStrictEqual([h.total,h.poolS,h.poolC,get(h,'S1'),get(h,'S2'),h.P,h.npp,get(h,'Sr'),get(h,'J'),get(h,'T')],[950000,380000,570000,209000,171000,16,35625,142500,106875,71250]);
const b=terbalik(171000,'S2','2B',n);a.deepStrictEqual([b.total,get(b,'S1'),get(b,'J')],[1068750,256500,120234]);
for(const k of['1','2A','2B','3']){const r=hitung(1000001,k,rowsDari(k,{...n,IC:k=='3'?1:0}));a.strictEqual(r.seg.reduce((s,x)=>s+x.rp,0),1000001);console.log(k,r.seg.map(x=>x.jab+'='+x.rp).join(' '))}
a.strictEqual(get(hitung(1e6,'3',rowsDari('3',{IC:1})),'S1'),280000);
const rows=rowsDari('2A',{J:2});rows[3].mulai='2026-11-16';const p=hitung(1e6,'2A',rows,{mulai:'2026-11-01',akhir:'2026-11-30'});a.deepStrictEqual(p.seg.slice(2).map(x=>x.rp),[400000,200000]);
a.throws(()=>hitung(-1,'2A',rows));a.throws(()=>hitung(100,'2A',rowsDari('2A',{})));a.throws(()=>terbalik(0,'S2','2A',n));a.throws(()=>hitung(100,'2A',[...rowsDari('2A',{J:1}),{nama:'Junior 1',jab:'J'}]));
console.log('SEMUA UJI LULUS')
