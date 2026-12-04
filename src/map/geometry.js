// Illustrative geometry for North Dhaka on a 1600×1000 canvas (north up).
// Shapes are drawn by hand to read like a printed logistics map, not survey-accurate.

export const MAP_W = 1600;
export const MAP_H = 1000;

export const water = {
  turag: 'M352 -30 C 318 90 262 170 250 262 S 306 430 282 520 S 168 690 176 800 S 236 930 214 1040',
  khal: 'M262 236 C 380 262 500 206 640 236 S 846 282 962 238 S 1190 196 1320 236 S 1500 284 1640 250',
  lake: 'M548 612 C 566 590 612 596 628 618 S 640 690 616 716 S 560 742 546 716 S 532 636 548 612z',
  lake2: 'M392 600 C 404 588 430 594 432 612 S 424 652 406 656 S 382 640 384 624z',
};

export const zones = {
  uttara: 'M486 300 L 952 288 L 1006 420 L 1014 905 L 526 920 L 470 610 Z',
  diabari: 'M300 372 L 468 360 L 474 640 L 316 652 Z',
  tongi: 'M866 34 L 1360 26 L 1372 214 L 1320 226 L 1180 212 L 962 236 L 880 220 Z',
  airport: 'M1060 330 L 1296 318 L 1344 944 L 1094 962 L 1048 690 Z',
  khilkhet: 'M560 924 L 1020 910 L 1030 1000 L 560 1000 Z',
};

export const roads = {
  highway: 'M1004 1030 L 1012 812 L 1020 604 L 1000 424 L 962 262 L 978 120 L 1012 -30',
  ashulia: 'M962 276 C 812 300 640 304 470 292 S 210 306 -30 318',
  airportRoadEast: 'M1020 604 C 1040 560 1046 470 1060 430',
  sectorEast: 'M520 470 L 1002 456',
  sectorMid: 'M512 560 L 1010 560',
  sectorSouth: 'M530 742 L 1012 730',
  sectorNorth: 'M500 380 L 990 372',
  avenueWest: 'M640 300 L 652 920',
  avenueMid: 'M768 296 L 774 916',
  avenueEast: 'M880 292 L 888 912',
  diabariLink: 'M300 470 L 512 470',
  diabariSouth: 'M330 560 L 512 560',
  tongiIndustrial: 'M978 120 L 1360 112',
  tongiNorth: 'M1100 26 L 1110 212',
  tongiSpur: 'M1196 118 L 1196 210',
  khilkhetRoad: 'M612 1000 L 640 920',
};

export const rail = 'M1046 1030 L 1052 812 L 1058 600 L 1034 430 L 994 262 L 1016 110 L 1060 -30';

export const runway = { x1: 1146, y1: 392, x2: 1226, y2: 890 };

export const labels = [
  { text: 'UTTARA', x: 740, y: 520, size: 64, kind: 'district' },
  { text: 'TONGI', x: 1120, y: 70, size: 40, kind: 'district' },
  { text: 'DIABARI', x: 390, y: 410, size: 22, kind: 'district' },
  { text: 'KHILKHET', x: 820, y: 974, size: 22, kind: 'district' },
  { text: 'ABDULLAHPUR', x: 830, y: 322, size: 11, kind: 'place' },
  { text: 'KAMARPARA', x: 560, y: 330, size: 11, kind: 'place' },
  { text: 'HOUSE BUILDING', x: 930, y: 640, size: 10, kind: 'place' },
  { text: 'TURAG RIVER', x: 238, y: 760, size: 11, kind: 'water', rotate: -78 },
  { text: 'TONGI KHAL', x: 700, y: 250, size: 10.5, kind: 'water', rotate: 3 },
  { text: 'DHAKA–MYMENSINGH HWY', x: 1030, y: 700, size: 10, kind: 'road', rotate: -87.5 },
  { text: 'ASHULIA RD', x: 330, y: 284, size: 10, kind: 'road', rotate: -1 },
  { text: 'SHAHJALAL INTL AIRPORT', x: 1236, y: 640, size: 12, kind: 'airport', rotate: 81 },
  { text: '↗ GAZIPUR', x: 1490, y: 60, size: 13, kind: 'edge' },
  { text: '← ASHULIA · SAVAR', x: 90, y: 346, size: 12, kind: 'edge' },
  { text: 'GULSHAN · MOTIJHEEL ↓', x: 1120, y: 990, size: 12, kind: 'edge' },
];

export const sectors = [
  ['01', 900, 340], ['03', 950, 520], ['04', 900, 420], ['05', 930, 690], ['06', 830, 810], ['07', 830, 640],
  ['09', 560, 410], ['10', 710, 340], ['11', 700, 430], ['12', 580, 520], ['13', 700, 700], ['14', 600, 820],
];

// Paths trucks drive along. Each truck loops; Spotto-booked trucks are drawn in signal yellow.
export const routes = [
  { d: roads.highway, dur: 38 },
  { d: 'M1012 -30 L 978 120 L 962 262 L 1000 424 L 1020 604 L 1012 812 L 1004 1030', dur: 42 },
  { d: 'M-30 318 C 210 306 470 292 470 292 S 812 300 962 276 L 978 120 L 1360 112', dur: 46 },
  { d: 'M1360 112 L 978 120 L 962 262 L 1000 424 L 1020 604 L 1010 560 L 512 560 L 330 560', dur: 52 },
  { d: 'M500 380 L 990 372 L 1000 424 L 1002 456 L 520 470', dur: 30 },
  { d: 'M640 300 L 652 920 L 1012 908', dur: 36 },
  { d: 'M1004 1030 L 1012 812 L 1020 604 L 1000 424 L 962 262 L 978 120 L 1196 118', dur: 34 },
  { d: 'M300 470 L 512 470 L 1002 456 L 1000 424 L 962 262 L 978 120 L 1012 -30', dur: 48 },
];
