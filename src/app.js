let current = 0,
  lower = 2,
  upper = 6,
  fraction = 1,
  running = false,
  lifted = false,
  lift = 0,
  weather = 0,
  state,
  clock = 0;
function pick(i) {
  current = i;
  const [, a, b, l, u, m, story] = cases[i];
  lower = l;
  upper = u;
  weather = m;
  fraction = 1;
  lifted = false;
  lift = 0;
  running = false;
  set('lesson', story);
  selectBtn('days', i);
  update();
}
function update() {
  state = budget(current, lower, upper, fraction);
  const { centre, outer, vertical, kind, change } = state;
  if (!lifted && motion.matches) lift = 0;
  const preset = cases[current];
  set(
    'lesson',
    lower === preset[3] && upper === preset[4] && weather === preset[5]
      ? preset[6]
      : 'Custom experiment. The centre starts at ' +
          preset[1] +
          ' hPa and its surroundings at ' +
          preset[2] +
          ' hPa. Follow the air crossing the sides above and below. The map shows the wind usually associated with the resulting pressure pattern.',
  );
  $('low').value = lower;
  $('high').value = upper;
  $('moisture').selectedIndex = weather;
  $('progress').value = Math.round(360 * fraction);
  bars();
  const flow = (v) => (v === 0 ? 'Balanced' : Math.abs(v) + ' hPa ' + (v > 0 ? 'in' : 'out'));
  set('lowOut', flow(lower));
  set('highOut', flow(-upper));
  set('centre', centre.toFixed(1) + ' hPa');
  set('near', outer.toFixed(1) + ' hPa');
  set('trend', (change > 0 ? '+' : '') + change.toFixed(1) + ' hPa');
  set('vertical', vertical === 0 ? 'None' : vertical > 0 ? 'Rising' : 'Sinking');
  let mins = Math.round(360 * fraction);
  set('time', Math.floor(mins / 60) + ' h ' + String(mins % 60).padStart(2, '0') + ' m');
  set('play', running ? 'Ⅱ Pause' : fraction >= 1 ? '▶ Replay 6 hours' : '▶ Continue');
  $('lift').setAttribute('aria-pressed', lifted);
  set('lift', lifted ? 'Return the air' : 'Lift the same air');
  set(
    'status',
    lifted
      ? 'Same mass, same pressure.'
      : (kind === 'Level' ? 'Equal pressure' : kind + ' pressure') +
          ' · ' +
          (lower === upper ? 'steady' : lower > upper ? 'gaining mass' : 'losing mass') +
          '.',
  );
  set(
    'why',
    lifted
      ? 'The clock is paused. We lifted air inside the column without changing its mass. Once pressure settles, the barometer reads the same.'
      : (vertical > 0
          ? 'Air rises and cools. ' +
            (weather === 1
              ? 'This air is too dry to form cloud in the example.'
              : 'Here we assume enough lift to reach the dew point and form cloud.')
          : vertical < 0
            ? 'Air sinks and warms. ' +
              (weather === 2
                ? 'Fog can still form in cold air trapped below.'
                : 'The warming makes cloud less likely.')
            : 'The two layers share the mass change without a net vertical transfer.') +
          ' ' +
          (lower === upper
            ? 'The flows balance.'
            : 'Over six hours the centre ' +
              (lower > upper ? 'gains ' : 'loses ') +
              Math.abs(lower - upper) +
              ' hPa.'),
  );
  set(
    'feedback',
    lower === upper && vertical > 0
      ? 'Yes. Equal amounts enter low down and leave high up. The barometer holds steady.'
      : lower === upper
        ? 'Pressure is steady. Now bring air in below and send it out above.'
        : 'Try matching surface inflow to the outflow overhead.',
  );
  draw(clock);
}
function side(t) {
  const q = surface('section');
  if (!q) return;
  let { c, w, h } = q,
    x = w / 2,
    base = h * 0.81,
    top = h * 0.245,
    low = h * 0.706,
    sz = w < 470 ? 10 : 12;
  c.fillStyle = grad(c, 0, 0, h, ['#123a68', '#4386b9', '#b6e0f3', '#ffe7b8']);
  c.fillRect(0, 0, w, h);
  sun(c, w * 0.83, h * 0.38, h * 0.038);
  ground(c, w, h, base, weather === 2 ? 0.23 : 0.04);
  c.fillStyle = '#0a334534';
  c.fillRect(w * 0.3, 0, w * 0.4, base);
  for (const f of [0.3, 0.7])
    path(
      c,
      [
        [w * f, 0],
        [w * f, base],
      ],
      '#ffffff90',
      1.4,
      [4, 5],
    );
  const v = state.vertical;
  if (v > 0 && weather !== 1)
    cloud(c, v > 3 ? 180 : 108, x, h * 0.6, Math.min(w * 0.0011, h * 0.0014), 0.94);
  if (v < 0 && weather === 2) mist(c, w, h, base - 6, h * 0.155, '#f9fcffff');
  if (v < 0) mist(c, w, h, h * 0.62, h * 0.07, '#ffc37691');
  text(c, 'SIDE VIEW', 14, 19, '#ddf6ff', 10, 'left', 750);
  text(c, 'Air column', x, 20, 'white', 13);
  function arrows(ax, ay, bx, by, n, col) {
    if (!n) return;
    let dx = bx - ax,
      dy = by - ay;
    c.save();
    c.translate(ax, ay);
    c.rotate(Math.atan2(dy, dx));
    let length = Math.hypot(dx, dy);
    for (let i = 0; i < 5; i++) {
      let f = (i / 5 + t * (0.1 + Math.abs(n) * 0.042)) % 1,
        u = f * length;
      c.globalAlpha = Math.sin(Math.PI * f) * 0.93;
      path(
        c,
        [
          [u - 9, 0],
          [u + 7, 0],
        ],
        col,
        1.6 + Math.abs(n) * 0.38,
      );
      poly(c, [u + 11, 0, u + 2, -5, u + 2, 5], col);
    }
    c.restore();
  }
  for (let d of [-1, 1]) {
    let near = x + d * w * 0.09,
      far = x + d * w * 0.46;
    arrows(upper > 0 ? near : far, top, upper > 0 ? far : near, top, upper, '#a8f8ff');
    arrows(lower > 0 ? far : near, low, lower > 0 ? near : far, low, lower, '#fff2af');
    arrows(x + d * w * 0.065, v > 0 ? low : top, x + d * w * 0.065, v > 0 ? top : low, v, '#fff0a1');
  }
  seed = 238;
  for (let i = 0; i < 36; i++) {
    let u = random(),
      y = low - h * 0.075 * u - lift * h * 0.255,
      x0 = x + (random() - 0.5) * w * 0.085;
    dot(c, x0, y, 1.8, '#f9f2a5');
  }
  let cy = low - h * 0.037 - lift * h * 0.255;
  c.beginPath();
  c.ellipse(x, cy, w * 0.049, h * 0.051, 0, 0, tau);
  c.strokeStyle = '#ffdb7b';
  c.lineWidth = 2;
  c.stroke();
  pill(
    c,
    upper === 0 ? 'No upper flow' : upper > 0 ? 'Air leaves aloft' : 'Air enters aloft',
    x,
    h * 0.145,
    '#0d344cc9',
    '#d6ffff',
    sz,
  );
  pill(
    c,
    lower === 0 ? 'No surface flow' : lower > 0 ? 'Air enters below' : 'Air leaves below',
    x,
    h * 0.79,
    '#0b354cdb',
    '#fff4c7',
    sz,
  );
  [0.15, 0.5, 0.85].forEach((u, j) =>
    pill(
      c,
      (j === 1 ? state.centre : state.outer).toFixed(1) + ' hPa',
      u * w,
      h * 0.91,
      j === 1 ? '#fff' : '#0b344ce0',
      j === 1 ? '#12364e' : '#fff',
      sz,
    ),
  );
}
function map(t) {
  const q = surface('map');
  if (!q) return;
  const { c, w, h } = q,
    x = w / 2,
    y = h * 0.5,
    sz = Math.min(w, h),
    dir = state.kind === 'Level' ? 0 : Math.sign(state.contrast),
    intensity = Math.min(1, Math.abs(state.contrast) / 10);
  c.fillStyle = '#103751';
  c.fillRect(0, 0, w, h);
  for (let j = 0; j < w; j += 33)
    path(
      c,
      [
        [j, 0],
        [j, h],
      ],
      '#b6e6f511',
    );
  for (let j = 0; j < h; j += 33)
    path(
      c,
      [
        [0, j],
        [w, j],
      ],
      '#b6e6f511',
    );
  const g = c.createRadialGradient(x, y, 8, x, y, sz * 0.65);
  g.addColorStop(0, dir > 0 ? '#d48745' : '#2488b8');
  g.addColorStop(1, '#12395200');
  c.globalAlpha = intensity;
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 1;
  for (let j = 1; j <= 4; j++) {
    const r = sz * (0.066 + 0.081 * j);
    c.beginPath();
    c.ellipse(x, y, 1.27 * r, r, 0, 0, tau);
    c.strokeStyle = dir ? '#c6f0ff70' : 'transparent';
    c.lineWidth = 1;
    c.stroke();
    if (!dir) continue;
    for (let i = 0; i < 10; i++) {
      // Clockwise about a high and anticlockwise about a low, on a y-down canvas.
      // Follow the arrows across isobars as well as around the centre.
      const phase = (t * (0.11 + intensity * 0.32) + i * 0.618 + j * 0.411) % 1;
      const radius = r * Math.exp(dir * 0.25 * (phase - 0.5));
      const a = dir * phase + (i * tau) / 10 + j * 0.61;
      c.save();
      c.translate(x + Math.cos(a) * radius * 1.27, y + Math.sin(a) * radius);
      c.rotate(
        Math.atan2(
          dir * (Math.cos(a) + 0.25 * Math.sin(a)),
          dir * (-Math.sin(a) + 0.25 * Math.cos(a)) * 1.27,
        ),
      );
      c.globalAlpha = (intensity * 0.8 + 0.2) * Math.min(1, phase * 7, (1 - phase) * 7);
      let u = sz * 0.032;
      path(
        c,
        [
          [-u, 0],
          [u, 0],
        ],
        '#f3fdff',
        1.6,
      );
      poly(c, [u + 3, 0, u - 3, -3, u - 3, 3], '#f4fcff');
      c.restore();
    }
    if (dir && j % 2 === 0)
      pill(c, blend(state.centre, state.outer, j / 4).toFixed(1), x, y - r, '#153953', '#fff', 11);
  }
  text(c, 'TYPICAL UK WIND', 14, 19, '#c1ecf4', 10, 'left', 740);
  text(c, dir > 0 ? 'H' : dir < 0 ? 'L' : '=', x, y - 9, 'white', sz * 0.12, 'center', 780);
  text(c, state.centre.toFixed(1) + ' hPa', x, y + sz * 0.062, '#f1ffff', 12);
  text(
    c,
    dir > 0
      ? 'Clockwise and outwards'
      : dir < 0
        ? 'Anticlockwise and inwards'
        : 'No pressure contrast here',
    x,
    h - 16,
    '#e1fafa',
    12,
  );
}
function draw(t) {
  clock = t;
  side(t);
  map(t);
  jetView(t);
}
buttons(
  'days',
  cases.map((p) => p[0]),
  pick,
);
$('reset').onclick = () => pick(current);
$('balance').onclick = () => {
  lower = upper = 4;
  running = false;
  lifted = false;
  fraction = 1;
  update();
};
$('lift').onclick = () => {
  running = false;
  lifted = !lifted;
  if (motion.matches) lift = Number(lifted);
  update();
};
$('play').onclick = () => {
  if (fraction === 1) fraction = 0;
  running = !running;
  lifted = false;
  update();
};
$('progress').oninput = (e) => {
  running = false;
  lifted = false;
  fraction = e.target.value / 360;
  update();
};
for (const key of ['low', 'high', 'moisture'])
  $(key).oninput = () => {
    lower = +$('low').value;
    upper = +$('high').value;
    weather = $('moisture').selectedIndex;
    running = false;
    lifted = false;
    update();
  };
