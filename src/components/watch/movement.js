// Caliber X-01. One design unit is 1/920 of the bezel diameter.
// The offscreen canvases behave like finished parts under an orthographic camera.
export const Horology = (() => {
  const PI = Math.PI,
    TAU = PI * 2,
    { cos, sin, sqrt, abs, min, max } = Math;
  const orange = '#ff511c',
    cyan = '#99ecd8',
    white = '#f4f5f7';
  const month = 29.5305888531,
    epoch = Date.UTC(2000, 0, 6, 18, 15);
  const phase = (ms) => ((((ms - epoch) / 86400000 / month) % 1) + 1) % 1;
  const clocks = (ms) => {
    const d = new Date(ms);
    return (
      d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + Math.floor(d.getMilliseconds() / 125) / 8
    );
  };
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
  let seed = 73,
    c,
    finish = 0;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const parts = new Map();
  function part(key, rx, ry, paint, res = 1.45) {
    if (!parts.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(rx * 2 * res);
      canvas.height = Math.ceil(ry * 2 * res);
      const prev = c;
      c = canvas.getContext('2d');
      c.scale(res, res);
      c.translate(rx, ry);
      paint();
      parts.set(key, { canvas, rx, ry });
      c = prev;
    }
    return parts.get(key);
  }
  function draw(p, x = 0, y = 0, angle = 0, scale = 1) {
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    if (scale !== 1) c.scale(scale, scale);
    c.drawImage(p.canvas, -p.rx, -p.ry, p.rx * 2, p.ry * 2);
    c.restore();
  }
  function at(x, y, ang, f) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    f();
    c.restore();
  }
  function radial(n, f, start = 0) {
    for (let i = 0; i < n; i++) at(0, 0, start + (i * TAU) / n, () => f(i));
  }
  const path = (s) => (typeof s === 'string' ? new Path2D(s) : s);
  function paint(p, fill, stroke, w = 1, rule = 'nonzero') {
    if (fill) {
      c.fillStyle = fill;
      c.fill(p, rule);
    }
    if (stroke) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  const shape = (s, ...style) => paint(path(s), ...style);
  function circle(x, y, r) {
    const p = new Path2D();
    p.arc(x, y, r, 0, TAU);
    return p;
  }
  const disc = (x, y, r, ...style) => paint(circle(x, y, r), ...style);
  function ring(r, t, fill, stroke, w = 1) {
    const p = circle(0, 0, r);
    p.addPath(circle(0, 0, r - t));
    paint(p, fill, stroke, w, 'evenodd');
  }
  function box(x, y, w, h, r, ...style) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(p, ...style);
  }
  function arc(r, a, b, color, w = 1) {
    const p = new Path2D();
    p.arc(0, 0, r, a, b);
    paint(p, null, color, w);
  }
  function grad(g, cols) {
    cols.forEach((stop, i) =>
      Array.isArray(stop) ? g.addColorStop(...stop) : g.addColorStop(i / (cols.length - 1), stop),
    );
    return g;
  }
  const lin = (x, y, u, v, ...cols) => grad(c.createLinearGradient(x, y, u, v), cols);
  const rad = (x, y, r, ...cols) => grad(c.createRadialGradient(x, y, 0, x, y, r), cols);
  const cone = (angle, ...cols) => grad(c.createConicGradient(angle, 0, 0), cols);
  const steel = [
    '#626775',
    '#f8faff',
    '#9ea4ac',
    '#22252b',
    '#6e727c',
    '#f2f6fe',
    '#676972',
    '#2d3036',
    '#bec1c7',
    '#616571',
    '#15171c',
    '#646870',
    '#f4f5f7',
    '#989ca5',
    '#353740',
    '#626775',
  ];
  const dark = [
    '#21242a',
    '#727886',
    '#2a2e35',
    '#090b0e',
    '#484d55',
    '#17191f',
    '#737882',
    '#1c2025',
    '#090a0d',
    '#373939',
    '#21242a',
  ];
  const brass = [
    '#936238',
    '#ffdfa2',
    '#ad7142',
    '#6c371e',
    '#e1ad70',
    '#fff0ce',
    '#a16736',
    '#6f361c',
    '#f1b66e',
    '#936238',
  ];
  const bright = (a = 0) => cone(a, ...steel),
    black = (a = 0) => cone(a, ...dark),
    gold = (a = 0) => cone(a, ...brass);
  const cases = [
    [
      '#949595',
      '#353837',
      '#141415',
      '#818382',
      '#fffffb',
      '#afb0ab',
      '#35373b',
      '#1a1c20',
      '#505253',
      '#b8b9b6',
      '#fffef7',
      '#92948f',
      '#4c4d51',
      '#222322',
      '#949595',
    ],
    [
      '#292c31',
      '#090a0d',
      '#050507',
      '#282a2f',
      '#5e6168',
      '#1e2026',
      '#101216',
      '#07080a',
      '#22242a',
      '#36393f',
      '#5c5f67',
      '#212328',
      '#14151a',
      '#090a0c',
      '#292c31',
    ],
    [
      '#b87758',
      '#7f503a',
      '#381d15',
      '#985e42',
      '#ffdeba',
      '#cb906b',
      '#774933',
      '#281916',
      '#684235',
      '#f2b487',
      '#ffdbbd',
      '#cc8460',
      '#83553d',
      '#4d271d',
      '#b87758',
    ],
  ];
  const metal = (a) => cone(a, ...cases[finish]);
  function label(t, x, y, size, col, weight = 500, spacing = 0, font = 'Inter,Arial,sans-serif') {
    c.font = weight + ' ' + size + 'px ' + font;
    c.fillStyle = col;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if ('letterSpacing' in c) c.letterSpacing = spacing + 'px';
    c.fillText(t, x + spacing / 2, y);
  }
  function shadow(n, x = 2, y = 5, opacity = 0.9) {
    c.shadowColor = 'rgba(0,0,0,' + opacity + ')';
    c.shadowBlur = n;
    c.shadowOffsetX = x;
    c.shadowOffsetY = y;
  }
  function clearShadow() {
    c.shadowColor = 'transparent';
    c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0;
  }
  function brush(r, t, count, alpha = 0.18) {
    for (let i = 0; i < count; i++) {
      const a = rand() * TAU;
      c.globalAlpha = rand() * alpha;
      arc(r - rand() * t, a, a + rand() * 0.52, rand() > 0.5 ? '#000' : '#fff', rand() * 0.9 + 0.25);
    }
    c.globalAlpha = 1;
  }
  function scratch(p, x, y, w, h, n, opacity = 0.1) {
    c.save();
    c.clip(p);
    for (let i = 0; i < n; i++) {
      c.globalAlpha = opacity * rand();
      c.fillStyle = rand() > 0.5 ? '#000' : '#fff';
      c.fillRect(x + rand() * w, y + rand() * h, 0.2 + rand() * 0.9, rand() * h * 0.5);
    }
    c.restore();
  }
  function screw(x, y, r, a = 0, torx = false) {
    at(x, y, a, () => {
      disc(0, 0, r * 1.19, '#07090a', lin(-r, -r, 0, r, '#16181d', '#f8fbfe'), r * 0.08);
      disc(0, 0, r * 1.03, black(0));
      disc(0, 0, r * 0.96, bright(1.4));
      disc(0, 0, r * 0.82, lin(-r, -r, r, r, '#20232b', '#90949b', '#494a50', '#262730'));
      if (torx) {
        const p = new Path2D();
        for (let j = 0; j < 60; j++) {
          let b = (j * TAU) / 60,
            rr = r * (0.52 + 0.1 * cos(b * 6));
          p.lineTo(cos(b) * rr, sin(b) * rr);
        }
        p.closePath();
        paint(p, '#07080a', lin(0, -r, 0, r, '#050608', '#fafafa'), r * 0.065);
        disc(0, 0, r * 0.21, '#15161a');
      } else box(-r * 0.8, -r * 0.15, r * 1.6, r * 0.3, 0.5, '#050609', '#9da0a7', 0.8);
    });
  }
  function jewel(x, y, r) {
    at(x, y, 0, () => {
      disc(0, 0, r * 1.36, '#050509', bright(0.9), 2);
      disc(0, 0, r * 1.05, gold(-0.7));
      disc(0, 0, r * 0.8, rad(-r * 0.25, -r * 0.42, r * 1.3, '#fc83ab', '#86062f', '#260010', '#f62358'));
      disc(0, 0, r * 0.28, bright(0.1), '#090913', 1);
    });
  }
  function logo(x, y, s, col) {
    at(x, y, 0, () => {
      c.scale(s, s);
      shape('M-22 16 L-3 -17 H4 L-15 16 Z M-9 16 L5 -8 L19 16 H11 L5 5 L-1 16Z', col);
    });
  }
  function bevel(p, fill, thick = 4, depth = 6) {
    p = path(p);
    c.save();
    c.translate(0, depth);
    paint(p, '#08090d', '#010204', thick + 3);
    c.restore();
    paint(
      p,
      fill,
      lin(-50, -180, 65, 180, '#fff', '#484e56', '#24272b', '#e9eef9', '#30343a', '#777b82'),
      thick,
    );
    paint(p, null, '#090a0f', 0.75);
  }

  // The curved straps, fluted lugs, carbon carrier and milled case.
  function band(kind) {
    return part(
      'band' + kind,
      310,
      1570,
      () => {
        radial(2, () => {
          const p = path('M-256 362 L-239 515 Q-226 830 -212 1570 L212 1570 Q226 830 239 515 L256 362Z');
          const tan = kind === 2,
            textile = kind === 1;
          const palette = tan
            ? ['#130f0d', '#83604b', '#392620', '#654537', '#51352a', '#21120e', '#6b4835', '#130d0a']
            : textile
              ? ['#07090e', '#374257', '#111b2b', '#263143', '#171e2c', '#0b0e15', '#313748', '#07090d']
              : ['#030305', '#3e4249', '#111216', '#282b30', '#17191d', '#070709', '#1c1e22', '#030305'];
          const g = lin(-250, 0, 250, 0, ...palette);
          paint(p, g, '#050609', 5);
          c.save();
          c.clip(p);
          if (kind === 0) {
            for (const side of [-1, 1]) {
              c.save();
              c.scale(side, 1);
              shape(
                'M145 465 H211 L180 1570 H125 Z',
                lin(142, 0, 201, 0, '#0b0c0e', '#202227', '#050505'),
                '#030407',
                4,
              );
              shape('M145 488 L125 1570', null, '#45474e', 2);
              shape('M217 470 L187 1570', null, '#070709', 6);
              c.restore();
            }
            for (let y = 484; y < 1570; y += 13) {
              let w = 132 - (y - 484) * 0.03;
              box(-w, y, w * 2, 10, 2, lin(0, y, 0, y + 10, '#515357', '#292a2b', '#17181a', '#060708'));
            }
          }
          for (let i = 0; i < 44000; i++) {
            const x = rand() * 500 - 250,
              y = 460 + rand() * 1110;
            c.fillStyle = rand() > 0.5 ? '#ffffff10' : '#0003';
            c.fillRect(x, y, tan ? 4 : 2, tan ? 2 : 3);
          }
          if (kind !== 0) {
            if (textile)
              for (let y = 466; y < 1570; y += 6)
                for (let x = -248; x < 250; x += 9) {
                  box(x, y + (x % 2 ? 2 : 0), 6, 4, 1, '#0006', '#ffffff21', 1);
                }
            for (const side of [-1, 1])
              for (let y = 482; y < 1570; y += 25) {
                box(side * (211 - (y - 478) * 0.046), y, 6, 17, 3, tan ? '#ce9970' : '#626d7c', '#090a0f', 1);
              }
          }
          paint(p, lin(0, 485, 0, 1100, '#000e', [0.15, '#0000'], '#0002', '#0004'));
          c.restore();
        });
      },
      1,
    );
  }
  function lugs() {
    return part('lugs' + finish, 520, 555, () => {
      radial(2, () => {
        shape(
          'M-398 224 L-302 487 Q-298 501 -284 501 H284 Q298 501 302 487 L398 224Z',
          '#08090b',
          black(0.2),
          7,
        );
        box(-255, 380, 510, 87, 13, lin(0, 382, 0, 468, '#0b0d13', '#353940', '#05060a'), black(1), 3);
        for (let j = -8; j <= 8; j++) box(j * 24 - 10, 420, 20, 41, 1, black(1));
        box(-216, 399, 432, 61, 9, '#0f1013', bright(0.3), 2);
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          const p = path('M206 340 L235 493 L258 516 L302 511 L391 309 L422 181Z');
          const color =
            finish === 2
              ? ['#80503c', '#fad0ac', '#9b6249', '#281511']
              : finish === 1
                ? ['#0a0b0c', '#4a4c52', '#1c1d20', '#060607']
                : ['#262832', '#e0e2e8', '#6b6d71', '#0c0d10'];
          paint(p, lin(210, 470, 360, 505, ...color), metal(2), 5);
          shape(
            'M298 512 L391 309 L422 181 L394 221 L277 509Z',
            lin(260, 500, 370, 340, ...color.slice().reverse()),
            metal(1),
            2,
          );
          shape('M226 424 L255 502 L277 506 L331 342Z', metal(0.4));
          scratch(p, 205, 293, 197, 228, 2000, 0.17);
          screw(270, 470, 16, 0.3, true);
          c.restore();
        }
      });
      // Crown guards
      for (const s of [-1, 1]) {
        c.save();
        c.scale(1, s);
        const guard = path('M411 61 L503 81 L490 145 L426 210 L373 210Z');
        bevel(guard, lin(442, 171, 493, 180, '#050507', '#222326', '#989da6', '#24262a'), 3, 5);
        scratch(guard, 409, 36, 102, 180, 1600, 0.15);
        shape('M455 94 L490 102 L485 130 L442 174Z', '#090a0e', metal(0), 2);
        shape('M426 210 L480 137 L500 85 L505 94 L484 155 L435 210Z', '#121419', bright(0.2), 2);
        c.restore();
      }
      disc(0, 0, 457, black(0), '#08090b', 5);
      ring(454, 11, metal(0.3));
      ring(437, 3, '#17191f');
      disc(0, 0, 410, rad(50, 50, 419, '#282b32', '#111217', '#040507'));
      brush(421, 210, 5500, 0.07);
      radial(24, (i) => {
        disc(0, -372, 20, bright(i));
        disc(0, -372, 17, '#090a0f');
      });
      ring(343, 9, black(0.2));
      ring(330, 2, bright(2));
      radial(6, () => {
        screw(0, -288, 16, 0.25, true);
      });
      logo(0, -70, 2.6, '#989aa2');
      label('A E T H E R', 0, 12, 30, '#aaaeba');
      label('CALIBER X-01     /     30 ATM', 0, 60, 15, '#8a92a6', 500, 2);
    });
  }
  function crown() {
    return part('crown' + finish, 98, 95, () => {
      box(-96, -56, 160, 112, 6, '#090a0e');
      const g = lin(0, -80, 0, 81, '#101013', '#878992', '#242633', '#686969', '#090a0d', '#17191f', '#000');
      box(-49, -80, 94, 160, 13, g, '#08090b', 3);
      box(-28, -78, 13, 156, 3, lin(0, -78, 0, 78, '#641600', orange, '#ff9146', orange, '#4b1000'));
      box(-10, -84, 69, 168, 12, '#050506', metal(0), 2);
      for (let i = -8; i <= 8; i++) {
        let b = (i * PI) / 18,
          y = sin(b) * 82,
          t = 12 * cos(b);
        box(
          -7,
          y - t * 0.5,
          63,
          t,
          1,
          lin(0, y - t * 0.5, 0, y + t * 0.5, '#1b1c1e', '#c3c0bf', '#5b5e64', '#202127', '#0c0d11'),
        );
      }
      box(-7, -84, 66, 168, 10, lin(0, -85, 0, 85, '#0008', '#0000', '#0002', '#000c', '#0008'));
      at(56, 0, 0, () => {
        c.scale(0.36, 1);
        disc(0, 0, 80, metal(0.5), '#090a0f', 4);
        disc(0, 0, 70, black(2));
        disc(0, 0, 56, '#121418', bright(2), 3);
        logo(0, 0, 1.8, '#999ca2');
      });
    });
  }
  function bezel() {
    return part('bezel' + finish, 474, 474, () => {
      ring(460, 58, '#0a0b0d', '#050607', 3);
      ring(459, 8, metal(-0.46));
      ring(457, 4, bright(-0.8));
      ring(452, 44, metal(-0.04));
      brush(452, 44, 11500, 0.19);
      ring(
        452,
        43,
        cone(
          0.02,
          '#0005',
          '#0d0e17a3',
          '#0707091c',
          '#03030560',
          '#fdfdff1a',
          '#05060869',
          '#05060d33',
          '#fff2',
          '#ffffff55',
          '#fff0',
          '#080a1199',
          '#1116',
          '#0005',
        ),
      );
      ring(449, 38, rad(0, 0, 449, [0, '#0000'], [0.92, '#05060b24'], [0.98, '#07070800'], [1, '#c6ddfa1f']));
      ring(452, 1.5, bright(1.5));
      ring(410, 2, '#15161b');
      ring(408, 7, bright(1.2));
      ring(401, 3, '#08090b');
      ring(398, 4, black(-0.9));
      ring(394, 1.4, bright(2));
      radial(
        8,
        (i) => {
          screw(0, -430, 14.6, 0.37 * i + 0.5, true);
        },
        PI / 8,
      );
      disc(
        0,
        0,
        394,
        lin(-181, -354, 140, 366, '#b6cdf123', '#d3e6ff05', '#9ac9ff00', '#5d81bc08', '#a3c5fa12'),
      );
      arc(391, 3.22, 5.02, lin(-390, 0, 60, -390, '#fff0', '#d9eeffb0', '#fff0'), 2.8);
    });
  }
  function wheel(r, n, spokes, warm) {
    return part(['wheel', r, n, spokes, warm].join(), r + 5, r + 5, () => {
      const shine = warm ? gold(0.4) : bright(0.5),
        flat = warm ? gold(2) : black(1);
      const p = new Path2D();
      for (let i = 0; i < n; i++)
        for (const [a, d] of [
          [0, 0.93],
          [0.21, 0.93],
          [0.33, 1],
          [0.7, 1],
          [0.79, 0.93],
        ]) {
          const b = ((i + a) * TAU) / n;
          p.lineTo(cos(b) * d * r, sin(b) * d * r);
        }
      p.closePath();
      p.addPath(circle(0, 0, r * 0.78));
      paint(p, flat, shine, 1.3, 'evenodd');
      radial(spokes, () => {
        shape('M-11 0 L-5 ' + -r * 0.8 + ' H5 L11 0Z', flat, shine, 1.5);
      });
      ring(r * 0.88, r * 0.065, shine);
      ring(r * 0.82, 1, '#17110b');
      disc(0, 0, r * 0.27, flat, shine, 2);
      ring(r * 0.19, 3, shine);
      disc(0, 0, r * 0.105, '#131217', bright(0), 2);
      brush(r * 0.93, r * 0.14, 420);
    });
  }
  function trainPlate() {
    return part('plate', 424, 424, () => {
      disc(0, 0, 412, black(1), '#08090a', 7);
      ring(404, 6, bright(0));
      disc(0, 0, 394, rad(-47, -70, 403, '#171719', '#090a0e', '#050507'));
      radial(10, (i) => {
        at(0, -287, 0, () => {
          disc(0, 0, 90, black(i));
          disc(0, 0, 86, '#050607');
          for (let j = 0; j < 16; j++) ring(81 - j * 4, 1, '#343439');
          ring(83, 3, bright(i));
        });
      });
      radial(18, (i) => screw(0, -379, 10, 0.3 * i));
      radial(3, (i) => {
        disc(0, -151, 99, '#080809', bright(i), 3);
        ring(294, 3, black(2));
      });
    });
  }
  const train = [
    [-126, -177, 112, 72, 6, 0, -1 / 6],
    [103, -175, 105, 68, 6, 0, 0.18],
    [-256, -65, 57, 32, 6, 1, 8],
    [254, -80, 63, 38, 7, 0, -7],
    [244, 97, 94, 53, 7, 1, 1.45],
    [-246, 86, 86, 48, 6, 1, -2.2],
    [-165, 214, 66, 38, 5, 0, 4.5],
    [146, 226, 71, 44, 5, 0, -4.25],
    [0, 0, 109, 80, 7, 1, 1],
    [-110, 52, 92, 75, 5, 0, -8],
    [-57, 142, 70, 60, 6, 1, 60],
    [60, 184, 57, 15, 4, 0, -960],
  ];
  // A darker copy of each cut wheel preserves the teeth and spoke openings
  // through its thickness, including when the train is turning.
  function flank(face, teeth, warm) {
    const { rx, ry } = face;
    return part(['flank', rx, teeth, warm].join(), rx, ry, () => {
      draw(face);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = warm ? '#451c0ab3' : '#090d16a8';
      c.fillRect(-rx, -ry, rx * 2, ry * 2);
    });
  }
  function gears(t, gap, u, v) {
    draw(trainPlate());
    if (gap > 0) {
      const shadows = part('trainShadows', 410, 410, () => {
        for (const [x, y, r] of train) {
          disc(x + 11, y + 13, r + 13, rad(x + 11, y + 13, r + 13, '#000', '#000', [0.8, '#000e'], '#0000'));
        }
      }, 0.7);
      c.globalAlpha = gap;
      draw(shadows);
      c.globalAlpha = 1;
    }
    for (const [x, y, r, n, s, w, speed] of train) {
      const angle = ((t * TAU) / 3600) * speed;
      const face = wheel(r, n, s, w);
      const height = gap * (w ? 17 : 12);
      if (height > 0) {
        const side = flank(face, n, w);
        const slices = Math.ceil(height / 2);
        for (let i = 0; i < slices; i++) {
          const z = height * i / slices;
          draw(side, x - u * z, y - v * z, angle);
        }
      }
      const cx = x - u * height, cy = y - v * height;
      draw(face, cx, cy, angle);
      jewel(cx, cy, 9);
    }
  }
  function bridges() {
    return part('bridges', 408, 408, () => {
      ring(386, 58, black(0.2), '#07080a', 4);
      ring(332, 5, bright(0.6));
      for (let side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        const p = path('M-13 -20 L-176 -184 L-195 -266 L-279 -257 L-265 -181 L-95 14 L-45 38 L15 23Z');
        bevel(p, lin(-180, -212, -259, -147, '#14151b', '#464951', '#171920', '#07090b'), 4, 10);
        scratch(p, -268, -253, 270, 261, 4000, 0.09);
        shape('M-244 -227 L-216 -224 L-187 -172 L-55 -28 L-85 -29 L-237 -182Z', '#050507', bright(2), 2);
        screw(-230, -212, 13, 0.2);
        const q = path('M-112 149 L-272 195 L-272 253 L-202 282 L-65 229Z');
        bevel(q, black(1), 4, 10);
        scratch(q, -270, 161, 187, 132, 2000);
        shape('M-229 213 L-106 179 L-111 203 L-217 244Z', '#07090c', '#686972', 2);
        screw(-250, 226, 12, -0.7);
        disc(-150, 184, 17, black(1), bright(2), 1.5);
        screw(-150, 184, 11, -0.4);
        c.restore();
      }
      bevel('M-59 107 L-60 7 L-25 -34 L25 -34 L60 7 L59 107Z', black(0.1), 4, 8);
      disc(0, 0, 57, '#060708', bright(0.9), 3);
      disc(0, 0, 45, black(1));
      ring(43, 3, gold(0));
      at(0, 184, 0, () => {
        disc(0, 0, 135, '#06070a', black(0.3), 8);
        ring(134, 5, bright(1.3));
        ring(126, 4, black(2));
        ring(119, 2, gold(-0.2));
        radial(60, (i) => box(-1, -129, 2, i % 5 === 0 ? 7 : 3, 0, i % 5 === 0 ? white : '#888'));
        radial(3, (i) => {
          draw(wheel(47, 30, 5, i === 1), 0, -68);
          jewel(0, -68, 8);
        });
      });
    });
  }
  function balance() {
    return part('balance', 107, 107, () => {
      ring(102, 10, gold(1), '#241309', 2);
      ring(99, 2, '#ffe6bd');
      radial(4, () => {
        box(-5, -95, 10, 93, 2, gold(0.4), '#241107', 1);
      });
      radial(16, (i) => {
        if (i % 4 !== 0) disc(0, -96, 4, '#51331f', '#f2c884', 1);
      });
      disc(0, 0, 24, bright(2));
      ring(19, 6, gold(1));
    });
  }
  function cage() {
    return part('cage', 123, 123, () => {
      ring(114, 5, bright(0.1), '#1c1d22', 1);
      radial(3, () => {
        bevel(
          'M-13 -108 L-29 -24 L-19 -4 L19 -4 L29 -24 L13 -108Z',
          lin(-28, 0, 27, 0, '#414449', '#0d0e12', '#393a3d', '#868a91'),
          2.6,
          3,
        );
        shape('M-12 -30 L0 -79 L12 -30Z', '#08090a', '#737577', 1.5);
        screw(0, -108, 9, 0.8);
      });
      disc(0, 0, 27, bright(-0.2));
      disc(0, 0, 24, black(0.3));
      jewel(0, 0, 13);
    });
  }
  function spring() {
    return part('hairspring', 80, 80, () => {
      const p = new Path2D();
      for (let a = 0; a < 52; a += 0.08) {
        const r = 17 + a * 1.12;
        p.lineTo(r * cos(a), r * sin(a));
      }
      paint(p, null, lin(-50, -30, 73, 53, '#454f62', '#e3f5ff', '#576e89', '#c1d4ea', '#485870'), 2.7);
    });
  }
  function escapement(t, osc) {
    draw(bridges());
    const beat = sin((osc % 1) * TAU * 4);
    draw(balance(), 0, 184, beat * 1.15 + (t * TAU) / 60);
    draw(spring(), 0, 184, (t * TAU) / 60, 1 + beat * 0.045);
    draw(cage(), 0, 184, (t * TAU) / 60 - 0.45);
  }
  function lunarTexture() {
    return part(
      'moon',
      105,
      105,
      () => {
        disc(0, 0, 100, rad(-37, -38, 149, '#ffffff', '#bdc4cd', '#777d8c', '#131620'));
        c.clip(circle(0, 0, 100));
        for (let i = 0; i < 1400; i++) {
          let x = rand() * 200 - 100,
            y = rand() * 200 - 100,
            r = rand() ** 5 * 23 + 1;
          disc(x, y, r, rad(x, y, r, 'rgba(24,28,42,' + rand() * 0.25 + ')', '#15182200'));
        }
        for (let i = 0; i < 490; i++) {
          let x = rand() * 200 - 100,
            y = rand() * 200 - 100,
            r = rand() ** 5 * 8 + 0.65;
          disc(x, y, r, lin(x - r, y - r, x + r, y + r, '#13172094', '#595c6714', '#ffffffaa'), '#fff3', 0.7);
        }
        disc(0, 0, 99, rad(0, 0, 100, '#fff0', '#fff0', '#f5faff10', '#f9fbff9c'));
      },
      2,
    );
  }
  function moon(x, y, r, ph) {
    at(x, y, 0, () => {
      c.scale(r / 100, r / 100);
      draw(lunarTexture());
      c.beginPath();
      c.arc(0, 0, 100, PI / 2, -PI / 2, ph > 0.5);
      const k = cos(ph * TAU) * (ph > 0.5 ? -1 : 1);
      c.ellipse(0, 0, abs(k) * 100, 100, 0, -PI / 2, PI / 2, k < 0);
      c.closePath();
      c.fillStyle = lin(-100, 0, 100, 0, '#050812ed', '#11172ae7');
      c.fill();
      disc(0, 0, 100, null, '#b4d3ff59', 1.2);
    });
  }
  function dial() {
    return part('dial', 414, 414, () => {
      // Open work dial, minute track and applied indices
      ring(403, 76, '#0b0c0e', '#020304', 4);
      ring(399, 39, black(-0.3));
      ring(
        395,
        34,
        rad(
          0,
          0,
          400,
          [0, '#030407'],
          [0.895, '#030407'],
          [0.926, '#15171e'],
          [0.982, '#23262d'],
          [1, '#040507'],
        ),
      );
      ring(362, 3, bright(1));
      ring(356, 27, lin(-250, -265, 330, 277, '#2d2e31', '#090a0e', '#18191d', '#08090b'));
      brush(355, 25, 4300, 0.115);
      ring(329, 3, black(1));
      // Carry the hand arbor and reserve pivot across the dial opening.
      bevel(
        'M-335 -49 L-132 -42 L0 -16 L175 -53 L335 -66 V-44 L177 -31 L0 14 L-132 -15 L-335 -27Z',
        lin(-300, -24, 330, -32, '#26292c', '#101217', '#383a3e', '#0b0c0e', '#27292c'),
        2,
        4,
      );
      disc(0, 0, 32, '#111317', bright(0.3), 3);
      radial(240, (i) => {
        if (i % 20) box(-0.84, -390, 1.68, i % 4 === 0 ? 19 : 7, 0, i % 4 === 0 ? '#eeeef0' : '#a4a6a8');
        if (i % 20 === 0) {
          label(String(i / 4 || 60).padStart(2, '0'), 0, -378, 18, i === 0 ? orange : '#f4f5f7', 600, 1);
          box(-8, -361, 16, 4, 0.5, orange);
        }
      });
      // Suspended maker's mark
      bevel(
        'M-123 -305 L-105 -189 L-66 -141 L66 -141 L105 -189 L123 -305 Q0 -350 -123 -305Z',
        lin(-126, -288, 108, -197, '#31343b', '#131519', '#08090c', '#202126'),
        3,
        6,
      );
      for (let i = 0; i < 18; i++) box(-96, -298 + i * 7, 192, 1, 0, '#ffffff0c');
      logo(0, -253, 1.25, white);
      label('AETHER', 0, -205, 24, white, 600, 6);
      label('X-01', 0, -171, 14, '#adb0b7', 600, 4);
      // Lunar aperture
      at(194, -43, 0, () => {
        disc(0, 0, 112, '#020307', bright(0.1), 4);
        ring(108, 7, black(1));
        ring(101, 2, bright(2));
        disc(0, 0, 98, rad(-20, -45, 162, '#1c2c45', '#0b1120', '#02040b'));
        for (let i = 0; i < 190; i++) {
          const a = TAU * rand(),
            r = 97 * sqrt(rand());
          disc(cos(a) * r, sin(a) * r, rand() * 1.6, 'rgba(235,240,255,' + rand() + ')');
        }
        radial(60, (i) => box(-0.7, -97, 1.5, i % 5 ? 3 : 7, 0, '#d2d7e5'));
        ring(81, 1, '#c1d2fa45');
      });
      // Reserve sector
      at(-129, -27, 0, () => {
        const p = path('M-75 -139 Q-205 -28 -122 112 L-45 84 Q-105 -7 -22 -80Z');
        bevel(p, lin(-118, -140, -50, 96, '#363940', '#090a0d', '#1b1c20'), 3, 6);
        arc(132, 2.51, 4.07, '#030303', 12);
        arc(132, 2.51, 2.9, orange, 7);
        arc(132, 2.93, 4.07, '#e3e2e2', 6);
        for (let i = 0; i <= 24; i++)
          at(0, 0, 2.51 + (i * 1.56) / 24, () => box(141, -1, i % 4 === 0 ? 14 : 7, 2, 0, white));
        for (let i = 0; i < 4; i++)
          at(0, 0, 2.53 + i * 0.5, () => at(108, 0, PI, () => label(i * 24, 0, 0, 16, white, 500)));
        label('PWR', -56, -9, 13, '#ddd', 500, 2);
        label('RES', -56, 10, 13, '#ddd', 500, 2);
        shape('M-6 7 L-104 -82 L-99 -91 L7 -7Z', orange, '#14151c', 1);
        disc(0, 0, 19, black(1), bright(1), 2);
        screw(0, 0, 11, 0.43);
      });
      radial(12, (i) => {
        const index = (w, x) =>
          at(x, 0, 0, () => {
            const q = path('M-' + w + ' -355 H' + w + ' L' + (w - 2) + ' -295 H-' + (w - 2) + 'Z');
            shadow(7, 5, 9);
            paint(q, '#07080b', '#020205', 5);
            clearShadow();
            paint(q, lin(-w, -314, w, -316, '#fbfdff', '#70757c', '#19191e', '#dbdde1'), '#a0a4ac', 1.2);
            box(-w + 4, -351, w * 2 - 8, 50, 1, '#171b21');
            box(-w + 5, -349, w * 2 - 10, 46, 1, '#f7f7ef');
          });
        if (i === 0) {
          index(11, -13);
          index(11, 13);
        } else index(14, 0);
      });
    });
  }
  function hand(long, night) {
    const l = long ? 316 : 224,
      w = long ? 14 : 21;
    return part(
      'hand' + long + night,
      40,
      l + 12,
      () => {
        const p = path(
          'M0 ' +
            -l +
            ' L' +
            (w - 3) +
            ' ' +
            (-l + 32) +
            ' L' +
            w +
            ' -58 L15 42 L0 55 L-15 42 L-' +
            w +
            ' -58 L-' +
            (w - 3) +
            ' ' +
            (-l + 32) +
            'Z',
        );
        shadow(7, 3, 7);
        paint(p, '#07080b', '#030405', 5);
        clearShadow();
        paint(
          p,
          lin(-w, 0, w, 0, '#f8fbfe', '#737981', [0.46, '#42454a'], [0.51, '#e3e4e7'], '#909499', '#ffffff'),
          '#cfd1d7',
          1,
        );
        const t = w - 6;
        shape(
          'M0 ' + (-l + 17) + ' L' + t + ' ' + (-l + 38) + ' V-130 H-' + t + ' L-' + t + ' ' + (-l + 38) + 'Z',
          night ? cyan : '#fffff9',
          '#191a1c',
          2,
        );
        box(-t, -122, t * 2, 72, 2, '#0a0b0e', '#f7f7fa', 1);
        box(-t + 1, -119, t * 2 - 2, 4, 0, orange);
      },
      2,
    );
  }
  function hands(t, night) {
    draw(hand(false, night), 0, 0, (t * TAU) / 43200);
    draw(hand(true, night), 0, 0, (t * TAU) / 3600);
    at(0, 0, (t * TAU) / 60, () => {
      shape('M-1 -365 H1 L3 -48 L5 94 L0 116 L-5 94 L-3 -48Z', orange, '#561a0b', 0.8);
      shape('M0 -362 L9 -303 H-9Z', orange);
      disc(0, 77, 12, '#15151a', orange, 5);
    });
    disc(0, 0, 26, '#0b0b0f', bright(0.2), 4);
    disc(0, 0, 19, orange);
    disc(0, 0, 12, bright(2), '#131417', 2);
    disc(0, 0, 7, '#121318');
  }
  function luminous() {
    return part('lume', 369, 369, () => {
      c.shadowColor = cyan;
      c.shadowBlur = 20;
      radial(12, (i) => {
        if (!i) {
          for (const x of [-13, 13]) box(x - 6, -349, 12, 46, 1, cyan);
        } else box(-9, -349, 18, 46, 1, cyan);
        box(-6, -361, 12, 4, 0, cyan);
      });
    });
  }
  const previous = new WeakMap();
  function render(ctx, view, ms, incremental = false) {
    c = ctx;
    const { gap = 0, night = false, strap = 0, roll = 0.32, yaw = 0.42, pitch = 0.22 } = view;
    finish = view.finish || 0;
    const orbit = view.orbitExploded ? gap : 0;
    const rz = roll * (1 - gap) + (yaw - 0.46) * orbit * 0.32;
    const ay = yaw * (1 - gap) + (yaw - 0.46) * orbit * 0.35;
    const ax = clamp(pitch * (1 - gap) + gap * 1.18 + (pitch - 0.205) * orbit * 0.18, -1.36, 1.36);
    const a = cos(rz) * cos(ay) + sin(rz) * sin(ax) * sin(ay);
    const b = sin(rz) * cos(ay) - cos(rz) * sin(ax) * sin(ay);
    const e = -sin(rz) * cos(ax),
      f = cos(rz) * cos(ax);
    const dx = sin(ay) * cos(rz) - cos(ay) * sin(ax) * sin(rz);
    const dy = sin(ay) * sin(rz) + cos(ay) * sin(ax) * cos(rz);
    const d = a * f - b * e,
      u = (f * dx - e * dy) / d,
      v = (a * dy - b * dx) / d;
    const t = clocks(ms);
    const position = (i, z) => [(z - 42) * dx, (z - 42) * dy + (2 - i) * gap * 218];
    function layer(i, z, fn) {
      c.save();
      c.transform(a, b, e, f, ...position(i, z));
      fn();
      c.restore();
    }
    // Extrude rim walls down the projected normal. Each is shaded independently.
    function wall(radius, depth, tone) {
      const h = Math.atan2(v, u);
      at(0, 0, h, () => {
        const w = depth * Math.hypot(u, v),
          r = radius;
        const p = new Path2D();
        p.arc(w, 0, r, -PI / 2, PI / 2);
        p.arc(0, 0, r, PI / 2, -PI / 2, true);
        p.closePath();
        paint(
          p,
          tone === 'steel'
            ? metal(0.4)
            : tone === 'seal'
              ? cone(0.1, '#c13600', '#491503', '#180902', '#692009', '#b92e00')
              : black(1),
          '#08090a',
          1,
        );
        if (tone === 'steel') {
          c.save();
          c.clip(p);
          paint(p, lin(0, -r, 0, r, '#03040775', '#0002', '#0008', '#0003', '#0008'));
          for (let j = 2; j < w; j += 3) disc(j, 0, r, null, '#ffffff0b', 0.8);
          c.restore();
        }
      });
    }
    // The balance oscillates continuously. Hands and train advance eight times a
    // second. Repaint only the affected region when the camera is stationary.
    const prior = previous.get(ctx);
    const transform = ctx.getTransform();
    const key = [
      ctx.canvas.width,
      ctx.canvas.height,
      transform.a,
      transform.e,
      transform.f,
      gap,
      night,
      strap,
      roll,
      yaw,
      pitch,
      finish,
    ].join('/');
    const steady = incremental && prior?.key === key;
    const balanceOnly = steady && prior.t === t;
    if (incremental) {
      previous.set(ctx, { key, t });
      c.save();
      if (steady) {
        const size = balanceOnly ? 126 : 410;
        const [x, y] = position(balanceOnly ? 2 : 3, balanceOnly ? 35 : 18);
        const extent = size + (balanceOnly ? 0 : gap * 255);
        // Snap both edges outwards to physical pixels. A fractional clip
        // would accumulate alpha at the fringe on each incremental redraw.
        const cx = transform.e + transform.a * (x + (balanceOnly ? 184 * e : 0));
        const cy = transform.f + transform.d * (y + (balanceOnly ? 184 * f : 0));
        const left = Math.floor(cx - size * transform.a);
        const top = Math.floor(cy - extent * transform.d);
        c.resetTransform();
        c.beginPath();
        c.rect(left, top, Math.ceil(cx * 2 - left * 2), Math.ceil(cy * 2 - top * 2));
        c.clip();
        c.setTransform(transform);
      }
      c.save();
      c.resetTransform();
      c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      c.restore();
    }
    if (gap < 1)
      layer(0, 128, () => {
        c.globalAlpha = (1 - gap) ** 3;
        draw(band(strap));
      });
    layer(0, 107, () => {
      wall(448, 25, 'steel');
      draw(lugs());
    });
    layer(0, 80, () => {
      wall(447, 28, 'dark');
      ring(452, 23, black(1));
    });
    layer(0, 78, () => {
      wall(449, 5, 'seal');
      ring(450, 16, '#391806');
    });
    layer(0, 62, () => {
      wall(450, 16, 'steel');
      ring(451, 16, metal(0.3));
      draw(crown(), 493, 0);
    });
    layer(1, 55, () => {
      wall(412, 19, 'dark');
      gears(t, gap, u, v);
      disc(0, 0, 385, lin(-310, -142, 240, 290, '#05060938', '#05060916', '#05060930', '#08091028'));
    });
    layer(2, 35, () => {
      wall(384, 16, 'steel');
      escapement(t, ms / 1000);
    });
    layer(3, 18, () => {
      wall(403, 15, 'dark');
      if (gap < 1) {
        c.globalAlpha = 1 - gap;
        disc(
          0,
          0,
          395,
          rad(63, 117, 462, [0, '#02040820'], [0.49, '#05060924'], [0.86, '#0304057d'], [1, '#05060adc']),
        );
        c.globalAlpha = 1;
      }
      draw(dial());
      const ph = phase(ms);
      at(194, -43, 0, () => {
        moon(0, 0, 59, ph);
        at(0, 0, ph * TAU, () => disc(0, -81, 4.5, white));
      });
      disc(
        0,
        0,
        394,
        rad(
          0,
          0,
          396,
          [0, '#02030600'],
          [0.76, '#06070c00'],
          [0.92, '#0405072e'],
          [0.97, '#04050a6f'],
          [1, '#030407d4'],
        ),
      );
      hands(t, false);
    });
    layer(4, 10, () => {
      wall(459, 43, 'dark');
      ring(458, 26, black(1));
    });
    layer(4, 0, () => {
      wall(460, 12, 'steel');
      draw(bezel());
      const x = clamp(ay * 650, -380, 380);
      c.save();
      c.clip(circle(0, 0, 393));
      disc(
        0,
        0,
        393,
        lin(
          -593 + x,
          -310,
          310 + x,
          290,
          '#d5edff00',
          '#c6e0ff13',
          [0.3, '#b9ddff04'],
          [0.32, '#e8f7ff12'],
          [0.48, '#c3d5ff00'],
          '#ffffff00',
        ),
      );
      c.restore();
    });
    // Directional reflection across the glass and satin case lips.
    if (gap < 1) {
      c.save();
      c.globalCompositeOperation = 'source-atop';
      c.globalAlpha = 1 - gap;
      c.fillStyle = lin(
        -310,
        -365,
        344,
        380,
        [0, '#03050a5c'],
        [0.1, '#fff0'],
        [0.16, '#e7f1ff18'],
        [0.23, '#c9d8ff02'],
        [0.32, '#05060a00'],
        [0.56, '#03040609'],
        [0.78, '#03040818'],
        [0.935, '#04040621'],
        [1, '#01020545'],
      );
      c.fillRect(-1300, -1400, 2600, 2800);
      c.restore();
    }
    if (night) {
      c.save();
      c.globalCompositeOperation = 'source-atop';
      // Ease off the tint as the train emerges from under the dial.
      c.globalAlpha = 1 - gap * 0.85;
      c.fillStyle = '#010514c9';
      c.fillRect(-1500, -1500, 3000, 3000);
      c.restore();
      layer(3, 18, () => {
        draw(luminous());
        moon(194, -43, 59, phase(ms));
        hands(t, true);
      });
    }
    if (incremental) c.restore();
    // Extend the projected seconds hand onto the stationary paper scale.
    const handAngle = (t * TAU) / 60;
    const angle = Math.atan2(a * sin(handAngle) - e * cos(handAngle), f * cos(handAngle) - b * sin(handAngle));
    const [x, y] = position(3, 18);
    return angle + Math.asin((x * cos(angle) + y * sin(angle)) / 591);
  }
  function specimen(ctx, kind) {
    c = ctx;
    seed = 2026;
    if (kind === 0) {
      c.fillStyle = lin(
        -300,
        120,
        320,
        -110,
        '#191c22',
        '#5f6164',
        '#e8e7e5',
        '#6b6f74',
        '#24272d',
        '#a4a7ad',
        '#41454e',
      );
      c.fillRect(-360, -260, 720, 520);
      for (let i = 0; i < 36000; i++) {
        let x = rand() * 900 - 460,
          y = rand() * 500 - 260;
        c.globalAlpha = rand() * 0.32;
        shape('M' + x + ' ' + y + 'l100 -37', null, rand() > 0.5 ? '#000' : '#fff', rand() * 0.8);
      }
      c.globalAlpha = 1;
    } else if (kind === 1) {
      c.fillStyle = '#0b0c0f';
      c.fillRect(-360, -260, 720, 520);
      for (let i = 0; i < 1800; i++)
        at(rand() * 820 - 410, rand() * 580 - 290, rand() * PI, () => {
          c.scale(0.4 + rand(), 0.25 + rand());
          c.globalAlpha = rand() * 0.8;
          const p = path('M-57 -12 L41 -9 L76 5 L-34 16Z');
          paint(p, lin(-40, -20, 13, 10, '#0b0c0e', '#45484c', '#111217', '#93999f'));
          c.clip(p);
          for (let j = 0; j < 12; j++) box(-60, rand() * 27 - 13, 150, rand() * 2, 0, '#0007');
        });
    } else {
      const colors = ['#080f1f', '#1a3054', '#7292b4', '#d8f8ff', '#385879', '#0f213b', '#051023'];
      c.fillStyle = lin(-250, -87, 203, 189, ...colors);
      c.fillRect(-360, -260, 720, 520);
      for (let i = -5; i <= 5; i++)
        at(i * 102, 0, -0.66, () => {
          shape(
            'M-45 -500 L60 -500 L28 500 L-40 500Z',
            lin(-67, -170, 40, 150, ...colors.slice((i + 5) % 4)),
            '#e5ffff66',
            1,
          );
          shape('M-45 -500 L26 500 L-40 500Z', lin(0, -260, 0, 227, '#08173800', '#d8f8ff66', '#11234455'));
        });
    }
  }
  function simulate(ctx, ms, reserve) {
    c = ctx;
    const ph = phase(ms),
      t = clocks(ms);
    disc(0, 0, 324, '#090a0f', black(0.2), 5);
    ring(315, 2, bright(2));
    ring(307, 12, black(1));
    draw(wheel(191, 80, 6, 0), 0, 0, (t * TAU) / 3600);
    draw(wheel(90, 75, 5, 1), -186, 62, (-8 * t * TAU) / 3600);
    draw(wheel(72, 60, 5, 0), -115, 130, (60 * t * TAU) / 3600);
    screw(-186, 62, 16, 0.3);
    jewel(-115, 130, 12);
    disc(0, 0, 155, rad(-50, -65, 231, '#1c2b45', '#0c1221', '#03050b'), bright(0.3), 2);
    seed = 91;
    for (let i = 0; i < 220; i++) {
      let a = rand() * TAU,
        r = sqrt(rand()) * 149;
      disc(cos(a) * r, sin(a) * r, rand() * 1.7, '#e5ebf5b3');
    }
    moon(0, 0, 108, ph);
    ring(222, 1, '#77819988');
    at(0, 0, TAU * ph, () => {
      disc(0, -222, 16, '#090a0f', '#b2c9eb', 2);
      disc(0, -222, 8, white);
    });
    radial(120, (i) => box(-1, -294, 2, i % 5 ? 7 : 17, 0, i % 5 ? '#8a92a6' : white));
    arc(262, -PI / 2, 1.5 * PI, '#30343d', 8);
    arc(262, -PI / 2, -PI / 2 + TAU * reserve, orange, 8);
  }
  return { render, phase, month, simulate, specimen, clamp };
})();
