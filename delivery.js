// The four-scene cinematic delivery
(() => {
  const stage = $('#stage'), bg = $('.scenery', stage), shadow = $('.shadow', stage), final = $('.final', stage);
  const back = $('#back').getContext('2d'), front = $('#front').getContext('2d');
  const fx = { portal: 0, px: .5, py: .4, tunnel: 0, snow: 0, trail: false };
  const sparks = [], stars = Array.from({ length: 260 }, () => ({ a: Math.random() * 7, d: Math.random(), v: .4 + Math.random(), c: ['#bfe9ff', '#ffd985', '#c7a6ff', '#fff'][Math.random() * 4 | 0] }));
  let env, raf, tl, busy = false, W, H;

  const burst = (x, y, n, speed, color = '#ffd77a', gravity = .04) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = Math.random() * speed; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color, gravity }); } };
  const dot = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

  function portal(c, t) {
    const x = fx.px * W, y = fx.py * H, R = Math.min(W, H) * .28 * fx.portal;
    if (R < 1) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, R * 1.6);
    g.addColorStop(0, 'rgba(235,250,255,.95)'); g.addColorStop(.25, 'rgba(40,170,255,.7)'); g.addColorStop(.6, 'rgba(70,40,170,.4)'); g.addColorStop(1, 'transparent');
    dot(c, x, y, R * 1.6, g);
    for (let ring = 0; ring < 6; ring++) { // layered arcs spinning in opposite directions
      c.strokeStyle = ['#7fe9ff', '#ffcf6b', '#4aa8ff'][ring % 3]; c.lineWidth = 1.5 + (ring % 2) * 2; c.shadowBlur = 18; c.shadowColor = c.strokeStyle;
      const r = R * (.45 + ring * .13), spin = t / (500 + ring * 130) * (ring % 2 ? -1 : 1);
      for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x, y, r, spin + k * 2.09, spin + k * 2.09 + 1.3); c.stroke(); }
    }
    c.shadowBlur = 0;
    stars.slice(0, 140).forEach((s, i) => { const d = (s.d + t / 3000 * s.v) % 1, a = s.a + d * 5 + t / 900; dot(c, x + Math.cos(a) * R * (1.35 - d), y + Math.sin(a) * R * (1.35 - d), 1 + d * 2.2, i % 2 ? '#ffd985' : '#8fe6ff'); });
    c.restore();
  }
  function tunnel(c, t) {
    if (fx.tunnel <= 0) return;
    const sway = calm.matches ? 0 : 1, clock = calm.matches ? 0 : t;
    const cx = W / 2 + Math.sin(clock / 500) * W * .05 * sway, cy = H / 2 + Math.cos(clock / 640) * H * .05 * sway, max = Math.hypot(W, H) * .7;
    c.save(); c.globalAlpha = fx.tunnel;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, max);
    g.addColorStop(0, '#ffe9b0'); g.addColorStop(.08, '#5b3fd1'); g.addColorStop(.4, '#141a63'); g.addColorStop(1, '#03040f');
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { // rings rushing towards the viewer give the sense of depth
      const d = (i / 16 + clock / 1400) % 1, r = max * d ** 3, spin = i + clock / 700;
      c.lineWidth = 1 + d * 22; c.strokeStyle = `hsla(${[225, 265, 42, 195][i % 4]},95%,62%,${d * .55})`;
      for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(W / 2 + (cx - W / 2) * (1 - d), H / 2 + (cy - H / 2) * (1 - d), r, spin + k * 2.1, spin + k * 2.1 + 1.5); c.stroke(); }
    }
    for (const s of stars) {
      const d = (s.d + clock / 1100 * s.v) % 1, r = d ** 2.5 * max, a = s.a + d * .8;
      c.strokeStyle = s.c; c.lineWidth = d * 3; c.beginPath(); c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(a) * r * 1.16, cy + Math.sin(a) * r * 1.16); c.stroke();
    }
    c.restore();
  }
  function frame(t) {
    W = innerWidth; H = innerHeight;
    for (const c of [back, front]) { const el = c.canvas; if (el.width !== W || el.height !== H) { el.width = W; el.height = H; } c.clearRect(0, 0, W, H); }
    tunnel(back, t); portal(back, t);
    if (fx.trail && env) { const r = env.getBoundingClientRect(); burst(r.left + r.width * .2, r.top + r.height * .7, 3, 1.3); }
    front.save(); front.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.x += p.vx; p.y += p.vy += p.gravity; p.life -= .018;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      front.globalAlpha = p.life; dot(front, p.x, p.y, 1 + p.life * 2.2, p.color);
    }
    front.restore();
    front.globalAlpha = fx.snow * .8;
    for (const s of stars.slice(0, W < 700 ? 90 : 200)) dot(front, ((s.a / 7) * W + Math.sin(t / 1200 + s.a) * 20 + W) % W, ((s.d + t / 14000 * s.v) % 1) * H, s.v * 1.8, '#fff');
    front.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  // Maps a point on the artwork to the screen (the image uses object-fit: cover)
  function onImage(u, v) {
    const k = Math.max(innerWidth / 1600, innerHeight / 1000);
    return [(innerWidth - 1600 * k) / 2 + u * 1600 * k, (innerHeight - 1000 * k) / 2 + v * 1000 * k];
  }
  function fitHeadline() {
    for (const line of final.querySelectorAll('h1 span')) {
      line.style.fontSize = '100px';
      line.style.fontSize = Math.min(100 * innerWidth * .94 / line.scrollWidth, innerHeight * .2) + 'px';
    }
  }

  function send() {
    if (busy || !state.gifts.length) return;
    busy = true;
    const source = $('#envelope'), r = source.getBoundingClientRect();
    env = source.cloneNode(true); env.removeAttribute('id'); env.classList.add('flying');
    stage.insertBefore(env, $('#front')); stage.hidden = false;
    $('#envDlg').close(); document.body.classList.add('sending'); $('#app').inert = true;
    state.sentRev = state.rev; save(); render(); // saved first, so a refresh never loses the delivery
    Object.assign(fx, { portal: 0, px: .5, py: .3, tunnel: 0, snow: 0, trail: false });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    const vw = innerWidth, vh = innerHeight, w = r.width, h = r.height;
    const at = (x, y, more) => ({ x: x - w / 2, y: y - h / 2, ...more });
    const [lx, ly] = onImage(.5, .84), small = Math.min(vw * .34, 210) / w;
    gsap.set(env, { width: w, x: r.left, y: r.top, transformPerspective: 900 });
    gsap.set(bg, { opacity: 0, scale: 1.18, filter: 'blur(0px) brightness(1)' });
    gsap.set([final, shadow, ...final.querySelectorAll('h1,p,.row')], { autoAlpha: 0 });
    gsap.set(stage, { backgroundColor: 'rgba(3,6,18,0)' });
    tl = gsap.timeline().timeScale(1.15); // whole sequence is about 12 s

    if (calm.matches) { // gentle cross-fades through the same four scenes
      tl.to(stage, { backgroundColor: 'rgba(3,6,18,.96)', duration: .5 }).to(fx, { portal: 1, duration: .6 })
        .to(env, { ...at(vw / 2, vh * .3, { scale: .25, opacity: 0 }), duration: 1 }, '+=.3')
        .to(fx, { tunnel: 1, portal: 0, duration: .6 }).to(fx, { tunnel: 0, duration: .6 }, '+=1')
        .set(env, at(lx, ly, { scale: small, rotationX: 50 })).to([bg, env], { opacity: 1, scale: i => i ? small : 1, duration: 1 });
    } else {
      // Scene 1: lift off, sparkle trail, into the portal
      tl.to(stage, { backgroundColor: 'rgba(3,6,18,.95)', duration: .5 })
        .to(env, { ...at(vw / 2, vh * .62, { scale: Math.min(1, vw * .72 / w), rotation: -4 }), duration: .8, ease: 'power2.inOut' }, 0)
        .call(() => fx.trail = true, null, .7)
        .to(fx, { portal: 1, duration: 1.1, ease: 'back.out(1.6)' }, .8)
        .to(env, { rotation: 9, rotationX: 28, rotationY: -22, y: '-=40', duration: .8, ease: 'sine.inOut' }, .9)
        .to(env, { ...at(vw / 2, vh * .3, { scale: .03, rotation: 200, rotationX: 60 }), duration: 1.5, ease: 'power2.in' }, 1.9)
        .to(fx, { portal: 1.25, duration: .4, yoyo: true, repeat: 1 }, 3)
        .set(env, { autoAlpha: 0 }).call(() => fx.trail = false)
        // Scene 2: the tunnel; the envelope reappears near the end
        .to(fx, { tunnel: 1, portal: 4, duration: .6, ease: 'power2.in' }, 3.4)
        .set(fx, { portal: 0 }, 4.05)
        .set(env, at(vw / 2, vh / 2, { scale: .03, rotation: -160, rotationY: 0 }), 4.9)
        .to(env, { autoAlpha: 1, scale: small * 1.4, rotation: -6, rotationX: 10, duration: 1.3, ease: 'power2.out' }, 4.9)
        // Scene 3: arrive, emerge from a portal in the sky, glide down and land
        .set(fx, { px: .18, py: .22 }, 6.1)
        .to(env, { autoAlpha: 0, duration: .3 }, 6.1)
        .to(bg, { opacity: 1, duration: .8 }, 6.3).to(fx, { tunnel: 0, snow: 1, duration: .8 }, 6.3)
        .to(bg, { scale: 1, duration: 3.6, ease: 'power1.out' }, 6.3)
        .to(fx, { portal: .55, duration: .6, ease: 'back.out(2)' }, 6.6)
        .set(env, at(vw * .18, vh * .22, { scale: .02, rotation: -30, rotationX: 0 }), 7)
        .set(env, { autoAlpha: 1 }, 7.05).call(() => fx.trail = true, null, 7.05)
        .to(env, { scale: small * 1.3, duration: 1, ease: 'power1.out' }, 7.05)
        .to(fx, { portal: 0, duration: .5 }, 7.8)
        .to(env, { keyframes: [at(vw * .66, vh * .34, { rotation: 12, duration: 1 }), at(vw * .38, vh * .56, { rotation: -10, scale: small * 1.15, duration: .9 }), at(lx, ly - 46, { rotation: 4, scale: small, rotationX: 20, duration: .9 })], ease: 'sine.inOut' }, 7.05)
        .to(shadow, { autoAlpha: 1, duration: 1 }, 8.9)
        .call(() => fx.trail = false, null, 9.7)
        .to(env, { ...at(lx, ly, { rotation: -3, rotationX: 55 }), duration: .7, ease: 'power1.in' }, 9.85)
        .call(() => { burst(lx, ly, 90, 6, '#ffd77a', .09); burst(lx, ly + 10, 60, 4, '#eef6ff', .12); }, null, 10.55)
        .to(env, { y: '-=12', rotationX: 44, rotation: 1, duration: .18, yoyo: true, repeat: 1 }, 10.55);
    }
    gsap.set(shadow, { x: lx, y: ly + 8, width: w * small });
    // Scene 4: blur the village and reveal the headline
    tl.addLabel('end', '+=.7')
      .to(bg, { filter: 'blur(7px) brightness(.55)', scale: 1.04, duration: 1.1 }, 'end')
      .to([env, shadow], { filter: 'blur(6px)', opacity: .7, duration: 1.1 }, 'end')
      .set(final, { autoAlpha: 1 }, 'end+=.5').call(fitHeadline, null, 'end+=.5')
      .fromTo(final.querySelector('h1'), { scale: calm.matches ? 1 : .15, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.2, ease: 'back.out(1.7)' }, 'end+=.55')
      .call(() => { for (const x of [.12, .3, .7, .88]) burst(innerWidth * x, innerHeight * (.2 + Math.random() * .25), 30, 4, '#ffd77a', .03); }, null, 'end+=1.3')
      .to(final.querySelectorAll('p'), { autoAlpha: 1, duration: .6, stagger: .25 }, 'end+=1.4')
      .to(final.querySelector('.row'), { autoAlpha: 1, duration: .5 }, 'end+=2.1')
      .call(() => final.querySelector('button').focus());
  }

  function close() {
    tl?.kill(); cancelAnimationFrame(raf); env?.remove(); env = null; sparks.length = 0;
    stage.hidden = true; busy = false; document.body.classList.remove('sending'); $('#app').inert = false;
  }
  addEventListener('resize', () => !stage.hidden && fitHeadline());
  Object.assign(ACTIONS, {
    send: () => window.gsap ? send() : toast('Animation library did not load. Keep the vendor folder next to index.html.'),
    back: () => { close(); go(true); },
    again: async () => {
      stage.hidden = true; // the confirm dialog must be visible above the scene
      if (await ask('Start a new wishlist? Your current one will be cleared, so download the letter first if you want it.')) { close(); reset(); go(true); } else stage.hidden = false;
    },
  });
})();
