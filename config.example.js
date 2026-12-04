// Salin file ini jadi "config.js" lalu isi nilainya:
//   cp config.example.js config.js   (di Termux)
//   nano config.js
module.exports = {
  // Token bot Telegram (dari @BotFather). Boleh pakai bot yang sama dengan di PC.
  TG_TOKEN: 'ISI_TOKEN_BOT',

  // Chat id tujuan. Pakai chat/grup Telegram khusus Business supaya tidak campur dengan yang pribadi.
  TG_CHAT_ID: 'ISI_CHAT_ID',

  // Label yang muncul di atas tiap pesan, biar ketahuan ini dari showroom.
  LABEL: '🏪 Business',

  // true = pesan yang kamu kirim dari Business juga diteruskan; false = hanya yang masuk.
  FORWARD_OUTGOING: true,

  // true = teruskan gambar juga; false = teks saja.
  FORWARD_IMAGES: true,
};
