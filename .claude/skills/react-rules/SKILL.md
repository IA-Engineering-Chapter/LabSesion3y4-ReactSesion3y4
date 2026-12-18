---
name: react-rules
description: Genera y mantiene proyectos React con TypeScript (React 19.3.1+, Vite, Zustand, Zod, React Hook Form, TanStack Query) siguiendo reglas estrictas de buenas prácticas de React. Úsala siempre que el usuario pida crear una aplicación, proyecto o componente React, o agregar/modificar componentes, hooks, custom hooks, estado global, formularios, validaciones, fetching de datos o cualquier lógica de UI en React, aunque no mencione explícitamente TypeScript, Zustand ni "reglas". También aplica al revisar o refactorizar código React existente.
---

# React Rules

Esta skill define cómo crear y modificar código React en este proyecto. El objetivo es código tipado, predecible y fácil de mantener: componentes puros y pequeños, estado inmutable y efectos solo donde de verdad hacen falta.

Para ejemplos de código concretos de cada regla, lee `references/patterns.md`.

## 1. Stack y versiones

Antes de crear un proyecto o añadir dependencias, comprueba las versiones actuales con `npm view <paquete> version` (referencia: https://www.npmjs.com/package/react). Las versiones mínimas son:

| Paquete | Uso | Mínimo |
|---|---|---|
| `react`, `react-dom` | UI | **19.3.1** |
| `typescript` | Tipado | última estable |
| `vite` + `@vitejs/plugin-react` | Build y dev server | última estable |
| `zustand` | Estado global | 5.x |
| `zod` | Validación de esquemas | 4.x |
| `react-hook-form` + `@hookform/resolvers` | Formularios | 7.x |
| `@tanstack/react-query` (o `swr`) | Datos remotos con cache | 5.x |

Si la versión de React que instala la plantilla es menor que 19.3.1, actualízala explícitamente (`npm install react@latest react-dom@latest`) y verifica en `package.json`.

Usa siempre TypeScript (`.ts` / `.tsx`), nunca `.js` / `.jsx`: el tipado detecta errores antes de ejecutar y documenta los contratos entre componentes. Activa `"strict": true` en `tsconfig`. Evita `any`; si un tipo es desconocido usa `unknown` y valídalo con Zod.

## 2. Crear un proyecto nuevo

```bash
npm create vite@latest <nombre> -- --template react-ts
cd <nombre>
npm install react@latest react-dom@latest
npm install zustand zod react-hook-form @hookform/resolvers @tanstack/react-query
npm install
```

Estructura de carpetas recomendada:

```
src/
├── main.tsx              # Punto de entrada: monta <App/> con QueryClientProvider
├── App.tsx               # Composición de alto nivel / rutas
├── components/           # Componentes de UI reutilizables y pequeños
│   └── ui/               # Botones, inputs, etc. genéricos
├── features/             # Módulos por funcionalidad
│   └── <feature>/
│       ├── components/   # Componentes propios de la feature
│       ├── hooks/        # Custom hooks de la feature
│       ├── schemas.ts    # Esquemas Zod + tipos inferidos
│       └── api.ts        # Funciones de acceso a la API
├── hooks/                # Custom hooks compartidos (useAuth, useDebounce...)
├── store/                # Stores de Zustand
├── schemas/              # Esquemas Zod compartidos
├── services/             # Cliente HTTP, configuración de API
├── lib/                  # Utilidades puras (queryClient, formatters)
└── types/                # Tipos globales
```

Al terminar, ejecuta `npm run build` (compila TypeScript) para confirmar que no hay errores de tipos.

## 3. Estado global con Zustand

Usa Zustand para estado compartido entre componentes que no tienen relación directa (sesión, carrito, preferencias). Crea el store con `create()` definiendo estado **y** acciones en el mismo lugar, tipado con una interfaz:

- En Zustand 5 con TypeScript usa la forma currificada `create<State>()((set) => ({ ... }))`.
- Las acciones actualizan con `set` devolviendo objetos/arrays nuevos.
- En los componentes selecciona solo lo que necesitas (`useCartStore((s) => s.items)`) para evitar renders innecesarios.
- No metas en Zustand datos del servidor: eso es trabajo de React Query (sección 6). Zustand es para estado del cliente.

## 4. Validación con Zod

- Define esquemas con `z.object`, `z.string`, `z.number`, etc., y obtén el tipo con `z.infer<typeof schema>` en vez de duplicar interfaces a mano.
- Usa `parse` cuando un dato inválido sea un error excepcional (lanza excepción) y `safeParse` cuando quieras manejar el error sin `try/catch` (devuelve `{ success, data | error }`).
- Valida siempre los datos que entran desde fuera (respuestas de API, `localStorage`, parámetros de URL): TypeScript no comprueba nada en tiempo de ejecución.

## 5. Formularios: React Hook Form + Zod

Integra Zod con React Hook Form mediante `zodResolver` de `@hookform/resolvers/zod`. Así el esquema es la única fuente de verdad para tipos y validación:

- `useForm<FormValues>({ resolver: zodResolver(schema), defaultValues })`.
- Registra campos con `register` y muestra `formState.errors`.
- El envío va en el handler de `handleSubmit`, nunca en un efecto.

## 6. Datos de API: React Query o SWR

Cuando un componente necesite datos de una API, y especialmente si se comparten o reutilizan entre varios componentes, usa TanStack Query (`useQuery`, `useMutation`) o SWR. Te dan cache, deduplicación, refetch automático y estados de carga/error sin escribir `useEffect` + `useState` a mano.

- Envuelve las queries en custom hooks (`useUsers()`, `useProduct(id)`).
- Usa query keys estables y descriptivas (`['users', id]`).
- Valida la respuesta con Zod dentro de la función de fetch.
- Tras una mutación, invalida las queries afectadas con `queryClient.invalidateQueries`.

## 7. Reglas de componentes

- **Pequeños y con una sola responsabilidad.** Si un componente obtiene datos, gestiona un formulario y pinta una lista, divídelo. Separa componentes de presentación (reciben props, pintan) de los que orquestan lógica.
- **Puros.** Con las mismas props y estado devuelven el mismo JSX. Nada de side effects durante el render: no hagas fetch, no modifiques variables externas, no toques el DOM, no llames a `setState` incondicionalmente en el cuerpo del componente. React puede renderizar varias veces (StrictMode lo hace adrede) y esos efectos se repetirían.
- **Tipa las props** con `type` o `interface`; tipa los callbacks (`onChange: (value: string) => void`).
- **Comunicación hijo → padre con callbacks por props.** El hijo llama al callback desde su event handler en el momento en que algo cambia; no uses un `useEffect` en el hijo que "observe" su estado para avisar al padre.

## 8. Estado inmutable

Nunca mutes estado directamente (`state.items.push(x)`, `user.name = 'x'`). React compara por referencia: si mutas, no detecta el cambio y no re-renderiza, o produce bugs difíciles de rastrear. Crea siempre copias nuevas:

- Arrays: `[...items, nuevo]`, `items.filter(...)`, `items.map(...)`, `toSorted()`.
- Objetos: `{ ...user, name: 'x' }`, con spreads anidados para niveles profundos.

Esto aplica igual dentro de `useState`, `useReducer` y las acciones de Zustand.

## 9. useEffect: solo para sistemas externos

`useEffect` sirve para **sincronizar** el componente con algo fuera de React: una suscripción, un WebSocket, una librería no-React, APIs del DOM (`addEventListener`, focus, medir tamaño), timers. Antes de escribir un efecto, pregúntate: "¿con qué sistema externo estoy sincronizando?". Si no hay respuesta, probablemente no necesitas el efecto.

**No uses useEffect para:**

- **Lógica derivada de props o estado.** Calcúlala directamente en el render (`const fullName = first + ' ' + last`). Guardarla en estado y sincronizarla con un efecto provoca un render extra y estados inconsistentes.
- **Responder a interacciones del usuario.** Lo que ocurre porque el usuario hizo clic o envió un formulario va en el event handler. El efecto no sabe *por qué* cambió algo; el handler sí.
- **Reiniciar estado cuando cambia una prop.** Usa `key` en el componente (`<Profile key={userId} />`) para que React lo remonte con estado limpio, o ajusta el estado en el evento que provoca el cambio.
- **Pedir datos que se comparten.** Usa React Query / SWR.

Cuando sí uses un efecto:

- Mantenlo simple: un efecto, un propósito. Si sincroniza dos cosas distintas, sepáralo en dos.
- Declara todas las dependencias reales; no silencies `react-hooks/exhaustive-deps`.
- Devuelve una función de limpieza cuando te suscribas, crees timers o abras conexiones.

## 10. Cálculos costosos: useMemo

Usa `useMemo` para cachear cálculos realmente costosos (filtrar/ordenar listas grandes, transformaciones pesadas) cuyos inputs no cambian en cada render. No lo uses para cálculos triviales: añade complejidad sin beneficio.

## 11. Custom hooks y lógica compartida

- Extrae la lógica reutilizable o que ensucia el componente en custom hooks con prefijo `use` (`useAuth`, `useFetch`, `useDebounce`, `useLocalStorage`). El componente queda describiendo *qué* muestra, el hook *cómo* obtiene los datos.
- Si dos event handlers comparten lógica, extráela a una función reutilizable (o a un hook si usa estado) y llámala desde ambos handlers, en lugar de moverla a un efecto que reaccione al cambio.
- Los custom hooks también deben ser puros y seguir las reglas de los hooks.

## 12. Reglas de los hooks

- Llama a los hooks solo en el nivel superior de un componente o custom hook.
- Nunca dentro de bucles, condicionales, funciones anidadas, callbacks ni después de un `return` temprano. React identifica cada hook por su orden de llamada; si el orden cambia entre renders, el estado se asigna al hook equivocado.
- Si necesitas lógica condicional, pon la condición *dentro* del hook o renderiza un componente distinto.

## Checklist antes de terminar

- [ ] React ≥ 19.3.1 en `package.json`, todo en `.ts/.tsx` y `npm run build` sin errores.
- [ ] Ningún `useEffect` calcula datos derivados, reacciona a clics ni pide datos compartidos.
- [ ] Ninguna mutación directa de estado (busca `push`, `splice`, `sort()`, asignaciones a propiedades del estado).
- [ ] Formularios con React Hook Form + `zodResolver`; datos externos validados con Zod.
- [ ] Estado global en Zustand; datos de servidor en React Query/SWR.
- [ ] Componentes pequeños y puros; lógica reutilizable en custom hooks.
- [ ] Hooks solo en el nivel superior.
