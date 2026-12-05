/**
 * Reusable animation layer library.
 * Each layer = { count, dir, init, step, pre, draw }.
 * Presets (src/data/animationPresets.js) only COMPOSE layers + palette + ambient glow,
 * so a new event theme never needs a new rendering engine.
 * This module is DOM-free (draw functions only touch the ctx they are given) so it can be unit tested in Node.
 */

const TAU = Math.PI * 2;
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const NOOP = () => {};

function disc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function glow(ctx, x, y, r, color, a) {
  ctx.fillStyle = color;
  ctx.globalAlpha = a * 0.14;
  disc(ctx, x, y, r * 2.3);
  ctx.globalAlpha = a * 0.24;
  disc(ctx, x, y, r * 1.5);
}

function star4(ctx, r, color, a) {
  ctx.globalAlpha = a;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.7);
  ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r * 1.7, 0);
  ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r * 1.7);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 1.7, 0);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r * 1.7);
  ctx.fill();
}

function swagY(x, w) {
  const S = Math.max(110, w / 9);
  return 5 + Math.sin(Math.PI * ((x % S) / S)) * 16;
}

function drawWire(ctx, w, a) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(148,163,184,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  for (let x = 6; x <= w + 6; x += 6) ctx.lineTo(x, swagY(x, w));
  ctx.stroke();
  ctx.restore();
}

function fanous(ctx, r, color, a, fl) {
  glow(ctx, 0, 0, r, color, a * fl);
  ctx.globalAlpha = a * 0.5;
  ctx.fillStyle = 'rgba(255,248,220,0.35)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, -r * 0.4);
  ctx.quadraticCurveTo(0, -r * 1.5, r * 0.5, -r * 0.4);
  ctx.lineTo(r * 0.8, r * 0.5);
  ctx.lineTo(r * 0.4, r * 0.95);
  ctx.lineTo(-r * 0.4, r * 0.95);
  ctx.lineTo(-r * 0.8, r * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = a;
  ctx.stroke();
  ctx.globalAlpha = a * fl;
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.1, r * 0.18, r * 0.34, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = a;
  ctx.fillStyle = color;
  disc(ctx, 0, -r * 1.35, r * 0.1);
}

function flower(ctx, r, n, color, center, a, squash = 1) {
  ctx.globalAlpha = a;
  ctx.fillStyle = color;
  ctx.scale(1, squash);
  for (let k = 0; k < n; k++) {
    ctx.rotate(TAU / n);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.32, r * 0.55, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = center;
  disc(ctx, 0, 0, r * 0.22);
}

function mandala(ctx, r, palette, a, petals = 8) {
  ctx.globalAlpha = a;
  for (let k = 0; k < petals; k++) {
    ctx.save();
    ctx.rotate((TAU * k) / petals);
    ctx.fillStyle = palette[k % palette.length];
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.17, r * 0.34, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = palette[(k + 2) % palette.length];
    disc(ctx, 0, -r * 0.98, r * 0.06);
    ctx.restore();
  }
  ctx.strokeStyle = palette[0];
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = palette[1 % palette.length];
  disc(ctx, 0, 0, r * 0.1);
}

function defaultStep(p, e, L) {
  p.y += p.vy;
  p.x += Math.sin(e.tick * p.swayFreq + p.phase) * p.swayAmp + p.vx;
  p.rot += p.vRot;
  if (L.dir === 'up') {
    if (p.y < -34) {
      p.y = e.height + 26;
      p.x = rnd(0, e.width);
    }
  } else if (p.y > e.height + 34) {
    p.y = -26;
    p.x = rnd(0, e.width);
  }
  if (p.x > e.width + 26) p.x = -22;
  if (p.x < -26) p.x = e.width + 22;
}

export const LAYERS = {};
function def(name, spec) {
  LAYERS[name] = { dir: 'down', count: () => 20, init: NOOP, step: null, pre: null, draw: NOOP, ...spec };
}

// ---------------------------------------------------------------- shared motes / stars
def('stardust', {
  count: (w, c) => (c ? 16 : 28),
  init: (p, e) => { p.r = rnd(1.6, 4.4); p.vy = rnd(0.18, 0.54) * e.speed; },
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    star4(ctx, p.r, p.color, a * (0.55 + 0.45 * Math.sin(e.tick * 0.045 + p.phase)));
  },
});
LAYERS.four_point_stars = { ...LAYERS.stardust };

def('glow_stars', {
  count: (w, c) => (c ? 7 : 14),
  dir: 'up',
  init: (p, e) => { p.r = rnd(2.2, 4.6); p.vy = -rnd(0.06, 0.2) * e.speed; p.swayAmp = rnd(0.1, 0.3); },
  draw(ctx, p, a, e) {
    const tw = 0.5 + 0.5 * Math.sin(e.tick * 0.03 + p.phase);
    glow(ctx, p.x, p.y, p.r * 1.6, p.color, a * tw);
    ctx.translate(p.x, p.y);
    star4(ctx, p.r, p.color, a * (0.6 + 0.4 * tw));
  },
});

def('moon_motes', {
  count: (w, c) => (c ? 12 : 22),
  init: (p, e) => { p.r = rnd(1.2, 3); p.vy = -rnd(0.04, 0.16) * e.speed; p.alpha = rnd(0.25, 0.6); },
  dir: 'up',
  draw(ctx, p, a, e) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = a * (0.5 + 0.5 * Math.sin(e.tick * 0.03 + p.phase));
    disc(ctx, p.x, p.y, p.r);
  },
});

