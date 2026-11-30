const TAU = Math.PI * 2;
const BUILD_END = 5.55;
const BUILD_DURATION = 8;

export function cakeTimeline(seconds) {
  return seconds < BUILD_DURATION
    ? seconds * BUILD_END / BUILD_DURATION
    : seconds - (BUILD_DURATION - BUILD_END);
}
const FOCAL = 3.05;
const DEPTH_LEVELS = 5;
const CAKE_COLORS = ["64,153,255", "74,194,255", "129,220,255", "220,250,255", "255,207,134", "207,169,253", "255,157,193"];
const RAINBOW_COLORS = ["255,73,102", "255,145,63", "255,221,83", "104,243,126", "65,235,225", "106,143,255", "206,128,255"];
const COLORS = [...CAKE_COLORS, ...RAINBOW_COLORS];
const CAKE_THEMES = [
  CAKE_COLORS,
  ["244,101,32", "255,151,57", "255,190,108", "255,240,211", "255,202,127", "255,172,140", "255,219,157"],
  ["228,69,141", "255,122,182", "255,170,213", "255,232,247", "255,205,174", "228,162,237", "255,190,222"],
  ["194,208,221", "224,231,243", "243,247,255", "255,255,255", "255,246,221", "232,233,252", "250,234,240"],
  ["124,65,224", "159,99,248", "202,155,255", "243,224,255", "221,177,250", "176,162,255", "234,174,255"]
].map(theme => theme.map(color => color.split(",").map(Number)));
const COLOR_WAVE_BANDS = 14;
const COLOR_WAVE_MS = 3000;
const DIGIT_WAVE_MS = 1000;
const CANDLE_BANDS = [
  { total: 9, radius: .418, height: .074 },
  { total: 7, radius: .305, height: .078 },
  { total: 5, radius: .153, height: .085 }
];
const FIRST_CUT = 16;
const CUT_INTERVAL = 20;
const SLICE_RETURN = 8.15;
const CUT_DURATION = 12;
const CUT_ANGLE = -2.45;
const CUT_HALF_WIDTH = .50;
const CUT_EDGE = Math.cos(CUT_HALF_WIDTH);
const SLICE_CENTER = { x: .27 * Math.cos(CUT_ANGLE), y: .107, z: .27 * Math.sin(CUT_ANGLE) * .88 };
const HEARTS = [
  { x: -.156, y: -.261, size: .079, phase: 0 },
  { x: .115, y: -.265, size: .062, phase: 1.4 },
  { x: .227, y: -.120, size: .047, phase: 2.9 },
  { x: -.153, y: .204, size: .057, phase: 4 },
  { x: .123, y: .231, size: .071, phase: 5.3 }
];
const BUILD_PULSES = [
  { time: 1.18, y: .008, radius: .53, hue: 0 },
  { time: 2.24, y: .188, radius: .47, hue: 1 },
  { time: 3.37, y: .375, radius: .36, hue: 2 },
  { time: 4.48, y: .548, radius: .25, hue: 0 }
];
export const STREAM_COLORS = ["69,205,255", "136,116,255", "242,132,255"];
const ORBIT_COLORS = ["255,69,96", "255,146,60", "70,157,255"];
const TRAIL_STRENGTH = [1, .58, .24];
const rand = (min, max) => min + Math.random() * (max - min);
const randomRainbowIndex = () => Math.floor(Math.random() * RAINBOW_COLORS.length);
const randomCandleColor = () => CAKE_COLORS.length + randomRainbowIndex();
const clamp01 = value => Math.max(0, Math.min(1, value));
const ease = value => {
  const q = clamp01(value);
  return q * q * (3 - 2 * q);
};

export function startCakeColorWave(current, now) {
  const previous = current?.target ?? 0;
  const choice = Math.floor(rand(0, CAKE_THEMES.length - 1));
  const target = choice + (choice >= previous ? 1 : 0);
  const from = current ? colorWavePalettes(current, now) : [CAKE_THEMES[0]];
  return { from, target, start: now };
}

export function cakeBlessingColors(wave) {
  const [, glow, edge, highlight] = CAKE_THEMES[wave?.target ?? 0];
  return { glow: `rgb(${glow})`, edge: `rgb(${edge})`, highlight: `rgb(${highlight})` };
}

export function cakeDigitColors(from, wave, now) {
  if (!wave || now <= wave.start + COLOR_WAVE_MS) return from;
  const target = CAKE_THEMES[wave.target][2];
  const progress = (now - wave.start - COLOR_WAVE_MS) / DIGIT_WAVE_MS;
  if (progress >= 1) return [target];
  return Array.from({ length: COLOR_WAVE_BANDS }, (_, band) =>
    blendWaveColor(from[band] ?? from[0], target, progress, band)
  );
}

function blendWaveColor(from, target, progress, band) {
  const weight = ease((progress - .62 * band / (COLOR_WAVE_BANDS - 1)) / .38);
  const shine = 4 * weight * (1 - weight) * .18;
  return from.map((channel, index) => {
    const blend = channel + (target[index] - channel) * weight;
    return blend + (255 - blend) * shine;
  });
}

function colorWavePalettes(wave, now) {
  const target = CAKE_THEMES[wave?.target ?? 0];
  if (!wave || now >= wave.start + COLOR_WAVE_MS) return [target];
  const progress = clamp01((now - wave.start) / COLOR_WAVE_MS);
  if (progress === 0) return wave.from;
  return Array.from({ length: COLOR_WAVE_BANDS }, (_, band) => {
    const from = wave.from[band] ?? wave.from[0];
    return from.map((color, tone) => blendWaveColor(color, target[tone], progress, band));
  });
}

