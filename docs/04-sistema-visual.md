# 04 · Sistema visual

Las reglas visuales del proyecto. Cada valor de aquí es una variable CSS en
[`css/tokens.css`](../css/tokens.css), para cambiar el diseño desde un único sitio.
`styles.css` solo usa esas variables, nunca colores ni medidas sueltos.

## 0. Idea de partida: "Cafetería de autor, de día"

**Dirección:** una cafetería de especialidad a media mañana. Papel crema liso, tinta de café
casi negra, un toque de caramelo y mucho aire. Es la misma cafetería que la versión anterior,
pero de día: más clara, más ordenada y con más sitio para la lista de tareas.

- **Una carta, no un panel de control:** títulos en una serif de alto contraste que mezclan
  una palabra en romana y otra en cursiva ("Deep *focus*", "Slow *break*", "Today's *tasks*"),
  y rótulos diminutos en mayúsculas espaciadas, como los de una carta ("SESSION 2 · FOCUS").
- **El protagonista es un vaso que se llena:** sirope, hielo, leche y café, por capas. Es la
  única pieza llamativa; todo lo demás es tranquilo.
- **El color, con moderación:** el caramelo solo aparece en la palabra en cursiva, en los rótulos
  y en el anillo de foco. Los botones importantes son de color espresso.
- **Qué evité:** neones, degradados morados o azules, cristal exagerado (*glassmorphism*),
  sombras duras, y que la lista de tareas pareciera un tablero tipo Trello (son filas con líneas
  finas, no tarjetas). Tampoco hay emojis como iconos: los marcadores son granos de café hechos
  con CSS.

### Direcciones anteriores

1. **"Grafito y pastel"** (la primera): minimalista, fría y vacía.
2. **"Cafetería al caer la tarde"**: oscura y cálida, con una taza vista desde arriba. Dio el
   ambiente, pero era pesada para una página que ahora tiene ajustes y tareas.

Sus valores están al final de `tokens.css`, en "DIRECCIONES ANTERIORES".

---

## 1. Colores

| Rol | Variable | Valor | Por qué |
|-----|----------|-------|---------|
| Fondo | `--color-fondo` | `#F5EFE6` | Crema muy claro y liso, sin grano ni halo |
| Superficie | `--color-superficie` | `#FFFCF7` | Blanco cálido para las tarjetas de ajustes y los campos |
| Texto | `--color-texto` | `#2A1E17` | Café casi negro: más suave que el negro puro |
| Texto secundario | `--color-texto-secundario` | `#6B5E55` | Gris cálido para lo que acompaña |
| Borde | `--color-borde` | `#8F7E6F` | Bordes de controles (botón secundario, campos, casillas) |
| Línea | `--color-linea` | `#E6DCCF` | Separa las filas de tareas. Solo decora |
| Focus | `--color-trabajo` | `#96592C` | Caramelo tostado. El propuesto (`#A8693A`) solo daba 3.87:1; se oscureció hasta pasar AA |
| Break | `--color-descanso` | `#5F6F53` | Salvia apagada: suave y cálida, en lugar del azul porcelana |
| Espresso | `--color-espresso` | `#2A1E17` | Botón principal y opciones elegidas |
| Sobre espresso | `--color-sobre-espresso` | `#F5EFE6` | Texto crema encima del espresso |
| Error | `--color-error` | `#9B3A2B` | Óxido: distinto del caramelo, para los mensajes de error |
| Deshabilitado | `--color-deshabilitado-fondo` / `-texto` | `#ECE4D9` / `#6E6259` | Botón y opciones bloqueados |

**Acento según el modo:** los componentes usan `--color-acento`, nunca `--color-trabajo` ni
`--color-descanso` directamente. Con `data-modo="descanso"` en el `<body>`, el acento pasa a
salvia en toda la página. El anillo de foco (`--color-foco`) se redeclara en `:root, [data-modo]`:
una variable hecha con `var()` se calcula donde se declara, y si solo estuviera en `:root` se
quedaría siempre en caramelo.

