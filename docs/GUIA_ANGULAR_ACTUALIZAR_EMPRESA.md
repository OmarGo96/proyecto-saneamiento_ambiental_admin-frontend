# Guía: Actualizar datos de una empresa (Admin)

## 📋 Descripción
El endpoint `updateBedrooms` fue reemplazado por un endpoint genérico **`update`** que permite editar, además de las habitaciones, los datos de domicilio, nombre y propietario de una empresa. La actualización es **parcial**: solo se modifican los campos que se envían.

> Contexto para Copilot/IA del proyecto Angular: este documento describe un cambio ya implementado en el backend (Laravel 11). El trabajo pendiente es adaptar el frontend.

---

## ⚠️ Cambio que rompe compatibilidad

| Antes | Ahora |
|---|---|
| `PUT /api/companies/updateBedrooms/{uuid}` | `PUT /api/companies/update/{uuid}` |

La ruta anterior **ya no existe** (responderá 404). Hay que actualizar la URL en el servicio de Angular. El body `{ "habitaciones": 120 }` sigue siendo válido en el nuevo endpoint, por lo que las pantallas que solo editaban habitaciones solo necesitan cambiar la URL.

---

## 🔗 Endpoint

```
PUT /api/companies/update/{uuid}
```

- Ruta del grupo **Admin** (`Route::prefix('companies')`, `CompanyController@update`).
- Requiere token JWT en el header `Authorization`.
- `uuid` (ruta): UUID de la empresa.

### Body (JSON) — todos los campos son opcionales, pero debe enviarse **al menos uno**

| Campo | Tipo | Reglas | Se puede vaciar (`null`) |
|---|---|---|---|
| `habitaciones` | integer | entero, mínimo 1 | ❌ No |
| `nombre_establecimiento` | string | no vacío | ❌ No |
| `denominacion` | string | — | ✅ Sí |
| `domicilio_fiscal` | string | — | ✅ Sí |
| `calle` | string | máx. 100 caracteres | ✅ Sí |
| `no_interior` | string | máx. 45 caracteres | ✅ Sí |
| `no_exterior` | string | máx. 45 caracteres | ✅ Sí |
| `cp` | string | máx. 5 caracteres | ✅ Sí |
| `colonia` | string | máx. 45 caracteres | ✅ Sí |
| `propietario_nombre` | string | máx. 150 caracteres | ✅ Sí |

Notas importantes:
- **Solo se actualizan los campos presentes en el body.** Un campo que no se envía no se toca; un campo enviado como `null` se vacía (si lo permite la tabla).
- Enviar un campo con cadena vacía `""` se trata como `null` (Laravel convierte las cadenas vacías a `null`). Por eso `habitaciones` y `nombre_establecimiento` fallan con `""`.
- `cp` debe enviarse como **string** (`"77710"`), no como número, para conservar ceros a la izquierda.
- Si se envía `propietario_nombre`, el backend **recalcula automáticamente** `persona_tipo` (`moral` o `fisica`). Se considera moral si el nombre contiene terminaciones como `S.A. DE C.V.`, `S. DE R.L.`, `A.C.`, etc. (con puntos). No hay que enviar `persona_tipo`.

### Ejemplos

Solo habitaciones (equivale al endpoint anterior):
```json
{ "habitaciones": 120 }
```

Varios campos:
```json
{
  "nombre_establecimiento": "Hotel Ejemplo",
  "denominacion": "Hoteles Ejemplo S.A. de C.V.",
  "calle": "Av. Juárez",
  "no_exterior": "123",
  "no_interior": "B",
  "colonia": "Centro",
  "cp": "77710",
  "propietario_nombre": "HOTELES EJEMPLO, S.A. DE C.V."
}
```

---

## 📦 Respuestas

### ✅ 200 OK
```json
{ "ok": true, "message": "Se ha actualizado la información de la empresa" }
```

### ❌ 400 Bad Request
Validación fallida o empresa inexistente. Los mensajes vienen en `errors` (arreglo de strings):
```json
{ "ok": false, "errors": ["El total de habitaciones debe ser mayor a 0", "El código postal no debe exceder los 5 caracteres"] }
```

Mensajes posibles:
- `Favor de proporcionar al menos un campo a actualizar` (body vacío)
- `La empresa proporcionada no existe` (uuid inválido)
- `Favor de proporcionar el campo de habitaciones` / `Favor de proporcionar solo valores numéricos para las habitaciones` / `El total de habitaciones debe ser mayor a 0`
- `Favor de proporcionar el nombre del establecimiento`
- `La calle no debe exceder los 100 caracteres`
- `El número interior no debe exceder los 45 caracteres`
- `El número exterior no debe exceder los 45 caracteres`
- `El código postal no debe exceder los 5 caracteres`
- `La colonia no debe exceder los 45 caracteres`
- `El nombre del propietario no debe exceder los 150 caracteres`

> La respuesta **no devuelve la empresa actualizada**. Tras un 200, hay que refrescar los datos en el frontend (recargar el listado o actualizar el objeto local con los valores enviados).

---

## 🎨 Qué debe hacer el frontend (Angular)

1. **Servicio**: renombrar el método y la URL.

```ts
export interface UpdateCompanyPayload {
  habitaciones?: number;
  denominacion?: string | null;
  nombre_establecimiento?: string;
  domicilio_fiscal?: string | null;
  calle?: string | null;
  no_interior?: string | null;
  no_exterior?: string | null;
  cp?: string | null;
  colonia?: string | null;
  propietario_nombre?: string | null;
}

updateCompany(uuid: string, payload: UpdateCompanyPayload): Observable<{ ok: boolean; message: string }> {
  return this.http.put<{ ok: boolean; message: string }>(`${this.api}/companies/update/${uuid}`, payload);
}
```

2. **Reemplazar** cualquier llamada a `updateBedrooms(...)` por `updateCompany(uuid, { habitaciones })`.

3. **Formulario de edición**: crear/ampliar un formulario reactivo con los 10 campos y validadores equivalentes (`Validators.min(1)` en habitaciones, `maxLength` según la tabla, `required` en `nombre_establecimiento`).

4. **Enviar solo lo que cambió** (recomendado): comparar con los valores originales, o usar `form.getRawValue()` filtrando los campos `dirty`, para no sobrescribir datos sin querer.

5. **Manejo de errores**: mostrar los textos de `error.error.errors` (arreglo de strings).

6. **Refrescar datos** tras un 200 (recargar el listado o `patchValue` local).

---

## ✅ Checklist
- [ ] URL cambiada de `/companies/updateBedrooms/{uuid}` a `/companies/update/{uuid}`
- [ ] Método del servicio renombrado a `updateCompany` con interfaz `UpdateCompanyPayload`
- [ ] Llamadas existentes a `updateBedrooms` reemplazadas
- [ ] Formulario con los 10 campos y validaciones equivalentes
- [ ] Se envían solo los campos modificados
- [ ] `cp` enviado como string
- [ ] Errores mostrados desde `errors[]`
- [ ] Datos refrescados tras actualizar

---

## 🛠️ Referencia backend
- Controlador: `app/Http/Controllers/CompanyController.php` (`update`)
- Validación: `app/Http/Requests/Company/UpdateRequest.php`
- Ruta: `routes/api.php` → `Route::put('/update/{uuid}', 'update')` en el prefijo `companies` (Admin)
