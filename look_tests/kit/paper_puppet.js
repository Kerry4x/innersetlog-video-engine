// Shared paper-theatre puppet kit: cut-out cards, profile people (head + neck drawn as ONE silhouette, tapered arms with real hands),
// lambs and soldiers. Everything is drawn in METRES with y up, so anatomy is stated once and scales together.
//   const K = paperKit(THREE, { fibre, bump });
//   K.card([x0,y0,x1,y1], [px,py], draw, {rim, z, noRim})  -> Group at the pivot (userData.mesh), the same shape the gate expects
//   K.person({...})  -> Group at the feet, facing dir (+1 right, -1 left); K.head / K.pose / K.farPose swap cut-outs
export function paperKit(THREE, { fibre, bump }) {
  const PPM = 2600, RIM = '#efe3c9', TAU = Math.PI * 2;

  // ---------- cutting a card ----------
  function card([x0, y0, x1, y1], pivot, draw, { rim = 0.003, z = 0, noRim = [], ppm = PPM } = {}) {
    const rp = Math.round(rim * ppm), pad = rp + 6, w = Math.ceil((x1 - x0) * ppm) + pad * 2, h = Math.ceil((y1 - y0) * ppm) + pad * 2;
    const mkc = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const art = mkc(), a = art.getContext('2d'); a.translate(pad - x0 * ppm, pad + y1 * ppm); a.scale(ppm, -ppm); a.lineCap = a.lineJoin = 'round'; draw(a);
    const out = mkc(), o = out.getContext('2d');
    if (rp) { const m = mkc(), mg = m.getContext('2d'); for (let k = 0; k < 24; k++) mg.drawImage(art, Math.cos(k / 24 * TAU) * rp, Math.sin(k / 24 * TAU) * rp);
      mg.globalCompositeOperation = 'source-in'; mg.fillStyle = RIM; mg.fillRect(0, 0, w, h);
      mg.globalCompositeOperation = 'destination-out'; for (const [nx, ny, nr] of noRim) { mg.beginPath(); mg.arc(pad + (nx - x0) * ppm, pad + (y1 - ny) * ppm, nr * ppm, 0, TAU); mg.fill(); } /* joints that must grow out of the card behind: no cut edge there */
      o.drawImage(m, 0, 0); m.width = m.height = 0; }
    o.drawImage(art, 0, 0); o.globalCompositeOperation = 'source-atop'; o.globalAlpha = 0.13; for (let y = 0; y < h; y += 512) for (let x = 0; x < w; x += 512) o.drawImage(fibre, x, y);
    art.width = art.height = 0;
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

  // ---------- head + neck: ONE silhouette (units of head height, origin = base of the neck, faces right) ----------
  function drawHead(g, o, expr) {
    const { skin = '#c98a5c', beard = null, hair = null, wear = null, wearC = '#d8c39a', female = false } = o;
    let [eye, mouth = 'shut'] = expr.split('+');
    const dk = mix(skin, -0.2), nose = female ? 0.94 : 1;
    /* veil / headcloth: the part that falls BEHIND the neck */
    if (wear === 'veil') fill(g, mix(wearC, -0.1), [[0.1, 1.18], [-0.5, 1.2, -0.72, 0.8, -0.64, 0.3], [-0.6, -0.05, -0.82, -0.3, -0.72, -0.46], [-0.6, -0.62, -0.3, -0.58, -0.2, -0.36], [-0.1, 0.4]]);
    if (wear === 'wrap') fill(g, mix(wearC, -0.14), [[-0.1, 1.05], [-0.62, 0.9], [-0.5, 0.4, -0.66, 0.05, -0.6, -0.18], [-0.18, -0.08], [-0.12, 0.6]]);
    /* skull, face, jaw and neck in one path: nothing can open up between them */
    fill(g, skin, [[-0.27, -0.16], [-0.23, 0.1, -0.22, 0.28, -0.3, 0.4], [-0.46, 0.55, -0.5, 0.72, -0.47, 0.86], [-0.44, 1.08, -0.22, 1.2, 0.0, 1.2], [0.22, 1.2, 0.4, 1.08, 0.43, 0.9],
      [0.45, 0.82, 0.43, 0.76, 0.44, 0.72], [0.5, 0.66, 0.62 * nose, 0.62, 0.61 * nose, 0.54], [0.6 * nose, 0.47, 0.5, 0.46, 0.45, 0.47], [0.47, 0.4, 0.45, 0.36, 0.44, 0.34],
      [0.46, 0.24, 0.4, 0.18, 0.3, 0.18], [0.24, 0.17, 0.2, 0.16, 0.18, 0.12], [0.16, 0.04, 0.17, -0.06, 0.2, -0.16]]);
    atop(g, () => { fill(g, 'rgba(110,50,20,0.20)', [[-0.3, 0.36], [0.0, 0.14, 0.34, 0.2], [0.18, 0.1], [0.1, 0.06, -0.28, 0.2]]); }); /* shade under the jaw: jaw in front of the neck */
    ell(g, 'rgba(220,110,80,0.20)', 0.19, 0.53, 0.11, 0.08);
    /* hair */
    if (hair && wear !== 'veil') {
      fill(g, hair, [[0.42, 0.98], [0.36, 1.2, 0.14, 1.27, -0.04, 1.26], [-0.34, 1.25, -0.56, 1.04, -0.55, 0.78], [-0.55, 0.56, -0.52, 0.42, -0.4, 0.32], [-0.3, 0.26, -0.18, 0.34, -0.2, 0.46], [-0.24, 0.6, -0.2, 0.76, -0.04, 0.78], [0.04, 0.78, 0.04, 0.66, 0.02, 0.56], [0.1, 0.56], [0.14, 0.72, 0.1, 0.86, 0.18, 0.94], [0.26, 1.02, 0.36, 1.0, 0.42, 0.98]]);
      atop(g, () => { for (const [y, x] of [[1.12, -0.1], [0.98, -0.28], [0.8, -0.38]]) line(g, 'rgba(255,210,160,0.14)', 0.035, [[x - 0.12, y - 0.14], [x - 0.04, y + 0.04, x + 0.18, y + 0.05]]); });
    }
    if (female) fill(g, '#2a1a14', [[0.42, 0.96], [0.3, 1.18, -0.3, 1.22, -0.45, 0.9], [-0.52, 0.6, -0.4, 0.3, -0.26, 0.24], [-0.1, 0.5, -0.02, 0.86, 0.14, 0.94], [0.26, 1.02, 0.36, 1.0, 0.42, 0.96]]);
    /* ear */
    if (!female && wear !== 'wrap') { ell(g, mix(skin, -0.08), -0.08, 0.6, 0.085, 0.115, 0.15); line(g, dk, 0.025, [[-0.06, 0.66], [-0.14, 0.62, -0.08, 0.54]]); }
    /* beard with a moustache; the mouth sits above it */
    if (beard) {
      const pt = beard.style === 'point';
      fill(g, beard.c, pt ? [[-0.02, 0.6], [-0.04, 0.34, 0.08, 0.16, 0.26, 0.1], [0.36, 0.06, 0.46, -0.06, 0.52, -0.14], [0.54, 0.0, 0.58, 0.14, 0.5, 0.3], [0.47, 0.35], [0.36, 0.33], [0.26, 0.4], [0.16, 0.46, 0.08, 0.5, 0.06, 0.6]]
        : [[-0.02, 0.62], [-0.06, 0.34, 0.06, 0.13, 0.26, 0.1], [0.44, 0.06, 0.54, 0.18, 0.5, 0.3], [0.47, 0.35], [0.36, 0.32], [0.26, 0.4], [0.16, 0.46, 0.08, 0.5, 0.06, 0.62]]);
      atop(g, () => { for (const x of [0.14, 0.26, 0.38]) line(g, 'rgba(0,0,0,0.16)', 0.022, [[x - 0.06, 0.34], [x - 0.02, 0.24, x + 0.04, 0.17]]); });
    }
    if (beard && (wear === 'turban' || wear === 'wrap')) fill(g, beard.c, wear === 'turban' ? [[-0.03, 0.56], [-0.01, 0.82, 0.01, 1.08], [0.05, 1.08], [0.05, 0.8, 0.1, 0.52]] : [[-0.02, 0.56], [-0.01, 0.74, 0.01, 0.9], [0.05, 0.9], [0.05, 0.7, 0.1, 0.52]]); /* the sideburn runs up under the headwear: the beard never starts with a cut end on the cheek */
    const mx = 0.39, my = 0.385;
    if (mouth === 'open') { ell(g, '#4a1a12', mx, my - 0.005, 0.065, 0.045, -0.15); ell(g, '#a5483a', mx - 0.005, my - 0.025, 0.035, 0.016, -0.15); }
    else if (mouth === 'smile') line(g, '#5a2016', 0.028, [[0.28, 0.42], [0.34, 0.34, 0.46, 0.39]]);
    else if (eye === 'grief' || eye === 'shock') line(g, '#5a2016', 0.028, [[0.31, 0.355], [0.37, 0.41, 0.45, 0.385]]);
    else line(g, '#5a2016', 0.028, [[0.31, 0.39], [0.45, 0.395]]);
    if (beard) fill(g, mix(beard.c, -0.12), [[0.24, 0.42], [0.32, 0.5, 0.48, 0.5, 0.52, 0.43], [0.46, 0.41, 0.42, 0.45, 0.24, 0.42]]);
    /* eye and brow */
    const ex = 0.25, ey = 0.74;
    if (eye === 'closed' || eye === 'tender') { line(g, '#2a1a10', 0.032, eye === 'tender' ? [[ex - 0.085, ey + 0.01], [ex, ey - 0.075, ex + 0.085, ey + 0.01]] : [[ex - 0.085, ey - 0.01], [ex, ey - 0.035, ex + 0.085, ey - 0.01]]); }
    else {
      const wide = eye === 'shock';
      ell(g, '#fbf7ee', ex, ey, 0.09, wide ? 0.108 : 0.092);
      const px = eye === 'back' ? -0.03 : 0.035, py = eye === 'grief' ? -0.028 : eye === 'sly' ? -0.01 : 0;
      ell(g, '#1c100a', ex + px, ey + py, wide ? 0.033 : 0.044, wide ? 0.037 : 0.05); ell(g, '#fbf7ee', ex + px + 0.014, ey + py + 0.018, 0.012, 0.012);
      if (!wide) { const lo = eye === 'sly' ? 0.02 : eye === 'grief' ? 0.035 : 0.055; g.save(); g.beginPath(); g.ellipse(ex, ey, 0.093, 0.095, 0, 0, TAU); g.clip(); fill(g, skin, [[ex - 0.12, ey + 0.13], [ex + 0.12, ey + 0.13], [ex + 0.12, ey + lo], [ex - 0.12, ey + (eye === 'grief' ? 0.01 : lo)]]); g.restore();
        line(g, '#4a2616', 0.022, [[ex - 0.09, ey + (eye === 'grief' ? 0.01 : lo)], [ex + 0.09, ey + lo]]); }
      if (female) line(g, '#2a1a10', 0.022, [[ex + 0.07, ey + 0.055], [ex + 0.13, ey + 0.085]]);
    }
    const bc = female ? '#3a2218' : mix(beard ? beard.c : (hair || '#4a3020'), -0.15), bw = female ? 0.028 : 0.05;
    const brow = { calm: [[0.13, 0.89], [0.26, 0.93, 0.39, 0.89]], back: [[0.13, 0.91], [0.26, 0.96, 0.39, 0.89]], closed: [[0.13, 0.87], [0.26, 0.91, 0.39, 0.87]], tender: [[0.13, 0.9], [0.26, 0.95, 0.39, 0.89]],
      sly: [[0.12, 0.93], [0.26, 0.9, 0.4, 0.83]], shock: [[0.13, 0.95], [0.26, 1.04, 0.39, 0.97]], grief: [[0.13, 0.85], [0.26, 0.88, 0.38, 0.95]] }[eye];
    line(g, bc, bw, brow);
    /* headwear */
    if (wear === 'crown') { const top = hair ? 0.04 : 0;
      fill(g, '#d6a640', [[-0.4, 1.04], [-0.46, 1.42], [-0.29, 1.28], [-0.2, 1.52], [-0.04, 1.3], [0.08, 1.55], [0.2, 1.3], [0.34, 1.48], [0.36, 1.27], [0.48, 1.38], [0.42, 1.04], [0.0, 1.14 + top, -0.4, 1.04]]);
      fill(g, '#e9c465', [[-0.4, 1.04], [0.0, 1.14 + top, 0.42, 1.04], [0.43, 1.13], [0.0, 1.24 + top, -0.41, 1.13]]);
      for (const [x, y] of [[-0.24, 1.17], [0.02, 1.2], [0.27, 1.17]]) ell(g, '#9a1c2c', x, y, 0.052, 0.058); }
    if (wear === 'turban') {
      fill(g, wearC, [[-0.52, 0.74], [-0.66, 1.2, -0.36, 1.55, 0.02, 1.54], [0.38, 1.54, 0.6, 1.26, 0.48, 0.98], [0.2, 1.06, -0.2, 1.04, -0.26, 0.74], [-0.34, 0.66, -0.46, 0.66, -0.52, 0.74]]);
      for (const k of [0, 1, 2]) line(g, mix(wearC, -0.18), 0.03, [[-0.5 + k * 0.1, 0.92 + k * 0.17], [-0.1 + k * 0.04, 1.22 + k * 0.13, 0.42 - k * 0.07, 1.14 + k * 0.14]]);
      ell(g, '#d6a640', 0.33, 1.17, 0.1, 0.11); ell(g, '#8a1c2a', 0.33, 1.17, 0.058, 0.065); }
    if (wear === 'wrap') {
      fill(g, wearC, [[0.45, 0.93], [0.44, 1.2, 0.2, 1.32, -0.02, 1.31], [-0.44, 1.3, -0.64, 1.0, -0.6, 0.72], [-0.54, 0.34], [-0.5, 0.2, -0.3, 0.16, -0.14, 0.24], [-0.02, 0.4, -0.08, 0.62, 0.0, 0.8], [0.08, 0.98, 0.26, 1.0, 0.45, 0.93]]);
      line(g, mix(wearC, -0.3), 0.07, [[0.4, 1.04], [0.0, 1.12, -0.57, 0.86]]); }
    if (wear === 'veil') {
      fill(g, wearC, [[0.47, 0.94], [0.46, 1.22, 0.2, 1.34, -0.02, 1.33], [-0.46, 1.32, -0.68, 1.0, -0.64, 0.62], [-0.62, 0.3, -0.62, 0.06, -0.72, -0.18], [-0.62, -0.32, -0.46, -0.28, -0.36, -0.14], [-0.2, 0.06, -0.04, 0.24, -0.06, 0.56], [-0.08, 0.84, 0.08, 0.98, 0.47, 0.94]]);
      line(g, '#d6a640', 0.045, [[0.44, 0.99], [0.04, 1.04, -0.06, 0.6], [-0.06, 0.2, -0.4, -0.16]]);
      for (const [x, y, c] of [[0.3, 1.2, '#c0394f'], [0.04, 1.27, '#f3d27a'], [-0.24, 1.23, '#c0394f']]) { for (let k = 0; k < 5; k++) ell(g, c, x + Math.cos(k * 1.257) * 0.055, y + Math.sin(k * 1.257) * 0.055, 0.052, 0.052); ell(g, '#8a5a20', x, y, 0.035, 0.035); } }
    if (wear === 'helmet') {
      fill(g, o.plume || '#b0303a', [[-0.34, 1.18], [-0.62, 1.5, -0.14, 1.78, 0.34, 1.54], [0.16, 1.52, 0.18, 1.34, 0.22, 1.2]]); /* plume first: the dome covers its root */
      fill(g, '#a98a46', [[-0.54, 0.84], [-0.54, 1.22, -0.26, 1.42, 0.0, 1.42], [0.3, 1.42, 0.5, 1.22, 0.49, 0.96], [0.0, 1.06, -0.54, 0.84]]);
      fill(g, '#7a5c2a', [[-0.58, 0.8], [0.0, 1.06, 0.52, 0.96], [0.53, 1.06], [0.0, 1.18, -0.58, 0.93]]);
      fill(g, '#8f7034', [[-0.5, 0.86], [-0.22, 0.92], [-0.2, 0.46], [-0.32, 0.36, -0.46, 0.44]]); /* cheek / neck guard */ }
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
    atop(g, () => { line(g, 'rgba(255,230,200,0.05)', 0.07, [[0.02, -0.08], [e[0] * 0.9 + 0.03, e[1] * 0.9]]); });
    if (pose.over) pose.over(g);
  }

  // ---------- people ----------
  const N = 2.8, SH = [-0.04, N - 0.3], WAIST = 1.75;
  const POSES = {
    rest: { e: [-0.1, -0.66], w: [0.06, -1.22], hand: 'rest', ha: -1.35 },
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
    plate: { e: [0.18, -0.74], w: [0.72, -1.0], hand: 'flat', ha: 0.05 },
  };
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
      fill(g, o.robe, [[-0.44 * (o.wide || 1), 1.88], [0.42 * (o.wide || 1), 1.88], [0.44, 1.2, hw, hem], [0.0, hem - 0.09, -hw - 0.04, hem + 0.02], [-0.46, 1.2, -0.44 * (o.wide || 1), 1.88]]);
      atop(g, () => { line(g, 'rgba(0,0,0,0.13)', 0.06, [[-0.1, 1.6], [-0.2, 0.9, -0.24, hem]]); line(g, 'rgba(0,0,0,0.13)', 0.06, [[0.18, 1.5], [0.22, 1.0, 0.26, hem]]);
        if (o.trim) line(g, o.trim, 0.13, [[-hw - 0.1, hem + 0.09], [0.0, hem - 0.02, hw + 0.1, hem + 0.07]]);
        if (o.patch) { fill(g, mix(o.robe, 0.18), [[-0.3, 1.0], [0.02, 0.98], [0.04, 0.66], [-0.28, 0.68]]); for (const y of [0.72, 0.84, 0.95]) line(g, mix(o.robe, -0.3), 0.03, [[-0.33, y], [-0.24, y]]); } });
    }, { rim, z });
    P.add(lower);
    const upper = new THREE.Group(); upper.position.set(0, Y(WAIST), 0); P.add(upper);
    const inU = c => { c.position.y -= Y(WAIST); upper.add(c); return c; };
    const wd = o.wide || 1;
    const torsoPath = [[-0.22, N + 0.06], [-0.48, N - 0.02, -0.56 * wd, N - 0.34, -0.5 * wd, N - 0.66], [-0.42 * wd, 2.0, -0.45 * wd, 1.6], [0.43 * wd, 1.6], [0.42 * wd, 2.0, 0.47 * wd, N - 0.44], [0.46, N - 0.06, 0.18, N + 0.02], [0.0, N - 0.1, -0.22, N + 0.06]];
    if (o.cloak) inU(cardU([-1.3, 0.8, 0.3, 3.0], [0, WAIST], g => { fill(g, o.cloak, [[0.0, N], [-0.5, N + 0.05, -0.7, N - 0.3], [-0.9, 1.9, -1.15, 1.05], [-0.8, 1.16, -0.55, 0.95], [-0.3, 1.1], [-0.1, 2.0]]); atop(g, () => line(g, 'rgba(0,0,0,0.18)', 0.07, [[-0.5, 2.5], [-0.66, 1.8, -0.78, 1.2]])); }, { rim, z: z - 0.003 }));
    inU(cardU([-0.8, 1.55, 0.8, 3.0], [0, WAIST], g => {
      fill(g, o.robe, torsoPath);
      atop(g, () => { ell(g, 'rgba(255,230,200,0.10)', 0.16, 2.25, 0.2, 0.45);
        if (o.armor) { for (const y of [2.1, 2.3, 2.5]) line(g, 'rgba(0,0,0,0.22)', 0.05, [[-0.6, y + 0.04], [0.0, y - 0.04, 0.6, y + 0.04]]); }
        fill(g, o.belt || mix(o.robe, -0.3), [[-0.6, 1.95], [0.0, 1.87, 0.6, 1.93], [0.6, 1.74], [0.0, 1.68, -0.6, 1.76]]);
        if (o.belt) ell(g, mix(o.belt, -0.2), 0.3, 1.82, 0.1, 0.1); });
    }, { rim, z: z + 0.0012, noRim: [[-0.2, 1.6, 0.34], [0.15, 1.6, 0.34], [0.4, 1.6, 0.14], [-0.4, 1.6, 0.14]] }));
    /* head (+ neck) variants, hinged at the base of the neck */
    const head = new THREE.Group(); head.position.set(0, Y(N) - Y(WAIST), 0); upper.add(head);
    const heads = [], hmap = {};
    for (const ex of o.eyes) { const c = cardU([-0.95, N - 0.65, 0.75, N + 1.85], [0, N], g => { g.translate(0, N); drawHead(g, o, ex); }, { rim, z: z + 0.004 }); c.position.set(0, 0, 0); c.visible = !heads.length; head.add(c); heads.push(c); hmap[ex] = c; }
    /* collar / mantle in FRONT of the neck base */
    inU(cardU([-0.7, N - 0.45, 0.7, N + 0.2], [0, WAIST], g => {
      fill(g, o.robe, [[-0.47, N - 0.16], [-0.42, N + 0.04, -0.25, N + 0.09], [-0.02, N - 0.08, 0.21, N + 0.04], [0.38, N + 0.0, 0.44, N - 0.14], [0.06, N - 0.38, -0.47, N - 0.16]]);
      line(g, o.collar || o.trim || mix(o.robe, -0.3), 0.075, [[-0.3, N + 0.06], [-0.02, N - 0.11, 0.24, N + 0.02]]);
    }, { rim: 0, z: z + 0.0065 }));
    const arm = new THREE.Group(), far = new THREE.Group();
    const ap = [SH[0], SH[1]]; arm.position.set(X(ap[0]), Y(ap[1] - WAIST), 0); far.position.set(X(ap[0] + 0.12), Y(ap[1] - WAIST + 0.03), 0); upper.add(far, arm);
    const cache = { near: {}, far: {} };
    const armCard = (side, name) => { if (!cache[side][name]) { const pose = typeof name === 'string' && o.poses && o.poses[name] ? o.poses[name] : POSES[name]; const nearSide = side === 'near';
      const oo = nearSide ? { ...o, sleeve: o.sleeve || mix(o.robe, -0.1), shoulderC: o.robe } : { ...o, sleeve: mix(o.sleeve || o.robe, -0.28), skin: mix(o.skin || '#c98a5c', -0.16), ring: false, cuff: o.cuff ? mix(o.cuff, -0.25) : null };
      const c = cardU([-1.4, -2.4, 2.4, 2.4], [0, 0], g => drawArm(g, oo, pose), { rim, z: nearSide ? z + 0.011 : z - 0.0045, noRim: nearSide && !pose.rimAll ? [[0, 0.02, UP + 0.07]] : [] });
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
    P.userData.handWorld = (name, side = 'near') => { const p = (o.poses && o.poses[name]) || POSES[name], g = side === 'near' ? arm : far; g.updateWorldMatrix(true, false); return g.localToWorld(new THREE.Vector3(X(p.w[0] + Math.cos(p.ha) * 0.22), Y(p.w[1] + Math.sin(p.ha) * 0.22), 0)); };
    P.userData.pose(o.near[0], (o.far || [])[0]);
    return P;
  }
  const setHead = (P, ex) => { const u = P.userData, c = u.hmap[ex] || u.heads[0]; for (const h of u.heads) h.visible = h === c; };

  // ---------- the lamb (units of its own height L, origin between the hooves, faces right) ----------
  const WOOL = '#f7f0e1', WOOL_S = '#e7dac2', FACE = '#e6c29c', HOOF = '#5a3b28';
  function puff(g, c, cx, cy, rx, ry, n, r) { ell(g, c, cx, cy, rx, ry); for (let i = 0; i < n; i++) { const a = i / n * TAU; ell(g, c, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, r); } }
  /* The lamb is drawn in LAYERS, in order: far legs, tail and body, near legs, a woolly thigh / shoulder OVER the top of each near leg, neck, head, a wool ruff over the back of the head, ear.
     Every leg starts well inside the wool (at least a third of it is hidden), so it visibly comes out of the body. lambLayers() returns the layers so the joint check (lambJoints) measures what is drawn. */
  function lambHeadBase(g, mood) {
    fill(g, mix(FACE, -0.18), [[-0.02, 0.1], [0.08, 0.36, 0.22, 0.3], [0.15, 0.15, 0.06, 0.07]]); /* far ear, its root under the head */
    fill(g, FACE, [[-0.2, 0.02], [-0.2, 0.22, 0.0, 0.23], [0.16, 0.23, 0.2, 0.08], [0.24, 0.02, 0.32, -0.01], [0.38, -0.05, 0.35, -0.13], [0.32, -0.22, 0.14, -0.23], [-0.14, -0.24, -0.2, 0.02]]);
    ell(g, 'rgba(226,120,100,0.30)', 0.08, -0.09, 0.075, 0.05);
    if (mood === 'sleep' || mood === 'happy') line(g, '#3a2418', 0.028, mood === 'sleep' ? [[0.02, 0.02], [0.08, -0.035, 0.15, 0.02]] : [[0.02, 0.0], [0.08, 0.07, 0.15, 0.0]]);
    else { if (mood === 'shock') ell(g, '#fbf7ee', 0.085, 0.02, 0.078, 0.088); ell(g, '#2a1810', 0.09, 0.02, mood === 'shock' ? 0.042 : 0.055, mood === 'shock' ? 0.05 : 0.068); ell(g, '#fdf9f0', 0.108, 0.045, 0.02, 0.022);
      if (mood === 'shock') line(g, '#7a5236', 0.025, [[0.0, 0.12], [0.08, 0.18, 0.16, 0.16]]); }
    fill(g, '#9a5f4c', [[0.3, -0.03], [0.34, 0.0, 0.375, -0.045], [0.35, -0.085, 0.32, -0.075]]); /* nose */
    if (mood === 'shock') ell(g, '#5a2a20', 0.27, -0.14, 0.035, 0.04); else line(g, '#7a4434', 0.022, [[0.35, -0.085], [0.3, -0.155, 0.21, -0.125]]);
  }
  function lambEar(g) { fill(g, mix(FACE, -0.06), [[-0.1, 0.14], [-0.28, 0.18, -0.4, -0.01], [-0.42, -0.09, -0.32, -0.09], [-0.18, -0.07, -0.06, 0.07]]); fill(g, '#dd9f8c', [[-0.15, 0.08], [-0.27, 0.09, -0.35, -0.02], [-0.25, -0.04, -0.15, 0.03]]); }
  const headLayers = (x, y, mood, rot) => { const at = fn => g => { g.save(); g.translate(x, y); g.rotate(rot); fn(g); g.restore(); };
    return [{ id: 'head', draw: at(g => lambHeadBase(g, mood)) },
      { id: 'ruff', draw: at(g => { for (const [dx, dy, r] of [[-0.19, -0.02, 0.085], [-0.17, -0.13, 0.095], [-0.09, -0.21, 0.08], [-0.19, 0.08, 0.07]]) ell(g, WOOL, dx, dy, r, r); }) },
      { id: 'ear', draw: at(g => lambEar(g)) },
      { id: 'tuft', draw: at(g => puff(g, WOOL, -0.07, 0.19, 0.11, 0.055, 9, 0.065)) }]; };
  /* one leg: thick where it leaves the body, a knee (or hock) and a small hoof. pts = [root, joint, ankle]; the hoof sits under the ankle */
  function leg(g, pts, c, hoofTilt = 0) { const [a, b, d] = pts;
    for (let i = 0; i <= 60; i++) { const u = i / 60, p = u < 0.55 ? [a[0] + (b[0] - a[0]) * u / 0.55, a[1] + (b[1] - a[1]) * u / 0.55] : [b[0] + (d[0] - b[0]) * (u - 0.55) / 0.45, b[1] + (d[1] - b[1]) * (u - 0.55) / 0.45];
      const r = u < 0.55 ? 0.084 - 0.048 * u / 0.55 : 0.036 - 0.006 * (u - 0.55) / 0.45; ell(g, c, p[0], p[1], r, r); }
    g.save(); g.translate(d[0], d[1]); g.rotate(hoofTilt); fill(g, HOOF, [[-0.04, 0.02], [0.04, 0.02], [0.056, -0.05], [-0.05, -0.05]]); g.restore(); }
  const legL = (id, pts, c, tilt) => ({ id, root: pts[0], pts, draw: g => leg(g, pts, c, tilt) });
  const bumps = (id, list) => ({ id, draw: g => { for (const [x, y, rx, ry] of list) { puff(g, mix(WOOL_S, -0.07), x, y - 0.024, rx, ry, 9, 0.045); puff(g, WOOL, x, y, rx, ry, 9, 0.045); } } }); /* woolly thigh / shoulder with a soft lower edge */
  function lambLayers(kind) {
    const far = mix(FACE, -0.27), near = FACE;
    if (kind === 'sleep') return [ /* folded: the legs come out from under hip and chest and lie along the ground */
      legL('legFarFront', [[0.04, 0.3], [0.2, 0.13], [0.3, 0.13]], far, 1.4),
      { id: 'body', draw: g => { ell(g, WOOL, -0.52, 0.31, 0.1, 0.085); puff(g, WOOL, -0.1, 0.34, 0.34, 0.19, 15, 0.1); atop(g, () => ell(g, WOOL_S, -0.08, 0.16, 0.42, 0.11)); } },
      legL('legNearHind', [[-0.3, 0.32], [-0.14, 0.11], [-0.23, 0.1]], near, -1.45), legL('legNearFront', [[0.0, 0.32], [0.14, 0.1], [0.24, 0.095]], near, 1.5),
      bumps('wool', [[-0.3, 0.25, 0.12, 0.08], [0.0, 0.23, 0.1, 0.065]]), ...headLayers(0.33, 0.37, 'sleep', -0.25)];
    if (kind === 'held' || kind === 'heldSleepy' || kind === 'heldShock') return [ /* carried: the legs dangle from shoulder and hip, knees bent */
      legL('legFarHind', [[-0.19, 0.45], [-0.13, 0.22], [-0.16, 0.09]], far, -0.1), legL('legFarFront', [[0.14, 0.45], [0.31, 0.27], [0.33, 0.11]], far, 0.35),
      { id: 'body', draw: g => { ell(g, WOOL, -0.47, 0.47, 0.1, 0.09); puff(g, WOOL, -0.08, 0.46, 0.31, 0.19, 14, 0.1); atop(g, () => ell(g, WOOL_S, -0.1, 0.28, 0.4, 0.1)); } },
      legL('legNearHind', [[-0.29, 0.39], [-0.39, 0.21], [-0.4, 0.06]], near, -0.25), legL('legNearFront', [[0.02, 0.39], [0.19, 0.22], [0.17, 0.05]], near, 0.15),
      bumps('wool', [[-0.28, 0.37, 0.11, 0.095], [0.04, 0.36, 0.1, 0.095]]), ...headLayers(0.27, 0.69, kind === 'heldSleepy' ? 'happy' : kind === 'heldShock' ? 'shock' : 'calm', 0.05)];
    const eat = kind === 'eat' || kind === 'eat2';
    return [
      legL('legFarHind', [[-0.23, 0.46], [-0.31, 0.22], [-0.25, 0.085]], far), legL('legFarFront', [[0.09, 0.46], [0.15, 0.22], [0.12, 0.085]], far),
      { id: 'body', draw: g => { ell(g, WOOL, -0.55, 0.53, 0.11, 0.085, -0.5); puff(g, WOOL, -0.13, 0.47, 0.31, 0.17, 14, 0.1); atop(g, () => ell(g, WOOL_S, -0.13, 0.3, 0.4, 0.085)); } },
      legL('legNearHind', [[-0.31, 0.4], [-0.42, 0.2], [-0.35, 0.05]], near), legL('legNearFront', [[0.0, 0.4], [0.07, 0.2], [0.025, 0.05]], near),
      bumps('wool', [[-0.32, 0.385, 0.12, 0.095], [0.01, 0.385, 0.11, 0.095]]),
      { id: 'neck', draw: g => puff(g, WOOL, eat ? 0.2 : 0.13, eat ? 0.45 : 0.56, 0.085, 0.09, 8, 0.07) },
      ...(eat ? headLayers(0.4, kind === 'eat' ? 0.33 : 0.38, 'calm', kind === 'eat' ? -0.5 : -0.3) : headLayers(0.27, 0.72, kind === 'shock' ? 'shock' : 'calm', kind === 'shock' ? 0.15 : 0))];
  }
  function drawLamb(g, kind) { for (const l of lambLayers(kind)) l.draw(g); }

  /* JOINT CHECK (2D): how much of a child part is hidden under parts drawn after it. layers: [{ id, draw(g) }] in draw order, box = [x0,y0,x1,y1].
     A leg pasted on top of the wool scores 0; a leg that comes out of the body scores at least a third. */
  function coveredFraction(layers, childId, parentIds, box, res = 400) { const [x0, y0, x1, y1] = box, k = res / (y1 - y0), w = Math.ceil((x1 - x0) * k);
    const mask = l => { const c = document.createElement('canvas'); c.width = w; c.height = res; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, -k, -x0 * k, y1 * k); l.draw(g); return g.getImageData(0, 0, w, res).data; };
    const at = layers.findIndex(l => l.id === childId), child = mask(layers[at]), over = layers.slice(at + 1).filter(l => parentIds.includes(l.id)).map(mask); let n = 0, hid = 0;
    for (let i = 3; i < child.length; i += 4) if (child[i] > 128) { n++; if (over.some(m => m[i] > 128)) hid++; } return n ? hid / n : 0; }
  const lambJoints = kind => { const L = lambLayers(kind), box = [-0.8, -0.15, 0.8, 1.15]; return L.filter(l => l.id.startsWith('leg')).map(l => ({ id: `lamb ${kind}: ${l.id} comes out of the body`, hidden: coveredFraction(L, l.id, ['body', 'wool'], box), min: 0.33 })); };

  /* a lamb card of height L; pivot between the hooves. flip = faces left */
  function lamb(L, kind, { flip = false, z = 0, rim = 0.0032 } = {}) {
    return card(flip ? [-0.82 * L, -0.08 * L, 0.66 * L, 1.1 * L] : [-0.66 * L, -0.08 * L, 0.82 * L, 1.1 * L], [0, 0], g => { g.scale(flip ? -L : L, L); drawLamb(g, kind); }, { rim, z });
  }

  return { card, person, setHead, lamb, drawHead, drawHand, drawArm, drawLamb, lambLayers, lambJoints, coveredFraction, fill, ell, line, path, atop, mix, puff, POSES, N };
}
