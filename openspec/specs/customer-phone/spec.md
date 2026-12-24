# customer-phone Specification

## Purpose

Permitir consultar y mantener el teléfono opcional de cada cliente respetando el contrato de la API y los permisos existentes.

## Requirements

### Requirement: Visualización del teléfono en el listado

El listado MUST mostrar una columna «Teléfono» para los roles `admin` y `user`, con el valor recibido o un guion cuando sea `null`, sin permitir ordenar por esa columna.

#### Scenario: Teléfonos presentes y ausentes
- **WHEN** se carga correctamente una página con un cliente con teléfono y otro con `phone: null`
- **THEN** la columna muestra el teléfono del primero y un guion para el segundo

#### Scenario: Carga del listado
- **WHEN** el listado se carga por primera vez
- **THEN** se muestra la cabecera «Teléfono» y la fila de carga mantiene alineadas todas las columnas del rol

#### Scenario: Listado vacío
- **WHEN** la consulta no devuelve clientes
- **THEN** se muestra el estado vacío existente sin inventar teléfonos ni filas

#### Scenario: Error de carga
- **WHEN** la consulta de clientes falla
- **THEN** se muestra el error existente y la opción de reintentar

### Requirement: Edición restringida al administrador

El sistema MUST permitir visualizar el teléfono a `user` sin mostrar controles de creación o edición; la autorización de las operaciones corresponde a la API.

#### Scenario: Usuario sin permiso de escritura
- **WHEN** una persona con rol `user` consulta clientes con y sin teléfono
- **THEN** ve los valores y guiones correspondientes, sin botones de crear ni editar clientes

### Requirement: Creación y edición de teléfono

El formulario de clientes MUST permitir al administrador mantener un único teléfono opcional, incluido un número ya asignado a otro cliente.

#### Scenario: Crear con teléfono
- **WHEN** el administrador crea un cliente con `+573001234567`
- **THEN** se guarda el número y, tras el éxito, el formulario se cierra y el listado actualizado lo muestra

#### Scenario: Crear sin teléfono
- **WHEN** el administrador crea un cliente dejando el teléfono vacío o solo con espacios
- **THEN** la solicitud envía el valor vacío tras recortar y el listado actualizado muestra un guion para el valor nulo devuelto

#### Scenario: Conservar o cambiar teléfono
- **WHEN** el administrador abre un cliente con teléfono y guarda sin modificarlo o lo sustituye por otro número válido
- **THEN** el formulario muestra inicialmente el teléfono existente y envía el valor correspondiente para conservarlo o sustituirlo

#### Scenario: Borrar teléfono
- **WHEN** el administrador elimina el contenido del teléfono y guarda los cambios
- **THEN** se envía un valor vacío y, tras el éxito, el listado actualizado muestra un guion

#### Scenario: Teléfono repetido
- **WHEN** el administrador guarda un teléfono válido que también pertenece a otro cliente
- **THEN** el formulario no lo rechaza por duplicado

### Requirement: Validación y errores del teléfono

El formulario MUST recortar los espacios exteriores y aceptar únicamente vacío o `^\+?[0-9]{7,15}$`; un valor no vacío inválido MUST mostrar «El teléfono debe tener entre 7 y 15 dígitos, con + opcional al inicio y sin espacios ni guiones».

#### Scenario: Límites válidos y espacios exteriores
- **WHEN** el administrador introduce entre 7 y 15 dígitos, con o sin `+` inicial y con posibles espacios exteriores
- **THEN** el formulario acepta el número recortado y permite guardarlo

#### Scenario: Formato inválido
- **WHEN** el administrador intenta guardar un teléfono con menos de 7 o más de 15 dígitos, espacios interiores, guiones, letras o un `+` fuera del inicio
- **THEN** se muestra el mensaje de validación indicado junto al campo y no se envía la solicitud

#### Scenario: Error de teléfono de la API
- **WHEN** la API rechaza una creación o edición con un error `errors.phone`
- **THEN** el formulario permanece abierto y muestra el mensaje del servidor junto al campo de teléfono

#### Scenario: Solicitud de guardado en curso
- **WHEN** el administrador envía un formulario válido y la respuesta aún no llega
- **THEN** el formulario permanece abierto y el botón de guardar indica que la operación está en curso
