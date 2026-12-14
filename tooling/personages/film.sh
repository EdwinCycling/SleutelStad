set -e
p=$(cd "$(dirname "$0")" && pwd)
cd "${1:-../../../personages}"
"${BLENDER53:-../cloud-tools/blender-5.3.0/blender}" -b Personages.blend -t 12 --python-exit-code 1 -P "$p/beeld.py" -- film >film.log 2>&1
ffmpeg -v error -y -framerate 15 -i proefbeeld/%03d.jpg -threads 5 -vcodec libx264 -pix_fmt yuv420p -crf 16 -movflags +faststart Sleutelstad-Personages.mp4
