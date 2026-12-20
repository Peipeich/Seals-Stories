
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

const raiz = $("html");
const botonClaro = $(".btn-claro");
const botonOscuro = $(".btn-oscuro");

// Actualizar el estado visual de los botones
function actualizarTema() {

    const oscuro = raiz.hasClass("dark");

    botonClaro.attr("aria-pressed", String(!oscuro));
    botonOscuro.attr("aria-pressed", String(oscuro));
}

// Activar modo claro
botonClaro.on("click", function () {

    raiz.removeClass("dark");

    localStorage.setItem("tema", "claro");

    actualizarTema();
});

// Activar modo oscuro
botonOscuro.on("click", function () {

    raiz.addClass("dark");

    localStorage.setItem("tema", "oscuro");

    actualizarTema();
});

// Recuperar el tema guardado
const temaGuardado = localStorage.getItem("tema");

if (temaGuardado === "oscuro") {
    raiz.addClass("dark");
} else {
    raiz.removeClass("dark");
}

actualizarTema();


/* =========================================
   NAV MENU
========================================= */

const menu = $("#menu");
const botonMenu = $("#boton-menu");

function alternarMenu(abrir) {

    menu.attr("data-abierto", String(abrir));

    botonMenu.attr("aria-expanded", String(abrir));

    if (abrir) {
        lenis.stop();
    } else {
        lenis.start();
    }
}

// Abrir y cerrar menú
botonMenu.on("click", function () {

    const abierto = botonMenu.attr("aria-expanded") === "true";

    alternarMenu(!abierto);
});

// Cerrar con Escape
$(document).on("keydown", function (e) {

    if (
        e.key === "Escape" &&
        botonMenu.attr("aria-expanded") === "true"
    ) {
        alternarMenu(false);

        botonMenu.trigger("focus");
    }
});

// Cerrar menú al pasar a escritorio
let anchoAnterior = $(window).width();

$(window).on("resize", function () {

    const anchoActual = $(window).width();

    if (anchoActual >= 768 && anchoAnterior < 768) {
        alternarMenu(false);
    }

    anchoAnterior = anchoActual;
});

/* =========================================
   GALERÍA Y TRANSICIÓN A APADRINAMIENTO
========================================= */

gsap.registerPlugin(ScrollTrigger);

// Sincronizar Lenis con ScrollTrigger
lenis.on("scroll", ScrollTrigger.update);


/* =========================================
   GALERÍA: IMÁGENES FLOTANTES
========================================= */

const galeria = $("#galeria");
const galeriaScroll = $(".galeria-scroll");
const galeriaMarco = $(".galeria-marco");
const galeriaCollage = $(".galeria-collage");
const galeriaProtagonista = $(".galeria-protagonista");
const galeriaImagen = $(".galeria-imagen-principal");

if (
    galeria.length &&
    galeriaScroll.length &&
    galeriaMarco.length &&
    galeriaCollage.length &&
    galeriaProtagonista.length &&
    galeriaImagen.length
) {

    // Estado inicial de la fotografía protagonista
    gsap.set(galeriaProtagonista[0], {
        left: "50%",
        top: "50%",
        width: "18vw",
        height: "42vh",
        xPercent: -50,
        yPercent: -50,
        autoAlpha: 1
    });

    // Animación ligada al scroll
    const timelineGaleria = gsap.timeline({
        scrollTrigger: {
            trigger: galeria[0],
            start: "top top",
            end: "+=1500",
            scrub: 1,
            pin: galeriaScroll[0],
            anticipatePin: 1,
            invalidateOnRefresh: true
        }
    });

    // El marco se amplía hasta ocupar toda la pantalla
    timelineGaleria.to(galeriaMarco[0], {
        width: "100vw",
        height: "100svh",
        borderRadius: 0,
        ease: "none",
        duration: 1
    }, 0);

    // Las imágenes flotantes desaparecen
    timelineGaleria.to(galeriaCollage[0], {
        autoAlpha: 0,
        scale: 1.05,
        ease: "power2.inOut",
        duration: 0.6
    }, 0.35);

    // Niko crece hasta ocupar toda la pantalla
    timelineGaleria.to(galeriaProtagonista[0], {
        left: "0%",
        top: "0%",
        width: "100vw",
        height: "100svh",
        xPercent: 0,
        yPercent: 0,
        ease: "none",
        duration: 1
    }, 0.5);

    // La imagen termina ocupando todo el marco
    timelineGaleria.to(galeriaImagen[0], {
        scale: 1,
        ease: "none",
        duration: 1
    }, 0.5);
}


/* =========================================
   APADRINAMIENTO: CARRUSEL HORIZONTAL
========================================= */

const apadrinamiento = $("#apadrinamiento");
const apadrinamientoTrack = $(".apadrinamiento-track");

if (apadrinamiento.length && apadrinamientoTrack.length) {

    // Calcula cuánto debe desplazarse el carrusel
    function calcularDistanciaCarrusel() {
        return Math.max(
            0,
            apadrinamientoTrack[0].scrollWidth - window.innerWidth
        );
    }

    gsap.to(apadrinamientoTrack[0], {
        x: () => -calcularDistanciaCarrusel(),
        ease: "none",

        scrollTrigger: {
            trigger: apadrinamiento[0],
            start: "top top",
            end: () => "+=" + calcularDistanciaCarrusel(),
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true
        }
    });
}


/* =========================================
   ACTUALIZAR MEDIDAS
========================================= */

// Esperar a que las imágenes estén cargadas
$(window).on("load", function () {
    ScrollTrigger.refresh();
});

// Actualizar al cambiar el tamaño de pantalla
$(window).on("resize", function () {
    ScrollTrigger.refresh();
});