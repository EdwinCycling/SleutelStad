set -eu
p=$(cd "$(dirname "$0")" && pwd)
mkdir -p "${1:-../../../personages}"
cd "${1:-../../../personages}"
for mode in detail lite;do
 blender -b -t 8 --python-exit-code 1 -P "$p/bouw.py" -- "$mode" >"$mode.log" 2>&1
done
node "$p/controle.mjs" "${VENDOR:-../sleutelstad/dist/vendor}" >test.log
for script in herlaad beeld;do
 "${BLENDER53:-../cloud-tools/blender-5.3.0/blender}" -b Personages.blend -t 8 --python-exit-code 1 -P "$p/$script.py" -- final >"$script.log" 2>&1
done
