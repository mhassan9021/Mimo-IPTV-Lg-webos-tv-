#!/bin/sh
# Generates tiny local test streams (needs ffmpeg + python3). Used only by test/mock.js.
set -e
cd "$(dirname "$0")" && mkdir -p media && cd media
ffmpeg -loglevel error -y -f lavfi -i testsrc=size=640x360:rate=25 -f lavfi -i sine=frequency=440 -t 30 -c:v libx264 -pix_fmt yuv420p -c:a aac -f hls -hls_time 4 -hls_list_size 0 live.m3u8
ffmpeg -loglevel error -y -f lavfi -i testsrc=size=640x360:rate=25 -f lavfi -i sine=frequency=440 -t 30 -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart movie.mp4
# multi-audio HLS: one video rendition, English and Arabic audio renditions, WebVTT subtitles (en, ar)
ffmpeg -loglevel error -y -f lavfi -i testsrc=size=640x360:rate=25 -t 30 -c:v libx264 -pix_fmt yuv420p -f hls -hls_time 6 -hls_list_size 0 -hls_segment_filename mv%d.ts mv.m3u8
ffmpeg -loglevel error -y -f lavfi -i sine=frequency=440 -t 30 -c:a aac -f hls -hls_time 6 -hls_list_size 0 -hls_segment_filename ma_en%d.ts ma_en.m3u8
ffmpeg -loglevel error -y -f lavfi -i sine=frequency=880 -t 30 -c:a aac -f hls -hls_time 6 -hls_list_size 0 -hls_segment_filename ma_ar%d.ts ma_ar.m3u8
python3 - <<'PY'
cues_en=["WEBVTT","","00:00:01.000 --> 00:00:20.000","English subtitle line"]
cues_ar=["WEBVTT","","00:00:01.000 --> 00:00:20.000","\u0633\u0637\u0631 \u0627\u0644\u062a\u0631\u062c\u0645\u0629 \u0627\u0644\u0639\u0631\u0628\u064a\u0629"]
for n,c in (("en",cues_en),("ar",cues_ar)):
    open(f"sub_{n}.vtt","w",encoding="utf-8").write("\n".join(c)+"\n")
    open(f"sub_{n}.m3u8","w").write(f"#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:30\n#EXT-X-MEDIA-SEQUENCE:0\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXTINF:30.0,\nsub_{n}.vtt\n#EXT-X-ENDLIST\n")
open("multi.m3u8","w").write('''#EXTM3U
#EXT-X-VERSION:4
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="English",LANGUAGE="en",DEFAULT=YES,AUTOSELECT=YES,URI="ma_en.m3u8"
#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="Arabic",LANGUAGE="ar",DEFAULT=NO,AUTOSELECT=YES,URI="ma_ar.m3u8"
#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="English",LANGUAGE="en",DEFAULT=NO,AUTOSELECT=YES,URI="sub_en.m3u8"
#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="Arabic",LANGUAGE="ar",DEFAULT=NO,AUTOSELECT=YES,URI="sub_ar.m3u8"
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360,CODECS="avc1.42c01e,mp4a.40.2",AUDIO="aud",SUBTITLES="subs"
mv.m3u8
''')
# sidecar SRT files: UTF-8 English, and Arabic saved as windows-1256 (common on older subtitle sites)
open("side_en.srt","w",encoding="utf-8").write("1\n00:00:01,000 --> 00:00:20,000\nSidecar English line\n\n")
open("side_ar_cp1256.srt","wb").write("1\n00:00:01,000 --> 00:00:20,000\n\u0645\u0631\u062d\u0628\u0627 \u0628\u0643\u0645 \u0641\u064a \u0627\u0644\u0641\u064a\u0644\u0645\n\n".encode("cp1256"))
PY
