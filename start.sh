#!/data/data/com.termux/files/usr/bin/sh
# Jalankan WA Bridge. Dipakai oleh ikon Termux:Widget dan auto-start Termux:Boot.
termux-wake-lock 2>/dev/null
cd "$HOME/wa-bridge" || exit 1
node index.js