function colorWaveBand(angle, height) {
  const position = clamp01((height + .11 + .073 * Math.sin(angle * 2 + height * 9)) / .75);
  return Math.round(position * (COLOR_WAVE_BANDS - 1));
}

function glowSprite(color) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const ctx = sprite.getContext("2d");
  const glow = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, "rgba(255,255,255,.95)");
  glow.addColorStop(.13, `rgba(${color},.8)`);
  glow.addColorStop(.4, `rgba(${color},.24)`);
  glow.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 32, 32);
  return sprite;
}

function createBuildLighting() {
  const haze = document.createElement("canvas");
  haze.width = haze.height = 96;
  const ctx = haze.getContext("2d");
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, "rgba(95,157,255,.29)");
  gradient.addColorStop(.35, "rgba(78,97,236,.16)");
  gradient.addColorStop(1, "rgba(65,66,210,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  return { haze, sparks: STREAM_COLORS.map(glowSprite) };
}

export function randomRainbowColor() {
  return `rgb(${RAINBOW_COLORS[randomRainbowIndex()]})`;
}

function createHeartSprite() {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 80;
  const ctx = sprite.getContext("2d");
  const outline = new Path2D();
  outline.moveTo(40, 26);
  outline.bezierCurveTo(27, 3, 7, 8, 6, 28);
  outline.bezierCurveTo(4, 47, 25, 63, 40, 75);
  outline.bezierCurveTo(55, 63, 76, 47, 74, 28);
  outline.bezierCurveTo(73, 8, 53, 3, 40, 26);
  outline.closePath();

  // Sample the contour more tightly so the dip and tip survive downscaling.
  const edges = [new Path2D(), new Path2D()];
  for (let y = 7; y < 77; y += 1.65) {
    for (let x = 4; x < 77; x += 1.65) {
      if (!ctx.isPointInPath(outline, x, y)) continue;
      const inside = ctx.isPointInPath(outline, x - 1.8, y) && ctx.isPointInPath(outline, x + 1.8, y)
        && ctx.isPointInPath(outline, x, y - 1.8) && ctx.isPointInPath(outline, x, y + 1.8);
      if (inside) continue;
      const radius = rand(.86, 1.22);
      const edge = edges[y < 35 && x < 43 ? 0 : 1];
      edge.moveTo(x + radius, y);
      edge.arc(x, y, radius, 0, TAU);
    }
  }
  ctx.fillStyle = "#f78590";
  ctx.fill(edges[0]);
  ctx.fillStyle = "#dd4a61";
  ctx.fill(edges[1]);

  const colors = ["#9e2c42", "#bd384f", "#dc5669", "#ec7482"];
  for (let y = 11; y < 74; y += 2.9) {
    for (let x = 8; x < 74; x += 2.9) {
      const px = x + rand(-.53, .53), py = y + rand(-.53, .53);
      if (!ctx.isPointInPath(outline, px, py)) continue;
      const shine = Math.exp(-(((px - 26) / 17) ** 2 + ((py - 24) / 16) ** 2));
      const tone = Math.min(3, Math.floor(rand(0, 2.5) + shine * 1.35));
      ctx.fillStyle = colors[tone];
      ctx.globalAlpha = rand(.74, .96);
      ctx.beginPath();
      ctx.arc(px, py, rand(1.03, 1.41), 0, TAU);
      ctx.fill();
    }
  }
  return sprite;
}

