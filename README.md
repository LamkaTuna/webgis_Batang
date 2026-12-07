# SIG Pertanian Kabupaten Batang 2025

Website dashboard proyek SIG **"Pemetaan Spasial Luas Tanam, Luas Puso, dan Luas Panen Padi di Kabupaten Batang Tahun 2025 Menggunakan QGIS"**. Peta berasal dari hasil ekspor qgis2web buatan Anda. Website ini tidak membuat peta, koordinat, atau batas wilayah.

## Struktur folder

```
webgis-batang/
├── index.html      Halaman utama (semua menu)
├── css/style.css   Tampilan
├── js/script.js    Data statistik, kartu, grafik, tabel, temuan, navigasi
├── map/
│   ├── map_tanam/  Hasil ekspor qgis2web peta luas tanam
│   ├── map_puso/   Hasil ekspor qgis2web peta luas puso
│   └── map_panen/  Hasil ekspor qgis2web peta luas panen
└── README.md
```

## Menjalankan

Ekstrak folder, lalu klik dua kali `index.html` (Chrome, Edge, atau Firefox). Tidak perlu server atau database.

Grafik memakai Chart.js dari internet (cdnjs). Untuk offline, simpan https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js sebagai `js/chart.umd.min.js`; website memakainya otomatis bila CDN tidak terjangkau.

## Memasang peta qgis2web (3 peta)

Buat tiga peta di QGIS, satu per indikator. Untuk **tiap peta**:

1. Di QGIS: **Web → qgis2web → Create web map**, pilih **Leaflet**, atur layer choropleth, popup, dan legenda, lalu **Export**.
2. Beri nama folder hasil ekspor sesuai indikator: `map_tanam`, `map_puso`, atau `map_panen`.
3. Letakkan ketiga folder itu di dalam folder `map/` website (isi folder bawaan boleh ditimpa).
4. Pastikan `index.html` hasil ekspor langsung berada di dalam `map/map_tanam/`, `map/map_puso/`, `map/map_panen/`, bukan di subfolder tambahan.
5. Buka `index.html` website. Di bagian **Peta**, tab Luas tanam, Luas puso, dan Luas panen menampilkan peta masing-masing. Folder yang belum diisi menampilkan placeholder informatif.

Bila peta kosong saat dibuka lokal, jalankan `python -m http.server 8000` di folder website, lalu buka `http://localhost:8000`.

## Mengubah isi

- Data statistik ada di atas `js/script.js` (array `DATA`); total, temuan, dan kesimpulan dihitung otomatis.
- Teks Latar Belakang, Metode, dan Referensi ada di `index.html`. Lengkapi nama penyedia data spasial dan sesuaikan Metode dengan langkah yang Anda pakai di QGIS.
