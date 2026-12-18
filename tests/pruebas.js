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
// Por defecto marca la introducción como vista, para que no tape los botones,
// y borra lo que la app guarda (duraciones, tareas), para que cada grupo empiece
// limpio. Con conservarDatos se simula volver a abrir la página.
// (La página de pruebas y la app comparten localStorage: son del mismo sitio.)
function cargarApp({ conIntro = false, conservarDatos = false } = {}) {
  if (!conservarDatos) {
    Object.keys(localStorage)
      .filter((clave) => clave.startsWith('pomodoro:') && clave !== CLAVE_INTRO)
      .forEach((clave) => localStorage.removeItem(clave));
  }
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

  grupo('Ajustes de duración');
  await cargarApp();
  const elegirDuracion = (modo, valor) => $(`label[for="${modo}-${valor}"]`).click();
  // Escribe en el campo como una persona: 'input' con cada cambio y 'change' al terminar.
  const escribirMinutos = (modo, valor) => {
    const campo = $(`#${modo}-minutos`);
    campo.value = valor;
    campo.dispatchEvent(new w.Event('input', { bubbles: true }));
    campo.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const marcada = (modo) => $(`input[name="duracion-${modo}"]:checked`).value;
  const errorDe = (modo) => [$(`#${modo}-minutos`).getAttribute('aria-invalid'), $(`#${modo}-error`).textContent];

  comprobar('por defecto, Study 25 y Break 5', [marcada('trabajo'), marcada('descanso')], ['25', '5']);
  comprobar('el campo Custom está oculto', $('#trabajo-personalizada').hidden, true);
  comprobar('los ajustes empiezan desbloqueados', [$('#ajustes').disabled, $('#ajustes-nota').hidden], [false, true]);
  elegirDuracion('trabajo', 45);
  comprobar('elegir 45 cambia el reloj y la pestaña al momento', [reloj(), d.title], ['45:00', '45:00 · Focus']);
  elegirDuracion('descanso', 10);
  comprobar('cambiar Break no toca el reloj de Focus', reloj(), '45:00');
  elegirModo('descanso');
  comprobar('en Break, el reloj usa los 10 minutos', reloj(), '10:00');
  elegirModo('trabajo');
  comprobar('se guarda en el navegador', JSON.parse(localStorage.getItem('pomodoro:duraciones')), { trabajo: 45, descanso: 10 });

  elegirDuracion('trabajo', 'otra');
  comprobar('Custom muestra el campo con la duración actual', [$('#trabajo-personalizada').hidden, $('#trabajo-minutos').value], [false, '45']);
  comprobar('el campo tiene etiqueta, límites y el error unido', [
    $('label[for="trabajo-minutos"]').textContent, $('#trabajo-minutos').min, $('#trabajo-minutos').max,
    $('#trabajo-minutos').getAttribute('aria-describedby'),
  ], ['Minutes (1–90)', '1', '90', 'trabajo-error']);
  escribirMinutos('trabajo', '7');
  comprobar('escribir 7 pone el reloj en 07:00', reloj(), '07:00');
  escribirMinutos('trabajo', '0');
  comprobar('0 no vale: error y el reloj no cambia', [...errorDe('trabajo'), reloj()], ['true', 'Enter a whole number from 1 to 90.', '07:00']);
  escribirMinutos('trabajo', '91');
  comprobar('91 tampoco (máximo 90)', [errorDe('trabajo')[0], reloj()], ['true', '07:00']);
  escribirMinutos('trabajo', '2.5');
  comprobar('ni decimales', [errorDe('trabajo')[0], reloj()], ['true', '07:00']);
  escribirMinutos('trabajo', '');
  comprobar('ni vacío', [errorDe('trabajo')[0], reloj()], ['true', '07:00']);
  escribirMinutos('trabajo', '3');
  comprobar('un valor válido quita el error', [...errorDe('trabajo'), reloj()], ['false', '', '03:00']);
  elegirDuracion('descanso', 'otra');
  escribirMinutos('descanso', '31');
  comprobar('Break admite hasta 30', errorDe('descanso'), ['true', 'Enter a whole number from 1 to 30.']);
  escribirMinutos('descanso', '12');
  comprobar('12 minutos de Break sí valen', errorDe('descanso'), ['false', '']);

  pulsarPrincipal();
  comprobar('con el reloj en marcha, los ajustes se bloquean', [$('#ajustes').disabled, $('#ajustes-nota').hidden, $('#ajustes-nota').textContent], [true, false, 'Reset to change']);
  pulsarPrincipal();
  comprobar('en pausa siguen bloqueados', $('#ajustes').disabled, true);
  pulsarReiniciar();
  comprobar('Reset los desbloquea', [$('#ajustes').disabled, $('#ajustes-nota').hidden], [false, true]);
  pulsarPrincipal();
  await avanzar(3 * 60 * 1000);
  comprobar('al terminar, el aviso usa los minutos elegidos', $('#anuncio').textContent,
    "Focus session done. You've brewed 1 pomodoro. Break time, 12 minutes. Press Start when you're ready.");
  comprobar('Break empieza en 12:00 y los ajustes se desbloquean', [reloj(), d.title, $('#ajustes').disabled], ['12:00', "Time's up! 12:00 · Break", false]);

  await cargarApp({ conservarDatos: true });
  comprobar('al volver, se recuerdan las duraciones', [reloj(), marcada('trabajo'), $('#trabajo-minutos').value, marcada('descanso'), $('#descanso-minutos').value],
    ['03:00', 'otra', '3', 'otra', '12']);
  $('#boton-intro').click();
  await esperar(50);
  comprobar('la introducción usa las duraciones elegidas', [...d.querySelectorAll('.intro__paso')].slice(0, 2).map((li) => li.textContent), [
    'Focus for 3 minutes on a single task.',
    'Take a 12-minute break: stretch or pour another coffee.',
  ]);

  localStorage.setItem('pomodoro:duraciones', '{"trabajo": 500, "descanso"');
  await cargarApp({ conservarDatos: true });
  comprobar('si lo guardado está roto, vuelve a 25 y 5', [reloj(), marcada('trabajo'), marcada('descanso')], ['25:00', '25', '5']);

  grupo('Tareas');
  await cargarApp();
  const filas = () => [...d.querySelectorAll('#lista-tareas .tarea:not(.tarea--saliendo)')];
  const nombres = () => filas().map((li) => li.querySelector('.tarea__texto').textContent);
  const fila = (texto) => filas().find((li) => li.querySelector('.tarea__texto').textContent === texto);
  const pulsado = (texto) => fila(texto).querySelector('.tarea__actual').getAttribute('aria-pressed');
  const pomodorosDe = (texto) => fila(texto).querySelector('.tarea__pomodoros-texto').textContent;
  // requestSubmit() envía el formulario igual que pulsar "Add" o Enter en el campo.
  const anadir = (texto) => {
    $('#nueva-tarea').value = texto;
    $('#formulario-tarea').requestSubmit();
  };

  comprobar('sin tareas se ve el estado vacío', [$('#tareas-vacio').hidden, $('#tareas-vacio').textContent, $('#tareas-resumen').hidden],
    [false, 'Nothing on the menu yet. Add your first task.', true]);
  comprobar('el campo tiene su etiqueta', $('label[for="nueva-tarea"]').textContent, 'What do you want to finish?');
  anadir('   ');
  comprobar('no se añaden tareas vacías: error accesible', [filas().length, $('#nueva-tarea').getAttribute('aria-invalid'), $('#nueva-tarea-error').textContent],
    [0, 'true', 'Write a task before adding it.']);
  anadir('Read chapter 3');
  comprobar('añadir una tarea vacía el campo y quita el error', [nombres(), $('#nueva-tarea').value, $('#nueva-tarea').getAttribute('aria-invalid')], [['Read chapter 3'], '', null]);
  comprobar('se anuncia en la región viva', $('#anuncio').textContent, 'Task added: Read chapter 3.');
  comprobar('el estado vacío se oculta y aparece el resumen', [$('#tareas-vacio').hidden, $('#tareas-resumen').hidden, $('#tareas-resumen').textContent],
    [true, false, '0 of 1 done · 0 pomodoros']);
  anadir('Finish slides');
  anadir('<b>Email</b> Ana');
  comprobar('las tareas se añaden en orden', nombres(), ['Read chapter 3', 'Finish slides', '<b>Email</b> Ana']);
  comprobar('los nombres se muestran como texto, no como HTML', fila('<b>Email</b> Ana').querySelector('b'), null);
  const leer = fila('Read chapter 3');
  comprobar('cada fila: casilla con etiqueta, botón actual, borrar con nombre y pomodoros en texto', [
    leer.querySelector('.tarea__check').labels[0].textContent,
    leer.querySelector('.tarea__actual').textContent,
    pulsado('Read chapter 3'),
    leer.querySelector('.tarea__borrar').getAttribute('aria-label'),
    pomodorosDe('Read chapter 3'),
  ], ['Read chapter 3', 'Set as current', 'false', 'Delete task: Read chapter 3', '0 pomodoros']);

  leer.querySelector('.tarea__actual').click();
  comprobar('"Set as current" la marca y aparece "Now brewing"', [pulsado('Read chapter 3'), $('#preparando').hidden, $('#preparando').textContent],
    ['true', false, 'Now brewing: Read chapter 3']);
  fila('Finish slides').querySelector('.tarea__actual').click();
  comprobar('solo hay una actual a la vez', [pulsado('Read chapter 3'), pulsado('Finish slides'), $('#preparando-tarea').textContent], ['false', 'true', 'Finish slides']);
  fila('Finish slides').querySelector('.tarea__actual').click();
  comprobar('pulsarla otra vez la desmarca', [pulsado('Finish slides'), $('#preparando').hidden, $('#anuncio').textContent], ['false', true, 'No current task.']);
  leer.querySelector('.tarea__actual').click();

  pulsarPrincipal();
  await avanzar(25 * 60 * 1000);
  comprobar('terminar Focus suma un pomodoro a la tarea actual (y un grano)', [pomodorosDe('Read chapter 3'), leer.querySelectorAll('.grano').length], ['1 pomodoro', 1]);
  comprobar('el aviso lo menciona', $('#anuncio').textContent,
    "Focus session done. You've brewed 1 pomodoro. Read chapter 3 now has 1 pomodoro. Break time, 5 minutes. Press Start when you're ready.");
  pulsarPrincipal();
  await avanzar(5 * 60 * 1000);
  comprobar('terminar Break no suma', pomodorosDe('Read chapter 3'), '1 pomodoro');
  pulsarPrincipal();
  await avanzar(25 * 60 * 1000);
  comprobar('el resumen cuenta hechas y pomodoros', $('#tareas-resumen').textContent, '0 of 3 done · 2 pomodoros');

  leer.querySelector('.tarea__check').click();
  comprobar('completar: se tacha, deja de ser la actual y se anuncia', [
    leer.classList.contains('tarea--hecha'), $('#preparando').hidden, leer.querySelector('.tarea__actual').hidden, $('#anuncio').textContent,
  ], [true, true, true, 'Done: Read chapter 3. Moved to the end of the list.']);
  await esperar(800);
  comprobar('...y pasa al final de la lista', nombres(), ['Finish slides', '<b>Email</b> Ana', 'Read chapter 3']);
  comprobar('el resumen lo cuenta', $('#tareas-resumen').textContent, '1 of 3 done · 2 pomodoros');
  anadir('Plan week');
  comprobar('las nuevas van antes de las hechas', nombres(), ['Finish slides', '<b>Email</b> Ana', 'Plan week', 'Read chapter 3']);
  fila('Finish slides').querySelector('.tarea__check').click();
  await esperar(800);
  leer.querySelector('.tarea__check').click();
  await esperar(800);
  comprobar('desmarcar una tarea la devuelve con las pendientes', [nombres(), leer.classList.contains('tarea--hecha')],
    [['<b>Email</b> Ana', 'Plan week', 'Read chapter 3', 'Finish slides'], false]);

  fila('Plan week').querySelector('.tarea__borrar').click();
  comprobar('borrar lo anuncia y el foco pasa a la tarea siguiente', [$('#anuncio').textContent, d.activeElement === leer.querySelector('.tarea__check')],
    ['Task deleted: Plan week.', true]);
  await esperar(800);
  comprobar('...y la fila desaparece', [nombres(), d.querySelectorAll('#lista-tareas .tarea').length], [['<b>Email</b> Ana', 'Read chapter 3', 'Finish slides'], 3]);

  await cargarApp({ conservarDatos: true });
  comprobar('al volver, se recuerdan las tareas, su estado y sus pomodoros', [
    nombres(), pomodorosDe('Read chapter 3'), fila('Finish slides').classList.contains('tarea--hecha'),
  ], [['<b>Email</b> Ana', 'Read chapter 3', 'Finish slides'], '2 pomodoros', true]);

  localStorage.setItem('pomodoro:tareas', '{"tareas": [{"id": 1}, {"id": "x", "texto": "  "}, {"id": "y", "texto": "Ok", "pomodoros": -3}], "actual": "x"}');
  await cargarApp({ conservarDatos: true });
  comprobar('lo guardado roto se limpia', [nombres(), pomodorosDe('Ok'), $('#preparando').hidden], [['Ok'], '0 pomodoros', true]);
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