def('solemn_motes', {
  count: (w, c) => (c ? 8 : 14),
  init: (p, e) => { p.r = rnd(1, 2.6); p.vy = rnd(0.04, 0.12) * e.speed; p.alpha = rnd(0.18, 0.4); },
  draw(ctx, p, a, e) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(e.tick * 0.02 + p.phase));
    disc(ctx, p.x, p.y, p.r);
  },
});

def('rising_embers', {
  dir: 'up',
  count: (w, c) => (c ? 14 : 26),
  init: (p, e) => { p.r = rnd(1.1, 2.6); p.vy = -rnd(0.22, 0.64) * e.speed; p.alpha = rnd(0.25, 0.65); },
  draw(ctx, p, a) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = a * 0.3;
    disc(ctx, p.x, p.y, p.r * 2.2);
    ctx.globalAlpha = a;
    disc(ctx, p.x, p.y, p.r * 0.8);
  },
});

def('bokeh_lights', {
  dir: 'up',
  count: (w, c) => (c ? 8 : 15),
  init: (p, e) => { p.r = rnd(3, 8); p.vy = -rnd(0.12, 0.38) * e.speed; p.alpha = rnd(0.18, 0.4); },
  draw(ctx, p, a, e) {
    const pulse = 0.65 + 0.35 * Math.sin(e.tick * 0.03 + p.phase);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = a * 0.3 * pulse;
    disc(ctx, p.x, p.y, p.r * 1.6);
    ctx.globalAlpha = a * 0.5 * pulse;
    disc(ctx, p.x, p.y, p.r * 0.7);
  },
});

def('cyber_sparks', {
  dir: 'up',
  count: (w, c) => (c ? 14 : 26),
  init: (p, e) => { p.r = rnd(2, 4.5); p.vy = -rnd(0.2, 0.58) * e.speed; },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.PI / 4);
    ctx.globalAlpha = a;
    ctx.strokeStyle = p.color;
    ctx.strokeRect(-p.r, -p.r, p.r * 2, p.r * 2);
  },
});

// ---------------------------------------------------------------- Christmas
def('snowflakes', {
  count: (w, c) => (c ? 24 : 46),
  init: (p, e) => {
    p.r = rnd(1.2, 3.7);
    p.vy = rnd(0.38, 1.03) * e.speed;
    p.vx = rnd(-0.1, 0.1) * e.speed;
    p.alpha = rnd(0.32, 0.77);
    p.crystal = Math.random() > 0.76 && p.r > 2.2;
  },
  draw(ctx, p, a) {
    ctx.globalAlpha = a;
    if (!p.crystal) {
      ctx.fillStyle = p.color;
      disc(ctx, p.x, p.y, p.r);
      return;
    }
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 0.85;
    for (let i = 0; i < 3; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(-p.r * 1.4, 0);
      ctx.lineTo(p.r * 1.4, 0);
      ctx.stroke();
    }
  },
});

def('fairy_lights', {
  count: (w) => Math.max(6, Math.round(w / 38)),
  min: 6,
  init(p, e) {
    const frac = (p.index + 0.5) / p.total;
    p.x = frac * e.width;
    p.y = swagY(p.x, e.width) + 4;
    p.r = rnd(2.6, 3.6);
  },
  step: NOOP,
  pre: (ctx, e) => drawWire(ctx, e.width, 0.35 * e.alphaMult),
  draw(ctx, p, a, e) {
    const tw = 0.55 + 0.45 * Math.sin(e.tick * 0.05 + p.phase * 2);
    glow(ctx, p.x, p.y, p.r * 1.5, p.color, a * tw);
    ctx.globalAlpha = Math.min(1, a + 0.2);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r * 0.75, p.r, 0, 0, TAU);
    ctx.fill();
  },
});

