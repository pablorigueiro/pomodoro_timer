# 04 · Sistema visual

Las reglas visuales del proyecto. Cada valor de aquí se convertirá en una variable CSS
en `css/styles.css` (por ejemplo `--color-primary`), para cambiarlo en un solo sitio.

## 1. Colores

| Rol | Variable CSS | Valor | Uso |
|-----|--------------|-------|-----|
| Fondo | `--color-bg` | | Fondo de la página |
| Texto | `--color-text` | | Texto principal |
| Trabajo | `--color-work` | | Acento en modo trabajo |
| Descanso | `--color-break` | | Acento en modo descanso |
| Primario | `--color-primary` | | Botón principal |
| Foco | `--color-focus` | | Contorno de foco con teclado |

**Contraste:** comprobar que texto/fondo cumple al menos **4.5:1** (WCAG AA).
Herramienta: <https://webaim.org/resources/contrastchecker/>

| Combinación | Ratio | ¿Cumple? |
|-------------|-------|----------|
| Texto sobre fondo | | |

## 2. Tipografía

| Elemento | Fuente | Tamaño | Peso | Interlineado |
|----------|--------|--------|------|--------------|
| Temporizador | | | | |
| Título (h1) | | | | |
| Texto / botones | | | | |

- **Fuente elegida y por qué:**
- **Fuente de respaldo:** (ej. `system-ui, sans-serif`)

## 3. Espaciado

Escala de espacios basada en múltiplos de una unidad (ej. 4 px u 8 px):

| Variable | Valor |
|----------|-------|
| `--space-1` | |
| `--space-2` | |
| `--space-3` | |
| `--space-4` | |

- **Bordes redondeados:**
- **Ancho máximo del contenido:**
- **Breakpoints (puntos de corte responsive):**

## 4. Estados

Cómo se ve cada elemento según lo que esté pasando.

### Botones

| Estado | Aspecto |
|--------|---------|
| Normal | |
| Hover (ratón encima) | |
| Focus (teclado) | |
| Activo (pulsado) | |
| Deshabilitado | |

### Temporizador

| Estado | Aspecto |
|--------|---------|
| Parado | |
| En marcha | |
| Pausado | |
| Modo trabajo | |
| Modo descanso | |
| Ciclo terminado (aviso) | |
