// Two seeded circuit trees. Lay the tracks out once, then reveal the same
// branches in either direction as the reader scrolls.
(() => {
  const canvas = document.querySelector('#growth');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const page = document.querySelector('.page');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, gutter, dpr, narrow, trees, queued = false;

  function plant(seed) {
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const between = (a, b) => a + Math.floor(random() * (b - a + 1));
    const pad = narrow ? 3 : 6;
    const area = gutter - pad * 2 - (narrow ? 3 : 9);
    const cols = Math.max(2, Math.min(15, Math.round(area / (narrow ? 6 : 11))));
    const dx = area / cols;
    const dy = narrow ? 16 : dx;
    const rows = Math.ceil(height / dy) + 2;
    const tracks = [];
    const used = new Set();
    const cell = (x, y) => y * (cols + 1) + x;

    // Reserve the spine first. Each offshoot starts on a real junction and
    // stops before colliding with a neighbouring trace.
    function grow(x, y, length, direction, depth, start, copper) {
      const path = [[pad + x * dx, y * dy]];
      const buds = [];
      let nextFork = depth ? between(3, 5) : 1;
      let run = depth ? between(1, 4) : 2;
      // A diagonal can't cut across another branch's bend.
      const clear = X => X >= 0 && X <= cols && !used.has(cell(X, y + 1)) &&
        !(X !== x && used.has(cell(X, y)) && used.has(cell(x, y + 1)));
      for (let step = 0; step < length; step++) {
        if (run === 0) {
          const bound = depth ? cols : Math.ceil(cols * .4);
          if (direction) direction = 0;
          else if (x === 0) direction = 1;
          else if (x >= bound) direction = -1;
          else direction = random() < (depth ? .8 : .5) ? 1 : -1;
          run = direction ? between(1, depth ? 4 : 2) : between(2, 5);
        }
        run--;
        if (!clear(x + direction)) {
          if (!step && clear(x - direction)) direction *= -1;
          else if (clear(x)) direction = 0;
          else break;
        }
        x += direction;
        used.add(cell(x, ++y));
        path.push([pad + x * dx, y * dy]);
        if (step === nextFork && depth < (narrow ? 1 : 2) && step + 1 < length) {
          const dir = x > 0 && (x === cols || random() < .25) ? -1 : 1;
          buds.push([x, y, depth ? between(3, 6) : narrow ? between(5, 9) : between(9, 16), dir,
            depth + 1, start + step + 1 + random() * 3, random() < .32]);
          nextFork += narrow ? between(2, 4) : between(3, 5);
        }
      }
      if (path.length < 2) return;
      if (narrow && depth) copper = tracks.length % 3 === 1;
      tracks.push({path, start, depth, copper});
      for (const bud of buds) grow(...bud);
    }
    // Keep the seed sequence stable when a mobile address bar changes height.
    grow(Math.floor(cols * .25), 0, narrow ? Math.max(96, rows) : rows, 0, 0, 0, false);
    return {tracks, rows};
  }

  function draw() {
    queued = false;
    if (still.matches || gutter < 12) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, gutter, height);
    ctx.clearRect(width - gutter, 0, gutter, height);
    const distance = Math.max(1, document.documentElement.scrollHeight - height);
    const progress = Math.max(0, Math.min(1, scrollY / distance));
    const style = getComputedStyle(canvas);
    const trace = style.getPropertyValue('--trace').trim();
    const paper = style.getPropertyValue('--paper').trim();
    const radius = narrow ? 2 : 3.2;

    for (const [index, tree] of trees.entries()) {
      ctx.save();
      if (index) ctx.translate(width, 0);
      else ctx.translate(0, height);
      ctx.scale(index ? -1 : 1, index ? 1 : -1);
      ctx.lineJoin = ctx.lineCap = 'round';
      const initial = index ? .37 : .42;
      const advance = tree.rows * (initial + progress * (1 - initial));
      for (const {path, start, depth, copper} of tree.tracks) {
        const age = advance - start;
        if (age <= 0) continue;
        const color = copper ? trace : style.color;
        ctx.strokeStyle = color;
        ctx.lineWidth = (depth ? 1.25 : 1.75) * (narrow ? .9 : 1);
        ctx.globalAlpha = copper ? .57 : depth ? (narrow ? .38 : .27) : .44;
        let [x, y] = path[0];
        ctx.beginPath();
        ctx.moveTo(x, y);
        // Trim the last segment along its 45-degree bend, including on phones.
        for (let i = 1; i < path.length && i < age + 1; i++) {
          const [X, Y] = path[i];
          const corner = Math.abs(X - x);
          y += (Y - y) * Math.min(1, age - i + 1);
          if (y > Y - corner) {
            ctx.lineTo(x, Y - corner);
            x = X - Math.sign(X - x) * (Y - y);
          }
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        const growing = age < path.length - 1;
        ctx.beginPath();
        ctx.arc(x, y, growing ? radius * .82 : radius, 0, Math.PI * 2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = growing ? trace : paper;
        ctx.fill();
        ctx.globalAlpha = growing ? .16 : copper ? .81 : .48;
        ctx.lineWidth = growing ? radius * 1.5 : narrow ? 1 : 1.4;
        ctx.strokeStyle = growing ? trace : color;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(draw);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    gutter = Math.min(230, page.getBoundingClientRect().left);
    narrow = gutter < 50;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (still.matches || gutter < 12) return;
    trees = [plant(1967), plant(1124)];
    schedule();
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('scroll', schedule, {passive: true});
  still.addEventListener('change', resize);
  new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(schedule).observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
})();
