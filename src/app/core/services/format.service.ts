import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {firstValueFrom, Observable} from 'rxjs';
import {NgxSpinnerService} from 'ngx-spinner';
import {environment} from '../../../environments/environment.development';

const PASE_CAJA_DEFAULT_ERROR = 'No fue posible generar el pase de caja';

@Injectable({
    providedIn: 'root'
})
export class FormatService {
    private url = `${environment.urlApi}/formats`;
    private httpClient = inject(HttpClient);
    private spinner = inject(NgxSpinnerService);

    private isDownloadingPaseCaja = false;

    getPaseCaja(statementUuid: string): Observable<Blob> {
        return this.httpClient.get(`${this.url}/pase-caja/${statementUuid}`, {responseType: 'blob'});
    }

    /** Downloads the pase de caja PDF. Rejects with a user-facing error message. */
    async downloadPaseCaja(statement: { uuid: string; pase_caja?: string | null }): Promise<void> {
        if (this.isDownloadingPaseCaja) {
            return;
        }

        this.isDownloadingPaseCaja = true;
        this.spinner.show();
        try {
            const blob = await firstValueFrom(this.getPaseCaja(statement.uuid));
            const url = URL.createObjectURL(blob);
            const folio = String(statement.pase_caja ?? '').replace(/^0+/, '');

            const a = document.createElement('a');
            a.href = url;
            a.download = `Pase_caja_${folio}.pdf`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (err) {
            throw await this.parseBlobError(err, PASE_CAJA_DEFAULT_ERROR);
        } finally {
            this.isDownloadingPaseCaja = false;
            this.spinner.hide();
        }
    }

    // With responseType 'blob' the JSON error body also arrives as a Blob.
    private async parseBlobError(err: unknown, fallback: string): Promise<string> {
        try {
            if (err instanceof HttpErrorResponse && err.error instanceof Blob) {
                const body = JSON.parse(await err.error.text());
                return body.errors?.[0] ?? body.message ?? fallback;
            }
        } catch {
        }
        return fallback;
    }
}
