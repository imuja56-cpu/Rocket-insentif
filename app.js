const NAMA={S1:'SPV 1st Man',S2:'SPV 2nd Man',S3:'SPV 3rd Man',T:'Trainee',J:'Junior',Sr:'Senior',IC:'Crew Incharge'};
const KAT={'1':{n:'Kategori 1 (3 SPV)',spv:.5,s:{S1:.4,S2:.35,S3:.25},p:{T:2,J:3,Sr:4}},
'2A':{n:'Kategori 2 Opsi A',spv:.4,s:{S1:.55,S2:.45},p:{T:2,J:3,Sr:4,IC:4}},
'2B':{n:'Kategori 2 Opsi B',spv:.4,s:{S1:.6,S2:.4},p:{T:2,J:3,Sr:4,IC:4}},
'3':{n:'Kategori 3 (1 SPV + Crew Incharge)',spv:.28,s:{S1:1},p:{T:2,J:3,Sr:4,IC:5}}};
const rp=x=>'Rp'+(Math.round(x*100)/100).toLocaleString('id-ID');
const hari=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5)+1;
// rows: {nama,jab,mulai,akhir}; tanggal kosong = penuh satu periode
function hitung(total,k,rows,per){
 const K=KAT[k];if(!K)throw Error('Pilih kategori.');
 if(!(total>=0)||!Number.isInteger(total))throw Error('Total insentif harus Rupiah bulat dan tidak negatif.');
 const D=per&&per.mulai&&per.akhir?hari(per.mulai,per.akhir):0;
 const seg=rows.map(r=>{
  if(!r.nama)throw Error('Nama karyawan wajib diisi.');
  if(!(r.jab in K.s)&&!(r.jab in K.p))throw Error(NAMA[r.jab]+' tidak ada di '+K.n+'.');
  let a=r.mulai,b=r.akhir,h=1,d=1;
  if(a||b){if(!D)throw Error('Isi periode di menu Rotasi.');if(r.jab in K.s)throw Error('Prorata hanya untuk crew; kosongkan tanggal supervisor.');
   a=a||per.mulai;b=b||per.akhir;if(a>b||a<per.mulai||b>per.akhir)throw Error('Tanggal '+r.nama+' di luar periode atau terbalik.');h=hari(a,b);d=D}
  return{...r,a:a||'',b:b||'',h,d,poin:(K.p[r.jab]||0)*h/d}});
 seg.forEach((x,i)=>seg.slice(i+1).forEach(y=>{if(x.nama.trim().toLowerCase()==y.nama.trim().toLowerCase()&&(!x.a||!y.a||(x.a<=y.b&&y.a<=x.b)))throw Error('Data ganda/tumpang tindih: '+x.nama)}));
 for(const j in K.s)if(seg.filter(r=>r.jab==j).length!=1)throw Error(K.n+' membutuhkan tepat 1 '+NAMA[j]+'.');
 if(k=='3'&&!seg.some(r=>r.jab=='IC'))throw Error('Kategori 3 membutuhkan Crew Incharge.');
 const P=seg.reduce((s,r)=>s+r.poin,0);if(!P)throw Error('Total poin crew nol.');
 const crew=total*(1-K.spv),npp=crew/P;
 seg.forEach(r=>{r.raw=r.jab in K.s?total*K.spv*K.s[r.jab]:crew*r.poin/P;r.rp=Math.floor(r.raw+1e-6)});
 let sisa=total-seg.reduce((s,r)=>s+r.rp,0);
 [...seg].sort((a,b)=>(b.raw-b.rp)-(a.raw-a.rp)).slice(0,sisa).forEach(r=>r.rp++);
 const spv=seg.reduce((s,r)=>s+(r.jab in K.s?r.rp:0),0);
 return{total,k,seg,P,npp,poolS:total*K.spv,poolC:crew,bayarS:spv,bayarC:total-spv}}
