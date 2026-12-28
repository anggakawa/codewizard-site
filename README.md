# codewizard-site

Halaman payung **Codewizard**, studio AI kecil, untuk domain `codewizard.id`.

Situs ini statis: HTML, CSS, dan sedikit JavaScript. Tidak ada langkah build. GitHub Pages menyajikan berkas di root cabang bawaan. `CNAME` berisi `codewizard.id`.

Bahasa halaman adalah Bahasa Indonesia. Tombol bahasa Inggris tidak dipasang supaya halamannya tetap longgar.

Sistem visualnya — warna, huruf, jarak, radius, dan gerak — ada di `DESIGN.md` dan sebagai custom property di `styles.css`. `PRODUCT.md` mencatat produk dan ikatan mereknya.

## Menambah produk

Daftar produk ada di `products.js`. Saat ini isinya Chartwizard, Running Trade Radar, zchat, dan Brain.

1. Tambah objek baru di array.
2. Salin pola `<article class="produk">` di `index.html`, termasuk kalimat untuk agen, supaya pengunjung tanpa JavaScript melihat produk yang sama.
3. Commit. Tidak perlu membangun ulang.

Contoh objek:

```js
{
  name: "Nama produk",
  status: "tersedia",
  summary: "Satu atau dua kalimat tentang apa yang dilakukan aplikasi ini.",
  specs: [
    { label: "Platform", value: "Windows" },
    { label: "Pasar", value: "IDX/BEI" },
  ],
  agent: {
    text: "Satu kalimat tentang apa yang bisa dilakukan agen AI.",
    command: "perintah untuk disalin, bila ada",
  },
  href: "https://nama.codewizard.id",
  cta: "Buka Nama produk",
  domain: "nama.codewizard.id",
}
```

`visual` memilih gambar partikel di `swarm.js`: `"chart"` untuk lilin, `"tape"` untuk papan ticker, `"chat"` untuk dua terminal, dan `"graph"` untuk graf memori. Tanpa `visual`, partikelnya membentuk lambang Codewizard. Kode saham dan harga di papan ticker adalah karangan; jangan diganti dengan data sungguhan.

Isi `agent` harus benar untuk produknya. Bila belum ada fitur untuk agen, tulis apa adanya.

`href` harus diawali `https://`. Objek `status: "segera"` tidak punya tautan: isi `name`, `summary`, dan `note`. Jangan menambahkannya sebelum produknya benar-benar diumumkan.

## Berkas

- `index.html` — beranda: hero, lalu produk, termasuk salinan yang tetap tampil bila JavaScript mati
- `swarm.js` — partikel di belakang hero dan produk. Berhenti saat tab disembunyikan, saat keluar layar, dan saat pengunjung meminta gerak dikurangi
- `404.html` — halaman tidak ditemukan
- `robots.txt` — mengizinkan perayapan dan menunjuk ke sitemap
- `sitemap.xml` — daftar URL yang boleh diindeks
- `llms.txt` — ringkasan situs dan produk untuk agen AI
- `products.js` — satu-satunya daftar produk untuk peramban yang menjalankan skrip
- `site.js` — menggambar produk dari daftar itu, mengatur produk yang tampil, pilihan Manusia / Agen, dan tombol salin
- Easter egg: MAKP dan MYNA lewat di papan ticker Running Trade Radar (`BOARD` di `swarm.js`), dan lambang di hero berubah menjadi dua ikan haruan bila diketuk tiga kali: yang halus (manusia) memimpin berkeliling halaman, yang piksel (AI) mengikuti sampai iramanya sama, lalu keduanya kembali menjadi lambang
- `styles.css`, `fonts/` — tampilan; huruf Instrument Sans berlisensi OFL (`fonts/OFL.txt`)
- `favicon.ico`, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` — ikon sederhana (6 garis gelombang dalam lingkaran)
- `og.png` — gambar pratinjau 1200×630; sumbernya `brand/og.html`
- `brand/emblem.svg`, `brand/icon.svg` — lambang utama dan ikon sederhana, warna terung `#2a0f33` tanpa latar
