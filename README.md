# Belajar Bahasa Jepang

Mode Menulis Kalimat mengubah Romaji menjadi Hiragana dan Katakana secara lokal menggunakan WanaKana, lalu mencari Kanji pada kamus kecil di `kanji-dictionary.js`. Pencarian berjalan di browser dan tidak mengirim teks ke layanan luar.

## Menyiapkan proyek

1. Pastikan Node.js sudah terpasang.
2. Buka terminal di folder `jepang`.
3. Jalankan `npm install` untuk mengambil WanaKana.
4. Buka `index.html` di browser.
5. Jalankan `npm test` untuk memeriksa konversi lokal.

Pencarian memprioritaskan kalimat lengkap, lalu mencocokkan kata yang dipisahkan spasi. Kata yang tidak dikenal tetap ditampilkan sebagai Hiragana. Bacaan dengan beberapa arti menampilkan kandidat beserta artinya dan tidak memilih Kanji secara otomatis. Kamus berisi kosakata dasar dan contoh dari spesifikasi proyek; tidak ada dataset pihak ketiga yang diimpor.

WanaKana menangani konversi kana, sedangkan Kanji hanya ditampilkan jika cocok dengan entri lokal. Kamus belum menebak konjugasi atau memecah kata tanpa spasi.