// ---------------------------------------------------------------- Lanterns & lamps
def('vesak_lanterns', {
  dir: 'up',
  count: (w, c) => (c ? 7 : 13),
  init: (p, e) => { p.r = rnd(7, 11.5); p.vy = -rnd(0.16, 0.38) * e.speed; p.alpha = rnd(0.45, 0.78); p.swayAmp = rnd(0.2, 0.45); },
  draw(ctx, p, a, e) {
    const fl = 0.8 + 0.2 * Math.sin(e.tick * 0.12 + p.phase);
    ctx.translate(p.x, p.y);
    glow(ctx, 0, 0, p.r, p.color, a * fl);
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = 'rgba(255,248,225,0.25)';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (TAU * k) / 8 - Math.PI / 2;
      const rr = k % 2 === 0 ? p.r : p.r * 0.62;
      ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = a * fl;
    ctx.fillStyle = '#fef3c7';
    disc(ctx, 0, 0, p.r * 0.22);
    ctx.globalAlpha = a * 0.55;
    ctx.strokeStyle = p.color;
    ctx.beginPath();
    for (const dx of [-0.3, 0, 0.3]) {
      ctx.moveTo(dx * p.r, p.r * 0.75);
      ctx.lineTo(dx * p.r, p.r * (1.5 + Math.abs(dx)));
    }
    ctx.stroke();
  },
});

def('poson_lanterns', {
  dir: 'up',
  count: (w, c) => (c ? 6 : 11),
  init: (p, e) => { p.r = rnd(8, 12); p.vy = -rnd(0.1, 0.26) * e.speed; p.alpha = rnd(0.4, 0.7); },
  draw(ctx, p, a, e) {
    const fl = 0.85 + 0.15 * Math.sin(e.tick * 0.09 + p.phase);
    ctx.translate(p.x, p.y);
    glow(ctx, 0, 0, p.r, p.color, a * fl);
    ctx.globalAlpha = a * 0.8;
    ctx.fillStyle = 'rgba(253,230,138,0.3)';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 0.85, p.r, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = a * 0.5;
    for (const k of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 0.85 * Math.abs(k) + 0.1, p.r, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = p.color;
    ctx.globalAlpha = a;
    ctx.fillRect(-p.r * 0.3, -p.r - 2, p.r * 0.6, 3);
    ctx.fillRect(-p.r * 0.3, p.r - 1, p.r * 0.6, 3);
  },
});

def('crescent_lanterns', {
  dir: 'up',
  count: (w, c) => (c ? 6 : 11),
  init: (p, e) => { p.r = rnd(8, 12); p.vy = -rnd(0.12, 0.3) * e.speed; p.alpha = rnd(0.45, 0.75); },
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    fanous(ctx, p.r, p.color, a, 0.8 + 0.2 * Math.sin(e.tick * 0.1 + p.phase));
  },
});

def('hanging_lanterns', {
  count: (w) => Math.max(3, Math.min(12, Math.round(w / 130))),
  min: 3,
  init(p, e) {
    p.x = ((p.index + 0.5) / p.total) * e.width;
    p.len = 38 + ((p.index * 37) % 90);
    p.r = rnd(9, 13);
    p.alpha = rnd(0.55, 0.85);
  },
  step: NOOP,
  draw(ctx, p, a, e) {
    const ang = Math.sin(e.tick * 0.014 + p.phase) * 0.09;
    ctx.translate(p.x, 0);
    ctx.rotate(ang);
    ctx.globalAlpha = a * 0.6;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, p.len);
    ctx.stroke();
    ctx.translate(0, p.len + p.r * 1.3);
    fanous(ctx, p.r, p.color, a, 0.8 + 0.2 * Math.sin(e.tick * 0.09 + p.phase));
  },
});

def('hanging_ornaments', {
  count: (w) => Math.max(4, Math.min(14, Math.round(w / 110))),
  min: 4,
  init(p, e) {
    p.x = ((p.index + 0.5) / p.total) * e.width;
    p.len = 22 + ((p.index * 53) % 70);
    p.r = rnd(6, 9);
    p.alpha = rnd(0.55, 0.85);
  },
  step: NOOP,
  draw(ctx, p, a, e) {
    ctx.translate(p.x, 0);
    ctx.rotate(Math.sin(e.tick * 0.012 + p.phase) * 0.07);
    ctx.strokeStyle = p.color;
    ctx.fillStyle = p.color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = a * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, p.len);
    ctx.stroke();
    ctx.translate(0, p.len);
    for (let k = 0; k < 3; k++) {
      const rr = p.r * (1 - k * 0.22);
      ctx.globalAlpha = a * (0.9 - k * 0.15);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rr * 0.6, rr);
      ctx.lineTo(0, rr * 2);
      ctx.lineTo(-rr * 0.6, rr);
      ctx.closePath();
      ctx.fill();
      ctx.translate(0, rr * 2 + 1);
    }
    ctx.globalAlpha = a * 0.7;
    ctx.beginPath();
    for (const dx of [-3, 0, 3]) {
      ctx.moveTo(dx, 0);
      ctx.lineTo(dx, 9);
    }
    ctx.stroke();
  },
});

