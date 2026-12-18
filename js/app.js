/*
  app.js: lógica del Pomodoro Timer.

  Idea general:
  - Todo lo que pasa se guarda en un único objeto, `estado`.
  - Las acciones (iniciar, pausar, reiniciar, cambiar de modo) solo cambian `estado`
    y después llaman a `pintar()`, que pone la pantalla de acuerdo con `estado`.
  - La pantalla nunca se cambia "a mano" desde otro sitio. Así no hay dos fuentes de verdad.

  Flujo y estados: docs/03-wireframes.md
*/

'use strict';

// ============================================================
// 1. CONFIGURACIÓN
// ============================================================

// Duraciones: las elige la persona en los ajustes (25/45/50 o Custom para Focus,
// 5/10/15 o Custom para Break) y se guardan en el navegador.
const MINUTOS_POR_DEFECTO = { trabajo: 25, descanso: 5 };
const LIMITES_MINUTOS = {
  trabajo: { min: 1, max: 90 },
  descanso: { min: 1, max: 30 },
};
const CLAVE_DURACIONES = 'pomodoro:duraciones';

// Duración de cada modo en milisegundos. Sale de los ajustes guardados (o de los
// valores por defecto) y cambia cuando se elige otra duración.
const DURACIONES_MS = leerDuracionesGuardadas();

// Nombres visibles de cada modo (la interfaz está en inglés).
const NOMBRES_MODO = {
  trabajo: 'Focus',
  descanso: 'Break',
};

// Título de cada modo: una palabra en romana y otra en cursiva ("Deep focus").
const TITULOS_MODO = {
  trabajo: ['Deep', 'focus'],
  descanso: ['Slow', 'break'],
};

// Texto del botón principal en cada estado (tabla de estados de los wireframes).
const TEXTO_BOTON_PRINCIPAL = {
  inicial: 'Start',
  corriendo: 'Pause',
  pausado: 'Resume',
};

// Cada cuánto se comprueba el reloj. Menos de 1 s para que el número cambie
// justo al pasar el segundo y no con hasta 1 s de retraso.
const INTERVALO_COMPROBACION_MS = 250;

// Aviso sonoro: dos notas suaves (frecuencias en Hz). Al acabar el trabajo suben
// (sensación de "respira"); al acabar el descanso bajan (sensación de "vuelta").
const NOTAS_AVISO = {
  trabajo: [659.25, 987.77],  // mi5 → si5
  descanso: [987.77, 659.25], // si5 → mi5
};
const VOLUMEN_AVISO = 0.2;    // de 0 a 1: presente, pero sin sobresaltar

// ============================================================
// 2. ELEMENTOS DE LA PÁGINA (los ids están en index.html)
// ============================================================

const elementos = {
  selectorModo: document.getElementById('selector-modo'),
  radiosModo: document.querySelectorAll('input[name="modo"]'),
  reloj: document.getElementById('reloj'),
  vaso: document.getElementById('vaso'),
  etiquetaSesion: document.getElementById('etiqueta-sesion'),
  tituloRomana: document.getElementById('titulo-modo-romana'),
  tituloCursiva: document.getElementById('titulo-modo-cursiva'),
  botonPrincipal: document.getElementById('boton-principal'),
  botonReiniciar: document.getElementById('boton-reiniciar'),
  contador: document.getElementById('contador'),
  anuncio: document.getElementById('anuncio'),
  ajustes: document.getElementById('ajustes'),
  notaAjustes: document.getElementById('ajustes-nota'),
};

// Controles de duración de cada modo: radios, caja "Custom", campo y mensaje de error.
const controlesDuracion = {};
['trabajo', 'descanso'].forEach((modo) => {
  controlesDuracion[modo] = {
    radios: document.querySelectorAll(`input[name="duracion-${modo}"]`),
    caja: document.getElementById(`${modo}-personalizada`),
    campo: document.getElementById(`${modo}-minutos`),
    error: document.getElementById(`${modo}-error`),
  };
});

// ============================================================
// 3. ESTADO
// ============================================================

const estado = {
  modo: 'trabajo',                       // 'trabajo' | 'descanso'
  fase: 'inicial',                       // 'inicial' | 'corriendo' | 'pausado'
  restanteMs: DURACIONES_MS.trabajo,     // tiempo que queda (válido en inicial y pausado)
  finEn: null,                           // momento en que acabará la cuenta (solo corriendo)
  idIntervalo: null,                     // id de setInterval, para poder pararlo
  idFin: null,                           // id del setTimeout que salta justo al acabar
  completados: 0,                        // pomodoros de trabajo terminados en esta sesión
  aviso: false,                          // true desde que acaba un ciclo hasta la siguiente acción
};

