# 05 · Pruebas

Comprobación de los criterios de "terminado" de [01-mvp.md](01-mvp.md).
Hay dos tipos de pruebas:

- **Automáticas:** un programa pulsa los botones y comprueba el resultado. Son rápidas y se
  pueden repetir tras cada cambio, pero no "ven" ni "oyen" como una persona.
- **Manuales:** las hace una persona. Hacen falta para lo que una máquina no puede juzgar: si el
  sonido es agradable, si se entiende con un lector de pantalla, cómo va en un móvil real…

## 1. Pruebas automáticas

### Página de pruebas (cualquier navegador)

[`tests/pruebas.html`](../tests/pruebas.html) carga la app real dentro de un marco, pulsa sus
botones y comprueba **63 puntos** de la lógica: estados, cuenta atrás, pausa, reinicio, fin de
ciclo, contador, sonido (que se crean las notas), casos límite y la introducción (se abre la
primera vez, cuenta, se cierra con Empezar o Saltar, se recuerda y se reabre con "Cómo funciona").

- **Cómo se usa:** con el servidor local en marcha (`python3 -m http.server 8000`), abre
  <http://localhost:8000/tests/pruebas.html>. Tarda unos 15 segundos y muestra
  "Todo correcto" o la lista de fallos.
- **Publicada:** <https://pablorigueiro.github.io/pomodoro_timer/tests/pruebas.html>, para
  abrirla también desde el móvil.
- **Reloj falso:** sustituye la función `ahora()` de `app.js` por un reloj que solo avanza
  cuando la prueba lo adelanta. Así un pomodoro de 25 minutos se comprueba en menos de un
  segundo, y el resultado no depende de lo rápido que sea el navegador.

### Pruebas con navegador real (Chrome)

