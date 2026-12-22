
/* =========================================
   POSICIÓN INICIAL DE LA PÁGINA
========================================= */

// Evitar que el navegador restaure el último scroll visitado.
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

// Forzar el inicio antes de inicializar el loader.
window.scrollTo(0, 0);

// Bloquear el scroll mientras se muestra el loader.
document.documentElement.style.overflow = "hidden";
document.body.style.overflow = "hidden";


/* =========================================
   ELEMENTOS
========================================= */

const loader = document.querySelector("#loader");
const canvas = document.querySelector("#waterCanvas");
const percentageText = document.querySelector("#percentage");
const loaderInfo = document.querySelector("#loaderInfo");
const waterFallback = document.querySelector("#waterFallback");

if (!loader || !canvas || !percentageText || !loaderInfo || !waterFallback) {
  console.error("No se han encontrado todos los elementos del loader.");
  throw new Error("No se puede iniciar el loader.");
}

let gl = canvas.getContext("webgl", {
  alpha: false,
  antialias: true
});

let program;

let fillLocation;
let timeLocation;
let resolutionLocation;
let backgroundLocation;
let waterLocation;
let highlightLocation;
let ripplesLocation;

// Ocho ondas activas como máximo.
const MAX_RIPPLES = 8;
const rippleData = new Float32Array(MAX_RIPPLES * 4);

let rippleIndex = 0;
let lastPointerX = null;
let lastPointerY = null;
let lastRippleTime = 0;

let progress = 0;
let loaded = false;
let loadingComplete = false;

let liftTarget = 0;
let liftCurrent = 0;

let curtainFinished = false;
let reopening = false;

const startTime = performance.now();


/* =========================================
   COLORES CSS
========================================= */

function getCSSColor(variable) {

  const color = getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();

  const hex = color.replace("#", "");

  return [
    parseInt(hex.substring(0, 2), 16) / 255,
    parseInt(hex.substring(2, 4), 16) / 255,
    parseInt(hex.substring(4, 6), 16) / 255
  ];
}

const backgroundColor = getCSSColor("--color-azuloscuro");
const waterColor = getCSSColor("--color-azulclaro");
const highlightColor = getCSSColor("--color-blanco");


/* =========================================
   VERTEX SHADER
========================================= */

