/* Daftar produk Codewizard.
   Tambah objek di array ini, lalu salin kartu yang sama ke index.html
   supaya halaman tetap utuh tanpa JavaScript.
   status "segera" menggambar baris tanpa tautan, bila suatu saat ada slot kosong.
   visual "chart" menambah grafik lilin bergerak di atas baris (chart.js).
   visual "tape" menambah pita transaksi bergerak di atas baris (radar.js). */
window.CODEWIZARD_PRODUCTS = [
  {
    name: "Chartwizard",
    status: "tersedia",
    summary:
      "Aplikasi desktop open source untuk charting, scanner pola, screener, dan analisis sektor saham di Bursa Efek Indonesia (IDX/BEI). Tersedia untuk Windows, dengan add-on Pro Research untuk backtest.",
    specs: [
      { label: "Platform", value: "Windows" },
      { label: "Pasar", value: "IDX/BEI" },
    ],
    visual: "chart",
    href: "https://chart.codewizard.id",
    cta: "Buka Chartwizard",
    domain: "chart.codewizard.id",
  },
  {
    name: "Running Trade Radar",
    status: "tersedia",
    summary:
      "Ekstensi Chrome yang membaca Running Trade di tab Stockbit Anda dan memberi tanda saat ada aktivitas menonjol, seperti transaksi besar atau arus beli dan jual yang beruntun. Sesi bisa direkam lalu diputar ulang. Tidak berafiliasi dengan Stockbit.",
    specs: [
      { label: "Platform", value: "Chrome" },
      { label: "Pasar", value: "IDX/BEI" },
    ],
    visual: "tape",
    href: "https://traderadar.codewizard.id",
    cta: "Buka Running Trade Radar",
    domain: "traderadar.codewizard.id",
  },
];