**Caramelo y salvia tienen casi la misma luminosidad.** Con algunos tipos de daltonismo pueden
parecer iguales, así que el modo **nunca depende solo del color**:
- se nombra con texto ("Deep focus" / "Slow break", "SESSION 1 · FOCUS");
- la bebida del vaso cambia de **claridad**: café oscuro en Focus, leche clara en Break.

### Contraste (WCAG AA)

**Texto ≥ 4.5:1** (también el pequeño) · **bordes, foco y controles ≥ 3:1**.

| Combinación | Ratio | ¿Cumple? |
|-------------|-------|----------|
| Texto sobre fondo / superficie | **14.17 / 15.83:1** | ✅ AA y AAA |
| Secundario sobre fondo / superficie | **5.47 / 6.11:1** | ✅ AA |
| Caramelo (rótulos, cursiva) sobre fondo / superficie | **4.88 / 5.45:1** | ✅ AA |
| Salvia sobre fondo / superficie | **4.73 / 5.28:1** | ✅ AA |
| Crema sobre espresso (normal / hover / pulsado) | **14.17 / 9.78 / 15.51:1** | ✅ AA y AAA |
| Deshabilitado sobre su fondo / sobre el fondo / sobre superficie | **4.69 / 5.17 / 5.77:1** | ✅ AA (no es obligatorio, pero así se lee) |
| Error sobre fondo / superficie | **6.06 / 6.76:1** | ✅ AA |
| Borde sobre fondo / superficie | **3.41 / 3.81:1** | ✅ (mínimo 3:1) |
| Anillo de foco caramelo / salvia sobre fondo | **4.88 / 4.73:1** | ✅ (mínimo 3:1) |

**Medido también en la página**, no solo en la tabla: un guion recorre cada texto visible, calcula
su fondo real y su ratio. Se probó en seis estados: intro terminada, app inicial, tareas con un
error, pausa con los ajustes bloqueados, modo Break e intro abierta en Break. El mínimo fue
**4.69:1** (el botón Reset deshabilitado) y ningún texto bajó de 4.5:1.

El vaso es una ilustración `aria-hidden`: el tiempo lo da el reloj, así que sus colores no
necesitan un contraste mínimo.

---

## 2. Tipografía

- **[Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond)**, para los títulos
  y el reloj. Es una serif de alto contraste, en peso regular y su cursiva.
  - Tiene **cifras alineadas y de ancho fijo** (`lnum` y `tnum`): con
    `font-variant-numeric: lining-nums tabular-nums` el reloj no "baila" cada segundo.
  - Se comprobó con fontTools. Playfair y Fraunces se descartaron porque no tienen `tnum`.
