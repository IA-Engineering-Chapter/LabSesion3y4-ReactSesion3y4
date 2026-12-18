# Patrones de código — react-rules

Ejemplos de referencia para cada regla de `SKILL.md`. Adáptalos al dominio del proyecto; no los copies literalmente.

## Contenido

1. main.tsx con QueryClientProvider
2. Store de Zustand
3. Esquemas Zod (parse / safeParse)
4. Formulario con React Hook Form + Zod
5. Datos remotos con React Query
6. Estado derivado vs. useEffect
7. Lógica en event handlers
8. Callbacks al padre
9. Reiniciar estado con key
10. useEffect correcto (sistema externo)
11. useMemo
12. Custom hook
13. Actualizaciones inmutables

---

## 1. main.tsx con QueryClientProvider

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
```

## 2. Store de Zustand

```ts
// src/store/cartStore.ts
import { create } from 'zustand';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()((set) => ({
  items: [],
  addItem: (item) =>
    set((state) => {
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i,
          ),
        };
      }
      return { items: [...state.items, { ...item, quantity: 1 }] };
    }),
  removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
  clear: () => set({ items: [] }),
}));

// Uso: selecciona solo lo necesario
// const items = useCartStore((s) => s.items);
// const addItem = useCartStore((s) => s.addItem);
// Total derivado: se calcula, no se guarda en el store
// const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
```

## 3. Esquemas Zod (parse / safeParse)

```ts
// src/features/users/schemas.ts
import { z } from 'zod';

export const userSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  email: z.email(),
});
export const usersSchema = z.array(userSchema);

export type User = z.infer<typeof userSchema>;

// parse: lanza ZodError si es inválido (dato externo que "debería" ser correcto)
const user = userSchema.parse(json);

// safeParse: manejo explícito sin try/catch
const result = userSchema.safeParse(json);
if (!result.success) {
  console.error(result.error.issues);
} else {
  result.data; // User
}
```

## 4. Formulario con React Hook Form + Zod

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.email('Email no válido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
});
type LoginValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSubmit: (values: LoginValues) => void;
}

export function LoginForm({ onSubmit }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label>
        Email
        <input type="email" {...register('email')} />
      </label>
      {errors.email && <p role="alert">{errors.email.message}</p>}

      <label>
        Contraseña
        <input type="password" {...register('password')} />
      </label>
      {errors.password && <p role="alert">{errors.password.message}</p>}

      <button type="submit" disabled={isSubmitting}>Entrar</button>
    </form>
  );
}
```

## 5. Datos remotos con React Query

```ts
// src/features/users/api.ts
import { usersSchema, type User } from './schemas';

export async function fetchUsers(): Promise<User[]> {
  const res = await fetch('/api/users');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return usersSchema.parse(await res.json());
}

// src/features/users/hooks/useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchUsers, createUser } from '../api';

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: fetchUsers });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}

// En el componente
// const { data: users = [], isPending, error } = useUsers();
```

## 6. Estado derivado vs. useEffect

```tsx
// ❌ Estado redundante sincronizado con un efecto: render extra y riesgo de desincronización
const [fullName, setFullName] = useState('');
useEffect(() => {
  setFullName(`${firstName} ${lastName}`);
}, [firstName, lastName]);

// ✅ Calcular durante el render
const fullName = `${firstName} ${lastName}`;
```

## 7. Lógica en event handlers

```tsx
// ❌ El efecto reacciona a un cambio causado por el usuario
useEffect(() => {
  if (product.isInCart) showNotification(`Añadido ${product.name}`);
}, [product]);

// ✅ La lógica va en el handler; la parte compartida en una función reutilizable
function addToCart(product: Product) {
  addItem(product);
  showNotification(`Añadido ${product.name}`);
}

function handleBuyClick() {
  addToCart(product);
}
function handleCheckoutClick() {
  addToCart(product);
  navigate('/checkout');
}
```

## 8. Callbacks al padre

```tsx
// ❌ El hijo avisa al padre desde un efecto
function Toggle({ onChange }: { onChange: (on: boolean) => void }) {
  const [isOn, setIsOn] = useState(false);
  useEffect(() => { onChange(isOn); }, [isOn, onChange]);
  return <button onClick={() => setIsOn(!isOn)}>{isOn ? 'On' : 'Off'}</button>;
}

// ✅ El hijo llama al callback en el mismo evento que provoca el cambio
interface ToggleProps {
  isOn: boolean;
  onChange: (on: boolean) => void;
}
function Toggle({ isOn, onChange }: ToggleProps) {
  return <button onClick={() => onChange(!isOn)}>{isOn ? 'On' : 'Off'}</button>;
}
```

## 9. Reiniciar estado con key

```tsx
// ❌ Resetear con un efecto cuando cambia la prop
useEffect(() => { setComment(''); }, [userId]);

// ✅ key distinta => React monta una instancia nueva con estado limpio
<ProfileComments key={userId} userId={userId} />
```

## 10. useEffect correcto (sistema externo)

```tsx
function useWindowWidth() {
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize); // limpieza
  }, []);

  return width;
}
```

## 11. useMemo

```tsx
// Filtrado/ordenación de una lista grande: solo se recalcula si cambian sus inputs
const visibleTodos = useMemo(
  () => todos.filter((t) => matchesFilter(t, filter)).toSorted(byDate),
  [todos, filter],
);

// No hace falta para algo trivial
const total = price * quantity;
```

## 12. Custom hook

```ts
// src/hooks/useDebounce.ts
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay); // timer = sistema externo
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

// src/hooks/useAuth.ts — encapsula el store y expone una API clara
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const logout = useAuthStore((s) => s.logout);
  return { user, isAuthenticated: user !== null, login, logout };
}
```

## 13. Actualizaciones inmutables

```ts
// Añadir
setTodos((prev) => [...prev, newTodo]);
// Eliminar
setTodos((prev) => prev.filter((t) => t.id !== id));
// Actualizar uno
setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
// Ordenar sin mutar
const sorted = todos.toSorted((a, b) => a.title.localeCompare(b.title));
// Objeto anidado
setUser((prev) => ({ ...prev, address: { ...prev.address, city: 'Madrid' } }));

// ❌ Nunca
todos.push(newTodo);
todos.sort();
user.address.city = 'Madrid';
```