def('diya_lamps', {
  dir: 'up',
  count: (w, c) => (c ? 7 : 13),
  init: (p, e) => { p.r = rnd(5, 8.5); p.vy = -rnd(0.1, 0.3) * e.speed; p.alpha = rnd(0.5, 0.82); },
  draw(ctx, p, a, e) {
    const fl = 0.8 + 0.2 * Math.sin(e.tick * 0.14 + p.phase);
    ctx.translate(p.x, p.y);
    glow(ctx, 0, -p.r * 0.5, p.r, '#fde68a', a * fl);
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(0, p.r * 0.22, p.r * 0.95, p.r * 0.4, 0, 0, Math.PI);
    ctx.fill();
    ctx.globalAlpha = a * fl;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.r * 0.95);
    ctx.quadraticCurveTo(p.r * 0.4, -p.r * 0.2, 0, p.r * 0.05);
    ctx.quadraticCurveTo(-p.r * 0.4, -p.r * 0.2, 0, -p.r * 0.95);
    ctx.fill();
  },
});

def('light_rays', {
  count: () => 0,
  min: 0,
  pre(ctx, e) {
    const { width: w, height: h, tick, palette } = e;
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const ax = w * (0.18 + i * 0.13);
      const ang = -0.28 + i * 0.1 + Math.sin(tick * 0.004 + i) * 0.03;
      const pulse = 0.5 + 0.5 * Math.sin(tick * 0.01 + i * 1.3);
      const bx = ax + Math.tan(ang) * h;
      const sp = h * 0.11;
      const g = ctx.createLinearGradient(ax, 0, bx, h);
      g.addColorStop(0, palette[0]);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = (0.04 + 0.04 * pulse) * e.alphaMult;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ax - 12, -6);
      ctx.lineTo(ax + 12, -6);
      ctx.lineTo(bx + sp, h);
      ctx.lineTo(bx - sp, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  },
});

// ---------------------------------------------------------------- Petals, flowers, leaves
def('petals', {
  count: (w, c) => (c ? 14 : 26),
  init: (p, e) => { p.r = rnd(3, 6.4); p.vy = rnd(0.24, 0.66) * e.speed; p.alpha = rnd(0.3, 0.66); },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * 0.52, 0, 0, TAU);
    ctx.fill();
  },
});

def('lotus_petals', {
  count: (w, c) => (c ? 8 : 15),
  init: (p, e) => { p.r = rnd(5, 9); p.vy = rnd(0.2, 0.46) * e.speed; p.alpha = rnd(0.32, 0.62); p.vRot *= 0.6; },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.quadraticCurveTo(p.r * 0.75, -p.r * 0.1, 0, p.r * 0.7);
    ctx.quadraticCurveTo(-p.r * 0.75, -p.r * 0.1, 0, -p.r);
    ctx.fill();
  },
});

def('flowers', {
  count: (w, c) => (c ? 8 : 15),
  init: (p, e) => { p.r = rnd(6, 11); p.petals = pick([5, 6]); p.vy = rnd(0.2, 0.5) * e.speed; p.alpha = rnd(0.4, 0.75); },
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    flower(ctx, p.r, p.petals, p.color, '#fde68a', a, 0.55 + 0.45 * Math.abs(Math.sin(e.tick * 0.03 + p.phase)));
  },
});

def('erabadu_flowers', {
  count: (w, c) => (c ? 10 : 18),
  init: (p, e) => { p.r = rnd(7, 12); p.vy = rnd(0.25, 0.6) * e.speed; p.alpha = rnd(0.5, 0.82); },
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.sin(e.tick * 0.025 + p.phase)));
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    for (let k = 0; k < 5; k++) {
      ctx.rotate((TAU * (k === 0 ? 0 : 1)) / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(p.r * 0.45, -p.r * 0.5, 0, -p.r);
      ctx.quadraticCurveTo(-p.r * 0.45, -p.r * 0.5, 0, 0);
      ctx.fill();
    }
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(k * 1.6) * p.r * 0.4, Math.sin(k * 1.6) * p.r * 0.4);
    }
    ctx.stroke();
  },
});

