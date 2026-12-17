# 04 · Sistema visual

Las reglas visuales del proyecto. Cada valor de aquí es una variable CSS en
[`css/tokens.css`](../css/tokens.css), para cambiar el diseño desde un único sitio.

## 0. Idea de partida: "Grafito y pastel"

**Dirección:** minimalista, calmada y oscura. Un fondo **grafito cálido**, casi sin color,
deja que dos **acentos pastel** expliquen el modo: **rosa para trabajar, azul para descansar**.

- **Por qué un fondo neutro:** si el fondo no tiene color propio, el único color de la
  pantalla es el del modo actual, y el mensaje "estás trabajando / descansando" llega sin ruido.
- **Por qué pastel:** los tonos suaves (poco saturados) se pueden mirar durante 25 minutos
  sin cansar la vista. Encaja con el estilo calmado.
- **Un solo protagonista:** el reloj es el único elemento llamativo. Todo lo demás es
  discreto. Esto aplica lo que vimos en las referencias: minimalismo y el temporizador en el centro.
- **Qué evité:** negro puro con un único color chillón. Es la estética oscura más genérica y
  la que más cansa en sesiones largas.

---

## 1. Colores

### Paleta elegida: "Grafito y pastel"

| Rol | Variable | Valor | Por qué |
|-----|----------|-------|---------|
| Fondo | `--color-fondo` | `#1E1E1C` | Grafito con un toque cálido: menos duro que el negro puro (`#000`) y sin el tono azulado frío de muchos modos oscuros. |
| Superficie | `--color-superficie` | `#292926` | Un escalón más claro para zonas elevadas. En modo oscuro la profundidad se marca con claridad, no con sombras. |
| Borde | `--color-borde` | `#6F6E68` | Lo bastante visible para separar zonas (3:1), sin llamar la atención. |
| Texto principal | `--color-texto` | `#F0EEE8` | Blanco roto cálido: el blanco puro sobre oscuro "vibra" y cansa la vista. |
| Texto secundario | `--color-texto-secundario` | `#AEACA4` | Para lo menos importante (contador, ayudas). Baja la jerarquía sin perder legibilidad. |
| Trabajo | `--color-trabajo` | `#E9A3C0` | Rosa pastel: cálido y con energía, pero suave; marca el modo activo sin alarmar. |
| Descanso | `--color-descanso` | `#A9C4EE` | Azul pastel: frío y sereno, se asocia con calma. Lo opuesto, cálido/frío, al rosa. |
| Foco | `--color-foco` | `#F5E6A8` | Amarillo crema, distinto del rosa y del azul, para que el foco de teclado se vea siempre. |

**Ventaja frente al rojo/verde:** el rosa y el azul se diferencian también en *temperatura*
(cálido / frío) y algo en luminosidad. Por eso es más fácil distinguirlos que un rojo y un
verde, que es la confusión típica del daltonismo más común. Aun así, el modo siempre irá
acompañado de texto (ver sección 5).

**Acento según el modo:** los componentes no usan `--color-trabajo` ni `--color-descanso`
directamente, sino `--color-acento`. Al poner `data-modo="descanso"` en el `<body>`, el
acento pasa a azul en toda la página.
*Por qué:* con un único interruptor se cambia todo, y no hace falta tocar cada componente desde JavaScript.

### Contraste (WCAG AA)

Calculado con la fórmula oficial de WCAG. **Texto normal ≥ 4.5:1** · **bordes y elementos
de interfaz ≥ 3:1**.

| Combinación | Ratio | ¿Cumple? |
|-------------|-------|----------|
| Texto principal sobre fondo | **14.39:1** | ✅ AA y AAA |
| Texto principal sobre superficie | **12.57:1** | ✅ AA y AAA |
| Texto secundario sobre fondo | **7.34:1** | ✅ AA y AAA |
| Texto secundario sobre superficie | **6.42:1** | ✅ AA |
| Color trabajo sobre fondo (reloj) | **8.32:1** | ✅ AA y AAA |
| Color descanso sobre fondo (reloj) | **9.40:1** | ✅ AA y AAA |
| Texto oscuro sobre botón trabajo | **8.32:1** | ✅ AA y AAA |
| Texto oscuro sobre botón trabajo (hover) | **9.61:1** | ✅ AA y AAA |
| Texto oscuro sobre botón trabajo (pulsado) | **6.44:1** | ✅ AA |
| Texto oscuro sobre botón descanso | **9.40:1** | ✅ AA y AAA |
| Texto oscuro sobre botón descanso (hover) | **10.64:1** | ✅ AA y AAA |
| Texto oscuro sobre botón descanso (pulsado) | **7.24:1** | ✅ AA y AAA |
| Texto deshabilitado sobre superficie | **4.68:1** | ✅ AA (no es obligatorio, pero así se lee) |
| Borde sobre fondo | **3.26:1** | ✅ (mínimo 3:1 para interfaz) |
| Anillo de foco sobre fondo | **13.33:1** | ✅ |

