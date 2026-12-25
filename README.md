# Employee Incentive Management (PWA)
**Coba di komputer:** `python -m http.server 8000`, buka http://localhost:8000
**Hosting HTTPS:** unggah isi folder ke Netlify Drop (app.netlify.com/drop), GitHub Pages, atau Cloudflare Pages.
**Pasang di Android:** buka alamat HTTPS di Chrome, menu ⋮ > "Instal aplikasi" / "Tambahkan ke layar utama". Ini PWA, bukan APK.
**Offline:** buka sekali saat online. Setelah mengubah file, naikkan versi `eim-v1` di service-worker.js.
**Uji:** `node test.js`
**Asumsi:** prorata hanya untuk crew; persentase supervisor tetap.
**Data uji (total Rp950.000; crew 1 Trainee, 2 Junior, 2 Senior):** Kategori 1, 2A, 2B; Kategori 3 ditambah 1 Crew Incharge. Lihat test.js.
