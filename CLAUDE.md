# CLAUDE.md

Guía para Claude Code al trabajar en este repositorio (LabSesion3y4 - React Sesión 3 y 4).

## Proyecto

Laboratorio del IA Engineering Chapter para construir una aplicación **React 19.3.1+ con TypeScript** usando Vite, Zustand (estado global), Zod (validación), React Hook Form (formularios) y TanStack Query o SWR (datos remotos). El código debe seguir las reglas de la skill `react-rules`.

**Estado actual:** solo hay configuración de Claude Code (skills, `CLAUDE.md`, `README.md`). La aplicación aún no se ha generado y no existe `package.json` ni `src/`.

## Estructura actual

```
.agents/skills/web-design-guidelines/   # Skill de terceros instalada (fuente real de los archivos)
.claude/skills/react-rules/             # Skill propia: SKILL.md + references/patterns.md
.claude/skills/web-design-guidelines    # Symlink a .agents/skills/web-design-guidelines
skills-lock.json                        # Commit fijado de las skills de terceros: no editar a mano
CLAUDE.md, README.md
```

## Estructura prevista de la app

Al generar la app con `react-rules`, usa esta organización (detalle en la sección 2 de la skill):

```
src/
├── main.tsx  App.tsx
├── components/   (ui/ para genéricos)
├── features/<feature>/  components/ hooks/ schemas.ts api.ts
├── hooks/  store/  schemas/  services/  lib/  types/
```

Al crearla o cambiarla, actualiza también la sección "Estructura" de este archivo y del `README.md`.

## Comandos

Cuando exista la app:

- `npm run dev`: servidor de desarrollo de Vite.
- `npm run build`: compila TypeScript y genera el build. Ejecútalo para comprobar los tipos antes de dar un cambio por terminado.

## Available skills

| Skill | Ubicación | Descripción |
|---|---|---|
| `react-rules` | `.claude/skills/react-rules/SKILL.md` | Genera y mantiene proyectos React con TypeScript (React 19.3.1+, Vite, Zustand, Zod, React Hook Form, TanStack Query/SWR) siguiendo las reglas de buenas prácticas de React del proyecto. |
| `web-design-guidelines` | `.agents/skills/web-design-guidelines/SKILL.md` (enlazada desde `.claude/skills/`) | Revisa código de UI frente a las Web Interface Guidelines de Vercel (accesibilidad, foco, formularios, animación, rendimiento) y reporta hallazgos en formato `archivo:línea`. |

## Skill trigger rules

- **`react-rules`**: actívala siempre que el usuario:
  - pida crear una aplicación, proyecto o componente React;
  - pida agregar o modificar componentes, hooks o custom hooks;
  - trabaje con estado (local o global con Zustand), formularios (React Hook Form + Zod) o validaciones;
  - necesite obtener datos de una API en React (React Query / SWR);
  - pida cambiar cualquier lógica de UI en React, o revisar o refactorizar código React existente.

  Carga la skill **antes** de escribir código React, aunque la petición no mencione TypeScript, Zustand ni las reglas.

- **`web-design-guidelines`**: actívala cuando el usuario pida revisar la UI, la accesibilidad, el diseño o la UX, o comprobar el sitio frente a buenas prácticas. Si la revisión lleva a cambiar componentes React, aplica también `react-rules` en esos cambios.