// ============================================================
// 4. UTILIDADES
// ============================================================

// Reloj del navegador que solo avanza: no le afectan los cambios de hora del sistema.
function ahora() {
  return performance.now();
}

// Milisegundos → segundos enteros que se muestran.
// Se redondea hacia arriba: con 24:59.4 restantes se ve "25:00" hasta que pasa
// el primer segundo entero, y "00:00" solo aparece cuando de verdad se acaba.
function segundosVisibles(ms) {
  return Math.ceil(ms / 1000);
}

// 1500 → "25:00"
function formatearMMSS(totalSegundos) {
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;
  return `${String(minutos).padStart(2, '0')}:${String(segundos).padStart(2, '0')}`;
}

// 1062 → "PT17M42S": duración en el formato que entiende el atributo datetime de <time>.
function formatearDuracionISO(totalSegundos) {
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;
  return `PT${minutos}M${segundos}S`;
}

function tiempoRestanteMs() {
  if (estado.fase === 'corriendo') {
    return Math.max(0, estado.finEn - ahora());
  }
  return estado.restanteMs;
}

// ============================================================
// 5. PINTAR: pone la pantalla de acuerdo con el estado
// ============================================================

// Progreso a partir del cual caen los hielos al vaso: cuando acaba de servirse el
// sirope. El valor vive en tokens.css (--vaso-tramo-sirope) y se lee aquí una vez,
// para que el CSS y el JavaScript no se desincronicen.
const UMBRAL_HIELO =
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vaso-tramo-sirope')) || 0.12;

// Pone un vaso (el de la app o el de la introducción) en un modo y un progreso.
// El CSS hace el resto: qué bebida, hasta dónde llega cada capa y si hay hielo.
function pintarVaso(vaso, modo, progreso) {
  if (vaso.dataset.modo !== modo) vaso.dataset.modo = modo;
  vaso.style.setProperty('--progreso', progreso);
  // El hielo solo va en la bebida de Focus.
  vaso.toggleAttribute('data-hielo', modo === 'trabajo' && Number(progreso) >= UMBRAL_HIELO);
}

function pintarReloj() {
  const segundos = segundosVisibles(tiempoRestanteMs());
  const texto = formatearMMSS(segundos);

  // Con el aviso activo, el título avisa también desde otras pestañas.
  const prefijo = estado.aviso ? "Time's up! " : '';
  const titulo = `${prefijo}${texto} · ${NOMBRES_MODO[estado.modo]}`;

  // Parte del ciclo ya transcurrida (0 = recién empezado, 1 = terminado).
  // El CSS la usa para llenar el vaso. Durante el aviso de fin, el vaso sigue
  // mostrando la bebida que se acaba de terminar, llena (y con gotas).
  const modoVaso = estado.aviso ? modoOpuesto(estado.modo) : estado.modo;
  const progreso = estado.aviso
    ? '1'
    : (1 - (segundos * 1000) / DURACIONES_MS[estado.modo]).toFixed(4);

  // Solo se toca la página si algo ha cambiado (se comprueba 4 veces por segundo).
  if (elementos.reloj.textContent !== texto) {
    elementos.reloj.textContent = texto;
    elementos.reloj.dateTime = formatearDuracionISO(segundos);
  }
  // El título va aparte: puede cambiar el modo sin que cambie el número
  // (p. ej. al cargar la página, el reloj ya dice 25:00 en el HTML).
  if (document.title !== titulo) {
    document.title = titulo;
  }
  // También va aparte: con el mismo número, el progreso cambia si cambia el modo
  // (05:00 es el final del trabajo, pero el principio del descanso).
  if (
    elementos.vaso.style.getPropertyValue('--progreso') !== progreso ||
    elementos.vaso.dataset.modo !== modoVaso
  ) {
    pintarVaso(elementos.vaso, modoVaso, progreso);
  }
}