pick(0);
start((dt) => {
  if (running) {
    fraction = Math.min(1, fraction + dt / 9);
    running = fraction < 1;
    update();
  }
  lift += bounded(Number(lifted) - lift, -dt * 1.5, dt * 1.5);
  return false;
}, draw);
function jetView(t) {
  const q = surface('jet');
  if (!q) return;
  const { c, w, h } = q,
    extra = +$('jetFlow').value;
  c.fillStyle = grad(c, 0, 0, h, ['#143964', '#4788b4', '#ddac77', '#bd632a']);
  c.fillRect(0, 0, w, h);
  for (let j = -3; j <= 3; j++) {
    const points = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120,
        offset = bounded((u - 0.48) * 2.5);
      const y = h * 0.51 + Math.sin(u * tau) * 10 + j * (6 + extra * offset * 2.2);
      points.push([u * w, y]);
    }
    path(c, points, '#ffffff66', 1.5);
    for (let i = 0; i < 6; i++) {
      const n = Math.floor(((i / 6 + t * (0.16 - 0.018 * Math.abs(j))) % 1) * 120);
      const [x, y] = points[n];
      poly(c, [x + 6, y, x - 5, y - 3, x - 5, y + 3], '#fafffd');
    }
  }
  text(c, 'COLDER AIR', 16, 19, '#c2e8ff', 11, 'left');
  text(c, 'WARMER AIR', 16, h - 19, '#fff4c3', 11, 'left');
  pill(c, 'Jet stream →', w * 0.25, h * 0.54, '#0b3659');
  pill(c, 'Export ' + (2 + extra) + ' hPa', w * 0.73, 23);
  pill(c, 'Below ' + (1013 - extra) + ' hPa', w * 0.73, h - 23);
}
function jetUpdate() {
  const n = +$('jetFlow').value;
  bar($('jetFlow'));
  set('excess', n + ' hPa');
  set(
    'jetNote',
    n
      ? 'The upper wind removes ' +
          (2 + n) +
          ' hPa worth of air while only 2 hPa returns below. A low begins to form.'
      : 'Incoming and outgoing mass balance. Even fast winds can leave surface pressure unchanged.',
  );
  jetView(clock);
}
$('jetFlow').oninput = jetUpdate;
$('jet').parentElement.ontoggle = jetUpdate;
jetUpdate();
