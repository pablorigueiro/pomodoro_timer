/*
  pruebas.js: pruebas automáticas de la lógica del temporizador.

  Cómo funciona:
  - Carga la app real en un <iframe> (una "ventana" dentro de esta página).
  - Sustituye su función ahora() por un reloj falso que se puede adelantar.
    Así se comprueba un pomodoro de 25 minutos en menos de un segundo.
  - Pulsa los botones con .click() y compara lo que se ve con lo esperado.
  - Cada grupo de pruebas empieza con la app recién cargada, para que no se mezclen.

  Lo que NO puede comprobar (ver docs/05-pruebas.md): si el sonido se oye bien,
  el teclado real, lectores de pantalla ni la pestaña de verdad en segundo plano.
*/

'use strict';

const marco = document.getElementById('app');
const listaResultados = document.getElementById('resultados');
const resumen = document.getElementById('resumen');

let total = 0;
let fallos = 0;
let desfase = 0;   // milisegundos que se ha "adelantado" el reloj falso
let w;             // window de la app
let d;             // document de la app

// ------------------------------------------------------------
// Herramientas
// ------------------------------------------------------------

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

const CLAVE_INTRO = 'pomodoro:intro-vista';

// Carga la app de cero y le pone el reloj falso y el espía de sonido.
// Por defecto marca la introducción como vista, para que no tape los botones.
// (La página de pruebas y la app comparten localStorage: son del mismo sitio.)
function cargarApp({ conIntro = false } = {}) {
  if (conIntro) {
    localStorage.removeItem(CLAVE_INTRO);
  } else {
    localStorage.setItem(CLAVE_INTRO, 'si');
  }
  return new Promise((resolver) => {
    marco.onload = () => {
      w = marco.contentWindow;
      d = w.document;
      desfase = 0;

      // Reloj falso: app.js pide la hora con ahora(); la cambiamos por una hora
      // congelada que solo avanza cuando la prueba llama a avanzar(). Así el
      // resultado no depende de lo rápido o lento que vaya cada navegador.
      const inicio = w.performance.now();
      w.ahora = () => inicio + desfase;

      // Espía de sonido: apunta la frecuencia de cada nota que suena.
      w.__notas = [];
      if (w.AudioContext) {
        const crearOriginal = w.AudioContext.prototype.createOscillator;
        w.AudioContext.prototype.createOscillator = function () {
          const oscilador = crearOriginal.call(this);
          const startOriginal = oscilador.start.bind(oscilador);
          oscilador.start = (cuando) => {
            w.__notas.push(Math.round(oscilador.frequency.value));
            startOriginal(cuando);
          };
          return oscilador;
        };
      }
      resolver();
    };
    marco.src = `../index.html?t=${Date.now()}`; // ?t= evita que se reutilice la copia anterior
  });
}

// Adelanta el reloj falso y deja que la app lo note (comprueba cada 250 ms).
async function avanzar(ms) {
  desfase += ms;
  await esperar(400);
}

const $ = (selector) => d.querySelector(selector);
const pulsarPrincipal = () => $('#boton-principal').click();
const pulsarReiniciar = () => $('#boton-reiniciar').click();
const elegirModo = (modo) => $(`label[for="modo-${modo}"]`).click();
const reloj = () => $('#reloj').textContent;
const estadoApp = () => d.body.dataset.estado;
const modoApp = () => d.body.dataset.modo;
const contador = () => $('#contador').textContent;
const aviso = () => d.body.dataset.aviso ?? null;

function grupo(nombre) {
  const li = document.createElement('li');
  li.className = 'grupo';
  li.textContent = nombre;
  listaResultados.append(li);
}

function comprobar(nombre, real, esperado) {
  total++;
  const bien = JSON.stringify(real) === JSON.stringify(esperado);
  if (!bien) fallos++;
  const li = document.createElement('li');
  li.className = bien ? 'ok' : 'fallo';
  li.textContent = bien
    ? `${nombre}`
    : `${nombre}: salió ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`;
  listaResultados.append(li);
}

// ------------------------------------------------------------
// Pruebas (agrupadas por criterio de docs/01-mvp.md)
// ------------------------------------------------------------