export function createCake(compact, previousCandles = [], previousOrbits = []) {
  const particles = [];
  const count = amount => Math.round(amount * (compact ? .44 : .77));
  let cuttable = false;
  let isCakeBody = true;
  const add = (angle, radius, y, color, start, end, size, side = false) => {
    particles.push({
      angle, radius, x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius * .88,
      cut: cuttable && Math.cos(angle - CUT_ANGLE) > CUT_EDGE,
      color, start, end, size, side,
      waveBand: isCakeBody ? colorWaveBand(angle, y) : -1,
      drift: rand(0, TAU), scatter: rand(.35, .64)
    });
  };

  for (let i = 0; i < count(1250); i++) {
    const radius = i % 3 ? rand(.465, .56) : rand(.548, .564);
    const rim = radius > .535;
    const start = rand(.18, .63);
    add(rand(0, TAU), radius, rand(-.019, .017), rim ? 2 : 1, start, start + rand(.7, 1.16),
      rim ? rand(.72, 1.55) : rand(.43, 1.12));
  }

  const tiers = [
    { radius: .47, top: .19, bottom: .024, start: .65, drips: 14, beads: 20, density: 1 },
    { radius: .357, top: .376, bottom: .193, start: 1.83, drips: 12, beads: 16, density: .87 },
    { radius: .241, top: .548, bottom: .379, start: 2.96, drips: 9, beads: 12, density: .65 }
  ];
  for (const [layer, tier] of tiers.entries()) {
    cuttable = layer === 0;
    const { radius, top, bottom, start, drips, beads, density } = tier;
    const height = top - bottom;
    const innerRadius = tiers[layer + 1]?.radius ?? 0;
    for (let i = 0; i < count(2180 * density); i++) {
      const angle = rand(0, TAU);
      const level = rand(0, 1);
      const y = bottom + height * level;
      const brightBand = Math.abs(level - .28) < .085 || level < .12;
      const tone = brightBand ? 1 : (Math.random() < .72 ? 0 : 1);
      const arrival = start + level * .4 + rand(0, .32);
      add(angle, radius + rand(-.013, .009), y, tone, arrival, arrival + rand(.73, 1.25),
        rand(.68, 1.48), true);
    }
    for (let i = 0; i < count(1120 * density); i++) {
      const angle = rand(0, TAU);
      const r = Math.sqrt(rand(innerRadius ** 2, radius ** 2));
      const arrival = start + rand(.27, .73);
      add(angle, r, top + rand(-.006, .006), Math.random() < .58 ? 1 : 2, arrival,
        arrival + rand(.65, 1.09), rand(.62, 1.49));
    }
    for (let i = 0; i < count(960 * density); i++) {
      const angle = rand(0, TAU);
      const drip = Math.max(0, Math.sin(angle * drips + layer * 1.8)) ** 4;
      const y = top - rand(.002, .012) - drip * rand(.032, .072);
      const arrival = start + rand(.51, .88);
      add(angle, radius + rand(.001, .013), y, Math.random() < .24 ? 3 : 2,
        arrival, arrival + rand(.63, 1.06), rand(.54, 1.45), true);
    }
    for (let i = 0; i < beads; i++) {
      const angle = i / beads * TAU + layer * .23;
      const y = bottom + height * .35 + Math.sin(angle * 3 + layer) * .015;
      for (let j = 0; j < count(i % 5 === layer ? 32 : 15); j++) {
        const arrival = start + rand(.72, .95);
        add(angle + rand(-.026, .026), radius + rand(.007, .014), y + rand(-.01, .01),
          i % 5 === layer ? 4 : 3, arrival, arrival + rand(.64, 1.08), rand(.55, 1.30), true);
      }
    }
  }
  const cutFaces = createCutFaces(tiers[0], tiers[1].radius, compact);

  const candles = [];
  isCakeBody = false;
  for (const [tierIndex, band] of CANDLE_BANDS.entries()) {
    // Leave the removable wedge clear so the lower candles stay on the cake.
    const gap = tierIndex === 0 ? CUT_HALF_WIDTH + .105 : 0;
    const arc = TAU - 2 * gap;
    const baseY = tiers[tierIndex].top;
    for (let index = 0; index < band.total; index++) {
      const angle = CUT_ANGLE + gap + (index + .5) * arc / band.total + tierIndex * .26;
      const x = Math.cos(angle) * band.radius;
      const z = Math.sin(angle) * band.radius * .88;
      const height = band.height * (index % 2 ? 1.10 : .91);
      const color = previousCandles[candles.length]?.color ?? randomCandleColor();
      const wax = [];
      for (let i = 0; i < count(103); i++) {
        const turn = rand(0, TAU);
        const level = rand(0, 1);
        const px = x + Math.cos(turn) * .011;
        const pz = z + Math.sin(turn) * .011;
        const stripe = Math.sin(level * 15 - turn) > .79;
        const arrival = 3.88 + tierIndex * .24 + index * .027 + level * .28;
        if (!stripe) wax.push(particles.length);
        add(Math.atan2(pz / .88, px), Math.hypot(px, pz / .88), baseY + level * height,
          stripe ? 3 : color, arrival, arrival + .58, rand(.67, 1.30));
      }
      candles.push({
        x, y: baseY + height, z, color, wax, start: 4.70 + tierIndex * .17 + index * .026,
        sparks: Array.from({ length: compact ? 7 : 12 }, () => ({
          height: rand(.005, .054), side: rand(-1, 1), phase: rand(0, TAU), size: rand(.53, 1.12)
        }))
      });
    }
  }

  return {
    particles, candles, cutFaces, heart: createHeartSprite(),
    groups: Array.from({ length: (COLORS.length + CAKE_COLORS.length * COLOR_WAVE_BANDS) * DEPTH_LEVELS }, () => []),
    candleGlow: glowSprite("255,198,101"),
    orbitGlows: ORBIT_COLORS.map(glowSprite),
    orbits: previousOrbits,
    buildLighting: createBuildLighting(),
    dust: Array.from({ length: count(930) }, () => ({
      angle: rand(0, TAU), radius: rand(.55, 1.01), y: rand(-.08, .18), size: rand(.32, 1.18),
      speed: rand(.11, .35), phase: rand(0, TAU)
    })),
    ribbon: Array.from({ length: count(1100) }, (_, i) => ({
      progress: Math.floor(i / 3) / Math.ceil(count(1100) / 3), stream: i % 3,
      spread: rand(-.06, .06), lift: rand(-.055, .055),
      size: rand(.55, 1.75), phase: rand(0, TAU)
    }))
  };
}

export function recolorCandles({ candles, particles }) {
  for (const candle of candles) {
    candle.color = randomCandleColor();
    for (const index of candle.wax) particles[index].color = candle.color;
  }
}

export function randomizeCakeOrbits(cake) {
  const colors = ORBIT_COLORS.map((_, index) => index);
  for (let i = colors.length - 1; i > 0; i--) {
    const j = Math.floor(rand(0, i + 1));
    [colors[i], colors[j]] = [colors[j], colors[i]];
  }
  const alignment = rand(0, TAU);
  cake.orbits = colors.map((color, index) => ({
    color,
    radius: .59 + index * .027 + rand(0, .014),
    height: .27 + index * .025,
    rise: .13 + index * .052 + rand(0, .036),
    heading: alignment + index * Math.PI / 4 + rand(-.20, .20),
    phase: index * TAU / colors.length + rand(-.26, .26),
    speed: rand(.78, 1.13)
  }));
}

