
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

// Crear una única instancia de Lenis.
const lenis = new Lenis({
    autoRaf: true,
    smoothWheel: true,
    lerp: 0.08,
    wheelMultiplier: 1
});

// Hacer Lenis accesible desde otros scripts.
window.lenis = lenis;

// Sincronizar Lenis con ScrollTrigger.
lenis.on("scroll", ScrollTrigger.update);

// Evitar recuperar posiciones anteriores.
ScrollTrigger.clearScrollMemory("manual");

// Mantener Lenis parado durante el loader.
lenis.stop();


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

// Esta función puede llamarse desde el script del loader
// cuando termine su animación de apertura.

window.activarScrollDespuesDelLoader = function () {

    lenis.start();

    ScrollTrigger.refresh();

};

// Si no existe loader, activar el scroll directamente.
if (!document.querySelector("#loader")) {
    lenis.start();
}


/* =========================================
   5. MODO CLARO Y OSCURO
========================================= */

const raiz = $("html");
const botonClaro = $(".btn-claro");
const botonOscuro = $(".btn-oscuro");

// Actualizar estado visual de los botones.
function actualizarTema() {

    const oscuro = raiz.hasClass("dark");

    botonClaro.attr("aria-pressed", String(!oscuro));
    botonOscuro.attr("aria-pressed", String(oscuro));

}

// Activar modo claro.
botonClaro.on("click", function () {

    raiz.removeClass("dark");

    localStorage.setItem("tema", "claro");

    actualizarTema();

});

// Activar modo oscuro.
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

// Controlar el estado del menú.
function alternarMenu(abrir) {

    if (!menu.length || !botonMenu.length) return;

    menu.attr("data-abierto", String(abrir));

    botonMenu.attr("aria-expanded", String(abrir));

    if (abrir) {
        lenis.stop();
    } else {
        lenis.start();
    }

}

// Abrir y cerrar menú.
botonMenu.on("click", function () {

    const abierto =
        botonMenu.attr("aria-expanded") === "true";

    alternarMenu(!abierto);

});

// Cerrar con Escape.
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
   7. GALERÍA — INTERACCIONES MÓVILES
========================================= */

const galeriaCollageMovil = document.querySelector(
    ".galeria-collage"
);

const tarjetasGaleria = document.querySelectorAll(
    "#galeria .galeria-item"
);

// Detectar dispositivos táctiles.
const consultaMovil = window.matchMedia(
    "(hover: none), (pointer: coarse)"
);

// Guardar la tarjeta que tiene el texto abierto.
let tarjetaActiva = null;


// Cerrar una tarjeta.
function cerrarTarjetaMovil() {

    if (!tarjetaActiva) return;

    tarjetaActiva.classList.remove("movil-activo");

    tarjetaActiva = null;

}


// Abrir una tarjeta.
function abrirTarjetaMovil(tarjeta) {

    // Cerrar la anterior.
    cerrarTarjetaMovil();

    // Abrir la nueva.
    tarjeta.classList.add("movil-activo");

    tarjetaActiva = tarjeta;

}


// Limpiar todas las tarjetas.
function limpiarGaleriaMovil() {

    tarjetasGaleria.forEach((tarjeta) => {

        tarjeta.classList.remove("movil-activo");

    });

    tarjetaActiva = null;

}


// Interacciones táctiles.
if (galeriaCollageMovil) {

    galeriaCollageMovil.addEventListener("click", (e) => {

        // En escritorio no intervenir.
        if (!consultaMovil.matches) return;

        const tarjeta = e.target.closest(".galeria-item");

        // Ignorar clics que no sean sobre tarjetas.
        if (
            !tarjeta ||
            !galeriaCollageMovil.contains(tarjeta)
        ) {
            return;
        }

        // PRIMER TOQUE:
        // Mostrar el texto y evitar abrir el enlace.
        if (tarjetaActiva !== tarjeta) {

            e.preventDefault();

            abrirTarjetaMovil(tarjeta);

            return;

        }

        // SEGUNDO TOQUE:
        // La tarjeta ya está abierta.
        // Permitir que funcione su enlace.
        cerrarTarjetaMovil();

    });


    // Cerrar al tocar fuera de las tarjetas.
    document.addEventListener("click", (e) => {

        if (!consultaMovil.matches) return;

        if (
            !tarjetaActiva ||
            galeriaCollageMovil.contains(e.target)
        ) {
            return;
        }

        cerrarTarjetaMovil();

    });


    // Cerrar con Escape.
    document.addEventListener("keydown", (e) => {

        if (e.key === "Escape") {
            cerrarTarjetaMovil();
        }

    });


    // Limpiar al cambiar de sección mediante un enlace.
    window.addEventListener("hashchange", () => {

        cerrarTarjetaMovil();

    });


    // Limpiar al cambiar de móvil a escritorio.
    consultaMovil.addEventListener("change", (e) => {

        if (!e.matches) {
            limpiarGaleriaMovil();
        }

    });

}


