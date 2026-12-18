# 03 · Flujo de usuario y wireframes

Antes de diseñar colores, se define **qué pasa** y **dónde va cada cosa**, en baja fidelidad
(cajas y texto, sin estilo). Versión 2: con duraciones elegibles y tareas del día
(ver [01-mvp.md](01-mvp.md)).

## 1. Flujo de usuario

0. **Solo la primera vez:** una introducción animada presenta el método en cuatro pasos
   (ver [04-sistema-visual.md](04-sistema-visual.md), sección 7). Se puede saltar en cualquier
   momento y volver a ver con "How it works".
1. Entra en la página y ve el reloj en modo **Focus** (25:00 o la duración que eligió).
2. *(Opcional)* Cambia las duraciones en la franja de ajustes.
3. *(Opcional)* Escribe sus tareas y marca una con **Set as current**: aparece bajo el reloj
   ("Now brewing: …").
4. Pulsa **Start** y empieza la cuenta atrás; el vaso se va llenando.
5. Durante la cuenta puede **pausar**, **continuar** o **reiniciar**. Los ajustes quedan
   bloqueados hasta reiniciar o terminar.
6. Al llegar a 00:00 **suena un aviso**, el vaso se llena de gotas y la página **cambia a
   Break**. Se suma 1 al contador y 1 a la tarea actual.
7. Al acabar el descanso vuelve a **Focus**. Cuando termina una tarea, la marca y pasa al final.

```
[Inicial] --Start--> [Corriendo] --Pause--> [Pausado]
                         ^                     |
                         +-------Resume--------+
[Corriendo] --llega a 00:00--> aviso + pomodoro a la tarea actual + cambio de modo --> [Inicial del nuevo modo]
[Corriendo] o [Pausado] --Reset--> [Inicial del modo actual]
[Inicial] --cambiar duración--> [Inicial con el nuevo tiempo]
```

## 2. Zonas de la pantalla

De más a menos importante:

1. **Reloj grande** con el título del modo ("Deep *focus*" / "Slow *break*").
2. **Botón principal:** Start / Pause / Resume, con **Reset** al lado, más discreto.
3. **Vaso:** dice de un vistazo cuánto llevas. Es decoración (el tiempo exacto lo da el reloj).
4. **Selector de modo:** Focus / Break.
5. **Tareas del día**, debajo del temporizador.
6. **Ajustes de duración:** una franja pequeña bajo la cabecera. Se tocan poco, pero tienen que
   estar a mano antes de empezar.
7. **Cabecera:** nombre y enlaces discretos (Timer, Tasks, How it works).

## 3. Tabla de estados

| Estado | Reloj | Botón principal | Ajustes de duración | Acciones disponibles |
|--------|-------|-----------------|---------------------|----------------------|
| **Inicial** | Tiempo completo del modo, quieto | **Start** | Se pueden cambiar | Start · Cambiar de modo · Cambiar duraciones |
| **Corriendo** | Cuenta atrás segundo a segundo | **Pause** | Bloqueados, "Reset to change" | Pause · Reset |
| **Pausado** | Tiempo restante congelado y atenuado | **Resume** | Bloqueados, "Reset to change" | Resume · Reset · Cambiar de modo |
| **Terminado** | Pasa al tiempo del siguiente modo; el vaso muestra lleno el ciclo terminado, con gotas | **Start** (el del nuevo modo) | Se pueden cambiar | Start · Cambiar de modo · Cambiar duraciones |

**Notas:**
- En **Inicial**, Reset se ve **desactivado**, porque no hay nada que reiniciar.
- **Terminado** es un estado de paso: el aviso dura hasta la siguiente acción.
- Las **tareas** se pueden usar en cualquier estado.
- El título de la pestaña muestra el tiempo restante en todos los estados, p. ej. `17:42 · Focus`.

## 4. Casos límite

| Caso | Propuesta sencilla |
|------|--------------------|
| **Reiniciar en pausa** | Vuelve al tiempo completo del **modo actual**. No pide confirmación. |
| **Cambiar de modo con el reloj corriendo** | El selector se **desactiva mientras el reloj corre** (*prevención de errores*). |
| **Cambiar la duración a mitad de un ciclo** | No se permite: el ciclo quedaría a medias con otra duración. Los ajustes se bloquean corriendo y en pausa, con la nota "Reset to change". |
| **Escribir una duración no válida** | No cambia nada. Al salir del campo aparece "Enter a whole number from 1 to 90." (o 30). Mientras se escribe no se muestra el error, para no regañar a medias. |
| **Elegir "Custom"** | El campo empieza con la duración actual: elegirlo no cambia nada hasta escribir otro número. |
| **¿El descanso empieza solo?** | **No.** Cambia a Break y espera a que se pulse Start. |
| **¿Cuándo suma el contador?** | Solo cuando un bloque de **Focus llega a 00:00**. Lo mismo para la tarea actual. |
| **Completar la tarea actual** | Deja de ser la actual ("Now brewing" desaparece). Una tarea hecha no puede ser la actual. |
| **Borrar una tarea** | Sin confirmación (es fácil volver a escribirla). El foco pasa a la tarea siguiente, a la anterior o al campo, si era la última. |
| **Añadir una tarea vacía** | No se añade; el campo explica "Write a task before adding it." |
| **Pulsar Start varias veces rápido** | Solo hay una cuenta atrás activa. |
| **La pestaña queda en segundo plano** | El tiempo se calcula a partir de la hora de fin, no contando "ticks". |
| **Recargar o cerrar la página** | Se recuerdan las duraciones y las tareas (con sus pomodoros). El reloj y el contador del día vuelven a empezar. |
| **Datos guardados rotos o de otra versión** | Se ignora lo que no es válido y se usan los valores por defecto. |
| **Sonido silenciado o bloqueado** | Queda el aviso visual, el título de la pestaña y el aviso para lectores de pantalla. |

