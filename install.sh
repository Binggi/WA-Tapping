#!/data/data/com.termux/files/usr/bin/sh
# Installer satu baris untuk Termux. Jalankan:
#   pkg install -y curl; curl -fsSL https://raw.githubusercontent.com/Binggi/WA-Tapping/main/install.sh | sh
set -e
yes | pkg update || true
pkg install -y nodejs git

if [ -d "$HOME/wa-bridge/.git" ]; then
  cd "$HOME/wa-bridge" && git pull --rebase || true
else
  git clone https://github.com/Binggi/WA-Tapping.git "$HOME/wa-bridge"
  cd "$HOME/wa-bridge"
fi

npm install
sh setup.sh

echo ""
echo "============================================"
echo " Hampir selesai — tinggal 2 langkah sekali:"
echo "   1) Tempel blok 'cat > config.js' (berisi token) dari panduan."
echo "   2) Jalankan:  node index.js   lalu scan QR dari WhatsApp Business."
echo " Berikutnya cukup tap ikon 'WA-Bridge' di home screen."
echo "============================================"
