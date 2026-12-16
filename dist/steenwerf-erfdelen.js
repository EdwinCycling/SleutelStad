import {SMALL_FARM_PARTS} from './steenwerf-kleine-dieren.js';
import {HORSE_PARTS} from './steenwerf-paarden-data.js';
// Pinned assets from the existing animal-yard and weidedieren source manifests.
export const FARM_PARTS = [
 {
  "id": "erf-draaipoort",
  "label": "Weidepoort",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.016,
    0.0215,
    -0.118
   ],
   "max": [
    1.09,
    0.9585,
    0.036413
   ],
   "size": [
    1.106,
    0.937,
    0.154413
   ]
  },
  "modelPath": "dierenwerf/web/draaipoort.glb",
  "sha256": "2ea42f9ca8f20359068455ed83dbf441c11de80e297d92d1e7e3db1d27642c80",
  "price": 4,
  "y": 0,
  "layer": "fence",
  "solid": true
 },
 {
  "id": "erf-gaashek-laag",
  "label": "Laag gaashek",
  "version": "1.0.0",
  "bounds": {
   "min": [
    0.04848,
    0.0475,
    -0.034
   ],
   "max": [
    1.15152,
    0.5335,
    0.043
   ],
   "size": [
    1.10304,
    0.486,
    0.077
   ]
  },
  "modelPath": "dierenwerf/web/gaashek-laag.glb",
  "sha256": "00cbacd3f8ee9d6bb39e2a9310595cd01510d2c11642685e29dd2b9ad5038dce",
  "price": 4,
  "y": 0,
  "layer": "fence",
  "solid": true
 },
 {
  "id": "erf-lattenhek",
  "label": "Houten weidehek",
  "version": "1.0.0",
  "bounds": {
   "min": [
    0.05,
    0.0145,
    -0.034
   ],
   "max": [
    1.15,
    0.9715,
    0.073
   ],
   "size": [
    1.1,
    0.957,
    0.107
   ]
  },
  "modelPath": "dierenwerf/web/lattenhek.glb",
  "sha256": "48e19765cb8becb03a93cca9bd01ef5aaa39b70e0cc04650bd332bd1c9a1fdb4",
  "price": 4,
  "y": 0,
  "layer": "fence",
  "solid": true
 },
 {
  "id": "erf-paal",
  "label": "Houten hekpaal",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.0595,
    0,
    -0.0595
   ],
   "max": [
    0.0595,
    1.092,
    0.0595
   ],
   "size": [
    0.119,
    1.092,
    0.119
   ]
  },
  "modelPath": "dierenwerf/web/paal.glb",
  "sha256": "95926b3f554dba6d5a419158c45a823387138652a118e87d5259bea638723d63",
  "price": 4,
  "y": 0,
  "layer": "post",
  "solid": true
 },
 {
  "id": "erf-schuilhuis",
  "label": "Kleine schuilhut",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.516782,
    0,
    -0.375
   ],
   "max": [
    0.516782,
    0.65,
    0.377
   ],
   "size": [
    1.033564,
    0.65,
    0.752
   ]
  },
  "modelPath": "dierenwerf/web/schuilhuis.glb",
  "sha256": "b14ecf68bb4dac74d98bb4ef456b74a02995999bfb971c77d162521ac1890a73",
  "price": 4,
  "y": 0,
  "layer": "prop",
  "solid": true
 },
 {
  "id": "erf-schuilstal",
  "label": "Open schuilstal",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.8805,
    0,
    -0.561486
   ],
   "max": [
    0.8805,
    1.429564,
    0.7595
   ],
   "size": [
    1.761,
    1.429564,
    1.320986
   ]
  },
  "modelPath": "dierenwerf/web/schuilstal.glb",
  "sha256": "e569e1f1717c139b7b8ad0c5354948edd5497b6e73660ae22ccf2db3c038fb39",
  "price": 4,
  "y": 0,
  "layer": "prop",
  "solid": true
 },
 {
  "id": "erf-voederbak",
  "label": "Voederbak",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.354,
    0,
    -0.198
   ],
   "max": [
    0.354,
    0.241,
    0.198
   ],
   "size": [
    0.708,
    0.241,
    0.396
   ]
  },
  "modelPath": "dierenwerf/web/voederbak.glb",
  "sha256": "e0a3885e921221312ee4b1fde733773a43bb0d0de32745744409b7efa8bfbbda",
  "price": 4,
  "y": 0,
  "layer": "prop",
  "solid": true
 },
 {
  "id": "erf-dwerggeit",
  "label": "Dwerggeit",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.17401,
    1e-06,
    -0.340135
   ],
   "max": [
    0.17401,
    0.795365,
    0.493033
   ],
   "size": [
    0.34802,
    0.795364,
    0.833168
   ]
  },
  "modelPath": "dierenwerf/web/dwerggeit.glb",
  "sha256": "f9b429fd0cfbb86ee99c3f88db152d54939063633f1841600780ba0002f6f39d",
  "price": 4,
  "y": 0,
  "layer": "prop",
  "solid": false,
  "activity": "Stap"
 },
 {
  "id": "erf-konijn-bont",
  "label": "Bont konijn",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.11631,
    1e-06,
    -0.212373
   ],
   "max": [
    0.109862,
    0.339399,
    0.232593
   ],
   "size": [
    0.226172,
    0.339398,
    0.444965
   ]
  },
  "modelPath": "dierenwerf/web/konijn-bont.glb",
  "sha256": "47bd1dfc307610c279f94b2ef0bc9f808c05bfbf04c7ca8cae5faeaff6c79cf2",
  "price": 4,
  "y": 0,
  "layer": "prop",
  "solid": false,
  "activity": "Rust"
 },
 {
  "id": "erf-konijn-wildkleur",
  "label": "Wildkleur konijn",
  "version": "1.0.0",
  "bounds": {
   "min": [
    -0.1127,
    1e-06,
    -0.212373
   ],
   "max": [
    0.110263,
    0.339287,
    0.23202
   ],
   "size": [
    0.222964,
    0.339286,
    0.444393
   ]
  },
  "modelPath": "dierenwerf/web/konijn-wildkleur.glb",
  "sha256": "491bbcaf9efff3c5239dfe244295dc5291b8822fdec22021ef19545c4cab48d0",
  "price": 4,
  "y": 0,
  "layer": "prop",
  "solid": false,
  "activity": "Rust"
 },
 {
  "id": "erf.koe-zwartbont",
  "label": "Fries-Hollands zwartbont",
  "version": "1.1.0",
  "bounds": {
   "min": [
    -0.37675,
    0,
    -1.091776
   ],
   "max": [
    0.37675,
    1.589,
    1.727154
   ],
   "size": [
    0.7535,
    1.589,
    2.818929
   ]
  },
  "modelPath": "weidedieren/koe-zwartbont-Lite.glb",
  "sha256": "db8cf93e3c26a458a2e4b5290fa9d1d0b467e36e99f90fe584f78b4ff8957d47",
  "price": 4,
  "y": 0,
  "layer": "animal",
  "solid": false,
  "activity": "Graze",
  "fullPath": "weidedieren/koe-zwartbont.glb",
  "fullSha256": "8d448360704589e29b240bdeb6d8084df25a7ced59cd672022234d4979760ae7"
 },
 {
  "id": "erf.koe-lakenvelder",
  "label": "Zwarte Lakenvelder",
  "version": "1.1.0",
  "bounds": {
   "min": [
    -0.372983,
    0,
    -1.041554
   ],
   "max": [
    0.372983,
    1.604242,
    1.647704
   ],
   "size": [
    0.745965,
    1.604242,
    2.689258
   ]
  },
  "modelPath": "weidedieren/koe-lakenvelder-Lite.glb",
  "sha256": "1567fee11ced8ec4016769abe3c407f3155a4ed0db569dc0049beb6870b27d01",
  "price": 4,
  "y": 0,
  "layer": "animal",
  "solid": false,
  "activity": "Graze",
  "fullPath": "weidedieren/koe-lakenvelder.glb",
  "fullSha256": "f3812e3376676f61f924d285194a7eb2e26a7a6f9cec8fa91cabf68f0fd055e7"
 },
 {
  "id": "erf.koe-jersey",
  "label": "Jersey",
  "version": "1.1.0",
  "bounds": {
   "min": [
    -0.285576,
    0,
    -0.977139
   ],
   "max": [
    0.285576,
    1.388786,
    1.545802
   ],
   "size": [
    0.571153,
    1.388786,
    2.522942
   ]
  },
  "modelPath": "weidedieren/koe-jersey-Lite.glb",
  "sha256": "483f00434a2473532a9d593042b059738034e4e50a59707bac5d6fa5f26b808a",
  "price": 4,
  "y": 0,
  "layer": "animal",
  "solid": false,
  "activity": "Graze",
  "fullPath": "weidedieren/koe-jersey.glb",
  "fullSha256": "7f563b95fa0ae7589a59934c5c1ea11ed51c55d5164fa10fe9d09cd531550983"
 },
 {
  "id": "erf.varken-roze",
  "label": "Roze varken",
  "version": "1.1.0",
  "bounds": {
   "min": [
    -0.248,
    0,
    -0.776913
   ],
   "max": [
    0.248,
    0.722958,
    0.946566
   ],
   "size": [
    0.496,
    0.722958,
    1.723479
   ]
  },
  "modelPath": "weidedieren/varken-roze-Lite.glb",
  "sha256": "60bee52833d63e2a693c8644ccefde1420d2aea1bcdad3b352fa7e95bbeab207",
  "price": 4,
  "y": 0,
  "layer": "animal",
  "solid": false,
  "activity": "Root",
  "fullPath": "weidedieren/varken-roze.glb",
  "fullSha256": "a38c061691ebf985c3c9bfff2938b562651732c06001abde8c69593be6539c02"
 },
 {
  "id": "erf.hen-bruin",
  "label": "Bruine leghen",
  "version": "1.1.0",
  "bounds": {
   "min": [
    -0.16415,
    1.9e-05,
    -0.317265
   ],
   "max": [
    0.164854,
    0.577995,
    0.273
   ],
   "size": [
    0.329004,
    0.577976,
    0.590265
   ]
  },
  "modelPath": "weidedieren/hen-bruin-Lite.glb",
  "sha256": "09494c21cd37a47748952f4dbfdd631b8bcc8cf01d6a9c6c1f3288552274898d",
  "price": 4,
  "y": 0,
  "layer": "animal",
  "solid": false,
  "activity": "Peck",
  "fullPath": "weidedieren/hen-bruin.glb",
  "fullSha256": "233f9ab642674b01587a440fb386043e7e19f81b04466aa1e9841b8fff21e2d8"
 },
 {
  "id": "erf-klinkers",
  "label": "Klinkerpad",
  "version": "1.0.0",
  "price": 3,
  "y": 0,
  "layer": "floor",
  "builtin": "farm-path",
  "bounds": {
   "min": [
    -1.2,
    0,
    -1.2
   ],
   "max": [
    1.2,
    0.03,
    1.2
   ],
   "size": [
    2.4,
    0.03,
    2.4
   ]
  }
 },
 ...SMALL_FARM_PARTS, ...HORSE_PARTS
];
