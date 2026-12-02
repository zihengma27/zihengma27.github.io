'use strict';

// 可选：填入你的真实邮箱和 GitHub 用户名；留空时不会显示相应按钮。
const PROFILE = {
  email: '',
  github: '',
};

(() => {
  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const atlasLinks = document.querySelectorAll('[data-atlas-launch]');
  let atlasRequested = false;
  let atlasPrefetched = false;
  let atlasDepartureTimer;

  function clearAtlasDeparture() {
    clearTimeout(atlasDepartureTimer);
    document.documentElement.classList.remove('atlas-departing');
  }

  function prefetchAtlas() {
    if (atlasPrefetched || navigator.connection?.saveData ||
        navigator.connection?.effectiveType?.includes('2g') || !/^https?:$/.test(location.protocol)) return;
    atlasPrefetched = true;
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.href = atlasLinks[0].href;
    document.head.append(hint);
  }

  for (const link of atlasLinks) {
    link.addEventListener('pointerenter', prefetchAtlas, { once: true });
    link.addEventListener('focus', prefetchAtlas, { once: true });
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || reducedMotion.matches) return;
      atlasRequested = true;
      document.documentElement.classList.add('atlas-departing');
      clearTimeout(atlasDepartureTimer);
      atlasDepartureTimer = setTimeout(clearAtlasDeparture, 3500);
      try { sessionStorage.setItem('atlas-launch', String(Date.now())); } catch { /* The link still works. */ }
    });
  }
  window.addEventListener('load', () => {
    if ('requestIdleCallback' in window) requestIdleCallback(prefetchAtlas);
  }, { once: true });
  window.addEventListener('pageswap', (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    // The outgoing ready promise rejects when its document goes away.
    transition.ready.catch(() => {});
    if (!atlasRequested || reducedMotion.matches) transition.skipTransition();
  });
  window.addEventListener('pageshow', () => {
    atlasRequested = false;
    clearAtlasDeparture();
  });

  $('year').textContent = new Date().getFullYear();
  if (PROFILE.email.trim()) {
    $('email-link').href = `mailto:${PROFILE.email.trim()}`;
    $('email-link').hidden = false;
  }
  if (/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(PROFILE.github.trim())) {
    $('github-link').href = `https://github.com/${PROFILE.github.trim()}`;
    $('github-link').hidden = false;
  }

  let toastTimeout;
  function notify(message) {
    clearTimeout(toastTimeout);
    $('toast').textContent = message;
    $('toast').classList.add('visible');
    toastTimeout = setTimeout(() => $('toast').classList.remove('visible'), 2600);
  }
  $('copy-link').addEventListener('click', async () => {
    if (location.protocol === 'file:') {
      notify('部署上线后，即可复制并分享主页链接。');
      return;
    }
    const url = new URL(location.href);
    url.hash = '';
    try {
      await navigator.clipboard.writeText(url.href);
      notify('主页链接已复制，期待与你相遇。');
    } catch {
      notify('请从浏览器地址栏复制主页链接。');
    }
  });

  // 对主视觉画布做高清屏适配，限制像素比以控制移动端开销。
  function canvasSurface(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const surface = { canvas, ctx, width: 0, height: 0 };
    surface.resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = bounds.width;
      surface.height = bounds.height;
      canvas.width = Math.round(bounds.width * ratio);
      canvas.height = Math.round(bounds.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    return surface;
  }

  // HERO：旋转球面上的网络节点 + 数学曲面网格，全部由 Canvas 实时绘制。
  const network = canvasSurface($('network-canvas'));
  if (network) {
    const { ctx, canvas } = network;
    let rotation = 0.28;
    let pointerX = 0;
    let pointerY = 0;
    let networkVisible = true;
    let animationId = 0;
    let previousTime = 0;
    const points = Array.from({ length: 64 }, (_, i) => {
      const y = 1 - (i / 63) * 2;
      const r = Math.sqrt(1 - y * y);
      const angle = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(angle) * r, y, Math.sin(angle) * r];
    });
    const edges = [];
    points.forEach((a, i) => points.forEach((b, j) => {
      if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.56) edges.push([i, j]);
    }));

    function drawNetwork() {
      const { width: w, height: h } = network;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5 + pointerX * 7;
      const cy = h * 0.47 + pointerY * 7;
      const radius = Math.min(w * 0.31, h * 0.31);
      const project = ([x, y, z]) => {
        const rx = x * Math.cos(rotation) + z * Math.sin(rotation);
        const rz = -x * Math.sin(rotation) + z * Math.cos(rotation);
        const tilt = -.22;
        const ry = y * Math.cos(tilt) - rz * Math.sin(tilt);
        const depth = y * Math.sin(tilt) + rz * Math.cos(tilt);
        const perspective = 3.6 / (3.6 - depth * 0.35);
        return { x: cx + rx * radius * perspective, y: cy + ry * radius * perspective, z: depth };
      };

      // 下方的波动曲面。
      const meshPoint = (u, v) => {
        const wave = Math.sin(u * .85 + rotation * 1.4) * Math.cos(v * .7) * 13;
        return [cx + (u - v) * w * .033, cy + radius * .67 + (u + v) * h * .012 + wave];
      };
      ctx.lineWidth = .6;
      for (let i = -6; i <= 6; i++) {
        for (const axis of [0, 1]) {
          ctx.beginPath();
          for (let j = -6; j <= 6; j += .25) {
            const [x, y] = axis ? meshPoint(i, j) : meshPoint(j, i);
            if (j === -6) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(132, 199, 165, ${.09 + (i + 6) * .005})`;
          ctx.stroke();
        }
      }

      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.55);
      glow.addColorStop(0, '#97dfad24');
      glow.addColorStop(.6, '#73bf920e');
      glow.addColorStop(1, '#73bf9200');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // 倾斜轨道。
      for (let orbit = 0; orbit < 3; orbit++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-.45 + orbit * .83);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * (1.42 + orbit * .07), radius * (.4 + orbit * .09), 0, 0, Math.PI * 2);
        ctx.strokeStyle = orbit === 1 ? '#a4dfca30' : '#b8e8cc45';
        ctx.lineWidth = .75;
        ctx.stroke();
        const t = rotation * (orbit % 2 ? -1 : 1) + orbit * 2;
        const px = Math.cos(t) * radius * (1.42 + orbit * .07);
        const py = Math.sin(t) * radius * (.4 + orbit * .09);
        ctx.fillStyle = orbit === 1 ? '#c7ebad' : '#beeecf';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(px, py, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      const projected = points.map(project);
      for (const [i, j] of edges) {
        const a = projected[i]; const b = projected[j];
        const opacity = .12 + ((a.z + b.z + 2) / 4) * .4;
        ctx.strokeStyle = `rgba(162, 220, 183, ${opacity})`;
        ctx.lineWidth = .65;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      projected.map((p, i) => ({ ...p, i })).sort((a, b) => a.z - b.z).forEach((p) => {
        const alpha = .35 + ((p.z + 1) / 2) * .65;
        ctx.fillStyle = p.i % 9 === 0 ? `rgba(176, 230, 204, ${alpha})` : `rgba(203, 239, 217, ${alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.z > .3 ? 2.5 : 1.6, 0, Math.PI * 2); ctx.fill();
        if (p.i % 11 === 0 && p.z > 0) {
          ctx.strokeStyle = '#c0e9cb3d';
          ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.stroke();
        }
      });
      ctx.font = 'italic 32px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#edf9eddf';
      ctx.fillText('ƒ', cx, cy + 10);
      ctx.font = '7px monospace';
      ctx.fillStyle = '#c0ddc697';
      ctx.fillText('LATENT SPACE', cx, cy + 27);
    }

    function animateNetwork(time) {
      animationId = 0;
      if (document.hidden || !networkVisible || reducedMotion.matches) return;
      if (time - previousTime > 32) {
        rotation += Math.min((time - previousTime) || 32, 64) * .00013;
        previousTime = time;
        drawNetwork();
      }
      animationId = requestAnimationFrame(animateNetwork);
    }
    function syncNetwork() {
      if (animationId) cancelAnimationFrame(animationId);
      animationId = 0;
      previousTime = 0;
      drawNetwork();
      if (!document.hidden && networkVisible && !reducedMotion.matches) animationId = requestAnimationFrame(animateNetwork);
    }
    canvas.addEventListener('pointermove', (event) => {
      const box = canvas.getBoundingClientRect();
      pointerX = (event.clientX - box.left) / box.width * 2 - 1;
      pointerY = (event.clientY - box.top) / box.height * 2 - 1;
      $('coord-x').textContent = pointerX.toFixed(3);
      $('coord-y').textContent = (-pointerY).toFixed(3);
      if (reducedMotion.matches) drawNetwork();
    });
    canvas.addEventListener('pointerleave', () => {
      pointerX = 0; pointerY = 0;
      $('coord-x').textContent = '0.000'; $('coord-y').textContent = '0.000';
      if (reducedMotion.matches) drawNetwork();
    });
    new ResizeObserver(() => { network.resize(); drawNetwork(); }).observe(canvas);
    new IntersectionObserver(([entry]) => { networkVisible = entry.isIntersecting; syncNetwork(); }, { rootMargin: '50px' }).observe(canvas);
    reducedMotion.addEventListener('change', syncNetwork);
    document.addEventListener('visibilitychange', syncNetwork);
    network.resize(); syncNetwork();
  }

  function erf(x) {
    const t = 1 / (1 + .3275911 * Math.abs(x));
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x);
    return (x < 0 ? -1 : 1) * y;
  }

  // Coverage is calculated from the specified normal model, without simulated samples.
  const sampleSize = $('stats-n');
  const biasControl = $('stats-b');
  const critical = 1.95996398454;

  function normalCDF(x) {
    return (1 + erf(x / Math.SQRT2)) / 2;
  }

  function plotPosition(value) {
    return ((value + .5) / 1.5 * 100) + '%';
  }

  function updateBias() {
    const n = sampleSize.valueAsNumber;
    const bias = biasControl.valueAsNumber;
    const se = 1 / Math.sqrt(n);
    const halfWidth = critical * se;
    const zBias = bias / se;
    const coverage = normalCDF(critical - zBias) - normalCDF(-critical - zBias);
    const percentage = (Math.max(0, coverage) * 100).toFixed(1) + '%';
    const figure = $('bias-demo');
    const low = bias - halfWidth;
    const high = bias + halfWidth;

    figure.style.setProperty('--bias-left', plotPosition(low));
    figure.style.setProperty('--bias-span', (2 * halfWidth / 1.5 * 100) + '%');
    figure.style.setProperty('--bias-center', plotPosition(bias));
    $('stats-n-value').textContent = n;
    $('stats-b-value').textContent = bias.toFixed(3).replace(/0$/, '');
    $('stats-se').textContent = se.toFixed(3);
    $('stats-width').textContent = halfWidth.toFixed(3);
    $('stats-coverage').textContent = percentage;
    $('stats-bias-plot').setAttribute('aria-label', '样本均值的中央 95% 范围从 ' + low.toFixed(3) +
      ' 到 ' + high.toFixed(3) + '，中心为 ' + bias.toFixed(3) + '，目标均值为 0。');
  }

  for (const slider of [sampleSize, biasControl]) {
    slider.disabled = false;
    slider.addEventListener('input', updateBias);
  }
  updateBias();
})();