function pintar() {
  // Interruptores para el CSS: colores del modo y del estado.
  document.body.dataset.modo = estado.modo;
  document.body.dataset.estado = estado.fase;
  // data-aviso solo existe mientras hay un aviso de fin de ciclo (lo usa el CSS).
  if (estado.aviso) {
    document.body.dataset.aviso = 'fin';
  } else {
    delete document.body.dataset.aviso;
  }

  elementos.contador.textContent = estado.completados;

  // Etiqueta tipo carta: en qué sesión vas. En Focus es la siguiente por terminar;
  // en Break, la que acabas de terminar.
  const numeroSesion = estado.modo === 'trabajo' ? estado.completados + 1 : Math.max(1, estado.completados);
  elementos.etiquetaSesion.textContent = `Session ${numeroSesion} · ${NOMBRES_MODO[estado.modo]}`;
  [elementos.tituloRomana.textContent, elementos.tituloCursiva.textContent] = TITULOS_MODO[estado.modo];

  // Radio marcado = modo actual. Hace falta porque el modo también cambia solo
  // al terminar un ciclo, y porque Firefox recuerda el radio marcado al recargar.
  elementos.radiosModo.forEach((radio) => {
    radio.checked = radio.value === estado.modo;
  });

  // Mientras corre no se puede cambiar de modo (prevención de errores).
  elementos.selectorModo.disabled = estado.fase === 'corriendo';

  // Las duraciones solo se cambian con el reloj en su punto de partida: si no,
  // el ciclo en marcha quedaría a medias con otra duración.
  const ajustesBloqueados = estado.fase !== 'inicial';
  elementos.ajustes.disabled = ajustesBloqueados;
  elementos.notaAjustes.hidden = !ajustesBloqueados;

  elementos.botonPrincipal.textContent = TEXTO_BOTON_PRINCIPAL[estado.fase];

  // En inicial no hay nada que reiniciar.
  elementos.botonReiniciar.disabled = estado.fase === 'inicial';

  pintarReloj();
}

// Escribe un aviso en la región viva (role="status"): el lector de pantalla lo lee una vez.
function anunciar(mensaje) {
  elementos.anuncio.textContent = mensaje;
}

// ============================================================
// 6. ACCIONES
// ============================================================

function iniciar() {
  // Si ya corre, no se hace nada: así pulsar dos veces no crea dos cuentas atrás
  // ni acelera el reloj.
  if (estado.fase === 'corriendo') return;

  // El navegador solo deja sonar audio después de un clic o una tecla:
  // aprovechamos este para preparar el sonido del final.
  prepararAudio();

  estado.aviso = false;

  // Se guarda la HORA DE FIN, no se van restando segundos. Si el navegador
  // retrasa el intervalo (pestaña en segundo plano), el tiempo sigue siendo exacto.
  estado.finEn = ahora() + estado.restanteMs;
  estado.fase = 'corriendo';
  estado.idIntervalo = setInterval(comprobarReloj, INTERVALO_COMPROBACION_MS);
  // Además, un temporizador de un solo disparo para el momento exacto del final.
  // Con la pestaña oculta, Chrome puede espaciar el intervalo repetido hasta
  // 1 minuto, pero a un setTimeout suelto como este lo retrasa como mucho ~1 s.
  // (+50 ms de margen para que, al saltar, el tiempo restante ya sea 0 seguro).
  estado.idFin = setTimeout(comprobarReloj, estado.restanteMs + 50);
  pintar();
}

function pausar() {
  if (estado.fase !== 'corriendo') return;

  estado.restanteMs = Math.max(0, estado.finEn - ahora());
  pararCuentaAtras();
  estado.fase = 'pausado';
  pintar();
}

function reiniciar() {
  pararCuentaAtras();
  cargarModo(estado.modo);
  pintar();

  // Reiniciar acaba de quedar deshabilitado y el foco del teclado se perdería
  // (volvería al principio de la página). Lo llevamos al botón principal.
  elementos.botonPrincipal.focus();
}

function cambiarModo(modo) {
  // Seguridad extra: el selector ya está deshabilitado mientras corre.
  if (estado.fase === 'corriendo') return;

  cargarModo(modo);
  pintar();
}

// Deja el modo indicado con su tiempo completo y el reloj parado.
function cargarModo(modo) {
  estado.modo = modo;
  estado.fase = 'inicial';
  estado.restanteMs = DURACIONES_MS[modo];
  estado.finEn = null;
  estado.aviso = false; // cualquier acción del usuario quita el aviso de fin
}

function pararCuentaAtras() {
  clearInterval(estado.idIntervalo);
  clearTimeout(estado.idFin);
  estado.idIntervalo = null;
  estado.idFin = null;
}

