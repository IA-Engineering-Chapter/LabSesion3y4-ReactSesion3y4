# LabSesion3y4 - React Sesión 3 y 4

Laboratorio de React de las sesiones 3 y 4 del **IA Engineering Chapter**. Aquí se construye una aplicación React con TypeScript usando Claude Code y *skills* de proyecto, que hacen que el código generado siga siempre las mismas buenas prácticas.

> **Estado actual:** el repositorio solo tiene la configuración de Claude Code (skills y `CLAUDE.md`). La aplicación React aún no se ha generado.

## Objetivos del laboratorio

- Crear un proyecto **React 19.3.1+ con TypeScript** usando Vite.
- Gestionar el **estado global** con Zustand.
- **Validar datos** con Zod y construir **formularios** con React Hook Form + Zod.
- **Obtener datos de APIs** con cache y refetch automático usando TanStack Query (o SWR).
- Aplicar las buenas prácticas de React: componentes pequeños y puros, estado inmutable, `useEffect` solo para sistemas externos, custom hooks y las reglas de los hooks.
- Revisar la UI frente a las **Web Interface Guidelines** (accesibilidad, foco, formularios, rendimiento).

## Stack tecnológico

| Área | Tecnología |
|---|---|
| UI | React 19.3.1+ / React DOM |
| Lenguaje | TypeScript (modo `strict`) |
| Build y servidor de desarrollo | Vite + `@vitejs/plugin-react` |
| Estado global | Zustand 5 |
| Validación | Zod 4 |
| Formularios | React Hook Form 7 + `@hookform/resolvers` |
| Datos remotos | TanStack Query 5 (o SWR) |

## Estructura del repositorio

```
ReactSesion3y4/
├── .agents/skills/
│   └── web-design-guidelines/     # Skill de terceros (vercel-labs/agent-skills)
│       ├── SKILL.md
│       └── references/command.md  # Reglas de las Web Interface Guidelines
├── .claude/skills/
│   ├── react-rules/               # Skill propia del proyecto
│   │   ├── SKILL.md               # Stack, estructura y reglas de React
│   │   └── references/patterns.md # Ejemplos de código de cada regla
│   └── web-design-guidelines -> ../../.agents/skills/web-design-guidelines
├── skills-lock.json               # Versión fijada de las skills instaladas
├── CLAUDE.md                      # Instrucciones para Claude Code
└── README.md
```

### Estructura prevista de la aplicación

Cuando se genere la app (según la skill `react-rules`), el código irá en `src/` con esta organización:

```
src/
├── main.tsx        # Punto de entrada (QueryClientProvider + StrictMode)
├── App.tsx         # Composición principal / rutas
├── components/     # Componentes de UI reutilizables (ui/ para los genéricos)
├── features/       # Módulos por funcionalidad: components/, hooks/, schemas.ts, api.ts
├── hooks/          # Custom hooks compartidos (useAuth, useDebounce...)
├── store/          # Stores de Zustand
├── schemas/        # Esquemas Zod compartidos
├── services/       # Cliente HTTP y configuración de la API
├── lib/            # Utilidades puras (queryClient, formatters)
└── types/          # Tipos globales
```

## Skills de Claude Code

| Skill | Para qué sirve |
|---|---|
| [`react-rules`](.claude/skills/react-rules/SKILL.md) | Genera y modifica código React siguiendo el stack y las reglas del proyecto. Se activa al crear apps o componentes, o al tocar hooks, estado, formularios o lógica de UI. |
| [`web-design-guidelines`](.agents/skills/web-design-guidelines/SKILL.md) | Revisa la UI frente a las Web Interface Guidelines de Vercel. Se activa al pedir revisar la UI, la accesibilidad o la UX. |

## Primeros pasos

Requisitos: Node.js (versión LTS reciente) y npm.

Cuando la app esté generada:

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

Para generarla, pídeselo a Claude Code en este directorio (por ejemplo: *"Crea la aplicación React del laboratorio"*). La skill `react-rules` se encarga del andamiaje y de las dependencias.