*Por qué el texto del botón es oscuro:* sobre colores claros como el rosa o el azul pastel,
el texto oscuro da mucho más contraste que el blanco.

*Cómo se sacan hover y pulsado:* **hover** = color base mezclado con un 20 % de blanco (más
claro). **Pulsado** = color base con un 12 % de negro (más oscuro). Es una regla fija, así que
los dos modos se comportan igual.

### Paletas descartadas

Quedan comentadas al final de `tokens.css` como referencia:

- **"Tomate de noche":** fondo berenjena `#1C1A24`, trabajo coral `#FF8F80` y descanso verde
  `#8CD3A4`. Era la más ligada al tema del tomate, pero rojo y verde son la combinación que
  más se confunde con daltonismo.
- **"Mar de noche":** fondo azul `#12202B`, trabajo ámbar `#F4B860` y descanso cian
  `#7CCBDD`. Era más fría y "nocturna".

---

## 2. Tipografía

**Fuente:** [Manrope](https://fonts.google.com/specimen/Manrope) (Google Fonts, gratuita),
una sola familia para todo.
- **Por qué Manrope:** es geométrica pero suave, con formas abiertas. Sus números se ven
  limpios y modernos a tamaño gigante sin resultar fríos.
- **Por qué una sola familia:** menos cosas que descargar y menos ruido visual. La jerarquía
  se consigue con tamaño y grosor.
- **Respaldo:** `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Si Manrope no
  carga, se usa la fuente del sistema y la página sigue viéndose bien.

| Elemento | Variable | Tamaño | Peso | Interlineado | Por qué |
|----------|----------|--------|------|--------------|---------|
| Reloj | `--texto-reloj` | `clamp(4.5rem, 22vw, 9rem)` → 72–144 px | 300 (fino) | 1 | Es lo principal. Crece con la pantalla, y el trazo fino a tamaño enorme se ve sereno, no agresivo. |
| Título | `--texto-titulo` | 1.5rem (24 px) | 700 | 1.5 | Identifica la app sin competir con el reloj. |
| Texto | `--texto-base` | 1rem (16 px) | 500 | 1.5 | 16 px es el mínimo cómodo en móvil. Por debajo, iOS hace zoom en los formularios. |
| Texto pequeño | `--texto-pequeno` | 0.875rem (14 px) | 400 | 1.5 | Contador y textos de apoyo. |

- **Números de ancho fijo:** el reloj usará `font-variant-numeric: tabular-nums`.
  *Por qué:* en Manrope el "1" es más estrecho que el "0". Sin esto, el reloj "baila"
  a los lados cada segundo. Comprobado: Manrope incluye la función `tnum` que lo permite.
- **`rem` en vez de `px`:** respeta el tamaño de letra que la persona configuró en su navegador.
- **`clamp()`:** el reloj tiene un tamaño mínimo, uno ideal (22 % del ancho de pantalla) y
  uno máximo. Es responsive sin media queries.
- **Letras del reloj un poco más juntas (`-0.02em`):** a tamaños muy grandes el espacio
  entre letras parece mayor de lo que es, y así se compensa.

> **Pendiente para el siguiente paso:** Manrope hay que cargarla con un `<link>` de Google
> Fonts en el `<head>` de `index.html`, y también enlazar `css/tokens.css`, antes que
> `styles.css`. No lo he hecho porque en este paso no se toca el HTML.

---

## 3. Espaciado

Escala basada en múltiplos de 8.
*Por qué 8:* casi todas las pantallas tienen tamaños divisibles entre 8, y usar pocos
valores fijos hace que todo quede alineado y con un ritmo coherente, sin decidir cada margen a ojo.

| Variable | Valor | Uso típico |
|----------|-------|------------|
| `--espacio-xs` | 8 px | Entre un icono y su texto |
| `--espacio-sm` | 16 px | Relleno interior de botones, margen lateral en móvil |
| `--espacio-md` | 24 px | Entre botones y elementos relacionados |
| `--espacio-lg` | 32 px | Entre el reloj y los botones |
| `--espacio-xl` | 48 px | Entre bloques de la pantalla |
| `--espacio-2xl` | 64 px | Márgenes grandes en escritorio |

- **Ancho máximo del contenido:** `--ancho-maximo: 32rem` (512 px). En escritorio el contenido
  queda centrado y no se estira, que es lo que decidimos en los wireframes.
- **Área táctil mínima:** `--tactil-minimo: 44px`. Es el mínimo recomendado para tocar con
  el dedo sin fallar (está en el MVP).
- **Breakpoint:** uno solo, hacia `40rem` (640 px), cuando haga falta. Como el reloj ya es
  fluido, seguramente basta con eso.

---

## 4. Bordes y radios

Solo dos radios.
*Por qué:* pocas formas distintas hacen que la interfaz parezca coherente, y la forma también
comunica qué es cada cosa.

| Variable | Valor | Uso | Por qué |
|----------|-------|-----|---------|
| `--radio-completo` | 999 px (píldora) | Botones | Los bordes totalmente redondos se ven suaves y "tocables", y encajan con el tono calmado. |
| `--radio-pequeno` | 8 px | Selector de modo, superficies | Suaviza las cajas sin confundirlas con botones. |

- **Grosor de borde:** `--borde-grosor: 1px`. Separa sin pesar.
- **Sin sombras:** en modo oscuro casi no se ven. La profundidad se marca con
  `--color-superficie`, un tono más claro.

---

## 5. Estados

### Botón principal (Iniciar / Pausar / Continuar)

| Estado | Aspecto | Por qué |
|--------|---------|---------|
| **Normal** | Fondo `--color-acento` (rosa o azul según el modo), texto `--color-sobre-acento` (oscuro), forma de píldora | Es el elemento con más color después del reloj: la acción principal se ve sin buscarla. |
| **Hover** (ratón encima) | Fondo `--color-acento-hover` (un tono más claro) | Indica que se puede pulsar. Es un cambio sutil, en consonancia con el estilo calmado. |
| **Pulsado** | Fondo `--color-acento-pulsado` (más oscuro) y `scale(0.98)` | Confirma el toque al instante, como si el botón se hundiera. |
| **Foco** (teclado) | Anillo de 3 px `--color-foco` separado 3 px del botón | Quien navega con Tab debe ver dónde está. El color crema es distinto del acento, así que se ve en los dos modos. |
| **Deshabilitado** | Fondo `--color-superficie`, texto `--color-deshabilitado-texto`, `cursor: not-allowed` | Se nota que no está disponible, pero el texto se puede leer igualmente (4.68:1). |

### Temporizador

| Estado | Aspecto |
|--------|---------|
| Parado | Reloj en `--color-texto`, acento del modo en el botón y el selector |
| En marcha | Reloj en `--color-acento`, para señalar que el tiempo corre |
| Pausado | Reloj en `--color-texto-secundario` y el botón dice "Continuar" |
| Modo trabajo | Acento rosa y la palabra "Trabajo" visible |
| Modo descanso | Acento azul y la palabra "Descanso" visible |
| Ciclo terminado | Cambio de acento con transición lenta (`--transicion-modo`, 600 ms), el reloj en el color del nuevo modo "late" 4 veces (`--latido-*`), el título de la pestaña empieza por "¡Tiempo!" y suena un aviso. Dura hasta la siguiente acción. |

- *Por qué el modo siempre lleva texto:* el color nunca debe ser la única forma de dar
  información (WCAG). Hay personas que no distinguen bien los colores, y también pantallas
  con poco brillo. La palabra "Trabajo" o "Descanso" siempre acompaña al color.
- *Movimiento:* las transiciones duran 0 ms si el sistema tiene activado "reducir
  movimiento" (`prefers-reduced-motion`).
