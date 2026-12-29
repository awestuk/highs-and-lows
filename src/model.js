// [name, centre hPa, reference hPa, lower import, upper export, moisture, explanation]
const cases = [
  [
    'Build a low',
    1013,
    1013,
    2,
    6,
    0,
    'Start with equal pressure. In a region of spreading winds near the jet stream, more air leaves overhead than enters below. The column loses weight and a low develops. Replay the six hours to see it happen.',
  ],
  [
    'Steady low',
    1002,
    1013,
    4,
    4,
    0,
    'Four units arrive below and four leave above. Air rises through the column, but its total weight stays the same. A low can persist without getting any deeper.',
  ],
  [
    'Filling low',
    1002,
    1013,
    5,
    2,
    0,
    'More air enters near the surface than leaves aloft. The low is filling up. The barometer rises even while air in the column is still rising.',
  ],
  [
    'Build a high',
    1013,
    1013,
    -2,
    -6,
    1,
    'Upper winds bring in more air than the lower winds take away. The column gets heavier. Air moving down into higher pressure compresses and warms.',
  ],
  [
    'Winter fog',
    1032,
    1022,
    -3,
    -3,
    2,
    'Sinking air warms above cold ground. Moist air near the surface can still cool to its dew point and form fog beneath the inversion. Switch to dry air and compare.',
  ],
  [
    'Weakening high',
    1031,
    1020,
    -5,
    -2,
    1,
    'The high loses air near the surface faster than it gains air overhead. The pressure falls, yet it remains higher than its neighbours and air is still sinking.',
  ],
];
function budget(index, lower, upper, fraction) {
  const [, start, near] = cases[index];
  const change = (lower - upper) * fraction,
    centre = start + change,
    outer = near - change;
  const vertical = (lower + upper) / 2,
    contrast = centre - outer;
  return {
    change,
    centre,
    outer,
    contrast,
    vertical,
    kind: Math.abs(contrast) < 0.001 ? 'Level' : contrast > 0 ? 'High' : 'Low',
  };
}