function rowsDari(k,n){const r=Object.keys(KAT[k].s).map(j=>({nama:NAMA[j],jab:j}));for(const j in KAT[k].p)for(let i=1;i<=(n[j]||0);i++)r.push({nama:NAMA[j]+' '+i,jab:j});return r}
function terbalik(nom,jab,k,n){
 const K=KAT[k],kurang=[];if(!K)kurang.push('kategori/opsi');if(!(nom>0))kurang.push('nominal insentif SPV');if(!jab)kurang.push('jabatan SPV yang diketahui');
 if(!Object.values(n).some(v=>v>0))kurang.push('jumlah crew');if(kurang.length)throw Error('Data masih diperlukan: '+kurang.join(', ')+'.');
 if(Object.values(n).some(v=>v<0||!Number.isInteger(v)))throw Error('Jumlah karyawan harus bulat dan tidak negatif.');
 if(!K.s[jab])throw Error(NAMA[jab]+' tidak ada di '+K.n);
 if(n.IC>0&&!K.p.IC)throw Error('Kategori 1 tidak memakai Crew Incharge.');
 const f=K.spv*K.s[jab],total=Math.round(nom/f),h=hitung(total,k,rowsDari(k,n));
 h.langkah=[`Total insentif = ${rp(nom)} / (${+(K.spv*100).toFixed(2)}% × ${K.s[jab]*100}%) = ${rp(nom/f)}${Math.abs(nom/f-total)>.001?' (dibulatkan ke '+rp(total)+')':''}`,
 `Pool Supervisor = total × ${K.spv*100}% = ${rp(h.poolS)}`,`Pool Crew = total × ${Math.round((1-K.spv)*100)}% = ${rp(h.poolC)}`,
 'Total poin = '+Object.keys(K.p).filter(j=>n[j]).map(j=>`${NAMA[j]} ${n[j]}×${K.p[j]}`).join(' + ')+' = '+h.P,
 `Nilai per poin = ${rp(h.poolC)} / ${h.P} = ${rp(h.npp)}`,...Object.keys(K.p).filter(j=>n[j]).map(j=>`1 ${NAMA[j]} = ${K.p[j]} × ${rp(h.npp)} = ${rp(K.p[j]*h.npp)}`)];
 if(k=='3')h.langkah.splice(1,0,'SPV: 40% × 70% = 28%. Sisa 30% (12% total) pindah sekali ke crew: 60% + 12% = 72%.');
 return h}