// Se ejecuta 4 veces por segundo mientras el reloj corre.
function comprobarReloj() {
  if (estado.fase !== 'corriendo') return;

  if (tiempoRestanteMs() === 0) {
    terminarCiclo();
  } else {
    pintarReloj();
  }
}

function terminarCiclo() {
  const modoTerminado = estado.modo;
  const modoSiguiente = modoOpuesto(modoTerminado);

  pararCuentaAtras();

  // Solo suma un bloque de trabajo que llega a 00:00. Reiniciar, cambiar de modo
  // a mano o terminar un descanso no pasan por aquí con modo 'trabajo'.
  if (modoTerminado === 'trabajo') {
    estado.completados += 1;
  }

  // Cambia de modo, pero NO arranca solo: espera a que la persona pulse Iniciar
  // (decisión de los wireframes: control del usuario).
  cargarModo(modoSiguiente);

  // Aviso triple, por si falla alguno: se oye (sonido), se ve (data-aviso
  // y título de la pestaña) y se lee en voz alta (región viva).
  estado.aviso = true;
  pintar();
  sonarAviso(modoTerminado);
  const minutosSiguiente = minutosDe(modoSiguiente);
  anunciar(
    modoTerminado === 'trabajo'
      ? `Focus session done. You've brewed ${textoPomodoros(estado.completados)}. ` +
        `Break time, ${textoMinutos(minutosSiguiente)}. Press Start when you're ready.`
      : `Break's over. Focus time, ${textoMinutos(minutosSiguiente)}. Press Start when you're ready.`
  );
}

// Duración de un modo en minutos enteros.
function minutosDe(modo) {
  return Math.round(DURACIONES_MS[modo] / 60000);
}

// Al terminar un modo siempre viene el otro.
function modoOpuesto(modo) {
  return modo === 'trabajo' ? 'descanso' : 'trabajo';
}

// 1 → "1 pomodoro", 2 → "2 pomodoros"
function textoPomodoros(n) {
  return `${n} ${n === 1 ? 'pomodoro' : 'pomodoros'}`;
}

// 1 → "1 minute", 5 → "5 minutes"
function textoMinutos(n) {
  return `${n} ${n === 1 ? 'minute' : 'minutes'}`;
}

// ============================================================
// 6 B. AJUSTES: duración de cada modo
// ============================================================

// Devuelve los minutos si el valor es un número entero dentro del rango del modo;
// si no, null.
function minutosValidos(modo, valor) {
  if (valor === '' || valor === null || valor === undefined) return null;
  const numero = Number(valor);
  const { min, max } = LIMITES_MINUTOS[modo];
  return Number.isInteger(numero) && numero >= min && numero <= max ? numero : null;
}

// localStorage va dentro de try: algunos navegadores lo bloquean (modos privados).
// Si lo guardado no es válido, se usan los valores por defecto.
function leerDuracionesGuardadas() {
  let guardado = null;
  try {
    guardado = JSON.parse(localStorage.getItem(CLAVE_DURACIONES));
  } catch {
    guardado = null;
  }
  const duraciones = {};
  ['trabajo', 'descanso'].forEach((modo) => {
    const minutos = minutosValidos(modo, guardado?.[modo]) ?? MINUTOS_POR_DEFECTO[modo];
    duraciones[modo] = minutos * 60 * 1000;
  });
  return duraciones;
}

function guardarDuraciones() {
  try {
    localStorage.setItem(
      CLAVE_DURACIONES,
      JSON.stringify({ trabajo: minutosDe('trabajo'), descanso: minutosDe('descanso') })
    );
  } catch {
    // Sin localStorage, la duración vale para esta visita y no se recuerda. No pasa nada.
  }
}

// Cambia la duración de un modo. Con el reloj en su punto de partida, el reloj
// se actualiza al momento (si es el modo que se está viendo).
function cambiarDuracion(modo, minutos) {
  if (estado.fase !== 'inicial') return; // seguridad extra: el fieldset ya está desactivado
  DURACIONES_MS[modo] = minutos * 60 * 1000;
  guardarDuraciones();
  estado.restanteMs = DURACIONES_MS[estado.modo];
  pintar();
}

