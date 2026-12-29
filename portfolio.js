function startPortfolio(es) {
  const t = (en, spanish) => es ? spanish : en;
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const email = $('#address').textContent;
  const statusBox = $('.status');
  let clearStatus;

  function motion(element, frames, duration = 450, delay = 0) {
    if (!reduced.matches) element.animate(frames, {
      duration, delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'
    });
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const dialog = $('dialog');
      const input = $('dialog input');
      input.value = email;
      dialog.showModal();
      input.select();
      return false;
    }
    statusBox.textContent = t('Email copied!', '¡Correo copiado!');
    document.dispatchEvent(new Event('emailcopied'));
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => statusBox.textContent = '', 1900);
    return true;
  }

  all('.copy').forEach(button => {
    button.addEventListener('click', async () => {
      if (!await copyEmail()) return;
      button.textContent = t('Copied', 'Copiado');
      setTimeout(() => button.textContent = t('Copy', 'Copiar'), 1900);
    });
  });

  // The last prompt names the clipboard action before the visitor takes it.
  const lines = es ? [
    ['¿Llamada en frío?', ''],
    ['Bueno, tú llamaste.', 'técnicamente'],
    ['¿Qué necesitas?', 'Te escucho'],
    ['¿Ventas o atención?', 'Puedo con ambas'],
    ['Hablemos.', 'toca para copiar mi correo']
  ] : [
    ['Is this a cold call?', ''],
    ['Okay, you called me.', 'technically'],
    ['What needs attention?', 'I’m listening'],
    ['Sales or support?', 'I can help with both'],
    ['Let’s talk.', 'tap to copy my email']
  ];
  const chat = $('.talk');
  $('.talk span').textContent = lines[0][0];
  let step = 0;
  chat.addEventListener('click', async () => {
    step = (step + 1) % (lines.length + 1);
    const [message, hint] = step === lines.length
      ? [await copyEmail() ? t('Email copied!', '¡Correo copiado!') : t('Here’s my email', 'Aquí está mi correo'), email]
      : lines[step];
    $('.talk span').textContent = message;
    $('.talk small').textContent = hint;
    motion(chat, [{scale:'.9',rotate:'-3deg'},{scale:'1.08',rotate:'7deg'},{scale:'1',rotate:'5deg'}]);
  });

  const scarf = $('.scarf');
  const scarfReply = $('.scarf-reply');
  const fabric = scarf.querySelector('img');
  const scarfLines = es ? ['Mi cuello dijo que no.', '¡Brrr! ¿Ves por qué?', '¡Buen intento, ladrón!'] : ['My neck voted no.', 'Brrr! See? I need it.', 'Nice try, scarf thief!'];
  let scarfTurn = 0, scarfTimer;
  function clearScarfReply() {
    clearTimeout(scarfTimer);
    scarfReply.textContent = '';
  }
  scarf.addEventListener('click', () => {
    clearTimeout(scarfTimer);
    const turn = scarfTurn;
    scarfTurn = (turn + 1) % scarfLines.length;
    scarfReply.textContent = scarfLines[turn];
    scarfTimer = setTimeout(clearScarfReply,3800);
    for (const el of [fabric,scarfReply]) el.getAnimations().forEach(a => a.cancel());
    if (reduced.matches) return;
    motion(scarfReply,[{scale:.76,opacity:0},{scale:1.07,opacity:1},{scale:1}],360);

    // Move the fabric inside the fixed hit area so a second tap always lands.
    if (turn === 1) {
      fabric.animate([
        {transform:'translateY(-4%) rotate(-2deg)'},
        {transform:'translateY(1%) rotate(2deg)'}
      ],{duration:78,iterations:8,direction:'alternate',easing:'ease-in-out'});
    } else {
      const side = turn === 0 ? -1 : 1;
      const tug = (x,y,angle) => 'translate('+side*x+'%,'+y+'%) rotate('+side*angle+'deg)';
      fabric.animate([
        {transform:tug(0,0,0),easing:'ease-out'},
        {transform:tug(16,-16,12),offset:.32,easing:'ease-in'},
        {transform:tug(13,-12,10),offset:.44,easing:'ease-out'},
        {transform:tug(-4,2,-4),offset:.68,easing:'ease-in-out'},
        {transform:tug(1,-2,1.5),offset:.84},
        {transform:tug(0,0,0)}
      ],{duration:770});
    }
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') clearScarfReply();
  });

  const shades = $('.shades');
  shades.addEventListener('click', () => {
    const on = shades.getAttribute('aria-pressed') === 'true';
    shades.setAttribute('aria-pressed', String(!on));
  });

  const spanishWords = ['seguimiento','CRM','primera llamada','B2B','↗','potencial','ideas','diseño','ROI','ventas','cliente','contacto','+1','→'];
  const words = [
    ['follow-up',4,53,-13,2],['CRM',14,65,10,2],['discovery call',21,51,-4,.4],
    ['B2B',10,82,-5,2],['↗',3,72,4,1],['qualified',28,87,12,1],['ideas',37,95,-7,.4],
    ['design',74,50,2,.4],['ROI',85,52,14,2],['pipeline',81,79,-9,1.5],
    ['lead',78,84,12,1],['follow up',92,89,-6,1],['+1',68,93,5,2],['→',5,36,-10,2]
  ];
  words.forEach(([text,x,y,angle,blur],i) => {
    const word = document.createElement('span');
    word.textContent = es ? spanishWords[i] : text;
    Object.assign(word.style,{left:x+'%',top:y+'%',rotate:angle+'deg',filter:'blur('+blur+'px)',opacity:.68-blur*.14,animationDelay:-(i%4)+'s'});
    $('.words').append(word);
  });
  const portrait = $('.portrait');
  $('.pin').addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    portrait.style.setProperty('--turn',(event.clientX / innerWidth - .5)*9+'deg');
    portrait.style.setProperty('--tilt',(.5 - event.clientY / innerHeight)*7+'deg');
  });

  // The dots sit between the pencil drawing and the accessories. Keeping their
  // homes in portrait coordinates also works when the site is opened via file://.
  function setupPortraitInk() {
    const canvas = $('.portrait-ink');
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const navy = getComputedStyle(portrait).getPropertyValue('--blue').trim();
    // Batch similar shades together instead of changing paint for each speck.
    const channels = navy.slice(1).match(/../g).map(hex => parseInt(hex,16));
    const shadesOfInk = Array.from({length:12},(_,i) => {
      const t = i/11;
      return 'rgb('+channels.map(channel => Math.round(channel*t)).join(' ')+')';
    });
    const dots = [];
    const resting = document.createElement('canvas');
    const ink = 'rgba(0,0,0,.32)';
    let enabled = true, dirty = null;
    let width, height, pointer, reach = 0, frame = 0, lastTime = 0;

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = 2;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
      resting.width = canvas.width;
      resting.height = canvas.height;
      const base = resting.getContext('2d');
      base.setTransform(ctx.getTransform());
      base.beginPath();
      dirty = null;
      dots.length = 0;
      // Follow the outline of the hair, tapering into the sketch at the edges.
      const step = Math.max(1.58, width / 202);
      for (let row = 0; row < height; row += step) {
        for (let col = 0; col < width; col += step) {
          const x = col + Math.random() * step;
          const y = row + Math.random() * step;
          const v = y / height;
          if (v < .082 || v > .87) continue;
          const edge = .405 * Math.sqrt(1 - Math.pow(1 - (v-.082)/.69, 2));
          const inset = edge - Math.abs(x / width - .5);
          if (inset < Math.random() * .045 || v > .73 + Math.random() * .14) continue;
          const size = .12 + Math.random()*.19;
          base.moveTo(x+size,y);
          base.arc(x,y,size,0,Math.PI*2);
          dots.push({x,y,homeX:x,homeY:y,size,
            scatter:(Math.random()+Math.random()-1)*.43,
            tint:Math.random() < .14 ? 0 : .74 + Math.random()*.55,
            glow:0, speed:7 + Math.random()*6});
        }
      }
      base.fillStyle = ink;
      base.fill();
      if (enabled) ctx.drawImage(resting,0,0,width,height);
      if (pointer) requestDraw();
    }

    function requestDraw() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function draw(time) {
      const dt = Math.min(.034,(time-lastTime)/1000);
      lastTime = time;
      frame = 0;
      let cx, cy;
      if (pointer) {
        const bounds = canvas.getBoundingClientRect();
        cx = (pointer.x - bounds.left) * width / bounds.width;
        cy = (pointer.y - bounds.top) * height / bounds.height;
        reach = Math.min(1,reach + dt * 7);
      } else reach = 0;
      const radius = Math.min(27.5,width*.0675) * (1 - (1-reach)**3);
      // Reuse the static grain outside the pointer and the returning trail.
      const area = dirty || {left:width,top:height,right:0,bottom:0};
      if (pointer) {
        const extent = radius * 1.68 + 2;
        area.left = Math.min(area.left,Math.floor(cx-extent));
        area.right = Math.max(area.right,Math.ceil(cx+extent));
        area.top = Math.min(area.top,Math.floor(cy-extent));
        area.bottom = Math.max(area.bottom,Math.ceil(cy+extent));
      }
      dirty = null;
      const bands = shadesOfInk.map(() => new Path2D());
      let moving = pointer && reach < 1;
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(resting,0,0,width,height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(area.left,area.top,area.right-area.left,area.bottom-area.top);
      ctx.clip();
      ctx.clearRect(0,0,width,height);
      ctx.beginPath();
      for (const dot of dots) {
        if (dot.homeX < area.left-1 || dot.homeX > area.right+1 ||
            dot.homeY < area.top-1 || dot.homeY > area.bottom+1) continue;
        const prevX = dot.x, prevY = dot.y;
        const pull = reduced.matches ? 1 : dt * dot.speed;
        dot.x += (dot.homeX-dot.x) * pull;
        dot.y += (dot.homeY-dot.y) * pull;
        let intensity = 0;
        if (pointer && radius > 0) {
          const dx = dot.x-cx, dy = dot.y-cy;
          const distance = Math.hypot(dx,dy);
          // Nearby grains follow a shared wavy contour, each with its own offset.
          const angle = Math.atan2(dy,dx);
          const ripple = .105*Math.sin(3*angle+.8) + .065*Math.cos(5*angle);
          const limit = radius * (1 + ripple + dot.scatter);
          if (distance < limit) {
            dot.x = cx + (distance ? dx/distance : 1) * limit;
            dot.y = cy + (distance ? dy/distance : 0) * limit;
          }
          const depth = Math.max(distance,limit)/radius - ripple;
          intensity = Math.min(1,Math.max(0,(1.55-depth)/.56));
        }
        const delta = intensity-dot.glow;
        if (Math.abs(delta) > .012 && !reduced.matches) {
          dot.glow += delta * Math.min(1, dt * (delta > 0 ? 24 : 12));
          moving = true;
        } else dot.glow = intensity;
        if (!intensity && Math.abs(dot.x-dot.homeX) + Math.abs(dot.y-dot.homeY) < .15) {
          dot.x = dot.homeX;
          dot.y = dot.homeY;
        }
        if (Math.abs(prevX-dot.x)+Math.abs(prevY-dot.y) > .005) moving = true;
        if (dot.glow || dot.x !== dot.homeX || dot.y !== dot.homeY) {
          dirty ??= {left:width,top:height,right:0,bottom:0};
          dirty.left = Math.floor(Math.min(dirty.left,dot.homeX-1,dot.x-1));
          dirty.top = Math.floor(Math.min(dirty.top,dot.homeY-1,dot.y-1));
          dirty.right = Math.ceil(Math.max(dirty.right,dot.homeX+1,dot.x+1));
          dirty.bottom = Math.ceil(Math.max(dirty.bottom,dot.homeY+1,dot.y+1));
        }
        const blueMix = Math.min(1,dot.glow*dot.tint);
        const band = Math.round((bands.length-1) * blueMix);
        const path = dot.glow > .06 ? bands[band] : ctx;
        const size = dot.size * (1 + (2.25 - .85 * blueMix) * dot.glow);
        path.moveTo(dot.x + size,dot.y);
        path.arc(dot.x,dot.y,size,0,Math.PI*2);
      }
      if (!moving && !pointer) {
        ctx.drawImage(resting,0,0,width,height);
        ctx.restore();
        return;
      }
      ctx.fillStyle = ink;
      ctx.fill();
      bands.forEach((path,i) => {
        ctx.globalAlpha = 1 - .22 * i / (bands.length-1);
        ctx.fillStyle = shadesOfInk[i];
        ctx.fill(path);
      });
      ctx.restore();
      if (moving) requestDraw();
    }
    function repel(event) {
      if (!enabled || reduced.matches || !event.isPrimary) return;
      if (event.target === scarf) return settle();
      pointer = {x:event.clientX,y:event.clientY};
      requestDraw();
    }
    function settle() {
      if (!pointer) return;
      pointer = null;
      requestDraw();
    }
    portrait.addEventListener('pointermove',repel);
    portrait.addEventListener('pointerdown',repel);
    portrait.addEventListener('pointerup',event => {
      if (event.pointerType !== 'mouse') settle();
    });
    portrait.addEventListener('pointerleave',settle);
    portrait.addEventListener('pointercancel',settle);
    window.addEventListener('blur',settle);
    window.addEventListener('scroll',settle,{passive:true});
    reduced.addEventListener('change',settle);
    new ResizeObserver(resize).observe(canvas);
    return opacity => {
      canvas.style.opacity = opacity;
      if (enabled === (opacity > 0)) return;
      enabled = opacity > 0;
      if (enabled) {
        if (width && height) ctx.drawImage(resting,0,0,width,height);
        return;
      }
      cancelAnimationFrame(frame);
      frame = reach = 0;
      pointer = dirty = null;
      ctx.clearRect(0,0,width,height);
      for (const dot of dots) {
        dot.x = dot.homeX;
        dot.y = dot.homeY;
        dot.glow = 0;
      }
    };
  }
  const setInkOpacity = setupPortraitInk();

  const menu = $('.menu');
  const links = $('#mobile-links');
  const nav = $('nav');
  const items = all('nav a');
  const sections = items.map(a => $(a.hash));
  items.forEach(link => links.append(link.cloneNode(true)));
  function toggleMenu(open) {
    links.hidden = !open;
    menu.setAttribute('aria-expanded',String(open));
    if (open) motion(links,[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],230);
  }
  menu.onclick = () => toggleMenu(links.hidden);
  document.addEventListener('click',event => {
    if (!links.hidden && !menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !links.hidden) {
      toggleMenu(false);
      menu.focus();
    }
  });
  function highlight(link) {
    items.forEach(item => item.classList.toggle('lit',item === link));
    nav.style.setProperty('--on',link ? '1' : '0');
    if (!link) return;
    nav.style.setProperty('--x',link.offsetLeft+'px');
    nav.style.setProperty('--w',link.offsetWidth+'px');
  }
  let active;
  items.forEach(link => {
    link.onpointerenter = link.onfocus = () => highlight(link);
  });
  nav.onpointerleave = nav.onfocusout = () => highlight(active);

  const clamp = n => Math.min(1,Math.max(0,n));
  const home = $('#home');
  const pin = $('.pin');
  const intro = $('.intro');
  const second = $('.second');
  const stage = $('.stage');
  const down = $('.down');
  const header = $('header');
  const signature = $('.signature');
  const greeting = $('.hello');
  let lastScroll = 0;
  function lift(button, amount, angle, height) {
    const eased = amount * amount * (3 - 2 * amount);
    button.style.translate = '0 '+(-height * eased)+'%';
    if (!reduced.matches) button.style.rotate = (angle * eased)+'deg';
    button.style.opacity = 1 - clamp((amount - .58) / .42);
    button.inert = amount > .58;
    button.hidden = amount === 1;
  }
  let pending = false, previousProgress;
  function updateScroll() {
    pending = false;
    const delta = scrollY - lastScroll;
    if (Math.abs(delta) > 4 || scrollY < 90 || reduced.matches) {
      header.classList.toggle('away',delta > 0 && scrollY > 90 && links.hidden && !reduced.matches);
      lastScroll = scrollY;
    }
    const current = items[sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .42)];
    const target = scrollY + innerHeight >= document.documentElement.scrollHeight-3 ? items.at(-1) : current;
    if (target !== active) {
      active = target;
      highlight(active);
    }
    const greetingTop = greeting.getBoundingClientRect().top;
    greeting.classList.toggle('visible', greetingTop < innerHeight * .72 && greetingTop > innerHeight * .12);
    const progress = reduced.matches || home.offsetHeight <= pin.offsetHeight ? 0 : clamp(scrollY / Math.max(1,home.offsetHeight - pin.offsetHeight));
    if (progress === previousProgress) return;
    previousProgress = progress;
    const out = clamp(progress * 3.3);
    const enter = clamp((progress - .56) * 3.5);
    intro.style.opacity = 1 - out;
    intro.style.visibility = out === 1 ? 'hidden' : 'visible';
    second.hidden = enter === 0;
    setInkOpacity(1 - clamp((progress - .25) * 4));
    if (scarfReply.textContent && progress > .02) clearScarfReply();
    intro.style.translate = '0 '+(-out*48)+'px';
    second.style.opacity = enter;
    second.style.translate = '0 '+((1-enter)*44)+'px';
    const hide = clamp(progress * 5);
    for (const label of [signature,chat]) {
      label.style.opacity = 1 - hide;
      label.style.transform = 'translateY('+(-20*hide)+'px)';
    }
    chat.inert = hide === 1;
    down.inert = out === 1;
    lift(scarf,clamp((progress-.02)*2.25),-7,-104);
    lift(shades,clamp((progress-.1)*2.05),10,460);
    stage.style.scale = 1 + .08 * progress;
    stage.style.translate = '-50% '+(-13 * progress)+'%';
    down.style.opacity = 1 - out;
  }
  function requestUpdate() {
    if (!pending) requestAnimationFrame(updateScroll);
    pending = true;
  }
  addEventListener('scroll',requestUpdate,{passive:true});
  addEventListener('resize', () => {
    requestUpdate();
    highlight(active);
    if (innerWidth > 810) toggleMenu(false);
  });
  reduced.addEventListener('change',requestUpdate);
  document.fonts.ready.then(updateScroll);
  updateScroll();

  const replies = es ? [
    ['Se sale de mi presupuesto.', 'Entiendo. ¿Qué esperabas conseguir con el presupuesto que tenías en mente?'],
    ['¿Podemos retomarlo el próximo mes?', 'Claro. ¿Qué cambiaría el próximo mes para que fuera un mejor momento?'],
    ['Ya probamos algo parecido.', '¿Qué les faltó la última vez? Quiero ver si aquí tendríamos el mismo problema.']
  ] : [
    ['It’s more than I planned to spend.', 'I hear you. What were you expecting to get for the budget you had in mind?'],
    ['Can we revisit this next month?', 'Of course. What changes next month that would make it a better time?'],
    ['We tried something similar before.', 'What fell short last time? I’d like to see if we’d run into the same issue.']
  ];
  function choices(id, onChange) {
    const group = all(id+' .choices button');
    group.forEach((button,index) => button.onclick = () => {
      group.forEach(item => item.setAttribute('aria-pressed',String(item === button)));
      onChange(index);
    });
  }
  $('.buyer').textContent = '“'+replies[0][0]+'”';
  $('.answer').textContent = '“'+replies[0][1]+'”';
  choices('#sales', index => {
    [$('.buyer'),$('.answer')].forEach((bubble,i) => {
      bubble.textContent = '“'+replies[index][i]+'”';
      motion(bubble,[{opacity:0,scale:'.88'},{opacity:1,scale:'1'}],330,i*120);
    });
  });
  choices('#branding', index => {
    $('.poster').classList.toggle('quiet',!!index);
    $('.poster span').textContent = es
      ? (index ? 'Un comienzo sin prisa.' : '¡Arriba esa espuma!')
      : (index ? 'A slower start to your day.' : 'Rise and froth.');
  });
  const confirmation = $('.confirmation');
  let lastTime;
  all('.times button').forEach(button => button.onclick = () => {
    lastTime = button;
    $('.times').hidden = true;
    confirmation.hidden = false;
    $('.confirmation b').textContent = (es ? 'Llamada de ejemplo a las ' : 'Sample call at ')+button.textContent;
    $('.confirmation button').focus({preventScroll:true});
    motion(confirmation,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}]);
  });
  $('.confirmation button').onclick = () => {
    confirmation.hidden = true;
    $('.times').hidden = false;
    lastTime.focus({preventScroll:true});
  };

  // Desk positions use percentages so the items stay inside the board after resizing.
  const desk = $('.desk');
  const objects = all('.desk button');
  const narrow = matchMedia('(max-width:720px)');
  const tidy = $('.tidy');
  const found = new Set();
  let neat = false;
  function position(item,x,y,angle) {
    item.style.setProperty('--x',x+'%');
    item.style.setProperty('--y',y+'%');
    item.style.setProperty('--r',angle+'deg');
  }
  function arrange() {
    const cols = narrow.matches ? 2 : 4;
    const angles = [-11,9,-12,8,-9,14,-7,11];
    objects.forEach((item,i) => {
      const row = Math.floor(i/cols);
      const rowLength = Math.min(cols,objects.length-row*cols);
      let x = (i%cols+.5) * 100/rowLength;
      let y = (row+.5) * 100/Math.ceil(objects.length/cols);
      if (!neat) {
        x += [1,-2,2,-1,1,2,-1,-1][i];
        y += [2,-2,2,-1,-1,2,-2,1][i];
      }
      position(item,x,y,neat ? 0 : angles[i]);
    });
    desk.classList.toggle('neat',neat);
    tidy.textContent = neat ? t('Mix it up', 'Mezclar') : t('Tidy up', 'Ordenar');
  }
  arrange();
  narrow.addEventListener('change',arrange);
  tidy.onclick = () => {neat = !neat;arrange()};
  objects.forEach(item => {
    let start, moved;
    item.onpointerdown = e => {
      if (e.button !== 0) return;
      moved = false;
      start = {x:e.clientX,y:e.clientY,left:item.offsetLeft,top:item.offsetTop};
      item.setPointerCapture(e.pointerId);
    };
    item.onpointermove = e => {
      if (!start || !item.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX-start.x, dy = e.clientY-start.y;
      if (!moved && Math.hypot(dx,dy) < 5) return;
      if (!moved) item.dispatchEvent(new Event('deskdrag', {bubbles:true}));
      moved = true;
      item.classList.add('dragging');
      neat = false;
      desk.classList.remove('neat');
      tidy.textContent = t('Tidy up', 'Ordenar');
      const bounded = (n,span,box) => Math.max(span/2,Math.min(box-span/2,n))*100/box;
      position(item,bounded(start.left+dx,item.offsetWidth,desk.clientWidth),
        bounded(start.top+dy,item.offsetHeight,desk.clientHeight),dx/14%18);
    };
    item.onlostpointercapture = () => {
      start = null;
      item.classList.remove('dragging');
    };
    item.onclick = e => {
      if (moved && e.detail) return;
      found.add(item);
      $('output').textContent = item.dataset.note+' ('+found.size+'/'+objects.length+')';
      if (found.size === objects.length) {
        objects.forEach((el,i) => motion(el,[{translate:'-50% -50%'},{translate:'-50% -65%'},{translate:'-50% -50%'}],480,i*65));
      }
      motion(item.firstElementChild,[{transform:'none'},{transform:'translateY(-12px) rotate(12deg)'},{transform:'none'}]);
    };
  });

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      motion(entry.target,[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],620);
      reveal.unobserve(entry.target);
    }
  });
  all('.description > *, .exchange, .booking, .post, #about h2, .desk, #contact h2').forEach(el => reveal.observe(el));

  const nameLink = $('.name');
  const wordsInName = nameLink.textContent.split(' ');
  nameLink.replaceChildren(...wordsInName.map(word => {
    const group = document.createElement('span');
    for (const character of word) {
      const letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = character;
      group.append(letter);
    }
    return group;
  }));

  function setupWalkthrough() {
    const call = $('#practice');
    const audio = $('.screen audio');
    const button = $('.play');
    const range = $('.controls input');
    const label = $('.film-bar span');
    const line = $('.screen p');
    const time = $('.controls time');
    // Cue times are measured on the edited language-specific recordings.
    const cues = es ? [
      [0,'Cliente','La demo les encanta, pero casi nadie compra.'],
      [3.46,'Anika','En la web ofrecen tres planes con funciones muy parecidas.'],
      [7.89,'Anika','¿Qué preguntan justo antes de dejar de responder?'],
      [11.1,'Cliente','Nos preguntan cuál es el mejor plan para su equipo.'],
      [13.85,'Anika','Bueno, ¿y si al final de cada demo recomendamos un plan y medimos las ventas en una semana?']
    ] : [
      [0,'Client','People love the demo, but few buy the product.'],
      [4.57,'Anika','I mean, their pricing page lists three plans with very similar features.'],
      [9.73,'Anika','What do people ask before they go quiet?'],
      [11.93,'Client','They ask which plan fits their team.'],
      [14.3,'Anika','Hmm. Can we end each demo with one recommendation and track sales for a week?']
    ];
    const transcript = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = t('Read the practice call', 'Leer la transcripción');
    transcript.append(summary);
    for (const [,speaker,script] of cues) {
      const paragraph = document.createElement('p');
      paragraph.textContent = speaker+' — '+script;
      transcript.append(paragraph);
    }
    call.append(transcript);

    let current = -1;
    const format = seconds => Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    function render() {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      const total = Math.round(duration);
      const elapsed = audio.ended ? total : Math.min(total, Math.floor(audio.currentTime));
      range.max = duration;
      range.disabled = !duration;
      range.value = audio.currentTime;
      time.textContent = format(elapsed)+' / '+(duration ? format(total) : '–:––');
      range.setAttribute('aria-valuetext',format(elapsed)+t(' of ',' de ')+format(total));
      const next = cues.findLastIndex(([start]) => audio.currentTime >= start);
      if (next !== current && next >= 0) {
        current = next;
        label.textContent = cues[current][1];
        line.textContent = '“'+cues[current][2]+'”';
        motion(line,[{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],170);
      }
      button.textContent = audio.ended ? t('Replay','Repetir') :
        audio.paused ? t('Play','Reproducir') : t('Pause','Pausar');
    }
    for (const event of ['loadedmetadata','durationchange','timeupdate','seeking','play','pause','ended']) {
      audio.addEventListener(event, render);
    }
    function unavailable() {
      button.disabled = true;
      range.disabled = true;
      label.textContent = t('Audio unavailable','Audio no disponible');
      transcript.open = true;
    }
    audio.addEventListener('error', unavailable);
    range.oninput = () => { audio.currentTime = range.valueAsNumber; };
    button.onclick = async () => {
      if (!audio.paused) return audio.pause();
      if (audio.ended) audio.currentTime = 0;
      try { await audio.play(); }
      catch (err) { if (err.name !== 'AbortError') unavailable(); }
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); });
    window.addEventListener('pagehide', () => audio.pause());
    audio.src = es ? call.dataset.esSrc : call.dataset.enSrc;
    render();
  }
  setupWalkthrough();

  const messages = es ? [
    {question:$('.letter-body p').textContent,reply:$('.letter-body p:last-child').textContent},
    {question:'Veo dos cargos en mi tarjeta por el mismo pedido. ¿Me ayudan?',
     reply:'Hola, Leo:\n\nSolo veo un pago confirmado. ¿El otro sigue pendiente? Si ambos aparecen como cobrados, envíame las fechas y hoy mismo lo reviso con facturación.\n\nSaludos,\nAnika'},
    {question:'¿Puedo cambiar la dirección de entrega? Me equivoqué al hacer el pedido.',
     reply:'Hola, Sofía:\n\nPausé el envío de tu pedido. Envíame la dirección correcta y te confirmaré el cambio por aquí.\n\nSaludos,\nAnika'}
  ] : [
    {question:$('.letter-body p').textContent,reply:$('.letter-body p:last-child').textContent},
    {question:'I see two charges on my card for one order. Can you help?',
     reply:'Hi Leo,\n\nI found one completed payment. Is the second charge still pending? If both have posted, please send the dates so I can follow up with billing today.\n\nBest,\nAnika'},
    {question:'Can I change my delivery address? I made a mistake at checkout.',
     reply:'Hi Sofía,\n\nI’ve put your shipment on hold. Please send me the correct address and I’ll confirm the change here.\n\nBest,\nAnika'}
  ];
  const threads = all('.threads button');
  const letter = $('.letter-body');
  threads.forEach((button,index) => {
    button.onclick = () => {
      threads.forEach(item => item.setAttribute('aria-pressed',String(item === button)));
      const {question,reply} = messages[index];
      letter.children[0].textContent = question;
      letter.children[1].textContent = es ? '↳ Respuesta de Anika' : '↳ Anika’s reply';
      letter.children[2].textContent = reply;
      motion(letter,[{opacity:.2,translate:'0 6px'},{opacity:1,translate:'0 0'}],250);
    };
  });
  const tasks = all('.agenda input');
  const notes = es ? [
    'Marqué dos problemas de entrega para el equipo de atención.',
    'Moví la reunión a las 11 a. m. y actualicé las invitaciones.',
    'Registré tres respuestas y programé el seguimiento de mañana.'
  ] : [
    'Flagged two delivery issues for the support team.',
    'Moved the team sync to 11 am and sent updated invites.',
    'Logged three replies and scheduled tomorrow’s follow-ups.'
  ];
  const resetDay = $('.reset-day');
  function updateDay() {
    const done = notes.filter((_,i) => tasks[i].checked);
    const left = tasks.length - done.length;
    const remaining = es
      ? ['¡Todo listo!', '1 tarea pendiente', '2 tareas pendientes', '3 tareas pendientes'][left]
      : (left ? left+' task'+(left===1?'':'s')+' left' : 'All done');
    $('.handoff').textContent = (es ? 'Resumen del día · ' : 'Sample handoff · ')+remaining+'\n'+done.join('\n');
    resetDay.hidden = done.length === 0;
    if (!left && !reduced.matches) celebrate();
  }
  tasks.forEach(task => task.onchange = updateDay);
  updateDay();
  resetDay.onclick = () => {
    all('.confetti').forEach(burst => burst.remove());
    tasks.forEach(task => task.checked = false);
    updateDay();
    tasks[0].focus({preventScroll:true});
  };

  const pauseDesk = $('.pause-desk');
  pauseDesk.onclick = () => {
    const paused = desk.classList.toggle('paused');
    pauseDesk.textContent = paused ? t('Resume motion', 'Reanudar movimiento') : t('Pause motion', 'Pausar movimiento');
    pauseDesk.setAttribute('aria-pressed',String(paused));
  };

  function celebrate() {
    const agenda = $('.agenda');
    const width = agenda.offsetWidth;
    const burst = document.createElement('div');
    burst.className = 'confetti';
    burst.setAttribute('aria-hidden','true');
    agenda.append(burst);
    const gold = ['#b6811f','#e9b648','#ffe58b','#d3982c'];
    for (let i = 0; i < 60; i++) {
      const flake = document.createElement('i');
      flake.style.background = gold[i % gold.length];
      burst.append(flake);
      const x = (Math.random() - .5) * width * 1.6;
      const y = 130 + Math.random() * 220;
      flake.animate([
        {opacity:1,transform:'scale(.4)',easing:'ease-out'},
        {opacity:1,transform:'translate('+x*.75+'px,-'+y+'px) rotate(290deg) rotateY(180deg)',offset:.4,easing:'ease-in'},
        {transform:'translate('+x+'px,210px) rotate(690deg) rotateY(500deg)',opacity:0}
      ],{duration:1100 + Math.random()*650});
    }
    setTimeout(() => burst.remove(),1800);
  }

  // Likes and bookmarks are local to this concept post.
  for (const control of all('.actions button')) {
    const key = 'cahe-daybreak-' + control.className;
    function showState(on) {
      control.setAttribute('aria-pressed',String(on));
      if (control.matches('.like')) $('.likes').textContent = on ? t('Liked by you', 'Te gusta') : '';
    }
    try { showState(localStorage.getItem(key) === 'true'); } catch { showState(false); }
    control.onclick = () => {
      const on = control.getAttribute('aria-pressed') !== 'true';
      showState(on);
      try { localStorage.setItem(key,String(on)); } catch { /* Session only */ }
      motion(control.firstElementChild,[{scale:.8},{scale:1.25},{scale:1}],290);
    };
  }

  // The center of the rail is measured in frame widths, including the gap.
  // Matching sets on both sides keep the nearest copy within reach at the seam.
  const gallery = $('.gallery');
  const rail = $('.rail');
  const prints = $('.prints');
  const courses = all('.course-group button');
  const count = courses.length;
  const pauseRail = $('.pause-rail');
  const detail = $('.course-detail');
  const svgNS = 'http://www.w3.org/2000/svg';
  function artwork(id, wire = false) {
    const svg = document.createElementNS(svgNS,'svg');
    const use = document.createElementNS(svgNS,'use');
    svg.setAttribute('viewBox',wire ? '0 0 160 60' : '0 0 64 52');
    if (wire) {
      svg.classList.add('wire');
      svg.setAttribute('preserveAspectRatio','none');
    }
    use.setAttribute('href','#print-'+id);
    svg.append(use);
    return svg;
  }
  courses.forEach((button,i) => {
    const slot = document.createElement('div');
    const print = document.createElement('div');
    const paper = document.createElement('div');
    const title = document.createElement('strong');
    const provider = document.createElement('small');
    slot.className = 'print-slot';
    print.className = 'print';
    paper.className = 'framed';
    print.dataset.course = i;
    title.textContent = button.textContent;
    provider.textContent = button.parentElement.querySelector('h4').textContent;
    paper.append(artwork(i),title,provider);
    print.append(artwork('wire',true),paper);
    slot.append(print);
    prints.append(slot);
  });
  const originals = [...prints.children];
  for (let copy = 0; copy < 2; copy++) {
    prints.append(...originals.map(slot => slot.cloneNode(true)));
  }

  let center = .35, pitch, selected = null, pinned = null;
  let paused = false, visible = false, frameId = 0, lastFrame = 0, trip;
  const wrap = value => ((value % count) + count) % count;
  function drawRail() {
    prints.style.transform = 'translate3d('+(-(count + .5 + center) * pitch)+'px,0,0)';
  }
  function animateRail(now) {
    frameId = 0;
    if (!visible || document.hidden || reduced.matches) return;
    if (trip) {
      const t = Math.min(1,Math.max(0,(now - trip.start)/440));
      center = wrap(trip.from + trip.distance * (1 - (1-t)**3));
      if (t === 1) trip = null;
    } else if (selected === null && !paused) {
      center = wrap(center + Math.min(now-lastFrame,50)/10500);
    } else return;
    lastFrame = now;
    drawRail();
    frameId = requestAnimationFrame(animateRail);
  }
  function updateRail() {
    const still = paused || selected !== null || !visible || document.hidden || reduced.matches;
    gallery.classList.toggle('still',still);
    if (reduced.matches) {
      trip = null;
      center = selected ?? Math.round(center) % count;
      drawRail();
    } else if (!frameId && visible && !document.hidden && (trip || !still)) {
      lastFrame = performance.now();
      frameId = requestAnimationFrame(animateRail);
    }
  }
  function selectPrint(i) {
    if (i === selected) return;
    selected = i;
    courses.forEach((button,j) => button.setAttribute('aria-pressed',String(j === i)));
    [...prints.children].forEach((slot,j) => slot.classList.toggle('chosen',j % count === i));
    detail.textContent = i === null ? '' : courses[i].dataset.topic;
    trip = i === null ? null : {
      from:center, distance:wrap(i-center+count/2)-count/2, start:performance.now()
    };
    updateRail();
  }
  function pinCourse(i) {
    pinned = pinned === i ? null : i;
    selectPrint(pinned);
    if (pinned !== null) gallery.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  courses.forEach((button,i) => {
    button.onpointerenter = e => {
      if (e.pointerType === 'mouse' && pinned === null) selectPrint(i);
    };
    button.onpointerleave = () => selectPrint(pinned);
    button.onfocus = () => {
      if (button.matches(':focus-visible')) {
        selectPrint(i);
        gallery.scrollIntoView({block:'nearest',inline:'nearest'});
      }
    };
    button.onblur = () => selectPrint(pinned);
    button.onclick = () => pinCourse(i);
  });
  rail.onclick = e => {
    const print = e.target.closest('.print');
    if (print) pinCourse(Number(print.dataset.course));
    else releaseCourse();
  };
  function releaseCourse() {
    pinned = null;
    selectPrint(null);
  }
  document.addEventListener('click', e => {
    if (pinned !== null && !e.target.closest('.course-group button,.print,.pause-rail')) releaseCourse();
  });
  document.addEventListener('keydown',e => {if (e.key === 'Escape') releaseCourse()});
  pauseRail.onclick = () => {
    paused = !paused;
    pauseRail.setAttribute('aria-pressed', String(paused));
    pauseRail.setAttribute('aria-label',paused ? t('Resume gallery', 'Reanudar galería') : t('Pause gallery', 'Pausar galería'));
    pauseRail.querySelector('path').setAttribute('d',paused ? 'M7 5 18 12 7 19Z' : 'M8 6v12M16 6v12');
    if (paused) releaseCourse();
    updateRail();
  };
  new ResizeObserver(([entry]) => {
    pitch = entry.contentRect.width;
    drawRail();
  }).observe(prints.firstElementChild);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) releaseCourse();
    updateRail();
  }).observe(rail);
  reduced.addEventListener('change',updateRail);
  document.addEventListener('visibilitychange',updateRail);
}
