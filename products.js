/* Daftar produk Codewizard.
   Tambah objek di array ini, lalu salin artikel yang sama ke index.html
   supaya halaman tetap utuh tanpa JavaScript.
   status "segera" menggambar produk tanpa tautan, bila suatu saat ada slot kosong.
   agent.text tampil di mode Agen; agent.command menambah perintah yang bisa disalin.
   visual memilih gambar partikel di swarm.js: "chart" (lilin), "tape" (papan
   ticker), "chat" (dua terminal), "graph" (graf memori). Tanpa visual,
   partikelnya membentuk lambang Codewizard. */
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
    agent: {
      text: "Lewat MCP, agen membaca chart, pola, dan hasil scanner Anda. Nyalakan di Settings, bagian AI agents (MCP).",
    },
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
    agent: {
      text: "Belum ada fitur untuk agen. Produk ini dipakai langsung di Chrome.",
    },
    visual: "tape",
    href: "https://traderadar.codewizard.id",
    cta: "Buka Running Trade Radar",
    domain: "traderadar.codewizard.id",
  },
  {
    name: "zchat",
    status: "tersedia",
    summary:
      "Aplikasi chat open source yang berjalan di terminal. Siapa pun bisa membuka room dan mengundang teman dengan satu perintah, tanpa akun dan tanpa server pusat. Pesan dienkripsi di komputer Anda sebelum dikirim, dan kanal privat hanya bisa dibaca orang yang punya kodenya.",
    specs: [
      { label: "Platform", value: "Terminal, Node.js 22+" },
      { label: "Lisensi", value: "MIT" },
    ],
    agent: {
      text: "Lewat MCP, agen bisa masuk room dan ikut mengobrol.",
      command: "claude mcp add zchat -- npx -y zchat-cli mcp",
    },
    visual: "chat",
    href: "https://github.com/anggakawa/zchat",
    cta: "Buka zchat di GitHub",
    domain: "github.com/anggakawa/zchat",
  },
  {
    name: "Brain",
    status: "tersedia",
    summary:
      "Memori bersama untuk agen AI, terhubung lewat MCP. Claude Code, Codex, Cursor, dan Hermes membaca dan menulis keputusan, fakta, catatan, dan sumber yang sama di setiap proyek, jadi Anda tidak perlu mengulang konteks di setiap chat baru.",
    specs: [
      { label: "Platform", value: "Web dan MCP" },
      { label: "Status", value: "Beta terbuka" },
    ],
    agent: {
      text: "Agen membaca dan menulis memori proyek yang sama. Di Claude Code, jalankan sekali:",
      command: "claude mcp add --scope user --transport http brain https://brain.codewizard.id/mcp",
    },
    visual: "graph",
    href: "https://brain.codewizard.id",
    cta: "Buka Brain",
    domain: "brain.codewizard.id",
  },
];
