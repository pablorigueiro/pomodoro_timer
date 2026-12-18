# Pomodoro Timer

Temporizador Pomodoro tranquilo y responsive, con estética de cafetería de día: un vaso que
se llena mientras trabajas, **duraciones a elegir** (25/45/50 min o las tuyas), **lista de
tareas del día** con los pomodoros de cada una, aviso al terminar cada ciclo y una
introducción animada. La interfaz está en inglés.

Hecho con HTML, CSS y JavaScript puro (sin frameworks ni herramientas de build) como
proyecto de aprendizaje de UI/UX y desarrollo web, desde la investigación hasta la publicación.

🔗 **Demo:** <https://pablorigueiro.github.io/pomodoro_timer/>

## Cómo verlo en local

**Opción rápida:** abre `index.html` con doble clic en el navegador.

**Opción recomendada (servidor local)**, más parecida a cómo funcionará en GitHub Pages:

```bash
# Desde la carpeta del proyecto
python3 -m http.server 8000
```

Y abre <http://localhost:8000>. También sirve la extensión **Live Server** de VS Code.

## Estructura

```
pomodoro_timer/
├── index.html          # Página principal
├── css/tokens.css      # Sistema visual en variables (colores, tipografía, espacios…)
├── css/styles.css      # Estilos de los componentes (solo usan los tokens)
├── js/app.js           # Lógica: temporizador, ajustes, tareas e introducción
├── assets/
│   ├── sounds/         # Sonidos de aviso (vacía: el aviso se genera con Web Audio)
│   └── icons/          # Iconos y favicon
├── tests/pruebas.html  # Pruebas automáticas: ábrela en cualquier navegador
└── docs/               # Documentación del proceso (MVP, referencias, wireframes, sistema visual, pruebas)
```

## Pasos del proyecto

### 1. Definición
- [x] Preparar estructura del repositorio
- [x] Definir el MVP y sus criterios de terminado → [docs/01-mvp.md](docs/01-mvp.md)

### 2. Investigación UX
- [x] Analizar 3–5 referencias → [docs/02-referencias.md](docs/02-referencias.md)
- [x] Sacar conclusiones y patrones comunes

### 3. Estructura y flujo
- [x] Dibujar el flujo de usuario → [docs/03-wireframes.md](docs/03-wireframes.md)
- [x] Hacer wireframes de móvil y escritorio

### 4. Diseño visual
- [x] Definir colores, tipografía, espaciado y estados → [docs/04-sistema-visual.md](docs/04-sistema-visual.md)
- [x] Comprobar contraste y accesibilidad

### 5. Desarrollo
- [x] Maquetar el HTML semántico
- [x] Aplicar estilos y diseño responsive
- [x] Programar el temporizador (iniciar, pausar, reiniciar)
- [x] Añadir aviso sonoro y contador de pomodoros

### 6. Pruebas
- [x] Revisar los criterios de terminado con pruebas automáticas → [docs/05-pruebas.md](docs/05-pruebas.md)
- [ ] Probar en móvil y en escritorio (Chrome, Firefox, Safari)
- [x] Probar con teclado (Chrome)

### 7. Publicación
- [x] Subir el repositorio a GitHub
- [x] Activar GitHub Pages (rama `main`, carpeta raíz)
- [x] Actualizar el enlace de la demo en este README

### 8. Versión 2
- [x] Interfaz e introducción en inglés
- [x] Nuevo tema claro "Cafetería de autor, de día" → [docs/04-sistema-visual.md](docs/04-sistema-visual.md)
- [x] Vaso que se llena por capas, en lugar de la taza
- [x] Nueva introducción de 4 pasos
- [x] Ajustes de duración (con pruebas)
- [x] Lista de tareas del día (con pruebas)
- [x] Documentación actualizada → [docs/01-mvp.md](docs/01-mvp.md)
- [ ] Pruebas manuales en Safari, Firefox, móvil real y VoiceOver
