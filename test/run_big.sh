cd /tmp/mimo-iptv/test
DELAY=1500 NL=8000 NM=15000 NS=5000 PORT=8099 node mockbig.js >/tmp/mock.log 2>&1 & M=$!
(cd /tmp/mimo-iptv && python3 -m http.server 8100 >/dev/null 2>&1) & H=$!
(cd /tmp/old40 && python3 -m http.server 8101 >/dev/null 2>&1) & H2=$!
sleep 2; "$@"; kill $M $H $H2 2>/dev/null
