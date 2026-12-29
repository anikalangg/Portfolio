// Bundle local clips so the same player works offline and on a web host.
function startSound(es) {
  const t = (en, spanish) => es ? spanish : en;
  const toggle = document.querySelector('.sound');
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  toggle.hidden = false;
  const label = toggle.querySelector('.sound-label');
  let ctx, master, ambience, sand, loading, firstClick;
  let enabled = true;
  const preference = 'anika-site-muted';
  try { enabled = localStorage.getItem(preference) !== 'yes'; } catch { /* Private browsing */ }
  const clips = {};
  const voices = new Set();
  const last = new Map();

  function loadBank() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = toggle.dataset.src;
      script.onerror = reject;
      script.onload = () => resolve(window.portfolioClips);
      document.head.append(script);
    });
  }

  function voice(name, volume, loop, position = 0) {
    const source = ctx.createBufferSource();
    source.buffer = clips[name];
    source.loop = loop;
    const level = ctx.createGain();
    level.gain.value = volume;
    // Play the opening once, then loop the crossfaded music behind it.
    if (name === 'orbit') source.loopStart = 7;
    const stereo = name !== 'orbit' && ctx.createStereoPanner?.();
    if (stereo) {
      stereo.pan.value = position;
      if (name === 'rush') stereo.pan.linearRampToValueAtTime(.28, ctx.currentTime + .32);
      source.connect(stereo).connect(level);
    } else source.connect(level);
    level.connect(master);
    if (!loop) {
      source.playbackRate.value = .95 + Math.random() * .1;
      voices.add(source);
      source.onended = () => voices.delete(source);
    }
    source.start();
    return {gain:level.gain, pan:stereo?.pan, rate:source.playbackRate};
  }

  async function initialize() {
    const bank = await loadBank();
    delete window.portfolioClips;
    await Promise.all(Object.entries(bank).map(async ([name, data]) => {
      const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) :
        Uint8Array.from(atob(data), c => c.charCodeAt(0));
      clips[name] = await ctx.decodeAudioData(bytes.buffer);
    }));
    playIfReady();
  }

  const active = () => enabled && !document.hidden && ctx?.state === 'running' && !!sand;
  const panAt = x => Math.max(-.6, Math.min(.6, (x / innerWidth - .5) * 1.4));
  const volumes = {key:.38, pop:.19, spark:.19, swish:.22, rush:.33, breeze:.065};
  const cooldown = {rush:.8, breeze:.32, swish:.14};
  function cue(name, event, strength = 1) {
    // The gesture unlocking audio may also be a tap on the chat bubble.
    if (!active()) {
      if (enabled && event?.type === 'click' && !document.hidden) {
        firstClick = {name, clientX:event.clientX, time:performance.now()};
      }
      return;
    }
    if (voices.size >= 7) return;
    const now = ctx.currentTime;
    const gap = cooldown[name] ?? .045;
    if (now - (last.get(name) ?? -1) < gap) return;
    last.set(name, now);
    const position = name === 'rush' ? .9 : name === 'breeze' ? .42 :
      event?.clientX ? panAt(event.clientX) : 0;
    voice(name, volumes[name] * strength, false, position);
  }

  // Keep the call intelligible and restore the original music level on pause.
  const screen = document.querySelector('.screen');
  let musicVolume = .31;
  function mix(event) {
    const playing = event.type === 'play';
    musicVolume = playing ? .035 : .31;
    ambience?.gain.setTargetAtTime(musicVolume, ctx.currentTime, playing ? .12 : .30);
  }
  for (const type of ['play','pause','ended','error']) screen.addEventListener(type, mix, true);

  // The CSS motion drives both effects, including pauses and reduced motion.
  const hello = document.querySelector('.hello');
  hello.querySelector('.greeter').addEventListener('transitionstart', e => {
    if (e.target === e.currentTarget && e.propertyName === 'transform' && hello.classList.contains('visible')) cue('rush');
  });
  hello.querySelector('.wave').addEventListener('animationiteration', e => {
    if (e.animationName === 'greet' && hello.classList.contains('visible')) cue('breeze');
  });

  let pauseTimer;
  function quiet() {
    firstClick = null;
    clearTimeout(pauseTimer);
    if (!ctx) return;
    stopSand();
    master.gain.setTargetAtTime(0, ctx.currentTime, .009);
    pauseTimer = setTimeout(() => {
      for (const source of voices) source.stop();
      voices.clear();
      last.clear();
      ctx.suspend();
    }, 65);
  }

  function show(on, text) {
    toggle.setAttribute('aria-pressed', String(on));
    label.textContent = text;
    toggle.title = on ? t('Mute site sound', 'Silenciar el sitio') : t('Turn on site sound', 'Activar el sonido del sitio');
  }

  function playIfReady() {
    if (!enabled || document.hidden || ctx.state !== 'running' || !clips.orbit || !clips.sandstar) return;
    if (!ambience) {
      ambience = voice('orbit', musicVolume, true);
      sand = voice('sandstar', 0, true);
    }
    master.gain.setTargetAtTime(1, ctx.currentTime, .006);
    show(true, t('Sound on', 'Con sonido'));
    if (firstClick && performance.now() - firstClick.time < 250) cue(firstClick.name, firstClick);
    firstClick = null;
  }

  function failed() {
    enabled = false;
    loading = null;
    show(false, t('Retry sound', 'Reintentar'));
    quiet();
  }

  function start() {
    if (!enabled || document.hidden) return;
    clearTimeout(pauseTimer);
    try {
      if (!ctx) {
        ctx = new Audio({latencyHint:'interactive'});
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        ctx.onstatechange = playIfReady;
      }
      if (ctx.state !== 'running') {
        show(false, t('Play sound', 'Activar audio'));
        ctx.resume().then(playIfReady, failed);
      } else playIfReady();
      loading ??= initialize().catch(failed);
    } catch { failed(); }
  }

  toggle.addEventListener('click', () => {
    enabled = toggle.getAttribute('aria-pressed') !== 'true';
    try { localStorage.setItem(preference, enabled ? 'no' : 'yes'); } catch { /* Session only */ }
    if (!enabled) {
      show(false, t('Sound off', 'Sin sonido'));
      quiet();
    } else {
      show(true, t('Loading…', 'Cargando…'));
      start();
    }
  });
  // Autoplay may leave the context suspended until a real gesture.
  function unlock(e) {
    if (!enabled || ctx?.state === 'running' || toggle.contains(e.target) || !e.isTrusted) return;
    if (e.type === 'keydown' && (e.repeat || e.metaKey || e.altKey || e.ctrlKey)) return;
    start();
  }
  for (const type of ['pointerdown','touchend','click','keydown']) {
    document.addEventListener(type, unlock, {capture:true, passive:true});
  }
  document.addEventListener('visibilitychange', () => {
    if (enabled) document.hidden ? quiet() : start();
  });

  // A single continuous grain layer follows the pointer. Smooth the gain
  // between events so that trackpads and fast mice don't retrigger samples.
  const portrait = document.querySelector('.portrait');
  const ink = portrait.querySelector('.portrait-ink');
  let previous, stopTimer;
  function stopSand() {
    clearTimeout(stopTimer);
    previous = null;
    sand?.gain.setTargetAtTime(0, ctx.currentTime, .08);
  }
  function brush(e) {
    if (!active() || !e.isPrimary) return;
    if (e.target.closest('.scarf') || ink.style.opacity === '0') return stopSand();
    const speed = previous ? Math.hypot(e.clientX - previous.x, e.clientY - previous.y) /
      Math.max(1, e.timeStamp - previous.time) : .45;
    previous = {x:e.clientX, y:e.clientY, time:e.timeStamp};
    // A slow brush lets individual grains linger. A fast sweep lifts the pitch gently.
    const energy = Math.min(1, speed / .95);
    sand.gain.setTargetAtTime(.065 + .1 * energy, ctx.currentTime, .04);
    sand.rate.setTargetAtTime(.84 + .22 * energy, ctx.currentTime, .075);
    const across = (e.clientX - innerWidth / 2) / portrait.clientWidth;
    sand.pan?.setTargetAtTime(Math.max(-.58, Math.min(.58, across * 1.25)), ctx.currentTime, .065);
    clearTimeout(stopTimer);
    stopTimer = setTimeout(stopSand, 105);
  }
  portrait.addEventListener('pointermove', brush);
  portrait.addEventListener('pointerdown', brush);
  for (const type of ['pointerleave','pointercancel','pointerup']) portrait.addEventListener(type, stopSand);
  window.addEventListener('blur', stopSand);
  window.addEventListener('scroll', () => { if (previous) stopSand(); }, {passive:true});

  function preview(e) {
    if (!active()) return;
    const target = e.target.closest('nav a, #mobile-links a, .letter, [data-topic]');
    if (!target || target.contains(e.relatedTarget)) return;
    if (target.matches('[data-topic]')) cue('swish', e, .55);
    else cue('key', e, target.matches('.letter') ? .38 : .72);
  }
  document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') preview(e); });
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) preview(e); });
  document.addEventListener('emailcopied', () => cue('spark'));
  document.addEventListener('deskdrag', () => cue('swish', null, .7));
  document.addEventListener('click', e => {
    const target = e.target.closest('button, a, .print, summary');
    if (!target || target === toggle) return;
    if (target.matches('.talk, .threads button, #sales .choices button, .like, [data-note]')) cue('pop', e);
    else if (target.matches('.scarf, .tidy, .reset-day, #branding .choices button, .down')) cue('swish', e);
    else if (target.matches('.times button, a[download], .save[aria-pressed=true]')) cue('spark', e);
    else cue('key', e);
  });
  document.querySelector('.agenda').addEventListener('change', e => {
    cue(document.querySelector('.agenda input:not(:checked)') ? 'pop' : 'spark', e);
  });
  document.querySelector('.controls input').addEventListener('input', e => cue('key', e, .3));
  if (enabled) start();
  else show(false, t('Sound off', 'Sin sonido'));
}
