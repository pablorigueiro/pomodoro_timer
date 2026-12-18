# 03 · Flujo de usuario y wireframes

Antes de diseñar colores, se define **qué pasa** y **dónde va cada cosa**, en baja fidelidad
(cajas y texto, sin estilo).

## 1. Flujo de usuario

0. **Solo la primera vez:** una introducción animada presenta el método en tres pasos
   (ver [04-sistema-visual.md](04-sistema-visual.md), sección 6). Se puede saltar en cualquier
   momento y volver a ver con "Cómo funciona".
1. Entra en la página y ve **25:00** en modo **Trabajo**.
2. Pulsa **Iniciar** y empieza la cuenta atrás.
3. Durante la cuenta puede **pausar**, **continuar** o **reiniciar**.
4. Al llegar a 00:00 **suena un aviso** y la página **cambia a Descanso** (05:00).
5. Se **suma 1 al contador** de pomodoros. Al acabar el descanso, vuelve a **Trabajo** (25:00).

```
[Inicial 25:00] --Iniciar--> [Corriendo] --Pausar--> [Pausado]
                                  ^                     |
                                  +------Continuar------+
[Corriendo] --llega a 00:00--> [Terminado] --> aviso + cambio de modo --> [Inicial del nuevo modo]
[Corriendo] o [Pausado] --Reiniciar--> [Inicial del modo actual]
```

## 2. Zonas de la pantalla

De más a menos importante:

1. **Reloj grande:** es lo principal de la pantalla y ocupa el centro.
2. **Botón principal:** Iniciar / Pausar / Continuar. Es grande y está justo debajo del reloj.
   - **Reiniciar:** botón secundario más discreto, al lado o debajo del principal.
3. **Selector de modo:** Trabajo / Descanso.
4. **Contador:** "Pomodoro X de 4".
5. **Logo y ajustes:** discretos, en las esquinas.

> **Ojo con el MVP** ([01-mvp.md](01-mvp.md)):
> - **"de 4"** solo tiene sentido con el descanso largo cada 4 pomodoros, que está fuera del
>   MVP. Propuesta para la v1: mostrar **"Pomodoros completados: X"** y pasar a "X de 4"
>   en la v2.
> - **Ajustes** también está fuera del MVP. En la v1 no se muestra el icono, para no poner un
>   botón que no hace nada. Se deja el hueco reservado en el wireframe.

## 3. Tabla de estados

| Estado | Qué muestra el reloj | Texto del botón principal | Acciones disponibles |
|--------|----------------------|---------------------------|----------------------|
| **Inicial** | Tiempo completo del modo (25:00 o 05:00), quieto | **Iniciar** | Iniciar · Cambiar de modo |
| **Corriendo** | Cuenta atrás segundo a segundo | **Pausar** | Pausar · Reiniciar |
| **Pausado** | Tiempo restante congelado (p. ej. 17:42) | **Continuar** | Continuar · Reiniciar · Cambiar de modo |
| **Terminado** | 00:00 un momento, con aviso visual y sonoro. Después pasa al tiempo del siguiente modo | **Iniciar** (el del nuevo modo) | Iniciar el siguiente modo · Cambiar de modo |

**Notas:**
- En **Inicial**, el botón Reiniciar se ve **desactivado**, porque no hay nada que reiniciar.
- **Terminado** es un estado de paso: tras el aviso, la app vuelve a **Inicial** con el nuevo modo.
- El título de la pestaña muestra el tiempo restante en todos los estados, p. ej. `17:42 · Trabajo`.

## 4. Casos límite