/* =========================================
   8. GALERÍA Y APADRINAMIENTO — GSAP
========================================= */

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

// Comprobar que existen todos los elementos necesarios.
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

    // Calcular recorrido horizontal del carrusel.
    function calcularDistanciaCarrusel() {

        return Math.max(
            0,
            apadrinamientoTrack[0].scrollWidth -
            document.documentElement.clientWidth
        );

    }


    /* -----------------------------------------
       ESTADO INICIAL
    ----------------------------------------- */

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

    // El panel no debe bloquear el hover de la galería
    // mientras todavía está oculto.
    gsap.set(apadrinamiento[0], {
        pointerEvents: "none"
    });


    /* -----------------------------------------
       TIMELINE PRINCIPAL
    ----------------------------------------- */

    timelineGaleria = gsap.timeline({

        scrollTrigger: {

            trigger: galeria[0],

            start: "top top",

            end: () => "+=" + (
                1500 + calcularDistanciaCarrusel()
            ),

            scrub: 1,

            pin: galeriaScroll[0],

            pinSpacing: true,

            anticipatePin: 1,

            invalidateOnRefresh: true

        }

    });


    /* -----------------------------------------
       1. LA IMAGEN CRECE
    ----------------------------------------- */

    timelineGaleria.to(galeriaMarco[0], {

        width: "100vw",
        height: "100svh",
        borderRadius: 0,

        ease: "none",

        duration: 1

    }, 0);


    /* -----------------------------------------
       2. APARECE EL TÍTULO
    ----------------------------------------- */

    timelineGaleria.to(galeriaTitulo[0], {

        autoAlpha: 1,
        y: 0,

        ease: "power3.out",

        duration: 0.6

    }, 0.15);


    /* -----------------------------------------
       3. DESAPARECE EL COLLAGE
    ----------------------------------------- */

    timelineGaleria.to(galeriaCollage[0], {

        autoAlpha: 0,
        scale: 1.05,

        ease: "power2.inOut",

        duration: 0.8

    }, 0.5);


    /* -----------------------------------------
       4. DESAPARECE EL TÍTULO
    ----------------------------------------- */

    timelineGaleria.to(galeriaTitulo[0], {

        autoAlpha: 0,
        y: -30,

        ease: "power2.in",

        duration: 0.5

    }, 0.75);


    /* -----------------------------------------
       5. LA IMAGEN PROTAGONISTA
       OCUPA TODA LA PANTALLA
    ----------------------------------------- */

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
       6. APADRINAMIENTO
    ========================================= */

    timelineGaleria.addLabel("apadrinamiento", 1.15);

    // Activar los eventos del panel justo cuando
    // comienza a aparecer el contenido.
    // Al retroceder el scroll, GSAP revierte este cambio.
    timelineGaleria.set(apadrinamiento[0], {

        pointerEvents: "auto"

    }, "apadrinamiento");

    timelineGaleria.to(apadrinamientoContenido[0], {

        autoAlpha: 1,

        ease: "none",

        duration: 0.3

    }, "apadrinamiento");


    /* -----------------------------------------
       7. DESPLAZAMIENTO HORIZONTAL
       DEL CARRUSEL
    ----------------------------------------- */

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

        if (!timelineGaleria) return;

        const trigger = timelineGaleria.scrollTrigger;

        if (!trigger) return;

        // Punto de aparición del contenido.
        const progreso =
            timelineGaleria.labels.apadrinamiento;

        const progresoTotal =
            progreso / timelineGaleria.duration();

        // Posición real del scroll.
        const posicionDestino =
            trigger.start +
            (trigger.end - trigger.start) * progresoTotal;

        // Desplazamiento hasta apadrinamiento.
        lenis.scrollTo(posicionDestino, {

            duration: 2,

            force: true

        });

    };

} else {

    // Evitar errores si falta alguna sección.
    window.irAApadrinamiento = function () {

        const destino = document.querySelector("#apadrinamiento");

        if (destino) {
            lenis.scrollTo(destino, {
                offset: -20,
                duration: 1.2
            });
        }

    };

}


