cd /tmp/mimo-iptv/test
PORT=8099 node mock.js >/tmp/mock.log 2>&1 & M=$!
(cd /tmp/mimo-iptv && python3 -m http.server 8100 >/tmp/h.log 2>&1) & H=$!
sleep 2
"$@"
kill $M $H 2>/dev/null
