
/* =========================================
   1. CONFIGURACIÓN INICIAL
========================================= */

// Evitar recuperar una posición de scroll anterior.
if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

// Registrar GSAP.
gsap.registerPlugin(ScrollTrigger);


/* =========================================
   2. LENIS — SMOOTH SCROLL
========================================= */

const lenis = new Lenis({
    autoRaf: true,
    smoothWheel: true,
    lerp: 0.08,
    wheelMultiplier: 1
});

// Conectar Lenis con ScrollTrigger.
lenis.on("scroll", ScrollTrigger.update);

// Limpiar memoria de scroll anterior.
ScrollTrigger.clearScrollMemory("manual");

// Comprobar si existe loader.
const loader = document.querySelector("#loader");

let scrollHabilitado = !loader;

// Detener el scroll mientras se muestra el loader.
if (loader) {
    lenis.stop();
} else {
    lenis.start();
}


/* =========================================
   3. RESET SCROLL
========================================= */

function resetPageScroll() {

    window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant"
    });

    lenis.scrollTo(0, {
        immediate: true,
        force: true
    });

}

window.addEventListener("pageshow", () => {

    resetPageScroll();

    requestAnimationFrame(() => {

        resetPageScroll();

        ScrollTrigger.refresh();

    });

});


/* =========================================
   4. FINALIZAR LOADER
========================================= */

// Llamar a esta función cuando termine
// la animación de salida del loader.

window.activarScrollDespuesDelLoader = function () {

    scrollHabilitado = true;

    lenis.start();

    ScrollTrigger.refresh();

};


/* =========================================
   5. MODO CLARO Y OSCURO
========================================= */

const raiz = $("html");
const botonClaro = $(".btn-claro");
const botonOscuro = $(".btn-oscuro");

function actualizarTema() {

    const oscuro = raiz.hasClass("dark");

    botonClaro.attr("aria-pressed", String(!oscuro));
    botonOscuro.attr("aria-pressed", String(oscuro));

}

// Modo claro.
botonClaro.on("click", function () {

    raiz.removeClass("dark");

    localStorage.setItem("tema", "claro");

    actualizarTema();

});

// Modo oscuro.
botonOscuro.on("click", function () {

    raiz.addClass("dark");

    localStorage.setItem("tema", "oscuro");

    actualizarTema();

});

// Recuperar tema guardado.
const temaGuardado = localStorage.getItem("tema");

if (temaGuardado === "oscuro") {
    raiz.addClass("dark");
} else {
    raiz.removeClass("dark");
}

actualizarTema();


/* =========================================
   6. MENÚ DE NAVEGACIÓN
========================================= */

const menu = $("#menu");
const botonMenu = $("#boton-menu");

function alternarMenu(abrir) {

    if (!menu.length || !botonMenu.length) return;

    menu.attr("data-abierto", String(abrir));

    botonMenu.attr("aria-expanded", String(abrir));

    if (abrir) {

        lenis.stop();

    } else if (scrollHabilitado) {

        lenis.start();

    }

}

// Abrir y cerrar menú.
botonMenu.on("click", function () {

    const abierto =
        botonMenu.attr("aria-expanded") === "true";

    alternarMenu(!abierto);

});

// Cerrar menú con Escape.
$(document).on("keydown", function (e) {

    if (
        e.key === "Escape" &&
        botonMenu.attr("aria-expanded") === "true"
    ) {

        alternarMenu(false);

        botonMenu.trigger("focus");

    }

});

// Cerrar menú al pasar a escritorio.
let anchoAnterior = window.innerWidth;

window.addEventListener("resize", () => {

    const anchoActual = window.innerWidth;

    if (anchoActual >= 768 && anchoAnterior < 768) {
        alternarMenu(false);
    }

    anchoAnterior = anchoActual;

});


/* =========================================
   7. GALERÍA — INTERACCIÓN TÁCTIL
========================================= */

const galeria = document.querySelector("#galeria");