function createCutFaces({ radius, top, bottom }, coveredRadius, compact) {
  const walls = [], interior = [], toppings = [];
  const add = (points, angle, radial, y, color) => {
    points.push({
      x: radial * Math.cos(angle), y, z: radial * Math.sin(angle) * .88,
      color, size: rand(.69, 1.45), drift: rand(0, TAU), radius: radial,
      waveBand: colorWaveBand(angle, y)
    });
  };
  for (const edge of [-1, 1]) {
    const seam = CUT_ANGLE + edge * CUT_HALF_WIDTH;
    const height = top - bottom;
    for (let i = 0; i < (compact ? 150 : 260); i++) {
      const level = rand(0, 1);
      const color = level > .90 ? 3 : i % 15 === 0 ? 4 : i % 3 ? 2 : 1;
      add(walls, seam + rand(-.014, .014), rand(.012, radius), bottom + height * level, color);
    }
    for (const [index, level] of [.32, .65, .94].entries()) {
      for (let i = 0; i < (compact ? 60 : 104); i++) {
        const r = rand(.01, radius);
        const wave = Math.sin(r * 37 + edge) * .020;
        const y = bottom + height * (level + wave + rand(-.042, .042));
        add(walls, seam + rand(-.013, .013), r, y, [5, 6, 3][index]);
      }
    }
  }
  for (let i = 0; i < (compact ? 145 : 240); i++) {
    const angle = CUT_ANGLE + rand(-CUT_HALF_WIDTH, CUT_HALF_WIDTH);
    const onTop = i % 4 !== 0;
    const r = Math.sqrt(rand(0, (onTop ? coveredRadius : radius) ** 2));
    add(interior, angle, r, (onTop ? top : bottom) + rand(-.004, .004), onTop ? 2 : 1);
  }
  // Small ridges of piped icing and sugar pearls sit on the enlarged top surface.
  for (let i = 0; i < (compact ? 116 : 200); i++) {
    const angle = CUT_ANGLE + rand(-.45, .45);
    const ridge = .017 * Math.cos((angle - CUT_ANGLE) * 23);
    add(toppings, angle, radius - .042 + ridge + rand(-.011, .011),
      top + rand(.004, .018), i % 4 ? 3 : 5);
  }
  for (const [index, offset] of [-.34, -.16, .02, .19, .35].entries()) {
    const r = radius - (index % 2 ? .120 : .085);
    for (let i = 0; i < (compact ? 13 : 23); i++) {
      const angle = CUT_ANGLE + offset + rand(-.025, .025);
      add(toppings, angle, r + rand(-.008, .008), top + rand(.008, .027), index % 2 ? 6 : 4);
    }
  }
  return { walls, interior, toppings };
}

function cameraAt(elapsed, calm) {
  const opening = ease(elapsed / BUILD_END);
  const idle = Math.max(0, elapsed - BUILD_END);
  const steadyTime = idle - (1 - Math.exp(-idle));
  const orbit = (elapsed - FIRST_CUT - CUT_DURATION / 2) * TAU / CUT_INTERVAL;
  const cutView = Math.PI / 2 - CUT_ANGLE - .32;
  const idleYaw = cutView + (calm ? .22 * Math.sin(orbit) : orbit - .62 * Math.sin(orbit));
  const transition = ease(idle / 4.5);
  // A slower arc during the close-up keeps the opening in the lower tier visible.
  return {
    yaw: ((calm ? 1.04 : 1.34) - (calm ? .91 : 1.21) * opening) * (1 - transition) + idleYaw * transition,
    pitch: (calm ? .50 : .84) - (calm ? .18 : .54) * opening
      + (calm ? .05 : .17) * Math.sin(steadyTime * (calm ? .37 : .84))
  };
}

function buildTrailAt(elapsed, calm, project) {
  const rise = ease((elapsed - .35) / 4.5);
  const turn = .9 + elapsed * (calm ? 1.15 : 2.1) + elapsed ** 2 * (calm ? .025 : .145);
  const wrap = calm ? 5.6 : 8.6;
  const coreRadius = .52 - rise * .28;
  return (stream, q, spread = 0, lift = 0) => {
    const angle = turn + stream * TAU / 3 - q * wrap;
    const r = coreRadius + q * (.50 - rise * .16) + spread;
    const y = rise * .62 - q * (.12 + rise * .38) + Math.sin(q * 8 + stream) * .030 + lift;
    return project(Math.cos(angle) * r, y, Math.sin(angle) * r * .88);
  };
}

function projectCakePoint(out, px, py, pz, sinYaw, cosYaw, sinPitch, cosPitch, centerX, centerY, size) {
  const toward = px * sinYaw + pz * cosYaw;
  out.depth = toward * cosPitch + py * sinPitch;
  out.scale = FOCAL / (FOCAL - out.depth);
  out.x = centerX + (px * cosYaw - pz * sinYaw) * size * out.scale;
  out.y = centerY + (toward * sinPitch - py * cosPitch) * size * out.scale;
  return out;
}

const approachScale = (elapsed, calm) => calm ? 1 : .87 + .13 * ease(elapsed / 4.5);
const cakePointSize = (size, lowDetail) => Math.max(.85, Math.min(1.36, size / 270)) * (lowDetail ? 1.14 : 1);

