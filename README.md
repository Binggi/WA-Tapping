# WA Bridge (WhatsApp Business → Telegram, di Android/Termux)

Program kecil yang jalan di **HP Android** (lewat Termux) untuk meneruskan pesan
**WhatsApp Business** ke **Telegram**. Menyambung sebagai **perangkat tertaut**
(scan QR sekali), jadi dapat pesan **lengkap + gambar**, bukan preview. Tanpa browser, tanpa PC.

> Untuk akun sendiri. Sama seperti perangkat tertaut lain, ada risiko ToS WhatsApp.
> HP Android ini harus dibiarkan **menyala terus** di showroom.

## Peran perangkat
- **iOS (tablet)**: tetap pegang akun WhatsApp Business (utama). Tidak diinstal apa-apa.
- **Android (Infinix)**: menjalankan program ini, tertaut ke akun Business.

## Pasang di Android (Termux)

1. Install **Termux** dari **F-Droid** (versi Play Store sudah usang). Juga **Termux:Boot** (biar jalan saat HP nyala).
2. Buka Termux, jalankan:
   ```sh
   pkg update && pkg install nodejs git -y
   git clone https://github.com/Binggi/WA-Tapping.git wa-bridge
   cd wa-bridge
   npm install
   cp config.example.js config.js
   nano config.js        # isi TG_TOKEN & TG_CHAT_ID, simpan: Ctrl+O, Enter, Ctrl+X
   termux-wake-lock      # cegah Android menidurkan prosesnya
   node index.js
   ```
3. Muncul **QR** di layar. Di iOS: **WhatsApp Business → Setelan → Perangkat Tertaut → Tautkan perangkat** → scan QR itu.
4. Setelah "✓ Tersambung", pesan baru langsung diteruskan ke Telegram. Biarkan Termux tetap jalan.

## Biar jalan terus
- `termux-wake-lock` dulu sebelum `node index.js` supaya tidak tertidur.
- Auto-jalan saat HP restart: taruh skrip start di `~/.termux/boot/` (butuh Termux:Boot). Contoh isi file `~/.termux/boot/start-wa.sh`:
  ```sh
  #!/data/data/com.termux/files/usr/bin/sh
  termux-wake-lock
  cd ~/wa-bridge && node index.js
  ```
- Matikan optimasi baterai untuk Termux di Setelan Android.

## Setelan (config.js)
- `TG_TOKEN`, `TG_CHAT_ID`: tujuan Telegram (disarankan grup/chat khusus Business).
- `LABEL`: tulisan di atas tiap pesan (default "🏪 Business").
- `FORWARD_OUTGOING`: `true` = pesan keluar ikut; `false` = hanya masuk.
- `FORWARD_IMAGES`: `true` = gambar ikut.

## Catatan
- WhatsApp minta perangkat utama (iOS) online minimal sekali per ±2 minggu, atau perangkat tertaut keluar.
- Kalau keluar sendiri (logout): hapus folder `auth`, jalankan `node index.js` lagi, scan QR ulang.
- Hanya teks & gambar yang diteruskan penuh; video/dokumen/suara/stiker dikirim sebagai penanda singkat.

## Cara "tap sekali"

Setelah `git clone` + `npm install`, jalankan sekali: `bash setup.sh`.
Ini memasang ikon **WA-Bridge** (lewat app **Termux:Widget**) dan auto-start (**Termux:Boot**).
Scan QR dulu sekali dengan `node index.js`; setelahnya cukup tap ikon di home screen.
