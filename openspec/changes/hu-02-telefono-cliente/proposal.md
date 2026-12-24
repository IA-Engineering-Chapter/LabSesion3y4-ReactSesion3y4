# Proposal

## Why

La [HU-02 del backend](https://github.com/IA-Engineering-Chapter/LabSesion3y4-QuarkusSesion3y4/issues/4) requiere que los clientes puedan tener un teléfono opcional. El frontend de esta rama todavía no lo muestra ni permite mantenerlo, por lo que debe adoptar el contrato aprobado.

## What Changes

**Alcance**

- Mostrar «Teléfono» en el listado para ambos roles, con un guion cuando el valor sea nulo.
- Permitir al administrador agregar, cambiar o borrar el teléfono al crear o editar un cliente, con la validación y el mensaje acordados.
- Incorporar `phone` a los tipos y esquemas de cliente y mostrar en el campo los errores de validación devueltos por la API.
- Mantener las acciones de escritura ocultas para `user` y la autorización efectiva en el backend.

**Fuera de alcance**

- Cambios del backend, sus rutas, roles o base de datos; filtros u ordenación por teléfono; varios teléfonos por cliente o unicidad del teléfono.

## Capabilities

### New Capabilities

- `customer-phone`: visualización y mantenimiento del teléfono opcional de clientes conforme al contrato.

### Modified Capabilities

Ninguna: no hay especificaciones principales existentes.

## Impact

- Esquemas Zod, formulario y modal de clientes, tabla y pruebas del frontend; la capa de API existente seguirá utilizando el mismo transporte y CSRF.
- La respuesta del backend debe incluir siempre `phone`, como cadena o `null`; el formulario enviará el valor incluso al editar, para no borrar un teléfono inadvertidamente.
- No existe actualmente un script de pruebas: se incorporará la infraestructura mínima de Vitest y Testing Library exigida por el proyecto.
- Despliegue coordinado: primero backend y luego frontend, sin cargar teléfonos entre ambos; pestañas antiguas pueden borrarlos al editar.
