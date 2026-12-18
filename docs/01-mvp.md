# 01 · Alcance (versión 2)

## Objetivo

Un temporizador Pomodoro web, sencillo y usable en móvil y escritorio, que ayude a alternar
bloques de trabajo concentrado con descansos cortos **y a saber en qué se está trabajando**.

**Usuario principal:** una persona que estudia o trabaja delante del ordenador o con el móvil
al lado y quiere controlar sus tiempos sin instalar nada.

**Idioma:** la interfaz está en inglés. Los comentarios y los nombres del código siguen en español.

## De la versión 1 a la versión 2

La versión 1 (el MVP) era solo el temporizador: 25 y 5 minutos fijos, controles, aviso y
contador. Está terminada y probada (ver [05-pruebas.md](05-pruebas.md)). La versión 2 recupera
dos ideas que se habían dejado "para más adelante" y renueva la estética:

| Versión 1 (MVP) | Versión 2 |
|---|---|
| Duraciones fijas de 25 y 5 minutos | **Duraciones elegibles** (Study y Break), guardadas en el navegador |
| Sin lista de tareas | **Tareas del día**, con una tarea "actual" que suma los pomodoros |
| Introducción de 3 pasos con una taza | **Introducción de 4 pasos** con un vaso que se llena y una lista de ejemplo |
| Tema oscuro "Cafetería al caer la tarde" | Tema claro **"Cafetería de autor, de día"** (ver [04-sistema-visual.md](04-sistema-visual.md)) |
| Interfaz en español | Interfaz en **inglés** |

## Alcance de la versión 2

| # | Funcionalidad | Descripción |
|---|---------------|-------------|
| 1 | Temporizador de Focus | Cuenta atrás con la duración elegida (25 por defecto). |
| 2 | Temporizador de Break | Cuenta atrás con la duración elegida (5 por defecto), tras cada bloque de Focus. |
| 3 | Controles | Botones **Start**, **Pause** / **Resume** y **Reset**. |
| 4 | Aviso de fin de ciclo | Sonido, cambio visible (gotas en el vaso) y título de la pestaña. |
| 5 | Contador de sesión | Pomodoros completados desde que se abrió la página. |
| 6 | Responsive | Se ve y se usa bien en móvil y en escritorio. |
| 7 | **Duraciones** | Study: 25 / 45 / 50 o Custom (1–90). Break: 5 / 10 / 15 o Custom (1–30). |
| 8 | **Tareas del día** | Añadir, completar, borrar y marcar la actual; cada tarea cuenta sus pomodoros. |
| 9 | **Introducción** | Escena animada de unos 7 s la primera vez; se puede saltar y volver a ver. |

## Criterios de "terminado"

Una funcionalidad está terminada cuando **todas** sus casillas están marcadas. Las de la
versión 1 siguen valiendo, ahora con los textos en inglés y las duraciones elegidas.

### 1. Temporizador de Focus
- [ ] Al abrir la página se muestra la duración de Focus (`25:00` por defecto) y el modo "Focus".
- [ ] Al iniciar, el tiempo baja de segundo en segundo con formato `MM:SS`.
- [ ] El tiempo no se desfasa aunque la pestaña quede en segundo plano unos minutos.

### 2. Temporizador de Break
- [ ] Al llegar a `00:00` en Focus, se cambia a "Break" con su duración.
- [ ] Al terminar el descanso, se vuelve a "Focus".
- [ ] El modo actual se distingue claramente (texto y color, no solo color).

### 3. Controles
- [ ] **Start** arranca la cuenta atrás; tras pausar, **Resume** continúa desde donde iba.
- [ ] **Pause** detiene la cuenta sin perder el tiempo restante.
- [ ] **Reset** vuelve al inicio del modo actual y lo deja parado.
- [ ] No se puede pulsar "Start" dos veces y acelerar el reloj.
- [ ] Los botones se pueden usar con teclado (Tab + Enter/Espacio) y tienen foco visible.

### 4. Aviso de fin de ciclo
- [ ] Suena un aviso corto al terminar cada ciclo.
- [ ] Además del sonido hay un cambio visual (por si el sonido está apagado).
- [ ] El título de la pestaña muestra el tiempo restante (`25:00 · Focus`) y avisa al terminar.
- [ ] Un lector de pantalla anuncia el fin del ciclo, con las duraciones elegidas.

### 5. Contador de sesión
- [ ] Empieza en 0 al cargar la página.
- [ ] Suma 1 solo cuando se completa un bloque de Focus entero (no al reiniciar).

### 6. Responsive
- [ ] Se ve bien a 320, 360 y 1280 px de ancho, sin scroll horizontal.
- [ ] Todo lo que se toca tiene un área de al menos 44 × 44 px (la casilla de las tareas, 24 × 24, con la etiqueta también pulsable).
- [ ] En un móvil de 844 px de alto, el reloj y "Start" se ven sin desplazarse.

### 7. Duraciones
- [ ] Opciones con radios nativos dentro de un `fieldset` con `legend`; la elegida va rellena.
- [ ] "Custom" muestra un campo con etiqueta, mínimo y máximo.
- [ ] Un valor fuera de rango, decimal o vacío muestra un error con palabras, unido al campo
      (`aria-describedby`) y marcado con `aria-invalid`. No cambia el reloj.
- [ ] Con el reloj en "inicial", cambiar la duración actualiza el reloj al momento.
- [ ] Corriendo o en pausa, los ajustes se bloquean con la nota "Reset to change".
- [ ] Avisos, título de la pestaña e introducción usan las duraciones elegidas.
- [ ] Se recuerdan al volver (`localStorage`, clave `pomodoro:duraciones`). Si lo guardado está
      roto, se vuelve a 25 y 5.

### 8. Tareas del día
- [ ] El campo "What do you want to finish?" añade con "Add" o con Enter. No acepta tareas vacías.
- [ ] Cada fila tiene una casilla nativa con etiqueta, el número de pomodoros (granos para la
      vista, texto para el lector de pantalla), "Set as current" con `aria-pressed` y un botón
      de borrar con nombre ("Delete task: …").
- [ ] Solo hay una tarea actual; se muestra bajo el reloj ("Now brewing: …") y suma 1 pomodoro
      cada vez que termina un bloque de Focus.
- [ ] Completar una tarea la tacha, la aclara y la lleva al final de la lista.
- [ ] Resumen "3 of 5 done · 7 pomodoros" y estado vacío "Nothing on the menu yet…".
- [ ] Los cambios se anuncian en la región viva y el foco del teclado nunca se pierde.
- [ ] Se recuerdan al volver (`pomodoro:tareas`).

### 9. Introducción
- [ ] Se abre sola la primera vez y con "How it works"; "Skip", "Let's brew" y Esc la cierran.
- [ ] Los minutos de los pasos salen de las duraciones (no hay números fijos en el HTML).
- [ ] Con "reducir movimiento" aparece completa y quieta.

### General
- [ ] Funciona en las últimas versiones de Chrome, Firefox y Safari.
- [ ] Sin errores en la consola del navegador.
- [ ] Todas las combinaciones de color del texto cumplen WCAG AA, también en la introducción.
- [ ] Publicado y accesible en GitHub Pages.

## Fuera de esta versión (para más adelante)

- Descanso largo cada 4 pomodoros (y el contador "X de 4").
- Estadísticas (historial de pomodoros por día).
- Modo oscuro (el tema anterior está guardado en `tokens.css` como referencia).
- Recordar el contador de pomodoros al recargar (las tareas sí guardan los suyos).
