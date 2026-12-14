set -e
p=$PWD
mkdir -p ../../../buurtfiguren
cp ../../dist/models/bouwdoos/bank.glb ../../../buurtfiguren/
cd ../../../buurtfiguren
for m in full lite; do blender -b -t 8 --python-exit-code 1 -P "$p/bouw.py" -- buurt "$m" > "$m.log" 2>&1;done
for m in normal import; do ../cloud-tools/blender-5.3.0/blender -b Buurt.blend -t 8 --python-exit-code 1 -P "$p/buurtbeeld.py" -- "$m" "$1" > "$m.log" 2>&1;done