- **[Jost](https://fonts.google.com/specimen/Jost)**, para la interfaz. Es una sans geométrica y
  fina, en pesos 400 y 500. Tiene `tnum`. DM Sans se descartó por no tenerlo.
- **Respaldo:** Garamond / Georgia y la fuente del sistema.

| Elemento | Variable | Tamaño | Fuente |
|----------|----------|--------|--------|
| Reloj | `--texto-reloj` | `clamp(4.5rem, 20vw, 8.5rem)` → 72–136 px | Cormorant 400 |
| Títulos ("Deep *focus*") | `--texto-titulo-grande` | `clamp(2.5rem, 7vw, 3.5rem)` → 40–56 px | Cormorant 400 + cursiva |
| Nombre, "Now brewing", estado vacío | `--texto-titulo` | 1.375rem (22 px) | Cormorant |
| Texto | `--texto-base` | 1rem (16 px) | Jost 400 |
| Texto pequeño | `--texto-pequeno` | 0.875rem (14 px) | Jost 400 |
| Botones | `--texto-boton` | 0.8125rem (13 px), mayúsculas, `0.16em` | Jost 500 |
| **Etiqueta** | `--texto-etiqueta` | 0.6875rem (11 px), mayúsculas, `0.2em` | Jost 500 |

- **La etiqueta va en minúsculas en el HTML** y las mayúsculas las pone el CSS
  (`text-transform`). Así los lectores de pantalla no la deletrean letra a letra.
- **El reloj va en peso regular**, no en negrita: el contraste del trazo ya le da presencia.

---

## 3. Espaciado y composición

Escala de 8: `--espacio-xs` (8 px) … `--espacio-3xl` (96 px, el "aire" entre bloques grandes).

| Variable | Valor | Uso |
|----------|-------|-----|
| `--ancho-maximo` | 72rem (1152 px) | Caben las dos columnas en escritorio |
| `--ancho-lectura` | 28rem | Texto de la introducción, unas 55 letras por línea |
| `--ancho-tareas` | 40rem | La lista de tareas |
| `--tactil-minimo` | 44 px | Área mínima de toque |
| `--tamano-casilla` | 24 px | Casilla de las tareas (mínimo WCAG 2.5.8; su etiqueta también se pulsa) |

**Composición:**
- **Móvil:** todo apilado. Ajustes, el vaso, y debajo la etiqueta, el título, el selector, el
  reloj, los controles y el contador. Después, las tareas.
- **Desde 40rem:** la cabecera muestra los enlaces y las tarjetas de ajustes van en fila, con
  la leyenda a la izquierda.
- **Desde 60rem:** el temporizador pasa a dos columnas, con el texto a la izquierda y el vaso a
  la derecha.

---

## 4. Bordes, radios y sombras

| Variable | Valor | Uso |
|----------|-------|-----|
| `--radio-completo` | 999 px | Píldoras: botones, opciones, campos |
| `--radio-pequeno` | 12 px | Tarjetas de ajustes y la tarjeta de ejemplo de la intro |
| `--borde-grosor` | 1 px | Bordes finos |
| `--foco-grosor` / `--foco-separacion` | 2 px / 3 px | Anillo de foco fino, en el color del modo y separado del control |
| `--sombra-suave` | doble sombra muy difusa | Tarjetas: separan sin "flotar" |
| `--color-sombra-vaso` | sombra en el suelo | Bajo el vaso, como sobre una mesa |

---

## 5. Componentes

### Botones
| Estado | Principal (espresso) | Secundario (borde fino) |
|--------|----------------------|-------------------------|
| Normal | Fondo espresso, texto crema, mayúsculas espaciadas | Transparente, borde `--color-borde` |
| Hover (solo con ratón) | `--color-espresso-hover` | Fondo superficie |
| Pulsado | `--color-espresso-pulsado` + `scale(0.98)` | Fondo superficie + `scale(0.98)` |
| Foco | Anillo de 2 px en el acento, separado 3 px | Igual |
| Deshabilitado | Fondo y texto deshabilitados, `not-allowed` | Igual |

### Píldoras (`.pildoras`)
Radios nativos ocultos a la vista, con su etiqueta como píldora. Las usan el selector de modo y
las duraciones. La no elegida es solo texto secundario; la elegida va rellena en espresso. El
anillo de foco se dibuja en la etiqueta. Desactivadas, la elegida se sigue viendo.

### Ajustes
Tarjetas pequeñas (superficie, 12 px, sombra suave). La leyenda es una etiqueta del color de su
modo: "STUDY" en caramelo y "BREAK" en salvia. El campo "Custom" es una píldora con borde fino.
Si no es válido, su borde se engrosa en óxido y el mensaje lo explica con palabras.

### Tareas
Filas separadas por `--color-linea`, sin tarjetas.
- **Casilla:** un checkbox nativo con `appearance: none`, redondo; marcado, se rellena de espresso
  con una marca crema.
- **Completar:** un tachado que se dibuja de izquierda a derecha (un fondo de 1 px que crece,
  también en varias líneas) y el texto pasa a secundario.
- **"Set as current":** un botón mini con texto de etiqueta; pulsado (`aria-pressed="true"`),
  se rellena de espresso.
- **Borrar:** una "×" hecha con dos líneas de CSS. Con ratón, aparece al pasar por la fila o al
  llegar con el teclado; en pantallas táctiles se ve siempre.
- **Granos de café (`.grano`):** una elipse inclinada con el surco claro. Marcan los pomodoros de
  cada tarea y los pasos de la introducción.

---

## 6. El vaso

Un vaso alto visto de frente, hecho solo con CSS y reutilizable: la misma estructura y las
mismas clases en la app y en la introducción. Es `aria-hidden`.

**Cómo se llena:** `app.js` le pasa `--progreso` (de 0 a 1) y `data-modo`. Cada capa calcula
su altura con `clamp()`:

| Progreso | Focus |
|----------|-------|
| 0 → 0.12 | Sirope oscuro en el fondo (`--color-sirope`) |
| 0.12 | **Caen los hielos** con un pequeño rebote (`--transicion-hielo`). `app.js` pone `data-hielo` |
| 0.12 → 0.55 | Leche (`--color-leche`) |
| 0.55 → 1 | Café por encima (`--color-cafe`) |

- **Break:** una sola bebida más clara, leche con canela (`--color-leche-canela`), que también se
  llena con el progreso.
- **Bordes difuminados:** cada capa lleva `filter: blur()` y se sale por los lados y por abajo,
  donde el vidrio la recorta. Así solo se ve suave la línea entre capas.
- **Pausa:** los hielos dejan de balancearse (`animation-play-state: paused`) y el reloj se
  atenúa a secundario.
- **Fin de ciclo (`data-aviso="fin"`):**
  - gotas de condensación que resbalan y un brillo que cruza el vaso, 4 veces
    (`--aviso-duracion`, `--aviso-repeticiones`);
  - mientras dura el aviso, el vaso muestra **lleno** el ciclo que acaba de terminar.
- **Reducir movimiento:** no hay gotas, ni caídas, ni balanceos. El aviso queda como un brillo
  quieto en el centro del vaso.

---

## 7. Introducción (onboarding)

Un `<dialog>` a pantalla completa, transparente: el color lo pone su `::backdrop`, que pasa de
blanco cálido a crema al empezar. El vaso grande va a la izquierda (arriba en móvil) y el texto a
la derecha, con mucho aire. Todo se mide en pasos de `--intro-ritmo` (0,6 s), y `app.js` lee la
misma variable.

| Momento | Escena | Qué pasa |
|---------|--------|----------|
| 0 s | 1 | El fondo se templa; el vaso vacío aparece subiendo un poco. |
| 0,7 s | 2 | Etiqueta "HOW IT WORKS", título "A timer to *focus*, slowly." y paso 1. El vaso se llena con las capas de Focus y el número de debajo cuenta de 00:00 a los minutos de Focus. |
| 2,5 s | 3 | Paso 2. El vaso pasa a la bebida de Break y cuenta hasta sus minutos. |
| 3,9 s | 4 | Paso 3. Aparece una lista de ejemplo ("Read chapter 3", "Finish slides"): la primera se tacha y gana un grano. |
| 5,4 s | 5 | Paso 4 y gotas en el vaso. |
| 6,3 s | 6 | Aparece "LET'S BREW". |
| Al cerrar | — | **Fundido cruzado:** la escena y su fondo se desvanecen mientras la app se construye debajo (ajustes → título y reloj → vaso → controles → tareas). |

- **Los minutos son los elegidos:** los pasos 1 y 2 y la cuenta salen de `DURACIONES_MS`. En el
  HTML no hay números fijos.
- **Los marcadores son granos:** caramelo (Focus), salvia (Break) y neutros.
- **Nada desaparece antes de poder leerse:** los textos se acumulan.
- **Teclado y lector de pantalla:**
  - el foco empieza en el propio dialog, así que se anuncia su título;
  - "Let's brew" no se puede enfocar hasta que se ve;
  - "Skip" y Esc cierran;
  - la ilustración (vaso, número y lista de ejemplo) es `aria-hidden`.
- **Reducir movimiento:** todo aparece visible desde el principio, con el vaso lleno y quieto y
  sin gotas.

---

## 8. Movimiento

- **Lento y suave:** de 200 a 600 ms con `ease-out`. Lo único con rebote es la caída del hielo
  y el grano que gana una tarea.
- **Entrada de la app** (tras la intro): ajustes → título y reloj → vaso → controles → tareas.
- **Tareas:** al añadir o borrar, la fila se funde y cambia de alto con suavidad (`grid-template-rows`
  de `0fr` a `1fr`). Al completar, primero se ve el tachado y después la fila baja al final.
- **Reducir movimiento:** las transiciones duran 0 ms, la intro aparece terminada y no hay gotas,
  caídas ni balanceos. El desplazamiento suave de los enlaces de la cabecera también se desactiva.
