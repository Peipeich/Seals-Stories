

/* =========================================
   2. GSAP
========================================= */

if (typeof gsap !== "undefined" &&
    typeof ScrollTrigger !== "undefined") {

    gsap.registerPlugin(ScrollTrigger);

}


/* =========================================
   3. THEME — LIGHT / DARK
========================================= */

const btnClaro = document.querySelector(".btn-claro");
const btnOscuro = document.querySelector(".btn-oscuro");

function cambiarTema(tema) {

    const oscuro = tema === "oscuro";

    document.documentElement.classList.toggle("dark", oscuro);

    localStorage.setItem("tema", tema);

    if (btnClaro) {
        btnClaro.setAttribute("aria-pressed", String(!oscuro));
    }

    if (btnOscuro) {
        btnOscuro.setAttribute("aria-pressed", String(oscuro));
    }

}

const temaGuardado = localStorage.getItem("tema") || "claro";

cambiarTema(temaGuardado);

btnClaro?.addEventListener("click", () => {
    cambiarTema("claro");
});

btnOscuro?.addEventListener("click", () => {
    cambiarTema("oscuro");
});


/* =========================================
   4. MOBILE MENU
========================================= */

const menu = document.getElementById("menu");
const botonMenu = document.getElementById("boton-menu");

function alternarMenu(abrir) {

    if (!menu || !botonMenu) return;

    menu.dataset.abierto = String(abrir);

    botonMenu.setAttribute("aria-expanded", String(abrir));

    if (abrir) {
        lenis.stop();
    } else {
        lenis.start();
    }

}

botonMenu?.addEventListener("click", () => {

    const abierto = menu.dataset.abierto === "true";

    alternarMenu(!abierto);

});

menu?.querySelectorAll("a").forEach(enlace => {

    enlace.addEventListener("click", () => {
        alternarMenu(false);
    });

});

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        alternarMenu(false);
    }

});

window.addEventListener("resize", () => {

    if (window.innerWidth >= 768) {
        alternarMenu(false);
    }

});


/* =========================================
   5. SMOOTH ANCHOR LINKS
========================================= */

document.querySelectorAll('a[href^="#"]').forEach(enlace => {

    enlace.addEventListener("click", event => {

        const destino = document.querySelector(
            enlace.getAttribute("href")
        );

        if (!destino) return;

        event.preventDefault();

        alternarMenu(false);

        lenis.scrollTo(destino, {
            offset: 0,
            duration: 1.2
        });

    });

});


/* =========================================
   6. TITLE REVEAL
========================================= */

const titulos = document.querySelectorAll(".titulo-animado");

if (titulos.length) {

    const observer = new IntersectionObserver((entradas) => {

        entradas.forEach(entrada => {

            if (entrada.isIntersecting) {

                entrada.target.classList.add("visible");

                observer.unobserve(entrada.target);

            }

        });

    }, {
        threshold: 0.15
    });

    titulos.forEach(titulo => {
        observer.observe(titulo);
    });

}
/* =========================================
   MISSION, VISION & VALUES
   FULL VERTICAL MOVEMENT + PAUSE
========================================= */

gsap.registerPlugin(ScrollTrigger);

const mvvSection = document.querySelector("#mvv");
const mvvStage = document.querySelector(".mvv-stage");
const mvvPanels = gsap.utils.toArray("#mvv .mvv-panel");

if (mvvSection && mvvStage && mvvPanels.length) {

    const screenHeight = () => window.innerHeight;

    // Todos empiezan debajo de la pantalla
    gsap.set(mvvPanels, {
        y: () => screenHeight(),
        autoAlpha: 1
    });

    const mvvTimeline = gsap.timeline({
        scrollTrigger: {
            trigger: mvvSection,
            start: "top top",
            end: () => `+=${screenHeight() * mvvPanels.length * 1.5}`,
            pin: mvvStage,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1
        }
    });

    mvvPanels.forEach((panel) => {

        // 1. Entra desde abajo hasta el centro
        mvvTimeline.to(panel, {
            y: 0,
            duration: 0.65,
            ease: "none"
        });

        // 2. Pausa mientras permanece centrado
        mvvTimeline.to(panel, {
            y: 0,
            duration: 0.35,
            ease: "none"
        });

        // 3. Sale completamente por arriba
        mvvTimeline.to(panel, {
            y: () => -screenHeight(),
            duration: 0.65,
            ease: "none"
        });

    });

    window.addEventListener("resize", () => {
        ScrollTrigger.refresh();
    });

}

/* =========================================
   1. RESET SCROLL ON RELOAD
========================================= */

if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

/* =========================================
   2. GSAP + SCROLLTRIGGER
========================================= */

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   3. LENIS — SMOOTH SCROLL
========================================= */

const lenis = new Lenis({
    autoRaf: true,
    smoothWheel: true,
    lerp: 0.08,
    wheelMultiplier: 1
});

// Connect Lenis with ScrollTrigger
lenis.on("scroll", ScrollTrigger.update);

// Reset previous ScrollTrigger scroll memory
ScrollTrigger.clearScrollMemory("manual");

/* =========================================
   4. FORCE SCROLL TO TOP
========================================= */

function resetPageScroll() {
    window.scrollTo(0, 0);

    lenis.scrollTo(0, {
        immediate: true,
        force: true
    });
}

// Reset on normal reload and browser back/forward restoration
window.addEventListener("pageshow", () => {
    resetPageScroll();

    requestAnimationFrame(() => {
        resetPageScroll();
        ScrollTrigger.refresh();
    });
});


/* =========================================
   OUR IMPACT — ANIMATED COUNTERS
========================================= */

const impactSection = document.querySelector("#about-details");

if (impactSection) {

    const impactNumbers = gsap.utils.toArray(
        "#about-details .impact-number"
    );

    let impactAnimated = false;

    const impactTrigger = ScrollTrigger.create({
        trigger: impactSection,
        start: "top 70%",

        onEnter: () => {

            if (impactAnimated) return;

            impactAnimated = true;

            impactNumbers.forEach((number) => {

                const target = Number(number.dataset.count);
                const counter = { value: 0 };

                gsap.to(counter, {
                    value: target,
                    duration: 2.5,
                    ease: "power3.out",

                    onUpdate: () => {
                        number.textContent = Math.round(counter.value);
                    }
                });

            });

        }
    });

}

/* =========================================
   OUR IMPACT — RESPONSIVE SCROLL PAUSE
========================================= */

ScrollTrigger.create({
    trigger: "#about-details",
    start: "top top",

    end: () => window.innerWidth <= 768 ? "+=300" : "+=500",

    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
    invalidateOnRefresh: true
});