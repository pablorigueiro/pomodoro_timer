# 04 · Sistema visual

Las reglas visuales del proyecto. Cada valor de aquí es una variable CSS en
[`css/tokens.css`](../css/tokens.css), para cambiar el diseño desde un único sitio.

## 0. Idea de partida: "Cafetería al caer la tarde"

**Dirección:** cálida y acogedora (*cozy*), como estudiar en una cafetería con la luz de las
lámparas. Fondo de **madera oscura**, texto **crema de leche** y dos acentos que explican el modo:
**caramelo para trabajar** (el café con leche) y **azul porcelana para descansar** (la taza de té).

- **Por qué oscuro y cálido:** se mira durante 25 minutos sin cansar, como en la versión
  anterior, pero el marrón y la luz de lámpara dan el ambiente de cafetería que el gris no tenía.
- **El protagonista es una taza:** el reloj está dentro de una taza vista desde arriba, y su aro
  de crema se va llenando con el tiempo. Es la única pieza llamativa; todo lo demás es discreto.
- **No es solo decoración:** el aro dice cuánto llevas del ciclo, y el vapor que sale de la taza
  avisa de que el ciclo ha terminado ("tu café está listo").
- **Qué evité:** el fondo crema con una serif y un acento terracota, que es la estética "cálida"
  más repetida, y llenar la pantalla de dibujos de café. Hay una sola taza y nada más.

### Por qué se cambió la primera versión

La primera dirección, "Grafito y pastel", era minimalista: fondo gris, rosa y azul pastel y la
fuente Manrope. Funcionaba, pero se sentía fría y vacía. Se mantuvo lo que funcionaba (fondo
oscuro, dos acentos suaves, texto siempre junto al color, contraste AA) y se cambió el ambiente.
Sus valores están al final de `tokens.css`.

---

## 1. Colores

| Rol | Variable | Valor | Por qué |
|-----|----------|-------|---------|
| Fondo | `--color-fondo` | `#2A1E18` | Madera de nogal oscura, la barra de la cafetería. Cálido, sin llegar al negro. |
| Superficie | `--color-superficie` | `#3A2B23` | Un escalón más claro para el selector y el botón deshabilitado. |
| Borde | `--color-borde` | `#8D7766` | Separa zonas (3.83:1) sin llamar la atención. |
| Texto principal | `--color-texto` | `#F4E9DA` | Crema de leche: más cálido y menos duro que el blanco. |
| Texto secundario | `--color-texto-secundario` | `#CDB9A3` | Para el título y el contador. Baja la jerarquía sin perder legibilidad. |
| Trabajo | `--color-trabajo` | `#E8AC6E` | Caramelo: cálido y con energía, como el café con leche. |
| Descanso | `--color-descanso` | `#A8C6DE` | Azul porcelana: frío y sereno, como una taza de té. |
| Foco | `--color-foco` | `#FFF1BF` | Crema muy clara y luminosa, para que el foco de teclado se vea en los dos modos. |

**La taza:**

| Parte | Variable | Valor |
|-------|----------|-------|
| Borde y asa (porcelana) | `--color-porcelana` | `#EFE6D8` |
| Platillo | `--color-platillo` | `#D9CBB8` |
| Café | `--color-cafe` / `--color-cafe-claro` | `#4A2E20` / `#5C3A28` (centro, donde da la luz) |
| Parte del aro sin llenar | `--color-aro-vacio` | crema al 12 % |

**Ambiente:** un halo de **luz de lámpara** (`--color-lampara`, caramelo al 14 %) cae desde
arriba, y un **grano** muy fino (`--textura-grano`) quita la sensación de fondo plano, como la
madera o el papel.

**Caramelo y azul se distinguen también con daltonismo:** el daltonismo más común confunde el
rojo con el verde, pero conserva el eje azul-amarillo, que es justo el que separa estos dos
colores. Aun así, el modo siempre va acompañado de texto (ver sección 5).

**Acento según el modo:** los componentes no usan `--color-trabajo` ni `--color-descanso`
directamente, sino `--color-acento`. Al poner `data-modo="descanso"` en el `<body>`, el acento
pasa a azul en toda la página, aro de la taza incluido.

### Contraste (WCAG AA)

**Texto normal ≥ 4.5:1** · **bordes y elementos de interfaz ≥ 3:1**.

