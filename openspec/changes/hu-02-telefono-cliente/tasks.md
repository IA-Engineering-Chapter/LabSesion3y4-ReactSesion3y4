# Tasks

## 1. Preparación de pruebas

- [ ] 1.1 Consultar las versiones vigentes e instalar Vitest, Testing Library y el entorno DOM necesarios; configurar el script `test`, alias y ejecución no interactiva, y verificar que el runner arranca.

## 2. Contrato y listado

- [ ] 2.1 Añadir `phone` obligatorio y nullable al esquema de respuesta, actualizar los consumidores y datos de ejemplo afectados, y verificar con pruebas que acepta cadena o `null` y rechaza respuestas sin el campo.
- [ ] 2.2 Agregar la columna no ordenable y corregir los esqueletos de ambos roles; verificar con pruebas Vitest + Testing Library los escenarios «Teléfonos presentes y ausentes» y «Carga del listado».
- [ ] 2.3 Mantener los estados y permisos existentes; verificar con una prueba Vitest + Testing Library por escenario «Listado vacío», «Error de carga» y «Usuario sin permiso de escritura».

## 3. Formulario de clientes

- [ ] 3.1 Incorporar el campo, valor inicial y validación recortada con el mensaje exacto; verificar con una prueba Vitest + Testing Library por escenario «Límites válidos y espacios exteriores» y «Formato inválido», incluidos los límites de 6, 7, 15 y 16 dígitos, espacios interiores, guiones, letras y `+` mal ubicado.
- [ ] 3.2 Integrar la precarga y el envío del teléfono en alta y edición, sin omitirlo en PUT; verificar con una prueba Vitest + Testing Library por escenario «Crear con teléfono», «Crear sin teléfono», «Conservar o cambiar teléfono», «Borrar teléfono» y «Teléfono repetido», comprobando cuerpos y resultado visible.
- [ ] 3.3 Integrar `phone` con `applyApiErrors` y conservar el estado de guardado; verificar con una prueba Vitest + Testing Library por escenario «Error de teléfono de la API» y «Solicitud de guardado en curso».
- [ ] 3.4 Actualizar la documentación directamente relacionada del frontend para reflejar el campo y el riesgo de PUT antiguo; comprobar que coincide con el contrato aprobado.

## 4. Validación de integración

- [ ] 4.1 Ejecutar todas las pruebas de la funcionalidad y comprobar que cada escenario de la especificación tiene su prueba Vitest + Testing Library.
- [ ] 4.2 Con un backend compatible disponible, verificar lectura, alta, conservación, cambio y borrado del teléfono y vista sin edición para `user`; documentar explícitamente si la comprobación queda bloqueada.
- [ ] 4.3 Ejecutar `npm run lint` y `npm run build`, y corregir cualquier regresión introducida por el cambio.
