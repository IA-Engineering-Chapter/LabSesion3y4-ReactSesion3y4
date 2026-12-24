# Design

## Context

La rama actual no incluye `phone` en `customerSchema` ni `CustomerFormValues`. `CustomerFormModal` construye los valores iniciales y envía el formulario completo en PUT; omitir el teléfono borraría el valor existente. `CustomerTable` calcula el número de columnas por rol para sus esqueletos. La API y el contrato acordado están en un repositorio distinto.

## Goals / Non-Goals

**Goals:**

- Preservar el teléfono al editar otros campos y reflejar de forma consistente las respuestas, formularios y estados existentes.
- Validar el contrato antes del envío y mantener los mensajes y permisos actuales.

**Non-Goals:**

- Cambiar la API o implementar una capa de permisos adicional en el cliente.
- Tolerar una respuesta anterior sin `phone`: se requiere desplegar primero el backend compatible.

## Decisions

1. **Respuesta y formulario separados.** Añadir `phone: string | null` obligatorio en `customerSchema`; en el formulario usar una cadena siempre presente, recortada, que acepte vacío o `^\+?[0-9]{7,15}$` y use exactamente el mensaje del contrato. Mapear `null` a `''` al abrir y enviar también `''` al vaciar, pues el PUT lo convierte a `null`. Alternativa: hacer opcional el dato en la respuesta; se descarta porque ocultaría respuestas incompatibles con el contrato.
2. **Reutilizar el flujo existente.** Extender los valores iniciales, `Field`, `Input`, `describedBy` y `applyApiErrors` de `CustomerForm`, incluyendo `phone` en la lista de campos. `CustomerFormModal` precarga el número y las mutations existentes conservan invalidación y mensajes flash. No se añade un fetch ni un mecanismo paralelo de errores.
3. **Columna sin ordenación.** Añadir `Th` y `Td` a `CustomerTable`, representando `null` con `-`, y ajustar el número de columnas de `SkeletonRows` para ambos roles. La tabla sigue siendo la misma para `admin` y `user`; `CustomersPage` conserva `canManage`. Se descarta añadir filtros u ordenación, no previstos por la API.
4. **Pruebas de interfaz basadas en escenarios.** Como no hay script de pruebas, preparar Vitest y Testing Library con un entorno DOM y dobles de API apropiados. Probar comportamientos reales con roles y estados, incluidos envíos y errores, sin depender de un backend en ejecución; verificar además la integración manualmente con el backend compatible cuando esté disponible.

### Estados de interfaz

| Estado | Componente y comportamiento |
|---|---|
| Cargando listado | `CustomerTable` y `SkeletonRows`: cabecera y columnas alineadas; `ResultsCard` indica actividad. |
| Vacío | `CustomersPage` y `EmptyState`: mensajes y acciones actuales según filtros y rol. |
| Error de lectura | `ResultsCard`, `Alert` y `Button`: mensaje y reintento existentes. |
| Valor o teléfono ausente | `CustomerTable`: número o guion. |
| Sin permiso | `CustomersPage` y `CustomerTable`: `user` ve los datos sin acciones de escritura; la API aplica la autorización. |
| Validación y error del servidor | `CustomerForm`, `Field` y `applyApiErrors`: mensaje junto al campo y foco según la convención existente. |
| Guardando | `CustomerFormModal` y `Button`: indicador de carga y modal no descartable. |
| Éxito | `useCustomers` muestra el flash e invalida clientes; `CustomerFormModal` se cierra y el listado refrescado refleja el resultado. |

## Risks / Trade-offs

- [Backend antiguo sin campo] → El esquema estricto rechazará la respuesta; desplegar el backend compatible primero.
- [PUT desde versiones anteriores] → Puede borrar teléfonos existentes. No cargar teléfonos entre ambos despliegues; avisar a usuarios y renovar pestañas antiguas antes de comenzar a utilizarlos.
- [Rollback del frontend] → Una versión antigua vuelve a omitir `phone` en PUT; no restaurarla con teléfonos activos sin impedir o suspender las ediciones hasta desplegar un frontend compatible.
- [Pruebas con dobles] → No demuestran por sí solas la integración real; contrastar con el contrato y ejecutar una comprobación contra el backend compatible cuando esté disponible.

## Migration Plan

1. Confirmar que el backend compatible y la columna de base de datos estén desplegados, sin cargar teléfonos hasta completar el frontend.
2. Publicar el frontend y verificar lectura, alta, cambio y borrado con los roles pertinentes; pedir a usuarios que recarguen las pestañas abiertas.
3. Ante rollback del frontend, suspender las ediciones que puedan borrar teléfonos hasta recuperar una versión compatible.
