# 02 · Referencias

Apps y diseños analizados antes de bocetar, para aprender qué funciona (y qué no) en un
temporizador Pomodoro.

> **Capturas:** guárdalas en `assets/referencias/` y enlázalas desde este archivo con la ruta
> relativa `../assets/referencias/nombre.png` (el `../` sube desde `docs/` a la raíz).

---

## 1. Pomofocus

- **URL:** <https://pomofocus.io>
- **Qué me gusta:**
  - El color de fondo cambia según el modo (trabajo / descanso): se sabe en qué fase estás
    sin leer nada.
  - Un solo botón grande para iniciar/pausar: la acción principal es imposible de no ver.
  - Lista de tareas minimalista debajo del temporizador.
- **Qué no me gusta:**
  - _(pendiente de completar)_
- **Capturas:**

  <!-- Pega aquí tus capturas, por ejemplo: -->
  <!-- ![Pomofocus en modo trabajo](../assets/referencias/pomofocus-trabajo.png) -->
  <!-- ![Pomofocus en modo descanso](../assets/referencias/pomofocus-descanso.png) -->

---

## 2. Pomodor

- **URL:** <https://pomodor.app>
- **Qué me gusta:**
  - Estética minimalista.
  - Presets de tiempo que se aplican con un solo clic.
  - Indicador de progreso del ciclo tipo "Round 1 of 4".
- **Qué no me gusta:**
  - Demasiadas opciones secundarias a la vista, que compiten con el temporizador.
- **Capturas:**

  <!-- ![Pomodor](../assets/referencias/pomodor.png) -->

---

## 3. Dribbble — Pomodoro Timer (concepto visual)

- **URL:** <https://dribbble.com/shots/24854241-Pomodoro-Timer>
- **Qué me gusta:**
  - Modo oscuro.
  - Reloj circular que muestra el progreso del tiempo.
- **Qué no me gusta:**
  - _(pendiente de completar)_
- **Nota:** es un concepto de diseño, no una app real. Sirve como inspiración visual, pero no
  demuestra que funcione bien en uso (accesibilidad, legibilidad, móvil).
- **Capturas:**

  <!-- ![Shot de Dribbble](../assets/referencias/dribbble-pomodoro.png) -->

---

## Patrones comunes

Lo que se repite entre las referencias:

1. **El temporizador es el protagonista.** Ocupa el centro y es el elemento más grande; el
   resto de la interfaz queda en segundo plano.
2. **Minimalismo.** Pocas opciones visibles a la vez. Donde hay demasiadas (Pomodor), se nota
   como un punto negativo.
3. **El modo actual se comunica visualmente.** Con color de fondo (Pomofocus) o con un
   indicador de progreso (reloj circular de Dribbble, "Round 1 of 4" de Pomodor).
4. **Acciones con un solo clic.** Un botón grande para iniciar/pausar, presets de un clic:
   se minimiza el esfuerzo para empezar a trabajar.

---

## Decisiones para mi diseño

1. **Un botón principal grande que alterna "Iniciar" / "Pausar"; "Reiniciar" como botón
   secundario más discreto.**
   _Principio: jerarquía visual._ La acción más frecuente debe ser la más visible. Reiniciar
   se usa poco y, si se pulsa sin querer, se pierde el progreso, así que conviene que destaque
   menos.

2. **El color de fondo (o de acento) cambia entre trabajo y descanso, acompañado siempre de
   un texto ("Trabajo" / "Descanso").**
   _Principio: visibilidad del estado del sistema_ (heurística de Nielsen). El usuario debe
   saber en qué fase está de un vistazo. El texto es necesario porque el color solo no basta
   para personas con daltonismo (_no depender únicamente del color_, WCAG).

3. **Pantalla minimalista: solo temporizador, modo, botones y contador de pomodoros.**
   _Principio: diseño minimalista y estético_ (Nielsen). Cada elemento extra compite por la
   atención. Lo que no ayuda a la tarea principal se queda fuera, que es justo lo que no me
   gustó de Pomodor.

4. **Contador de progreso visible, del estilo "Pomodoro 2 completado" / "Ronda 2".**
   _Principio: feedback y motivación por progreso._ Ver el avance refuerza la constancia y da
   contexto sobre dónde estás en la sesión. (El formato "de 4" tendrá sentido cuando añada el
   descanso largo, que está fuera del MVP.)

5. **Anillo circular de progreso alrededor del tiempo (opcional en el MVP, si da tiempo).**
   _Principio: reconocer antes que recordar / percepción rápida._ Un círculo que se vacía se
   entiende de un vistazo, sin leer ni calcular los minutos. Los números deben seguir siendo
   grandes y legibles: el anillo complementa, no sustituye.

> **Apartado para más adelante:** el modo oscuro (Dribbble) y la lista de tareas (Pomofocus)
> me gustan, pero están fuera del MVP según [01-mvp.md](01-mvp.md). Los retomaré en la versión 2.
