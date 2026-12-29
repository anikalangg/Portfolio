// Apply the selected copy before navigation, gallery clones and speech bubbles are built.
function localizeSpanish() {
  const one = selector => document.querySelector(selector);
  const each = (selector, values, apply = (el, value) => el.textContent = value) =>
    document.querySelectorAll(selector).forEach((el, i) => apply(el, values[i]));
  const text = (selector, value) => { one(selector).textContent = value; };
  const label = (selector, value) => { one(selector).setAttribute('aria-label', value); };
  const last = (el, value) => { el.lastChild.textContent = value; };

  document.title = 'Anika Lang — Atención al cliente, asistencia virtual, ventas y citas';
  one('meta[name="description"]').content = 'Conoce cómo trabajo en ventas, atención al cliente, asistencia virtual y gestión de citas. Descubre mi estudio creativo, Cahé Designs.';
  text('.skip', 'Ir al contenido');
  label('.logo', 'Anika Lang, volver al inicio');
  label('nav', 'Navegación principal');
  label('.menu', 'Menú');
  each('nav a', ['Atención', 'Asistencia', 'Ventas', 'Citas', 'Diseño', 'Sobre mí', 'Contacto']);
  for (const button of document.querySelectorAll('.copy')) {
    button.textContent = 'Copiar';
    button.setAttribute('aria-label','Copiar correo');
  }
  label('.sound','Sonido del sitio');
  text('.sound-label','Sin sonido');
  one('.intro h1').innerHTML = 'Ayud<i class="spark-o">o</i>,<br><span>vendo <em>y</em> <i class="swash">c</i>reo.</span>';
  text('.intro p','Ventas, atención al cliente, asistencia virtual y diseño.');
  one('.second').innerHTML = 'Así es<br><span>mi día a día.</span>';
  label('.stage','Retrato interactivo');
  one('.face').alt = 'Retrato a lápiz de Anika Lang';
  label('.scarf','Intenta quitarme la bufanda');
  label('.shades','Poner o quitar los lentes');
  one('.signature').firstChild.textContent = '¡Hola! Soy Anika Lang.';
  label('.down','Ir a atención al cliente');

  one('#support h2').innerHTML = 'Atención<br> al cliente.';
  text('#support .description p','Cuando me escribe un cliente, reviso su pedido y respondo a su pregunta. Si necesito investigar algo más, le digo a qué hora volveré a escribirle.');
  text('#support .note','Abre un correo de ejemplo');
  label('.mailbox','Ejemplo de bandeja de entrada');
  one('.mail-title span').previousSibling.textContent = 'Entrada ';
  text('.mail-title span','3 conversaciones');
  each('.threads button',['¿Dónde está mi pedido?', '¿Me cobraron dos veces?', 'Cambiar mi dirección'], last);
  text('.letter-body p','El rastreo no ha cambiado desde el martes. ¿Se perdió mi paquete?');
  text('.letter-body strong','↳ Respuesta de Anika');
  text('.letter-body p:last-child','Hola, Maya:\n\nLamento la demora. Ya le pedí a la empresa de envíos que localice tu paquete. Hoy te escribo antes de las 4 p. m. con una actualización.\n\nSaludos,\nAnika');

  one('#assistant h2').innerHTML = 'Asistencia<br> virtual.';
  text('#assistant .description p','Organizo el correo, reservo tiempo en la agenda y dejo por escrito quién se encarga de cada tarea y para cuándo. Al cerrar el día, envío un resumen breve.');
  text('#assistant .note','Marca una tarea para ver mis notas');
  text('.agenda h3','Mi lunes');
  each('.agenda label',[' Marcar correos urgentes',' Resolver un cruce de horarios',' Actualizar la lista de contactos'],last);
  text('.reset-day','Volver a empezar');

  text('#sales h2','Cierre de ventas.');
  text('#sales .description p','Antes de la llamada, reviso el sitio del cliente, sus reseñas y la competencia. Le pregunto qué ha probado y qué le gustaría cambiar. Luego escucho para entender qué le hace dudar.');
  text('#sales .note','Elige una objeción');
  label('#sales .choices','Elige una objeción de venta');
  each('#sales .choices button',['Precio','Momento','Confianza']);
  label('.reel','Ejemplo de llamada de ventas');
  text('.film-bar b','Una llamada de ventas');
  text('.film-bar span','Simulación');
  label('.screen','Llamada de práctica');
  label('.controls input','Tiempo de la llamada en segundos');
  text('.play','Reproducir');
  text('.reel .note','De la investigación al siguiente paso');

  one('#setting h2').innerHTML = 'Gestión<br> de citas.';
  text('#setting .description p','Pregunto qué motivó la consulta y si una llamada sería útil. Cuando acordamos la hora, le paso el contexto al equipo de ventas para que el cliente no tenga que repetirlo todo.');
  text('#setting .note','Elige una hora para ver mis notas');
  text('.booking strong','Llamada inicial');
  text('.booking>p','Martes · 20 minutos · Hora de Guatemala');
  each('.times button',['10:00 a. m.','1:30 p. m.','4:00 p. m.']);
  text('.confirmation p','Notas para el equipo de ventas');
  text('.confirmation div','El próximo mes lanza un programa de mentoría. Necesita ayuda para retomar el contacto con quienes ya mostraron interés.');
  text('.confirmation button','Elegir otra hora');
  text('.zoom b','Llamada por Zoom');
  last(one('.zoom div'),'5 min para presentarnos, 10 para hablar de objetivos y 5 para acordar los próximos pasos.');

  one('#branding h2').innerHTML = 'Identidad de marca,<br> marketing y diseño web.';
  text('#branding .description p','En Cahé Designs le doy voz a cada marca a través de su logotipo, sus campañas en redes y su sitio web. Aquí tienes dos formas de presentar la misma cafetería.');
  text('#branding .note','Un café con leche, dos estilos');
  label('#branding .choices','Elige el estilo de la marca');
  each('#branding .choices button',['Alegre','Sereno']);
  label('.post','Propuesta de Instagram para Daybreak');
  text('.account span','Ver perfil ↗');
  one('.poster img').alt = 'Café con leche con una hoja dibujada en la espuma';
  text('.poster span','¡Arriba esa espuma!');
  label('.like','Me gusta esta propuesta');
  label('.actions a','Enviar un mensaje a Cahé Designs por Instagram');
  label('.actions a+a','Compartir Cahé Designs por correo');
  const share = one('.actions a+a');
  share.href = share.href.replace('Daybreak%20by','Daybreak%20de');
  label('.save','Guardar la propuesta en este dispositivo');
  last(one('.post p'),' Dos formas de despertar. Propuesta de identidad visual para la cafetería Daybreak.');
  text('.socials h3','Trabajemos juntos.');
  one('.socials p').firstChild.textContent = 'Para proyectos de marca, marketing o diseño web, escríbeme a ';
  last(one('.socials p'),' o mándame un mensaje por Instagram.');

  text('.hello h2','Sobre mí.');
  text('.bio','Soy Anika Lang, tengo 19 años y soy de la Ciudad de Guatemala. Estudio Ingeniería Administrativa y dirijo Cahé Designs. Trabajo en español e inglés y busco un puesto remoto de medio tiempo en atención al cliente o apoyo al equipo de ventas.');
  text('.cv h3','Descarga mi CV');
  each('.cv a',['Atención al cliente y asistencia virtual','Ventas y gestión de citas'],(el, role) => {
    el.firstChild.textContent = role + ' ';
    el.href = el.dataset.esHref;
    el.hreflang = 'es';
  });
  text('.cv+p','Arrastra los objetos o toca uno para conocer su historia.');
  each('.desk button', [
    ['Agenda azul marino','Aquí guardo mis ideas. A algunas hasta les pongo fecha.'],
    ['Café frío','Me gusta el café con hielo. O, mejor dicho, el hielo con un poquito de café.'],
    ['MacBook color luz de estrella','Mi MacBook es color luz de estrella. Mis pestañas abiertas ya forman una galaxia.'],
    ['Cámara Lumix','Con mi Lumix, ir a la tienda de la esquina parece un verano de 2008.'],
    ['Audífonos JBL Soundgear cafés','Con mis JBL escucho la música y también el chisme.'],
    ['Vela de vainilla y canela','Huele a que horneé algo. Fue la vela.'],
    ['Birkenstock Tokyo','Me gusta andar cómoda y que mis zapatos no salgan volando. Gracias, correa trasera.'],
    ['Bolsa Longchamp','En algún rincón de esta Longchamp está el bálsamo labial que acabo de volver a comprar.']
  ], (el,[name,note]) => {
    el.setAttribute('aria-label', name);
    el.dataset.note = note;
  });
  text('.desk-tools output','Ocho cosas por descubrir');
  text('.pause-desk','Pausar movimiento');

  text('#training h2','Formación.');
  each('#training>div:first-child p',[
    'Mi lengua materna es el español. Obtuve 103 puntos en el TOEFL (inglés C1).',
    'En 2025 me gradué con el mejor promedio de mi promoción. Ahora estudio Ingeniería Administrativa.'
  ]);
  text('#plans-title','Certificaciones');
  text('.course-group:last-child h4','Cursa');
  each('.course-group button', [
    ['Inbound','Cómo atraer clientes al responder las preguntas que ya se hacen.'],
    ['Ventas inbound','Cómo orientar una llamada de ventas según los objetivos y los plazos de cada cliente.'],
    ['Ventas sin fricción','Cómo detectar qué retrasa una venta desde la primera conversación hasta la decisión.'],
    ['Búsqueda de Google Ads','Cómo conectar cada anuncio con lo que buscan las personas.'],
    ['Certificación de Google Analytics','Cómo seguir el recorrido de una persona en un sitio web antes de que compre.'],
    ['Protocolos de atención y servicio al cliente','Cómo atender consultas por chat y correo, registrar cada caso y dar seguimiento a los reclamos.']
  ],(button,[title,topic]) => {
    button.textContent = title;
    button.dataset.topic = topic;
  });
  text('.rail-controls .note','Elige un curso');
  label('.pause-rail','Pausar galería');
  text('#contact h2','Hablemos.');
  text('#contact>p','¿Buscas a alguien que dé seguimiento a tus clientes, cierre ventas o mantenga a tu equipo organizado?');
  text('#contact .note','Ciudad de Guatemala · UTC−6 · Español e inglés');
  label('.name','Anika Lang, volver al inicio');
  text('footer a:last-child','Volver arriba ↑');
  label('dialog','Copiar el correo manualmente');
  text('dialog p','Copia mi correo manualmente');
  label('dialog input','Correo electrónico');
  text('dialog button','Listo');
}