const vertexShaderSource = `
attribute vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;


/* =========================================
   FRAGMENT SHADER
========================================= */

const fragmentShaderSource = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_fill;

uniform vec3 u_background;
uniform vec3 u_water;
uniform vec3 u_highlight;

uniform vec4 u_ripples[8];


float hash(vec2 p) {
  return fract(
    sin(dot(p, vec2(127.1, 311.7)))
    * 43758.5453
  );
}


float noise(vec2 p) {

  vec2 i = floor(p);
  vec2 f = fract(p);

  f = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(
      hash(i),
      hash(i + vec2(1.0, 0.0)),
      f.x
    ),
    mix(
      hash(i + vec2(0.0, 1.0)),
      hash(i + vec2(1.0, 1.0)),
      f.x
    ),
    f.y
  );
}


float fbm(vec2 p) {

  float value = 0.0;
  float amplitude = 0.5;

  for (int i = 0; i < 5; i++) {

    value += noise(p) * amplitude;

    p *= 2.0;
    amplitude *= 0.5;
  }

  return value;
}


// ONDAS DEL RATÓN

float rippleField(vec2 p) {

  float result = 0.0;
  float aspect = u_resolution.x / u_resolution.y;

  for (int i = 0; i < 8; i++) {

    vec4 ripple = u_ripples[i];

    float age = u_time - ripple.z;

    if (age > 0.0 && age < 2.8) {

      vec2 center = ripple.xy;
      center.x *= aspect;

      float distanceToRipple = length(p - center);

      float radius = age * 0.42;

      float ring = sin(
        (distanceToRipple - radius) * 58.0
      );

      float envelope = exp(-age * 1.35);

      float thickness = exp(
        -abs(distanceToRipple - radius) * 13.0
      );

      result += ring * envelope * thickness * ripple.w;
    }
  }

  return result;
}


void main() {

  vec2 uv = gl_FragCoord.xy / u_resolution;

  float t = u_time;

  vec2 p = uv;
  p.x *= u_resolution.x / u_resolution.y;


  // SUPERFICIE

  float waveA = sin(
    p.x * 3.2 + t * 0.55
  ) * 0.010;

  float waveB = sin(
    p.x * 6.7 - t * 0.38 + sin(t * 0.2)
  ) * 0.006;

  float waveC = (
    fbm(vec2(p.x * 2.2, t * 0.10)) - 0.5
  ) * 0.018;


  // INTERACCIÓN DEL RATÓN

  float mouseWave = rippleField(p);


  // BORDE DEL AGUA

  float edgeFade =
    smoothstep(0.0, 0.06, u_fill) *
    (1.0 - smoothstep(0.94, 1.0, u_fill));

  float surface =
    u_fill + (waveA + waveB + waveC) * edgeFade;

  surface += mouseWave * 0.006 * edgeFade;


  // ÁREA DE AGUA

  float mask = step(uv.y, surface);


  // TEXTURA

  vec2 waterUV = p * 2.8;

  float movement1 = fbm(
    waterUV + vec2(t * 0.10, -t * 0.065)
  );

  float movement2 = fbm(
    waterUV * 1.75 + vec2(-t * 0.075, t * 0.11)
  );

  float movement3 = fbm(
    waterUV * 3.2 + vec2(t * 0.045, t * 0.035)
  );


  // DISTORSIÓN

  float rippleX =
    rippleField(p + vec2(0.012, 0.0)) -
    rippleField(p - vec2(0.012, 0.0));

  float rippleY =
    rippleField(p + vec2(0.0, 0.012)) -
    rippleField(p - vec2(0.0, 0.012));

  vec2 distortion = vec2(
    movement1 - movement2 + rippleX * 0.9,
    movement2 - movement3 + rippleY * 0.9
  ) * 0.075;


  // CÁUSTICAS

  vec2 causticUV = p * 5.0 + distortion * 2.2;

  float causticA = sin(
    causticUV.x * 2.1 +
    sin(causticUV.y * 1.8 + t * 0.35) +
    t * 0.28
  );

  float causticB = sin(
    causticUV.y * 2.4 -
    causticUV.x * 1.35 +
    t * 0.24
  );

  float causticPattern = causticA * causticB;

  float caustics = smoothstep(
    0.38,
    0.92,
    causticPattern
  );


  // PROFUNDIDAD

  float depth = smoothstep(
    0.0,
    1.0,
    1.0 - uv.y
  );

  vec3 deepWater = u_water * vec3(0.68, 0.82, 0.94);

  vec3 shallowWater = u_water * vec3(1.08, 1.06, 1.02);

  vec3 waterColor = mix(
    shallowWater,
    deepWater,
    depth * 0.62
  );

  waterColor += (movement1 - 0.5) * 0.075;
  waterColor += (movement3 - 0.5) * 0.025;

  waterColor += caustics * 0.17 * u_highlight;


  // DESTELLOS

  float waveHighlights = smoothstep(
    0.58,
    0.95,
    sin((movement1 + movement2) * 12.0 + t * 0.45)
  );

  waterColor += waveHighlights * 0.045 * u_highlight;


  // REFLEJOS DE SUPERFICIE

  float surfaceDistance = abs(
    uv.y - surface
  );

  float reflection = (
    1.0 - smoothstep(
      0.001,
      0.018,
      surfaceDistance
    )
  ) * edgeFade;

  waterColor = mix(
    waterColor,
    u_highlight,
    reflection * 0.72
  );


  // RESULTADO

  vec3 finalColor = mix(
    u_background,
    waterColor,
    mask
  );

  gl_FragColor = vec4(finalColor, 1.0);
}
`;