export function buildTrailHeads(elapsed, layout, calm, lowDetail) {
  const { yaw, pitch } = cameraAt(elapsed, calm);
  const size = layout.cakeSize * approachScale(elapsed, calm);
  const sinYaw = Math.sin(yaw), cosYaw = Math.cos(yaw), sinPitch = Math.sin(pitch), cosPitch = Math.cos(pitch);
  const trailAt = buildTrailAt(elapsed, calm, (x, y, z) => projectCakePoint(
    {}, x, y, z, sinYaw, cosYaw, sinPitch, cosPitch, layout.centerX, layout.cakeY, size
  ));
  return STREAM_COLORS.map((_, stream) => trailAt(stream, 0));
}

export function drawBuildHead(ctx, cake, stream, x, y, size, opacity) {
  const radius = size * 23;
  ctx.globalAlpha = opacity * .95;
  ctx.drawImage(cake.buildLighting.sparks[stream], x - radius, y - radius, radius * 2, radius * 2);
  ctx.fillStyle = "#effcff";
  ctx.globalAlpha = opacity * .93;
  ctx.fillRect(x - size, y - size, size * 2, size * 2);
}

export function buildHeadSize(layout, calm, lowDetail) {
  return cakePointSize(layout.cakeSize * approachScale(0, calm), lowDetail);
}

function drawBuildTrails(ctx, cake, elapsed, calm, stride, pointSize, project) {
  const fade = 1 - ease((elapsed - 4.83) / .72);
  const visibility = ease(elapsed / .38) * fade;
  const projectTrail = buildTrailAt(elapsed, calm, project);
  const trailPoints = [];
  const samples = stride === 2 ? 34 : 54;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [stream, color] of STREAM_COLORS.entries()) {
    const pigment = `rgb(${color})`;
    for (let i = 0; i <= samples; i++) {
      const point = projectTrail(stream, i / samples);
      trailPoints.push(point.x, point.y);
    }
    for (let section = 0; section < 3; section++) {
      const start = Math.floor(section * samples / 3);
      const end = Math.floor((section + 1) * samples / 3);
      const strength = TRAIL_STRENGTH[section] * visibility;
      ctx.beginPath();
      ctx.moveTo(trailPoints[start * 2], trailPoints[start * 2 + 1]);
      for (let i = start + 1; i <= end; i++) ctx.lineTo(trailPoints[i * 2], trailPoints[i * 2 + 1]);
      ctx.strokeStyle = pigment;
      ctx.lineWidth = pointSize * (5.4 - section);
      ctx.globalAlpha = strength * .17;
      ctx.stroke();
      ctx.lineWidth = pointSize * (1.55 - section * .31);
      ctx.globalAlpha = strength * .66;
      ctx.stroke();
      if (section === 0) {
        ctx.strokeStyle = "#def9ff";
        ctx.globalAlpha = strength * .68;
        ctx.lineWidth = pointSize * .54;
        ctx.stroke();
      }
    }
    trailPoints.length = 0;
    ctx.fillStyle = pigment;
    for (let i = stream; i < cake.ribbon.length; i += 3 * stride) {
      const particle = cake.ribbon[i];
      const q = particle.progress;
      const point = projectTrail(stream, q, particle.spread, particle.lift);
      const pulse = .62 + .38 * Math.sin(particle.phase + elapsed * 5.6) ** 2;
      ctx.globalAlpha = visibility * (1 - q * .86) * pulse;
      const size = particle.size * point.scale * pointSize;
      ctx.fillRect(point.x, point.y, size, size);
    }
    const head = projectTrail(stream, 0);
    drawBuildHead(ctx, cake, stream, head.x, head.y, pointSize, fade);
  }
}

function drawBuildPulses(ctx, cake, elapsed, calm, stride, pointSize, project, glow) {
  for (const pulse of BUILD_PULSES) {
    const age = elapsed - pulse.time;
    if (age <= 0 || age >= 1.05) continue;
    const expansion = ease(age / 1.05);
    const alpha = ease(age / .15) * (1 - ease((age - .31) / .74)) * (calm ? .50 : 1);
    const radius = pulse.radius + (calm ? .055 : .26) * expansion;
    const color = `rgb(${STREAM_COLORS[pulse.hue]})`;
    const points = stride === 2 ? 44 : 74;
    for (let i = 0; i < points; i++) {
      const angle = i * TAU / points + pulse.time;
      const ripple = .012 * Math.sin(i * 2.1);
      const radial = radius + ripple;
      const p = project(Math.cos(angle) * radial, pulse.y - expansion * .038 + ripple, Math.sin(angle) * radial * .88);
      const near = clamp01(.59 + p.depth * .66);
      const size = pointSize * (i % 6 === 0 ? 2.1 : 1.16) * (1 - expansion * .36);
      ctx.globalAlpha = alpha * near;
      ctx.fillStyle = i % 6 === 0 ? "#e3f5ff" : color;
      ctx.fillRect(p.x, p.y, size, size);
      if (i % 11 === 0) glow(cake.buildLighting.sparks[pulse.hue], pointSize * 11, alpha * near * .52);
    }
    if (calm) continue;
    const sparks = stride === 2 ? 16 : 30;
    const trailAge = Math.max(0, age - .085);
    ctx.strokeStyle = color;
    for (let i = 0; i < sparks; i++) {
      const angle = i * 2.39996 + pulse.time;
      const speed = .16 + .27 * (.5 + .5 * Math.sin(i * 7.13));
      const lift = .17 + .22 * (.5 + .5 * Math.cos(i * 4.7));
      const tailRadius = pulse.radius + speed * trailAge ** .78;
      const tail = project(Math.cos(angle) * tailRadius,
        pulse.y + lift * trailAge - .28 * trailAge ** 2, Math.sin(angle) * tailRadius * .88);
      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      const sparkRadius = pulse.radius + speed * age ** .78;
      const head = project(Math.cos(angle) * sparkRadius,
        pulse.y + lift * age - .28 * age ** 2, Math.sin(angle) * sparkRadius * .88);
      ctx.lineTo(head.x, head.y);
      ctx.lineWidth = pointSize * (i % 4 === 0 ? 1.4 : .75);
      ctx.globalAlpha = alpha * clamp01(.67 + head.depth * .6);
      ctx.stroke();
      ctx.fillStyle = i % 3 === 0 ? "#ffe1a8" : "#e3f5ff";
      ctx.fillRect(head.x, head.y, pointSize * 1.3, pointSize * 1.3);
    }
  }
}