async function pruebas() {
  grupo('1. Estado inicial');
  await cargarApp();
  comprobar('el reloj muestra 25:00', reloj(), '25:00');
  comprobar('el modo es Trabajo', modoApp(), 'trabajo');
  comprobar('el radio marcado es Trabajo', $('input[name="modo"]:checked').value, 'trabajo');
  comprobar('las etiquetas de modo están en inglés', [...d.querySelectorAll('.selector-modo label')].map((l) => l.textContent), ['Focus', 'Break']);
  comprobar('la página está en inglés (lang="en")', d.documentElement.lang, 'en');
  comprobar('Reset y el contador en inglés', [$('#boton-reiniciar').textContent, $('.contador').textContent], ['Reset', 'Pomodoros brewed today: 0']);
  comprobar('el botón principal dice Start', $('#boton-principal').textContent, 'Start');
  comprobar('Reiniciar está deshabilitado', $('#boton-reiniciar').disabled, true);
  comprobar('el título de la pestaña es "25:00 · Focus"', d.title, '25:00 · Focus');
  comprobar('el contador empieza en 0', contador(), '0');

  grupo('1. Cuenta atrás');
  pulsarPrincipal();
  await esperar(300);
  comprobar('estado corriendo', estadoApp(), 'corriendo');
  comprobar('el botón dice Pause', $('#boton-principal').textContent, 'Pause');
  comprobar('el selector de modo se bloquea', $('#selector-modo').disabled, true);
  comprobar('Reiniciar se habilita', $('#boton-reiniciar').disabled, false);
  await avanzar(60000);
  comprobar('tras 1 minuto muestra 24:00', reloj(), '24:00');
  comprobar('el datetime de <time> es PT24M0S', $('#reloj').getAttribute('datetime'), 'PT24M0S');
  comprobar('el título se actualiza', d.title, '24:00 · Focus');
  await avanzar(1000);
  comprobar('un segundo después muestra 23:59 (formato MM:SS)', reloj(), '23:59');

  grupo('3. Pausar y continuar');
  pulsarPrincipal();
  await esperar(50);
  comprobar('estado pausado', estadoApp(), 'pausado');
  comprobar('el botón dice Resume', $('#boton-principal').textContent, 'Resume');
  await avanzar(10 * 60000);
  comprobar('en pausa el tiempo no corre', reloj(), '23:59');
  pulsarPrincipal();
  await avanzar(1000);
  comprobar('al continuar sigue desde donde iba', reloj(), '23:58');

  grupo('3. Iniciar dos veces no acelera el reloj');
  await cargarApp();
  w.iniciar();
  w.iniciar();
  w.iniciar();
  await avanzar(5000);
  comprobar('tras 5 s con 3 llamadas a iniciar(): 24:55', reloj(), '24:55');

  grupo('3. Reiniciar');
  pulsarReiniciar();
  await esperar(50);
  comprobar('vuelve a 25:00', reloj(), '25:00');
  comprobar('queda parado (estado inicial)', estadoApp(), 'inicial');
  comprobar('Reiniciar vuelve a deshabilitarse', $('#boton-reiniciar').disabled, true);
  comprobar('el foco pasa al botón principal', d.activeElement.id, 'boton-principal');
  comprobar('reiniciar no suma pomodoros', contador(), '0');

  grupo('2, 4 y 5. Fin del trabajo');
  pulsarPrincipal();
  await avanzar(25 * 60000);
  comprobar('cambia a modo Descanso', modoApp(), 'descanso');
  comprobar('el radio marcado es Descanso', $('input[name="modo"]:checked').value, 'descanso');
  comprobar('muestra 05:00', reloj(), '05:00');
  comprobar('no arranca solo (estado inicial)', estadoApp(), 'inicial');
  comprobar('el contador sube a 1', contador(), '1');
  comprobar('suenan dos notas que suben', w.__notas, [659, 988]);
  comprobar('aviso visual activo (data-aviso)', aviso(), 'fin');
  comprobar('el título avisa', d.title, "Time's up! 05:00 · Break");
  comprobar('se anuncia para lectores de pantalla',
    $('#anuncio').textContent, "Focus session done. You've brewed 1 pomodoro. Break time, 5 minutes. Press Start when you're ready.");
  await avanzar(60000);
  comprobar('el aviso sigue hasta la siguiente acción', aviso(), 'fin');

  grupo('2, 4 y 5. Fin del descanso');
  w.__notas = [];
  pulsarPrincipal();
  await esperar(50);
  comprobar('al iniciar se quita el aviso', aviso(), null);
  comprobar('el título ya no avisa', d.title.startsWith("Time's up!"), false);
  await avanzar(5 * 60000);
  comprobar('vuelve a modo Trabajo', modoApp(), 'trabajo');
  comprobar('muestra 25:00', reloj(), '25:00');
  comprobar('terminar un descanso no suma', contador(), '1');
  comprobar('suenan dos notas que bajan', w.__notas, [988, 659]);
  comprobar('se anuncia el fin del descanso',
    $('#anuncio').textContent, "Break's over. Focus time, 25 minutes. Press Start when you're ready.");

  grupo('5. El contador solo suma trabajos completos');
  elegirModo('descanso');
  await esperar(50);
  comprobar('cambiar de modo a mano quita el aviso', aviso(), null);
  comprobar('cambiar de modo a mano no suma', contador(), '1');
  elegirModo('trabajo');
  pulsarPrincipal();
  await avanzar(25 * 60000);
  comprobar('segundo pomodoro: contador a 2', contador(), '2');
  comprobar('el anuncio usa plural', $('#anuncio').textContent.includes("You've brewed 2 pomodoros."), true);

  grupo('Casos límite');
  await cargarApp();
  pulsarPrincipal();
  await avanzar(60000);
  pulsarPrincipal(); // pausa
  elegirModo('descanso');
  await esperar(50);
  comprobar('en pausa se puede cambiar de modo y carga 05:00', reloj(), '05:00');
  comprobar('cambiar de modo en pausa deja el reloj parado', estadoApp(), 'inicial');
  comprobar('cambiar de modo en pausa no suma', contador(), '0');
  pulsarPrincipal();
  await avanzar(2 * 60000);
  w.cambiarModo('trabajo'); // aunque el selector está bloqueado, la lógica también lo impide
  await esperar(50);
  comprobar('con el reloj corriendo no se puede cambiar de modo', modoApp(), 'descanso');

  grupo('Introducción (onboarding)');
  await cargarApp({ conIntro: true });
  const dialogo = () => $('#intro');
  comprobar('la primera visita abre la introducción', dialogo().open, true);
  comprobar('el reloj de la app sigue en 25:00 detrás', reloj(), '25:00');
  comprobar('el foco empieza en la propia introducción', d.activeElement.id, 'intro');
  comprobar('la introducción tiene 4 pasos', d.querySelectorAll('.intro__paso').length, 4);
  comprobar('los pasos dicen las duraciones elegidas', [...d.querySelectorAll('.intro__paso')].slice(0, 2).map((li) => li.textContent), [
    'Focus for 25 minutes on a single task.',
    'Take a 5-minute break: stretch or pour another coffee.',
  ]);
  comprobar('título de la introducción', $('#intro-titulo').textContent, 'A timer to focus, slowly.');
  // La cuenta del trabajo va de 0,72 s a 2,22 s y la del descanso empieza a los 2,52 s.
  await esperar(2400);
  comprobar('a mitad de escena el reloj del vaso ya contó hasta 25:00', $('#intro-reloj').textContent, '25:00');
  comprobar('el vaso de la intro tiene hielo en Focus', $('#intro-vaso').hasAttribute('data-hielo'), true);
  // "Let's brew" aparece a los 6,3 s.
  await esperar(4500);
  comprobar('al final el vaso está en descanso, 05:00', [$('#intro-vaso').dataset.modo, $('#intro-reloj').textContent], ['descanso', '05:00']);
  comprobar("al final se ve el botón Let's brew", w.getComputedStyle($('#intro-empezar')).visibility, 'visible');
  $('#intro-empezar').click();
  await esperar(900);
  comprobar("Let's brew cierra la introducción", dialogo().open, false);
  comprobar('se recuerda que ya se vio', localStorage.getItem(CLAVE_INTRO), 'si');
  comprobar('el foco pasa a Start', d.activeElement.id, 'boton-principal');

  await cargarApp({ conIntro: false });
  comprobar('en la siguiente visita no se abre', $('#intro').open, false);
  $('#boton-intro').click();
  await esperar(50);
  comprobar('"How it works" la vuelve a abrir', $('#intro').open, true);
  $('#intro-saltar').click();
  await esperar(900);
  comprobar('"Skip" la cierra', $('#intro').open, false);
  comprobar('la app sigue intacta (25:00, Focus, contador 0)', [reloj(), modoApp(), contador()], ['25:00', 'trabajo', '0']);
}

// ------------------------------------------------------------
// Ejecutar y mostrar el resumen
// ------------------------------------------------------------

pruebas()
  .catch((error) => {
    fallos++;
    comprobar(`error inesperado: ${error.message}`, false, true);
  })
  .finally(() => {
    resumen.textContent = fallos === 0
      ? `Todo correcto: ${total} comprobaciones superadas.`
      : `${fallos} de ${total} comprobaciones han fallado.`;
    document.title = fallos === 0 ? `✔ ${total} pruebas · Pomodoro` : `✘ ${fallos} fallos · Pomodoro`;
    document.body.dataset.resultado = fallos === 0 ? 'ok' : 'fallo';
  });