| Caso | Propuesta sencilla |
|------|--------------------|
| **Reiniciar en pausa** | Vuelve al tiempo completo del **modo actual** y deja el reloj en Inicial. No pide confirmación: como mucho se pierden 25 min y la acción es fácil de repetir. |
| **Cambiar de modo con el reloj corriendo** | El selector de modo se **desactiva mientras el reloj corre**: hay que pausar primero. Así se evita perder un pomodoro por un toque sin querer (*prevención de errores*). |
| **Cambiar de modo en pausa** | Se permite. Se carga el tiempo completo del modo elegido y no se suma ningún pomodoro. |
| **¿El descanso empieza solo al terminar el trabajo?** | **No.** Cambia a Descanso (05:00) y espera a que el usuario pulse Iniciar, para que tenga el control. Revisar si encaja con 01-mvp.md ("cambia automáticamente a Descanso"): cambia el modo, pero no arranca solo. |
| **¿Cuándo suma el contador?** | Solo cuando un bloque de **trabajo llega a 00:00**. No suma si se reinicia, si se cambia de modo a mano ni al terminar un descanso. |
| **Pulsar Iniciar varias veces rápido** | Solo puede haber una cuenta atrás activa. Pulsar de nuevo no acelera el reloj. |
| **La pestaña queda en segundo plano** | El tiempo se calcula a partir de la hora de fin, no contando "ticks", para que no se retrase. |
| **Recargar o cerrar la página** | En el MVP se pierde todo: tiempo y contador vuelven a cero. Guardarlo queda para más adelante. |
| **Sonido silenciado o bloqueado** | Además del sonido hay un aviso visual: el reloj o el fondo cambian y el título de la pestaña avisa. |

## 5. Wireframes

> Guarda tus imágenes en `assets/wireframes/`. **Los nombres de abajo son de ejemplo:**
> cámbialos por los de tus archivos. La ruta empieza por `../` porque este documento está
> dentro de `docs/`.

### Por qué mobile first

Diseñar primero para móvil obliga a priorizar: en una pantalla pequeña solo cabe lo esencial,
y eso coincide con el orden de las zonas de arriba. Después es más fácil **añadir** espacio
en escritorio que **quitar** cosas. Además, en CSS los estilos base sirven para móvil y las
`media queries` solo amplían, lo que da un código más simple.

### Móvil (≈ 360 px)

```
┌──────────────────────┐
│ [logo]      (ajustes)│  ← discretos (ajustes: v2)
│                      │
│ [Trabajo] [Descanso] │  ← selector de modo
│                      │
│                      │
│        25:00         │  ← reloj grande
│                      │
│                      │
│  [    INICIAR     ]  │  ← botón principal, ancho
│      Reiniciar       │  ← secundario
│                      │
│   Completados: 0     │  ← contador
└──────────────────────┘
```

![Wireframe móvil](../assets/wireframes/movil.png)

**Notas:**
- El botón principal queda en la mitad inferior, al alcance del pulgar.
- Área táctil mínima de 44 × 44 px.

### Escritorio (≈ 1280 px)

```
┌──────────────────────────────────────────────┐
│ [logo]                              (ajustes)│
│                                              │
│              [Trabajo] [Descanso]            │
│                                              │
│                    25:00                     │
│                                              │
│           [ INICIAR ]   Reiniciar            │
│                                              │
│           Pomodoros completados: 0           │
└──────────────────────────────────────────────┘
```

![Wireframe escritorio](../assets/wireframes/escritorio.png)

**Notas:**
- Es la misma estructura, centrada y con un ancho máximo, para que no se estire en pantallas grandes.
- Los botones pueden ir en fila porque hay espacio.

## 6. Decisiones y dudas

| Decisión / duda | Opción elegida | Por qué |
|-----------------|----------------|---------|
| ¿El descanso arranca solo? | No, espera a "Iniciar" | Control del usuario |
| ¿Cambiar de modo con el reloj corriendo? | Desactivado: hay que pausar antes | Prevención de errores |
| Contador "X de 4" | "Pomodoros completados: X" en v1 | El ciclo de 4 está fuera del MVP |
| Icono de ajustes | Oculto en v1 | No mostrar botones que no hacen nada |
| ¿Explicar el método? | Introducción animada solo en la primera visita, con "Saltar" siempre visible y "Cómo funciona" en la cabecera | Ayuda a quien no conoce la técnica Pomodoro sin estorbar a quien ya la conoce |