// Pone los controles de acuerdo con las duraciones (al cargar la página).
// Si los minutos no son una de las opciones, se marca "Custom" con su número.
function pintarAjustes() {
  ['trabajo', 'descanso'].forEach((modo) => {
    const { radios, caja, campo } = controlesDuracion[modo];
    const minutos = minutosDe(modo);
    const opcion = [...radios].find((radio) => radio.value === String(minutos));
    radios.forEach((radio) => {
      radio.checked = opcion ? radio === opcion : radio.value === 'otra';
    });
    caja.hidden = Boolean(opcion);
    campo.value = minutos;
  });
}

// Muestra u oculta el error de un campo. El mensaje dice cómo arreglarlo.
function marcarError(modo, hayError) {
  const { campo, error } = controlesDuracion[modo];
  const { min, max } = LIMITES_MINUTOS[modo];
  campo.setAttribute('aria-invalid', String(hayError));
  error.textContent = hayError ? `Enter a whole number from ${min} to ${max}.` : '';
}

// ============================================================
// 7. SONIDO (Web Audio API: se genera en el navegador, sin archivo de audio)
// ============================================================

let contextoAudio = null;

// Se llama desde un clic. Crea el "motor" de audio la primera vez y lo
// despierta si el navegador lo había suspendido.
function prepararAudio() {
  if (!window.AudioContext) return; // navegador sin Web Audio: queda el aviso visual

  if (!contextoAudio) {
    contextoAudio = new AudioContext();
  }
  if (contextoAudio.state === 'suspended') {
    contextoAudio.resume();
  }
}

// Dos notas cortas tipo campanilla: empiezan rápido y se apagan poco a poco.
function sonarAviso(modoTerminado) {
  if (!contextoAudio) return;

  const inicio = contextoAudio.currentTime;
  NOTAS_AVISO[modoTerminado].forEach((frecuencia, i) => {
    tocarNota(frecuencia, inicio + i * 0.35, 1.2);
  });
}

function tocarNota(frecuencia, cuando, duracion) {
  const oscilador = contextoAudio.createOscillator(); // genera el tono
  const volumen = contextoAudio.createGain();          // controla el volumen

  oscilador.type = 'sine'; // onda senoidal: el tono más suave y limpio
  oscilador.frequency.value = frecuencia;

  // Envolvente: sube en 20 ms (sin "clic") y se desvanece hasta casi 0.
  volumen.gain.setValueAtTime(0.0001, cuando);
  volumen.gain.exponentialRampToValueAtTime(VOLUMEN_AVISO, cuando + 0.02);
  volumen.gain.exponentialRampToValueAtTime(0.0001, cuando + duracion);

  oscilador.connect(volumen).connect(contextoAudio.destination);
  oscilador.start(cuando);
  oscilador.stop(cuando + duracion);
}

// ============================================================
// 8. INTRODUCCIÓN (onboarding)
// Una escena que se construye por pasos. El CSS hace aparecer cada parte
// según la clase .escena-N del <dialog>; aquí solo se decide CUÁNDO pasa
// cada cosa y se hace contar el reloj del vaso.
// ============================================================

const intro = {
  dialogo: document.getElementById('intro'),
  vaso: document.getElementById('intro-vaso'),
  reloj: document.getElementById('intro-reloj'),
  botonSaltar: document.getElementById('intro-saltar'),
  botonEmpezar: document.getElementById('intro-empezar'),
  botonAbrir: document.getElementById('boton-intro'),
  minutosTrabajo: document.getElementById('intro-minutos-trabajo'),
  minutosDescanso: document.getElementById('intro-minutos-descanso'),
  temporizadores: [],   // ids de setTimeout de la escena, para poder cancelarlos
  idAnimacion: null,    // id de requestAnimationFrame del reloj que cuenta
  primeraVez: false,    // si se abrió sola al cargar (decide adónde va el foco al cerrar)
  cerrando: false,
};

const CLAVE_INTRO_VISTA = 'pomodoro:intro-vista';
const NUMERO_ESCENAS = 6;

// localStorage guarda datos en el navegador entre visitas. Va dentro de try
// porque algunos navegadores lo bloquean (p. ej. ciertos modos privados).
function introYaVista() {
  try {
    return localStorage.getItem(CLAVE_INTRO_VISTA) === 'si';
  } catch {
    return false;
  }
}

function marcarIntroVista() {
  try {
    localStorage.setItem(CLAVE_INTRO_VISTA, 'si');
  } catch {
    // Si no se puede guardar, la introducción volverá a salir la próxima vez. No pasa nada.
  }
}