/* =========================================
   CREAR SHADERS
========================================= */

function createShader(type, source) {

  const shader = gl.createShader(type);

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {

    console.error(
      "Error compilando shader:",
      gl.getShaderInfoLog(shader)
    );

    gl.deleteShader(shader);

    return null;
  }

  return shader;
}


/* =========================================
   INICIAR WEBGL
========================================= */

function initWebGL() {

  if (!gl) {

    canvas.style.display = "none";
    waterFallback.classList.remove("hidden");

    return false;
  }

  const vertexShader = createShader(
    gl.VERTEX_SHADER,
    vertexShaderSource
  );

  const fragmentShader = createShader(
    gl.FRAGMENT_SHADER,
    fragmentShaderSource
  );

  if (!vertexShader || !fragmentShader) {

    canvas.style.display = "none";
    waterFallback.classList.remove("hidden");

    return false;
  }

  program = gl.createProgram();

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);

  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {

    console.error(
      "Error enlazando programa:",
      gl.getProgramInfoLog(program)
    );

    canvas.style.display = "none";
    waterFallback.classList.remove("hidden");

    return false;
  }

  gl.useProgram(program);


  // GEOMETRÍA

  const vertices = new Float32Array([
    -1, -1,
     1, -1,
    -1,  1,

    -1,  1,
     1, -1,
     1,  1
  ]);

  const buffer = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

  gl.bufferData(
    gl.ARRAY_BUFFER,
    vertices,
    gl.STATIC_DRAW
  );

  const positionLocation = gl.getAttribLocation(
    program,
    "a_position"
  );

  gl.enableVertexAttribArray(positionLocation);

  gl.vertexAttribPointer(
    positionLocation,
    2,
    gl.FLOAT,
    false,
    0,
    0
  );


  // UNIFORMS

  fillLocation = gl.getUniformLocation(program, "u_fill");
  timeLocation = gl.getUniformLocation(program, "u_time");
  resolutionLocation = gl.getUniformLocation(program, "u_resolution");

  backgroundLocation = gl.getUniformLocation(program, "u_background");
  waterLocation = gl.getUniformLocation(program, "u_water");
  highlightLocation = gl.getUniformLocation(program, "u_highlight");

  ripplesLocation = gl.getUniformLocation(
    program,
    "u_ripples[0]"
  );

  resizeCanvas();

  return true;
}


/* =========================================
   CANVAS RESPONSIVE
========================================= */

function resizeCanvas() {

  const pixelRatio = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  canvas.width = window.innerWidth * pixelRatio;
  canvas.height = window.innerHeight * pixelRatio;

  if (gl) {

    gl.viewport(
      0,
      0,
      canvas.width,
      canvas.height
    );
  }
}

window.addEventListener("resize", resizeCanvas);


/* =========================================
   INTERACCIÓN CON EL RATÓN
========================================= */

function addRipple(clientX, clientY, strength = 1) {

  const now = (performance.now() - startTime) / 1000;

  const index = rippleIndex % MAX_RIPPLES;
  const offset = index * 4;

  rippleData[offset] = clientX / window.innerWidth;

  rippleData[offset + 1] =
    1 - clientY / window.innerHeight;

  rippleData[offset + 2] = now;

  rippleData[offset + 3] = strength;

  rippleIndex++;
}


