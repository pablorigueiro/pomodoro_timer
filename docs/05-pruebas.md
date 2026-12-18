# 05 · Pruebas

Comprobación de los criterios de "terminado" de [01-mvp.md](01-mvp.md) (versión 2).
Hay dos tipos de pruebas:

- **Automáticas:** un programa pulsa los botones y comprueba el resultado. Son rápidas y se
  pueden repetir tras cada cambio, pero no "ven" ni "oyen" como una persona.
- **Manuales:** las hace una persona. Hacen falta para lo que una máquina no puede juzgar: si el
  sonido es agradable, si se entiende con un lector de pantalla, cómo va en un móvil real…

## 1. Pruebas automáticas

### Página de pruebas (cualquier navegador)

[`tests/pruebas.html`](../tests/pruebas.html) carga la app real dentro de un marco, pulsa sus
botones y comprueba **120 puntos**:

- estados, cuenta atrás, pausa, reinicio, fin de ciclo, contador, sonido y casos límite;
- textos en inglés y avisos exactos;
- la introducción: se abre la primera vez, tiene 4 pasos con las duraciones elegidas, cuenta,
  se cierra, se recuerda y se reabre;
- **ajustes de duración:** opciones, "Custom", errores con 0, 91, decimales y vacío, bloqueo
  con el reloj en marcha, avisos con los minutos elegidos, recordar al volver y datos rotos;
- **tareas:** añadir (y no añadir vacías), nombres como texto y no como HTML, la tarea actual,
  los pomodoros al terminar Focus (y no al terminar Break), completar y mover al final,
  devolver, borrar y adónde va el foco, el resumen, recordar al volver y datos rotos.

Cómo funciona:

- **Cómo se usa:** con el servidor local en marcha (`python3 -m http.server 8000`), abre
  <http://localhost:8000/tests/pruebas.html>. Tarda unos 25 segundos y muestra
  "Todo correcto" o la lista de fallos.
- **Publicada:** <https://pablorigueiro.github.io/pomodoro_timer/tests/pruebas.html>.
- **Reloj falso:** sustituye la función `ahora()` de `app.js` por un reloj que solo avanza
  cuando la prueba lo adelanta.
- **Datos limpios:** cada grupo empieza sin duraciones ni tareas guardadas; para simular que se
  vuelve a abrir la página, la prueba pide conservarlos.

### Pruebas con navegador real (Chrome)

