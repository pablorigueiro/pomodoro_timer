# Pomodoro Timer

Temporizador Pomodoro sencillo y responsive: **25 minutos de trabajo y 5 de descanso**,
con aviso al terminar cada ciclo y contador de pomodoros de la sesión.

Hecho con HTML, CSS y JavaScript puro (sin frameworks ni herramientas de build) como
proyecto de aprendizaje de UI/UX y desarrollo web, desde la investigación hasta la publicación.

🔗 **Demo:** _próximamente en GitHub Pages_ — `https://<tu-usuario>.github.io/pomodoro_timer/`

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
├── css/styles.css      # Estilos
├── js/app.js           # Lógica del temporizador
├── assets/
│   ├── sounds/         # Sonidos de aviso
│   └── icons/          # Iconos y favicon
└── docs/               # Documentación del proceso (MVP, referencias, wireframes, sistema visual)
```

## Pasos del proyecto

### 1. Definición
- [x] Preparar estructura del repositorio
- [ ] Definir el MVP y sus criterios de terminado → [docs/01-mvp.md](docs/01-mvp.md)

### 2. Investigación UX
- [ ] Analizar 3–5 referencias → [docs/02-referencias.md](docs/02-referencias.md)
- [ ] Sacar conclusiones y patrones comunes

### 3. Estructura y flujo
- [ ] Dibujar el flujo de usuario → [docs/03-wireframes.md](docs/03-wireframes.md)
- [ ] Hacer wireframes de móvil y escritorio

### 4. Diseño visual
- [ ] Definir colores, tipografía, espaciado y estados → [docs/04-sistema-visual.md](docs/04-sistema-visual.md)
- [ ] Comprobar contraste y accesibilidad

### 5. Desarrollo
- [ ] Maquetar el HTML semántico
- [ ] Aplicar estilos y diseño responsive
- [ ] Programar el temporizador (iniciar, pausar, reiniciar)
- [ ] Añadir aviso sonoro y contador de pomodoros

### 6. Pruebas
- [ ] Revisar todos los criterios de terminado del MVP
- [ ] Probar en móvil y en escritorio (Chrome, Firefox, Safari)
- [ ] Probar con teclado

### 7. Publicación
- [ ] Subir el repositorio a GitHub
- [ ] Activar GitHub Pages (rama `main`, carpeta raíz)
- [ ] Actualizar el enlace de la demo en este README