function sliceAt(elapsed) {
  if (elapsed < FIRST_CUT) return null;
  const phase = (elapsed - FIRST_CUT) % CUT_INTERVAL;
  if (phase >= CUT_DURATION) return null;
  return {
    phase,
    focus: ease((phase - .35) / 2.45) * (1 - ease((phase - SLICE_RETURN) / (CUT_DURATION - SLICE_RETURN)))
  };
}

function springPull(phase, start) {
  const age = phase - start;
  if (age <= 0 || age >= 1.8) return 0;
  if (age < .44) return ease(age / .44);
  const release = age - .44;
  return Math.exp(-release * 3.7) * Math.cos(release * 16) * (1 - ease((age - 1.3) / .5));
}

function drawHearts(ctx, sprite, phase, centerX, centerY, scale, viewportWidth, calm) {
  const fade = 1 - ease((phase - SLICE_RETURN + .2) / 1.25);
  if (fade <= 0 || phase < 2.65) return;
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  const sway = calm ? .38 : 1;
  for (const heart of HEARTS) {
    const angle = phase * 2.5 + heart.phase;
    const reveal = ease((phase - 2.65 - heart.phase * .115) / .67);
    if (reveal <= 0) continue;
    const size = Math.max(12, heart.size * scale) * (.53 + .47 * reveal) * (1 + .05 * Math.sin(angle));
    const margin = size * .64 + 4;
    const x = Math.max(margin, Math.min(viewportWidth - margin, centerX + scale * (heart.x + .016 * sway * Math.sin(angle))));
    const y = centerY + scale * (heart.y + .024 * sway * Math.cos(angle * .8) + (1 - reveal) * .044 - (1 - fade) * .045);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(angle) * .21 * sway);
    ctx.globalAlpha = .96 * reveal * fade;
    ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  ctx.restore();
}

