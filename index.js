// WA Bridge — teruskan pesan WhatsApp (Business) ke Telegram.
// Jalan di Android via Termux, menyambung sebagai PERANGKAT TERTAUT (scan QR sekali).
// Dapat pesan lengkap (teks + gambar), bukan preview. Tanpa browser, tanpa PC.
//
// Pustaka resmi-tidak-resmi "Baileys" (protokol WhatsApp Web). Risiko ToS sama seperti
// perangkat tertaut lain — pakai untuk akun sendiri.

const makeWASocket = require('@whiskeysockets/baileys').default;
const {
  useMultiFileAuthState, DisconnectReason, downloadMediaMessage, jidNormalizedUser, Browsers, fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys');
const P = require('pino');
const qrcode = require('qrcode-terminal');

const CONFIG = require('./config.js');

const logger = P({ level: 'silent' });
const esc = (s) => String(s ?? '').replace(/[<&>]/g, (c) => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]));
const groupNames = new Map(); // cache nama grup

/* ---------------- Telegram ---------------- */
const tgUrl = (m) => `https://api.telegram.org/bot${CONFIG.TG_TOKEN}/${m}`;

async function tgSendText(text) {
  const r = await fetch(tgUrl('sendMessage'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CONFIG.TG_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  if (!r.ok) console.error('Telegram text gagal:', r.status, await r.text());
}

async function tgSendPhoto(buffer, caption) {
  const fd = new FormData();
  fd.append('chat_id', CONFIG.TG_CHAT_ID);
  fd.append('caption', caption.slice(0, 1024));
  fd.append('parse_mode', 'HTML');
  fd.append('photo', new Blob([buffer]), 'wa.jpg');
  const r = await fetch(tgUrl('sendPhoto'), { method: 'POST', body: fd });
  if (!r.ok) console.error('Telegram foto gagal:', r.status, await r.text());
}

/* ---------------- Format pesan ---------------- */
function caption({ chat, name, number, outgoing, text, time }) {
  const who = outgoing ? `${chat || 'Chat'} (saya)` : (name || number || chat || 'Chat');
  const sub = (!outgoing && chat && chat !== who) ? ` · ${chat}` : '';
  const meta = [time, outgoing ? 'keluar' : 'masuk'].filter(Boolean).join(' · ');
  const body = text ? `\n${esc(text)}` : '';
  return `${CONFIG.LABEL}\n👤 <b>${esc(who)}</b>${esc(sub)}${body}\n<i>${esc(meta)}</i>`;
}

/* ---------------- Tangani satu pesan ---------------- */
async function handle(sock, m) {
  const msg = m.message;
  if (!msg || m.key.remoteJid === 'status@broadcast') return;

  const content = msg.ephemeralMessage?.message || msg.viewOnceMessage?.message || msg;
  const outgoing = !!m.key.fromMe;
  const jid = m.key.remoteJid || '';
  const isGroup = jid.endsWith('@g.us');

  const senderJid = isGroup ? (m.key.participant || '') : jid;
  const number = '+' + (jidNormalizedUser(senderJid).split('@')[0] || '').replace(/[^\d]/g, '');
  const name = m.pushName || '';

  let chat = isGroup ? groupNames.get(jid) : (name || number);
  if (isGroup && !chat) {
    try { chat = (await sock.groupMetadata(jid)).subject; groupNames.set(jid, chat); }
    catch { chat = 'Grup'; }
  }

  const time = new Date((Number(m.messageTimestamp) || Date.now() / 1000) * 1000)
    .toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const text = content.conversation
    || content.extendedTextMessage?.text
    || content.imageMessage?.caption
    || content.videoMessage?.caption
    || content.documentMessage?.caption
    || '';

  const base = { chat, name, number, outgoing, text, time };

  // Gambar
  if (CONFIG.FORWARD_IMAGES && content.imageMessage) {
    try {
      const buffer = await downloadMediaMessage(m, 'buffer', {}, { logger, reuploadRequest: sock.updateMediaMessage });
      await tgSendPhoto(buffer, caption(base));
      return;
    } catch (e) {
      console.error('Gagal unduh gambar:', e.message);
      await tgSendText(caption({ ...base, text: text || '[Foto — gagal diambil]' }));
      return;
    }
  }

  // Media lain tanpa teks → beri penanda singkat
  let label = text;
  if (!label) {
    if (content.videoMessage) label = '[Video]';
    else if (content.documentMessage) label = `[Dokumen: ${content.documentMessage.fileName || ''}]`;
    else if (content.audioMessage) label = content.audioMessage.ptt ? '[Pesan suara]' : '[Audio]';
    else if (content.stickerMessage) label = '[Stiker]';
    else return; // reaksi, dsb → abaikan
  }
  await tgSendText(caption({ ...base, text: label }));
}

/* ---------------- Koneksi ---------------- */
let reconnects = 0;

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  let version;
  try { ({ version } = await fetchLatestBaileysVersion()); console.log('Versi WhatsApp Web:', version?.join('.')); }
  catch { /* pakai bawaan */ }
  const sock = makeWASocket({
    auth: state,
    version,
    logger,
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect, qr } = u;
    if (qr) {
      console.log('\nScan QR ini dari WhatsApp Business (iOS) → Setelan → Perangkat Tertaut → Tautkan perangkat:\n');
      qrcode.generate(qr, { small: true });
    }
    if (connection === 'open') { reconnects = 0; console.log('\n✓ Tersambung. Pesan baru akan diteruskan ke Telegram.\n'); }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      const nameOf = Object.keys(DisconnectReason).find((k) => DisconnectReason[k] === code);
      console.log(`\nKoneksi tertutup. Kode: ${code ?? '-'} (${nameOf || 'tidak dikenal'})`);
      if (lastDisconnect?.error?.message) console.log('Pesan:', lastDisconnect.error.message);

      if (code === DisconnectReason.loggedOut) {
        console.log('Keluar dari WhatsApp. Hapus folder "auth" lalu jalankan lagi untuk scan ulang.');
        return;
      }
      if (++reconnects > 5) {
        console.log('Gagal menyambung berkali-kali. Coba: rm -rf auth, lalu jalankan lagi. Pastikan jam HP otomatis & internet jalan.');
        return;
      }
      console.log(`Menyambung ulang (${reconnects}/5)…`);
      setTimeout(start, 3000);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return; // hanya pesan baru, bukan riwayat
    for (const m of messages) {
      if (m.key.fromMe && !CONFIG.FORWARD_OUTGOING) continue;
      try { await handle(sock, m); } catch (e) { console.error('Gagal memproses pesan:', e.message); }
    }
  });
}

start().catch((e) => { console.error('Gagal start:', e); process.exit(1); });
