import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  MathUtils,
  TubeGeometry,
  Vector3,
} from "three";

// Coordinates share the MRI's scale. Positive depth follows the printed
// page down from the centre of the cerebrum, not the camera's Z axis.
export function spinalPlate(length: number, offset: number, narrow: boolean) {
  const smooth = MathUtils.smoothstep;
  const neck = 68;
  const shoulder = 165;
  const lumbar = narrow ? length - 340 : shoulder + (length - shoulder) * 0.53;
  const cone = lumbar + (length - lumbar) * 0.32;
  function cord(d: number) {
    const turn = smooth(d, 143, 298);
    const sway = (narrow ? 3 : 12) * Math.sin(((d - 140) * 8) / length);
    const x = -4 + 13 * Math.sin((Math.min(1, (d - 24) / 100) * Math.PI) / 2);
    const inward = narrow ? smooth(d, length - 180, length - 24) : 0;
    return new Vector3(x + turn * (offset * (1 - 0.52 * inward) + sway - 9), -d, 0);
  }

  const tubularSegments = 160;
  const radialSegments = 16;
  const path = new CatmullRomCurve3(
    Array.from({ length: 90 }, (_, i) => cord(24 + (cone - 24) * (i / 89))),
  );
  const stem = new TubeGeometry(path, tubularSegments, 1, radialSegments);
  const pos = stem.getAttribute("position");
  const uv = stem.getAttribute("uv");
  const light = new Float32Array(pos.count);
  const center = new Vector3();
  const point = new Vector3();
  const ringStride = radialSegments + 1;

  // Hoist curve lookup once per tubular ring (161 calls instead of thousands).
  for (let ring = 0; ring <= tubularSegments; ring++) {
    const base = ring * ringStride;
    path.getPointAt(uv.getX(base), center);
    const d = -center.y;
    const pons = 11 * Math.exp(-(((d - 46) / 14) ** 2));
    const swelling =
      1.6 * Math.exp(-(((d - 130) / 35) ** 2)) + 1.3 * Math.exp(-(((d - lumbar) / 32) ** 2));
    const taper = 1 - 0.96 * smooth(d, lumbar, cone);

    for (let r = 0; r < ringStride; r++) {
      const i = base + r;
      // 8 clean longitudinal grooves match 16 radial segments without Nyquist aliasing.
      const groove = r % 2 === 0 ? 1 : -1;
      const radius = (3.9 + pons + swelling + 0.24 * groove) * taper;
      point.fromBufferAttribute(pos, i).sub(center).setLength(radius).add(center);
      pos.setXYZ(i, point.x, point.y, point.z);
      light[i] = 0.76 + 0.18 * groove;
    }
  }
  stem.setAttribute("exposure", new BufferAttribute(light, 1));
  stem.computeVertexNormals();
  stem.deleteAttribute("uv");

  let seed = 8291;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Split fibres into 4 vertical frustum-culled indexed bands so off-screen
  // nerves are skipped completely by Three.js and shared vertices aren't duplicated.
  const bandCount = 4;
  const bands = Array.from({ length: bandCount }, () => ({
    xyz: [] as number[],
    signals: [] as number[],
    indices: [] as number[],
    vertCount: 0,
  }));

  function bandFor(depth: number) {
    const t = Math.max(0, Math.min(0.9999, depth / Math.max(1, length)));
    return bands[Math.floor(t * bandCount)]!;
  }

  // Reuse the spline and its two sample points across the thousands of short
  // fibres. getPoints() would allocate an array and a Vector3 for every sample.
  const spline = new CatmullRomCurve3();
  const previous = new Vector3();
  const sample = new Vector3();

  function fiber(
    points: Vector3[],
    root: number,
    phase: number,
    alpha: number,
    start = 0,
    steps = 10,
    bucketDepth = root,
  ) {
    spline.points = points;
    const band = bandFor(bucketDepth);
    const baseVertex = band.vertCount;
    let distance = start;

    spline.getPoint(0, previous);
    band.xyz.push(previous.x, previous.y, previous.z);
    band.signals.push(distance, root, phase, alpha);

    for (let i = 1; i <= steps; i++) {
      spline.getPoint(i / steps, sample);
      distance += previous.distanceTo(sample);
      previous.copy(sample);
      band.xyz.push(sample.x, sample.y, sample.z);
      band.signals.push(distance, root, phase, alpha);
      band.indices.push(baseVertex + i - 1, baseVertex + i);
    }
    band.vertCount += steps + 1;
    return distance;
  }

  // Cervical and lumbar roots braid through shared junctions. Between
  // them the thoracic pairs sweep out in longer, separate arcs.
  const notes: Vector3[] = [];
  for (const side of [-1, 1]) {
    const local = (x: number, d: number, z: number) => {
      // Keep the rootlets visible beside narrow text, then open into a fan
      // in the free space below the contact link.
      const tucked = smooth(d, 168, 295) * (1 - smooth(d, length - 180, length - 55));
      const reach = narrow ? x - Math.max(0, x - 5) * 0.75 * tucked : x;
      return cord(d).add(new Vector3(side * reach, 0, z));
    };
    let previousKnot: Vector3 | null = null;
    for (let j = 0; j < 31; j++) {
      const cervical = j < 8,
        pelvic = j >= 20;
      const d = cervical
        ? neck + ((shoulder - neck) * j) / 8
        : pelvic
          ? lumbar + ((cone - lumbar) * (j - 20)) / 11
          : shoulder + ((lumbar - shoulder) * (j - 8)) / 12;
      const plexus = (j >= 4 && j <= 8) || (j >= 20 && j <= 24);
      const depth = 4 + 7 * random();
      const phase = random();
      const drop = pelvic
        ? (length - d) * (0.36 + (j - 20) * 0.049)
        : (cervical ? 25 : 36) + random() * 22;
      const span =
        (j < 4 ? 46 + j * 7 : j > 24 ? 76 - (j - 24) * 10 : 86 + 15 * Math.sin(j * 0.67)) *
        (0.9 + random() * 0.2);
      const juncture = local(14 + random() * 5, d + (pelvic ? drop * 0.36 : 9), depth);
      const confluence = plexus
        ? pelvic
          ? lumbar + drop * 0.61
          : shoulder - 12 + (j - 4) * 5
        : d + drop * 0.46;
      const knot = local(span * 0.46, confluence, depth + 2);
      const end = local(span, d + drop, depth);
      const sweep = 5 * Math.sin(j * 1.8 + phase) + 1.5;
      if (!plexus) knot.y += sweep;
      if (j === 10 && side === -1) notes[0] = cord(narrow ? 228 : d);
      if (j === 16 && side === 1) notes[1] = juncture;
      if (j === 22 && side === -1) notes[2] = juncture;

      const bucket = d + drop * 0.35;
      for (let k = 0; k < 8; k++) {
        const root = local(1.7, d - k * 0.88, 2.8);
        const near = juncture.clone().add(new Vector3(0, random() * 2, random()));
        const braid = knot.clone().add(new Vector3(0, random() * (plexus ? 8 : 4), random()));
        const elbow = root.clone().lerp(near, 0.48);
        elbow.x += side * (pelvic ? -3 : 1);
        elbow.y += random() * 2 - 2;
        const bend = near.clone().lerp(braid, 0.5);
        bend.y += (random() - 0.5) * (plexus ? 12 : 4);
        const atRoot = fiber([root, elbow, near], d, phase, 0.49, 0, 8, bucket);
        const dist = fiber([near, bend, braid], d, phase, 0.49, atRoot, 10, bucket);
        if (previousKnot && plexus && k < 4) {
          // A second fascicle joins the neighbouring trunk in each plexus.
          const bridge = near.clone().lerp(previousKnot, 0.45);
          bridge.x += side * (k - 3);
          bridge.y += k * 1.3;
          fiber([near, bridge, previousKnot], d, phase, 0.39, atRoot, 8, bucket);
        }
        const tip = end
          .clone()
          .add(new Vector3(side * random() * 10, (random() - 0.5) * 24, random() * 6));
        const fork = braid.clone().lerp(tip, 0.48);
        fork.y += random() * 9 - 3 + sweep;
        const arc = braid.clone().lerp(fork, 0.5);
        arc.y += random() * 5 - 2;
        const atFork = fiber([braid, arc, fork], d, phase, 0.39, dist, 10, bucket);
        const tail = fork.clone().lerp(tip, 0.6);
        tail.y += random() * 7 - 3;
        const atTip = fiber([fork, tail, tip], d, phase, 0.31, atFork, 10, bucket);
        for (const origin of [fork, tip]) {
          if (random() < 0.33) continue;
          const twig = origin
            .clone()
            .add(new Vector3(side * (5 + random() * (narrow ? 9 : 22)), 3 - random() * 23, 2));
          const split = origin.clone().lerp(twig, 0.54);
          split.y += random() * 4 - 2;
          const curl = origin.clone().lerp(split, 0.48);
          curl.y += 1.5 + (random() - 0.5) * 3;
          const atSplit = fiber(
            [origin, curl, split],
            d,
            phase,
            0.26,
            origin === fork ? atFork : atTip,
            4,
            bucket,
          );
          for (const delta of [0, 6 + random() * 8]) {
            const leaf = twig.clone().add(new Vector3(-side * delta * 0.45, -delta, 1));
            const mid = split.clone().lerp(leaf, 0.5);
            mid.y += random() * 4 - 2;
            fiber([split, mid, leaf], d, phase, 0.2, atSplit, 6, bucket);
          }
        }
      }
      previousKnot = plexus ? knot : null;
    }

    // Long filaments continue below the tapered end of the cord, chunked by band.
    for (let n = 0; n < 14; n++) {
      const strands = Array.from({ length: 80 }, (_, i) => {
        const d = neck + ((length - neck) * i) / 79;
        const spread = smooth(d, lumbar, length) * n * 1.65;
        return local(2.4 + spread + random() * 1.5, d, 3 + random());
      });
      const samples = new CatmullRomCurve3(strands).getPoints(140);
      let previousBand;
      let distance = 0;
      const phase = n / 14;
      for (let i = 1; i < samples.length; i++) {
        const a = samples[i - 1]!,
          b = samples[i]!;
        const band = bandFor((-a.y - b.y) * 0.5);
        if (previousBand !== band) {
          band.xyz.push(a.x, a.y, a.z);
          band.signals.push(distance, neck, phase, 0.48);
          band.vertCount++;
          previousBand = band;
        }
        distance += a.distanceTo(b);
        band.xyz.push(b.x, b.y, b.z);
        band.signals.push(distance, neck, phase, 0.48);
        band.indices.push(band.vertCount - 1, band.vertCount);
        band.vertCount++;
      }
    }
  }

  const networks = bands
    .filter((b) => b.indices.length > 0)
    .map((b) => {
      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(new Float32Array(b.xyz), 3));
      geo.setAttribute("signal", new BufferAttribute(new Float32Array(b.signals), 4));
      geo.setIndex(b.indices);
      geo.computeBoundingBox();
      return geo;
    });

  return { stem, networks, notes };
}
