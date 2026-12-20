# CHANGELOG

Todos los cambios notables del proyecto estaran documentados en este archivo.

## [Feature] - 2026-12-20

### ✨ Nuevas características

#### Pase de caja con formato propio
> Basado en `FORMATO_PASE_CAJA_ANGULAR.md`
- **format.service.ts** (nuevo, `core/services`): Consume `GET /formats/pase-caja/{uuid}` con `responseType: 'blob'`
  - `downloadPaseCaja(statement)` descarga el PDF como `Pase_caja_{folio}.pdf` (folio sin ceros a la izquierda), muestra spinner y evita dobles clics
  - Los errores (que llegan como `Blob`) se convierten a JSON para mostrar `errors[0]` / `message`
- **declarations-details**: El botón "Pase a caja" ya no abre la URL de Tesorería (`declaration.url`); ahora es "Descargar pase de caja" y usa el nuevo endpoint
- **Listados de declaraciones** (`draft`, `payment-receipt`, `paid-without-receipt`, `accepted`, `rejected`): Nueva opción "Descargar pase de caja" en el menú de acciones
  - Lógica compartida en `paginated-declarations-list.base.ts`
- El botón/opción solo se muestra si la declaración tiene `pase_caja` y no es en ceros (`ceros == 0`)

## [Feature/Refactor/Fix] - 2026-11-25

### ✨ Nuevas características

#### Nueva vista "Pagadas sin recibo" (declaraciones)
- **declarations-paid-without-receipt.component.ts/html/scss**: Nuevo componente basado en "Con pase a caja"
  - Consume `GET /statement/index/paid_without_receipt` (pagos validados sin recibo adjunto)
  - Mismas acciones que "Con pase a caja": ver detalle, validar pago, aceptar, rechazar y adjuntar recibo
- **declarations.routes.ts**: Agregada ruta `declaraciones/sin-recibo`
- **menu-items.ts**: Ícono del menú "Pagadas sin recibo" cambiado de `pi-receipt` a `pi-wallet` (evita duplicar el de "Con pase a caja")

#### Paginación y búsqueda en servidor para listados de declaraciones
> Basado en `docs/GUIA_ANGULAR_PAGINACION_DECLARACIONES.md`
- **declarations.service.ts**:
  - `getDeclarationsByStatus(status, page, perPage, search)` ahora envía `page`, `per_page` y `search` como query params
  - Agregadas interfaces `Pagination`, `Statement`, `StatementsResponse` y tipo `DeclarationStatusFilter`
- **paginated-declarations-list.base.ts** (nuevo): Clase base compartida por los listados
  - Paginación lazy con `p-table` (`onLazyLoad`), conversión de `first` (base 0) a `page` (base 1)
  - Búsqueda en servidor con `debounceTime(400)` + `distinctUntilChanged()` y reinicio a página 1
  - Cancela peticiones previas en curso y regresa a la última página válida si la actual queda vacía tras una acción
- **Componentes migrados**: `declarations-draft`, `declarations-payment-receipt`, `declarations-paid-without-receipt`, `declarations-accepted`, `declarations-rejected`
  - Eliminado el filtrado local (`filterGlobal` / `globalFilterFields`)
  - Tablas con `[lazy]`, `[lazyLoadOnInit]="false"`, `[totalRecords]`, `[loading]`
  - Skeleton solo en la carga inicial; recargas posteriores usan el indicador de la tabla
  - Al validar, aceptar, rechazar o adjuntar recibo se recarga la página actual conservando la búsqueda
  - Registros por página: 10, 25, 50, 100 (máximo del backend)
  - Texto del paginador traducido: "Mostrando {first} a {last} de {totalRecords} registros"
  - **declarations-accepted**: Eliminado el spinner de pantalla completa al cargar el listado

#### Edición de datos de la empresa
> Basado en `docs/GUIA_ANGULAR_ACTUALIZAR_EMPRESA.md`
- **companies.service.ts**:
  - ⚠️ Reemplazado `updateBedrooms` (`PUT /companies/updateBedrooms/{uuid}`, eliminado en backend) por `updateCompany` (`PUT /companies/update/{uuid}`)
  - Agregadas interfaces `UpdateCompanyPayload` y `UpdateCompanyResponse`
- **companies-detail.component.ts/html**: La tarjeta de información ahora es un formulario editable
  - Campos: denominación, nombre establecimiento, propietario, habitaciones, domicilio fiscal, calle, colonia, no. exterior, no. interior y código postal
  - Obligatorios: denominación, nombre establecimiento, habitaciones (mínimo 1), domicilio fiscal y colonia
  - Límites de caracteres según backend (calle 100, no. interior/exterior 45, CP 5, colonia 45, propietario 150)
  - Solo se envían los campos modificados; cadenas vacías se envían como `null` y el CP como string
  - Tras guardar se actualiza la empresa en pantalla y en `localStorage` (el API no devuelve la empresa)
  - Botón único "Guardar cambios", deshabilitado si no hay cambios o el formulario es inválido
  - Fecha de inicio de operación y localidad/municipio/estado se mantienen solo lectura