def('leaves', {
  count: (w, c) => (c ? 10 : 18),
  init: (p, e) => { p.r = rnd(5, 9.5); p.vy = rnd(0.28, 0.72) * e.speed; p.alpha = rnd(0.4, 0.75); },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.quadraticCurveTo(p.r * 0.8, 0, 0, p.r);
    ctx.quadraticCurveTo(-p.r * 0.8, 0, 0, -p.r);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, -p.r * 0.9);
    ctx.lineTo(0, p.r * 0.9);
    ctx.stroke();
  },
});

def('butterflies', {
  count: (w, c) => (c ? 4 : 8),
  init(p, e) { p.heading = rnd(0, TAU); p.spd = rnd(0.5, 1.1) * e.speed; p.r = rnd(5, 8); p.alpha = rnd(0.55, 0.85); },
  step(p, e) {
    p.heading += Math.sin(e.tick * 0.02 + p.phase) * 0.06;
    p.x += Math.cos(p.heading) * p.spd;
    p.y += Math.sin(p.heading) * p.spd * 0.7;
    if (p.x < -20) p.x = e.width + 16;
    if (p.x > e.width + 20) p.x = -16;
    if (p.y < -20) p.y = e.height + 16;
    if (p.y > e.height + 20) p.y = -16;
  },
  draw(ctx, p, a, e) {
    const flap = Math.abs(Math.sin(e.tick * 0.22 + p.phase));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.heading + Math.PI / 2);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s * (0.25 + 0.75 * flap), 1);
      ctx.beginPath();
      ctx.ellipse(p.r * 0.55, -p.r * 0.35, p.r * 0.6, p.r * 0.85, 0.5, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(p.r * 0.4, p.r * 0.5, p.r * 0.4, p.r * 0.55, -0.4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-0.8, -p.r * 0.8, 1.6, p.r * 1.7);
  },
});

// ---------------------------------------------------------------- Celebration pieces
def('confetti', {
  count: (w, c) => (c ? 18 : 34),
  init: (p, e) => { p.w = rnd(4, 8); p.h = rnd(7, 12); p.vy = rnd(0.55, 1.25) * e.speed; p.alpha = rnd(0.5, 0.85); p.vRot *= 2; },
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, Math.cos(e.tick * 0.07 + p.phase));
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
  },
});

def('national_ribbons', {
  count: (w, c) => (c ? 16 : 28),
  init: (p, e) => { p.w = rnd(3.5, 8); p.h = rnd(1.8, 4.2); p.vy = rnd(0.34, 0.84) * e.speed; p.vRot *= 1.8; p.alpha = rnd(0.32, 0.7); },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
  },
});

def('flag_bunting', {
  count: (w) => Math.max(6, Math.round(w / 54)),
  min: 6,
  init(p, e) {
    p.x = ((p.index + 0.5) / p.total) * e.width;
    p.y = swagY(p.x, e.width);
    p.alpha = rnd(0.7, 0.9);
  },
  step: NOOP,
  pre: (ctx, e) => drawWire(ctx, e.width, 0.45 * e.alphaMult),
  draw(ctx, p, a, e) {
    const wave = Math.sin(e.tick * 0.04 + p.phase) * 2.2;
    const color = e.palette[p.index % e.palette.length];
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(wave, 24);
    ctx.closePath();
    ctx.fill();
  },
});

def('balloons', {
  dir: 'up',
  count: (w, c) => (c ? 6 : 11),
  init: (p, e) => { p.r = rnd(11, 16); p.vy = -rnd(0.35, 0.78) * e.speed; p.swayAmp = rnd(0.25, 0.6); p.alpha = rnd(0.55, 0.85); },
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = a * 0.6;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, p.r * 1.05);
    ctx.quadraticCurveTo(Math.sin(e.tick * 0.04 + p.phase) * 6, p.r * 2, 0, p.r * 2.8);
    ctx.stroke();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 0.82, p.r, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, p.r * 0.98);
    ctx.lineTo(-3, p.r * 1.25);
    ctx.lineTo(3, p.r * 1.25);
    ctx.fill();
    ctx.globalAlpha = a * 0.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-p.r * 0.3, -p.r * 0.35, p.r * 0.14, p.r * 0.26, 0.5, 0, TAU);
    ctx.fill();
  },
});