/* =========================================
   9. NAVEGACIÓN — ENLACES INTERNOS
========================================= */

document.querySelectorAll('#menu a[href^="#"]').forEach((link) => {

    link.addEventListener("click", function (e) {

        const targetId = this.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        e.preventDefault();

        // Cerrar menú.
        alternarMenu(false);

        // Apadrinamiento: reproducir la animación.
        if (targetId === "#apadrinamiento") {

            if (typeof window.irAApadrinamiento === "function") {
                window.irAApadrinamiento();
            }

            return;

        }

        // Resto de secciones.
        lenis.scrollTo(target, {

            offset: -20,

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
   11. ACTUALIZAR MEDIDAS Y SCROLLTRIGGER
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

/* =========================================
   SEAL 3D - HERO STORYBOARD
   AISLADA DEL RESTO DE SECCIONES
========================================= */

const seal = document.querySelector("#seal3d");
const sealMotion = document.querySelector("#seal-motion");
const sealFloat = document.querySelector("#seal-float");
const sealContainer = document.querySelector("#seal-container");

if (seal && sealMotion && sealFloat && sealContainer) {

    function iniciarAnimacionFoca() {

        if (seal.dataset.animacionIniciada === "true") return;
        seal.dataset.animacionIniciada = "true";

        seal.animationName = "animation_0";
        seal.pause();
        seal.currentTime = 0;

        const ancho = () => window.innerWidth;
        const alto = () => window.innerHeight;

        const trayectoria = { progreso: 0 };

        // CURVA DE MOVIMIENTO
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

        // POSICIÓN INICIAL
        gsap.set(sealContainer, {
            autoAlpha: 1
        });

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

        // ACTUALIZAR POSICIÓN
        function actualizarPosicion() {

            const punto = calcularCurva(trayectoria.progreso);

            gsap.set(sealMotion, {
                x: punto.x,
                y: punto.y,
                rotation: gsap.utils.clamp(-10, 10, punto.angulo)
            });
        }

        // MOVIMIENTO LIMITADO AL HOME
        const recorridoFoca = gsap.timeline({

            scrollTrigger: {

                trigger: "#home",

                start: "top top",

                end: "bottom top",

                scrub: 1.2,

                pin: false,

                invalidateOnRefresh: true,

                onEnter: () => {
                    gsap.set(sealContainer, { autoAlpha: 1 });
                },

                onLeave: () => {
                    gsap.set(sealContainer, { autoAlpha: 0 });
                },

                onEnterBack: () => {
                    gsap.set(sealContainer, { autoAlpha: 1 });
                },

                onLeaveBack: () => {
                    gsap.set(sealContainer, { autoAlpha: 0 });
                }

            }

        });

        recorridoFoca.to(trayectoria, {

            progreso: 1,

            duration: 3,

            ease: "none",

            onUpdate: actualizarPosicion

        }, 0);

        recorridoFoca.to(seal, {

            currentTime: 3,

            duration: 3,

            ease: "none"

        }, 0);

        ScrollTrigger.refresh();
    }

    // ESPERAR A QUE EL MODELO ESTÉ CARGADO
    if (seal.loaded) {

        iniciarAnimacionFoca();

    } else {

        seal.addEventListener("load", iniciarAnimacionFoca, {
            once: true
        });

    }
}

/* =========================================
   SEAL 3D — ENCUADRE RESPONSIVE
========================================= */

customElements.whenDefined("model-viewer").then(() => {

    const seal = document.querySelector("#seal3d");

    if (!seal) return;

    function ajustarCamaraFoca() {

        const esMovil = window.matchMedia("(max-width: 767px)").matches;

        if (esMovil) {

            // Alejar la cámara para mostrar la foca completa.
            seal.setAttribute(
                "camera-orbit",
                "270deg 90deg 8m"
            );

        } else {

            // Mantener el encuadre original en escritorio.
            seal.setAttribute(
                "camera-orbit",
                "270deg 90deg 5m"
            );

        }
    }

    ajustarCamaraFoca();

    window.addEventListener("resize", ajustarCamaraFoca);

});