if (galeria) {

    const galeriaEsMovil = window.matchMedia(
        "(max-width: 767px), (hover: none) and (pointer: coarse)"
    );

    const galeriaItems = galeria.querySelectorAll(
        ".galeria-item"
    );

    // Cerrar todas las tarjetas.
    function cerrarTarjetasGaleria() {

        galeriaItems.forEach((item) => {
            item.classList.remove("is-active");
        });

    }

    // Gestionar los toques dentro de la galería.
    galeria.addEventListener("click", (e) => {

        if (!galeriaEsMovil.matches) return;

        if (!(e.target instanceof Element)) return;

        const item = e.target.closest(".galeria-item");

        if (!item || !galeria.contains(item)) return;

        const yaActiva = item.classList.contains("is-active");

        // SEGUNDO TOQUE EN LA MISMA TARJETA.
        // Navegar al enlace.
        if (yaActiva) {

            const destino = item.getAttribute("href");

            if (destino) {

                e.preventDefault();

                window.location.assign(destino);

            }

            return;

        }

        // PRIMER TOQUE O TOQUE EN OTRA TARJETA.
        e.preventDefault();

        cerrarTarjetasGaleria();

        item.classList.add("is-active");

    });

    // Tocar fuera de una tarjeta cierra el texto.
    document.addEventListener("click", (e) => {

        if (!galeriaEsMovil.matches) return;

        if (!(e.target instanceof Element)) return;

        const item = e.target.closest(
            "#galeria .galeria-item"
        );

        if (!item) {
            cerrarTarjetasGaleria();
        }

    });

    // Limpiar estados al cambiar entre móvil y escritorio.
    galeriaEsMovil.addEventListener("change", () => {

        cerrarTarjetasGaleria();

    });

}


/* =========================================
   8. GALERÍA Y APADRINAMIENTO
========================================= */

const galeriaScroll = document.querySelector(".galeria-scroll");
const galeriaMarco = document.querySelector(".galeria-marco");
const galeriaCollage = document.querySelector(".galeria-collage");
const galeriaTitulo = document.querySelector(".galeria-titulo");
const galeriaProtagonista = document.querySelector(".galeria-protagonista");
const galeriaImagen = document.querySelector(".galeria-imagen-principal");

const apadrinamiento = document.querySelector("#apadrinamiento");
const apadrinamientoContenido = document.querySelector(".apadrinamiento-contenido");
const apadrinamientoTrack = document.querySelector(".apadrinamiento-track");

let timelineGaleria = null;