### 🔒 Sesión y seguridad

#### Sesión compartida entre pestañas
- **session.service.ts**:
  - Token movido de `sessionStorage` a `localStorage` (abrir secciones en pestañas nuevas ya carga la información)
  - Nuevos métodos `saveToken()` e `isAuthenticated()` (valida existencia y expiración `exp` del JWT)
  - `logout()` elimina solo el token (no limpia todo el storage)
  - Sincronización entre pestañas: al cerrar sesión en una, las demás redirigen al login
- **auth.guard.ts**:
  - `authGuard` implementado: redirige a `/auth/login` si no hay sesión válida
  - Nuevo `guestGuard`: redirige a `/dashboard` si ya hay sesión al entrar a `auth`
- **app.routes.ts**: `authGuard` aplicado (`canActivate` / `canActivateChild`) al layout principal y `guestGuard` a `auth`
- **login.component.ts**: Usa `sessionService.saveToken()`
- **navbar.component.ts**: "Cerrar sesión" usa `sessionService.logout()`
- ⚠️ Los usuarios con sesión activa deberán iniciar sesión nuevamente una vez tras el despliegue

### 🐛 Correcciones
- **Listados de declaraciones**: El selector de registros por página no se desplegaba por el `overflow` del contenedor; agregado `paginatorDropdownAppendTo="body"`
- **companies-detail.component.html**: "No. Exterior" mostraba el valor de `no_interior`

---

## [Feature/Refactor] - 2026-04-03

### ✨ Nuevas características

#### Vista de detalles de declaración mejorada
- **declarations-details.component.html**: Rediseño completo de la vista de detalles
  - Organizada información en **6 secciones** con iconos descriptivos:
    - 📋 Información del Establecimiento (nombre, licencia, periodo, tipo, habitaciones, fechas)
    - 📊 Ocupación (total, real, porcentaje y desglose por número de huéspedes)
    - 💰 Cálculo de Importes (importes por huéspedes, descuentos, actualizaciones y recargos)
    - 💳 Información de Pago (banco, serie, fechas, montos, línea de captura)
    - 📄 Formatos (botones de acción organizados)
  - **Desglose por número de huéspedes**: Muestra siempre las 4 opciones (1, 2, 3, 4 huéspedes)
    - Ocupación con tarjetas azules mostrando cantidad de habitaciones ocupadas
    - Importes con tarjetas verdes mostrando el monto por número de huéspedes
  - Campos adicionales mostrados:
    - `ocupacion_real`, `ocupacion1`, `ocupacion2`, `ocupacion3`, `ocupacion4`
    - `importe_derecho1`, `importe_derecho2`, `importe_derecho3`, `importe_derecho4`
    - `inicio_declaracion`, `fin_declaracion`, `created_at`
    - `linea_captura`, `fecha_vencimiento_pase`, `observacion`
  - Colores diferenciados para mejor UX:
    - Verde para descuentos (`text-green-600`)
    - Azul para actualización (`text-blue-600`)
    - Naranja para recargos (`text-orange-600`)
  - Total a pagar destacado con fondo azul
  - Vista más amplia (lg:w-11/12 xl:w-10/12 2xl:w-9/12)
  - Sección "Formatos" con título e icono
  - Botón "Volver" posicionado a la derecha

### 🔧 Refactorización

#### Navegación de declaraciones
- **Múltiples componentes**: Migración de navegación con `window.open(_blank)` a navegación nativa de Angular
  - **declarations-draft.component.ts**: Cambiado a `router.navigate(['/declaraciones/detalle'])`
  - **declarations-accepted.component.ts**: Cambiado a `router.navigate(['/declaraciones/detalle'])`
  - **declarations-rejected.component.ts**: Cambiado a `router.navigate(['/declaraciones/detalle'])`
  - **declarations-payment-receipt.component.ts**: Cambiado a `router.navigate(['/declaraciones/detalle'])`
  - **declarations-details.component.ts**: 
    - Eliminado `Router` y agregado `Location`
    - Simplificado `goBack()` usando `location.back()`
    - Eliminado workaround con localStorage para rutas de retorno
  - Eliminadas todas las referencias a `APP_BASE_HREF` (ya no necesarias)
  - Código más limpio y simple
  - Navegación compatible con historial del navegador

### 🐛 Correcciones

#### Vista de detalles de declaración
- **declarations-details.component.html**: 
  - Corregido campo de estatus: cambiado de `declaration.status` a `declaration.estatus`
  - Movido "Línea de captura" de sección administrativa a "Información de Pago"
  - Eliminada sección "Información Administrativa" (datos no relevantes para el usuario)
  - Validación consistente: muestra 0 o $0.00 cuando los valores son nulos
  - Mejorado manejo de valores nulos con operador `|| 'N/A'` o `|| 'Pendiente'`

