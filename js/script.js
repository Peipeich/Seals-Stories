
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
   MODO CLARO Y OSCURO
========================================= */

const raiz = document.documentElement;
const botonClaro = document.querySelector(".btn-claro");
const botonOscuro = document.querySelector(".btn-oscuro");

// Actualizar el estado visual de los botones
function actualizarTema() {
    const oscuro = raiz.classList.contains("dark");

    botonClaro.setAttribute("aria-pressed", String(!oscuro));
    botonOscuro.setAttribute("aria-pressed", String(oscuro));
}

// Activar modo claro
botonClaro.addEventListener("click", () => {
    raiz.classList.remove("dark");
    localStorage.setItem("tema", "claro");
    actualizarTema();
});

// Activar modo oscuro
botonOscuro.addEventListener("click", () => {
    raiz.classList.add("dark");
    localStorage.setItem("tema", "oscuro");
    actualizarTema();
});

// Recuperar el tema guardado
const temaGuardado = localStorage.getItem("tema");

if (temaGuardado === "oscuro") {
    raiz.classList.add("dark");
} else {
    raiz.classList.remove("dark");
}

actualizarTema();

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

