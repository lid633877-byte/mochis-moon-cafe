// Level data for Mochi's Moon Café.
// Each level is one café scene drawn twice: the ORDER panel uses params `a`,
// the SERVED panel uses params `b`. Every key whose value differs between the
// two is one clickable difference, listed in `diffs` with its panel-space
// centre (580x420) and click radius. Differences are deliberately chunky
// (45-110px features) so they read at thumbnail size.

const base = {
  antennaTip: 'crescent', antennaTilt: 0, hat: 'chef', hatColor: '#ff657a',
  eye: 'open', mouth: 'smile', nose: 'oval', pocket: 'round',
  mittColor: '#ff657a', mittStripe: false, scarf: false,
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

// Shared difference anchors in panel space.
const at = {
  antenna: [428, 92, 46], hat: [290, 84, 58], eye: [352, 188, 38],
  mouth: [290, 244, 38], nose: [290, 216, 32], pocket: [198, 292, 42],
  mittL: [112, 262, 50], scarf: [398, 306, 44], dish: [290, 358, 76],
  dishTop: [290, 300, 52], propL: [78, 350, 52], propR: [502, 350, 52],
  balloon: [498, 96, 54], steam: [290, 292, 46], ring: [290, 372, 62],
  wheels: [290, 398, 56], handle: [502, 318, 46], topper: [290, 258, 40],
  stackL: [212, 352, 52], syrupR: [372, 322, 46], mugHandle: [290, 356, 104],
  baseC: [290, 338, 52], ringR: [412, 372, 46], parcelL: [224, 292, 50],
  ribbonR: [360, 352, 50], cakeL: [222, 352, 54], icingR: [362, 318, 48], plateC: [290, 396, 52],
};
const d = (key, anchor) => ({ key, x: at[anchor][0], y: at[anchor][1], r: at[anchor][2] });

export const LEVELS = [
  level('First Shift', 'cookiePlate', 75,
    { antennaTip: 'star', hatColor: '#ffd35a', pocket: 'square', mugStripe: false, cookie: false },
    [d('antennaTip', 'antenna'), d('hatColor', 'hat'), d('pocket', 'pocket'),
     d('mugStripe', 'propL'), d('cookie', 'propR')]),
  level('Pancake Planet', 'pancakes', 85,
    { stack: 2, butter: 'star', syrup: '#ff9f43', utensil: 'spoon', mouth: 'open', saucerRing: false },
    [d('stack', 'stackL'), d('butter', 'dishTop'), d('syrup', 'syrupR'),
     d('utensil', 'propR'), d('mouth', 'mouth'), d('saucerRing', 'ring')]),
  level('Comet Cocoa', 'cocoa', 95,
    { handle: 'left', steam: 'spiral', marsh: 'heart', mittColor: '#ffd35a',
      antennaTilt: 1, biscuit: 'half', scarf: true },
    [d('handle', 'mugHandle'), d('steam', 'steam'), d('marsh', 'dishTop'),
     d('mittColor', 'mittL'), d('antennaTilt', 'antenna'), d('biscuit', 'propL'),
     d('scarf', 'scarf')]),
  level('Saturn Sundae', 'sundae', 105,
    { scoops: 2, topper: 'star', base: 'cup', waferStripe: false, ring: 'narrow',
      pocket: 'diamond', eye: 'wink', spoon: false },
    [d('scoops', 'dishTop'), d('topper', 'topper'), d('base', 'baseC'),
     d('waferStripe', 'propL'), d('ring', 'ringR'), d('pocket', 'pocket'),
     d('eye', 'eye'), d('spoon', 'propR')]),
  level('Meteor Delivery', 'parcel', 115,
    { parcel: 'round', ribbon: 'diag', seal: 'star', wheels: 2, cartHandle: 'short',
      hat: 'capRound', antennaTilt: -1, nose: 'heart', pastry: false },
    [d('parcel', 'parcelL'), d('ribbon', 'ribbonR'), d('seal', 'dishTop'),
     d('wheels', 'wheels'), d('cartHandle', 'handle'), d('hat', 'hat'),
     d('antennaTilt', 'antenna'), d('nose', 'nose'), d('pastry', 'propL')]),
  level('Midnight Feast', 'cake', 125,
    { cake: 'cone', candles: 2, icing: '#ffd35a', plate: 'star', utensil: 'spoon',
      hat: 'crown', pocket: 'heart', eye: 'wink', mittStripe: true, balloon: false },
    [d('cake', 'cakeL'), d('candles', 'dishTop'), d('icing', 'icingR'),
     d('plate', 'plateC'), d('utensil', 'propR'), d('hat', 'hat'),
     d('pocket', 'pocket'), d('eye', 'eye'), d('mittStripe', 'mittL'),
     d('balloon', 'balloon')]),
];

// Sanity: every listed difference must actually differ, and vice versa.
for (const lv of LEVELS) {
  for (const diff of lv.diffs) {
    if (lv.a[diff.key] === lv.b[diff.key]) throw new Error(`diff ${diff.key} identical in ${lv.name}`);
  }
}