// El ritmo de la escena se define en tokens.css (--intro-ritmo) y se lee aquí,
// para que CSS y JavaScript vayan a la vez. Con "reducir movimiento" vale 0.
function ritmoIntroMs() {
  const valor = getComputedStyle(document.documentElement).getPropertyValue('--intro-ritmo').trim();
  const numero = parseFloat(valor) || 0;
  return valor.endsWith('ms') ? numero : numero * 1000;
}

function programarIntro(funcion, retrasoMs) {
  intro.temporizadores.push(setTimeout(funcion, retrasoMs));
}

function mostrarEscena(numero) {
  intro.dialogo.classList.add(`escena-${numero}`);
}

// Pone el vaso de la introducción en un modo, vacío y con el reloj a cero.
function prepararVasoIntro(modo) {
  intro.vaso.dataset.estado = 'corriendo'; // los hielos se balancean, como con el reloj en marcha
  delete intro.vaso.dataset.aviso;
  pintarVaso(intro.vaso, modo, 0);
  intro.reloj.textContent = formatearMMSS(0);
}

// El reloj de debajo del vaso cuenta de 00:00 hasta segundosFinales mientras el vaso se llena.
// Empieza rápido y frena al final (como el marcador del vídeo de referencia).
function contarIntro(modo, segundosFinales, duracionMs) {
  prepararVasoIntro(modo);
  cancelAnimationFrame(intro.idAnimacion);
  const inicio = performance.now();

  function fotograma(momento) {
    const avance = Math.min(1, (momento - inicio) / duracionMs);
    const suavizado = 1 - (1 - avance) ** 3; // "ease-out": frena al final
    intro.reloj.textContent = formatearMMSS(Math.round(suavizado * segundosFinales));
    pintarVaso(intro.vaso, modo, suavizado);
    if (avance < 1) {
      intro.idAnimacion = requestAnimationFrame(fotograma);
    }
  }
  intro.idAnimacion = requestAnimationFrame(fotograma);
}

// Los pasos dicen las duraciones de verdad: "Focus for 25 minutes", "Take a 5-minute break".
function escribirMinutosIntro() {
  intro.minutosTrabajo.textContent = textoMinutos(minutosDe('trabajo'));
  intro.minutosDescanso.textContent = `${minutosDe('descanso')}-minute`;
}

// Estado final de la escena: lo que se ve al terminar (o de golpe, sin animación):
// el vaso lleno con la bebida de Break y su reloj en los minutos del descanso.
function mostrarFinalIntro() {
  for (let n = 1; n <= NUMERO_ESCENAS; n++) mostrarEscena(n);
  prepararVasoIntro('descanso');
  intro.reloj.textContent = formatearMMSS(minutosDe('descanso') * 60);
  pintarVaso(intro.vaso, 'descanso', 1);
  intro.vaso.dataset.aviso = 'fin';
}

function abrirIntro({ primeraVez = false } = {}) {
  if (intro.dialogo.open) return;
  intro.primeraVez = primeraVez;
  intro.cerrando = false;
  limpiarIntro();
  escribirMinutosIntro();
  prepararVasoIntro('trabajo');
  intro.dialogo.showModal();
  // El navegador enfocaría "Skip" (el primer botón). Empezamos en el propio dialog.
  intro.dialogo.focus();

  const r = ritmoIntroMs();
  if (r === 0) {
    mostrarFinalIntro(); // "reducir movimiento": todo visible y quieto desde el principio
    return;
  }

  // Guion de la escena, medido en "pasos" del ritmo (r = 0.6 s → unos 7 s en total):
  programarIntro(() => mostrarEscena(1), 50);                     // el fondo se templa y aparece el vaso vacío
  programarIntro(() => {                                          // paso 1: se sirve el café y cuenta hasta 25:00
    mostrarEscena(2);
    contarIntro('trabajo', minutosDe('trabajo') * 60, r * 2.5);
  }, r * 1.2);
  programarIntro(() => {                                          // paso 2: bebida de Break, cuenta hasta 05:00
    mostrarEscena(3);
    contarIntro('descanso', minutosDe('descanso') * 60, r * 2);
  }, r * 4.2);
  programarIntro(() => mostrarEscena(4), r * 6.5);                // paso 3: lista de ejemplo, se tacha una tarea
  programarIntro(() => {                                          // paso 4: gotas, "tu bebida está lista"
    mostrarEscena(5);
    intro.vaso.dataset.aviso = 'fin';
  }, r * 9);
  programarIntro(() => mostrarEscena(6), r * 10.5);               // aparece "Let's brew"
}