if(typeof module!='undefined')module.exports={hitung,terbalik,rowsDari};
if(typeof document!='undefined'){
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let db,S={rows:[],per:{},total:'',k:'2A',store:'',last:null,edit:null,riw:[],skor:[]},hal=0,soal;
const M=['Dashboard','Hitung Insentif','Data Karyawan','Rotasi','Latihan Soal','Penyelesaian Soal','Riwayat','Laporan','Pengaturan'];
const simpan=()=>db&&db.transaction('s','readwrite').objectStore('s').put(S,'S');
const opt=(o,v,kosong)=>(kosong?'<option value="">Pilih…</option>':'')+Object.entries(o).map(([a,b])=>`<option value="${a}"${a==v?' selected':''}>${b.n||b}</option>`).join('');
const sec=(j,h)=>`<section><h2>${j}</h2>${h}</section>`;
const hasil=h=>{if(!h)return sec('Belum ada hasil','Isi Data Karyawan lalu buka Hitung Insentif.');const max=Math.max(...h.seg.map(r=>r.rp),1);
 return sec('Ringkasan '+KAT[h.k].n,`<table>${[['Total dana',rp(h.total)],['Pool Supervisor',rp(h.poolS)],['Pool Crew',rp(h.poolC)],['Total karyawan',new Set(h.seg.map(r=>r.nama.toLowerCase())).size],['Total poin crew',+h.P.toFixed(4)],['Nilai per poin',rp(h.npp)],['Dibayar SPV + crew',rp(h.bayarS)+' + '+rp(h.bayarC)+' = '+rp(h.bayarS+h.bayarC)]].map(a=>`<tr><th>${a[0]}<td>${a[1]}`).join('')}</table>`)+
 sec('Insentif per karyawan',`<table><tr><th>Nama<th>Jabatan<th>Hari<th>Insentif${h.seg.map(r=>`<tr><td>${esc(r.nama)}<td>${NAMA[r.jab]}<td>${r.a?r.h+'/'+r.d:'penuh'}<td>${rp(r.rp)}<tr><td colspan=4><div class="bar" style="width:${r.rp/max*100}%"></div>`).join('')}</table><small>Crew: poin × hari aktif / hari periode × nilai per poin. SPV: pool × persentase. Pembulatan Largest Remainder.</small>`)};
function V(){
 $('nav').innerHTML=M.map((m,i)=>`<button class="${i==hal?'on':''}" data-h="${i}">${m}</button>`).join('');
 let h='';
 if(hal==0)h=hasil(S.last);
 if(hal==1)h=sec('Hitung Insentif',`<label>Total insentif (Rp)<input id="total" type="number" min="0" value="${S.total}"></label><label>Kategori<select id="k">${opt(KAT,S.k)}</select></label><small>Opsi A: SPV 2nd Man lulus Supervisor. Opsi B: masih Trainee / SPV FT.</small><br><button data-a="hitung">Hitung</button><button data-a="simpan">Simpan perhitungan</button><p class="err" id="e"></p>`)+hasil(S.last);
 if(hal==2||hal==3){const rot=hal==3;h=sec(rot?'Rotasi Karyawan':'Data Karyawan',(rot?`<p>Ganti jabatan: tambah baris dengan nama sama dan tanggal tidak bertumpuk. Pindah store: isi tanggal akhir. Bergabung: isi tanggal mulai.</p><label>Awal periode<input type="date" data-p="mulai" value="${S.per.mulai||''}"></label><label>Akhir periode<input type="date" data-p="akhir" value="${S.per.akhir||''}"></label>`:'')+
 S.rows.map((r,i)=>`<fieldset><label>Nama<input data-i="${i}" data-f="nama" value="${esc(r.nama)}"></label><select data-i="${i}" data-f="jab">${opt(NAMA,r.jab)}</select>${rot?['mulai','akhir'].map(f=>`<label>Tanggal ${f}<input type="date" data-i="${i}" data-f="${f}" value="${r[f]||''}"></label>`).join(''):''}<button data-a="hapus" data-n="${i}">Hapus</button></fieldset>`).join('')+'<button data-a="tambah">Tambah baris</button>')}
 if(hal==4){h=sec('Latihan Soal',`<select id="lv">${opt({1:'Mudah',2:'Sedang',3:'Sulit'},soal?.lv||1)}</select><button data-a="soal">Soal baru</button>`+(soal?`<p>${soal.t}</p>${soal.o.map((o,i)=>`<label><input type="radio" name="j" value="${o}" style="width:auto;min-height:0"> ${'ABCD'[i]}. ${rp(o)}</label>`).join('')}<button data-a="periksa">Periksa jawaban</button><div id="e"></div>`:''))+sec('Riwayat nilai',`Benar ${S.skor.filter(s=>s.b).length} dari ${S.skor.length}<br>`+S.skor.slice(-10).reverse().map(s=>`${s.t}: ${s.n}, ${s.b?'benar':'salah'}`).join('<br>'))}
 if(hal==5)h=sec('Penyelesaian Soal',`<label>Teks soal (catatan)<textarea id="teks"></textarea></label><label>Kategori / opsi<select id="sk">${opt(KAT,'',1)}</select></label><label>Jabatan SPV diketahui<select id="sj">${opt({S1:NAMA.S1,S2:NAMA.S2,S3:NAMA.S3},'',1)}</select></label><label>Nominal insentif SPV (Rp)<input id="nom" type="number" min="0"></label>${['Sr','J','T','IC'].map(j=>`<label>Jumlah ${NAMA[j]}<input id="n${j}" type="number" min="0" placeholder="0"></label>`).join('')}<label>Jabatan yang dicari<select id="cari">${opt(NAMA,'J')}</select></label><label>Pilihan ganda, pisahkan dengan ; (opsional)<input id="pg" placeholder="71250;106875;142500;213750"></label><button data-a="contoh">Isi contoh soal</button><button data-a="selesai">Selesaikan</button><div id="e"></div>`);
 if(hal==6)h=sec('Riwayat Perhitungan',S.riw.map((r,i)=>`<p>${r.t}: ${KAT[r.k].n}, ${rp(r.total)}<br><button data-a="buka" data-n="${i}">Buka</button><button data-a="edit" data-n="${i}">Edit</button><button data-a="buang" data-n="${i}">Hapus</button>`).join('')||'Belum ada perhitungan tersimpan.');
 if(hal==7)h=(S.last?`<b>${esc(S.store)}</b><br><button data-a="csv">Ekspor CSV</button><button data-a="cetak">Cetak laporan</button><button data-a="bagi">Bagikan</button>`:'')+hasil(S.last);
 if(hal==8)h=sec('Pengaturan',`<label>Nama store<input id="store" value="${esc(S.store)}"></label><button data-a="reset">Hapus semua data</button>`);
 $('main').innerHTML=h}
const teks=()=>[S.store,KAT[S.last.k].n,'Total '+rp(S.last.total),...S.last.seg.map(r=>`${r.nama} (${NAMA[r.jab]}): ${rp(r.rp)}`)].join('\n');
function buatSoal(lv){const r=n=>Math.floor(Math.random()*n),k=lv==1?['2A','2B'][r(2)]:['1','2A','2B','3'][r(4)],n={T:1+r(2),J:1+r(3),Sr:1+r(2),IC:k=='3'?1:0},total=(5+r(16))*1e5,j=['J','Sr','T'][r(3)],rows=rowsDari(k,n),rot=lv==3&&r(2),per={mulai:'2026-11-01',akhir:'2026-11-30'};
 let target=rows.findIndex(x=>x.jab==j);if(rot)rows[target].mulai='2026-11-16';
 const h=hitung(total,k,rows,per),balik=lv>1&&!rot,x=h.seg[target];
 const t=`${KAT[k].n}. ${balik?'Insentif SPV 1st Man '+rp(h.seg[0].raw):'Total insentif '+rp(total)}. Crew: ${Object.keys(n).filter(a=>n[a]).map(a=>n[a]+' '+NAMA[a]).join(', ')}. ${rot?'Satu '+NAMA[j]+' baru bergabung 16 November (periode 1–30 November). Berapa insentif karyawan baru itu?':'Berapa insentif satu '+NAMA[j]+'?'}`;
 return{t,lv,n:KAT[k].n,j:x.rp,o:[x.rp,Math.round(x.rp*.75),Math.round(x.rp*1.25),Math.round(x.rp*1.5)].sort((a,b)=>a-b),
 bahas:[balik?`Total = ${rp(h.seg[0].raw)} / (${+(KAT[k].spv*KAT[k].s.S1*100).toFixed(2)}%) = ${rp(total)}`:'Total = '+rp(total),'Pool crew = '+rp(h.poolC),'Total poin = '+ +h.P.toFixed(4),'Nilai per poin = '+rp(h.npp),`Poin ${NAMA[j]} = ${KAT[k].p[j]} × ${x.h}/${x.d} = ${+x.poin.toFixed(4)}`,'Insentif = poin × nilai per poin = '+rp(x.raw)+', setelah Largest Remainder '+rp(x.rp)]}}
const A={
 hitung(){S.last=null;S.last=hitung(+S.total||(S.total===''?NaN:0),S.k,S.rows,S.per);V()},
 simpan(){A.hitung();const d={t:new Date().toLocaleString('id-ID'),k:S.k,total:S.last.total,h:S.last,rows:structuredClone(S.rows),per:{...S.per}};if(S.edit!=null)S.riw[S.edit]=d;else S.riw.unshift(d);S.edit=null;alert('Perhitungan tersimpan')},
 tambah(){S.rows.push({nama:'',jab:'J'});V()},hapus(n){S.rows.splice(n,1);V()},
 buka(n){S.last=S.riw[n].h;hal=7;V()},edit(n){const r=S.riw[n];Object.assign(S,{rows:structuredClone(r.rows),per:{...r.per},k:r.k,total:r.total,edit:+n,last:r.h});hal=1;V()},
 buang(n){if(confirm('Hapus perhitungan ini?')){S.riw.splice(n,1);S.edit=null;V()}},
 reset(){if(confirm('Hapus semua data?')){Object.assign(S,{rows:[],per:{},total:'',store:'',last:null,edit:null,riw:[],skor:[]});V()}},
 soal(){soal=buatSoal(+$('#lv').value);V()},
 periksa(){const c=$('[name=j]:checked');if(!c)return;const b=+c.value==soal.j;if(!soal.done){S.skor.push({t:new Date().toLocaleDateString('id-ID'),n:soal.n,b});soal.done=1}$('#e').innerHTML=`<b>${b?'Benar':'Salah'}</b><ol>${soal.bahas.map(x=>`<li>${x}`).join('')}</ol>`},
 contoh(){Object.entries({sk:'2A',sj:'S2',nom:171000,nSr:2,nJ:2,nT:1,nIC:0,cari:'J',pg:'71250;106875;142500;213750',teks:'Insentif SPV 2nd Man Rp171.000, 2 SPV, 2 Senior, 2 Junior, 1 Training. Berapa insentif satu Junior?'}).forEach(([a,v])=>$('#'+a).value=v)},
 selesai(){const v=a=>$('#'+a).value,n={};['Sr','J','T','IC'].forEach(j=>n[j]=+v('n'+j));const k=v('sk'),h=terbalik(+v('nom'),v('sj'),k,n),c=v('cari'),x=h.seg.find(r=>r.jab==c),i=x?v('pg').split(';').findIndex(o=>Math.abs(+o-x.raw)<1):-1;
  let banding='';if(k[0]=='2'){banding='<h2>Perbandingan opsi (nominal SPV sama)</h2>'+['2A','2B'].map(o=>{const y=terbalik(+v('nom'),v('sj'),o,n),z=y.seg.find(r=>r.jab==c);return`<p>${KAT[o].n}: total ${rp(y.total)}${z?', '+NAMA[c]+' '+rp(z.rp):''}`}).join('')}
  $('#e').innerHTML=`<p>${esc(v('teks'))}<p>Diketahui: ${KAT[k].n}, ${NAMA[v('sj')]} ${rp(+v('nom'))}<ol>${h.langkah.map(l=>`<li>${l}`).join('')}</ol><h2>${x?NAMA[c]+': '+rp(x.rp):NAMA[c]+' tidak ada dalam data'}</h2>${v('pg')?i>=0?'Jawaban: '+'ABCDEFGH'[i]:'Tidak ada pilihan yang cocok.':''}`+hasil(h)+banding},
 csv(){const q=s=>`"${String(s).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`,a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[['Nama','Jabatan','Hari aktif','Insentif'],...S.last.seg.map(r=>[r.nama,NAMA[r.jab],r.a?r.h:'penuh',r.rp])].map(r=>r.map(q).join(';')).join('\n')],{type:'text/csv'}));a.download='insentif.csv';a.click()},
 cetak(){print()},
 bagi(){navigator.share?navigator.share({text:teks()}).catch(()=>{}):navigator.clipboard.writeText(teks()).then(()=>alert('Laporan disalin'))}};
document.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.h){hal=+b.dataset.h;V()}else if(b.dataset.a){try{A[b.dataset.a](b.dataset.n);simpan()}catch(x){const el=$('#e');el?el.innerHTML=`<p class="err">${esc(x.message)}</p>`:alert(x.message)}}};
document.oninput=e=>{const t=e.target,d=t.dataset;if(d.i)S.rows[d.i][d.f]=t.value;else if(d.p)S.per[d.p]=t.value;else if(['total','k','store'].includes(t.id))S[t.id]=t.value;else return;if(t.id!='store')S.last=null;simpan()};
const q=indexedDB.open('eim',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onerror=V;
q.onsuccess=()=>{db=q.result;const g=db.transaction('s').objectStore('s').get('S');g.onsuccess=()=>{Object.assign(S,g.result);V()}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
let ev;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('#pasang').hidden=false});$('#pasang').addEventListener('click',()=>{ev.prompt();$('#pasang').hidden=true});
}
