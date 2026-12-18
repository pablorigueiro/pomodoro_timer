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

const DURACIONES_MS = {
  trabajo: 25 * 60 * 1000,
  descanso: 5 * 60 * 1000,
};

const NOMBRES_MODO = {
  trabajo: 'Trabajo',
  descanso: 'Descanso',
};

// Texto del botón principal en cada estado (tabla de estados de los wireframes).
const TEXTO_BOTON_PRINCIPAL = {
  inicial: 'Iniciar',
  corriendo: 'Pausar',
  pausado: 'Continuar',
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
  taza: document.getElementById('taza'),
  botonPrincipal: document.getElementById('boton-principal'),
  botonReiniciar: document.getElementById('boton-reiniciar'),
  contador: document.getElementById('contador'),
  anuncio: document.getElementById('anuncio'),
};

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

function pintarReloj() {
  const segundos = segundosVisibles(tiempoRestanteMs());
  const texto = formatearMMSS(segundos);

  // Con el aviso activo, el título avisa también desde otras pestañas.
  const prefijo = estado.aviso ? '¡Tiempo! ' : '';
  const titulo = `${prefijo}${texto} · ${NOMBRES_MODO[estado.modo]}`;

  // Parte del ciclo ya transcurrida (0 = recién empezado, 1 = terminado).
  // El CSS la usa para llenar el aro de crema de la taza.
  const progreso = (1 - (segundos * 1000) / DURACIONES_MS[estado.modo]).toFixed(4);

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
  if (elementos.taza.style.getPropertyValue('--progreso') !== progreso) {
    elementos.taza.style.setProperty('--progreso', progreso);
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

  // Radio marcado = modo actual. Hace falta porque el modo también cambia solo
  // al terminar un ciclo, y porque Firefox recuerda el radio marcado al recargar.
  elementos.radiosModo.forEach((radio) => {
    radio.checked = radio.value === estado.modo;
  });

  // Mientras corre no se puede cambiar de modo (prevención de errores).
  elementos.selectorModo.disabled = estado.fase === 'corriendo';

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
  const modoSiguiente = modoTerminado === 'trabajo' ? 'descanso' : 'trabajo';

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
  anunciar(
    modoTerminado === 'trabajo'
      ? `Fin del bloque de trabajo. Llevas ${textoPomodoros(estado.completados)}. ` +
        'Modo descanso, 5 minutos. Pulsa Iniciar cuando quieras.'
      : 'Fin del descanso. Modo trabajo, 25 minutos. Pulsa Iniciar cuando quieras.'
  );
}

// 1 → "1 pomodoro", 2 → "2 pomodoros"
function textoPomodoros(n) {
  return `${n} ${n === 1 ? 'pomodoro' : 'pomodoros'}`;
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
// 8. EVENTOS
// ============================================================

elementos.botonPrincipal.addEventListener('click', () => {
  if (estado.fase === 'corriendo') {
    pausar();
  } else {
    iniciar(); // sirve igual para "Iniciar" y para "Continuar"
  }
});

elementos.botonReiniciar.addEventListener('click', reiniciar);

// 'change' salta al elegir un radio con el ratón, el dedo o las flechas del teclado.
elementos.radiosModo.forEach((radio) => {
  radio.addEventListener('change', () => cambiarModo(radio.value));
});

// Al volver a la pestaña se comprueba al momento. En segundo plano el navegador
// puede espaciar el intervalo hasta 1 minuto, y así no se ve un tiempo viejo.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) comprobarReloj();
});

// ============================================================
// 9. ARRANQUE
// ============================================================

// Pone la pantalla de acuerdo con el estado inicial (título de la pestaña incluido).
pintar();
