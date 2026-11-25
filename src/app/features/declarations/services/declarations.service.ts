import {inject, Injectable} from '@angular/core';
import {environment} from '../../../../environments/environment.development';
import {Observable} from 'rxjs';
import {HttpClient, HttpParams} from '@angular/common/http';

export type DeclarationStatusFilter =
    | 'borrador'
    | 'to_pay'
    | 'approved'
    | 'rejected'
    | 'cancelled'
    | 'paid_without_receipt';

export interface Pagination {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
}

export interface Statement {
    uuid: string;
    serie?: string | null;
    recibo?: string | null;
    total_pagar: string | number;
    estatus: number;
    anio: number;
    mes: string;
    company?: any;
    opening?: any;
    [key: string]: any;
}

export interface StatementsResponse {
    ok: boolean;
    statements: Statement[];
    pagination: Pagination;
}

@Injectable({
    providedIn: 'root'
})
export class DeclarationsService {

    private url = environment.urlApi;
    private httpClient = inject(HttpClient);

    public declarationToken = 'LJ5niqoEdiZ9DxskgY2wnlslY6EkxXiS';

    getDeclarationsByStatus(
        status: DeclarationStatusFilter,
        page = 1,
        perPage = 25,
        search = ''
    ): Observable<StatementsResponse> {
        let params = new HttpParams().set('page', page).set('per_page', perPage);
        if (search.trim()) {
            params = params.set('search', search.trim());
        }
        return this.httpClient.get<StatementsResponse>(`${this.url}/statement/index/${status}`, {params});
    }

    validatePayment(id: any): Observable<any> {
        return this.httpClient.get(`${this.url}/statement/check-payment/${id}`);
    }

    processDeclaration(data: any){
        return this.httpClient.post(`${this.url}/statement/process`, data);
    }

    attachPaymentReceipt(declarationId: any, data: any){
        return this.httpClient.post(`${this.url}/statement/attach-receipt/${declarationId}`, data);
    }

    getDeclarationReceipt(fileName: any): Observable<any> {
        return this.httpClient.get(`${this.url}/statement/file/${fileName}/receipts`, { responseType: 'blob' });
    }


    getStatementFormat(declarationId: any): Observable<any> {
        return this.httpClient.get(`${this.url}/statement/format-admin/${declarationId}`, { responseType: 'blob' });
    }
}
