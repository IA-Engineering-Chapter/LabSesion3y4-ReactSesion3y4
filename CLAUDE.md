# CLAUDE.md

Guía para Claude Code al trabajar en este repositorio (LabSesion3y4 - React Sesión 3 y 4).

## Available skills

| Skill | Ubicación | Descripción |
|---|---|---|
| `react-rules` | `.claude/skills/react-rules/SKILL.md` | Genera y mantiene proyectos React con TypeScript (React 19.3.1+, Vite, Zustand, Zod, React Hook Form, TanStack Query/SWR) siguiendo las reglas de buenas prácticas de React del proyecto. |

## Skill trigger rules

- **`react-rules`** — Actívala siempre que el usuario:
  - pida crear una aplicación, proyecto o componente React;
  - pida agregar o modificar componentes, hooks o custom hooks;
  - trabaje con estado (local o global con Zustand), formularios (React Hook Form + Zod) o validaciones;
  - necesite obtener datos de una API en React (React Query / SWR);
  - pida cambiar cualquier lógica de UI en React, o revisar/refactorizar código React existente.

  Carga la skill **antes** de escribir código React, aunque la petición no mencione TypeScript, Zustand ni las reglas explícitamente.