Con [puppeteer](https://pptr.dev/) se manejó Chrome con **teclas y clics reales** y
pantallas de 320, 360 y 1280 px. Estas pruebas no están en el repositorio, porque necesitan
Node y una librería, y el proyecto es HTML, CSS y JS sin herramientas. Sus resultados están
en la tabla de abajo.

Además: el HTML pasa el validador (`html-validate`) sin errores y la auditoría de
accesibilidad (AccessLint, WCAG 2.2 AA) no encuentra problemas.

## 2. Resultados por criterio

✅ comprobado · 🟡 comprobado en parte (falta la prueba manual indicada) · ⬜ sin probar

Fecha: 17/12/2026, repetidas el 18/12/2026 tras el rediseño "Cafetería" · Navegador: Chrome (macOS)

| Criterio (01-mvp.md) | Cómo se comprobó | Resultado |
|---|---|---|
| **1. Temporizador de trabajo** | | |
| Al abrir se ve `25:00` y el modo "Trabajo" | Página de pruebas | ✅ |
| Baja de segundo en segundo con formato `MM:SS` | Página de pruebas (24:00 → 23:59) | ✅ |
| No se desfasa con la pestaña en segundo plano | Por diseño (calcula con la hora de fin) y reloj falso | 🟡 Falta probarlo de verdad unos minutos en segundo plano |
| **2. Temporizador de descanso** | | |
| En `00:00` de trabajo pasa a "Descanso" con `05:00` | Página de pruebas | ✅ |
| Al terminar el descanso vuelve a "Trabajo" con `25:00` | Página de pruebas | ✅ |
| El modo se distingue con texto y color | Capturas + auditoría | ✅ |
| **3. Controles** | | |
| Iniciar arranca; tras pausar, continúa donde iba | Página de pruebas | ✅ |
| Pausar detiene sin perder el tiempo | Página de pruebas | ✅ |
| Reiniciar vuelve al inicio del modo actual, parado | Página de pruebas | ✅ |
| Iniciar varias veces no acelera el reloj | Página de pruebas (3 llamadas seguidas) | ✅ |
| Teclado (Tab + Enter/Espacio) y foco visible | Puppeteer: orden de Tab, flechas en el selector, Enter y Espacio, anillo de foco de 3 px en cada control, sin anillo al hacer clic con el ratón | 🟡 Falta Safari y Firefox (ver sección 3) |
| **4. Aviso de fin de ciclo** | | |
| Suena un aviso corto | Página de pruebas: se crean las dos notas | 🟡 Falta escucharlo |
| Además hay un cambio visual | Puppeteer + captura: el reloj toma el color del nuevo modo y sale vapor de la taza; con "reducir movimiento" el vapor queda quieto | ✅ |
| El título de la pestaña muestra el tiempo | Página de pruebas (`24:00 · Trabajo`, `¡Tiempo! 05:00 · Descanso`) | ✅ |
| **5. Contador de sesión** | | |
| Empieza en 0 | Página de pruebas | ✅ |
| Suma 1 solo al completar un bloque de trabajo | Página de pruebas: no suma al reiniciar, al cambiar de modo, al acabar un descanso ni en pausa | ✅ |
| **6. Responsive** | | |
| Sin scroll horizontal a 360 px y 1280 px | Puppeteer (también a 320 px) | ✅ |
| Áreas táctiles ≥ 44 × 44 px | Puppeteer: todos los botones y opciones miden 44 px de alto o más | ✅ |
| Reloj legible a un brazo de distancia | Tamaño medido: 54 px (320), 61 px (360), 80 px (1280), dentro de una taza de 232–336 px | 🟡 Confirmar en un móvil real |
| **General** | | |
| Funciona en Chrome, Firefox y Safari | Chrome ✅ | ⬜ Firefox y Safari |
| Sin errores en la consola | Puppeteer: consola vacía en local y en la web publicada, tras arreglar el favicon (ver sección 4) | ✅ |
| Publicado en GitHub Pages | La web publicada carga la última versión | ✅ |
| **Extra: introducción** | | |
| Se abre la primera vez, se puede saltar y se recuerda | Página de pruebas | ✅ |
| Teclado: foco dentro del dialog, Tab a Saltar con anillo, Esc cierra, foco a Iniciar al salir | Puppeteer | ✅ |
| Con "reducir movimiento" aparece completa y quieta | Puppeteer | ✅ |
| Validador y auditoría de accesibilidad (abierta y cerrada) | html-validate + AccessLint | ✅ |

## 3. Pruebas manuales pendientes

Para no esperar 25 minutos, puedes cambiar temporalmente en `js/app.js`
`trabajo: 25 * 60 * 1000` por `trabajo: 10 * 1000` (y el descanso igual). **Devuélvelo a su
valor antes de hacer commit.**

### Safari (Mac)
- [ ] Abrir la página de pruebas: "Todo correcto".
- [ ] Teclado. **Ojo:** por defecto, en Safari Tab solo salta entre campos de texto. Para
  probar como lo haría quien navega con teclado, activa *Safari → Ajustes → Avanzado →
  "Pulsar Tab para resaltar cada ítem"* (o usa Opción + Tab).
- [ ] Se oye el aviso al terminar un ciclo.

### Firefox
- [ ] Instalarlo (no está en este Mac) y abrir la página de pruebas.
- [ ] Teclado: Tab, flechas en el selector, Enter y Espacio. Anillo de foco visible.
- [ ] Recargar la página estando en Descanso: debe volver a Trabajo y 25:00. Firefox recuerda
  los radios marcados al recargar; `app.js` lo corrige al arrancar.

### Móvil real (iPhone y/o Android)
- [ ] Abrir la página de pruebas publicada: "Todo correcto".
- [ ] Todo se ve bien y se toca con facilidad con el pulgar.
- [ ] El reloj se lee bien con el móvil apoyado en la mesa.
- [ ] Sonido. **Ojo:** en iPhone, con el interruptor de silencio activado, el aviso no suena
  (Web Audio respeta el silencio). Para eso está el aviso visual.

### Pestaña en segundo plano
- [ ] Iniciar un pomodoro **real** de 25 minutos, cambiar a otra pestaña y comprobar que:
  el título de la pestaña va bajando, el aviso suena a su hora (como mucho 1–2 s tarde) y el
  reloj marca el tiempo correcto al volver.

### Lector de pantalla (VoiceOver: Cmd + F5)
- [ ] El reloj **no** se lee cada segundo.
- [ ] El selector se anuncia como "Modo, grupo" y la opción como "Trabajo, botón de opción, seleccionado, 1 de 2".
- [ ] Al pulsar Iniciar se oye el nuevo texto "Pausar". Si no se oye, añadir un aviso en `#anuncio`.
- [ ] Al terminar un ciclo se lee "Fin del bloque de trabajo. Llevas 1 pomodoro…".
- [ ] Al abrirse la introducción se anuncia su título, y los números de la taza **no** se leen
  mientras cuentan.

### Introducción
- [ ] El ritmo se siente agradable, ni lento ni apresurado. Si no, se ajusta `--intro-ritmo`.
- [ ] En el móvil se lee todo sin desplazarse.

## 4. Fallos encontrados y arreglados

| Fallo | Causa | Arreglo |
|---|---|---|
| Error 404 en la consola (local y publicada) | La página no tenía icono, y el navegador lo buscaba por su cuenta en `/favicon.ico` | Icono propio en `assets/icons/favicon.svg`, enlazado en el `<head>` |
| La introducción daba un aviso de "contenido fuera de una región" | El `<dialog>` estaba fuera de `<main>` | Movido dentro de `<main>` |
| El icono de la pestaña no se veía | Su comentario incluía nombres de variables con `--`, que no se permiten dentro de un comentario XML: el SVG quedaba inválido sin dar ningún error | Comentario reescrito sin `--` y SVG comprobado con `xmllint` |

## 5. Limitaciones conocidas (aceptadas para el MVP)

- **Recargar la página lo reinicia todo:** se pierden el tiempo y el contador, como se decidió
  en los casos límite de [03-wireframes.md](03-wireframes.md).
- **Aviso con la pestaña oculta:** los navegadores pueden retrasar los temporizadores de las
  pestañas ocultas. Con el `setTimeout` de un solo disparo, el retraso esperado es de 1–2 s.
- **Móvil con la pantalla apagada:** el navegador del móvil suele congelar la página. El
  tiempo se recalcula bien al volver, pero el sonido puede no llegar a sonar a su hora.
