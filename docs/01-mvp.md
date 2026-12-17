# 01 · MVP (versión 1)

## Objetivo

Un temporizador Pomodoro web, sencillo y usable en móvil y escritorio, que ayude a alternar
bloques de trabajo concentrado con descansos cortos.

**Usuario principal:** una persona que estudia o trabaja delante del ordenador o con el móvil
al lado y quiere controlar sus tiempos sin instalar nada.

## Alcance del MVP

| # | Funcionalidad | Descripción |
|---|---------------|-------------|
| 1 | Temporizador de trabajo | Cuenta atrás de **25 minutos**. |
| 2 | Temporizador de descanso | Cuenta atrás de **5 minutos**, que empieza tras cada bloque de trabajo. |
| 3 | Controles | Botones **Iniciar**, **Pausar** y **Reiniciar**. |
| 4 | Aviso de fin de ciclo | Sonido (y un cambio visible en pantalla) al terminar trabajo o descanso. |
| 5 | Contador de sesión | Número de pomodoros completados desde que se abrió la página. |
| 6 | Responsive | Se ve y se usa bien en móvil y en escritorio. |

## Criterios de "terminado"

Una funcionalidad está terminada cuando **todas** sus casillas están marcadas.

### 1. Temporizador de trabajo
- [ ] Al abrir la página se muestra `25:00` y el modo "Trabajo".
- [ ] Al iniciar, el tiempo baja de segundo en segundo con formato `MM:SS`.
- [ ] El tiempo no se desfasa aunque la pestaña quede en segundo plano unos minutos.

### 2. Temporizador de descanso
- [ ] Al llegar a `00:00` en trabajo, se cambia automáticamente a "Descanso" con `05:00`.
- [ ] Al terminar el descanso, se vuelve a "Trabajo" con `25:00`.
- [ ] El modo actual (trabajo / descanso) se distingue claramente (texto y color, no solo color).

### 3. Controles
- [ ] **Iniciar** arranca la cuenta atrás; si estaba pausado, continúa desde donde iba.
- [ ] **Pausar** detiene la cuenta sin perder el tiempo restante.
- [ ] **Reiniciar** vuelve al inicio del modo actual y lo deja parado.
- [ ] No se puede pulsar "Iniciar" dos veces y acelerar el reloj.
- [ ] Los botones se pueden usar con teclado (Tab + Enter/Espacio) y tienen foco visible.

### 4. Aviso de fin de ciclo
- [ ] Suena un aviso corto al terminar cada ciclo.
- [ ] Además del sonido hay un cambio visual (por si el sonido está apagado).
- [ ] El título de la pestaña muestra el tiempo restante, para verlo desde otras pestañas.

### 5. Contador de sesión
- [ ] Empieza en 0 al cargar la página.
- [ ] Suma 1 solo cuando se completa un bloque de trabajo entero (no al reiniciar).

### 6. Responsive
- [ ] Se ve bien a 360 px de ancho (móvil) y a 1280 px (escritorio) sin scroll horizontal.
- [ ] Los botones tienen un área táctil de al menos 44 × 44 px.
- [ ] El texto del temporizador es legible a un brazo de distancia.

### General
- [ ] Funciona en las últimas versiones de Chrome, Firefox y Safari.
- [ ] Sin errores en la consola del navegador.
- [ ] Publicado y accesible en GitHub Pages.

## Fuera del MVP (para más adelante)

Ideas apartadas a propósito para no inflar la versión 1:

- Descanso largo cada 4 pomodoros.
- Lista de tareas.
- Estadísticas (historial de pomodoros por día).
- Modo oscuro.
- Ajustes de tiempos personalizados.
