# Belajar Bahasa Jepang

Mode Menulis Kalimat mengubah Romaji menjadi Hiragana dan Katakana secara lokal menggunakan WanaKana. Konversi berjalan di browser dan tidak mengirim teks latihan ke layanan AI.

## Menyiapkan proyek

1. Pastikan Node.js sudah terpasang.
2. Buka terminal di folder `jepang`.
3. Jalankan `npm install` untuk mengambil WanaKana.
4. Buka `index.html` di browser.
5. Jalankan `npm test` untuk memeriksa konversi lokal.

WanaKana tidak menghasilkan Kanji berdasarkan konteks. Tampilan Kanji otomatis karena itu diberi status tidak tersedia, bukan diisi hasil tebakan. Contoh Kanji pada petunjuk merupakan contoh tetap untuk kalimat latihan.

## Batasan Gemini API

Fitur Gemini tidak disertakan. Ketentuan Gemini API mensyaratkan pengguna API berusia minimal 18 tahun dan melarang pemakaian API pada aplikasi yang ditujukan atau mungkin diakses oleh pengguna di bawah 18 tahun. Lihat [ketentuan resmi Gemini API](https://ai.google.dev/gemini-api/terms).