---

## [Feature/Fix] - 2026-01-12

### 🐛 Correcciones

#### Desvinculación de empresas
- **unlink-companies-dialog.component.ts**: Deshabilitada opción "Adjuntar un contribuyente existente"
  - Comentada la opción `user_in_system` del array `unlinkTypes`
- **unlink-companies-dialog.component.html**: Deshabilitado bloque condicional para usuarios existentes
  - Comentado el bloque `@else if` que permitía seleccionar usuarios del sistema

---

## [Feature/Fix] - 2026-01-11

### ✨ Nuevas características

#### Tabla de declaraciones con pase a caja
- **declarations-payment-receipt.component.html**: Agregada nueva columna "Aplicado en sygem"
  - Muestra "Si" con badge verde cuando `declaration.serie != null`
  - Muestra "No" con badge naranja cuando `declaration.serie == null`
  - Estilo consistente con la columna de estatus

### 🐛 Correcciones

#### Navegación de declaraciones
- **declarations-payment-receipt.component.ts**: Corregido problema de doble barra diagonal (`//`) en la URL al abrir detalles de declaración
  - Se eliminan barras diagonales redundantes del `baseHref` para evitar URLs malformadas

#### Vista de detalles de declaración
- **declarations-details.component.html**: Cambiado icono de navegación por icono de información
  - Reemplazado icono de flecha (`pi-arrow-left`) por icono de información (`pi-info-circle`)
  - Eliminada funcionalidad de navegación del botón

---

## [Refactor] - 2026-01-10

### 🔧 Refactorización

#### Cambio de IDs numéricos a UUIDs
Se realizó una refactorización completa del sistema para migrar de identificadores numéricos (IDs) a identificadores únicos universales (UUIDs) en toda la aplicación.

**Módulos afectados:**

##### 📊 Companies (Empresas)
- **add-companies-documentation-dialog.component.ts**: Actualizado manejo de IDs a UUIDs para documentación de empresas
- **unlink-companies-dialog.component.html**: Adaptado componente de desvinculación para UUIDs
- **unlink-companies-dialog.component.ts**: Actualizada lógica de desvinculación con UUIDs
- **companies-detail.component.ts**: Refactorizado detalle de empresas para trabajar con UUIDs
- **companies-files.component.ts**: Añadida compatibilidad con UUIDs en archivos de empresas
- **companies-list.component.html**: Actualizada lista de empresas para mostrar UUIDs
- **companies-with-representative.component.html**: Adaptada vista de empresas con representante
- **companies-with-representative.component.ts**: Actualizada lógica para UUIDs
- **companies-without-representative.component.html**: Adaptada vista de empresas sin representante

##### ⚙️ Configurations (Configuraciones)
- **opening-by-company-dialog.component.html**: Actualizado diálogo de apertura por empresa
- **opening-by-company-dialog.component.ts**: Refactorizada lógica para UUIDs
- **update-collection-dialog.component.ts**: Actualizado diálogo de actualización de recaudación
- **opening-statements.component.html**: Adaptada vista de declaraciones de apertura
- **opening-statements.component.ts**: Refactorizada lógica con UUIDs
- **opening.service.ts**: Actualizado servicio de apertura para manejar UUIDs

##### 📈 Dashboard
- **total-drafts-declarations-chart.component.ts**: Optimizado componente de gráficas (eliminada importación no utilizada)
- **dashboard.component.ts**: Actualizado dashboard principal para UUIDs

##### 📋 Declarations (Declaraciones)
- **reject-declaration-dialog.component.ts**: Actualizado diálogo de rechazo con UUIDs
- **upload-declaration-payment-receipt-dialog.component.ts**: Refactorizado para UUIDs en recibos de pago
- **declarations-details.component.html**: Adaptada vista de detalles de declaraciones
- **declarations-payment-receipt.component.ts**: Actualizado componente de recibos de pago

##### 📝 Requests (Solicitudes)
- **reject-requests-dialog.component.ts**: Actualizado diálogo de rechazo de solicitudes
- **requests-registrations.component.ts**: Refactorizado componente de registros con UUIDs
- **requests-users.component.ts**: Actualizado componente de usuarios en solicitudes

##### 👥 Users (Usuarios)
- **update-users-dialog.component.ts**: Actualizado diálogo de actualización de usuarios
- **users.component.html**: Adaptada vista de usuarios para mostrar UUIDs

### 📊 Estadísticas del cambio
- **26 archivos modificados**
- **44 inserciones (+)**
- **38 eliminaciones (-)**

---

### Beneficios de la migración a UUIDs:
- ✅ Mayor seguridad al no exponer IDs secuenciales
- ✅ Identificadores únicos globales
- ✅ Mejor escalabilidad para sistemas distribuidos
- ✅ Prevención de ataques de enumeración
- ✅ Compatibilidad con estándares modernos de APIs