## 5. Wireframes

### Por qué mobile first

Diseñar primero para móvil obliga a priorizar: en una pantalla pequeña solo cabe lo esencial.
Después es más fácil **añadir** espacio en escritorio que **quitar** cosas. En CSS, los estilos
base sirven para móvil y las `media queries` solo amplían.

### Móvil (≈ 390 px)

```
┌──────────────────────────┐
│ • Pomodoro Timer  HOW IT…│  ← cabecera mínima
│ ┌──────────────────────┐ │
│ │ STUDY                │ │  ← ajustes: tarjetas pequeñas
│ │ (25)  45  50  Custom │ │
│ └──────────────────────┘ │
│ ┌──────────────────────┐ │
│ │ BREAK                │ │
│ │ (5)  10  15  Custom  │ │
│ └──────────────────────┘ │
│          ┌──┐            │
│          │  │            │  ← el vaso, arriba en móvil
│          └──┘            │
│ SESSION 1 · FOCUS        │
│ Deep focus               │  ← título (romana + cursiva)
│ (Focus)  Break           │
│ 25:00                    │  ← reloj grande
│ Now brewing: Read ch. 3  │  ← solo si hay tarea actual
│ [  START  ]  ( RESET )   │  ← al alcance del pulgar
│ Pomodoros brewed today: 0│
│                          │
│ Today's tasks            │
│ 1 OF 2 DONE · 3 POMODOROS│
│ [               ] [ADD]  │
│ ○ Read chapter 3         │
│     ●● (SET AS CURRENT) ×│  ← las acciones bajan a otra línea
│ ✓ ~~Finish slides~~  ● × │
└──────────────────────────┘
```

**Notas:**
- En móvil la leyenda de cada tarjeta va encima de las píldoras, para que quepan las cuatro.
- El vaso es más pequeño en móvil: el reloj y "Start" se ven sin desplazarse.
- El botón de borrar siempre se ve en pantallas táctiles (no hay "pasar el ratón").

### Escritorio (≈ 1280 px, dos columnas desde 60rem)

```
┌──────────────────────────────────────────────────────────────┐
│ • Pomodoro Timer                  TIMER  TASKS  HOW IT WORKS │
│ ┌─────────────────────────────┐ ┌───────────────────────────┐│
│ │STUDY (25) 45 50 Custom      │ │BREAK (5) 10 15 Custom     ││
│ └─────────────────────────────┘ └───────────────────────────┘│
│                                                              │
│ SESSION 1 · FOCUS                          ┌────────┐        │
│ Deep focus                                 │        │        │
│ (Focus)  Break                             │  vaso  │        │
│ 25:00                                      │        │        │
│ Now brewing: Read chapter 3                └────────┘        │
│ [ START ]  ( RESET )                                         │
│ Pomodoros brewed today: 0                                    │
│                                                              │
│ Today's tasks               1 OF 2 DONE · 3 POMODOROS        │
│ [                                   ] [ADD]                  │
│ ○ Read chapter 3              ●● (SET AS CURRENT)  ×         │
│ ✓ ~~Finish slides~~           ●                              │
└──────────────────────────────────────────────────────────────┘
```

**Notas:**
- Izquierda: etiqueta, título, reloj, controles y contador. Derecha: el vaso, con mucho aire.
- La lista de tareas va debajo, con un ancho máximo de 40rem para que las filas se lean bien.
- La "×" de borrar aparece al pasar el ratón por la fila o al llegar con el teclado.

## 6. Decisiones y dudas

| Decisión / duda | Opción elegida | Por qué |
|-----------------|----------------|---------|
| ¿El descanso arranca solo? | No, espera a "Start" | Control del usuario |
| ¿Cambiar de modo con el reloj corriendo? | Desactivado: hay que pausar antes | Prevención de errores |
| ¿Cambiar duraciones corriendo o en pausa? | Bloqueado, con "Reset to change" | Un ciclo no debe cambiar de duración a medias |
| ¿Dónde van los ajustes? | Franja bajo la cabecera, siempre visible | Se ven antes de empezar; un panel escondido obligaría a buscarlos |
| Contador "X de 4" | "Pomodoros brewed today: X" | El descanso largo sigue fuera de esta versión |
| ¿Una tarea "actual" o varias? | Una sola | El método Pomodoro es una tarea por bloque |
| ¿Dónde se ve la tarea actual? | Bajo el reloj, "Now brewing: …" | Es lo que se mira mientras se trabaja |
| ¿Confirmar al borrar una tarea? | No | Es fácil volver a escribirla; una confirmación estorba más de lo que ayuda |
| ¿Explicar el método? | Introducción animada la primera vez, con "Skip" siempre visible y "How it works" en la cabecera | Ayuda a quien no conoce la técnica sin estorbar a quien ya la conoce |