def('hearts', {
  dir: 'up',
  count: (w, c) => (c ? 12 : 22),
  init: (p, e) => { p.r = rnd(3.6, 8); p.vy = -rnd(0.24, 0.64) * e.speed; p.alpha = rnd(0.3, 0.68); },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, p.r * 0.35);
    ctx.bezierCurveTo(-p.r, -p.r * 0.35, -p.r * 0.5, -p.r * 1.1, 0, -p.r * 0.45);
    ctx.bezierCurveTo(p.r * 0.5, -p.r * 1.1, p.r, -p.r * 0.35, 0, p.r * 0.35);
    ctx.fill();
  },
});

def('fireworks', {
  count: (w, c) => (c ? 4 : 8),
  init(p, e) {
    p.cx = rnd(0.12, 0.88) * e.width;
    p.cy = rnd(0.12, 0.5) * e.height;
    p.maxR = rnd(26, 52);
    p.progress = Math.random();
    p.speed = rnd(0.006, 0.011) * e.speed;
    p.color2 = pick(e.palette);
    p.alpha = rnd(0.55, 0.9);
  },
  step(p, e) {
    p.progress += p.speed;
    if (p.progress >= 1) {
      p.progress = 0;
      p.cx = rnd(0.12, 0.88) * e.width;
      p.cy = rnd(0.12, 0.5) * e.height;
      p.color = pick(e.palette);
      p.color2 = pick(e.palette);
    }
  },
  draw(ctx, p, a) {
    const t = p.progress;
    const fade = Math.sin(t * Math.PI);
    const n = 14;
    for (let s = 0; s < n; s++) {
      const ang = (TAU * s) / n + p.phase;
      ctx.fillStyle = s % 2 ? p.color : p.color2;
      for (let tr = 0; tr < 3; tr++) {
        const tt = Math.max(0, t - tr * 0.035);
        const rad = tt * p.maxR;
        ctx.globalAlpha = a * fade * (1 - tr * 0.3);
        disc(ctx, p.cx + Math.cos(ang) * rad, p.cy + Math.sin(ang) * rad + tt * tt * 16, 1.7 - tr * 0.4);
      }
    }
  },
});

def('bats', {
  count: (w, c) => (c ? 5 : 10),
  init(p, e) { p.r = rnd(5, 9); p.vx = (Math.random() > 0.5 ? 1 : -1) * rnd(0.45, 1.15) * e.speed; p.vy = rnd(-0.12, 0.12); p.alpha = rnd(0.4, 0.75); },
  step(p, e) {
    p.x += p.vx;
    p.y += p.vy + Math.sin(e.tick * p.swayFreq + p.phase) * 0.35;
    if (p.x > e.width + 26) p.x = -26;
    if (p.x < -26) p.x = e.width + 26;
    if (p.y > e.height + 22) p.y = -22;
    if (p.y < -22) p.y = e.height + 22;
  },
  draw(ctx, p, a, e) {
    const flap = Math.sin(e.tick * 0.2 + p.phase) * p.r * 0.4;
    ctx.translate(p.x, p.y);
    if (p.vx < 0) ctx.scale(-1, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-p.r * 0.65, -p.r * 0.6 + flap, -p.r * 1.3, -p.r * 0.1 + flap);
    ctx.quadraticCurveTo(-p.r * 0.65, p.r * 0.25, 0, p.r * 0.2);
    ctx.quadraticCurveTo(p.r * 0.65, p.r * 0.25, p.r * 1.3, -p.r * 0.1 + flap);
    ctx.quadraticCurveTo(p.r * 0.65, -p.r * 0.6 + flap, 0, 0);
    ctx.fill();
  },
});

def('pumpkins', {
  dir: 'up',
  count: (w, c) => (c ? 3 : 6),
  init: (p, e) => { p.r = rnd(9, 13); p.vy = -rnd(0.1, 0.26) * e.speed; p.alpha = rnd(0.55, 0.85); p.vRot = 0; },
  draw(ctx, p, a, e) {
    const fl = 0.75 + 0.25 * Math.sin(e.tick * 0.1 + p.phase);
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(e.tick * 0.02 + p.phase) * 0.15);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ea580c';
    for (const dx of [-0.4, 0.4, 0]) {
      ctx.beginPath();
      ctx.ellipse(dx * p.r, 0, p.r * 0.6, p.r * 0.85, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#166534';
    ctx.fillRect(-1.5, -p.r * 1.05, 3, p.r * 0.35);
    ctx.globalAlpha = a * fl;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-p.r * 0.45, -p.r * 0.15);
    ctx.lineTo(-p.r * 0.15, -p.r * 0.15);
    ctx.lineTo(-p.r * 0.3, -p.r * 0.45);
    ctx.moveTo(p.r * 0.45, -p.r * 0.15);
    ctx.lineTo(p.r * 0.15, -p.r * 0.15);
    ctx.lineTo(p.r * 0.3, -p.r * 0.45);
    ctx.moveTo(-p.r * 0.5, p.r * 0.25);
    ctx.quadraticCurveTo(0, p.r * 0.7, p.r * 0.5, p.r * 0.25);
    ctx.quadraticCurveTo(0, p.r * 0.4, -p.r * 0.5, p.r * 0.25);
    ctx.fill();
  },
});

