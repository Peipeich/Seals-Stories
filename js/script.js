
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

// Evitar recuperar una posición de scroll anterior.
history.scrollRestoration = "manual";

window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant"
});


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
   GALERÍA + APADRINAMIENTO
========================================= */

gsap.registerPlugin(ScrollTrigger);

// Sincronizar Lenis con ScrollTrigger
lenis.on("scroll", ScrollTrigger.update);

const galeria = $("#galeria");
const galeriaScroll = $(".galeria-scroll");
const galeriaMarco = $(".galeria-marco");
const galeriaCollage = $(".galeria-collage");
const galeriaTitulo = $(".galeria-titulo");
const galeriaProtagonista = $(".galeria-protagonista");
const galeriaImagen = $(".galeria-imagen-principal");

const apadrinamiento = $("#apadrinamiento");
const apadrinamientoContenido = $(".apadrinamiento-contenido");
const apadrinamientoTrack = $(".apadrinamiento-track");


let timelineGaleria = null;

if (
    galeria.length &&
    galeriaScroll.length &&
    galeriaMarco.length &&
    galeriaCollage.length &&
    galeriaTitulo.length &&
    galeriaProtagonista.length &&
    galeriaImagen.length &&
    apadrinamiento.length &&
    apadrinamientoContenido.length &&
    apadrinamientoTrack.length
) {

    // Calcular cuánto debe desplazarse el carrusel
    function calcularDistanciaCarrusel() {

        const track = apadrinamientoTrack[0];

        return Math.max(
            0,
            track.scrollWidth - document.documentElement.clientWidth
        );
    }

    // ESTADO INICIAL
    gsap.set(galeriaMarco[0], {
        width: "94vw",
        height: "86svh",
        borderRadius: "1rem"
    });

    gsap.set(galeriaCollage[0], {
        autoAlpha: 1,
        scale: 1
    });

    gsap.set(galeriaTitulo[0], {
        autoAlpha: 0,
        y: 60
    });

    gsap.set(galeriaProtagonista[0], {
        left: "50%",
        top: "50%",
        width: "18vw",
        height: "42vh",
        xPercent: -50,
        yPercent: -50,
        autoAlpha: 1
    });

    gsap.set(galeriaImagen[0], {
        scale: 1
    });

    gsap.set(apadrinamientoContenido[0], {
        autoAlpha: 0
    });

    gsap.set(apadrinamientoTrack[0], {
        x: 0
    });


    // UNA SOLA TIMELINE PARA TODA LA EXPERIENCIA
    timelineGaleria = gsap.timeline({
        scrollTrigger: {
            trigger: galeria[0],
            start: "top top",
            end: () => "+=" + (
                1500 + calcularDistanciaCarrusel()
            ),
            scrub: 1,
            pin: galeriaScroll[0],
            anticipatePin: 1,
            invalidateOnRefresh: true
        }
    });


    // 1. La imagen crece
    timelineGaleria.to(galeriaMarco[0], {
        width: "100vw",
        height: "100svh",
        borderRadius: 0,
        ease: "none",
        duration: 1
    }, 0);


    // 2. Aparece el título desde abajo
    timelineGaleria.to(galeriaTitulo[0], {
        autoAlpha: 1,
        y: 0,
        ease: "power3.out",
        duration: 0.6
    }, 0.15);


    // 3. Desaparece el collage
    timelineGaleria.to(galeriaCollage[0], {
        autoAlpha: 0,
        scale: 1.05,
        ease: "power2.inOut",
        duration: 0.8
    }, 0.5);


    // 4. Desaparece el título
    timelineGaleria.to(galeriaTitulo[0], {
        autoAlpha: 0,
        y: -30,
        ease: "power2.in",
        duration: 0.5
    }, 0.75);


    // 5. La imagen protagonista ocupa la pantalla
    timelineGaleria.to(galeriaProtagonista[0], {
        left: "0%",
        top: "0%",
        width: "100%",
        height: "100%",
        xPercent: 0,
        yPercent: 0,
        ease: "none",
        duration: 1
    }, 0.5);


    // 6. Aparece el apadrinamiento
    timelineGaleria.addLabel("apadrinamiento", 3);

    timelineGaleria.to(apadrinamientoContenido[0], {
        autoAlpha: 1,
        ease: "none",
        duration: 0.3
    }, "apadrinamiento");


    // 7. Desplazamiento horizontal del carrusel
    timelineGaleria.to(apadrinamientoTrack[0], {
        x: () => -calcularDistanciaCarrusel(),
        ease: "none",
        duration: () => Math.max(
            1,
            calcularDistanciaCarrusel() / 250
        )
    }, 1.5);


    /* =========================================
       IR DIRECTAMENTE A SPONSOR
    ========================================= */

    window.irAApadrinamiento = function () {

        const trigger = timelineGaleria.scrollTrigger;

        if (!trigger) return;

        // Obtener el punto de aparición del contenido
        const progreso = timelineGaleria.labels.apadrinamiento;

        const progresoTotal = progreso / timelineGaleria.duration();

        // Calcular la posición real de scroll
        const posicionDestino = trigger.start +
            (trigger.end - trigger.start) * progresoTotal;

        // Desplazarse hasta el apadrinamiento
        lenis.scrollTo(posicionDestino, {
            duration:  2.5,
            force: true
        });

    };

}


/* =========================================
   ACTUALIZAR MEDIDAS
========================================= */

$(window).on("load", function () {
    ScrollTrigger.refresh();
});

$(window).on("resize", function () {
    ScrollTrigger.refresh();
});


/* =========================================
   TÍTULOS ANIMADOS AL HACER SCROLL
========================================= */

const observerTitulos = new IntersectionObserver((entradas) => {

    entradas.forEach((entrada) => {

        if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
        } else {
            entrada.target.classList.remove("visible");
        }

    });

}, {
    threshold: 0.2
});

document.querySelectorAll(".titulo-animado").forEach((titulo) => {
    observerTitulos.observe(titulo);
});


/* =========================================
   GALLERY - DOUBLE TAP NAVIGATION
========================================= */

$(document).ready(function () {

    $(".galeria-item").on("click", function (e) {

        // Only apply this behaviour on touch devices
        if (window.matchMedia("(hover: none)").matches) {

            const $item = $(this);

            // First tap: show overlay
            if (!$item.hasClass("active")) {

                e.preventDefault();

                $(".galeria-item").removeClass("active");

                $item.addClass("active");

            }

            // Second tap: allow normal navigation

        }

    });

});


/* =========================================
   NAVIGATION — ANCHOR LINKS
========================================= */

document.querySelectorAll('#menu a[href^="#"]').forEach(link => {

    link.addEventListener("click", function (e) {

        const targetId = this.getAttribute("href");
        const target = document.querySelector(targetId);

        if (!target) return;

        e.preventDefault();

        // Cerrar menú móvil
        alternarMenu(false);

        // Sponsor: reproducir la animación de la galería
        if (targetId === "#apadrinamiento") {

            if (typeof window.irAApadrinamiento === "function") {
                window.irAApadrinamiento();
            }

            return;
        }

        // Resto de secciones
        lenis.scrollTo(target, {
            offset: 0,
            duration: 1.2
        });

    });

});