if (
    galeria &&
    galeriaScroll &&
    galeriaMarco &&
    galeriaCollage &&
    galeriaTitulo &&
    galeriaProtagonista &&
    galeriaImagen &&
    apadrinamiento &&
    apadrinamientoContenido &&
    apadrinamientoTrack
) {

    /* -----------------------------------------
       CALCULAR RECORRIDO DEL CARRUSEL
    ----------------------------------------- */

    function calcularDistanciaCarrusel() {

        return Math.max(
            0,
            apadrinamientoTrack.scrollWidth -
            apadrinamiento.clientWidth
        );

    }


    /* -----------------------------------------
       ESTADO INICIAL
    ----------------------------------------- */

    gsap.set(galeriaMarco, {
        width: "94vw",
        height: "86svh",
        borderRadius: "1rem"
    });

    gsap.set(galeriaCollage, {
        autoAlpha: 1,
        scale: 1
    });

    gsap.set(galeriaTitulo, {
        autoAlpha: 0,
        y: 60
    });

    gsap.set(galeriaProtagonista, {
        left: "50%",
        top: "50%",
        width: "18vw",
        height: "42vh",
        xPercent: -50,
        yPercent: -50,
        autoAlpha: 1
    });

    gsap.set(galeriaImagen, {
        scale: 1
    });

    gsap.set(apadrinamientoContenido, {
        autoAlpha: 0
    });

    gsap.set(apadrinamientoTrack, {
        x: 0
    });


    /* -----------------------------------------
       TIMELINE PRINCIPAL
    ----------------------------------------- */

    timelineGaleria = gsap.timeline({

        scrollTrigger: {

            trigger: galeria,

            start: "top top",

            end: () => {
                return "+=" + (
                    1800 + calcularDistanciaCarrusel()
                );
            },

            scrub: 1,

            pin: galeriaScroll,

            pinSpacing: true,

            anticipatePin: 1,

            invalidateOnRefresh: true

        }

    });


    /* -----------------------------------------
       1. EXPANSIÓN DE LA IMAGEN
    ----------------------------------------- */

    timelineGaleria.to(galeriaMarco, {

        width: "100vw",
        height: "100svh",
        borderRadius: 0,

        ease: "none",

        duration: 1

    }, 0);


    /* -----------------------------------------
       2. APARECE EL TÍTULO
    ----------------------------------------- */

    timelineGaleria.to(galeriaTitulo, {

        autoAlpha: 1,
        y: 0,

        ease: "power3.out",

        duration: 0.6

    }, 0.15);


    /* -----------------------------------------
       3. DESAPARECE EL COLLAGE
    ----------------------------------------- */

    timelineGaleria.to(galeriaCollage, {

        autoAlpha: 0,
        scale: 1.05,

        ease: "power2.inOut",

        duration: 0.8

    }, 0.5);


    /* -----------------------------------------
       4. DESAPARECE EL TÍTULO
    ----------------------------------------- */

    timelineGaleria.to(galeriaTitulo, {

        autoAlpha: 0,
        y: -30,

        ease: "power2.in",

        duration: 0.5

    }, 0.75);


    /* -----------------------------------------
       5. LA IMAGEN PROTAGONISTA
       OCUPA TODA LA PANTALLA
    ----------------------------------------- */

    timelineGaleria.to(galeriaProtagonista, {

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

    // Punto de aparición del contenido.
    timelineGaleria.addLabel("apadrinamiento", 3);

    // Aparece el contenido.
    timelineGaleria.to(apadrinamientoContenido, {

        autoAlpha: 1,

        ease: "none",

        duration: 0.3

    }, "apadrinamiento");

    // Desplazamiento horizontal del carrusel.
    timelineGaleria.to(apadrinamientoTrack, {

        x: () => -calcularDistanciaCarrusel(),

        ease: "none",

        duration: 2

    }, "apadrinamiento+=0.3");


    /* =========================================
       IR DIRECTAMENTE A APADRINAMIENTO
    ========================================= */

    window.irAApadrinamiento = function () {

        const trigger = timelineGaleria.scrollTrigger;

        if (!trigger) return;

        const progreso =
            timelineGaleria.labels.apadrinamiento;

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
   9. NAVEGACIÓN — ENLACES INTERNOS
========================================= */

document.querySelectorAll('#menu a[href^="#"]').forEach((link) => {

    link.addEventListener("click", function (e) {

        const targetId = this.getAttribute("href");

        // Ignorar enlaces vacíos.
        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        e.preventDefault();

        // Cerrar menú móvil.
        alternarMenu(false);

        // Apadrinamiento: ir al punto de la animación.
        if (targetId === "#apadrinamiento") {

            if (typeof window.irAApadrinamiento === "function") {

                window.irAApadrinamiento();

            } else {

                lenis.scrollTo(target, {
                    offset: 0,
                    duration: 1.2
                });

            }

            return;

        }

        // Resto de secciones.
        lenis.scrollTo(target, {

            offset: 0,

            duration: 1.2

        });

    });

});


/* =========================================
   10. TÍTULOS ANIMADOS AL HACER SCROLL
========================================= */

const titulosAnimados = document.querySelectorAll(
    ".titulo-animado"
);

if (titulosAnimados.length) {

    const observerTitulos = new IntersectionObserver(
        (entradas) => {

            entradas.forEach((entrada) => {

                if (entrada.isIntersecting) {

                    entrada.target.classList.add("visible");

                } else {

                    entrada.target.classList.remove("visible");

                }

            });

        },
        {
            threshold: 0.2
        }
    );

    titulosAnimados.forEach((titulo) => {

        observerTitulos.observe(titulo);

    });

}


/* =========================================
   11. ACTUALIZAR SCROLLTRIGGER
========================================= */

// Refrescar al terminar de cargar los recursos.
window.addEventListener("load", () => {

    ScrollTrigger.refresh();

});

// Refrescar al cambiar el tamaño de pantalla.
let resizeRefresh;

window.addEventListener("resize", () => {

    cancelAnimationFrame(resizeRefresh);

    resizeRefresh = requestAnimationFrame(() => {

        ScrollTrigger.refresh();

    });

});
