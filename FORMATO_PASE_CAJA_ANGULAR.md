# Integración Angular: descarga del Pase de Caja (formato propio)

El backend ya genera el **pase de caja** con el formato propio (antes se usaba el que emite la Tesorería).
Este documento describe los cambios que debe hacer el proyecto Angular para consumir la nueva ruta.

---

## 1. Endpoint

| Campo | Valor |
|---|---|
| Método | `GET` |
| Ruta | `/api/formats/pase-caja/{uuid}` |
| `{uuid}` | UUID de la declaración (`statement.uuid`) |
| Autenticación | Header `Authorization: Bearer <token>` (el mismo JWT que ya se usa) |
| Respuesta OK | `200` — binario PDF (`Content-Type: application/pdf`) |
| Disponible para | Administradores **y** contribuyentes (misma ruta para ambos) |

> Usa la misma base URL que ya utilizas para `statement/format/{uuid}` y cambia solo la ruta:
> `${environment.apiUrl}/formats/pase-caja/${uuid}`

### Respuestas de error (JSON)

| Código | Cuándo | Cuerpo |
|---|---|---|
| `401` / `406` | Token ausente, expirado o inválido | `{ ok: false, message: "..." }` |
| `403` | El contribuyente no tiene vinculada la empresa de esa declaración | `{ ok: false, errors: ["No tiene permisos para consultar esta declaración"] }` |
| `404` | La declaración no existe | `{ ok: false, errors: ["La declaración proporcionada no existe"] }` |

⚠️ Como la petición se hace con `responseType: 'blob'`, **los errores también llegan como `Blob`**.
Hay que convertirlos a texto/JSON para mostrar el mensaje (ver ejemplo abajo).

⚠️ El header `Content-Disposition` **no está expuesto por CORS**, así que el nombre del archivo
debe armarse en el front (sugerido: `Pase_caja_{folio}.pdf`).

---

## 2. Servicio

Agregar el método al servicio de declaraciones (p. ej. `statement.service.ts`) o crear un `format.service.ts`
(recomendado, porque se agregarán más formatos en esta misma ruta `/formats/...`).

```ts
// format.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class FormatService {
  private readonly baseUrl = `${environment.apiUrl}/formats`;

  constructor(private http: HttpClient) {}

  getPaseCaja(statementUuid: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/pase-caja/${statementUuid}`, {
      responseType: 'blob',
    });
  }
}
```

> Si el proyecto ya tiene un interceptor que agrega el `Authorization`, no hay que hacer nada más.
> Si no, agrega `headers: { Authorization: \`Bearer ${token}\` }` en la petición.

---

## 3. Componente (descargar / abrir el PDF)

```ts
import { HttpErrorResponse } from '@angular/common/http';

downloadPaseCaja(statement: { uuid: string; pase_caja: string }): void {
  this.formatService.getPaseCaja(statement.uuid).subscribe({
    next: (blob) => {
      const url = URL.createObjectURL(blob);
      const folio = (statement.pase_caja ?? '').replace(/^0+/, '');

      const a = document.createElement('a');
      a.href = url;
      a.download = `Pase_caja_${folio}.pdf`;
      a.click();

      // Alternativa: abrir en una pestaña nueva
      // window.open(url, '_blank');

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    error: async (err: HttpErrorResponse) => {
      const message = await this.parseBlobError(err);
      // Mostrar con el mecanismo de alertas del proyecto (toastr, SweetAlert, etc.)
      console.error(message);
    },
  });
}

private async parseBlobError(err: HttpErrorResponse): Promise<string> {
  try {
    if (err.error instanceof Blob) {
      const body = JSON.parse(await err.error.text());
      return body.errors?.[0] ?? body.message ?? 'No fue posible generar el pase de caja';
    }
  } catch {}
  return 'No fue posible generar el pase de caja';
}
```

---

## 4. Dónde colocarlo en la UI

- **Contribuyente:** en el listado de declaraciones (`GET /statement/show`), agregar un botón
  **"Descargar pase de caja"** por cada declaración que tenga `pase_caja`.
- **Administrador:** en el listado de declaraciones (`GET /statement/index/{status}`), el mismo botón.

Recomendaciones:
- Mostrar el botón sólo si la declaración tiene `pase_caja` y **no** es una declaración en ceros
  (las declaraciones en ceros no generan pago).
- Deshabilitar el botón / mostrar loader mientras se descarga para evitar dobles clics.

---

## 5. Checklist

- [ ] Crear `FormatService` (o agregar el método al servicio existente) con `responseType: 'blob'`.
- [ ] Verificar que el interceptor agregue `Authorization: Bearer <token>`.
- [ ] Botón "Descargar pase de caja" en la vista de contribuyente.
- [ ] Botón "Descargar pase de caja" en la vista de administrador.
- [ ] Manejo de errores leyendo el `Blob` como JSON.
- [ ] Nombre de archivo `Pase_caja_{folio}.pdf` armado en el front.