function enterPortfolio(lang, fromWelcome) {
  const spanish = lang === 'es';
  document.documentElement.lang = lang;
  const change = document.querySelector('.switch-language');
  const compact = matchMedia('(max-width:810px)');
  function placeSwitch() {
    const target = document.querySelector(compact.matches ? 'header .email' : '.sound');
    target.before(change);
  }
  compact.addEventListener('change', placeSwitch);
  placeSwitch();
  if (spanish) {
    localizeSpanish();
    change.lang = change.hreflang = 'en';
    change.setAttribute('aria-label','Switch to English');
    change.querySelector('span').textContent = 'English';
    change.href = '?lang=en';
  }
  change.addEventListener('click', () => {
    const sections = Array.from(document.querySelectorAll('main>section[id]'));
    const current = sections.findLast(el => el.getBoundingClientRect().top <= innerHeight * .45);
    change.hash = current?.id || 'home';
  });
  document.querySelector('#welcome').remove();
  document.documentElement.classList.remove('choosing');
  startPortfolio(spanish);
  startSound(spanish);
  if (fromWelcome) document.querySelector('main').focus({preventScroll:true});
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor) anchor.scrollIntoView({behavior:'instant'});
}

const requestedLanguage = new URLSearchParams(location.search).get('lang');
if (['en','es'].includes(requestedLanguage)) enterPortfolio(requestedLanguage, false);
else document.querySelectorAll('#welcome button').forEach(button => {
  button.addEventListener('click', () => enterPortfolio(button.dataset.lang, true), {once:true});
});
