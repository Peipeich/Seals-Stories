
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
    const timelineGaleria = gsap.timeline({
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
    timelineGaleria.to(apadrinamientoContenido[0], {
        autoAlpha: 1,
        ease: "none",
        duration: 0.3
    }, 1.15);

    // 7. Desplazamiento horizontal del carrusel
    timelineGaleria.to(apadrinamientoTrack[0], {
        x: () => -calcularDistanciaCarrusel(),
        ease: "none",
        duration: () => Math.max(
            1,
            calcularDistanciaCarrusel() / 250
        )
    }, 1.5);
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
   SEAL 3D - HERO STORYBOARD
   CURVA FLUIDA Y ENTRADA DESDE FUERA
========================================= */

const seal = document.querySelector("#seal3d");
const sealMotion = document.querySelector("#seal-motion");
const sealFloat = document.querySelector("#seal-float");

if (seal && sealMotion && sealFloat) {

    function iniciarAnimacionFoca() {

        if (seal.dataset.animacionIniciada === "true") return;
        seal.dataset.animacionIniciada = "true";

        // Control de la animación 3D
        seal.animationName = "animation_0";
        seal.pause();
        seal.currentTime = 0;

        const ancho = () => window.innerWidth;
        const alto = () => window.innerHeight;

        // =====================================
        // CURVA DE MOVIMIENTO
        // =====================================

        const trayectoria = { progreso: 0 };

        function calcularCurva(t) {

            const p0 = {
                x: -ancho() * 1.05,
                y: alto() * 0.18
            };

            const p1 = {
                x: -ancho() * 0.45,
                y: -alto() * 0.18
            };

            const p2 = {
                x: ancho() * 0.48,
                y: -alto() * 0.18
            };

            const p3 = {
                x: ancho() * 1.20,
                y: alto() * 0.50
            };

            const u = 1 - t;

            const x =
                Math.pow(u, 3) * p0.x +
                3 * Math.pow(u, 2) * t * p1.x +
                3 * u * Math.pow(t, 2) * p2.x +
                Math.pow(t, 3) * p3.x;

            const y =
                Math.pow(u, 3) * p0.y +
                3 * Math.pow(u, 2) * t * p1.y +
                3 * u * Math.pow(t, 2) * p2.y +
                Math.pow(t, 3) * p3.y;

            const dx =
                3 * Math.pow(u, 2) * (p1.x - p0.x) +
                6 * u * t * (p2.x - p1.x) +
                3 * Math.pow(t, 2) * (p3.x - p2.x);

            const dy =
                3 * Math.pow(u, 2) * (p1.y - p0.y) +
                6 * u * t * (p2.y - p1.y) +
                3 * Math.pow(t, 2) * (p3.y - p2.y);

            const angulo = Math.atan2(dy, dx) * (180 / Math.PI);

            return { x, y, angulo };
        }

        // =====================================
        // POSICIÓN INICIAL
        // =====================================

        gsap.set(sealMotion, {
            x: () => -ancho() * 1.05,
            y: () => alto() * 0.18,
            rotation: 0,
            scale: 0.9,
            transformOrigin: "center center"
        });

        gsap.set(sealFloat, {
            y: 0,
            rotation: 0
        });

        // =====================================
        // ACTUALIZAR POSICIÓN
        // =====================================

        function actualizarPosicion() {

            const punto = calcularCurva(trayectoria.progreso);

            gsap.set(sealMotion, {
                x: punto.x,
                y: punto.y,
                rotation: gsap.utils.clamp(
                    -10,
                    10,
                    punto.angulo
                )
            });
        }

        // =====================================
        // MOVIMIENTO LIGADO AL SCROLL
        // =====================================

        const recorridoFoca = gsap.timeline({
            scrollTrigger: {
                trigger: "#home",
                start: "top top",
                end: "+=2400",
                pin: true,
                scrub: 1.2,
                anticipatePin: 1,
                invalidateOnRefresh: true
            }
        });

        // Recorrido continuo por una sola curva
        recorridoFoca.to(trayectoria, {
            progreso: 1,
            duration: 3,
            ease: "none",
            onUpdate: actualizarPosicion
        }, 0);

        // Sincronizar la natación del modelo
        recorridoFoca.to(seal, {
            currentTime: 3,
            duration: 3,
            ease: "none"
        }, 0);

        ScrollTrigger.refresh();
    }

    // Esperar a que el modelo esté cargado
    if (seal.loaded) {
        iniciarAnimacionFoca();
    } else {
        seal.addEventListener("load", iniciarAnimacionFoca, {
            once: true
        });
    }
}
