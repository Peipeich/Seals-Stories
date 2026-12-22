
/* =========================================
   LENIS
========================================= */

const lenis = new Lenis({
    autoRaf: true,
    smoothWheel: true,
    lerp: 0.08,
    wheelMultiplier: 1
});

// Lenis permanece parado mientras se muestra el loader.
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

function actualizarTema() {
    const oscuro = raiz.hasClass("dark");

    botonClaro.attr("aria-pressed", String(!oscuro));
    botonOscuro.attr("aria-pressed", String(oscuro));
}

botonClaro.on("click", function () {
    raiz.removeClass("dark");
    localStorage.setItem("tema", "claro");
    actualizarTema();
});

botonOscuro.on("click", function () {
    raiz.addClass("dark");
    localStorage.setItem("tema", "oscuro");
    actualizarTema();
});

// Recuperar el tema guardado.
const temaGuardado = localStorage.getItem("tema");

if (temaGuardado === "oscuro") {
    raiz.addClass("dark");
} else {
    raiz.removeClass("dark");
}

actualizarTema();


/* =========================================
   MENÚ DE NAVEGACIÓN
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

botonMenu.on("click", function () {
    const abierto = botonMenu.attr("aria-expanded") === "true";
    alternarMenu(!abierto);
});

// Cerrar el menú con Escape.
$(document).on("keydown", function (e) {
    if (
        e.key === "Escape" &&
        botonMenu.attr("aria-expanded") === "true"
    ) {
        alternarMenu(false);
        botonMenu.trigger("focus");
    }
});

// Cerrar el menú al cambiar a escritorio.
let anchoAnterior = $(window).width();

$(window).on("resize", function () {
    const anchoActual = $(window).width();

    if (anchoActual >= 768 && anchoAnterior < 768) {
        alternarMenu(false);
    }

    anchoAnterior = anchoActual;
});


/* =========================================
   GALERÍA Y APADRINAMIENTO
========================================= */

gsap.registerPlugin(ScrollTrigger);

// Sincronizar Lenis con ScrollTrigger.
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

    // Calcular el recorrido horizontal real del carrusel.
    function calcularDistanciaCarrusel() {
        const track = apadrinamientoTrack[0];
        const contenedor = apadrinamiento[0];

        if (!track || !contenedor) return 0;

        return Math.max(
            0,
            track.scrollWidth - contenedor.clientWidth
        );
    }

    // Estado inicial de la galería.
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

    // Timeline de la galería y el apadrinamiento.
    timelineGaleria = gsap.timeline({
        scrollTrigger: {
            trigger: galeria[0],
            start: "top top",

            // El recorrido se adapta al ancho real del carrusel.
            end: () => "+=" + (
                1500 + calcularDistanciaCarrusel()
            ),

            scrub: 1,
            pin: galeriaScroll[0],
            anticipatePin: 1,
            invalidateOnRefresh: true
        }
    });

    // La imagen crece hasta ocupar la pantalla.
    timelineGaleria.to(galeriaMarco[0], {
        width: "100vw",
        height: "100svh",
        borderRadius: 0,
        ease: "none",
        duration: 1
    }, 0);

    // Aparece el título.
    timelineGaleria.to(galeriaTitulo[0], {
        autoAlpha: 1,
        y: 0,
        ease: "power3.out",
        duration: 0.6
    }, 0.15);

    // Desaparece el collage.
    timelineGaleria.to(galeriaCollage[0], {
        autoAlpha: 0,
        scale: 1.05,
        ease: "power2.inOut",
        duration: 0.8
    }, 0.5);

    // Desaparece el título.
    timelineGaleria.to(galeriaTitulo[0], {
        autoAlpha: 0,
        y: -30,
        ease: "power2.in",
        duration: 0.5
    }, 0.75);

    // La imagen protagonista ocupa toda la pantalla.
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


    /* =========================================
       APADRINAMIENTO
    ========================================= */

    // Punto exacto en el que aparece el contenido.
    timelineGaleria.addLabel("apadrinamiento", 1.5);

    // Aparece el contenido del apadrinamiento.
    timelineGaleria.to(apadrinamientoContenido[0], {
        autoAlpha: 1,
        ease: "none",
        duration: 0.3
    }, "apadrinamiento");

    // El carrusel empieza a moverse después de aparecer.
    timelineGaleria.to(apadrinamientoTrack[0], {
        x: () => -calcularDistanciaCarrusel(),
        ease: "none",
        duration: () => Math.max(
            1,
            calcularDistanciaCarrusel() / 250
        )
    }, "apadrinamiento+=0.3");


    /* =========================================
       IR DIRECTAMENTE A SPONSOR
    ========================================= */

    window.irAApadrinamiento = function () {
        const trigger = timelineGaleria.scrollTrigger;

        if (!trigger) return;

        const progreso = timelineGaleria.labels.apadrinamiento;

        const progresoTotal =
            progreso / timelineGaleria.duration();

        const posicionDestino =
            trigger.start +
            (trigger.end - trigger.start) * progresoTotal;

        lenis.scrollTo(posicionDestino, {
            duration: 2.5,
            force: true
        });
    };
}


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
   MISSION, VISION & VALUES
========================================= */

const mvvDiagram = document.querySelector(".mvv-diagram");

if (mvvDiagram) {
    const mvvCards = gsap.utils.toArray(
        mvvDiagram.querySelectorAll(".mvv-card")
    );

    if (mvvCards.length === 3) {

        // Estado inicial de las tarjetas.
        gsap.set(mvvCards, {
            autoAlpha: 0,
            xPercent: -50,
            y: 45,
            scale: 0.92
        });

        // Animación progresiva al hacer scroll.
        const mvvTimeline = gsap.timeline({
            scrollTrigger: {
                trigger: mvvDiagram,
                start: "top top",
                end: "+=1200",
                pin: true,
                scrub: 1,
                anticipatePin: 1,
                invalidateOnRefresh: true
            }
        });

        // Aparece Mission.
        mvvTimeline.to(mvvCards[0], {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            ease: "power2.out",
            duration: 1
        });

        // Aparece Vision.
        mvvTimeline.to(mvvCards[1], {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            ease: "power2.out",
            duration: 1
        }, "+=0.15");

        // Aparece Values.
        mvvTimeline.to(mvvCards[2], {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            ease: "power2.out",
            duration: 1
        }, "+=0.15");
    }
}


/* =========================================
   INTERACCIÓN DE LAS TARJETAS MVV
========================================= */

const mvvInteractiveCards = document.querySelectorAll(".mvv-card");

mvvInteractiveCards.forEach((card) => {
    card.addEventListener("click", () => {
        const yaActiva = card.classList.contains("is-active");

        // Cerrar todas las tarjetas.
        mvvInteractiveCards.forEach((otraTarjeta) => {
            otraTarjeta.classList.remove("is-active");
            otraTarjeta.setAttribute("aria-expanded", "false");
        });

        // Activar la tarjeta seleccionada.
        if (!yaActiva) {
            card.classList.add("is-active");
            card.setAttribute("aria-expanded", "true");
        }
    });
});


/* =========================================
   ACTUALIZAR MEDIDAS
========================================= */

// Actualizar después de cargar todos los recursos.
$(window).on("load", function () {
    ScrollTrigger.refresh();
});

$(window).on("resize", function () {
    ScrollTrigger.refresh();
});