window.addEventListener("pointermove", (event) => {

  if (curtainFinished || reopening) return;

  const x = event.clientX;
  const y = event.clientY;

  if (lastPointerX === null || lastPointerY === null) {

    addRipple(x, y, 0.8);

    lastPointerX = x;
    lastPointerY = y;

    lastRippleTime = performance.now();

    return;
  }

  const dx = x - lastPointerX;
  const dy = y - lastPointerY;

  const distance = Math.sqrt(dx * dx + dy * dy);

  const elapsed = performance.now() - lastRippleTime;

  if (distance > 22 || elapsed > 90) {

    const speed = Math.min(distance / 90, 1.5);

    const strength = 0.65 + speed * 0.45;

    addRipple(x, y, strength);

    lastPointerX = x;
    lastPointerY = y;

    lastRippleTime = performance.now();
  }

}, { passive: true });


window.addEventListener("pointerleave", () => {

  lastPointerX = null;
  lastPointerY = null;

});


/* =========================================
   PROGRESO DE CARGA
========================================= */

function updateProgress() {

  if (!loaded) {

    progress += Math.max(
      (90 - progress) * 0.025,
      0.025
    );

    progress = Math.min(progress, 90);

  } else {

    progress += Math.max(
      (100 - progress) * 0.035,
      0.025
    );

    if (progress >= 99.8) {

      progress = 100;
      loadingComplete = true;

      loaderInfo.style.opacity = "1";
    }
  }

  percentageText.textContent = Math.floor(progress);

  if (!gl) {
    waterFallback.style.height = `${progress}%`;
  }

  requestAnimationFrame(updateProgress);
}


// Detectar carga real

if (document.readyState === "complete") {

  loaded = true;

} else {

  window.addEventListener("load", () => {
    loaded = true;
  });
}


/* =========================================
   ANIMACIÓN PRINCIPAL
========================================= */

function render() {

  const currentTime =
    (performance.now() - startTime) / 1000;


  // DIBUJAR AGUA

  if (gl && program) {

    gl.useProgram(program);

    gl.uniform1f(fillLocation, progress / 100);

    gl.uniform1f(timeLocation, currentTime);

    gl.uniform2f(
      resolutionLocation,
      canvas.width,
      canvas.height
    );

    gl.uniform3fv(backgroundLocation, backgroundColor);
    gl.uniform3fv(waterLocation, waterColor);
    gl.uniform3fv(highlightLocation, highlightColor);

    gl.uniform4fv(ripplesLocation, rippleData);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }


  // MOVER PERSIANA

  liftCurrent += (
    liftTarget - liftCurrent
  ) * 0.12;

  loader.style.transform =
    `translate3d(0, ${-liftCurrent * 100}%, 0)`;


  // FINALIZAR APERTURA

  if (
    !curtainFinished &&
    !reopening &&
    liftTarget >= 1 &&
    liftCurrent >= 0.995
  ) {

    finishCurtain();
  }


  // FINALIZAR CIERRE

  if (
    reopening &&
    liftCurrent <= 0.005
  ) {

    finishReopening();
  }

  requestAnimationFrame(render);
}


/* =========================================
   ABRIR EL HOME
========================================= */

function finishCurtain() {

  if (curtainFinished) return;

  curtainFinished = true;

  liftCurrent = 1;
  liftTarget = 1;

  loader.style.transform =
    "translate3d(0, -100%, 0)";

  // Asegurar que la página empieza desde el principio.
  window.scrollTo(0, 0);

  // Sincronizar también la posición interna de Lenis.
  if (typeof lenis !== "undefined") {
    lenis.scrollTo(0, {
      immediate: true,
      force: true
    });
  }

  document.body.style.overflow = "";
  document.documentElement.style.overflow = "";

  // Iniciar Lenis después de fijar la posición.
  if (typeof lenis !== "undefined") {
    lenis.start();
  }
}


/* =========================================
   VOLVER A MOSTRAR EL LOADER
========================================= */

