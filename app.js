'use strict';
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const { clamp, render, phase, month } = Horology;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer:fine) and (hover:hover)');
  const pad = (n) => String(n).padStart(2, '0');
  const timeString = (ms) => {
    const d = new Date(ms);
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad).join(':');
  };
  function press(el, state) {
    el.setAttribute('aria-pressed', String(state));
  }
  function setText(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }
  function listen(el, event, fn, options) {
    el.addEventListener(event, fn, options);
  }
  const frames = new Map();
  const observer = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const { width: w, height: h } = contentRect;
      const ratio = Math.min(Math.max(devicePixelRatio || 1, w < 700 ? 1.9 : 1.32), 2, 1760 / Math.max(w, h));
      target.width = Math.round(w * ratio);
      target.height = Math.round(h * ratio);
      frames.set(target, { w, h, ratio, ctx: target.getContext('2d') });
      dirty = true;
    }
  });
  let dirty = true;
  const mobile = matchMedia('(max-width:760px), (max-aspect-ratio:4/5)');
  for (const cv of $$('.draggable,#sim,#exploded,#wave,#signal')) observer.observe(cv);
  function surface(canvas, clear = true) {
    const { ctx, w, h, ratio } = frames.get(canvas);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (clear) ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }
  const visible = new Set();
  const inView = new IntersectionObserver((entries) => {
    for (const item of entries) {
      if (item.isIntersecting) visible.add(item.target.id);
      else visible.delete(item.target.id);
      if (item.target.id === 'materials' && item.isIntersecting) showMetric(metric);
    }
    dirty = true;
  });
  const sections = $$('main section');
  sections.forEach((section) => inView.observe(section));

  // Navigation and the instrument reticle
  const menu = $('.menu'),
    nav = $('nav'),
    links = $$('nav a,.configure');
  function menuState(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  listen(menu, 'click', () => menuState(!nav.classList.contains('open')));
  listen(document, 'click', (e) => {
    if (!menu.contains(e.target)) menuState(false);
  });
  listen(document, 'focusin', (e) => {
    if (!e.target.closest('header')) menuState(false);
  });
  let scrollDirty = true,
    heroShift = 0;
  listen(
    window,
    'scroll',
    () => {
      scrollDirty = true;
    },
    { passive: true },
  );
  listen(window, 'resize', () => {
    scrollDirty = dirty = true;
  });
  function navigation() {
    const current =
      sections.filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.46).pop() || sections[0];
    links.forEach((a) => {
      if (a.hash === '#' + current.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    scrollDirty = false;
    heroShift = clamp(scrollY, 0, innerHeight) * 0.105;
  }
  function reticle() {
    let lines = '';
    for (let i = 0; i < 240; i++) {
      const size = i % 20 === 0 ? 21 : i % 5 === 0 ? 11 : 5;
      lines +=
        '<path transform="rotate(' +
        i * 1.5 +
        ')" d="M0 -460v' +
        size +
        '" opacity="' +
        (i % 20 === 0 ? 0.9 : 0.52) +
        '"/>';
    }
    $('.orbit').innerHTML =
      '<g stroke="currentColor"><circle r="477" opacity=".27"/><circle r="422" opacity=".28" stroke-dasharray="3 10"/>' +
      lines +
      '<path d="M-494 0h36M458 0h36M-477 -8v16M477 -8v16M0 -489v25M0 464v25" opacity=".76"/>' +
      '<path d="M-403 -307h18m-9 -9v18M-419 308h18m-9 -9v18M380 -345h18m-9 -9v18M385 335h18m-9 -9v18" opacity=".7"/></g>' +
      '<g stroke="#ff4d00" stroke-width="2"><circle r="477" transform="rotate(-57)" stroke-dasharray="218 2780"/><circle r="477" transform="rotate(136)" stroke-dasharray="180 2820"/>' +
      '<circle cx="260" cy="-400" r="4" fill="#ff4d00"/><circle cx="-343" cy="331" r="4" fill="#ff4d00"/></g>';
  }
  reticle();
  const magnet = $$('.magnetic').map((el) => {
    const m = { el, x: 0, y: 0, toX: 0, toY: 0 };
    listen(el, 'pointermove', (e) => {
      if (!fine.matches || reduced.matches) return;
      const rect = el.getBoundingClientRect();
      m.toX = (e.clientX - rect.left - rect.width / 2) * 0.09;
      m.toY = (e.clientY - rect.top - rect.height / 2) * 0.18;
    });
    listen(el, 'pointerleave', () => {
      m.toX = m.toY = 0;
    });
    return m;
  });
  // Orbit input is mapped in screen space. Keep the watch facing the viewer.
  function camera(selector, yaw, pitch, roll) {
    const cv = $(selector),
      view = {
        cv,
        yaw,
        pitch,
        roll,
        toYaw: yaw,
        toPitch: pitch,
        gap: 0,
        toGap: 0,
        night: false,
        strap: 0,
        finish: 0,
      };
    let start = null;
    function orient(y, p, snap) {
      view.toYaw = clamp(y, -1.08, 1.08);
      view.toPitch = clamp(p, -0.95, 0.95);
      if (snap) {
        view.yaw = view.toYaw;
        view.pitch = view.toPitch;
      }
      dirty = true;
    }
    listen(cv, 'pointerdown', (e) => {
      if (start || !e.isPrimary || e.button !== 0) return;
      cv.setPointerCapture(e.pointerId);
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch };
    });
    function end(e) {
      if (start?.id === e.pointerId) start = null;
      if (e.type === 'pointercancel' || !cv.matches(':hover')) cursor.classList.remove('on');
      else cursor.firstElementChild.textContent = cursor.firstElementChild.textContent.replace('ORBIT', 'DRAG');
    }
    listen(cv, 'lostpointercapture', end);
    listen(cv, 'pointercancel', end);
    const cursor = $('#cursor');
    listen(cv, 'pointermove', (e) => {
      if (start?.id === e.pointerId) {
        const speed = 3.6 / Math.min(cv.clientWidth, cv.clientHeight);
        orient(start.yaw - (e.clientX - start.x) * speed, start.pitch - (e.clientY - start.y) * speed, true);
      }
      if (fine.matches && e.pointerType === 'mouse') {
        cursor.classList.add('on');
        cursor.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
        cursor.firstElementChild.textContent =
          (start ? 'ORBIT' : 'DRAG') + '  X ' + Math.round(e.clientX) + '  Y ' + Math.round(e.clientY);
      }
    });
    listen(cv, 'pointerleave', () => cursor.classList.remove('on'));
    listen(cv, 'dblclick', () => orient(yaw, pitch, false));
    listen(cv, 'keydown', (e) => {
      const dir = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], Home: [0, 0] }[
        e.key
      ];
      if (!dir) return;
      e.preventDefault();
      if (e.key === 'Home') orient(yaw, pitch, true);
      else orient(view.yaw + dir[0] * 0.13, view.pitch + dir[1] * 0.13, true);
    });
    return view;
  }
  const hero = camera('#watch', 0.46, 0.205, 0.35),
    custom = camera('#custom', 0.12, 0.03, -0.12);
  hero.orbitExploded = true;
  const arch = { cv: $('#exploded'), yaw: 0, pitch: 0, roll: 0, gap: 1, toGap: 1 };
  const layout = $('.exhibit'),
    lume = $('#lume'),
    panel = $('#explode-panel'),
    xray = $('#xray'),
    expand = $('#enlarge');
  let expanded = false;
  listen(lume, 'click', () => {
    hero.night = !hero.night;
    press(lume, hero.night);
    layout.classList.toggle('night', hero.night);
    $('span', lume).textContent = hero.night ? 'Day mode' : 'Night mode';
    dirty = true;
  });
  function rangeFill(input) {
    input.style.setProperty('--pct', (input.value / (+input.max || 100)) * 100 + '%');
    dirty = true;
  }
  const explode = $('#explode');
  function setExplosion() {
    rangeFill(explode);
    hero.toGap = panel.hidden ? 0 : explode.value / 100;
    $('output', panel).value = explode.value + '%';
  }
  listen(xray, 'click', () => {
    panel.hidden = !panel.hidden;
    xray.setAttribute('aria-expanded', String(!panel.hidden));
    $('span', xray).textContent = panel.hidden ? 'Exploded view' : 'Assemble watch';
    if (!+explode.value) explode.value = 100;
    setExplosion();
  });
  listen(explode, 'input', setExplosion);
  function enlarge() {
    if (!expanded) window.scrollTo({ top: 0, behavior: 'instant' });
    expanded = !expanded;
    document.body.classList.toggle('expanded', expanded);
    for (const el of $$('header,.hero-copy,.telemetry,.chapter,footer,.skip')) el.inert = expanded;
    press(expand, expanded);
    $('use', expand).setAttribute('href', expanded ? '#close' : '#expand');
    const tip = expanded ? 'Close expanded view' : 'Expand watch';
    expand.setAttribute('aria-label', tip);
    $('span', expand).textContent = tip;
    dirty = true;
  }
  listen(expand, 'click', enlarge);
  listen(window, 'keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('open')) {
      menuState(false);
      menu.focus();
    } else if (expanded) {
      enlarge();
      expand.focus();
    } else if (!panel.hidden) {
      xray.click();
      xray.focus();
    }
  });

  // The leader nodes remain selectable as the physical layers converge.
  const components = [
    [
      'Sapphire bezel',
      'Sapphire crystal',
      'A hard, transparent disc shields the dial. Its polished edge catches light as you tilt the case.',
    ],
    [
      'Skeletonized dial',
      'Orbital moonphase',
      'Open bridges expose the wheels below. The small satellite circles the moon once every 29.53 days, tracking its phase.',
    ],
    [
      'Tourbillon bridge',
      'Silicon hairspring',
      'A silicon spring sets the 4 Hz rhythm. A titanium bridge supports the cage, which turns once a minute to average out errors caused by gravity.',
    ],
    [
      'Mainplate gear train',
      'From hours to seconds',
      'Each turn of the center wheel drives eight turns of the third wheel and 60 of the seconds wheel. The jeweled pivots limit friction.',
    ],
    [
      'Carbon-titanium caseback',
      'Ceramic ball bearings',
      'A carbon shell keeps weight down. Inside the titanium housing, ceramic bearings let the winding rotor turn with your wrist.',
    ],
  ];
  const locations = [
    [84, 100],
    [515, 189],
    [67, 306],
    [513, 390],
    [90, 502],
  ];
  let activeLayer = 2;
  function selectLayer(index) {
    activeLayer = index;
    for (const group of ['.spots button', '.layer-list button'])
      $$(group).forEach((button, i) => press(button, i === index));
    $$('#leaders path').forEach((p, i) => p.classList.toggle('active', i === index));
    $$('#leaders .dot').forEach((p, i) => p.classList.toggle('selected', i === index));
    setText($('#explanation h3'), components[index][1]);
    setText($('#explanation p'), components[index][2]);
  }
  components.forEach(([name], i) => {
    const key = pad(i + 1);
    const button = document.createElement('button'),
      spot = document.createElement('button');
    button.innerHTML = '<span>' + key + '</span>' + name + '<svg><use href="#arrow"/></svg>';
    spot.textContent = key;
    spot.style.left = locations[i][0] / 6 + '%';
    spot.style.top = locations[i][1] / 6 + '%';
    spot.setAttribute('aria-label', key + ' ' + name);
    for (const el of [button, spot]) {
      el.setAttribute('aria-controls', 'explanation');
      listen(el, 'click', () => selectLayer(i));
      listen(el, 'focus', () => selectLayer(i));
      listen(el, 'pointerenter', (e) => {
        if (e.pointerType === 'mouse' && i !== activeLayer) selectLayer(i);
      });
    }
    $('.layer-list').append(button);
    $('.spots').append(spot);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', 6);
    listen(dot, 'click', () => selectLayer(i));
    listen(dot, 'pointerenter', (e) => {
      if (e.pointerType === 'mouse') selectLayer(i);
    });
    dot.classList.add('dot');
    $('#leaders').append(line, dot);
  });
  selectLayer(2);
  const distance = $('#distance');
  listen(distance, 'input', () => {
    arch.toGap = distance.value / 100;
    rangeFill(distance);
  });
  function leaders(gap) {
    const spacing = 0.435,
      angle = gap * 1.18;
    const anchors = [
      [-310, -292, 0],
      [212, -53, 18],
      [-72, 180, 35],
      [230, 89, 55],
      [-300, 230, 107],
    ];
    $$('#leaders path').forEach((path, i) => {
      const [x, y, z] = anchors[i],
        endX = 300 + x * spacing;
      const endY = 300 + spacing * (y * Math.cos(angle) + (z - 42) * Math.sin(angle) + (i - 2) * 218 * gap);
      const [sx, sy] = locations[i];
      path.nextElementSibling.setAttribute('cx', endX);
      path.nextElementSibling.setAttribute('cy', endY);
      path.setAttribute('d', 'M' + sx + ' ' + sy + 'H' + (sx + endX) / 2 + 'L' + endX + ' ' + endY + 'h.5');
    });
  }
  leaders(1);
  const crown = $('#crown');
  crown.max = month * 1440;
  crown.step = 'any';
  function scrub() {
    rangeFill(crown);
    const minutes = +crown.value;
    const str =
      '+' +
      Math.floor(minutes / 1440) +
      ' d ' +
      pad(Math.floor(minutes / 60) % 24) +
      ' h ' +
      pad(Math.floor(minutes) % 60) +
      ' min';
    $('output[for=crown]').value = str;
    crown.setAttribute('aria-valuetext', str);
    for (const [id, rpm] of [
      ['#center-turns', 1 / 60],
      ['#third-turns', 8 / 60],
      ['#turns', 1],
    ]) {
      $(id).textContent = (minutes * rpm).toLocaleString('en-US', { maximumFractionDigits: 2 });
    }
  }
  listen(crown, 'input', scrub);
  listen($('#reset'), 'click', () => {
    crown.value = 0;
    scrub();
  });
  listen(crown, 'keydown', (e) => {
    const steps = {
      ArrowLeft: -60,
      ArrowRight: 60,
      ArrowUp: 60,
      ArrowDown: -60,
      PageUp: 1440,
      PageDown: -1440,
    };
    if (steps[e.key]) {
      e.preventDefault();
      crown.value = +crown.value + steps[e.key];
      scrub();
    }
  });
  scrub();
  const phaseNames = [
    'New moon',
    'Waxing crescent',
    'First quarter',
    'Waxing gibbous',
    'Full moon',
    'Waning gibbous',
    'Last quarter',
    'Waning crescent',
  ];
  const dateStyle = new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', year: 'numeric' });
  function simulate(ms) {
    const min = Number(crown.value),
      future = ms + min * 60000;
    const reserve = min > 0 && min % 4320 === 0 ? 0 : 1 - (min % 4320) / 4320;
    const { ctx, w, h } = surface($('#sim'));
    ctx.translate(w / 2, h / 2);
    ctx.scale(w / 658, w / 658);
    Horology.simulate(ctx, future, reserve);
    setText($('#future'), timeString(future));
    setText($('#sim-date'), dateStyle.format(future));
    const ph = phase(future);
    setText(
      $('#phase'),
      phaseNames[Math.round(ph * 8) % 8] + ' · ' + Math.round(50 - 50 * Math.cos(ph * Math.PI * 2)) + '%',
    );
    setText($('#reserve'), (reserve * 72).toFixed(1) + ' h');
  }
  // Synthesize a short two-tone impulse for each half oscillation.
  let audio = null,
    beats = null,
    nextBeat = 0;
  function schedule() {
    if (!beats || document.hidden) return;
    let now = audio.currentTime;
    if (nextBeat < now) nextBeat = now + (125 - (Date.now() % 125)) / 1000;
    while (nextBeat < now + 0.14) {
      const high = Math.floor((Date.now() / 1000 + nextBeat - now) * 8 + 0.5) % 2;
      for (const hz of [high ? 3900 : 3210, high ? 6250 : 5700]) {
        const osc = audio.createOscillator(),
          gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, nextBeat);
        osc.frequency.exponentialRampToValueAtTime(hz * 0.63, nextBeat + 0.026);
        gain.gain.setValueAtTime(0.038, nextBeat);
        gain.gain.exponentialRampToValueAtTime(0.0001, nextBeat + 0.024);
        osc.connect(gain).connect(audio.destination);
        osc.start(nextBeat);
        osc.stop(nextBeat + 0.026);
      }
      nextBeat += 0.125;
    }
  }
  async function sound() {
    try {
      if (beats) {
        clearInterval(beats);
        beats = null;
        await audio.suspend();
      } else {
        audio ??= new (window.AudioContext || window.webkitAudioContext)();
        await audio.resume();
        nextBeat = 0;
        beats = setInterval(schedule, 50);
        schedule();
      }
      $$('.sound').forEach((b) => press(b, !!beats));
      $('.soundlabel').textContent = beats ? 'Sound on' : 'Sound off';
    } catch {
      $('#announcement').textContent = 'Audio is unavailable in this browser.';
      setTimeout(() => ($('#announcement').textContent = ''), 3000);
    }
  }
  $$('.sound').forEach((b) => listen(b, 'click', sound));
  function signal(canvas, ms, cycles) {
    const { ctx, w, h } = surface(canvas);
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const t = (ms / 125 + (cycles * x) / w) % 1;
      const amp = Math.sin(t * 39) * Math.exp(-t * 8) + 0.33 * Math.sin(88 * t) * Math.exp(-t * 9);
      ctx.lineTo(x, h * (0.5 + amp * 0.6));
    }
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = '#00f0ff';
    ctx.stroke();
  }
  // Illustrative samples. Identical dimensions make thermal resistance comparable.
  const materials = [
    [
      'Grade-5 Titanium',
      'Case & bridge',
      'A rigid frame keeps the wheel pivots aligned under load.',
      4.43,
      349,
      1.49,
    ],
    ['Forged Carbon', 'Caseback', 'Short carbon fibers in resin reduce weight at the wrist.', 1.52, 45, 16.67],
    [
      'Sapphire Crystal',
      'Dial window',
      'The hard optical surface resists everyday scratches.',
      3.98,
      2000,
      0.25,
    ],
  ];
  const tests = [
    ['g/cm³', 5, 'Lower density means a lighter part at the same volume.'],
    [
      'HV',
      2100,
      'Vickers hardness measures resistance to a small indentation. The carbon reading depends on fiber placement and resin.',
    ],
    [
      'K/W',
      18,
      'Higher thermal resistance slows heat flow. The model uses 1 mm samples with an area of 1 cm² and heat flowing through the thickness.',
    ],
  ];
  let metric = 0;
  materials.forEach(([name, role, description], i) => {
    const card = document.createElement('article');
    card.className = 'material glass';
    card.innerHTML =
      '<canvas width="720" height="400" aria-hidden="true"></canvas><div class="spec"><span class="micro">' +
      role +
      '</span><h3>' +
      name +
      '</h3><div class="measure"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="51"/><circle class="meter" cx="55" cy="55" r="51" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><strong></strong></div><p>' +
      description +
      '</p></div>';
    $('.matrix').append(card);
    listen(card, 'pointermove', (e) => {
      if (!fine.matches) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--px', e.clientX - rect.left + 'px');
      card.style.setProperty('--py', e.clientY - rect.top + 'px');
    });
  });
  let samplesReady = false;
  function showMetric(index) {
    metric = index;
    const [units, maximum, note] = tests[index];
    $$('.options button').forEach((b, i) => press(b, i === index));
    $$('.material').forEach((card, i) => {
      if (!samplesReady) {
        const ctx = $('canvas', card).getContext('2d');
        ctx.translate(360, 200);
        Horology.specimen(ctx, i);
      }
      const value = materials[i][3 + index];
      $('.meter', card).style.strokeDashoffset = 100 - (value / maximum) * 100;
      $('strong', card).innerHTML = value + '<small>' + units + '</small>';
    });
    samplesReady = true;
    $('#metric-note').textContent = note + ' Values are illustrative design estimates for this concept watch.';
  }
  $$('.options button').forEach((b, i) => listen(b, 'click', () => showMetric(i)));
  const settings = ['finish', 'strap'],
    choices = settings.map((key) => $$('input[name=' + key + ']'));
  const dialog = $('#certificate');
  let reservation;
  try {
    const saved = JSON.parse(localStorage.getItem('aether-x01'));
    if (
      saved &&
      /^AX01-(?:[A-F0-9]{4}-){3}[A-F0-9]{4}$/.test(saved.id) &&
      Number.isFinite(new Date(saved.date).valueOf()) &&
      settings.every((k) => [0, 1, 2].includes(saved[k]))
    )
      reservation = saved;
  } catch {}
  settings.forEach((key, k) => {
    if (Number.isInteger(reservation?.[key]) && choices[k][reservation[key]]) {
      custom[key] = reservation[key];
      choices[k][custom[key]].checked = true;
    }
    choices[k].forEach((input, i) =>
      listen(input, 'change', () => {
        if (input.checked) {
          custom[key] = i;
          dirty = true;
        }
      }),
    );
  });
  function getRows() {
    return [
      ['Model', 'Caliber X-01'],
      ['Case finish', choices[0][custom.finish].parentElement.textContent.trim()],
      ['Strap', choices[1][custom.strap].parentElement.textContent.trim()],
      ['Issued', dateStyle.format(reservation.date)],
    ];
  }
  async function serial() {
    const random = crypto.getRandomValues(new Uint8Array(20));
    random[18] = custom.finish;
    random[19] = custom.strap;
    const data = crypto.subtle ? new Uint8Array(await crypto.subtle.digest('SHA-256', random)) : random;
    return (
      'AX01-' +
      Array.from(data.slice(0, 8), (n) => n.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
        .match(/.{4}/g)
        .join('-')
    );
  }
  listen($('#reserve-button'), 'click', async () => {
    const exists = reservation && settings.every((key) => reservation[key] === custom[key]);
    if (!exists)
      reservation = { finish: custom.finish, strap: custom.strap, date: Date.now(), id: await serial() };
    let saved = true;
    try {
      localStorage.setItem('aether-x01', JSON.stringify(reservation));
    } catch {
      saved = false;
    }
    $('#serial').textContent = reservation.id;
    $('#saved').textContent = saved
      ? 'Saved on this device. Your certificate records the selected configuration.'
      : 'Local storage is unavailable. Download your certificate to keep this configuration.';
    $('.cert-body dl').replaceChildren();
    getRows().forEach(([k, v]) => {
      const dt = document.createElement('dt'),
        dd = document.createElement('dd');
      dt.textContent = k;
      dd.textContent = v;
      $('.cert-body dl').append(dt, dd);
    });
    const ctx = $('#cert-watch').getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 514, 610);
    ctx.translate(240, 305);
    ctx.scale(0.45, 0.45);
    render(ctx, { ...custom, yaw: 0.12, roll: -0.12, pitch: 0.03 }, reservation.date);
    dialog.showModal();
  });
  listen($('.dialog-head button'), 'click', () => dialog.close());
  listen(dialog, 'click', (e) => {
    if (e.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        dialog.close();
    }
  });
  listen($('#download-cert'), 'click', () => {
    const file = document.createElement('canvas');
    file.width = 1600;
    file.height = 1000;
    const ctx = file.getContext('2d');
    ctx.fillStyle = '#090a0f';
    ctx.fillRect(0, 0, 1600, 1000);
    const write = (s, x, y, font, color = '#f4f5f7') => {
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.fillText(s, x, y);
    };
    ctx.strokeStyle = '#353a47';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, 1516, 916);
    write('A E T H E R   /   H O R O L O G Y', 105, 143, '600 26px Inter');
    write('Digital Certificate', 100, 284, '500 74px Space');
    write('of Configuration', 100, 361, '500 74px Space');
    write(reservation.id, 105, 440, '500 30px Jet', '#ff4d00');
    getRows().forEach(([key, value], i) => {
      write(key.toUpperCase(), 105, 560 + i * 78, '400 22px Jet', '#8a92a6');
      write(value, 360, 560 + i * 78, '500 30px Inter');
    });
    write('X-01  /  TOURBILLON & ORBITAL MOONPHASE', 105, 898, '400 21px Jet', '#8a92a6');
    const portrait = document.createElement('canvas');
    portrait.width = 752;
    portrait.height = 910;
    const portraitCtx = portrait.getContext('2d');
    portraitCtx.translate(343, 460);
    portraitCtx.scale(0.677, 0.677);
    render(portraitCtx, { ...custom, roll: 0.19, yaw: 0.3, pitch: 0.19 }, reservation.date);
    ctx.drawImage(portrait, 800, 44);
    file.toBlob((blob) => {
      if (!blob) return;
      const anchor = document.createElement('a');
      anchor.href = URL.createObjectURL(blob);
      anchor.download = reservation.id + '.png';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
    }, 'image/png');
  });

  // Draw only intersecting stages. A single clock drives all mechanical outputs.
  const lerp = (a, b, t) => (Math.abs(b - a) < 0.001 ? b : a + (b - a) * t);
  function watch(view, now, damp) {
    const { ctx, w, h } = surface(view.cv, false);
    const before = view.gap;
    view.gap = lerp(view.gap, view.toGap, damp);
    if (view !== arch) {
      view.yaw = lerp(view.yaw, view.toYaw, damp);
      view.pitch = lerp(view.pitch, view.toPitch, damp);
    } else if (view.gap !== before) leaders(view.gap);
    let scale;
    if (view === hero) {
      const compact = mobile.matches && !expanded;
      scale =
        ((compact ? Math.min(w * 0.816, h * 0.81) : Math.min(w * 0.635, h * 0.653, 1070)) / 1000) *
        (1 - view.gap * 0.38);
      if (expanded) scale = (Math.min(w * 0.835, h * 0.897) / 1000) * (1 - view.gap * 0.38);
    }
    if (view === custom) scale = Math.min(w * 0.87, h * 0.76) / 1000;
    if (view === arch) scale = (w * 0.435) / 600;
    const compact = mobile.matches && !expanded;
    ctx.translate(
      w * (view === hero && compact ? 0.466 : 0.5),
      h * (view === hero ? (compact ? 0.474 : 0.488) - view.gap * 0.042 : 0.5),
    );
    ctx.scale(scale, scale);
    render(ctx, view, now, true);
  }
  let prev = 0,
    lastDraw = 0;
  function tick(stamp) {
    requestAnimationFrame(tick);
    if (scrollDirty) navigation();
    const still = reduced.matches,
      dt = Math.min(64, stamp - prev);
    prev = stamp;
    const damping = still ? 1 : 1 - Math.exp(-dt / 65);
    for (const m of magnet) {
      if (m.x === m.toX && m.y === m.toY) continue;
      m.x = lerp(m.x, m.toX, damping);
      m.y = lerp(m.y, m.toY, damping);
      m.el.style.transform = 'translate3d(' + m.x + 'px,' + m.y + 'px,0)';
    }
    if ((stamp - lastDraw < (still ? 500 : 15) && !dirty) || document.hidden || dialog.open) return;
    const now = Date.now();
    if ((expanded || visible.has('overview')) && frames.has(hero.cv)) {
      $('.hero-copy').style.transform = 'translateY(' + (still ? 0 : heroShift) + 'px)';
      setText($('#time'), timeString(now));
      watch(hero, now, damping);
      if (frames.has($('#signal'))) signal($('#signal'), still ? 0 : now / 5, 3);
    }
    if (visible.has('architecture') && frames.has(arch.cv)) watch(arch, now, damping);
    if (visible.has('simulator') && frames.has($('#sim'))) {
      simulate(now);
      if (frames.has($('#wave'))) signal($('#wave'), still ? 0 : now, 8);
    }
    if (visible.has('configure') && frames.has(custom.cv)) watch(custom, now, damping);
    dirty = false;
    lastDraw = stamp;
  }
  document.fonts.ready.then(() => requestAnimationFrame(tick));
})();
