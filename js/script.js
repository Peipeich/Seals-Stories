
/* =========================================
   LENIS
========================================= */

const lenis = new Lenis({
  autoRaf: true,
  smoothWheel: true,
  lerp: 0.08,
  wheelMultiplier: 1
});

// Mientras está el loader, Lenis permanece parado.
lenis.stop();


/* =========================================
   MODO OSCURO
========================================= */

const raiz = $('html');
const botonTema = $('#boton-tema');

if (localStorage.getItem('tema') === 'oscuro') {
  raiz.addClass('dark');
}

function actualizarTema() {

  const oscuro = raiz.hasClass('dark');

  botonTema.html(
    oscuro
      ? '<i data-feather="moon"></i>'
      : '<i data-feather="sun"></i>'
  );

  botonTema.attr('aria-pressed', oscuro);

  if (typeof feather !== 'undefined') {
    feather.replace();
  }
}

if (botonTema.length) {

  actualizarTema();

  botonTema.on('click', function () {

    raiz.toggleClass('dark');

    const oscuro = raiz.hasClass('dark');

    localStorage.setItem(
      'tema',
      oscuro ? 'oscuro' : 'claro'
    );

    actualizarTema();

  });
}

/* =========================================
   NAV MENU
========================================= */

const menu = $('#menu');
const botonMenu = $('#boton-menu');

function alternarMenu(abrir) {
  menu.attr('data-abierto', String(abrir));
  botonMenu.attr('aria-expanded', String(abrir));
  if (typeof lenis !== 'undefined') {
    if (abrir) lenis.stop();
    else lenis.start();
  }
}

botonMenu.on('click', function () {
  alternarMenu(botonMenu.attr('aria-expanded') !== 'true');
});

$(document).on('keydown', function (e) {
  if (e.key === 'Escape' && botonMenu.attr('aria-expanded') === 'true') {
    alternarMenu(false);
    botonMenu.trigger('focus');
  }
});

window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) {
  if (e.matches) alternarMenu(false);
});

