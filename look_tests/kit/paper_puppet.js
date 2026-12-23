// Shared paper-theatre puppet kit: cut-out cards, profile people (head + neck drawn as ONE silhouette, tapered arms with real hands),
// lambs and soldiers. Everything is drawn in METRES with y up, so anatomy is stated once and scales together.
//   const K = paperKit(THREE, { fibre, bump });
//   K.card([x0,y0,x1,y1], [px,py], draw, {rim, z, noRim})  -> Group at the pivot (userData.mesh), the same shape the gate expects
//   K.person({...})  -> Group at the feet, facing dir (+1 right, -1 left); K.head / K.pose / K.farPose swap cut-outs
export function paperKit(THREE, { fibre, bump }) {
  const PPM = 2600, RIM = '#efe3c9', TAU = Math.PI * 2;

  // ---------- cutting a card ----------
  const CLIPPED = (window.CLIPPED = window.CLIPPED || []);
  function card([x0, y0, x1, y1], pivot, draw, { rim = 0.003, z = 0, noRim = [], ppm = PPM, rimCut = null, rimKeep = null } = {}) {
    const rp = Math.round(rim * ppm), pad = rp + 6, w = Math.ceil((x1 - x0) * ppm) + pad * 2, h = Math.ceil((y1 - y0) * ppm) + pad * 2;
    const mkc = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const art = mkc(), a = art.getContext('2d'); a.translate(pad - x0 * ppm, pad + y1 * ppm); a.scale(ppm, -ppm); a.lineCap = a.lineJoin = 'round'; draw(a);
    const out = mkc(), o = out.getContext('2d');
    if (rp) { const local = f => { const c = mkc(), q = c.getContext('2d'); q.translate(pad - x0 * ppm, pad + y1 * ppm); q.scale(ppm, -ppm); q.lineCap = q.lineJoin = 'round'; f(q); return c; };
      const rimOf = src => { const m = mkc(), mg = m.getContext('2d'); for (let k = 0; k < 24; k++) mg.drawImage(src, Math.cos(k / 24 * TAU) * rp, Math.sin(k / 24 * TAU) * rp);
        mg.globalCompositeOperation = 'source-in'; mg.fillStyle = RIM; mg.fillRect(0, 0, w, h);
        mg.globalCompositeOperation = 'destination-out'; for (const [nx, ny, nr] of noRim) { mg.beginPath(); mg.arc(pad + (nx - x0) * ppm, pad + (y1 - ny) * ppm, nr * ppm, 0, TAU); mg.fill(); } /* joints that must grow out of the card behind: no cut edge there */
        return m; };
      const m = rimOf(art); if (rimCut) { const c = local(rimCut), mg = m.getContext('2d'); mg.drawImage(c, 0, 0); c.width = c.height = 0; } /* no cut edge where the piece lies on the body behind it */
      o.drawImage(m, 0, 0); m.width = m.height = 0;
      if (rimKeep) { const c = local(rimKeep), k = rimOf(c); o.drawImage(k, 0, 0); c.width = c.height = k.width = k.height = 0; } }
    o.drawImage(art, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.13; for (let y = 0; y < h; y += 512) for (let x = 0; x < w; x += 512) o.drawImage(fibre, x, y);
    art.width = art.height = 0;
    /* colour bleed under the edges: texture filtering otherwise mixes an edge pixel with transparent black and leaves a dashed dark hairline where a piece has no cut rim */
    { const d = mkc(), q = d.getContext('2d'); for (let k = 0; k < 8; k++) q.drawImage(out, Math.cos(k / 8 * TAU) * 2.5, Math.sin(k / 8 * TAU) * 2.5); o.globalCompositeOperation = 'destination-over'; o.globalAlpha = 0.3; o.drawImage(d, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; d.width = d.height = 0; }
    /* clipped-piece check: a shape that runs past its declared box is cut by the canvas edge (a hand with a straight end). Nothing opaque may touch the border. */
    { const hit = (x, y, ww, hh) => { const d = o.getImageData(x, y, ww, hh).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 127) n++; return n; }; const sides = { left: hit(0, 0, 1, h), right: hit(w - 1, 0, 1, h), top: hit(0, 0, w, 1), bottom: hit(0, h - 1, w, 1) };
      if (Object.values(sides).some(Boolean)) CLIPPED.push({ box: [x0, y0, x1, y1].map(v => +v.toFixed(3)), sides, at: (new Error().stack.split('\n')[2] || '').replace(/^.*\//, '').replace(/\)$/, '') }); }
    const t = new THREE.CanvasTexture(out); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const fw = w / ppm, fh = h / ppm;
    const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.94, bumpMap: bump, bumpScale: 0.35 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), mat); mesh.castShadow = mesh.receiveShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
    mesh.position.set(x0 - pad / ppm + fw / 2 - pivot[0], y1 + pad / ppm - fh / 2 - pivot[1], z);
    const g = new THREE.Group(); g.add(mesh); g.userData.mesh = mesh; g.position.set(pivot[0], pivot[1], 0); return g;
  }

  // ---------- path helpers ----------
  const path = (g, pts) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 6) g.bezierCurveTo(...p); else if (p.length === 4) g.quadraticCurveTo(...p); else g.lineTo(...p); } g.closePath(); };
  const fill = (g, c, pts) => { path(g, pts); g.fillStyle = c; g.fill(); };
  const ell = (g, c, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fillStyle = c; g.fill(); };
  const line = (g, c, lw, pts) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 4) g.quadraticCurveTo(...p); else g.lineTo(...p); } g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
  const atop = (g, fn) => { g.save(); g.globalCompositeOperation = 'source-atop'; fn(); g.restore(); };
  const mix = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };

  // ---------- heads: the FIRST paper theatre's heads (profileHead in paper.html), drawn in that code's own pixel space, with only its faults fixed ----------
  // Same egg, bulb nose with highlight disc, eye, flat lid, one slanted brow, plain ear, beard band with cut hatching, mouth, crown, turban, headcloth, flat colours.
  // Fixed: the neck comes from under the skull and behind the jaw; the beard follows the jaw line; headwear sits on the skull; brows and lids can change.
  // WHO varies the shared family look so nobody is a recolour: h = head height (head units), a = width / height, nose [size, x, y, long, tilt], eye size, lid = share of the eye the lid covers.
  const WHO = {
    david:     { h: 1.36, a: 0.95, nose: [1.1, 0, 0, 1, 0], eye: 1.05, lid: 0.42, jaw: 'round', beard: 'david' },
    uriah:     { h: 1.3, a: 0.93, nose: [0.86, -0.01, -0.01, 1, 0], eye: 1.08, lid: 0.2, jaw: 'square', beard: 'short' },
    rich:      { h: 1.34, a: 1.1, nose: [1.18, -0.02, 0.04, 0.92, 0, 0.8], eye: 0.8, lid: 0.48, jaw: 'heavy', beard: 'point' },
    poor:      { h: 1.6, a: 0.72, nose: [1.0, 0, 0.04, 1.3, 0.55], eye: 1.12, lid: 0.26, jaw: 'round', beard: 'scruff', age: true, thin: true },
    wife:      { h: 1.28, a: 0.91, nose: [0.78, -0.02, 0, 1, 0], eye: 0.98, lid: 0.52, jaw: 'round', beard: null },
    guest:     { h: 1.3, a: 0.92, nose: [0.98, -0.01, -0.06, 1.2, -0.5], eye: 0.9, lid: 0.4, jaw: 'round', beard: 'long', age: true },
    messenger: { h: 1.3, a: 0.84, nose: [0.74, -0.015, -0.035, 0.9, -0.2], eye: 1.1, lid: 0.16, jaw: 'round', beard: null },
    soldier1:  { h: 1.3, a: 0.84, nose: [0.92, 0, 0.02, 1.1, 0.25], eye: 1.0, lid: 0.3, jaw: 'round', beard: 'short' },
    soldier2:  { h: 1.32, a: 0.99, nose: [1.14, 0, 0, 0.9, 0], eye: 0.9, lid: 0.44, jaw: 'square', beard: 'scruff' },
    soldier3:  { h: 1.26, a: 0.9, nose: [0.82, -0.01, -0.03, 1, -0.3], eye: 1.05, lid: 0.22, jaw: 'round', beard: null },
  };
  /* the old code's pixel space (x right, y down) laid over the head units, the egg centred over the neck */
  function headFrame(g, o) { const c = WHO[whoIs(o)] || WHO.messenger, h = 480, w = Math.round(480 * c.a), H = c.h, W = H * c.a, U = H / h;
    g.translate(-0.45 * W, 0.17 + 0.9 * H); g.scale(U, -U); return { c, h, w, H, W, U, nx: x => (x + 0.45 * W) / U, ny: y => (0.17 + 0.9 * H - y) / U }; }
  /* cloth that hangs BEHIND the shoulders: its own card behind the torso, so it can never leave a sliver across a figure */
  const hasBack = o => o.wear === 'veil' || o.wear === 'wrap' || o.wear === 'hood';
  function drawHeadBack(g, o) { g.save(); const { h, w } = headFrame(g, o);
    if (o.wear === 'veil') { fill(g, o.hair || '#2a1a14', [[w * 0.3, h * 0.3], [w * -0.02, h * 0.6, w * 0.02, h * 1.2], [w * 0.3, h * 1.16, w * 0.36, h * 0.8]]); fill(g, mix(o.wearC, -0.1), [[w * 0.5, h * 0.02], [w * 0.0, h * -0.06, w * -0.2, h * 0.34, w * -0.14, h * 0.76], [w * -0.1, h * 1.02, w * -0.26, h * 1.26, w * -0.2, h * 1.42], [w * 0.1, h * 1.46, w * 0.34, h * 1.2], [w * 0.4, h * 0.9]]); }
    else { const long = o.wear === 'hood' ? 1.3 : 1.14; fill(g, mix(o.wearC, -0.12), [[w * 0.3, h * 0.25], [w * 0.0, h * 0.4, w * -0.04, h * 0.66], [w * -0.02, h * 0.95, w * -0.02, h * long], [w * 0.16, h * (long + 0.04), w * 0.34, h * (long - 0.04)], [w * 0.3, h * 0.9, w * 0.36, h * 0.6]]); }
    g.restore(); }
  /* the long beards hang IN FRONT of the collar and chest: the part below the mouth on its own card */
  const frontBeard = o => { const c = WHO[whoIs(o)]; return o.beard && c && (c.beard === 'point' || c.beard === 'long') ? c.beard : null; };
  const beardPath = (w, h, kind) => kind === 'point' ? [[w * 0.13, h * 0.64], [w * 0.1, h * 0.86, w * 0.2, h * 1.0], [w * 0.34, h * 1.09, w * 0.52, h * 1.07], [w * 0.61, h * 1.11, w * 0.71, h * 1.2], [w * 0.75, h * 0.94, w * 0.82, h * 0.79], [w * 0.62, h * 0.8], [w * 0.46, h * 0.79, w * 0.36, h * 0.69], [w * 0.24, h * 0.645, w * 0.13, h * 0.64]]
    : [[w * 0.3, h * 0.66], [w * 0.3, h * 0.96, w * 0.46, h * 1.14, w * 0.62, h * 1.15], [w * 0.76, h * 1.1, w * 0.82, h * 0.94, w * 0.79, h * 0.8], [w * 0.62, h * 0.79], [w * 0.5, h * 0.8, w * 0.4, h * 0.74, w * 0.3, h * 0.66]];
  /* the whole jaw and chin of the heavy face, everything below the cheek line: the skin shapes themselves, a little larger, so no skin can show below or behind the beard */
  const jawBeard = (g, w, h, col) => { g.save(); path(g, [[-w * 0.2, h * 0.63], [w * 0.2, h * 0.64], [w * 0.36, h * 0.69, w * 0.46, h * 0.78], [w * 0.66, h * 0.815, w * 1.0, h * 0.765], [w * 1.0, h * 1.4], [-w * 0.2, h * 1.4]]); g.clip();
    for (const [x, y, rx, ry] of [[0.45, 0.52, 0.33, 0.42], [0.42, 0.47, 0.335, 0.36], [0.5, 0.72, 0.355, 0.22]]) ell(g, col, w * x, h * y, w * rx + h * 0.004, h * ry + h * 0.004); g.restore(); };
  function drawBeardFront(g, o) { g.save(); const { h, w } = headFrame(g, o), kind = frontBeard(o), bc = o.beard.c;
    if (kind === 'point') jawBeard(g, w, h, bc); fill(g, bc, beardPath(w, h, kind)); /* the whole beard: its top edge sits under the mouth, so no seam and nothing hidden */
    g.save(); path(g, beardPath(w, h, kind)); g.clip(); for (let k = 0; k < 6; k++) line(g, 'rgba(0,0,0,0.22)', h * 0.011, [[w * (0.4 + k * 0.064), h * 0.85], [w * (0.45 + k * 0.05), h * 0.94, w * (0.5 + k * 0.044), h * (1.0 + 0.02 * (k % 3))]]); g.restore();
    /* the edge where the beard lies on the chest is a darker fold of its own hair, never a cream line: a cream line here reads as a slit across the neck */
    line(g, mix(bc, -0.28), h * 0.013, kind === 'point' ? [[w * 0.2, h * 1.0], [w * 0.34, h * 1.09, w * 0.52, h * 1.07], [w * 0.61, h * 1.11, w * 0.71, h * 1.2], [w * 0.75, h * 0.94, w * 0.81, h * 0.81]] : [[w * 0.33, h * 0.86], [w * 0.36, h * 1.04, w * 0.5, h * 1.14], [w * 0.62, h * 1.15], [w * 0.76, h * 1.1, w * 0.8, h * 0.86]]); g.restore(); }
  const whoIs = o => o.who || (o.female ? 'wife' : { crown: 'david', turban: 'rich', wrap: 'poor', helmet: 'uriah' }[o.wear]) || 'messenger';
  /* brow ends as a share of head height above (-) the eye: [back, front (the nose end)] */
  const BROW = { calm: [-0.135, -0.13], soft: [-0.15, -0.165], grief: [-0.11, -0.18], worried: [-0.11, -0.18], ashamed: [-0.105, -0.165], sly: [-0.17, -0.095], stern: [-0.17, -0.095], shock: [-0.175, -0.195], back: [-0.14, -0.13], closed: [-0.12, -0.13], tender: [-0.135, -0.14] };
  function drawHead(g, o, expr) {
    const id = whoIs(o), c = WHO[id] || WHO.messenger, SKIN = o.skin || '#c98a5c', SKIN_D = mix(SKIN, -0.14);
    let [eye, mouth = 'shut'] = expr.split('+');
    g.save(); const { h, w, U, nx, ny } = headFrame(g, o);
    const P = (c2, pts) => fill(g, c2, pts), E = (c2, x, y, rx, ry, rot = 0) => ell(g, c2, x, y, rx, ry, rot);
    /* the neck: from under the skull and behind the jaw, about 45% of the head's width, down into the collar */
    P(SKIN, [[nx(-0.25), ny(-0.18)], [nx(-0.215), ny(0.62)], [nx(0.15), ny(0.5)], [nx(0.13), ny(0.2), nx(0.19), ny(-0.18)]]);
    atop(g, () => E('rgba(120,60,30,0.28)', nx(-0.02), ny(0.2), 0.3 / U, 0.085 / U));
    E(SKIN, w * 0.45, h * 0.52, w * 0.33, h * 0.42); /* the tall egg */
    if (!c.thin) E(SKIN, w * 0.42, h * 0.47, w * 0.335, h * 0.36); /* a big back to the skull, as before */
    if (c.jaw === 'square') P(SKIN, [[w * 0.2, h * 0.68], [w * 0.27, h * 0.92, w * 0.36, h * 0.945], [w * 0.66, h * 0.935], [w * 0.77, h * 0.86, w * 0.77, h * 0.66]]);
    if (c.jaw === 'heavy') E(SKIN, w * 0.5, h * 0.72, w * 0.355, h * 0.22); /* a wide jaw and cheek carry his weight: one outline, nothing inside */
    /* the bulb nose with its paper highlight disc */
    const [nz, ndx, ndy, long, tilt, reach = 1] = c.nose, ncx = w * (0.8 + 0.04 * nz + ndx), ncy = h * (0.6 + ndy);
    E(SKIN, ncx, ncy, w * 0.17 * nz * reach, h * 0.15 * nz * long, -tilt);
    atop(g, () => E('rgba(255,220,180,0.4)', ncx - w * 0.035 * reach, ncy - h * 0.05 * long, w * 0.08 * nz * reach, h * 0.06 * nz));
    /* hair over the back of the head */
    const hairC = o.hair || (o.beard && (o.wear === 'turban' || o.wear === 'helmet') ? o.beard.c : null);
    if (hairC && o.wear !== 'veil') P(hairC, [[w * 0.12, h * 0.66], [w * 0.05, h * 0.3, w * 0.28, h * 0.07, w * 0.55, h * 0.09], [w * 0.74, h * 0.11, w * 0.81, h * 0.23, w * 0.71, h * 0.26], [w * 0.46, h * 0.22, w * 0.36, h * 0.36, w * 0.38, h * 0.56], [w * 0.28, h * 0.6], [w * 0.2, h * 0.66]]);
    if (o.wear === 'turban' && c.beard === 'point' && hairC) { g.save(); path(g, [[-w * 0.2, h * 0.25], [w * 0.22, h * 0.25], [w * 0.22, h * 0.66], [-w * 0.2, h * 0.66]]); g.clip(); /* hair runs from the turban down to the beard: no strip of bare skin behind it */
      for (const [x, y, rx, ry] of [[0.45, 0.52, 0.33, 0.42], [0.42, 0.47, 0.335, 0.36]]) E(hairC, w * x, h * y, w * rx + h * 0.004, h * ry + h * 0.004); g.restore(); }
    if (o.wear !== 'veil' && o.wear !== 'wrap') E(SKIN_D, w * 0.3, h * 0.55, w * 0.07, h * 0.09); /* ear */
    /* eye: big white, black pupil, flat lid */
    const ex = w * 0.62, ey = h * 0.44, rx = w * 0.1 * c.eye * (c.a < 0.8 ? 1.12 : 1), ry = h * 0.095 * c.eye, shut = eye === 'closed' || eye === 'tender';
    if (!shut) {
      E('#fbf7ee', ex, ey, rx, eye === 'shock' ? ry * 1.12 : ry);
      let f = eye === 'shock' ? 0.02 : eye === 'sly' || eye === 'stern' ? c.lid + 0.1 : eye === 'soft' ? Math.min(0.5, c.lid + 0.1) : eye === 'ashamed' ? 0.58 : c.lid;
      const ly = ey - ry + 2 * ry * f, slant = eye === 'sly' || eye === 'stern' ? h * 0.018 : eye === 'grief' || eye === 'worried' || eye === 'ashamed' ? -h * 0.018 : 0; /* + = lower at the nose end */
      const px = eye === 'back' ? -0.04 : eye === 'ashamed' ? 0.02 : 0.04, pry = eye === 'shock' ? h * 0.028 : h * 0.038;
      E('#120b08', ex + w * px, Math.min(ey + ry * 0.62, Math.max(ey + h * (eye === 'ashamed' ? 0.04 : 0.008), ly + pry * 0.55)), pry * 0.95, pry);
      if (f > 0.04) { g.save(); g.beginPath(); g.ellipse(ex, ey, rx * 1.04, ry * 1.04, 0, 0, TAU); g.clip(); P(SKIN, [[ex - rx * 1.3, ey - ry * 1.4], [ex + rx * 1.3, ey - ry * 1.4], [ex + rx * 1.3, ly + slant], [ex - rx * 1.3, ly - slant]]); g.restore(); }
    } else line(g, '#2a1a10', h * 0.019, eye === 'tender' ? [[ex - rx * 0.8, ey - ry * 0.1], [ex, ey + ry * 0.85, ex + rx * 0.8, ey - ry * 0.1]] : [[ex - rx * 0.8, ey + h * 0.01], [ex + rx * 0.8, ey + h * 0.01]]);
    /* a couple of age lines */
    if (c.age) { line(g, SKIN_D, h * 0.011, [[w * 0.46, h * 0.56], [w * 0.5, h * 0.62, w * 0.47, h * 0.68]]); line(g, SKIN_D, h * 0.011, [[w * 0.5, h * 0.5], [w * 0.58, h * 0.56, w * 0.66, h * 0.545]]); }
    /* beard: a band that follows the jaw line exactly, with cut hatching; the chin patch, mouth and moustache sit on it */
    const my = h * 0.742, kind = o.beard && c.beard;
    if (kind === 'point') jawBeard(g, w, h, o.beard.c);
    if (kind === 'point' || kind === 'long') { P(o.beard.c, beardPath(w, h, kind)); atop(g, () => { g.save(); path(g, beardPath(w, h, kind)); g.clip(); for (let k = 0; k < 6; k++) line(g, 'rgba(0,0,0,0.22)', h * 0.011, [[w * (0.4 + k * 0.064), h * 0.83], [w * (0.45 + k * 0.05), h * 0.94, w * (0.5 + k * 0.044), h * 1.0]]); g.restore(); });
      P(SKIN, [[w * 0.6, h * 0.71], [w * 0.8, h * 0.69], [w * 0.8, h * 0.772], [w * 0.62, h * 0.782]]); }
    else if (kind) {
      const bc = o.beard.c, deep = { david: 0.075, short: 0.028, point: 0.05, scruff: 0.04, long: 0.1 }[kind], lower = [];
      const t0 = 2.72, t1 = 0.72, rxj = c.jaw === 'square' ? 0.345 : c.jaw === 'heavy' ? 0.37 : 0.33, pow = c.jaw === 'square' ? 0.72 : 1; /* from in front of the ear, round the chin, to under the nose */
      for (let i = 0; i <= 14; i++) { const u = i / 14, t = t0 + (t1 - t0) * u, sn = Math.sin(t), cs = Math.cos(t), d = deep * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)) * (kind === 'scruff' && i % 2 ? 0.25 : 1) + (kind === 'point' && u > 0.55 && u < 0.85 ? 0.1 * (1 - Math.abs(u - 0.72) / 0.17) : 0);
        const jy = c.jaw === 'heavy' ? 0.44 : 0.42; lower.push([w * (0.45 + (rxj + d * 0.5) * Math.sign(cs) * Math.abs(cs) ** pow), h * (0.52 + (jy + d) * sn ** pow)]); }
      P(bc, [[w * 0.2, h * 0.6], ...lower, [w * 0.77, h * 0.78], [w * 0.62, h * 0.8], [w * 0.5, h * 0.815, w * 0.36, h * 0.76], [w * 0.27, h * 0.7, w * 0.27, h * 0.6]]);
      atop(g, () => { g.beginPath(); g.moveTo(w * 0.2, h * 0.6); for (const p of lower) g.lineTo(...p); g.lineTo(w * 0.77, h * 0.78); g.lineTo(w * 0.36, h * 0.76); g.closePath(); g.clip(); for (let k = 0; k < 6; k++) line(g, 'rgba(0,0,0,0.22)', h * 0.011, [[w * (0.36 + k * 0.064), h * 0.82], [w * (0.385 + k * 0.064), h * 0.9, w * (0.42 + k * 0.064), h * (0.93 + (kind === 'david' || kind === 'long' ? 0.05 : 0))]]); });
      P(SKIN, [[w * 0.6, h * 0.71], [w * 0.8, h * 0.69], [w * 0.8, h * 0.772], [w * 0.62, h * 0.782]]); /* chin skin above the beard */
    }
    const mx0 = w * (kind ? 0.64 : 0.62), mx1 = w * (kind ? 0.785 : 0.755), mxm = (mx0 + mx1) / 2, mc = o.female ? '#8a2c26' : '#5a2a1c', yy = kind ? my : h * 0.765;
    if (mouth === 'open') { E('#3a1410', mxm, yy + h * 0.008, w * 0.052, h * 0.033); E('#8a3a2a', mxm, yy + h * 0.02, w * 0.03, h * 0.013); }
    else line(g, mc, h * 0.017, mouth === 'smile' ? [[mx0, yy - h * 0.004], [mxm, yy + h * 0.032, mx1, yy - h * 0.02]] : eye === 'grief' || eye === 'worried' || eye === 'ashamed' || eye === 'shock' ? [[mx0, yy + h * 0.016], [mxm, yy - h * 0.012, mx1, yy + h * 0.008]] : [[mx0, yy], [mx1, yy - h * 0.006]]);
    if (kind || o.stache) P(kind ? mix(o.beard.c, -0.05) : o.stache, [[w * 0.6, h * 0.7], [w * 0.72, h * 0.655, w * 0.87, h * 0.69], [w * 0.86, h * 0.728], [w * 0.62, h * 0.732]]); /* moustache under the nose */
    /* headwear sits ON the skull */
    if (o.wear === 'turban') { P(o.wearC, [[w * 0.06, h * 0.5], [w * -0.07, h * 0.2, w * 0.14, h * -0.17, w * 0.48, h * -0.17], [w * 0.8, h * -0.17, w * 0.96, h * 0.06, w * 0.84, h * 0.27], [w * 0.62, h * 0.24, w * 0.4, h * 0.27, w * 0.24, h * 0.42], [w * 0.2, h * 0.52, w * 0.06, h * 0.5]]);
      atop(g, () => { g.save(); path(g, [[w * 0.06, h * 0.5], [w * -0.07, h * 0.2, w * 0.14, h * -0.17, w * 0.48, h * -0.17], [w * 0.8, h * -0.17, w * 0.96, h * 0.06, w * 0.84, h * 0.27], [w * 0.62, h * 0.24, w * 0.4, h * 0.27, w * 0.24, h * 0.42], [w * 0.2, h * 0.52, w * 0.06, h * 0.5]]); g.clip(); P(mix(o.wearC, -0.1), [[w * -0.1, h * 0.3], [w * 0.3, h * 0.12, w * 0.95, h * 0.1], [w * 0.95, h * 0.17], [w * 0.4, h * 0.19, w * -0.1, h * 0.44]]); g.restore(); });
      E('#d6a640', w * 0.69, h * 0.1, w * 0.06, h * 0.052); E('#8a1c2a', w * 0.69, h * 0.1, w * 0.033, h * 0.029); }
    if (o.wear === 'crown') { P('#d6a640', [[w * 0.17, h * 0.27], [w * 0.17, h * 0.02], [w * 0.27, h * 0.09], [w * 0.36, h * -0.05], [w * 0.46, h * 0.065], [w * 0.56, h * -0.06], [w * 0.65, h * 0.065], [w * 0.76, h * 0.02], [w * 0.75, h * 0.25], [w * 0.46, h * 0.13, w * 0.17, h * 0.27]]); for (const [x, y] of [[0.29, 0.165], [0.46, 0.13], [0.63, 0.165]]) E('#8a1c2a', w * x, h * y, w * 0.024, h * 0.022); }
    if (o.wear === 'veil') { P(o.hair || '#2a1a14', [[w * 0.73, h * 0.18], [w * 0.66, h * 0.08, w * 0.45, h * 0.09], [w * 0.36, h * 0.4], [w * 0.4, h * 0.54, w * 0.45, h * 0.58], [w * 0.45, h * 0.34, w * 0.52, h * 0.2, w * 0.73, h * 0.18]]);
      P(o.wearC, [[w * 0.66, h * 0.1], [w * 0.42, h * -0.08, w * -0.06, h * 0.04, w * -0.04, h * 0.6], [w * -0.04, h * 0.9, w * -0.1, h * 1.1, w * 0.04, h * 1.18], [w * 0.2, h * 1.2, w * 0.34, h * 1.08], [w * 0.3, h * 0.8, w * 0.28, h * 0.42, w * 0.44, h * 0.24], [w * 0.55, h * 0.15, w * 0.66, h * 0.1]]);
      if (o.flowers) for (const [x, y, fc] of [[0.56, 0.07, '#c0394f'], [0.38, 0.03, '#f3d27a'], [0.2, 0.09, '#c0394f']]) { for (let k = 0; k < 5; k++) E(fc, w * x + Math.cos(k * 1.257) * h * 0.035, h * y + Math.sin(k * 1.257) * h * 0.035, h * 0.033, h * 0.033); E('#8a5a20', w * x, h * y, h * 0.022, h * 0.022); } }
    if (o.wear === 'hood') { P(o.wearC, [[w * 0.06, h * 0.8], [w * -0.03, h * 0.2, w * 0.3, h * -0.1, w * 0.6, h * 0.02], [w * 0.8, h * 0.08, w * 0.83, h * 0.24], [w * 0.55, h * 0.18, w * 0.4, h * 0.3, w * 0.33, h * 0.5], [w * 0.3, h * 0.66, w * 0.34, h * 0.8], [w * 0.2, h * 0.86, w * 0.06, h * 0.8]]); P(mix(o.wearC, -0.28), [[w * 0.82, h * 0.2], [w * 0.55, h * 0.1, w * 0.36, h * 0.24, w * 0.3, h * 0.48], [w * 0.22, h * 0.46], [w * 0.28, h * 0.16, w * 0.55, h * 0.0, w * 0.82, h * 0.13]]); }
    if (o.wear === 'wrap') { P(o.wearC, [[w * 0.07, h * 0.74], [w * 0.01, h * 0.16, w * 0.5, h * -0.08, w * 0.76, h * 0.2], [w * 0.48, h * 0.18, w * 0.35, h * 0.32, w * 0.29, h * 0.74], [w * 0.18, h * 0.8, w * 0.07, h * 0.74]]); line(g, mix(o.wearC, -0.22), h * 0.028, [[w * 0.72, h * 0.19], [w * 0.4, h * 0.12, w * 0.09, h * 0.36]]); }
    if (o.wear === 'band') line(g, o.wearC, h * 0.045, [[w * 0.73, h * 0.2], [w * 0.4, h * 0.17, w * 0.13, h * 0.34]]);
    if (o.wear === 'helmet') { if (o.plume !== null) P(o.plume || '#b0303a', [[w * 0.26, h * 0.12], [w * 0.34, h * -0.2, w * 0.66, h * -0.18, w * 0.68, h * 0.1]]); P('#9a7a3a', [[w * 0.11, h * 0.33], [w * 0.09, h * -0.04, w * 0.79, h * -0.09, w * 0.82, h * 0.21], [w * 0.11, h * 0.33]]); P('#7a5a2a', [[w * 0.09, h * 0.29], [w * 0.84, h * 0.17], [w * 0.84, h * 0.235], [w * 0.09, h * 0.355]]); }
    /* one slanted brow stroke */
    const bw = o.female && (eye === 'calm' || eye === 'soft') ? [-0.15, -0.155] : BROW[eye] || BROW.calm, bk = shut || eye === 'ashamed' ? 0 : (c.eye - 1) * -0.06;
    line(g, o.beard ? mix(o.beard.c, -0.25) : '#2a1a10', h * (o.female ? 0.015 : 0.028), o.female ? [[ex - w * 0.11, ey + h * (bw[0] + bk)], [ex, ey + h * (bw[0] + bk - 0.022), ex + w * 0.1, ey + h * (bw[1] + bk)]] : [[ex - w * 0.11, ey + h * (bw[0] + bk)], [ex + w * 0.1, ey + h * (bw[1] + bk)]]);
    g.restore();
  }

  // ---------- hands (units of head height; origin at the wrist, fingers along +x, thumb on +y) ----------
  function drawHand(g, skin, kind, ring) {
    const dk = mix(skin, -0.28);
    if (kind === 'fist') {
      fill(g, skin, [[-0.04, 0.11], [0.12, 0.2, 0.28, 0.16], [0.36, 0.12, 0.36, 0.0], [0.36, -0.15, 0.24, -0.18], [0.1, -0.2, -0.04, -0.11]]);
      for (const y of [0.07, -0.01, -0.09]) line(g, dk, 0.022, [[0.22, y], [0.35, y - 0.005]]);
      fill(g, skin, [[0.06, 0.12], [0.2, 0.22, 0.3, 0.14], [0.28, 0.07, 0.14, 0.08]]); line(g, dk, 0.022, [[0.1, 0.09], [0.2, 0.06, 0.3, 0.12]]);
      return;
    }
    const curl = kind === 'rest' ? -0.07 : kind === 'wrap' ? -0.1 : kind === 'open' ? 0.02 : -0.02;
    fill(g, skin, [[-0.04, 0.11], [0.14, 0.16, 0.22, 0.13], [0.36, 0.1 + curl * 0.3], [0.45, 0.08 + curl, 0.43, 0.02 + curl], [0.45, -0.03 + curl, 0.41, -0.06 + curl], [0.42, -0.11 + curl, 0.34, -0.12 + curl * 0.6], [0.2, -0.14], [0.08, -0.15, -0.04, -0.11]]);
    for (const [y, x] of [[0.045, 0.42], [-0.01, 0.43], [-0.065, 0.39]]) line(g, dk, 0.022, [[0.24, y - 0.005], [x - 0.02, y + curl]]); /* finger cuts */
    const th = kind === 'open' || kind === 'flat' ? 0.1 : 0.04;
    fill(g, skin, [[0.03, 0.09], [0.1, 0.19 + th, 0.22, 0.17 + th], [0.3, 0.16 + th, 0.27, 0.1 + th], [0.2, 0.11, 0.17, 0.05]]);
    line(g, dk, 0.022, [[0.08, 0.08], [0.18, 0.05, 0.22, 0.11]]);
    if (ring) line(g, '#d6a640', 0.045, [[0.3, -0.05 + curl * 0.5], [0.3, -0.12 + curl * 0.5]]);
  }

  // ---------- a whole arm as one card: tapered sleeve through shoulder, elbow, wrist; cuff; hand ----------
  const UP = 0.2, EL = 0.155, WR = 0.125;
  const blend = (a, b, k) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return 'rgb(' + [16, 8, 0].map(n => Math.round(((A >> n) & 255) * (1 - k) + ((B >> n) & 255) * k)).join(',') + ')'; };
  function drawArm(g, o, pose) {
    const { e, w, hand = 'rest', ha = -1.4 } = pose, sc = o.sleeve, skin = o.skin || '#c98a5c';
    if (o.handOnly) { const a = Math.atan2(w[1] - e[1], w[0] - e[0]); g.save(); g.translate(w[0] + Math.cos(a) * 0.02, w[1] + Math.sin(a) * 0.02); g.rotate(ha); if (Math.cos(ha) < -0.2) g.scale(1, -1); drawHand(g, skin, hand, o.ring); g.restore(); return; }
    const c = [e[0] * 1.6 - w[0] * 0.3, e[1] * 1.6 - w[1] * 0.3]; /* bezier control that keeps the bend close to the elbow */
    const P = u => [2 * u * (1 - u) * c[0] + u * u * w[0], 2 * u * (1 - u) * c[1] + u * u * w[1]], R = u => u < 0.5 ? UP + (EL - UP) * u * 2 : EL + (WR - EL) * (u - 0.5) * 2;
    if (pose.behind) pose.behind(g);
    if (o.bare) { for (let i = 0; i <= 90; i++) { const u = i / 90, p = P(u); ell(g, u < 0.42 ? sc : skin, p[0], p[1], R(u) * (u < 0.42 ? 1 : 0.82), R(u) * (u < 0.42 ? 1 : 0.82)); } }
    else for (let i = 0; i <= 90; i++) { const u = i / 90, p = P(u); ell(g, o.shoulderC ? blend(o.shoulderC, sc, Math.min(1, u / 0.42)) : sc, p[0], p[1], R(u), R(u)); } /* at the shoulder the sleeve is the robe's own colour: it grows out of the body */
    const dir = (() => { const a = P(0.9), b = P(1); return Math.atan2(b[1] - a[1], b[0] - a[0]); })();
    g.save(); g.translate(w[0], w[1]); g.rotate(dir);
    if (!o.bare) fill(g, o.cuff || mix(sc, -0.25), [[-0.14, 0.14], [0.02, 0.165], [0.05, 0.0, 0.02, -0.165], [-0.14, -0.14]]);
    g.restore();
    g.save(); g.translate(w[0] + Math.cos(dir) * 0.02, w[1] + Math.sin(dir) * 0.02); g.rotate(ha); if (Math.cos(ha) < -0.2) g.scale(1, -1); drawHand(g, skin, hand, o.ring); g.restore();
    if (pose.over) pose.over(g);
  }

  // ---------- people ----------
  const N = 2.8, SH = [-0.16, N - 0.27], WAIST = 1.75, OFF = 0.12; /* pose points are stated as before; OFF keeps the hands where they were with the shoulder moved back */
  const POSES = {
    rest: { e: [-0.2, -0.66], w: [-0.1, -1.22], hand: 'rest', ha: -1.35 },
    ledge: { e: [0.0, -0.68], w: [0.56, -0.82], hand: 'rest', ha: -0.15 },
    touch: { e: [0.34, -0.62], w: [0.8, -1.04], hand: 'flat', ha: -0.45 },
    reach: { e: [0.45, -0.66], w: [0.94, -1.14], hand: 'wrap', ha: -0.7 },
    plea: { e: [0.45, -0.52], w: [1.04, -0.32], hand: 'open', ha: 0.35 },
    pleaLow: { e: [0.3, -0.68], w: [0.88, -0.66], hand: 'open', ha: 0.2 },
    carry: { e: [-0.18, -0.78], w: [0.42, -0.82], hand: 'wrap', ha: 0.55 },
    greet: { e: [0.2, -0.64], w: [0.72, -0.56], hand: 'open', ha: 0.5 },
    staff: { e: [0.16, -0.66], w: [0.66, -0.5], hand: 'fist', ha: 0.0 },
    join: { e: [0.3, -0.66], w: [0.92, -0.78], hand: 'flat', ha: -0.05 },
    hug: { e: [0.0, -0.86], w: [0.86, -0.8], hand: 'wrap', ha: 0.6 },
    cradle: { e: [-0.04, -0.82], w: [0.82, -0.9], hand: 'wrap', ha: 0.45 },
    belt: { e: [-0.46, -0.52], w: [0.2, -0.82], hand: 'fist', ha: -0.15 },
    plate: { e: [0.18, -0.74], w: [0.72, -1.0], hand: 'flat', ha: 0.05 },
  };
  /* the skirt's top corners are tucked in, inside the torso: square ones poked out at the waist when he bent (a cream notch beside the arm) */
  const skirtShape = (wd, hw, hem) => [[-0.32 * wd, 1.88], [0.3 * wd, 1.88], [0.43 * wd, 1.78, 0.43 * wd, 1.56], [0.45 * wd, 1.15, hw, hem], [0.0, hem - 0.09, -hw - 0.04, hem + 0.02], [-0.47 * wd, 1.15, -0.445 * wd, 1.56], [-0.445 * wd, 1.78, -0.32 * wd, 1.88]];
  function person(o) {
    const { H, dir = 1, z = 0 } = o, s = H / 4, P = new THREE.Group(), mir = g => { g.scale(dir * s, s); };
    const X = x => x * dir * s, Y = y => y * s;
    const cardU = ([x0, y0, x1, y1], piv, draw, opt) => card(dir > 0 ? [x0 * s, y0 * s, x1 * s, y1 * s] : [-x1 * s, y0 * s, -x0 * s, y1 * s], [X(piv[0]), Y(piv[1])], g => { mir(g); draw(g); }, { ...opt, noRim: (opt.noRim || []).map(([a, b, r]) => [X(a), Y(b), r * s]) });
    const rim = Math.max(0.0012, 0.021 * s);
    const lower = cardU([-0.8, -0.05, 0.85, 1.95], [0, 0], g => {
      /* feet first: the hem falls over the ankles */
      const foot = (x, c) => { if (o.tunic) fill(g, c, [[x - 0.14, 1.2], [x + 0.14, 1.2], [x + 0.09, 0.14], [x - 0.09, 0.14]]); else fill(g, c, [[x - 0.09, 0.45], [x + 0.09, 0.45], [x + 0.08, 0.1], [x - 0.08, 0.1]]);
        fill(g, c, [[x - 0.1, 0.22], [x + 0.1, 0.2, x + 0.34, 0.12], [x + 0.36, 0.06], [x - 0.12, 0.05]]); fill(g, '#5a3a20', [[x - 0.13, 0.07], [x + 0.38, 0.07], [x + 0.37, 0.0], [x - 0.13, 0.0]]); line(g, '#5a3a20', 0.045, [[x - 0.05, 0.2], [x + 0.14, 0.08]]); line(g, '#5a3a20', 0.045, [[x + 0.14, 0.17], [x + 0.02, 0.07]]);
        if (o.tunic) for (const y of [0.3, 0.45]) line(g, '#5a3a20', 0.04, [[x - 0.1, y + 0.03], [x + 0.1, y]]); };
      foot(-0.26, mix(o.skin || '#c98a5c', -0.18)); foot(0.12, o.skin || '#c98a5c');
      const hem = o.tunic ? 1.02 : 0.2, hw = o.tunic ? 0.5 : (o.wide || 1) * 0.58;
      fill(g, o.robe, skirtShape(o.wide || 1, hw, hem));
      atop(g, () => {
        if (o.trim) line(g, o.trim, 0.13, [[-hw - 0.1, hem + 0.09], [0.0, hem - 0.02, hw + 0.1, hem + 0.07]]);
        if (o.patch) { fill(g, mix(o.robe, 0.18), [[-0.3, 1.0], [0.02, 0.98], [0.04, 0.66], [-0.28, 0.68]]); for (const y of [0.72, 0.84, 0.95]) line(g, mix(o.robe, -0.3), 0.03, [[-0.33, y], [-0.24, y]]); } });
    }, { rim, z });
    P.add(lower);
    const upper = new THREE.Group(); upper.position.set(0, Y(WAIST), 0); P.add(upper);
    const inU = c => { c.position.y -= Y(WAIST); upper.add(c); return c; }; /* returns the card */
    const wd = o.wide || 1;
    const torsoPath = [[-0.22, N + 0.06], [-0.48, N - 0.02, -0.56 * wd, N - 0.34, -0.5 * wd, N - 0.66], [-0.43 * wd, 2.0, -0.44 * wd, 1.74], [-0.44 * wd, 1.61, -0.33 * wd, 1.6], [0.31 * wd, 1.6], [0.42 * wd, 1.61, 0.42 * wd, 1.74], [0.42 * wd, 2.0, 0.47 * wd, N - 0.44] /* rounded bottom corners: square ones stuck out past the skirt when he bent */, [0.46, N - 0.06, 0.18, N + 0.02], [0.0, N - 0.1, -0.22, N + 0.06]];
    if (o.cloak) inU(cardU([-1.3, 0.8, 0.3, 3.0], [0, WAIST], g => { fill(g, o.cloak, [[0.0, N], [-0.5, N + 0.05, -0.7, N - 0.3], [-0.9, 1.9, -1.15, 1.05], [-0.8, 1.16, -0.55, 0.95], [-0.3, 1.1], [-0.1, 2.0]]); atop(g, () => line(g, 'rgba(0,0,0,0.18)', 0.07, [[-0.5, 2.5], [-0.66, 1.8, -0.78, 1.2]])); }, { rim, z: z - 0.003 }));
    inU(cardU([-0.8, 1.55, 0.8, 3.0], [0, WAIST], g => {
      fill(g, o.robe, torsoPath);
      atop(g, () => {
        if (o.armor) { for (const y of [2.1, 2.3, 2.5]) line(g, 'rgba(0,0,0,0.22)', 0.05, [[-0.6, y + 0.04], [0.0, y - 0.04, 0.6, y + 0.04]]); }
        fill(g, o.belt || mix(o.robe, -0.3), [[-0.6, 1.95], [0.0, 1.87, 0.6, 1.93], [0.6, 1.74], [0.0, 1.68, -0.6, 1.76]]);
        if (o.belt) ell(g, mix(o.belt, -0.2), 0.3, 1.82, 0.1, 0.1); });
    }, { rim, z: z + 0.0012, noRim: [[-0.2, 1.6, 0.34], [0.15, 1.6, 0.34], [0.34 * wd, 1.6, 0.11], [-0.35 * wd, 1.6, 0.11]] })).userData.mesh.castShadow = false;
    /* head (+ neck) variants, hinged at the base of the neck */
    const head = new THREE.Group(); head.position.set(0, Y(N) - Y(WAIST), 0); upper.add(head);
    const heads = [], hmap = {};
    for (const ex of o.eyes) { const c = cardU([-1.05, N - 0.75, 1.05, N + 2.3], [0, N], g => { g.translate(0, N); drawHead(g, o, ex); }, { rim, z: z + 0.004, rimCut: frontBeard(o) === 'point' ? g => { mir(g); g.translate(0, N); const { h, w } = headFrame(g, o); /* no cut edge under the beard where it lies on the chest: it showed as a cream tick at the tip */
      fill(g, '#000', [[w * 0.2, h * 0.99], [w * 0.34, h * 1.075], [w * 0.52, h * 1.06], [w * 0.61, h * 1.1], [w * 0.69, h * 1.165], [w * 0.715, h * 1.135], [w * 0.84, h * 1.125], [w * 0.84, h * 1.7], [w * 0.0, h * 1.7]]); } : null }); c.position.set(0, 0, 0); c.visible = !heads.length; head.add(c); heads.push(c); hmap[ex] = c; }
    const headExtra = (draw, dz, opt = {}) => { const c = cardU([-1.3, N - 1.1, 1.2, N + 2.3], [0, N], g => { g.translate(0, N); draw(g, o); }, { rim, z: z + dz, ...opt }); c.position.set(0, 0, 0); head.add(c); return c; };
    if (hasBack(o)) headExtra(drawHeadBack, -0.0028);
    if (frontBeard(o)) headExtra(drawBeardFront, 0.0085, { rim: 0 });
    /* collar / mantle in FRONT of the neck base. Its outer edge IS the torso's own outline (the same curves, split), so no sliver of cut edge or speck can show between them */
    const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const bq = [[-0.22, N + 0.06], [-0.48, N - 0.02], [-0.56 * wd, N - 0.34], [-0.5 * wd, N - 0.66]], BK = 0.26, a1 = mid(bq[0], bq[1], BK), a2 = mid(bq[1], bq[2], BK), a3 = mid(bq[2], bq[3], BK), b1 = mid(a1, a2, BK), b2 = mid(a2, a3, BK), back = mid(b1, b2, BK); /* the collar reaches only just past the neck: out on the shoulder the torso keeps its own edge (a longer collar doubled it: a nick) */
    const fq = [[0.47 * wd, N - 0.44], [0.46, N - 0.06], [0.18, N + 0.02]], f1 = mid(fq[0], fq[1], 0.7), f2 = mid(fq[1], fq[2], 0.7), front = mid(f1, f2, 0.7);
    inU(cardU([-0.8, N - 0.55, 0.8, N + 0.2], [0, WAIST], g => {
      const tuck = (p, k) => [p[0] - Math.sign(p[0]) * k, p[1] - k], B = tuck(back, 0.03), B1 = tuck(b1, 0.022), F = tuck(front, 0.03), F2 = tuck(f2, 0.015); /* its ends sit just inside the torso's outline, so from no camera does it cover the torso's cut edge (a step in the rim on the shoulder) */
      fill(g, o.robe, [B, [B1[0], B1[1], a1[0], a1[1], bq[0][0], bq[0][1]], [0.0, N - 0.1, 0.18, N + 0.02], [F2[0], F2[1], F[0], F[1]], [0.06, N - 0.56, B[0], B[1]]]);
      line(g, o.collar || o.trim || mix(o.robe, -0.3), 0.075, [[-0.21, N + 0.02], [0.0, N - 0.13, 0.17, N - 0.015]]);
    }, { rim, z: z + 0.0046, noRim: [0, 0.04, 0.16, 0.28, 0.4, 0.5, 0.6, 0.72, 0.84, 0.96, 1].map(t => { const u = 1 - t; return [u * u * front[0] + 2 * u * t * 0.06 + t * t * back[0], u * u * front[1] + 2 * u * t * (N - 0.56) + t * t * back[1], t === 0 || t === 1 ? 0.14 : 0.075]; }) })).userData.mesh.castShadow = false;
    const skHem = o.tunic ? 1.02 : 0.2, skW = o.tunic ? 0.5 : (o.wide || 1) * 0.58, skirtPath = skirtShape(wd, skW, skHem);
    const arm = new THREE.Group(), far = new THREE.Group();
    const ap = [SH[0], SH[1]]; arm.position.set(X(ap[0]), Y(ap[1] - WAIST), 0); far.position.set(X(ap[0] + 0.12), Y(ap[1] - WAIST + 0.03), 0); upper.add(far, arm);
    const cache = { near: {}, far: {} };
    const armCard = (side, name) => { if (!cache[side][name]) { const pose = typeof name === 'string' && o.poses && o.poses[name] ? o.poses[name] : POSES[name]; const nearSide = side === 'near';
      const oo = nearSide ? { ...o, sleeve: o.sleeve || mix(o.robe, -0.1), shoulderC: o.robe } : { ...o, sleeve: mix(o.sleeve || o.robe, -0.28), skin: mix(o.skin || '#c98a5c', -0.16), ring: false, cuff: o.cuff ? mix(o.cuff, -0.25) : null };
      const pz = { ...pose, e: [pose.e[0] + OFF, pose.e[1]], w: [pose.w[0] + OFF, pose.w[1]] }, shift = f => f && (g => { g.save(); g.translate(OFF, 0); f(g); g.restore(); }); pz.behind = shift(pose.behind); pz.over = shift(pose.over);
      const xs = [0, pz.e[0], pz.w[0], pz.w[0] + Math.cos(pose.ha ?? -1.4) * 0.5], ys = [0, pz.e[1], pz.w[1], pz.w[1] + Math.sin(pose.ha ?? -1.4) * 0.5];
      const box = pose.behind || pose.over ? [-1.4, -2.6, 2.6, 2.4] : [Math.min(...xs) - 0.45, Math.min(...ys) - 0.45, Math.max(...xs) + 0.45, Math.max(...ys) + 0.45];
      /* the near arm lies on the body: its cut edge shows only past the body's outline (never a cream slit inside the figure); the hand and anything it holds keep theirs */
      const onBody = nearSide && !pose.behind && !pose.rimAll;
      const cut = g => { mir(g); if (pose.cutAbove != null) { g.beginPath(); g.rect(-9, pose.cutAbove, 18, 9); g.clip(); } /* below this line something else (a table) stands in front of the body: the arm keeps its cut edge there */ g.translate(-SH[0], -SH[1]); fill(g, '#000', torsoPath); if (!o.noSkirtCut) fill(g, '#000', skirtPath); };
      const keep = g => { mir(g); drawArm(g, { ...oo, handOnly: true }, pz); if (pz.over) pz.over(g); };
      const c = cardU(box, [0, 0], g => drawArm(g, oo, pz), { rim, z: nearSide ? z + 0.011 : z - 0.0045, noRim: nearSide && !pose.rimAll ? [[0, 0.02, UP + 0.07]] : [], rimCut: onBody ? cut : null, rimKeep: onBody ? keep : null });
      c.position.set(0, 0, 0); (nearSide ? arm : far).add(c); cache[side][name] = c; } return cache[side][name]; };
    const show = (side, name) => { const c = armCard(side, name); for (const k in cache[side]) cache[side][k].visible = k === name; return c; };
    for (const n of o.near) show('near', n); for (const n of o.far || []) show('far', n);
    P.userData = { o, s, dir, heads, hmap, head, upper, arm, far, lower, cache };
    P.userData.pose = (near, farName) => { show('near', near); if (farName) show('far', farName); else for (const k in cache.far) cache.far[k].visible = false; };
    P.userData.nearPiece = () => Object.values(cache.near).find(c => c.visible);
    P.userData.farPiece = () => Object.values(cache.far).find(c => c.visible);
    /* lean: positive = bend forward from the waist */
    P.userData.lean = a => { upper.rotation.z = -dir * a; };
    P.userData.tilt = a => { head.rotation.z = -dir * a; }; /* positive = chin down */
    /* world point of the hand of the current near pose */
    P.userData.handWorld = (name, side = 'near') => { const p = (o.poses && o.poses[name]) || POSES[name], g = side === 'near' ? arm : far; g.updateWorldMatrix(true, false); return g.localToWorld(new THREE.Vector3(X(p.w[0] + OFF + Math.cos(p.ha) * 0.22), Y(p.w[1] + Math.sin(p.ha) * 0.22), 0)); };
    P.userData.pose(o.near[0], (o.far || [])[0]);
    return P;
  }
  const setHead = (P, ex) => { const u = P.userData, c = u.hmap[ex] || u.heads[0]; for (const h of u.heads) h.visible = h === c; };

  // ---------- the lamb (units of its own height L, origin between the hooves, faces right) ----------
  const WOOL = '#f7f0e1', WOOL_S = '#e7dac2', FACE = '#e6c29c', HOOF = '#5a3b28';
  function puff(g, c, cx, cy, rx, ry, n, r) { ell(g, c, cx, cy, rx, ry); for (let i = 0; i < n; i++) { const a = i / n * TAU; ell(g, c, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, r); } }
  /* The lamb is drawn in LAYERS, in order: far legs, tail and body, near legs, a woolly thigh / shoulder OVER the top of each near leg, neck, head, a wool ruff over the back of the head, ear.
     Every leg starts well inside the wool (at least a third of it is hidden), so it visibly comes out of the body. lambLayers() returns the layers so the joint check (lambJoints) measures what is drawn. */
  function lambHeadBase(g, mood, face) {
    const dark = face === 'dark', C1 = dark ? '#3a2d26' : FACE;
    ell(g, C1, 0.06, 0.2, 0.075, 0.045, 0.9); /* far ear */
    ell(g, C1, 0.07, -0.01, 0.235, 0.215, -0.25); /* the old round head, a little forward */
    if (mood === 'sleep' || mood === 'happy') line(g, dark ? '#e9dcc4' : '#3a2418', 0.026, [[0.04, 0.025], [0.1, mood === 'sleep' ? -0.015 : 0.06, 0.17, 0.025]]);
    else { const r = mood === 'shock' ? 0.072 : 0.052; ell(g, '#fbf7ee', 0.11, 0.025, r, r * 1.05); ell(g, '#111', 0.122, 0.02, r * 0.5, r * 0.52); }
  }
  function lambEar(g, face) { if (face === 'dark') return ell(g, '#3a2d26', -0.17, 0.09, 0.15, 0.06, 0.5); ell(g, mix(FACE, -0.1), -0.17, 0.09, 0.15, 0.06, 0.5); }
  const headLayers = (x, y, mood, rot, face) => { const at = fn => g => { g.save(); g.translate(x, y); g.rotate(rot); fn(g); g.restore(); };
    return [{ id: 'head', draw: at(g => lambHeadBase(g, mood, face)) },
      { id: 'ruff', draw: at(g => { for (const [dx, dy, r] of [[-0.19, -0.02, 0.085], [-0.17, -0.13, 0.095], [-0.09, -0.21, 0.08], [-0.19, 0.08, 0.07]]) ell(g, WOOL, dx, dy, r, r); }) },
      { id: 'ear', draw: at(g => lambEar(g, face)) }]; };
  /* one leg: thick where it leaves the body, a knee (or hock) and a small hoof. pts = [root, joint, ankle]; the hoof sits under the ankle */
  function leg(g, pts, c, hoofTilt = 0) { const [a, b, d] = pts;
    for (let i = 0; i <= 60; i++) { const u = i / 60, p = u < 0.55 ? [a[0] + (b[0] - a[0]) * u / 0.55, a[1] + (b[1] - a[1]) * u / 0.55] : [b[0] + (d[0] - b[0]) * (u - 0.55) / 0.45, b[1] + (d[1] - b[1]) * (u - 0.55) / 0.45];
      const r = u < 0.55 ? 0.084 - 0.048 * u / 0.55 : 0.036 - 0.006 * (u - 0.55) / 0.45; ell(g, c, p[0], p[1], r, r); }
    g.save(); g.translate(d[0], d[1]); g.rotate(hoofTilt); fill(g, HOOF, [[-0.04, 0.02], [0.04, 0.02], [0.056, -0.05], [-0.05, -0.05]]); g.restore(); }
  const legL = (id, pts, c, tilt) => ({ id, root: pts[0], pts, draw: g => leg(g, pts, c, tilt) });
  const bumps = (id, list) => ({ id, draw: g => { for (const [x, y, rx, ry] of list) { puff(g, mix(WOOL_S, -0.07), x, y - 0.024, rx, ry, 9, 0.045); puff(g, WOOL, x, y, rx, ry, 9, 0.045); } } }); /* woolly thigh / shoulder with a soft lower edge */
  function lambLayers(kind, face = 'cream') {
    const dk = face === 'dark', far = dk ? '#2a201b' : mix(FACE, -0.27), near = dk ? '#4a3a30' : FACE;
    if (kind === 'curled') return [{ id: 'body', draw: g => { ell(g, WOOL, -0.52, 0.31, 0.1, 0.085); puff(g, WOOL, -0.1, 0.34, 0.34, 0.19, 15, 0.1); atop(g, () => ell(g, WOOL_S, -0.08, 0.16, 0.42, 0.11)); } },
      bumps('wool', [[-0.3, 0.25, 0.12, 0.08], [0.0, 0.23, 0.1, 0.065]]), ...headLayers(0.33, 0.37, 'sleep', -0.25, face)];
    if (kind === 'sleep') return [ /* folded: the legs come out from under hip and chest and lie along the ground */
      legL('legFarFront', [[0.04, 0.3], [0.2, 0.13], [0.3, 0.13]], far, 1.4),
      { id: 'body', draw: g => { ell(g, WOOL, -0.52, 0.31, 0.1, 0.085); puff(g, WOOL, -0.1, 0.34, 0.34, 0.19, 15, 0.1); atop(g, () => ell(g, WOOL_S, -0.08, 0.16, 0.42, 0.11)); } },
      legL('legNearHind', [[-0.3, 0.32], [-0.14, 0.11], [-0.23, 0.1]], near, -1.45), legL('legNearFront', [[0.0, 0.32], [0.14, 0.1], [0.24, 0.095]], near, 1.5),
      bumps('wool', [[-0.3, 0.25, 0.12, 0.08], [0.0, 0.23, 0.1, 0.065]]), ...headLayers(0.33, 0.37, 'sleep', -0.25, face)];
    if (kind === 'held' || kind === 'heldSleepy' || kind === 'heldShock') return [ /* carried: the legs dangle from shoulder and hip, knees bent */
      legL('legFarHind', [[-0.19, 0.45], [-0.13, 0.22], [-0.16, 0.09]], far, -0.1), legL('legFarFront', [[0.14, 0.45], [0.31, 0.27], [0.33, 0.11]], far, 0.35),
      { id: 'body', draw: g => { ell(g, WOOL, -0.47, 0.47, 0.1, 0.09); puff(g, WOOL, -0.08, 0.46, 0.31, 0.19, 14, 0.1); atop(g, () => ell(g, WOOL_S, -0.1, 0.28, 0.4, 0.1)); } },
      legL('legNearHind', [[-0.29, 0.39], [-0.39, 0.21], [-0.4, 0.06]], near, -0.25), legL('legNearFront', [[0.02, 0.39], [0.19, 0.22], [0.17, 0.05]], near, 0.15),
      bumps('wool', [[-0.28, 0.37, 0.11, 0.095], [0.04, 0.36, 0.1, 0.095]]), ...headLayers(0.27, 0.69, kind === 'heldSleepy' ? 'happy' : kind === 'heldShock' ? 'shock' : 'calm', 0.05, face)];
    const eat = kind === 'eat' || kind === 'eat2';
    return [
      legL('legFarHind', [[-0.23, 0.46], [-0.31, 0.22], [-0.25, 0.085]], far), legL('legFarFront', [[0.09, 0.46], [0.15, 0.22], [0.12, 0.085]], far),
      { id: 'body', draw: g => { ell(g, WOOL, -0.55, 0.53, 0.11, 0.085, -0.5); puff(g, WOOL, -0.13, 0.47, 0.31, 0.17, 14, 0.1); atop(g, () => ell(g, WOOL_S, -0.13, 0.3, 0.4, 0.085)); } },
      legL('legNearHind', [[-0.31, 0.4], [-0.42, 0.2], [-0.35, 0.05]], near), legL('legNearFront', [[0.0, 0.4], [0.07, 0.2], [0.025, 0.05]], near),
      bumps('wool', [[-0.32, 0.385, 0.12, 0.095], [0.01, 0.385, 0.11, 0.095]]),
      { id: 'neck', draw: g => puff(g, WOOL, eat ? 0.2 : 0.13, eat ? 0.45 : 0.56, 0.085, 0.09, 8, 0.07) },
      ...(eat ? headLayers(0.4, kind === 'eat' ? 0.318 : 0.352, 'calm', kind === 'eat' ? -0.52 : -0.4, face) : headLayers(0.27, 0.72, kind === 'shock' ? 'shock' : 'calm', kind === 'shock' ? 0.15 : 0, face))];
  }
  function drawLamb(g, kind, face) { for (const l of lambLayers(kind, face)) l.draw(g); }

  /* JOINT CHECK (2D): how much of a child part is hidden under parts drawn after it. layers: [{ id, draw(g) }] in draw order, box = [x0,y0,x1,y1].
     A leg pasted on top of the wool scores 0; a leg that comes out of the body scores at least a third. */
  function coveredFraction(layers, childId, parentIds, box, res = 400) { const [x0, y0, x1, y1] = box, k = res / (y1 - y0), w = Math.ceil((x1 - x0) * k);
    const mask = l => { const c = document.createElement('canvas'); c.width = w; c.height = res; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, -k, -x0 * k, y1 * k); l.draw(g); return g.getImageData(0, 0, w, res).data; };
    const at = layers.findIndex(l => l.id === childId), child = mask(layers[at]), over = layers.slice(at + 1).filter(l => parentIds.includes(l.id)).map(mask); let n = 0, hid = 0;
    for (let i = 3; i < child.length; i += 4) if (child[i] > 128) { n++; if (over.some(m => m[i] > 128)) hid++; } return n ? hid / n : 0; }
  const lambJoints = kind => { const L = lambLayers(kind), box = [-0.8, -0.15, 0.8, 1.15]; return L.filter(l => l.id.startsWith('leg')).map(l => ({ id: `lamb ${kind}: ${l.id} comes out of the body`, hidden: coveredFraction(L, l.id, ['body', 'wool'], box), min: 0.33 })); };

  /* a lamb card of height L; pivot between the hooves. flip = faces left */
  function lamb(L, kind, { flip = false, z = 0, rim = 0.0032, face = 'cream' } = {}) {
    return card(flip ? [-0.82 * L, -0.08 * L, 0.66 * L, 1.1 * L] : [-0.66 * L, -0.08 * L, 0.82 * L, 1.1 * L], [0, 0], g => { g.scale(flip ? -L : L, L); drawLamb(g, kind, face); }, { rim, z });
  }

  return { card, drawHeadBack, drawBeardFront, hasBack, frontBeard, person, setHead, lamb, drawHead, drawHand, drawArm, drawLamb, lambLayers, lambJoints, coveredFraction, fill, ell, line, path, atop, mix, puff, POSES, N };
}
