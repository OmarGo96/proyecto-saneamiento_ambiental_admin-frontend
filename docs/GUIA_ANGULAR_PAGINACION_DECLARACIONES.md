# Guía: Paginación y nuevo filtro en listado de declaraciones (Admin)

## 📋 Descripción
El endpoint que lista declaraciones por estatus ahora está **paginado en servidor**, soporta **búsqueda** (`search`) y tiene un nuevo filtro de estatus: **pagos validados sin recibo**. El frontend debe dejar de cargar todo el listado y filtrar en el navegador.

> Contexto para Copilot/IA del proyecto Angular: este documento describe un cambio ya implementado en el backend (Laravel 11). El trabajo pendiente es adaptar el frontend.

---

## 🔗 Endpoint

```
GET /api/statement/index/{status}
```

- Ruta del grupo **Admin** (`Route::prefix('statement')`, `StatementController@index`).
- Requiere token JWT en el header `Authorization`.

### Parámetros de ruta: `{status}`

| Valor | Significado | Condición en backend |
|---|---|---|
| `borrador` | Borrador | `estatus = 0` |
| `to_pay` | Por pagar | `estatus = 1` |
| `approved` | Aprobada | `estatus = 2` |
| `rejected` | Rechazada | `estatus = -1` |
| `cancelled` | Cancelada | `estatus = -2` |
| `paid_without_receipt` 🆕 | Pago validado **sin recibo** | `estatus = 1` **y** `serie` no nula ni vacía **y** `recibo` nulo o vacío |

Un valor distinto responde `400` con `{ ok: false, errors: ['El estatus proporcionado no es válido'] }`.

### Query params (todos opcionales)

| Parámetro | Default | Descripción |
|---|---|---|
| `page` | `1` | Número de página |
| `per_page` | `25` | Registros por página. Mínimo 1, **máximo 100** (valores fuera de rango se ajustan) |
| `search` | _(vacío)_ | Búsqueda parcial (`LIKE %texto%`) |

`search` busca en: `uuid`, `pase_caja`, `serie`, `recibo` y, de la empresa, `nombre_establecimiento`, `licencia_funcionamiento_id` y `rfc`.

Ejemplo:
```
GET /api/statement/index/to_pay?page=2&per_page=25&search=hotel
GET /api/statement/index/paid_without_receipt?page=1&per_page=50
```

---

## 📦 Respuesta

```json
{
  "ok": true,
  "statements": [
    {
      "uuid": "…",
      "serie": "…",
      "recibo": null,
      "total_pagar": "…",
      "estatus": 1,
      "nombre_establecimiento": "…",
      "anio": 2026,
      "mes": "…",
      "company": { },
      "opening": { }
    }
  ],
  "pagination": {
    "current_page": 1,
    "per_page": 25,
    "total": 200,
    "last_page": 8
  }
}
```

### ⚠️ Cambio de comportamiento
- Antes `statements` traía **todos** los registros del estatus. Ahora trae **solo la página actual** (25 por defecto).
- La forma de cada elemento de `statements` **no cambió** (sigue siendo `StatementResource`).
- Se agregó el bloque `pagination`. Si el frontend no se actualiza, solo mostrará los primeros 25 registros.
- Orden fijo: `id` descendente (más recientes primero).

---

## 🎨 Qué debe hacer el frontend (Angular)

1. **Servicio**: agregar `page`, `per_page` y `search` como parámetros opcionales.

```ts
export interface Pagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface StatementsResponse {
  ok: boolean;
  statements: Statement[];
  pagination: Pagination;
}

getStatements(status: string, page = 1, perPage = 25, search = ''): Observable<StatementsResponse> {
  let params = new HttpParams().set('page', page).set('per_page', perPage);
  if (search.trim()) {
    params = params.set('search', search.trim());
  }
  return this.http.get<StatementsResponse>(`${this.api}/statement/index/${status}`, { params });
}
```

2. **Tabla/lista**: usar paginación del lado del servidor (por ejemplo `mat-paginator` con `[length]="pagination.total"`, `[pageSize]="pagination.per_page"` y `[pageIndex]="pagination.current_page - 1"`). Recordar que `mat-paginator` es base 0 y el backend base 1.

3. **Buscador**: **quitar el filtrado local** (ya solo vería la página actual) y enviar el texto en `search`. Usar `debounceTime(300–400)` + `distinctUntilChanged()` y **regresar a `page = 1`** en cada búsqueda nueva.

4. **Cambio de estatus/pestaña**: reiniciar `page = 1` y limpiar `search` si aplica.

5. **Nueva vista/pestaña "Pagos validados sin recibo"**: consumir `status = paid_without_receipt`. Sirve para localizar declaraciones ya pagadas a las que falta adjuntar el recibo (acción existente: `POST /api/statement/attach-receipt/{uuid}`).

6. **Conteos**: `GET /api/statement/count` **no cambió** y sigue devolviendo los totales por estatus.

---

## ✅ Checklist
- [ ] Servicio actualizado con `page`, `per_page`, `search`
- [ ] Interfaz `Pagination` y tipado de respuesta
- [ ] Paginador conectado a `pagination.total` / `per_page`
- [ ] Filtro local reemplazado por `search` con debounce
- [ ] Reinicio a página 1 al buscar o cambiar de estatus
- [ ] Nueva pestaña/filtro `paid_without_receipt`

---

## 🛠️ Referencia backend
- Controlador: `app/Http/Controllers/StatementController.php` (`index`)
- Enum: `app/Enums/StatementStatus.php` (`fromString`)
- Ruta: `routes/api.php` → `Route::get('/index/{status}', 'index')` en el prefijo `statement` (Admin)