| Combinación | Ratio | ¿Cumple? |
|-------------|-------|----------|
| Texto principal sobre fondo | **13.50:1** | ✅ AA y AAA |
| Texto principal sobre el fondo con la luz de lámpara | **10.10:1** | ✅ AA y AAA |
| Texto secundario sobre fondo / con luz | **8.53:1** / **6.38:1** | ✅ AA |
| Texto secundario sobre superficie | **7.14:1** | ✅ AA y AAA |
| Reloj crema sobre el café (centro claro) | **8.38:1** | ✅ AA y AAA |
| Reloj caramelo sobre el café (centro claro) | **5.05:1** | ✅ AA |
| Reloj azul sobre el café (centro claro) | **5.64:1** | ✅ AA |
| Reloj en pausa (secundario) sobre el café (centro claro) | **5.29:1** | ✅ AA |
| Texto oscuro sobre botón trabajo (normal / hover / pulsado) | **8.14 / 9.44 / 6.29:1** | ✅ AA |
| Texto oscuro sobre botón descanso (normal / hover / pulsado) | **9.09 / 10.26 / 7.02:1** | ✅ AA |
| Texto deshabilitado sobre superficie | **4.61:1** | ✅ AA (no es obligatorio, pero así se lee) |
| Borde sobre fondo | **3.83:1** | ✅ (mínimo 3:1) |
| Anillo de foco sobre fondo | **14.33:1** | ✅ |

*Hover y pulsado:* **hover** = color base con un 20 % de blanco; **pulsado** = color base con
un 12 % de negro. Es una regla fija, así que los dos modos se comportan igual.

---

## 2. Tipografía

Dos familias de Google Fonts, con papeles muy distintos:

