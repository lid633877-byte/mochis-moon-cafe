// Level data for Mochi's Moon Café.
// Each level is one café scene drawn twice: the ORDER panel uses params `a`,
// the SERVED panel uses params `b`. Every key whose value differs between the
// two is one clickable difference, listed in `diffs` with its panel-space
// centre (580x420) and click radius.
//
// v2 layout: Mochi stands behind the counter at 80% scale and the dish sits
// on the counter in front, so differences spread over the whole panel —
// window, shelf, lamps, menu, clock, picture, plant, face, hat, dish
// and both counter props — instead of clustering at the bottom centre.
// Anchors keep >= ~70px between centres so found-rings never pile up.

const base = {
  // Café set dressing (background differences).
  planet: 'ring', jar: '#ff8fab', lamp: 'coral', clock: 'noon',
  menu: 'star', bunting: 'coral', picture: 'moon', plant: 'pink',
  // Mochi.
  antennaTip: 'crescent', antennaTilt: 0, hat: 'chef', hatColor: '#ff657a',
  eye: 'open', mouth: 'smile', nose: 'oval', pocket: 'round',
  mittColor: '#ff657a', mittStripe: false, scarf: false,
  // Counter props and dish.
  propL: 'mug', propR: 'cookie', mugStripe: true, cookie: true,
  utensil: 'fork', spoon: true, balloon: true, pastry: true,
  stack: 4, butter: 'round', syrup: '#8b66e8', saucerRing: true,
  handle: 'right', steam: 'cloud', marsh: 'round', biscuit: 'full',
  scoops: 3, topper: 'cherry', base: 'cone', waferStripe: true, ring: 'wide',
  parcel: 'square', ribbon: 'cross', seal: 'moon', wheels: 3, cartHandle: 'tall',
  cake: 'dome', candles: 3, icing: '#ff8fab', plate: 'round',
};

function level(name, dish, seconds, changes, diffs) {
  const a = { ...base };
  const b = { ...base, ...changes };
  return { name, dish, seconds, a, b, diffs };
}

// Shared difference anchors in panel space (580x420).
const at = {
  // Set dressing.
  planet: [84, 108, 42], jar: [498, 92, 40], lamp: [402, 60, 38],
  clock: [508, 196, 38], menu: [79, 212, 42], bunting: [360, 44, 32],
  picture: [508, 278, 38], plant: [126, 314, 28],
  balloon: [498, 96, 48],
  // Mochi (80% scale, centre 290,205).
  antenna: [400, 107, 40], hat: [290, 100, 50], eye: [340, 183, 34],
  mouth: [290, 228, 34], nose: [290, 206, 30], pocket: [216, 267, 38],
  mittL: [148, 243, 38], scarf: [376, 278, 40],
  // Dish on the counter (84% scale about 290,398) and counter props.
  dishTop: [290, 316, 44], stackL: [225, 359, 44], steam: [290, 292, 40],
  handleR: [352, 366, 44], scoops: [285, 288, 40], baseC: [328, 366, 42],
  parcelL: [222, 352, 44], seal: [302, 300, 40], wheels: [290, 398, 46],
  cartHandle: [468, 331, 40], cakeL: [228, 362, 44], candles: [290, 282, 40],
  icingR: [352, 330, 42], plateC: [290, 398, 46],
  propL: [78, 354, 42], propR: [502, 354, 42],
};
const d = (key, anchor, alt) => {
  const diff = { key, x: at[anchor][0], y: at[anchor][1], r: at[anchor][2] };
  if (alt) { diff.altX = alt[0]; diff.altY = alt[1]; }
  return diff;
};

export const LEVELS = [
  level('First Shift', 'cookiePlate', 75,
    { antennaTip: 'star', hatColor: '#ffd35a', planet: 'plain',
      mugStripe: false, cookie: false },
    [d('antennaTip', 'antenna'), d('hatColor', 'hat'), d('planet', 'planet'),
     d('mugStripe', 'propL'), d('cookie', 'propR')]),
  level('Pancake Planet', 'pancakes', 85,
    { stack: 2, butter: 'star', utensil: 'spoon', mouth: 'open',
      lamp: 'gold', clock: 'three', menu: 'heart' },
    [d('stack', 'stackL'), d('butter', 'dishTop'), d('utensil', 'propR'),
     d('mouth', 'mouth'), d('lamp', 'lamp', [178, 60]), d('clock', 'clock'),
     d('menu', 'menu')]),
  level('Comet Cocoa', 'cocoa', 95,
    { handle: 'left', steam: 'spiral', mittColor: '#ffd35a', antennaTilt: 1,
      biscuit: 'half', scarf: true, jar: '#76e5bd', plant: 'gold' },
    // The mug handle jumps sides, so both handle spots accept the click.
    [d('handle', 'handleR', [228, 366]), d('steam', 'steam'),
     d('mittColor', 'mittL'), d('antennaTilt', 'antenna'),
     d('biscuit', 'propL'), d('scarf', 'scarf'), d('jar', 'jar'),
     d('plant', 'plant')]),
  level('Saturn Sundae', 'sundae', 105,
    { scoops: 2, base: 'cup', waferStripe: false, spoon: false,
      pocket: 'diamond', eye: 'wink', bunting: 'mint', picture: 'star' },
    [d('scoops', 'scoops'), d('base', 'baseC'), d('waferStripe', 'propL'),
     d('spoon', 'propR'), d('pocket', 'pocket'), d('eye', 'eye'),
     d('bunting', 'bunting'), d('picture', 'picture')]),
  level('Meteor Delivery', 'parcel', 115,
    { parcel: 'round', seal: 'star', wheels: 2, cartHandle: 'short',
      hat: 'capRound', nose: 'heart', pastry: false, planet: 'plain',
      menu: 'heart' },
    [d('parcel', 'parcelL'), d('seal', 'seal'), d('wheels', 'wheels'),
     d('cartHandle', 'cartHandle'), d('hat', 'hat'), d('nose', 'nose'),
     d('pastry', 'propL'), d('planet', 'planet'), d('menu', 'menu')]),
  level('Midnight Feast', 'cake', 125,
    { cake: 'cone', candles: 2, icing: '#ffd35a', plate: 'star',
      utensil: 'spoon', hat: 'crown', eye: 'wink', mittStripe: true,
      balloon: false, clock: 'three' },
    [d('cake', 'cakeL'), d('candles', 'candles'), d('icing', 'icingR'),
     d('plate', 'plateC'), d('utensil', 'propR'), d('hat', 'hat'),
     d('eye', 'eye'), d('mittStripe', 'mittL'), d('balloon', 'balloon'),
     d('clock', 'clock')]),
];

// Sanity: listed differences must differ, and every differing key is listed.
for (const lv of LEVELS) {
  const listed = new Set(lv.diffs.map((diff) => diff.key));
  for (const diff of lv.diffs) {
    if (lv.a[diff.key] === lv.b[diff.key]) throw new Error(`diff ${diff.key} identical in ${lv.name}`);
  }
  for (const key of Object.keys(base)) {
    if (lv.a[key] !== lv.b[key] && !listed.has(key)) {
      throw new Error(`unlisted difference ${key} in ${lv.name}`);
    }
  }
}