// ---------------------------------------------------------------- Cultural decor
def('raban_motifs', {
  count: (w, c) => (c ? 5 : 9),
  init: (p, e) => { p.r = rnd(8, 14); p.vy = rnd(0.16, 0.36) * e.speed; p.alpha = rnd(0.4, 0.7); },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.strokeStyle = p.color;
    ctx.fillStyle = p.color;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, p.r * 0.5, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (TAU * i) / 8;
      ctx.moveTo(Math.cos(ang) * p.r * 0.5, Math.sin(ang) * p.r * 0.5);
      ctx.lineTo(Math.cos(ang) * p.r, Math.sin(ang) * p.r);
    }
    ctx.stroke();
    disc(ctx, 0, 0, p.r * 0.14);
  },
});

def('grains', {
  count: (w, c) => (c ? 14 : 26),
  init: (p, e) => { p.vy = rnd(0.4, 0.95) * e.speed; p.alpha = rnd(0.45, 0.8); p.vRot *= 2; },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.4, 3.2, 0, 0, TAU);
    ctx.fill();
  },
});

def('pongal_pots', {
  count: (w, c) => (c ? 2 : 3),
  min: 2,
  init(p, e) {
    p.x = [0.09, 0.91, 0.5][p.index % 3] * e.width;
    p.y = e.height - 30;
    p.r = rnd(19, 25);
    p.alpha = 0.85;
  },
  step: NOOP,
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    // steam
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) {
      const t = ((e.tick * 0.012 + k / 3 + p.phase) % 1);
      ctx.globalAlpha = a * 0.3 * (1 - t);
      ctx.beginPath();
      const sx = (k - 1) * p.r * 0.45;
      ctx.moveTo(sx, -p.r * 0.7);
      ctx.bezierCurveTo(sx + 6, -p.r * 0.7 - t * 20, sx - 6, -p.r * 0.7 - t * 32, sx + 2, -p.r * 0.7 - t * 48);
      ctx.stroke();
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 0.95, p.r * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(-p.r * 0.6, -p.r * 0.85, p.r * 1.2, p.r * 0.22);
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(-p.r * 0.8, -p.r * 0.1);
    ctx.lineTo(p.r * 0.8, -p.r * 0.1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff7ed';
    const bob = Math.sin(e.tick * 0.08 + p.phase) * 1.5;
    disc(ctx, -p.r * 0.3, -p.r * 0.95 + bob, p.r * 0.2);
    disc(ctx, p.r * 0.05, -p.r * 1.02 - bob, p.r * 0.24);
    disc(ctx, p.r * 0.38, -p.r * 0.94 + bob, p.r * 0.18);
  },
});

def('sugarcane', {
  count: (w, c) => (c ? 6 : 12),
  min: 4,
  init(p, e) {
    const left = p.index % 2 === 0;
    p.x = left ? rnd(6, 76) : e.width - rnd(6, 76);
    p.H = rnd(110, 210) * (e.compact ? 0.7 : 1);
    p.alpha = rnd(0.5, 0.75);
  },
  step: NOOP,
  draw(ctx, p, a, e) {
    ctx.translate(p.x, e.height);
    ctx.rotate(Math.sin(e.tick * 0.012 + p.phase) * 0.06);
    ctx.lineCap = 'round';
    const segs = 8;
    const sh = p.H / segs;
    for (let s = 0; s < segs; s++) {
      ctx.globalAlpha = a;
      ctx.strokeStyle = s % 2 ? e.palette[0] : e.palette[1 % e.palette.length];
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, -s * sh);
      ctx.lineTo(0, -(s + 1) * sh + 1);
      ctx.stroke();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3, -(s + 1) * sh);
      ctx.lineTo(3, -(s + 1) * sh);
      ctx.stroke();
    }
    ctx.strokeStyle = e.palette[2 % e.palette.length];
    ctx.lineWidth = 1.4;
    for (const d of [-1, 0.2, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -p.H);
      ctx.quadraticCurveTo(d * 22, -p.H - 18, d * 36, -p.H + 8);
      ctx.stroke();
    }
  },
});