function reopenLoader() {

  if (!curtainFinished || reopening) return;

  reopening = true;
  curtainFinished = false;

  // Detener Lenis antes de bloquear el scroll.
  if (typeof lenis !== "undefined") {
    lenis.stop();
  }

  // Recuperar el loader.
  loader.style.display = "block";

  liftCurrent = 1;
  liftTarget = 1;

  loader.style.transform =
    "translate3d(0, -100%, 0)";

  document.body.style.overflow = "hidden";
  document.documentElement.style.overflow = "hidden";

  loaderInfo.style.opacity = "0";

  // Animar el agua hacia abajo.
  requestAnimationFrame(() => {
    liftTarget = 0;
  });
}


function finishReopening() {

  if (!reopening) return;

  reopening = false;

  liftCurrent = 0;
  liftTarget = 0;

  loader.style.transform =
    "translate3d(0, 0, 0)";

  loaderInfo.style.opacity = "1";
}


/* =========================================
   CONTROL DE SCROLL CON RUEDA
========================================= */

function handleWheel(event) {

  if (!curtainFinished) {

    event.preventDefault();

    if (!loadingComplete || reopening) return;

    // Bajar: levantar persiana.
    if (event.deltaY > 0) {

      liftTarget = Math.min(
        liftTarget +
        event.deltaY / (window.innerHeight * 0.85),
        1
      );
    }

    // Subir: volver a cubrir.
    if (event.deltaY < 0) {

      liftTarget = Math.max(
        liftTarget +
        event.deltaY / (window.innerHeight * 0.85),
        0
      );
    }
  }
}

window.addEventListener("wheel", handleWheel, {
  passive: false
});


/* =========================================
   DETECTAR SCROLL HACIA ARRIBA EN HOME
========================================= */

function detectHomeScrollUp(event) {

  if (!curtainFinished) return;

  if (
    event.deltaY < 0 &&
    window.scrollY <= 1
  ) {

    event.preventDefault();
    event.stopImmediatePropagation();

    reopenLoader();
  }
}

window.addEventListener("wheel", detectHomeScrollUp, {
  passive: false,
  capture: true
});


/* =========================================
   TOUCH MÓVIL
========================================= */

let touchStartY = 0;

window.addEventListener("touchstart", (event) => {

  touchStartY = event.touches[0].clientY;

}, { passive: true });


window.addEventListener("touchmove", (event) => {

  const currentY = event.touches[0].clientY;

  const delta = touchStartY - currentY;


  // HOME: volver al loader al deslizar hacia arriba.

  if (
    curtainFinished &&
    window.scrollY <= 1 &&
    delta < 0
  ) {

    event.preventDefault();

    reopenLoader();

    touchStartY = currentY;

    return;
  }


  // LOADER: controlar la persiana.

  if (!curtainFinished && loadingComplete) {

    event.preventDefault();

    if (!reopening) {

      liftTarget = Math.max(
        0,
        Math.min(
          1,
          liftTarget +
          delta / (window.innerHeight * 0.85)
        )
      );
    }
  }

  touchStartY = currentY;

}, { passive: false });


/* =========================================
   TECLADO
========================================= */

window.addEventListener("keydown", (event) => {

  if (!loadingComplete || reopening) return;

  if (curtainFinished) {

    if (
      window.scrollY <= 1 &&
      (
        event.code === "ArrowUp" ||
        event.code === "PageUp"
      )
    ) {

      event.preventDefault();

      reopenLoader();
    }

    return;
  }

  if (
    event.code === "Space" ||
    event.code === "ArrowDown" ||
    event.code === "PageDown"
  ) {

    event.preventDefault();

    liftTarget = Math.min(
      liftTarget + 0.15,
      1
    );
  }

  if (event.code === "ArrowUp") {

    event.preventDefault();

    liftTarget = Math.max(
      liftTarget - 0.15,
      0
    );
  }
});


/* =========================================
   INICIAR
========================================= */

// Reafirmar la posición inicial antes de iniciar las animaciones.
window.scrollTo(0, 0);

const webglReady = initWebGL();

if (!webglReady) {
  waterFallback.classList.remove("hidden");
}

requestAnimationFrame(updateProgress);
requestAnimationFrame(render);