Con [puppeteer](https://pptr.dev/) se manejó Chrome con **teclas y clics reales** y pantallas de
320, 360, 390 y 1280 px. Estas pruebas no están en el repositorio (necesitan Node y una librería,
y el proyecto es HTML, CSS y JS sin herramientas); sus resultados están abajo. Cubren:

- el orden de Tab;
- las flechas en las píldoras;
- Enter y Espacio;
- el anillo de foco;
- las tareas con el teclado;
- los tamaños táctiles;
- el aviso con y sin "reducir movimiento";
- la introducción.

### Verificación final (18/12/2026)

- **Perfil limpio:** en un contexto de navegador nuevo (sin `localStorage`) la introducción se
  abre sola.
- **Consola:** sin errores ni fallos de red durante todo el recorrido (intro, ajustes con un
  error, tareas, pausa, Break e intro reabierta).
- **Contraste medido en la página:** un guion recorre cada texto visible, calcula su fondo real
  (sumando capas semitransparentes) y su ratio, en 6 estados, intro incluida. Mínimo **4.69:1**;
  ninguno por debajo de 4.5:1. La tabla completa está en [04-sistema-visual.md](04-sistema-visual.md).
- **Validador y accesibilidad:** el HTML pasa `html-validate` sin errores y AccessLint
  (WCAG 2.2 AA) no encuentra problemas.

## 2. Resultados por criterio

✅ comprobado · 🟡 comprobado en parte (falta la prueba manual indicada) · ⬜ sin probar

Fecha: 18/12/2026 · Navegador: Chrome (macOS)

| Criterio (01-mvp.md) | Cómo se comprobó | Resultado |
|---|---|---|
| **1. Temporizador de Focus** | | |
| Al abrir se ve la duración de Focus y el modo "Focus" | Página de pruebas | ✅ |
| Baja de segundo en segundo con formato `MM:SS` | Página de pruebas | ✅ |
| No se desfasa con la pestaña en segundo plano | Por diseño (hora de fin) y reloj falso | 🟡 Falta probarlo de verdad unos minutos |
| **2. Temporizador de Break** | | |
| En `00:00` de Focus pasa a "Break" con su duración | Página de pruebas (también con 12 min elegidos) | ✅ |
| Al terminar el descanso vuelve a "Focus" | Página de pruebas | ✅ |
| El modo se distingue con texto y color | Título, etiqueta y bebida del vaso + capturas | ✅ |
| **3. Controles** | | |
| Start / Pause / Resume / Reset | Página de pruebas | ✅ |
| Start varias veces no acelera el reloj | Página de pruebas | ✅ |
| Teclado y foco visible | Puppeteer: orden de Tab, flechas, Enter y Espacio, anillo de 2 px en el acento, sin anillo al hacer clic | 🟡 Falta Safari y Firefox |
| **4. Aviso de fin de ciclo** | | |
| Suena un aviso corto | Página de pruebas: se crean las dos notas | 🟡 Falta escucharlo |
| Además hay un cambio visual | Puppeteer: gotas y brillo en el vaso; con "reducir movimiento", brillo quieto | ✅ |
| Título de la pestaña | Página de pruebas (`45:00 · Focus`, `Time's up! 12:00 · Break`) | ✅ |
| Aviso para lectores de pantalla con las duraciones elegidas | Página de pruebas (texto exacto) | 🟡 Falta oírlo con VoiceOver |
| **5. Contador de sesión** | | |
| Empieza en 0 y suma solo al completar Focus | Página de pruebas | ✅ |
| **6. Responsive** | | |
| Sin scroll horizontal a 320, 360 y 1280 px | Puppeteer | ✅ |
| Áreas táctiles ≥ 44 × 44 px | Puppeteer: todos los botones, píldoras, enlaces y campos a 320 px; casilla de 24 × 24 con la etiqueta pulsable | ✅ |
| Reloj y Start visibles sin desplazarse en un móvil de 844 px | Captura a 390 × 844 | ✅ (con una tarea actual muy larga, Start puede quedar justo debajo) |
| **7. Duraciones** | | |
| Radios nativos con fieldset y legend; la elegida rellena | Página de pruebas + capturas | ✅ |
| "Custom": etiqueta, mínimo, máximo y error accesible | Página de pruebas (`aria-invalid`, `aria-describedby`, texto del error) | ✅ |
| En "inicial" el reloj cambia al momento | Página de pruebas | ✅ |
| Bloqueados corriendo y en pausa, con "Reset to change" | Página de pruebas | ✅ |
| Avisos, título e introducción con las duraciones elegidas | Página de pruebas | ✅ |
| Se recuerdan; si lo guardado está roto, 25 y 5 | Página de pruebas | ✅ |
| **8. Tareas** | | |
| Añadir con Add o Enter; no vacías | Página de pruebas + Puppeteer (Enter real) | ✅ |
| Fila: casilla con etiqueta, pomodoros en texto, `aria-pressed`, borrar con nombre | Página de pruebas | ✅ |
| Una tarea actual, "Now brewing" y pomodoro al terminar Focus | Página de pruebas | ✅ |
| Completar: tachado, tono claro y al final | Página de pruebas + capturas | ✅ |
| Resumen y estado vacío | Página de pruebas | ✅ |
| Avisos en la región viva; el foco no se pierde al completar ni al borrar | Página de pruebas + Puppeteer | ✅ |
| Se recuerdan | Página de pruebas | ✅ |
| **9. Introducción** | | |
| Primera vez, "How it works", Skip, Let's brew y Esc | Página de pruebas + Puppeteer | ✅ |
| Minutos desde las duraciones | Página de pruebas | ✅ |
| Con "reducir movimiento" completa y quieta, sin gotas | Puppeteer | ✅ |
| **General** | | |
| Chrome, Firefox y Safari | Chrome ✅ | ⬜ Firefox y Safari |
| Sin errores en la consola | Verificación final con perfil limpio | ✅ |
| Contraste AA en todo, intro incluida | Tabla calculada + medida en la página | ✅ |
| Publicado en GitHub Pages | Pendiente de subir esta versión | ⬜ |

## 3. Pruebas manuales pendientes

**Truco para no esperar 25 minutos:** elige "Custom" en Study y escribe **1**. Ya no hace falta
tocar el código.

### Safari (Mac)
- [ ] Abrir la página de pruebas: "Todo correcto".
- [ ] Teclado. **Ojo:** por defecto, en Safari Tab solo salta entre campos de texto. Activa
  *Safari → Ajustes → Avanzado → "Pulsar Tab para resaltar cada ítem"* (o usa Opción + Tab).
- [ ] La casilla redonda de las tareas se ve y se marca bien.
- [ ] Se oye el aviso al terminar un ciclo.

### Firefox
- [ ] Abrir la página de pruebas.
- [ ] Teclado: Tab, flechas en las píldoras, Enter y Espacio. Anillo de foco visible.
- [ ] Recargar estando en Break: vuelve a Focus. Firefox recuerda los radios marcados al
  recargar; `app.js` lo corrige al arrancar.

### Móvil real (iPhone y/o Android)
- [ ] Abrir la página de pruebas publicada: "Todo correcto".
- [ ] Todo se toca con facilidad con el pulgar, también el botón de borrar tareas.
- [ ] El teclado numérico aparece en el campo "Custom".
- [ ] Sonido. **Ojo:** en iPhone, con el interruptor de silencio activado, el aviso no suena.

### Pestaña en segundo plano
- [ ] Iniciar un pomodoro real, cambiar de pestaña y comprobar que el título baja, el aviso suena
  a su hora (como mucho 1–2 s tarde) y el reloj es correcto al volver.

### Lector de pantalla (VoiceOver: Cmd + F5)
- [ ] El reloj **no** se lee cada segundo.
- [ ] Los ajustes se anuncian como "Session length", con los grupos "Study" y "Break".
- [ ] El error de "Custom" se lee al salir del campo y al volver a él.
- [ ] Al añadir, completar o borrar una tarea se oye el aviso ("Task added: …").
- [ ] Los pomodoros de cada tarea se leen como "2 pomodoros", y los granos no se leen.
- [ ] Al abrirse la introducción se anuncia su título y los números del vaso **no** se leen.

### Introducción
- [ ] El ritmo (unos 7 s) se siente agradable. Si no, se ajusta `--intro-ritmo`.
- [ ] El fundido cruzado al cerrar se ve suave.

## 4. Fallos encontrados y arreglados

| Fallo | Causa | Arreglo |
|---|---|---|
| Error 404 en la consola | La página no tenía icono | Icono propio en `assets/icons/favicon.svg` |
| Aviso de "contenido fuera de una región" | El `<dialog>` estaba fuera de `<main>` | Movido dentro de `<main>` |
| El icono de la pestaña no se veía | Había `--` dentro de un comentario XML | Comentario reescrito y SVG comprobado con `xmllint` |
| El anillo de foco se quedaba en caramelo en Break | `--color-foco: var(--color-acento)` se calculaba solo en `:root` | Se redeclara en `:root, [data-modo]` |
| El caramelo propuesto no llegaba a AA (3.87:1) | Demasiado claro para texto pequeño sobre crema | Oscurecido a `#96592C` (4.88:1) |
| El texto deshabilitado daba 4.22:1 | Color demasiado claro | `#6E6259` (4.69:1) |
| Al elegir "Custom" el campo mostraba 25 aunque se hubiera elegido 45 | El campo solo se rellenaba si estaba vacío | Se rellena siempre con la duración actual (lo detectó la página de pruebas) |
| En móvil, las tarjetas de ajustes empujaban el reloj y Start fuera de la pantalla | Leyenda al lado de las píldoras y un vaso grande | Leyenda encima en móvil y vaso más pequeño |

## 5. Limitaciones conocidas

- **Recargar la página reinicia el reloj y el contador del día.** Las duraciones y las tareas
  (con sus pomodoros) sí se recuerdan.
- **Aviso con la pestaña oculta:** los navegadores pueden retrasar los temporizadores; el
  retraso esperado es de 1–2 s.
- **Móvil con la pantalla apagada:** el navegador suele congelar la página. El tiempo se
  recalcula bien al volver, pero el sonido puede no sonar a su hora.
