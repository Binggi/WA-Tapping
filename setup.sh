#!/data/data/com.termux/files/usr/bin/sh
# Setup sekali jalan: pasang ikon "tap sekali" (Termux:Widget) + auto-start (Termux:Boot).
set -e
cd "$HOME/wa-bridge" || exit 1

mkdir -p "$HOME/.shortcuts" "$HOME/.termux/boot"
cp -f start.sh "$HOME/.shortcuts/WA-Bridge"
cp -f start.sh "$HOME/.termux/boot/wa-bridge"
chmod +x start.sh "$HOME/.shortcuts/WA-Bridge" "$HOME/.termux/boot/wa-bridge"

if [ ! -f config.js ]; then
  cp config.example.js config.js
  echo ">> config.js dibuat dari contoh — ISI token & chat id dulu."
fi

echo ""
echo "Setup selesai."
echo "  1) Isi token: tempel blok 'cat > config.js' dari panduan (sekali saja)."
echo "  2) Jalankan pertama: node index.js  → scan QR dari WhatsApp Business."
echo "  3) Berikutnya: tap ikon 'WA-Bridge' di home screen (butuh app Termux:Widget),"
echo "     atau otomatis jalan saat HP dinyalakan (butuh app Termux:Boot)."