def('rangoli', {
  count: (w, c) => (c ? 2 : 3),
  min: 2,
  init(p, e) {
    p.x = [0.12, 0.88, 0.5][p.index % 3] * e.width;
    p.y = e.height - 42;
    p.r = rnd(40, 56) * (e.compact ? 0.7 : 1);
    p.vRot = rnd(0.0015, 0.004) * (p.index % 2 ? -1 : 1);
    p.alpha = 0.34;
  },
  step(p) { p.rot += p.vRot; },
  draw(ctx, p, a, e) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    mandala(ctx, p.r, e.palette, a, 8);
  },
});

def('geometric_pattern', {
  count: (w, c) => (c ? 2 : 4),
  min: 2,
  init(p, e) {
    const pos = [[0.07, 0.16], [0.93, 0.16], [0.07, 0.84], [0.93, 0.84]][p.index % 4];
    p.x = pos[0] * e.width;
    p.y = pos[1] * e.height;
    p.r = rnd(42, 68) * (e.compact ? 0.7 : 1);
    p.vRot = rnd(0.0012, 0.003) * (p.index % 2 ? -1 : 1);
    p.alpha = 0.3;
  },
  step(p) { p.rot += p.vRot; },
  draw(ctx, p, a) {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = a;
    for (const off of [0, Math.PI / 4]) {
      ctx.save();
      ctx.rotate(off);
      ctx.strokeRect(-p.r * 0.7, -p.r * 0.7, p.r * 1.4, p.r * 1.4);
      ctx.restore();
    }
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (TAU * k) / 8;
      ctx.moveTo(Math.cos(ang) * p.r * 0.38, Math.sin(ang) * p.r * 0.38);
      ctx.lineTo(Math.cos(ang) * p.r * 0.95, Math.sin(ang) * p.r * 0.95);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, p.r * 0.38, 0, TAU);
    ctx.arc(0, 0, p.r * 0.95, 0, TAU);
    ctx.stroke();
  },
});

// ---------------------------------------------------------------- Ambient glow (shared by presets)
export function drawAmbientGlow(ctx, ambient, width, height) {
  if (!ambient) return;
  const spots = {
    'top-left': [width * 0.15, 84],
    'top-center': [width * 0.5, 60],
    'top-right': [width * 0.85, 84],
    'bottom-center': [width * 0.5, height - 30],
  };
  const [gx, gy] = spots[ambient.position] || spots['top-right'];
  const radius = Math.min(width, height) * 0.38;
  const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, radius);
  g.addColorStop(0, ambient.color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(gx, gy, radius, 0, TAU);
  ctx.fill();
  if (ambient.moon) {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#fef9c3';
    disc(ctx, gx, gy, 18);
  }
  if (ambient.crescent) {
    ctx.save();
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#fde68a';
    disc(ctx, gx, gy, 16);
    ctx.globalCompositeOperation = 'destination-out';
    disc(ctx, gx + 6, gy - 4, 14);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- Particle factory + frame runner
export function createParticle(name, env, index, total, randomY = true) {
  const L = LAYERS[name];
  const p = {
    layer: name,
    index,
    total,
    x: rnd(0, env.width),
    y: randomY ? rnd(0, env.height) : L.dir === 'up' ? env.height + 20 : -20,
    color: pick(env.palette),
    phase: rnd(0, TAU),
    swayAmp: rnd(0.22, 0.7),
    swayFreq: rnd(0.009, 0.023),
    rot: rnd(0, TAU),
    vRot: rnd(-0.01, 0.01),
    alpha: rnd(0.3, 0.75),
    vx: 0,
    vy: 0,
    r: 3,
  };
  L.init(p, env);
  return p;
}

export function buildParticles(layerNames, env, scale = 1) {
  const out = [];
  for (const name of layerNames) {
    const L = LAYERS[name];
    if (!L) continue;
    const base = L.count(env.width, env.compact);
    const n = base === 0 ? 0 : Math.max(L.min ?? 3, Math.round(base * scale));
    for (let i = 0; i < n; i++) out.push(createParticle(name, env, i, n, true));
  }
  return out;
}

export function runFrame(ctx, particles, layerNames, env, ambient) {
  ctx.clearRect(0, 0, env.width, env.height);
  drawAmbientGlow(ctx, ambient, env.width, env.height);
  for (const name of layerNames) LAYERS[name]?.pre?.(ctx, env);
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const L = LAYERS[p.layer];
    (L.step || ((q, e) => defaultStep(q, e, L)))(p, env);
    ctx.save();
    L.draw(ctx, p, Math.min(0.95, p.alpha * env.alphaMult), env);
    ctx.restore();
  }
}