export function drawCake(ctx, cake, elapsed, layout, calm, lowDetail, colorWave, now) {
  const { centerX: normalX, cakeY, cakeSize: normalSize, viewportWidth } = layout;
  const slice = sliceAt(elapsed);
  const focus = slice?.focus ?? 0;
  const displayCakeSize = Math.min(normalSize, viewportWidth * .46);
  const slideLeft = Math.max(0, displayCakeSize * .82 - viewportWidth * .135);
  const displayCakeX = Math.min(normalX, Math.max(displayCakeSize * .69 + 9, normalX - slideLeft));
  const centerX = normalX + (displayCakeX - normalX) * focus;
  const approach = approachScale(elapsed, calm);
  const cakeSize = normalSize * approach + (displayCakeSize - normalSize) * focus;
  const { yaw, pitch } = cameraAt(elapsed, calm);
  const sinYaw = Math.sin(yaw), cosYaw = Math.cos(yaw);
  const sinPitch = Math.sin(pitch), cosPitch = Math.cos(pitch);
  const pointSize = cakePointSize(cakeSize, lowDetail);
  const stride = lowDetail ? 2 : 1;
  let x, y, scale, depth;
  const projected = { x: 0, y: 0, depth: 0, scale: 1 };
  const project = (px, py, pz) => {
    projectCakePoint(projected, px, py, pz, sinYaw, cosYaw, sinPitch, cosPitch, centerX, cakeY, cakeSize);
    ({ x, y, depth, scale } = projected);
    return projected;
  };
  const detailX = normalX + Math.min(viewportWidth * .25, normalSize * .77);
  const detailY = cakeY - normalSize * .24;
  const detailSize = Math.min(normalSize * 1.72, viewportWidth * .73);
  const phase = slice?.phase ?? 0;
  const detailYaw = Math.PI / 2 - CUT_ANGLE + .70 + (calm ? .17 : .74) * Math.sin(phase * .96);
  const detailPitch = .42 + (calm ? .06 : .18) * Math.sin(phase * 1.06);
  const sinDetailYaw = Math.sin(detailYaw), cosDetailYaw = Math.cos(detailYaw);
  const sinDetailPitch = Math.sin(detailPitch), cosDetailPitch = Math.cos(detailPitch);
  const motion = calm ? .40 : 1;
  const pullAcross = springPull(phase, 5.4) * motion;
  const pullUp = springPull(phase, 3.53) * motion;
  const widthScale = 1 + pullAcross * .38 - pullUp * .19;
  const heightScale = 1 + pullUp * .49 - pullAcross * .23;
  const travelFor = p => {
    const delay = (1 - clamp01(p.radius / .47)) * .31 + p.drift / TAU * .24;
    return ease((phase - .72 - delay) / 2.4) * (1 - ease((phase - SLICE_RETURN - delay) / 3.2));
  };
  const separate = (p, travel) => {
    const dx = p.x - SLICE_CENTER.x, dy = (p.y - SLICE_CENTER.y) * heightScale, dz = p.z - SLICE_CENTER.z;
    const toward = dx * sinDetailYaw + dz * cosDetailYaw;
    const detailDepth = toward * cosDetailPitch + dy * sinDetailPitch;
    const detailScale = FOCAL / (FOCAL - detailDepth);
    const showcaseX = detailX + ((dx * cosDetailYaw - dz * sinDetailYaw) * widthScale + pullAcross * .023) * detailSize * detailScale;
    const showcaseY = detailY + (toward * sinDetailPitch - dy * cosDetailPitch - pullUp * .022) * detailSize * detailScale;
    const flight = Math.sin(Math.PI * travel) * (calm ? .4 : 1);
    x += (showcaseX - x) * travel + flight * normalSize * .04 * Math.cos(p.drift);
    y += (showcaseY - y) * travel - flight * normalSize * (.08 + .045 * Math.sin(p.drift));
    scale += (detailScale * 1.22 - scale) * travel;
  };
  const glow = (sprite, radius, opacity) => {
    ctx.globalAlpha = opacity;
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  };

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const forming = elapsed < BUILD_END;
  if (forming) {
    const ambient = ease(elapsed / .7) * (1 - ease((elapsed - 4.55) / 1));
    ctx.globalAlpha = ambient * (calm ? .47 : .82);
    ctx.drawImage(cake.buildLighting.haze, centerX - cakeSize * .84, cakeY - cakeSize * .94, cakeSize * 1.68, cakeSize * 1.32);
  }

  const dustReveal = ease((elapsed - .22) / 1.8);
  const drift = elapsed * (calm ? .32 : 1);
  ctx.fillStyle = "#72c7ff";
  for (let i = 0; i < cake.dust.length; i += stride) {
    const dot = cake.dust[i];
    const angle = dot.angle + drift * dot.speed;
    const radius = dot.radius + Math.sin(drift * .48 + dot.phase) * .022;
    project(Math.cos(angle) * radius, dot.y + Math.sin(drift + dot.phase) * .023, Math.sin(angle) * radius * .88);
    const size = dot.size * pointSize * scale;
    ctx.globalAlpha = dustReveal * (.10 + .44 * (Math.sin(dot.phase + drift * 1.9) * .5 + .5));
    ctx.fillRect(x, y, size, size);
  }

  const { groups } = cake;
  const palettes = colorWavePalettes(colorWave, now);
  const activeWave = palettes.length > 1;
  const colors = colorWave
    ? [...COLORS, ...palettes.flatMap(palette => palette.map(color => color.map(Math.round).join(",")))]
    : COLORS;
  const groupCount = colors.length * DEPTH_LEVELS;
  for (let i = 0; i < groupCount; i++) groups[i].length = 0;
  const plot = ({ color, waveBand }, light, size) => {
    if (colorWave && waveBand >= 0) {
      color += COLORS.length + (activeWave ? waveBand * CAKE_COLORS.length : 0);
    }
    const level = Math.min(DEPTH_LEVELS - 1, Math.floor(clamp01(light) * DEPTH_LEVELS));
    groups[color * DEPTH_LEVELS + level].push(x, y, size);
  };
  for (let i = 0; i < cake.particles.length; i += stride) {
    const p = cake.particles[i];
    if (elapsed <= p.start) continue;
    const progress = ease((elapsed - p.start) / (p.end - p.start));
    const scatter = 1 - progress;
    let px = p.x, py = p.y, pz = p.z;
    if (scatter > 0) {
      const angle = p.angle - scatter ** 1.28 * (calm ? 2.25 : 4.85 + p.drift * .56);
      const radius = p.radius + scatter * p.scatter * (calm ? .66 : 1.22);
      px = Math.cos(angle) * radius;
      pz = Math.sin(angle) * radius * .88;
      py += scatter * (.19 + Math.sin(p.drift + p.angle) * .26) * (calm ? .63 : 1);
    }
    project(px, py, pz);
    // Angle-based lighting separates the near wall from the back of each tier.
    let facing = p.side ? clamp01(.44 + (p.x * sinYaw + p.z * cosYaw) / p.radius * .71) : .78;
    if (slice && p.cut) {
      const travel = travelFor(p);
      if (travel > 0) {
        separate(p, travel);
        const detailFacing = p.side ? clamp01(.57 + (p.x * sinDetailYaw + p.z * cosDetailYaw) / p.radius * .56) : .86;
        facing += (detailFacing - facing) * travel;
      }
    }
    const twinkle = .9 + .10 * Math.sin(drift * 2.1 + p.drift);
    const coloredWax = p.color >= CAKE_COLORS.length;
    const arrival = forming ? Math.sin(Math.PI * scatter) * (calm ? .14 : .32) : 0;
    const light = ((coloredWax ? .32 : .14) + facing * .82 + depth * .16 + arrival) * twinkle * ease((elapsed - p.start) * 4.2);
    const size = p.size * pointSize * scale * ((coloredWax ? 1.04 : .9) + Math.max(-.13, depth * .31) + arrival * .58);
    plot(p, light, size);
  }
  if (focus > .015) {
    const { walls, interior, toppings } = cake.cutFaces;
    const reveal = ease(focus * 2.2);
    for (let i = 0; i < walls.length; i += stride) {
      const p = walls[i];
      project(p.x, p.y, p.z);
      plot(p, reveal * .53, p.size * pointSize * scale * reveal);
    }
    for (const points of [walls, interior, toppings]) {
      for (let i = 0; i < points.length; i += stride) {
        const p = points[i];
        const travel = travelFor(p);
        if (travel <= .02) continue;
        project(p.x, p.y, p.z);
        separate(p, travel);
        const fade = points === toppings ? ease((travel - .38) / .58) : ease(travel * 2.8);
        const frosting = p.color === 3 || p.color >= 5;
        const light = fade * ((frosting ? .93 : .66) + .14 * Math.sin(p.drift + drift * 2.4));
        plot(p, light, p.size * pointSize * scale * fade * (frosting ? 1.20 : 1));
      }
    }
  }
  for (let index = 0; index < groupCount; index++) {
    const group = groups[index];
    if (!group.length) continue;
    const level = index % DEPTH_LEVELS;
    ctx.fillStyle = `rgb(${colors[Math.floor(index / DEPTH_LEVELS)]})`;
    ctx.globalAlpha = .08 + level * .203;
    ctx.beginPath();
    for (let i = 0; i < group.length; i += 3) {
      const size = group[i + 2];
      ctx.rect(group[i] - size / 2, group[i + 1] - size / 2, size, size);
    }
    ctx.fill();
  }

  if (slice && phase < 1.68) {
    const cutHead = ease(phase / 1.22);
    ctx.fillStyle = "#deefff";
    for (const edge of [-1, 1]) {
      const angle = CUT_ANGLE + edge * CUT_HALF_WIDTH;
      for (let i = 0; i < 48; i++) {
        const tail = i / 48;
        const radial = (.47 - cutHead * .42) + tail * .15;
        if (radial > .47) continue;
        const height = .196 - cutHead * .16 + Math.sin(i * 1.67) * .014;
        project(Math.cos(angle) * radial, height, Math.sin(angle) * radial * .88);
        ctx.globalAlpha = (1 - tail) * ease(phase / .28) * (1 - ease((phase - 1.18) / .5));
        const size = (1.7 - tail) * pointSize;
        ctx.fillRect(x, y, size, size);
      }
    }
  }

  if (forming) {
    drawBuildTrails(ctx, cake, elapsed, calm, stride, pointSize, project);
    drawBuildPulses(ctx, cake, elapsed, calm, stride, pointSize, project, glow);
  }

  const orbitTime = elapsed - BUILD_END;
  const orbitGlow = ease(orbitTime / .9);
  if (orbitGlow > 0) {
    const trailPoints = lowDetail ? 24 : 44;
    for (const orbit of cake.orbits) {
      const head = orbit.phase + orbitTime * orbit.speed * (calm ? .38 : 1);
      // Increasing angles turn clockwise in the overhead projection (+z points down).
      const trailArc = calm ? .46 : .84;
      ctx.fillStyle = `rgb(${ORBIT_COLORS[orbit.color]})`;
      for (let i = trailPoints - 1; i >= 0; i--) {
        const trail = i / trailPoints;
        const angle = head - trail * trailArc;
        const height = orbit.height + orbit.rise * Math.sin(angle - orbit.heading) * (calm ? .65 : 1);
        const px = Math.cos(angle) * orbit.radius;
        const pz = Math.sin(angle) * orbit.radius * .88;
        project(px, height, pz);
        const facing = ease(.5 + (px * sinYaw + pz * cosYaw) / (orbit.radius * 2));
        const light = orbitGlow * (.40 + facing * .58);
        if (i === 0) {
          glow(cake.orbitGlows[orbit.color], 12 * pointSize * scale, light);
          const size = 2.3 * pointSize * scale;
          ctx.globalAlpha = light;
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        } else {
          const size = (1.34 - trail * .8) * pointSize * scale;
          ctx.globalAlpha = light * (1 - trail) ** 2 * .73;
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  }

  const flameSize = Math.max(.54, Math.min(1, cakeSize / 340));
  for (const candle of cake.candles) {
    const opacity = ease((elapsed - candle.start) / .52);
    if (!opacity) continue;
    const flicker = Math.sin(drift * 7 + candle.x * 26 + candle.z * 13);
    project(candle.x + flicker * .003, candle.y + .023, candle.z);
    glow(cake.candleGlow, 10 * scale * flameSize, opacity * (.65 + flicker * .12));
    for (let i = 0; i < candle.sparks.length; i += stride) {
      const spark = candle.sparks[i];
      const taper = Math.sin(spark.height / .058 * Math.PI) * .011;
      project(candle.x + spark.side * taper + flicker * spark.height * .14,
        candle.y + spark.height * (1 + flicker * .08), candle.z + Math.cos(spark.phase) * taper * .52);
      const size = spark.size * flameSize * scale;
      ctx.fillStyle = spark.height < .030 ? "#fff2bb" : "#ffbd70";
      ctx.globalAlpha = opacity * (.53 + Math.sin(spark.phase + drift * 12) * .24);
      ctx.fillRect(x, y, size, size);
    }
  }
  ctx.restore();
  if (slice) drawHearts(ctx, cake.heart, phase, detailX, detailY, detailSize, viewportWidth, calm);
  return focus;
}