// Cancela lo pendiente y deja el dialog como nuevo (sin escenas).
function limpiarIntro() {
  intro.temporizadores.forEach(clearTimeout);
  intro.temporizadores = [];
  cancelAnimationFrame(intro.idAnimacion);
  intro.dialogo.classList.remove('saliendo');
  for (let n = 1; n <= NUMERO_ESCENAS; n++) {
    intro.dialogo.classList.remove(`escena-${n}`);
  }
}

// Skip, Let's brew y Esc hacen lo mismo: la escena se desvanece y la app se construye.
function cerrarIntro() {
  if (!intro.dialogo.open || intro.cerrando) return;
  intro.cerrando = true;
  marcarIntroVista();

  const r = ritmoIntroMs();
  // Fundido cruzado: la escena se desvanece mientras la app se construye debajo.
  intro.dialogo.classList.add('saliendo');
  construirApp(r);
  setTimeout(() => {
    intro.dialogo.close();
    // La primera vez, el foco va directo a Start: se puede empezar pulsando Enter.
    // Si se abrió con "How it works", el navegador devuelve el foco a ese botón.
    if (intro.primeraVez) {
      elementos.botonPrincipal.focus();
    }
  }, r);
}

// Entrada en cascada de la app (ver sección 11 de styles.css).
function construirApp(r) {
  if (r === 0) return;

  document.body.dataset.entrada = '';
  // Se quita al terminar, para que no se repita al cambiar algo de la página.
  setTimeout(() => {
    delete document.body.dataset.entrada;
  }, r * 4);
}

// ============================================================
// 9. EVENTOS
// ============================================================

elementos.botonPrincipal.addEventListener('click', () => {
  if (estado.fase === 'corriendo') {
    pausar();
  } else {
    iniciar(); // sirve igual para "Iniciar" y para "Continuar"
  }
});

elementos.botonReiniciar.addEventListener('click', reiniciar);

// Ajustes de duración.
Object.entries(controlesDuracion).forEach(([modo, { radios, caja, campo }]) => {
  radios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const esPersonalizada = radio.value === 'otra';
      caja.hidden = !esPersonalizada;
      if (esPersonalizada) {
        // "Custom" empieza con la duración actual: no cambia nada hasta que se escribe otra.
        campo.value = minutosDe(modo);
        marcarError(modo, false);
      } else {
        marcarError(modo, false);
        cambiarDuracion(modo, Number(radio.value));
      }
    });
  });

  // Mientras se escribe, se aplica en cuanto el número es válido...
  campo.addEventListener('input', () => {
    const minutos = minutosValidos(modo, campo.value);
    if (minutos !== null) {
      marcarError(modo, false);
      cambiarDuracion(modo, minutos);
    }
  });
  // ...y el error se enseña al terminar (al salir del campo o pulsar Enter),
  // no con cada tecla: así no se regaña a medio escribir.
  campo.addEventListener('change', () => {
    marcarError(modo, minutosValidos(modo, campo.value) === null);
  });
});

// 'change' salta al elegir un radio con el ratón, el dedo o las flechas del teclado.
elementos.radiosModo.forEach((radio) => {
  radio.addEventListener('change', () => cambiarModo(radio.value));
});

// Al volver a la pestaña se comprueba al momento. En segundo plano el navegador
// puede espaciar el intervalo hasta 1 minuto, y así no se ve un tiempo viejo.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) comprobarReloj();
});

intro.botonAbrir.addEventListener('click', () => abrirIntro());
intro.botonSaltar.addEventListener('click', cerrarIntro);
intro.botonEmpezar.addEventListener('click', cerrarIntro);

// Esc lanza 'cancel'. Lo cancelamos para cerrar con nuestra animación.
intro.dialogo.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarIntro();
});

// Si el dialog se cierra por otra vía (algunos navegadores fuerzan el cierre
// con un segundo Esc), se limpia igual.
intro.dialogo.addEventListener('close', () => {
  limpiarIntro();
  intro.cerrando = false;
});

// ============================================================
// 10. ARRANQUE
// ============================================================

// Pone la pantalla de acuerdo con el estado inicial (título de la pestaña incluido).
pintarAjustes();
pintar();

// La primera vez que se abre la página, se presenta la app.
if (!introYaVista()) {
  abrirIntro({ primeraVez: true });
}