- **[Young Serif](https://fonts.google.com/specimen/Young+Serif)**, para el título y el reloj.
  Es una serif robusta y redondeada que recuerda a los rótulos pintados de las cafeterías.
  Tiene un solo grosor (400).
- **[Nunito](https://fonts.google.com/specimen/Nunito)**, para la interfaz (botones, selector y
  contador). Sus terminaciones redondeadas acompañan a la taza y se lee bien en tamaños pequeños.
  Pesos 400, 500 y 700.
- **Respaldo:** si no cargan, se usan Georgia (serif) y la fuente del sistema. La página sigue
  viéndose bien.

| Elemento | Variable | Tamaño | Fuente y peso | Por qué |
|----------|----------|--------|---------------|---------|
| Reloj | `--texto-reloj` | `clamp(3.25rem, 17vw, 5rem)` → 52–80 px | Young Serif 400 | Crece con la pantalla y siempre cabe dentro de la taza. |
| Título | `--texto-titulo` | 1.5rem (24 px) | Young Serif 400 | El "rótulo" de la cafetería, discreto en color. |
| Texto | `--texto-base` | 1rem (16 px) | Nunito 500 / 700 | 16 px es el mínimo cómodo en móvil. |
| Texto pequeño | `--texto-pequeno` | 0.875rem (14 px) | Nunito 400 | Contador. |

- **Cifras del reloj (`font-variant-numeric: lining-nums tabular-nums`):**
  - Young Serif trae por defecto cifras "de estilo antiguo" (el 5 baja por debajo de la línea)
    y de distinto ancho.
  - `lining-nums` las pone todas a la misma altura, y `tabular-nums` les da el mismo ancho para
    que el reloj no "baile" cada segundo.
  - Se comprobó que la fuente trae las dos funciones (`lnum` y `tnum`). Otras candidatas, como
    Fraunces, se descartaron porque no tienen cifras de ancho fijo.
- **No se usa negrita en Young Serif:** como solo tiene un grosor, el navegador la "falsearía"
  engordando las letras, y se vería mal.
- **El reloj es más pequeño que en la versión anterior** (52–80 px frente a 72–144 px) porque
  ahora el protagonista es la taza entera, que mide 232–336 px. Sigue leyéndose a un brazo de
  distancia.

---

## 3. Espaciado y la taza

Escala basada en múltiplos de 8, igual que antes: `--espacio-xs` (8 px) … `--espacio-2xl` (64 px).

| Variable | Valor | Uso |
|----------|-------|-----|
| `--taza-tamano` | `clamp(14.5rem, 72vw, 21rem)` → 232–336 px | Diámetro de la taza: fluida, como el reloj |
| `--taza-borde` | 10 px | Canto de porcelana |
| `--platillo-ancho` | 14 px | Cuánto asoma el platillo alrededor |
| `--aro-grosor` | 8 px | Aro de crema que marca el progreso |
| `--ancho-maximo` | 32rem (512 px) | El contenido no se estira en escritorio |
| `--tactil-minimo` | 44 px | Área mínima de toque |

**Cómo está hecha la taza (solo CSS):** un círculo con borde de porcelana; el platillo es una
sombra sólida alrededor; el asa es un pseudoelemento (`::after`); y el aro de progreso es un
`conic-gradient` (un "quesito" que crece) recortado con una máscara para dejar solo el borde.
`app.js` le pasa la variable `--progreso`, de 0 a 1.

---

## 4. Bordes y radios

| Variable | Valor | Uso |
|----------|-------|-----|
| `--radio-completo` | 999 px (píldora) | Botones: suaves y "tocables" |
| `--radio-pequeno` | 12 px | Selector de modo. Algo más redondeado que antes, a juego con la taza |

- **Grosor de borde:** 1 px. **Anillo de foco:** 3 px, separado 3 px.
- **Sombras:** solo una, la de la taza sobre la mesa (`--sombra-taza`), porque es el único
  objeto "físico" de la pantalla. El resto marca la profundidad con `--color-superficie`.

---

## 5. Estados

### Botón principal (Iniciar / Pausar / Continuar)

| Estado | Aspecto |
|--------|---------|
| **Normal** | Fondo `--color-acento` (caramelo o azul), texto oscuro, píldora |
| **Hover** (solo con ratón) | `--color-acento-hover`, un tono más claro |
| **Pulsado** | `--color-acento-pulsado` y `scale(0.98)`: se "hunde" |
| **Foco** (teclado) | Anillo de 3 px `--color-foco` separado 3 px |
| **Deshabilitado** | Fondo `--color-superficie`, texto `--color-deshabilitado-texto`, `cursor: not-allowed` |

### La taza y el reloj

| Estado | Aspecto |
|--------|---------|
| Parado | Reloj crema; aro vacío (o lleno hasta donde se quedó) |
| En marcha | Reloj en `--color-acento`; el aro se llena en el sentido de las agujas del reloj |
| Pausado | Reloj en `--color-texto-secundario` y el botón dice "Continuar" |
| Modo trabajo / descanso | Acento caramelo / azul y la palabra "Trabajo" / "Descanso" visible |
| Ciclo terminado | El reloj toma el color del nuevo modo, **sale vapor de la taza** 4 veces (`--vapor-*`), el título de la pestaña empieza por "¡Tiempo!" y suena un aviso. Dura hasta la siguiente acción. |

- *Por qué el modo siempre lleva texto:* el color nunca debe ser la única forma de dar
  información (WCAG). La palabra "Trabajo" o "Descanso" siempre acompaña al color.
- *Movimiento:* el vapor es el único movimiento que no provoca la persona, y solo aparece al
  terminar un ciclo. Con "reducir movimiento" activado no se mueve: se queda quieto y visible
  mientras dura el aviso, y las transiciones duran 0 ms.

---

## 6. Introducción (onboarding)

**Referencia:** un vídeo de Dribbble en el que la pantalla se vacía, un halo de luz crece, el
indicador central se construye mientras su número sube contando, y después el resto de la
interfaz aparece en cascada a su alrededor. Se adaptó a la cafetería: **"se prepara tu café"**.

Es un `<dialog>` a pantalla completa. Todo se mide en pasos de `--intro-ritmo` (0,6 s), así que
cambiar ese único valor acelera o frena la escena entera. `app.js` lee la misma variable.

| Momento | Pasos | Qué pasa |
|---------|-------|----------|
| 0 s | 0 | Se enciende la luz: un halo cálido crece tras la taza y la taza aparece. |
| 0,9 s | 1,5 | Entra el título. La taza cuenta de 00:00 a **25:00** en caramelo y su aro se llena. Entra el paso "Trabaja 25 minutos". |
| 3 s | 5 | La taza pasa a **azul porcelana** y cuenta hasta **05:00**. Entra el paso "Descansa 5 minutos". |
| 4,8 s | 8 | **Sale vapor.** Entra el paso "Cada bloque suma un pomodoro". |
| 5,7 s | 9,5 | Aparece el botón **Empezar**. |
| Al pulsar Empezar | — | La escena se desvanece, queda la madera vacía y la app se construye en cascada: taza, selector, botones, contador y cabecera. |

- **Por qué la taza cuenta:** es el equivalente del número que sube en la referencia, pero
  además enseña el método. Se ve en acción lo que dura cada parte.
- **Nada desaparece antes de poder leerse:** los textos se acumulan, no se sustituyen. Así
  nadie se queda sin leer un paso por leer despacio.
- **Siempre se puede salir:** "Saltar" está visible desde el principio, y también funciona Esc.
- **Teclado y lector de pantalla:** el `<dialog>` modal mantiene el foco dentro y oculta la
  app de detrás.
  - El foco empieza en el propio dialog, así que se anuncia su título.
  - "Empezar" no se puede enfocar hasta que se ve.
  - Al cerrar, el foco va a "Iniciar".
- **Reducir movimiento:** la escena aparece completa y quieta, y "Empezar" cierra al instante.
- **Solo la primera vez:** se recuerda en `localStorage`. "Cómo funciona", en la cabecera, la
  vuelve a abrir.
- **Contraste:** el halo (`--color-resplandor`, caramelo al 22 %) aclara el fondo hasta
  `#543D2B`. Sobre él, el texto da 8.42:1 y el secundario 5.32:1.
